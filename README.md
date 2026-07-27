# Off-Ramp Router

Compares instant crypto → NGN off-ramp apps (Busha, Spenda, Breet, Yellow Card,
Cheda, Roqqu, Bitmama, Monica, Quidax…) and shows which one pays out the most
naira right now — no P2P.

## ⚠️ Before you show this to anyone

The numbers in `manual-rates.json` right now are **placeholders I made up as
an example of the shape of the data** — not real rates. Open each app, get
their current USDT sell rate, and replace the `sellRate` values before you
publish this. Update it regularly (rates move daily) — that file is the one
thing you'll be maintaining by hand.

## How it works

- `index.html` — the whole front end (receipt/POS-slip themed). No build step.
- `netlify/functions/get-rates.js` — a serverless function that:
  - pulls a **live** rate from Quidax's public ticker endpoint (no API key needed)
  - merges in the **manual** rates from `manual-rates.json`
  - returns everything as JSON to the front end
- `manual-rates.json` — hand-maintained rates for every platform that doesn't
  expose a public, no-auth rate endpoint. This is most of them — Busha,
  Spenda, Breet, Yellow Card, Cheda, Roqqu, Bitmama, Monica all require either
  an account/API key or don't publish one at all, so I didn't build a scraper
  against their apps.

## Deploy to Netlify

**Option A — drag and drop (fastest):**
1. Zip this folder (or use the one I gave you).
2. Go to [app.netlify.com/drop](https://app.netlify.com/drop) and drop it in.
3. Done — you'll get a live URL immediately. Netlify auto-detects the
   `netlify/functions` folder and deploys `get-rates.js` as a serverless function.

**Option B — GitHub (better for ongoing updates):**
1. Push this folder to a new GitHub repo.
2. In Netlify: **Add new site → Import an existing project → GitHub** → pick the repo.
3. Build settings are already in `netlify.toml` — no config needed, just deploy.
4. Every time you edit `manual-rates.json` and push, Netlify redeploys automatically.

## Adding more live rate sources later

If a platform ever gives you real API access (even a "get a quote" endpoint
used internally by their own web widget), add a `fetchX()` function in
`get-rates.js` next to `fetchQuidax()`, following the same shape:

```js
{ platform, asset, sellRate, url, updatedAt, source: "live" }
```

Then include it in the `Promise.all([...])` call in the handler.

## Local testing

```bash
npm install -g netlify-cli
netlify dev
```

This runs the function locally so `/api/rates` resolves without deploying.
