# DealHound — Black Friday 2026, checked live

[![Black Friday Deal Finder](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/jozzy001mail/black-friday-deal-finder-01/rank.svg)](https://make.fun/c/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/jozzy001mail/black-friday-deal-finder-01/reward.svg)](https://make.fun/c/black-friday-deal-finder-01)

A static Black Friday / Cyber Monday deal finder. 39 real deals — Apple, Sony, Samsung, Nintendo, Dyson, LG and more at Amazon, Best Buy and Walmart — each with its sale price, usual price, saving, the time its price was checked (Fri 27 Nov 2026), the deals source the price was read in, a link to the product at the store, and an honest verdict on whether it is really a deal: **New low**, **Strong deal**, **Good deal** or **Routine cut**.

Search and filter by category, store, minimum discount and verdict; sort by best deal, biggest % off, biggest $ saving, or price. Every deal has its own detail page. The site is plain static files under `app/` — no build step, no network request — and works on desktop and phone.

## Run it

```sh
node serve.ts            # serves app/ at http://localhost:8080
```

Or open `app/index.html` from any static file server.

## How it was built

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with `buildDossier` from `vendor/makefun-frontend.ts`.

## Entry

Built for [make.fun's Black Friday deal finder competition](https://make.fun/c/black-friday-deal-finder-01) — $250 shared by the 20 highest-ranked entries, deadline 29 Nov 2026.
