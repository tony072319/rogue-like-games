# Not a Squeak (别吱声): pictures only, nothing here can be played

Five tiny thieves are five dice. They rob a giant's house while the cat sleeps. Whoever picks up a treasure rolls the treasure from then on.
The idea, the rules and where they come from: `reports/2026-12-31-what-steam-players-love.md`. The rules in Chinese: `reports/2026-12-31-别吱声-怎么玩.md`.

| File | What it shows |
|---|---|
| `turn.gif` | Two turns of play: roll, keep, the slow box, the alarm clock takes over the frog's die, it rings, the cat rolls her own die |
| `treasures.png` | Eleven of the 24 treasures and their six sides, with the same numbers the test program used |
| `sell.png` | Back home: sell it for Sunday, or keep it for the rest of the run |
| `house-map.png` | The week as a map of the house, with forks and the big night at the end |
| `crew6.png` | The five starters and their dice |
| `plenty.png` | How many pieces there would be: 12 animals, 24 treasures, 30 sides |
| `poster.png` | The idea in one picture |

`turn-zh.gif`, `treasures-zh.png`, `sell-zh.png` and `house-map-zh.png` are the same pictures with Chinese words.

Draw them again with `node draw.js turn turn.gif 3` or `node draw.js sell sell.png 4`.
For the Chinese ones put `ZH=1` in front and end the name in `-zh`: `ZH=1 node draw.js turn turn-zh.gif 3`. The words are in `zh.js`.
`node draw.js turn look.png 2 0,60,120` puts only those frames side by side. The program warns when a text does not fit.

- `draw.js` loads the parts and draws one scene. The pen and the small letters come from `../no-fight`, some furniture and treasures from `../shuang` and `../burglars`, so keep those folders.
- `crew.js`, `crew2.js` animals. `cat.js` the cat and her paw. `house.js` rooms. `loot.js`, `loot2.js` treasures. `sixes.js` dice, her eyes, buttons.
- Every picture was drawn for this project with code. No pack, no picture from another game.
