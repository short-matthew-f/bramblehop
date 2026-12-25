# Bramble Hop

[Play Bramble Hop](https://short-matthew-f.github.io/bramblehop/)

Guide a scarf-wearing fox across 36 courses on six sky islands. Jump on enemies, spin to deflect fire and hit crates from below. Ring the big bell to open the next course. Each island's second course has a key and a high purple door that leads to a shortcut.

## Controls

| Move | Touch | Keyboard |
| --- | --- | --- |
| Walk or turn | Hold or slide between arrows | Left / Right or A / D |
| Jump higher | Hold Jump or the right side of the scene | Space, W, Up or Z |
| Spin | Tap or hold Spin | X or Shift |
| Pause | Tap the pause icon | Escape or P |

Tap Jump for a short hop. Slide from Jump onto Spin for an aerial attack. The shadow tracks the landing surface. Tap an arrow to inch forward or lift to brake.

Pink springs launch automatically. Feathers grant an aerial jump, sparks let you throw fire, and shields absorb a hit. Stomp a boss or spin when it rests.

Flags restore your hearts and set your checkpoint. Honey buys outfits. Finish a course through either exit to bank its little bells. Unlock charms at 6, 14, 25, 42 and 65 bells. Equip one from Gear. The sky crown takes all 108.

## Saves and offline play

Progress and one suspended course live in this browser's local storage. Clearing site data erases them. On iPhone, use Safari's Share menu to add the game to the Home Screen. Open it online once to cache the game. Updates apply automatically on the title or island screen after dialogs close.

## Development

Open index.html directly for development. There are no package dependencies.

- Run `node test.mjs` to check progression, controls, combat, save round trips and terrain traversal. The traversal test isolates terrain from enemies.
- Run `node pack.mjs` to create a single portable BrambleHop.html in the parent directory.
- Run `node pack.mjs --pages` to build the installable site in _site. Serve that directory on localhost to test offline behavior.

GitHub Actions tests and deploys main to GitHub Pages. Art is drawn with Canvas and SVG. The fonts Lilita One and Nunito are bundled under the licenses in fonts/.
