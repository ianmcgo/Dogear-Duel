# Dogear Duel

A single-player card battle game played inside a pop-up storybook. It runs in the browser with no build step.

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
| `tests/` | `bal.js` checks card balance in Node. `play.js` and `full.js` play the game in a browser and need Playwright and the local server |

Progress is saved in the browser with `localStorage`.

## Third-party code

`three.module.min.js` and `three.core.min.js` are three.js r180, under the MIT license.
