# Dogear Duel

A single-player card battle game played inside a pop-up storybook. It runs in the browser with no build step.

## How a run works

- You start with 15 random common cards and climb through seven rivals.
- In each clash, the card that costs its owner more HP is shredded for good, from the deck and the collection. Equal damage shreds nothing.
- A duelist with no HP or no cards left loses.
- Each win pays coins. Cash out to bank them, or go on to the next rival. Losing a duel ends the run and forfeits the coins from that run.
- Between duels, refill the deck to 15 from the collection. Between runs, the vending machine sells packs of two commons and one uncommon (4 in 5) or rare (1 in 5) for banked coins. A deck holds up to 3 copies of a card, and duplicates can be shredded for coins.
- If you can't refill the deck, the run ends and you keep its coins. If a run leaves you short of a deck, you get 5 free packs.

Prices, payouts and the loss rule are in `ECON` in `sim.js`. Set `lossTakesRunCoins` to `false` to keep coins after a loss, or `packsMidRun` to `true` to let the vending machine open during a run.

## Play it locally

The game loads its 3D library as a module, so it needs a web server rather than a double-clicked file:

```
python3 -m http.server 8123
```

Then open http://localhost:8123/

## What is where

| File | What it does |
|---|---|
| `index.html`, `style.css` | Page and styling |
| `sim.js` | Rules, cards, rivals and the computer opponent. No browser code, so it also runs in Node |
| `game.js` | Screens, saving and input |
| `arena.js` | The 3D pop-up book |
| `art.js` | Paper creatures and scenery, drawn as SVG |
| `audio.js`, `audio/` | Sound effects and music |
| `music/` | Scores for the music, as MIDI and Python source |
| `tests/` | `unit.js` checks the rules, `bal.js` card balance and `camp.js` whole runs, all in Node. `shop.js` and `full.js` play the game in a browser and need Playwright and the local server. Set `FLAT=1` to run them without 3D, which is much faster |

Progress is saved in the browser with `localStorage`. Settings has buttons to save the game to a JSON file and load it back.

The Website and Patreon buttons on the title screen come from `LINKS` at the top of `game.js`.

## Releasing a new version

Raise `VERSION` in `game.js` and the number in `version.json` together. Open copies of the game check `version.json` and show a Refresh button when it is higher than their own.

## Third-party code

`three.module.min.js` and `three.core.min.js` are three.js r180, under the MIT license.
