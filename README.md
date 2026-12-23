# Drizzleton

A small British town in pixel art, and **Save the High Street**, a cosy side-scrolling game set in it.

| Folder | What's in it |
|---|---|
| `game/` | The game: `game.js` is the engine, `game.xml` holds the story, jobs, characters and main tuning numbers |
| `scene/` | The town on its own, to walk around |
| `art/` | Python that draws every pixel |
| `test/` | Plays the whole game automatically and checks every ledge can be reached |
| `docs/` | The plan and a panorama of the town |

## Play

Browsers won't load the game straight from a file, so serve the folder:

    python3 -m http.server 8000

Then open http://localhost:8000/game/ (or `/scene/`).

Arrows walk, Space jumps (hold for higher), E talks and Down drops off a ledge. Gold edges can be climbed.

## Change things

Words, jobs, Flatley's visits and the music: edit `game/game.xml` and reload.

Art: edit the files in `art/`, then redraw:

    pip install -r requirements.txt
    ./build.sh

## Test

    npm install
    npx playwright install chromium
    npm test
