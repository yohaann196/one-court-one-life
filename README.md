# One Court, One Life

A psychological horror table tennis game for the browser. Sixteen people are invited to a knockout at a seaside club that is cut off by the tide. The matches are all played at once, in one hall. Beside every table there is a steward, and a revolver.

Lose a game and one round goes in. Lose two, two. Lose the match and it is all six. This happens to the person across the net, in front of you, and they would very much like it not to.

It is a real table tennis game: fast rallies, spin, chops, drops, smashes, a two-press serve, and four opponents who play differently. Between rounds you walk around the ward where everybody sleeps, while there are still people in it.

One sitting is roughly half an hour. Four endings. It saves as you go.

**Contains** close-up shootings with a lot of blood, people begging for their lives, sudden loud gunshots and bright flashes. *Options* has **Blood** (full, less, none) and **Flashes and flicker** (full, reduced). *Just the ping-pong*, on the title screen, is only the sport: nobody gets shot.

## Run it

There is nothing to install or build. It needs Node 18 or later only to serve the files.

```bash
npm start
```

Then open http://localhost:5173. Any static file server works too; opening `index.html` straight from disk does not, because browsers refuse to load modules that way.

## Controls

| | Mouse and keyboard | Gamepad |
|---|---|---|
| Move the bat | Mouse, or A and D | Left stick |
| Drive (and toss, and serve) | Left click, J, Space or Z | A |
| Chop | Right click, K or X | X |
| Drop shot | Middle click, L or C | B |
| Aim | Flick the mouse as you hit, or hold a direction | Left stick |
| Walk, look | WASD, mouse | Left stick, right stick |
| Look at something, talk | E | A |
| Pause | Esc or P | Start |

Phones and tablets get an on-screen stick and buttons, either way up.

**Hitting the ball:** get the bat behind it and press as the big ring closes on the small one. When the ring turns yellow, that is the moment: faster and cleaner. Anything high, you smash. *Options > Help with timing* makes this easier or turns it off.

## Working on it

```
src/pong/     the sport: ball flight, scoring, rules, opponents, a bot. No graphics, runs in Node
src/gfx/      the look: low-resolution renderer, materials, figures, the gun, the blood
src/audio/    all sound, synthesised, including the umpire
src/world/    the hall, the ward, the road, the match view
src/story/    running order, executions, rounds, everything anybody says
test/         npm test, and a balance table: node test/balance.mjs
```

There are no image, model or sound files. `http://localhost:5173/?ch=N` jumps to a chapter, 0 to 9. `DESIGN.md` explains why it is the way it is and **spoils everything**.

[Three.js](https://threejs.org) (MIT) is in `vendor/`. The typefaces, Jersey 10 and Old Standard TT, are under the SIL Open Font License; the licences are beside them.
