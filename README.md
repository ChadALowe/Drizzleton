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

- **Morning:** check the weather and pick what to do. There isn't daylight for everything.
- **Day:** run errands, work a shift (each of the six shops has its own game) and stop for a chat.
- **Evening:** count the takings and spend the fund on the street.

## Home and away

- **Your house** (first terrace on Marmalade Row): buy furniture, drag it where you like, change the walls and floor, change your clothes, and sleep to end the day. A cosy enough home gives one more daylight.
- **Little Puddling**, by taxi: plant an allotment, feed the ducks and shop for antiques.
- **Gullhaven**, by plane: fish off the pier, collect shells to sell and pick up seaside furniture and hats.
- **Pouringham**, by train from under the railway arches: six shops (Hartleys department store, Stitch clothes, Groove records, the Paws pet shop, a noodle bar and an arcade claw machine). Adopt Waffle the puppy and play your records at home.
- **Holidays abroad**: the number 42 bus goes to Drizzleton Airport. Buy a ticket at check-in, board at Gate 4 and fly to Paris (carousel), Venice (gondola) or Kyoto (shrine wishes). Take a photo in each and hang it at home.
- **Parcels**: neighbours ask you to fetch things from the village, seaside, city and abroad, and pay you for it. A parcel appears over their head, and the scrapbook lists who wants what.
- **Map** (the Map button, or M): the whole street at a glance, a list of what's waiting for you, and tap to walk there.
- **Cooking**: what you grow or catch goes in the larder, along with ingredients from Nip In and further off. Cook at home, then sell from your stall (double on Fridays) or feed your guests.
- **Busking**: put a hat down at the end of the street and tap along to a tune for coins.
- **Town of the Year**: stamps win rosettes, and the street gets flower tubs, then a fountain, then a statue of you and fireworks.
- **Friends round**: ring from the phone at home and invite up to three neighbours. Each is won over by different things, and bring a little something if they spot one.
- **A bicycle** from outside Second Go (B or the Bike button to hop on and off).
- **Christmas** (1 December to 5 January): lights, snow, carol singers and a tree by Nip In with one present a day.

Along the way: neighbours tell their stories, a stray cat can be befriended, there's a market on Fridays, hats to wear and a scrapbook of stamps.

Flatley makes moves at night, and the council votes at the end of week four. You can't lose: a failed vote is put back a week.

## Play

Browsers won't load the game straight from a file, so serve the folder:

    python3 -m http.server 8000

Then open http://localhost:8000/game/ (or `/scene/`).

Arrows walk, or tap/click where you want to go. Space jumps (hold for higher), E talks and Down drops off a ledge. Gold edges can be climbed.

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
| `panel.js`, `games.js`, `games2.js` | Morning and evening boards; the shop games |
| `town.js`, `book.js` | Weather, cat, market, hats and tap-to-walk; scrapbook and menu |
| `places.js`, `home.js` | Trips, village and seaside; the house, decorating and wardrobe |
| `world.js`, `draw.js`, `street.js` | Movement, drawing and upgrades |
| `audio.js`, `talk.js`, `main.js` | Sound, speech boxes and start-up |
