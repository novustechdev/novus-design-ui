/* Novus design system 1.12, fields. Optional, beside kit.js. The behaviour of three fields few screens have, so a page
   loads it only when it has one of them (N3): formatted text (s-rich), a mention in a note (data-mention) and the list of
   time zones (data-zones). Their markup and rules are in COMPONENTS.md. It loads nothing and sends nothing.

   A product that draws formatted text with its own editor leaves this file out, keeps the classes, and may still open
   the kit's list of people at the caret with NovusKit.offer(field, list, words, pick, caret). */
(function (global) {
  "use strict";
  var doc = document;

  /* The one word this file shows a person is in kit.js's table, so NovusKit.words() changes it with the rest (W15). */
  function yours(zone) { var w = global.NovusKit && global.NovusKit.words ? global.NovusKit.words().yourZone : ""; return (w || "Your time zone, {zone}").replace("{zone}", zone); }
  // Some browsers still give a few cities their old names. The list shows, and keeps, the names of today.
  var RENAMED = { "Asia/Calcutta": "Asia/Kolkata", "Asia/Saigon": "Asia/Ho_Chi_Minh", "Asia/Katmandu": "Asia/Kathmandu", "Asia/Rangoon": "Asia/Yangon",
    "Europe/Kiev": "Europe/Kyiv", "America/Godthab": "America/Nuuk", "Atlantic/Faeroe": "Atlantic/Faroe" };

  function all(selector, within) { return Array.prototype.slice.call((within || doc).querySelectorAll(selector)); }
  function at(event, selector) { return event.target.closest ? event.target.closest(selector) : null; }

  /* ---- Time zones (F12). data-zones on s-combo fills its list the first time its field is used: every zone the
     browser knows, by its city, the zone's name and today's offset, the person's own first and then from west to
     east. Without Intl.supportedValuesOf, the rows the product wrote stay. The offset of the zone picked stands in the
     field's s-ctl-ad. ---- */
  function zoneName(zone, when, style) {
    return new Intl.DateTimeFormat("en-GB", { timeZone: zone, timeZoneName: style }).formatToParts(when).filter(function (p) { return p.type === "timeZoneName"; })[0].value;
  }
  function fillZones(list, chosen) {
    var when = new Date(), mine = Intl.DateTimeFormat().resolvedOptions().timeZone, own = RENAMED[mine] || mine, seen = {};
    list.innerHTML = Intl.supportedValuesOf("timeZone").concat("UTC", mine).filter(function (z) { var now = RENAMED[z] || z; return !seen[now] && (seen[now] = 1); }).map(function (id) {
      var z = RENAMED[id] || id, m = zoneName(id, when, "longOffset").match(/([+-])(\d\d):(\d\d)/) || [0, "+", "0", "00"];
      return { z: z, by: (m[1] + 1) * (m[2] * 60 + +m[3]), utc: "UTC" + m[1] + +m[2] + (+m[3] ? ":" + m[3] : ""), city: z.split("/").pop().replace(/_/g, " "), name: zoneName(id, when, "longGeneric").replace(/^GMT.*/, function () { return zoneName(id, when, "long"); }) };
    }).sort(function (a, b) { return (b.z === own) - (a.z === own) || a.by - b.by || (a.city > b.city) - (a.city < b.city); }).map(function (r) {
      return '<li class="s-opt" role="option" aria-selected="' + (r.z === chosen) + '" data-value="' + r.z + '" data-offset="' + r.utc + '"><span class="s-opt-t">' + r.city +
        '</span><span class="s-opt-d">' + (r.z === own ? yours(r.name) : r.name) + '</span><span class="s-opt-k">' + r.utc + "</span></li>";
    }).join("");
  }
  doc.addEventListener("focusin", function (event) {
    var input = at(event, "[data-zones] input"), holder = input && input.closest("[data-zones]"), list = input && doc.getElementById(input.getAttribute("aria-controls"));
    if (!list || holder.getAttribute("data-zones") === "on" || !Intl.supportedValuesOf) return;
    fillZones(list, input.dataset.value);
    holder.setAttribute("data-zones", "on");
  });
  doc.addEventListener("change", function (event) {
    var input = at(event, "[data-zones] input"), ad = input && input.parentElement.querySelector(".s-ctl-ad"), row = ad && input.dataset.value && doc.getElementById(input.getAttribute("aria-controls")).querySelector('[data-value="' + input.dataset.value + '"]');
    if (row && row.hasAttribute("data-offset")) ad.textContent = row.getAttribute("data-offset");
  });

  /* ---- Formatted text (F13). s-rich-b is the text. The buttons of s-rich-bar say which marks it takes (data-mark: b, i,
     ul, ol, a), and so which marks a paste keeps. With no bar it takes plain text, as a note does. ---- */
  var MARKS = { b: "bold", i: "italic", ul: "insertUnorderedList", ol: "insertOrderedList" };
  var TAGS = { B: "b", STRONG: "b", I: "i", EM: "i", UL: "ul", OL: "ol", LI: "li", A: "a", BR: "br" };
  function esc(text) { return String(text).replace(/[&<>"]/g, function (c) { return "&#" + c.charCodeAt(0) + ";"; }); }
  function marksOf(rich) { var keep = {}; all("[data-mark]", rich).forEach(function (b) { keep[b.getAttribute("data-mark")] = 1; }); return keep; }
  function paintMarks(rich) {
    all("[data-mark]", rich).forEach(function (b) { var c = MARKS[b.getAttribute("data-mark")]; if (c) b.setAttribute("aria-pressed", String(doc.queryCommandState(c))); });
  }
  function backTo(rich) {
    var text = rich.querySelector(".s-rich-b"), sel = getSelection();
    text.focus();
    if (rich.range) { sel.removeAllRanges(); sel.addRange(rich.range); }
  }
  function mark(rich, name) {
    var text = rich.querySelector(".s-rich-b"), sel = getSelection(), node = sel.anchorNode, link;
    if (name !== "a") { text.focus(); doc.execCommand(MARKS[name]); paintMarks(rich); return; }
    // A link asks for its address in the panel s-rich-link, which its button opens as any panel of the kit (data-pop). The
    // words picked are kept for it. With the caret in a link already, the whole link changes.
    if (rich.querySelector('[data-mark="a"]').getAttribute("aria-expanded") === "true") return;
    link = node && text.contains(node) && (node.nodeType === 3 ? node.parentElement : node).closest("a");
    rich.range = sel.rangeCount && text.contains(sel.anchorNode) ? sel.getRangeAt(0) : null;
    if (link) { rich.range = doc.createRange(); rich.range.selectNode(link); }
    rich.querySelector(".s-rich-link input").value = link ? link.getAttribute("href") : "";
  }
  // The panel closes as the kit's do, and the focus goes back to the words it was opened for.
  function closeLink(rich) {
    var button = rich.querySelector('[data-mark="a"]');
    if (button.getAttribute("aria-expanded") === "true") button.click();
    backTo(rich);
  }
  function addLink(rich) {
    var v = rich.querySelector(".s-rich-link input").value.trim();
    closeLink(rich);
    if (!v) { doc.execCommand("unlink"); return; }
    // A web address or an email address. Anything else, such as a script, never becomes a link.
    if (!/^(https?:\/\/|mailto:)/i.test(v)) v = (/^[^\s@/:]+@[^\s@/]+$/.test(v) ? "mailto:" : "https://") + v.replace(/^[\w+.-]+:\/*/, "");
    if (getSelection().isCollapsed) doc.execCommand("insertHTML", false, '<a href="' + esc(v) + '">' + esc(v) + "</a>");
    else doc.execCommand("createLink", false, v);
  }
  /* What is pasted keeps its words, its lines and the marks the field offers. A bold or italic style becomes the mark;
     every other tag, style, class and attribute goes. */
  function cleanHtml(node, keep) {
    var out = "";
    node.childNodes.forEach(function (n) {
      if (n.nodeType === 3) { out += esc(n.data.replace(/\s+/g, " ")); return; }
      if (n.nodeType !== 1 || /^(SCRIPT|STYLE|TEMPLATE|HEAD|TITLE|META)$/.test(n.tagName)) return;
      var st = n.style || {}, tag = TAGS[n.tagName] || (/^(P|DIV|H\d|BLOCKQUOTE|PRE|TR)$/.test(n.tagName) ? "p" : ""), href = n.getAttribute("href") || "", inner = cleanHtml(n, keep);
      if (tag === "b" && /^(normal|[1-5]00)$/.test(st.fontWeight)) tag = "";
      if (!tag && (st.fontWeight === "bold" || st.fontWeight >= 600)) tag = "b";
      if (!tag && st.fontStyle === "italic") tag = "i";
      if (tag === "li" && !keep[TAGS[n.parentNode.tagName]]) tag = "p";
      if ((/^(b|i|ul|ol)$/.test(tag) && !keep[tag]) || (tag === "a" && !(keep.a && /^(https?:|mailto:)/i.test(href)))) tag = "";
      out += tag === "br" ? "<br>" : tag ? "<" + tag + (tag === "a" ? ' href="' + esc(href) + '"' : "") + ">" + inner + "</" + tag + ">" : inner;
    });
    return out;
  }

  /* ---- A mention (F13). In a text with data-mention, @ and up to two words after it open that list of people, with the
     combobox's keys; the first who matches is marked, so Enter or Tab takes them. The mention is the person's name, one
     piece the caret steps over, with their data-value. ---- */
  function mention(text) {
    var list = doc.getElementById(text.getAttribute("data-mention")), sel = getSelection(), node = sel.anchorNode, m;
    if (!list) return;
    if (sel.isCollapsed && node && node.nodeType === 3) m = node.data.slice(0, sel.anchorOffset).match(/(^|\s)@([^\s@]*( [^\s@]*)?)$/);
    if (!m) { global.NovusKit.offer(text, list); return; }
    var from = sel.anchorOffset - m[2].length - 1, to = sel.anchorOffset;
    global.NovusKit.offer(text, list, m[2], function (row) {
      var r = doc.createRange(), tag = doc.createElement("span"), gap = doc.createTextNode("\u00a0");
      tag.className = "s-at";
      tag.contentEditable = "false";
      tag.setAttribute("data-value", row.getAttribute("data-value") || "");
      tag.textContent = (row.querySelector(".s-opt-t") || row).textContent.trim();
      r.setStart(node, from);
      r.setEnd(node, to);
      r.deleteContents();
      r.insertNode(gap);
      r.insertNode(tag);
      r.setStartAfter(gap);
      r.collapse(true);
      sel.removeAllRanges();
      sel.addRange(r);
      text.dispatchEvent(new Event("input", { bubbles: true }));
    }, { getBoundingClientRect: function () {
      var c = sel.rangeCount && sel.getRangeAt(0).getBoundingClientRect(), t = text.getBoundingClientRect();
      return c && c.height ? { left: c.left, top: c.top, bottom: c.bottom, width: Math.min(t.width, 320) } : t;
    } });
  }

  /* ---- One listener for each kind of act. Clicks are heard first, so the words picked are kept before the kit opens the
     panel of a link. ---- */
  doc.addEventListener("click", function (event) {
    var hit = at(event, ".s-rich-bar [data-mark]"), go = at(event, ".s-rich-link .s-btn");
    if (hit) mark(hit.closest(".s-rich"), hit.getAttribute("data-mark"));
    else if (go) { addLink(go.closest(".s-rich")); event.stopPropagation(); }
  }, true);
  // The bar keeps the focus, and the words picked, in the text.
  doc.addEventListener("mousedown", function (event) { if (at(event, ".s-rich-bar")) event.preventDefault(); });
  // Ctrl or Cmd with B, I and K, when the bar offers the mark. They are heard first, so Ctrl K in the text makes a link and does not open
  // the command menu. The browser's own marks, such as underline, are never made.
  doc.addEventListener("keydown", function (event) {
    var text = event.target, rich = text.matches && text.matches(".s-rich-b") && text.closest(".s-rich");
    var k = rich && (event.ctrlKey || event.metaKey) && !event.altKey && { b: "b", i: "i", u: "u", k: "a" }[event.key.toLowerCase()];
    if (event.key === "Escape" && at(event, ".s-rich-link")) { event.stopPropagation(); closeLink(at(event, ".s-rich")); }
    if (!k) return;
    event.preventDefault();
    event.stopPropagation();
    if (k === "a" && marksOf(rich).a) rich.querySelector('[data-mark="a"]').click();
    else if (marksOf(rich)[k]) mark(rich, k);
  }, true);
  doc.addEventListener("keydown", function (event) {
    var key = event.key, active = doc.activeElement, rich = active && active.closest && active.closest(".s-rich"), bar = rich && active.closest(".s-rich-bar");
    if (!rich) return;
    if (bar && ["ArrowRight", "ArrowLeft", "Home", "End"].indexOf(key) > -1) {
      // The W3C's toolbar: the arrows, Home and End move along it, and one button stays in the Tab order.
      var items = all("button:not(:disabled)", bar), i = items.indexOf(active);
      var to = items[key === "Home" ? 0 : key === "End" ? items.length - 1 : (i + (key === "ArrowRight" ? 1 : -1) + items.length) % items.length];
      event.preventDefault();
      items.forEach(function (b) { b.tabIndex = b === to ? 0 : -1; });
      to.focus();
    } else if (key === "Enter" && active.closest(".s-rich-link")) { event.preventDefault(); addLink(rich); }
  });
  doc.addEventListener("input", function (event) {
    var text = event.target, rich = text.matches && text.matches(".s-rich-b") && text.closest(".s-rich"), keep = rich && rich.querySelector('input[type="hidden"]');
    if (!text.matches || !text.matches(".s-rich-b")) return;
    // An empty text shows its example again, and a hidden field in the form keeps the text.
    if (!text.textContent.trim() && !text.querySelector("li,.s-at")) text.innerHTML = "";
    if (keep) keep.value = text.innerHTML;
    if (text.hasAttribute("data-mention")) mention(text);
  });
  doc.addEventListener("paste", function (event) {
    var text = at(event, ".s-rich-b"), data = event.clipboardData;
    if (!text || !data) return;
    var keep = marksOf(text.closest(".s-rich") || text), html = data.getData("text/html"), t = doc.createElement("template");
    event.preventDefault();
    if (html && Object.keys(keep).length) { t.innerHTML = html; doc.execCommand("insertHTML", false, cleanHtml(t.content, keep)); }
    else doc.execCommand("insertText", false, data.getData("text/plain"));
  });
  // A hidden field holds the text from the start, so a form sent unchanged sends it too.
  all('.s-rich input[type="hidden"]').forEach(function (keep) { var text = keep.parentElement.querySelector(".s-rich-b"); if (text && !keep.value) keep.value = text.innerHTML; });
  doc.addEventListener("selectionchange", function () {
    var text = doc.activeElement;
    if (!text || !text.matches || !text.matches(".s-rich-b")) return;
    doc.execCommand("defaultParagraphSeparator", false, "p");
    if (text.closest(".s-rich")) paintMarks(text.closest(".s-rich"));
  });
}(window));
