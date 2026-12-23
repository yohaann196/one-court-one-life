# ONE LIFE series

Short, story-driven sports games for the browser. Each one is its own story with its own characters, and they all run on the same engine.

## The order to play them in

1. **1st:** One Serve, One Life (table tennis), One Dart, One Life (darts) and One Blade, One Life (fencing), in any order.
2. **2nd:** One Life Too Many. This is the last game, and it finishes the story.

## What's in here

| Folder | Game | State |
|---|---|---|
| [`ping-pong/`](ping-pong/) | One Serve, One Life | Finished |
| [`darts/`](darts/) | One Dart, One Life | Finished, and being reviewed (on the [WIP] shelf) |
| [`blade/`](blade/) | One Blade, One Life | Finished, and being reviewed (on the [WIP] shelf) |
| [`too-many/`](too-many/) | One Life Too Many | Finished, and being reviewed |
| [`engine/`](engine/) | Graphics, sound, menus, input and saving | Shared by every game |
| [`home/`](home/) | The front page: a shelf you pick a game from | |

## Run it

There is nothing to install or build. It needs Node 18 or later only to serve the files.

```bash
npm start
```

Then open http://localhost:5173. `npm test` runs every game's tests.

## Add a game

1. Make a folder with an `index.html` like the one in `darts/`, and a `src/page.js` that calls `page()` from `engine/page.js`.
2. Give it its own `game.key` in its `main.js`, so that its saves stay separate.
3. Add a line to `GAMES` in `home/home.js`, and a 3:4 picture for its case to `home/art/`. `wip: true` puts it on the [WIP] shelf; delete that when the game is ready, and it moves up to the main one.
4. Add the folder to the `cp` line in `.github/workflows/pages.yml` and its tests to `package.json`.

A push to `main` updates the site.

## Credits

Music by [Kevin MacLeod](https://incompetech.com), licensed under [Creative Commons: By Attribution 4.0](https://creativecommons.org/licenses/by/4.0/). Shortened, levelled and looped. Which is which is in `engine/music/CREDITS.txt`.

[Three.js](https://threejs.org) (MIT) is in `engine/vendor/`. The typefaces, Jersey 10 and Old Standard TT, are under the SIL Open Font License; the licences are beside them in `engine/fonts/`.
