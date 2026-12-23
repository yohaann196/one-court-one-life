# One Serve, One Life

A psychological horror table tennis game for the browser. Sixteen people are invited to a knockout at a seaside club that is cut off by the tide. The matches are all played at once, in one hall. Beside every table there is a steward, and a revolver.

Lose a game and one round goes in. Lose two, two. Lose the match and it is all six. This happens to the person across the net, in front of you, and they would very much like it not to.

You play by moving the bat. That is the whole of it: no buttons, no timing meter. Between rounds you walk around the ward where everybody sleeps, while there are still people in it, and find out how they came to be here.

It takes roughly 45 minutes, and there are six endings. It starts with a short playable backstory, which you only ever have to play once. The game saves as you go, and *Save code* on the title screen gives you a code that brings your progress back even if your browser data is cleared.

**Contains** close-up shootings with a lot of blood, people begging for their lives, sudden loud gunshots and bright flashes. *Options* has **Blood** (full, less, none) and **Flashes and flicker** (full, reduced). *Just the ping-pong*, on the title screen, is only the sport: nobody gets shot.

## Run it

There is nothing to install or build. It needs Node 18 or later only to serve the files.

```bash
npm start
```

Then open http://localhost:5173. Any static file server works too; opening `index.html` straight from disk does not, because browsers refuse to load modules that way.

## Controls

| | Mouse and keyboard | iPad, phone | Gamepad |
|---|---|---|---|
| Move the bat | Mouse, or WASD / arrows | Thumb anywhere: a stick appears under it | Left stick |
| Walk, look | WASD, mouse | Left thumb, drag on the right | Left stick, right stick |
| Look at something, talk | E, or click | *Look* | A |
| Pause | Esc or P | *Pause* | Start |

**Hitting the ball:** get the bat in its way. Touch it and you have hit it. The ball goes where you were swinging: swing left and it goes left. Swing fast and it is a smash; barely move and it drops just over the net. Swing too hard at a low ball and it goes long.

The bat's height looks after itself, and that is the only help there is. Your own shots have no luck in them: the same swing at the same ball always does the same thing. *Options > Size of your bat* makes it easier.

## Working on it

```
src/pong/      the sport: ball flight, scoring, rules, opponents, a bot. No graphics, runs in Node
src/gfx/       the look: low-resolution renderer, materials, figures, the gun, the blood
src/audio/     sound effects and the umpire's voice, all synthesised, and the music player
src/world/     the hall, the ward, the road, the match view
src/story/     running order, executions, rounds, everything anybody says, the credits
assets/music/  the soundtrack
test/          npm test, and a balance table: node test/balance.mjs
```

`http://localhost:5173/?ch=N` jumps to a chapter, 0 to 9. `DESIGN.md` explains why it is the way it is and **spoils everything**.

`.github/workflows/pages.yml` publishes `main` to GitHub Pages, once Pages is switched on under *Settings > Pages* with *GitHub Actions* as the source.

## Credits

Music by [Kevin MacLeod](https://incompetech.com): "Darkest Child", "Decline", "Chase Pulse", "Impending Boom", "Volatile Reaction", "Lost Time", "At Rest" and "Gymnopédie No. 1" (Satie). Licensed under [Creative Commons: By Attribution 4.0](https://creativecommons.org/licenses/by/4.0/). Shortened, levelled and looped for this game. Which is which is in `assets/music/CREDITS.txt`.

[Three.js](https://threejs.org) (MIT) is in `vendor/`. The typefaces, Jersey 10 and Old Standard TT, are under the SIL Open Font License; the licences are beside them.
