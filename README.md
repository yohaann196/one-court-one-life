# One Court, One Life

A psychological horror tennis game for the browser. You are the last name in a sixteen-player knockout at a seaside club that is cut off by the tide. Win and you go through. Everyone else stays.

It is a real tennis game: serves, rallies, volleys, smashes, lobs, spin, three surfaces that play differently, opponents who do too. Between matches you walk around the clubhouse, and you should.

One sitting is about an hour. Four endings. It saves as you go.

**Contains** flickering light, death and long silences. *Options > Flicker and tape damage* reduces the first of those.

## Run it

There is nothing to install or build. It needs Node 18 or later only to serve the files.

```bash
npm start
```

Then open http://localhost:5173. Any static file server works too; opening `index.html` straight from disk does not, because browsers refuse to load modules that way.

## Controls

| | Keyboard and mouse | Gamepad |
|---|---|---|
| Run, aim, walk | WASD or arrows | Left stick |
| Drive (and toss, and serve) | J, Space, Z or left click | A |
| Slice (and spin serve) | K, X or right click | X |
| Lob | L or C | Y |
| Drop shot | I or V | B |
| Look around | Mouse or left/right arrows | Right stick |
| Look at something | E | A |
| Walk faster | Shift | Trigger |
| Pause | Esc or P | Start |

Phones and tablets get an on-screen stick and buttons.

**Hitting the ball:** hold a shot as the ball comes. While it is held, the direction keys aim instead of run, and the shot plays itself when the ball arrives. Let go just as the yellow ring closes on the white one for a cleaner, faster hit.

## Working on it

```
src/tennis/   the sport: ball flight, scoring, rules, opponents, a bot. No graphics, runs in Node
src/gfx/      the look: low-resolution renderer, materials, figures, textures drawn in code
src/audio/    all sound, synthesised, including the umpire
src/world/    the courts, the clubhouse, the match view
src/story/    running order, cutscenes, rounds, everything anybody says
test/         npm test, and a balance table: node test/balance.mjs
```

There are no image, model or sound files. `http://localhost:5173/?ch=N` jumps to a chapter, 0 to 13. `DESIGN.md` explains why it is the way it is and **spoils everything**.

[Three.js](https://threejs.org) (MIT) is in `vendor/`. The typefaces, Jersey 10 and Old Standard TT, are under the SIL Open Font License; the licences are beside them.
