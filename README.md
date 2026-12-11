# Wildkeep

[Play Wildkeep in your browser](https://ai-answer.github.io/wildkeep/)

Defend your blue keep, push across two bridges, and take down the red keep. Battle an AI opponent on three difficulty levels with a rotating hand of troops and spells.

![Wildkeep arena](preview.png)

## How to play

- Pick a difficulty and press **Battle**. Use the deck button before a match to choose your opening hand.
- Drag a card onto your side or select it and tap a lane. Spells can target either side.
- Destroy an outer tower to deploy farther into that lane. Destroy the enemy keep for an instant win.
- After two minutes, the side with more towers destroyed wins. A tie triggers 30 seconds of sudden death. Total building damage breaks a remaining tie.

Use **1–4** to select cards, **Esc** to cancel or pause, **M** to toggle sound, and **H** for help. Trophies and preferences stay in your browser.

## Run and build

Open `index.html` in a browser to play offline. The file includes all graphics, fonts, game logic, and sound effects.

Edit the files in `src/`, then run `node build.cjs` to regenerate the standalone page. Run `cat src/sim.js tests.js | node` to check the battle simulation. No packages are required.

GitHub Pages serves the root of `main`. Commit the rebuilt `index.html` alongside any source changes. Font licenses and art generation details are in [credits](src/credits.json).
