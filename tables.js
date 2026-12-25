/* Novus design system 1.13, tables. Optional. What a person does to a table, and to the list beside a record, for a
   product without a framework doing it (U7, U19):

     <div class="s-more-menu" data-cols="requests">   the Columns menu shows or hides a column of table#requests, never the first,
                                                      and its Rows makes them compact or roomy (data-dense, U10)
     <table class="s-tbl" data-resize>                each head has an edge to drag, or to move with the arrows, Home and End
     <div class="s-beside-sep" role="separator">      the same edge, between the list and the record
     <button class="s-edit" data-edit="Owner">        the value is edited in its cell: Enter or F2, then Enter, Escape or Tab

   An edge is dragged, or pressed once and put down by the next press. A double press puts it back. The columns and the widths are kept in this browser, for each table by its id,
   for each pane by the id its edge controls. A cell that is saved sends novus:edit on its button, with detail.value and
   detail.before; detail.wait(promise) says Saving, then Saved, or the words the promise is refused with. A listener may set
   detail.value to the way the product writes it.
   Load it after kit.min.js, on a page that has one of these. It loads nothing and sends nothing. */
(function (global) {
  "use strict";
  var doc = document, root = doc.documentElement, made = 0;
  function read(name) { try { return localStorage.getItem("novus." + name); } catch (e) { return null; } }
  function write(name, value) {
    try { if (value === null) localStorage.removeItem("novus." + name); else localStorage.setItem("novus." + name, value); } catch (e) { /* a private window */ }
  }
  function all(selector, within) { return Array.prototype.slice.call((within || doc).querySelectorAll(selector)); }

  /* ---- Columns and edges. A column's key is its data-col, or its place. Widths are pixels; a column kept wider or
     narrower holds its width, and the last one shown takes what is left. A pane's edge is a share of the whole. ---- */
  function kept(name) { try { return JSON.parse(read(name)) || {}; } catch (e) { return {}; } }
  function heads(t) { return t.tHead ? Array.prototype.slice.call(t.tHead.rows[0].cells) : []; }
  function keyOf(th) { return th.getAttribute("data-col") || String(th.cellIndex); }
  function remPx(name) { var css = getComputedStyle(root); return parseFloat(css.getPropertyValue(name)) * parseFloat(css.fontSize); }
  function offCols(t) {
    var s = kept("table." + t.id), menu = doc.querySelector('[data-cols="' + t.id + '"]');
    return s.off || (menu ? all('[data-col][aria-checked="false"]', menu).map(function (i) { return i.getAttribute("data-col"); }) : []);
  }
  function columns(t) {
    var off = offCols(t), gone = heads(t).map(function (th, i) { return i > 0 && off.indexOf(keyOf(th)) > -1; });
    all("tr", t).forEach(function (row) {
      var at = 0;
      Array.prototype.forEach.call(row.cells, function (cell) {
        var span = +(cell.getAttribute("data-span") || cell.colSpan), out = 0;
        for (var k = at; k < at + span; k++) if (gone[k]) out++;
        if (span > 1) { cell.setAttribute("data-span", span); cell.colSpan = Math.max(1, span - out); }
        cell.hidden = out === span;
        at += span;
      });
    });
    all('[data-cols="' + t.id + '"] [data-col]').forEach(function (i) { i.setAttribute("aria-checked", String(off.indexOf(i.getAttribute("data-col")) < 0)); });
  }
  // Compact or roomy rows (U10), kept with the columns. Roomy until the person chooses, unless the table is written compact.
  function dense(t) {
    var on = kept("table." + t.id).dense;
    if (on === undefined) on = t.classList.contains("s-tbl--dense");
    t.classList.toggle("s-tbl--dense", on);
    all('[data-cols="' + t.id + '"] [data-dense]').forEach(function (i) { i.setAttribute("aria-checked", String(i.getAttribute("data-dense") === String(on))); });
  }
  function widths(t) {
    var w = kept("table." + t.id).w || {}, min = remPx("--nt-w-xs"), shown = heads(t).filter(function (th) { return !th.hidden; });
    heads(t).forEach(function (th) {
      if (th.querySelector(".s-colsize") || th.classList.contains("s-sel")) return;
      var edge = doc.createElement("span");
      edge.className = "s-colsize";
      edge.tabIndex = 0;
      edge.setAttribute("role", "separator");
      edge.setAttribute("aria-orientation", "vertical");
      edge.setAttribute("aria-label", "Width of " + th.textContent.trim());
      th.appendChild(edge);
    });
    t.removeAttribute("data-sized");
    heads(t).forEach(function (th) { th.style.width = ""; });
    // The table keeps its own layout, so a column is never narrower than its longest word, and the last takes the rest.
    if (Object.keys(w).length) {
      shown.map(function (th) { return th.offsetWidth; }).forEach(function (natural, i) {
        if (i < shown.length - 1) shown[i].style.width = Math.max(min, w[keyOf(shown[i])] || natural) + "px";
      });
      t.setAttribute("data-sized", "");
    }
    shown.forEach(function (th) { var e = th.querySelector(".s-colsize"); if (e) say(e, th.offsetWidth); });
  }
  function say(edge, v) {
    edge.setAttribute("aria-valuenow", Math.round(v));
    if (edge.classList.contains("s-colsize")) {
      edge.setAttribute("aria-valuemin", Math.round(remPx("--nt-w-xs")));
      edge.setAttribute("aria-valuemax", Math.round(Math.max(remPx("--nt-w-xs"), (edge.closest(".s-scroll") || edge.closest("table").parentElement).clientWidth)));
      edge.setAttribute("aria-valuetext", Math.round(v) + " pixels");
    }
  }
  function paneOf(edge) { return doc.getElementById(edge.getAttribute("aria-controls")); }
  function startPane(edge) {
    var v = read("pane." + edge.getAttribute("aria-controls")), pane = paneOf(edge);
    if (v) edge.parentElement.style.setProperty("--beside-l", v + "%");
    if (pane && edge.offsetParent) say(edge, v || pane.offsetWidth / edge.parentElement.clientWidth * 100);
  }
  /* Where an edge may go, in its own unit: pixels for a column, a share of the whole for a pane. */
  function room(edge) {
    var col = edge.classList.contains("s-colsize");
    return col ? [remPx("--nt-w-xs"), +edge.getAttribute("aria-valuemax"), 16, 1]
      : [+edge.getAttribute("aria-valuemin") || 20, +edge.getAttribute("aria-valuemax") || 60, 2, 100 / edge.parentElement.clientWidth];
  }
  function moveEdge(edge, v) {
    var r = room(edge), th = edge.closest("th");
    v = Math.max(r[0], Math.min(r[1], v));
    if (th) {
      var t = th.closest("table");
      if (!t.hasAttribute("data-sized")) { var s = kept("table." + t.id); s.w = s.w || {}; s.w[keyOf(th)] = th.offsetWidth; write("table." + t.id, JSON.stringify(s)); widths(t); }
      th.style.width = v + "px";
      v = th.offsetWidth;
    } else edge.parentElement.style.setProperty("--beside-l", v + "%");
    say(edge, v);
    return v;
  }
  // Kept for the person, or put back when v is null.
  function keepEdge(edge, v) {
    var th = edge.closest("th");
    if (th) {
      var t = th.closest("table"), s = kept("table." + t.id);
      s.w = s.w || {};
      if (v === null) delete s.w[keyOf(th)]; else s.w[keyOf(th)] = Math.round(v);
      write("table." + t.id, JSON.stringify(s));
      widths(t);
      return;
    }
    write("pane." + edge.getAttribute("aria-controls"), v === null ? null : String(Math.round(v * 10) / 10));
    if (v === null) edge.parentElement.style.removeProperty("--beside-l");
    startPane(edge);
  }
  /* Dragged, or picked up by a press and put down by the next one, so a single tap does it too (Y10). Escape puts it back. */
  var dragging = null;
  function drop(keep) {
    var d = dragging;
    dragging = null;
    d.edge.removeAttribute("data-moving");
    if (!keep) { if (d.to !== undefined) moveEdge(d.edge, d.from); return; }
    if (d.to !== undefined && Math.abs(d.to - d.from) >= 1) keepEdge(d.edge, d.to);
  }
  function stopClick(event) { event.preventDefault(); event.stopPropagation(); }
  doc.addEventListener("pointerdown", function (event) {
    if (dragging && dragging.picked) {
      event.preventDefault();
      dragging.to = moveEdge(dragging.edge, dragging.from + (event.clientX - dragging.x) * dragging.per);
      doc.addEventListener("click", stopClick, { capture: true, once: true });
      drop(true);
      return;
    }
    var edge = event.target.closest && event.target.closest(".s-colsize,.s-beside-sep");
    if (!edge || event.button) return;
    event.preventDefault();
    edge.focus();
    edge.setPointerCapture(event.pointerId);
    edge.setAttribute("data-moving", "");
    var dir = getComputedStyle(edge).direction === "rtl" ? -1 : 1;
    dragging = { edge: edge, x: event.clientX, from: +edge.getAttribute("aria-valuenow"), per: room(edge)[3] * dir, down: true };
  });
  doc.addEventListener("pointermove", function (event) {
    if (!dragging || (!dragging.picked && !dragging.down)) return;
    if (dragging.down && dragging.to === undefined && Math.abs(event.clientX - dragging.x) < 3) return;
    dragging.to = moveEdge(dragging.edge, dragging.from + (event.clientX - dragging.x) * dragging.per);
  });
  ["pointerup", "pointercancel"].forEach(function (kind) {
    doc.addEventListener(kind, function () {
      if (!dragging || !dragging.down) return;
      dragging.down = false;
      if (dragging.to === undefined && kind === "pointerup") dragging.picked = true;
      else drop(kind === "pointerup");
    });
  });
  doc.addEventListener("dblclick", function (event) {
    var edge = event.target.closest && event.target.closest(".s-colsize,.s-beside-sep");
    if (!edge) return;
    if (dragging) drop(false);
    keepEdge(edge, null);
  });
  function keyEdge(event, edge) {
    var r = room(edge), now = +edge.getAttribute("aria-valuenow"), rtl = getComputedStyle(edge).direction === "rtl";
    if (dragging && event.key === "Escape") { event.preventDefault(); drop(false); return; }
    // Enter makes the list as narrow as it may be, and puts it back: the W3C's window splitter.
    if (event.key === "Enter" && edge.classList.contains("s-beside-sep")) {
      var was = edge.getAttribute("data-was");
      event.preventDefault();
      if (now > r[0]) { edge.setAttribute("data-was", now); keepEdge(edge, moveEdge(edge, r[0])); } else { edge.removeAttribute("data-was"); keepEdge(edge, was ? moveEdge(edge, +was) : null); }
      return;
    }
    var to = { ArrowLeft: now - r[2], ArrowRight: now + r[2], Home: r[0], End: r[1] }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    if (rtl && event.key.indexOf("Arrow") === 0) to = 2 * now - to;
    keepEdge(edge, moveEdge(edge, to));
  }

  /* ---- A value edited in its cell. The field opens where the value stood, and nothing typed is lost: a value that was
     refused opens again with what was typed and why (U2). ---- */
  var editing = null, ALERT = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z"/><path d="M12 7.5v5.5M12 16.5h.01"/></svg>';
  function valueOf(button) { return button.textContent.trim(); }
  function sayEdit(button, words, bad) {
    var next = button.parentElement.querySelector(".s-edit-say");
    if (next) next.remove();
    if (!words) return;
    next = doc.createElement("p");
    next.className = "s-edit-say" + (bad ? " s-field__error" : "");
    next.id = button.id ? button.id + "-say" : "s-edit-" + (++made);
    next.setAttribute("role", bad ? "alert" : "status");
    next.innerHTML = bad ? ALERT + "<span></span>" : "<span></span>";
    next.lastChild.textContent = words;
    (editing && editing.button === button ? editing.input : button).insertAdjacentElement("afterend", next);
    if (!bad && words === "Saved") setTimeout(function () { if (next.isConnected && next.textContent === "Saved") next.remove(); }, 4000);
    return next;
  }
  function openEdit(button) {
    if (editing) saveEdit(0, true);
    var input = doc.createElement("input"), wrong = button.parentElement.querySelector(".s-edit-say.s-field__error");
    input.className = "s-input" + (button.closest(".s-num") ? " s-num" : "");
    input.value = button.dataset.typed !== undefined ? button.dataset.typed : valueOf(button);
    input.setAttribute("aria-label", button.getAttribute("data-edit"));
    if (wrong) { input.setAttribute("aria-invalid", "true"); input.setAttribute("aria-describedby", wrong.id); }
    button.hidden = true;
    button.insertAdjacentElement("afterend", input);
    editing = { button: button, input: input };
    input.focus();
    input.select();
  }
  function closeEdit(e, stay) { e.input.remove(); e.button.hidden = false; if (stay) e.button.focus(); }
  // by: 1 or -1 opens the next or the one before; left: the focus has gone elsewhere, so a mistake closes the field too.
  function saveEdit(by, left) {
    var e = editing, button = e && e.button;
    if (!e) return false;
    var value = e.input.value.trim(), before = valueOf(button), wait = null, label = button.getAttribute("aria-label");
    if (value === before) { editing = null; delete button.dataset.typed; sayEdit(button); closeEdit(e, !left && !by); return true; }
    if (!value && button.hasAttribute("data-required")) {
      var why = button.getAttribute("data-error") || "Enter a value.";
      if (left) { editing = null; button.dataset.typed = ""; closeEdit(e); sayEdit(button, why, true); return false; }
      e.input.setAttribute("aria-invalid", "true");
      e.input.setAttribute("aria-describedby", sayEdit(button, why, true).id);
      return false;
    }
    editing = null;
    var told = { value: value, before: before, wait: function (p) { wait = p; } };
    button.dispatchEvent(new CustomEvent("novus:edit", { bubbles: true, detail: told }));
    value = String(told.value);
    Array.prototype.slice.call(button.childNodes).forEach(function (n) { if (n.nodeType === 3) n.remove(); });
    button.insertBefore(doc.createTextNode(value), button.firstChild);
    if (label && label.slice(label.length - before.length) === before) button.setAttribute("aria-label", label.slice(0, label.length - before.length) + value);
    delete button.dataset.typed;
    closeEdit(e, !left && !by);
    sayEdit(button, wait ? "Saving" : "Saved");
    if (wait) Promise.resolve(wait).then(function () { sayEdit(button, "Saved"); }, function (why) {
      button.firstChild.nodeValue = before;
      if (label) button.setAttribute("aria-label", label);
      button.dataset.typed = value;
      sayEdit(button, typeof why === "string" ? why : "Not saved. Try again", true);
    });
    return true;
  }
  function keyEdit(event) {
    var key = event.key, e = editing;
    if (key === "Escape") { event.preventDefault(); event.stopPropagation(); editing = null; delete e.button.dataset.typed; sayEdit(e.button); closeEdit(e, true); return; }
    if (key === "Enter") { event.preventDefault(); saveEdit(0); return; }
    if (key !== "Tab") return;
    var t = e.button.closest("table"), list = t ? all(".s-edit[data-edit]", t) : [], next = list[list.indexOf(e.button) + (event.shiftKey ? -1 : 1)];
    if (next) { event.preventDefault(); if (saveEdit(1)) openEdit(next); }
    else if (!saveEdit(0)) event.preventDefault();
  }

  /* A table or a pane that arrives later, as a framework draws it, is set up as it comes: once a frame. */
  var arranged = new WeakSet(), later = 0;
  function arrange() {
    later = 0;
    all("[data-cols]").forEach(function (menu) { var t = doc.getElementById(menu.getAttribute("data-cols")); if (t) { columns(t); dense(t); } });
    all("table[data-resize],.s-beside-sep").forEach(function (el) { if (arranged.has(el)) return; arranged.add(el); if (el.tagName === "TABLE") widths(el); else startPane(el); });
  }
  doc.addEventListener("click", function (event) {
    var hit = event.target.closest && event.target.closest("[data-cols] [data-col],[data-cols] [data-dense],.s-edit[data-edit]");
    if (!hit) return;
    if (hit.classList.contains("s-edit")) { openEdit(hit); return; }
    var t = doc.getElementById(hit.closest("[data-cols]").getAttribute("data-cols")), s = kept("table." + t.id), off = offCols(t).slice(), k = off.indexOf(hit.getAttribute("data-col"));
    if (hit.hasAttribute("data-dense")) { s.dense = hit.getAttribute("data-dense") === "true"; write("table." + t.id, JSON.stringify(s)); dense(t); return; }
    if (k > -1) off.splice(k, 1); else off.push(hit.getAttribute("data-col"));
    s.off = off;
    write("table." + t.id, JSON.stringify(s));
    columns(t);
    if (t.hasAttribute("data-resize")) widths(t);
  });
  // First, so Escape in a cell's field is the field's, and not a dialog's or a menu's.
  doc.addEventListener("keydown", function (event) {
    var active = doc.activeElement;
    if (editing && active === editing.input) keyEdit(event);
    else if (active && active.matches(".s-colsize,.s-beside-sep")) keyEdge(event, active);
    else if (event.key === "F2" && active && active.matches(".s-edit[data-edit]")) { event.preventDefault(); openEdit(active); }
  }, true);
  doc.addEventListener("focusout", function (event) {
    if (editing && event.target === editing.input) saveEdit(0, true);
    if (dragging && dragging.picked && event.target === dragging.edge) drop(false);
  });
  function start() {
    arrange();
    new MutationObserver(function () { if (!later) later = requestAnimationFrame(arrange); }).observe(doc.body, { childList: true, subtree: true });
    if (doc.fonts) doc.fonts.ready.then(function () { all("table[data-sized]").forEach(widths); });
  }
  if (doc.readyState === "loading") doc.addEventListener("DOMContentLoaded", start); else start();
}(window));
