# Dogear Duel

A single-player card battle game played inside a pop-up storybook. It runs in the browser with no build step.

## How a run works

- You start with 15 random common cards and go through up to ten dungeons, each guarded by a rival.
- A dungeon (`Sim.dungeon`) is four rows of three rooms with random links. Rooms hold chests (coins, scraps, pick 1 of 3 cards), traps (lose coins, lose scraps, shred a deck card), a rival, or nothing. The player only sees a room after entering it. The state is `save.dun`, and `save.dun.now` is the event waiting for an answer, so a reload can't undo a trap.
- `save.mode` is `run` (all ten in a row) or `solo` (one dungeon). `Sim.DUN` holds the chances and rewards for both. Solo pays half and has more traps and chests. A dungeon opens for solo once the one before it is cleared in a full run (`save.best`). The last one is full run only.
- You need a full deck to enter a dungeon. Inside you can fight with fewer cards.
- Ten levels have three rivals each. `RIVALS` holds three per level (`lv`), and `Sim.route` picks one of each for a run, kept in `save.route`.
- In each clash, the card that costs its owner more HP is shredded for good, from the deck and the collection. If the damage is equal, both sides roll dice to save their card.
- A duelist with no HP or no cards left loses.
- You and the rival always have the same HP: 24 in the first dungeon and 5 more in each harder one (`RULES.tough`, `Sim.life`). `rivalDeck` pads the 15 cards in `RIVALS` with commons up to the size of your deck, so both decks grow together.
- Each win pays coins straight into the bank. Losing a duel ends the run and pays nothing for that duel.
- The first dungeon needs a 15-card deck and each later one needs 5 more, up to 60 (`RULES.grow`, `Sim.need`).
- The deck is locked during a run. Between duels, fill it with cards picked from the reserve box, or with random cards from the collection. Between runs, the vending machine sells packs of two commons and one uncommon (4 in 5) or rare (1 in 5) for coins. A deck holds up to 3 copies of a card.
- Shred duplicates in the collection for scraps: 1 for a common, 2 for an uncommon, 3 for a rare. Spend 3 scraps to improve a random stat on one copy, or 5 to add a random ability. A copy takes 3 upgrades, one of them an ability, and is named after them, like "Hop In of Power 2 and Speed".
- If you don't have enough cards for the next dungeon, the run ends. If you can't make the first 15-card deck, you get 5 free packs.
- You have one active deck. A reserve box costs 10 coins and holds 3 cards. Each extra space costs 15 coins, then 20, then 25, and so on. Pack both between runs.

Prices and payouts are in `ECON` in `sim.js`. Set `packsMidRun` to `true` to let the vending machine open during a run.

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
| `flavor.js` | One line of flavor text per card and a short story per rival |
| `game.js` | Screens, saving and input |
| `arena.js` | The 3D pop-up book |
| `art.js` | Paper creatures and scenery, drawn as SVG |
| `audio.js`, `audio/` | Sound effects and music |
| `music/` | Scores for the music, as MIDI and Python source |
| `tests/` | `unit.js` checks the rules and `camp.js` whole runs, both in Node. `shop.js`, `full.js`, `shiny.js`, `duel.js`, `fit.js` and `phone.js` play the game in a browser and need Playwright and the local server. Set `FLAT=1` to run them without 3D, which is much faster |

Progress is saved in the browser with `localStorage`. Settings has buttons to save the game to a JSON file and load it back.

The Website and Patreon buttons on the title screen come from `LINKS` at the top of `game.js`. The Windows version shows "made by Cabal Coffers Gaming" instead and has no links.

## Windows version for Steam

`desktop/` wraps this same game in Electron. `game.js` checks `Desk` (`globalThis.desktop`), which only exists there, to save to a file, show Quit and turn off the update check. The browser never loads anything from `desktop/`.

```
cd desktop
npm install
npm start          # play it
npm test           # needs Playwright
npm run windows    # makes desktop/out/dogear-duel-steam, ready to upload
```

