# ONE LIFE series

Short, story-driven sports games for the browser. Each one is its own story with its own characters, and they all run on the same engine.

## The order to play them in

1. **1st:** One Serve, One Life (table tennis), One Dart, One Life (darts) and One Blade, One Life (fencing), in any order.
2. **2nd:** One Life Too Many. This is the last game, and it finishes the story.

## What's in here

| Folder | Game | Sport | One playthrough | Endings |
|---|---|---|---|---|
| [`ping-pong/`](ping-pong/) | One Serve, One Life | Table tennis | About 35 minutes | 6 |
| [`darts/`](darts/) | One Dart, One Life | Darts | About 35 minutes | 5 |
| [`blade/`](blade/) | One Blade, One Life | Fencing | About 35 minutes | 4 |
| [`too-many/`](too-many/) | One Life Too Many | Action | About 25 minutes | 4 |

[`engine/`](engine/) holds the graphics, sound, menus, input and saving that every game shares. [`home/`](home/) is the front page: a shelf that you pick a game from.

These games are violent, and they are not for children. The blood and the flashes can be turned down in Options.

When you start a new game, you choose Normal or One Life. In Normal, you replay only the part you died in. In One Life, dying ends the story. The rule is in [`engine/onelife.js`](engine/onelife.js).

## Run it

There is nothing to install or build. It needs Node 18 or later only to serve the files.

```bash
npm start
```

Then open http://localhost:5173. `npm test` runs every game's tests.

## Add a game

1. Make a folder with an `index.html` like the one in `darts/`, and a `src/page.js` that calls `page()` from `engine/page.js`.
2. Give it its own `game.key` in its `main.js`, so that its saves stay separate.
3. Add a line to `GAMES` in `home/home.js`, and a 3:4 picture for its case to `home/art/`. `time` is how many minutes one playthrough takes, and `last: true` puts it on the shelf below.
4. Add the folder to the `cp` line in `.github/workflows/pages.yml` and its tests to `package.json`.

A push to `main` updates the site.

## Credits

Music by [Kevin MacLeod](https://incompetech.com), licensed under [Creative Commons: By Attribution 4.0](https://creativecommons.org/licenses/by/4.0/). Shortened, levelled and looped. Which is which is in `engine/music/CREDITS.txt`.

[Three.js](https://threejs.org) (MIT) is in `engine/vendor/`. The typefaces, Jersey 10 and Old Standard TT, are under the SIL Open Font License; the licences are beside them in `engine/fonts/`.
