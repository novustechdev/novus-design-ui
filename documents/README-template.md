# novasample

Holds a payment when a check finds something, and lets an officer release it or return it.

![A payment goes through four checks, and what a check holds waits for an officer](docs/diagram.svg)

| | |
|---|---|
| Who uses it | Payment officers and supervisors in a bank |
| State | In use since 12 Mar 2026, version 2.3.0 |
| Looked after by | Payment operations, Nuwan Perera |
| Design | Novus design system 1.6 |

## Start it

You need Docker 27 or newer and 4 GB of free memory.

```bash
cp .env.example .env
docker compose up -d
```

Open <http://localhost:8080> and sign in as `officer` with the password from `.env`. The first start takes two minutes, because it loads the sample payments.

## Use it

| To do this | Go to |
|---|---|
| Release or return a payment | Payments, On hold |
| Change a limit | Settings, Limits |
| See who did what | Records, Activity |

## Set it

| Name | What it does | If you leave it out |
|---|---|---|
| `NS_DAILY_LIMIT` | The most an account sends in a day, in LKR | `5000000` |
| `NS_TIME_ZONE` | The time zone on every screen | `Asia/Colombo` |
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
| The list of payments is empty | Run `npm run sample` to load the sample payments |
| Sign-in goes round in a circle | Set the clock on the server, it is over a minute out |

## More

- [How it is built](docs/how-it-is-built.md)
- [How to run it for a bank](docs/run.md)
- [What changed in each version](CHANGELOG.md)

Copyright 2026 Novus Technologies Pte Ltd. Not for use outside Novus and its customers.