| File | What it does |
|---|---|
| `main.js`, `preload.js`, `saves.js` | The window, the save file and Steam |
| `pad.js` | Controller support |
| `achievements.js` | The 25 achievements and when they unlock |
| `pictures.js` | Draws the achievement pictures and the icon, and writes the lists Steamworks imports |
| `build.js`, `package.js` | Copy the game with its fonts, and make the Windows app |
| `steam/` | Upload script, instructions (`START-HERE.md`) and achievement pictures |

After a new version, run `npm run windows` again and upload it. The app takes its version from `VERSION` in `game.js`.

## Releasing a new version

Raise `VERSION` in `game.js` and the number in `version.json` together, and add an entry at the top of `NEWS` in `game.js`. Settings shows that list to players. Open copies of the game check `version.json` and show a Refresh button when it is higher than their own.

## Third-party code

`three.module.min.js` and `three.core.min.js` are three.js r180, under the MIT license.

## Card Dex

`save.dex` lists every base card ever owned and only grows. The Collection screen shows owned cards only; the Dex screen shows found cards and the percent of all cards found. It has a second page for shiny cards with its own percent. Both screens sort by `save.set.sort`: `ink`, `name` or `rare`.

Tapping a card on either screen, or a card the rival shows in a duel, opens `look()`. It rebuilds the monster from the same three paper layers the 3D book uses, animated in CSS. Border colors mark rarity: blue for uncommon, gold for rare. Shiny cards keep the rainbow edge with the rarity color inside it.

## Rival Dex

`save.met` holds the rivals already dueled as `id: [wins, losses]`. The Rival Dex in Collection shows only those, with the percent of all rivals. A draw counts as met.

## The ending

`save.tale` counts the current run: duels won, rival cards shredded, cards lost and seconds played. Clearing level 10 copies it into `save.fin`, and `ending(0..2)` shows the statistics, the credits and the victory screen. `save.fin` stays until the last screen is passed, so a reload in the middle picks the ending up again.

## Shiny cards

Each pack rolls once, with the odds in `ECON.shiny`: 1% three shiny cards (a God Pack), 10% two, 25% one. Shiny is looks only. A shiny copy has `z` right after the dash in its id, like `frog1-z` or `frog1-zbs`. `save.shiny` lists the cards found as shiny for the Card Dex.

## Elements

There are eight elements, kept in `INKS` in `sim.js` in the order they are shown. Each card has one, and leaves a drop of that ink when played. `beats` names the element it is strong against, and `verb` is the word used in the duel message.

- Water beats Fire, Fire beats Life, Life beats Wind, Wind beats Earth, Earth beats Lightning, Lightning beats Water.
- Light and Dark beat each other.

`factor(a, b)` gives the damage multiplier for fangs: 2 when `a` beats `b`, a half (rounded up) when `b` beats `a`, otherwise 1. It applies to the whole strike, before wards. HP lost to card text is not changed. In a burst cost, `B` means a drop of any element.

Each element has five creatures and 25 cards, so there are 200 in all. The digit in a card id picks the creature's color set in `art.js`. Before version 9 the inks were Ember, Tide, Thorn, Dusk and Bare. The letters `E`, `T`, `H` and `D` and every card id stayed the same, so old saves load as they are.

## Ties and shown cards

When a clash deals equal damage, each side rolls dice for its card: 1 for a common, 2 for an uncommon, 3 for a rare, plus 1 for a shiny. One die at `RULES.safe` or more saves the card. Each round, both sides also roll a d4 and show that many random cards from their hand. The AI only looks at the cards the player shows.

## Reserve box

`save.box` is the number of spaces (0 when not bought) and `save.hold` lists its cards. A copy can be in the deck or the box, not both. Prices are in `ECON` (`box`, `boxSize`, `slot`, `slotStep`). `oneDeck()` moves saves from before version 8 to one deck and refunds bought deck spots. `RES=6 node tests/camp.js` simulates a bigger box.

## Packs

The vending machine sells up to 10 packs at once. A mixed pack costs `ECON.price`. An element pack adds `ECON.sure` coins for each of its 1 to 3 guaranteed cards (`Sim.pack(rnd, ink, n)`). Rarity and shiny odds are the same for all packs, and free packs are always mixed. `card-back.svg` is the back of every face-down card.
