# Deal Radar — Black Friday & Cyber Monday 2026

[![make.fun](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/nangpin23-design/black-friday-deal-finder-01/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/nangpin23-design/black-friday-deal-finder-01/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

An entry for the [make.fun](https://make.fun) bounty **black-friday-deal-finder-01** — “Build the best real Black Friday deal finder”.

Deal Radar is a static site listing 24 real Black Friday and Cyber Monday 2026 deals from Best Buy, Walmart and Amazon. Every deal was found and checked by hand on 28 Nov 2026, the day after Black Friday, and each card records the product, the store, the store link, the sale price, the usual price, the source that named it and the time it was checked. The discount on every card is computed from the two prices, and each card carries an honest signal — new low, strong deal, good deal, modest cut or routine sale — with the reason in plain words.

## What it does

- **Search** across products and stores, and **filter** by category, store and minimum discount — all of it works, in the browser, from static files.
- **Sort** by biggest discount, biggest saving, lowest price or name.
- A live summary line shows how many deals match, the total saving on the page and the best discount.
- The layout works on desktop and on a phone.

## How it is built

- `main.ts` (Node 22, no network at runtime) writes the deals data into `app/data.js`, copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with `buildDossier` from `vendor/makefun-frontend.ts`. It is deterministic: run it twice and the output is byte-for-byte identical.
- `app/` is the site itself: `index.html`, `style.css`, `main.js` and the generated `data.js`. No build step, no network requests, every file it loads lives under `app/`.
- `screenshots/` holds real renders of this site (desktop, filtered view and phone size).

## Run it

```sh
# Build the output directory (defaults to /output; override with MAKEFUN_OUTPUT_DIR)
node main.ts
# or serve the site directly:
npx serve app
```

Then open `app/index.html` in a browser.
