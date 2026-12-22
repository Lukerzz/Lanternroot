# Lanternroot

A pixel-art farm and town life game with a long story. You inherit your Nana's farm beside a town whose giant Lantern Tree has gone dark, and set out to bring back its seven lights.

- 7 chapters, 7 wild places with temples and bosses, 25 side quests and a 60-floor mine
- Choices that lead down different routes to 4 endings
- Farming, animals, fishing, cooking, machines, house decorating and a town to rebuild
- Character creator, pets, talents, 5 weapons, magic and 3 difficulties
- Online co-op for up to 4 players

## Play

Download the repository and open `index.html` in a browser. There is nothing to install or build. Your game saves in that browser.

Online co-op and saving to your account only work when the game is opened as an artifact in Claude.

## Controls

| | Keyboard | Switch controller |
|---|---|---|
| Walk | WASD or arrows | Left stick |
| Use | E | A |
| Attack | J or click | Y |
| Magic | K | X |
| Dash | Space | B |
| Change held item | Q and R | L and R |
| Change magic | T | ZL |
| Menu | B | + |
| Map | M | - |

On a phone or tablet, drag on the left half of the screen to walk and use the buttons on the right.

## Files

| File | What it does |
|---|---|
| `js/core.js` | Input, sound and shared helpers |
| `js/data.js` | Crops, items, recipes, gear, townsfolk, places |
| `js/art.js` | Every picture, drawn in code |
| `js/world.js` | How each area, temple and mine floor is laid out |
| `js/game.js` | Saving, farming, fighting, magic and the day cycle |
| `js/foes.js` | Monsters and bosses |
| `js/story.js` | Story, quests, dialogue, choices and endings |
| `js/net.js` | Online co-op |
| `js/render.js` | Drawing the world |
| `js/ui.js` | Menus, talking and start-up |
