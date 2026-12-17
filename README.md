# 🪔 Bharat Tycoon — Royal Edition (Dalal Street to Dilli)

A full digital board game **and** a printable tabletop companion, built from your banker-studio prototype and the 3D-render vision.

## Run it
* **Just open `index.html`** (works from `file://`, no server, no build step), or open the single-file **`dist/bharat-tycoon.html`**.
* Fonts (Cinzel, Plus Jakarta Sans, JetBrains Mono) load from Google Fonts when online; the game falls back to system fonts offline.
* Keys: **Space** roll / end turn · **M** manage assets · **T** trade.

## What's in the game
| Area | Features |
|---|---|
| Players | 2–6, human or bot (Easy / Normal / Shark), hot-seat, 6 tokens (chai, ambassador, rickshaw, bull, Vande Bharat, kalash) |
| Turn flow | 2 ivory dice + saffron **Season die** (monsoon, wedding, UPI cashback, bull run), doubles, 3-doubles → jail |
| Property | buy / auction, even-build, 4 shops → 5★ Haveli → SEZ skyscraper, bank supply limits, mortgage & redeem, utilities, transit hubs |
| Deals | player-to-player **trading** (cash, deeds, keep-cards), **50-50 Joint Ventures** (split build cost and rent) |
| India twist | **Khoka** hidden cash (seized at the ED Raid, +10% yield each FY), **Diwali Mela** jackpot pot, **SEBI Circuit Breaker**, **IPO Launchpad**, GST slab, Police/Tax Warrant |
| Cards | 16 Dalal Street + 16 Sarkar Policy cards — every one is executed by the engine |
| Winning | Classic (last tycoon), Sprint (first to ₹5000L net worth, default) or Timed (richest after N rounds); end screen with net-worth chart |
| Studio tabs | **Deeds**, **Cards**, **Currency** (RBI notes, Khoka envelopes, JV forms) are print-ready (dashed cut lines, A4) · **Banker Desk** manual overrides for tabletop use · **Customize** rename spaces, retune prices/rents/build costs, export/import JSON |
| Extras | animated dice & token movement, WebAudio sound effects (no audio files), autosave + continue, export/import saves, phone-friendly layout |

## Files
```
index.html            page shell (loads everything below as classic scripts)
data/config.js        economy, colour groups, rent ladders, tokens, RBI notes, defaults
data/spaces.js        the 48 board spaces            data/cards.js   the 32 cards
src/core/             rules.js (pure rules) · game.js (state machine) · ai.js (bots) · util.js
src/ui/               art.js (all SVG illustrations) · board.js · panels.js · dialogs.js · studio.js · sfx.js
src/main.js           controller: turn pump, animation, input, save/load
styles/               tokens · layout-board · components-jharokha · components-tokens · print-studio
tools/sim.js          headless bot soak-test:   node tools/sim.js 100 4 original
tools/build.js        node tools/build.js  → dist/bharat-tycoon.html + data/*.json exports
```

## Tuning
* Rent ladder (`original` 5/15/35/50/70/100× vs `balanced`), start cash, salary, Khoka caps, win mode: **New Game → Rules** or `data/config.js → defaults`.
* Edit prices/rents/names in the **Customize** tab (saved in your browser) or directly in `data/spaces.js`.
* Soak test: 150 four-player bot games all finish (median ≈ 75 rounds), 0 errors.

## Housekeeping
`src/core/KhokaAndRaidEngine.js`, `src/core/RentCalculator.js` and `src/state/DiagnosticInspector.js` are leftovers from the previous iteration (unused, safe to delete).
