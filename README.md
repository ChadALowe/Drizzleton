# Drizzleton

A small British town in pixel art, and **Save the High Street**, a cosy side-scrolling game set in it.

| Folder | What's in it |
|---|---|
| `game/` | The game: `js/` is the code, `game.xml` holds the story, jobs, characters and main tuning numbers |
| `scene/` | The town on its own, to walk around |
| `art/` | Python that draws every pixel |
| `test/` | Plays the whole game automatically and checks every ledge can be reached |
| `docs/` | The plan and a panorama of the town |

## The game

Week one: get six shutters up. After that, each day has three parts.

- **Morning:** pick what to do. There isn't daylight for everything.
- **Day:** run errands, work a shift at the chippy or the charity shop, and send neighbours to the shops.
- **Evening:** count the takings and spend the fund on the street.

Flatley makes moves at night, and the council votes at the end of week four. You can't lose: a failed vote is put back a week.

## Play

Browsers won't load the game straight from a file, so serve the folder:

    python3 -m http.server 8000

Then open http://localhost:8000/game/ (or `/scene/`).

Arrows walk, Space jumps (hold for higher), E talks and Down drops off a ledge. Gold edges can be climbed.

## Change things

Words, jobs, errands, prices, Flatley's moves and the music: edit `game/game.xml` and reload.

Art: edit the files in `art/`, then redraw:

    pip install -r requirements.txt
    ./build.sh

## Test

    npm install
    npx playwright install chromium
    npm test

| File in `game/js/` | What it does |
|---|---|
| `core.js` | Shared state, loading and saving |
| `jobs.js`, `days.js` | Jobs and talking; the managed days |
| `panel.js`, `games.js` | Morning and evening boards; the shop games |
| `world.js`, `draw.js`, `street.js` | Movement, drawing and upgrades |
| `audio.js`, `talk.js`, `main.js` | Sound, speech boxes and start-up |
