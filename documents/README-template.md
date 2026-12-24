# novasample

Flags a request when a check finds something, and lets an approver approve it or send it back.

![A request goes through four checks, and what a check flags waits for an approver](docs/diagram.svg)

| | |
|---|---|
| Who uses it | Approvers and supervisors in a company |
| State | In use since 12 Mar 2026, version 2.3.0 |
| Looked after by | Operations, Alex Morgan |
| Design | Novus design system 1.11 |

## Start it

You need Docker 27 or newer and 4 GB of free memory.

```bash
cp .env.example .env
docker compose up -d
```

Open <http://localhost:8080> and sign in as `approver` with the password from `.env`. The first start takes two minutes, because it loads the sample requests.

## Use it

| To do this | Go to |
|---|---|
| Approve a request or send it back | Requests, Waiting |
| Change a budget | Settings, Budgets |
| See who did what | Records, Activity |

## Set it

| Name | What it does | If you leave it out |
|---|---|---|
| `NS_TEAM_BUDGET` | The most a team spends in a day, in USD | `5000` |
| `NS_TIME_ZONE` | The time zone on every screen | `UTC` |
| `NS_DATABASE_URL` | Where the records are | It does not start |

## Check it

```bash
npm test
npm run check:design
```

Both finish with no error before a change goes in.

## When something is wrong

| What you see | What to do |
|---|---|
| `NS_DATABASE_URL is not set` | Copy `.env.example` to `.env` and fill it in |
| The list of requests is empty | Run `npm run sample` to load the sample requests |
| Sign-in goes round in a circle | Set the clock on the server, it is over a minute out |

## More

- [How it is built](docs/how-it-is-built.md)
- [How to run it for a company](docs/run.md)
- [What changed in each version](CHANGELOG.md)

Copyright 2026 Novus Technologies Pte Ltd. Not for use outside Novus and its clients.
