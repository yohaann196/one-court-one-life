# ONE COURT, ONE LIFE: design

**This file spoils everything.** Play first if you can.

## The idea underneath

Tennis already talks like a horror story. *Love* means nothing. *Sudden death. Dead ball. Service. Fault.
Retired. Walkover. Let. Advantage out.* The game never invents a spooky vocabulary; it only takes the real one
literally.

The horror is one rule, discovered at a sanatorium in 1926:

> **While the ball is in play, nobody dies.**

Two patients kept a rally going and the ward stopped dying. When the ball finally dropped, eleven beds emptied.
The doctor founded a tournament to find two people who could keep a ball alive. A century later everybody has
forgotten what it was for. They think it is for finding a winner.

So the game spends four matches training you to end points, then puts you across the net from your only friend.
The true ending is not winning. It is refusing to finish.

## Setting

**Nethersea Lawn Tennis & Convalescent Club**, est. 1911. A former sanatorium on a tidal flat, out of season.
Reached by a causeway that the sea covers. Sixteen entrants. Ends are never changed. There is only one umpire and
nobody has met them.

## Art direction: three rules, not a filter

1. **Optic yellow is life.** The palette is drained (bone, tide-grey, lilac fog, institutional teal). The one
   saturated colour is the yellow of a tennis ball. The living wear a little of it. Names still in the draw are
   written in it. When somebody loses, it goes out of them. In the true ending it comes back, everywhere.
2. **Everything is a court.** The title is lettered in court lines. Each night more of the clubhouse floor has been
   lined: first the corridor, then the dining room, then your bed is standing on a baseline.
3. **Imperfection is assigned, never global.** Low resolution, vertex-lit low poly and ordered dither are the
   world's normal state. Tape damage appears only when something is *recording*. Jerky animation belongs only to
   people who are no longer quite people. The match against Billie is the cleanest picture in the game.

Files (letters, notes) are set in Old Standard, a 1900s printing face, at document-texture resolution. The
HUD uses Jersey 10, a pixel face drawn from sports lettering.

## Tennis

Real units, real court, simulated ball: gravity, drag, Magnus lift, spin-aware bounce per surface. Shots are not
canned arcs; a solver finds the launch that lands on the target you aimed at, then error is added for stretch, bad
timing and pace. Hold to load, aim while loaded, *release on contact* for a clean strike. Topspin, slice, lob, drop;
volleys and smashes come from where you stand. Serve is a real toss with a second press.

Three trainable stats (Power, Control, Legs), and **Nerve**, which comes only from exploring.

## The draw

| Round | Opponent | Court | What is wrong with the tennis |
|---|---|---|---|
| 1 | Gerald Pruitt | Court Nine, grass, overcast | Nothing. That is the point. |
| 2 | Ilona Varga | The Shed, indoor, fluorescent | You never see her move. She is only ever somewhere else after the lights blink. Tubes die as the match goes on. |
| 3 | T. Moss | The Red Court, clay, fog, night | Each point he loses, he stays standing where he lost it, and that one can still play. |
| 4 | Billie Marsh | Centre Court, grass, full house | Nothing. She is your friend. She will never take match point. |
| 5 | The Champion | The Flat, the seabed at low tide | It plays with your own recorded shots. |

Between points the horror interferes with *familiarity*, not with fairness: scoreboards disagree, the crowd stops
following the ball and follows you, the sound of a strike arrives before the strike.

**The crowd is the draw sheet.** Eight people lose in round one; there are eight people in the stand for round
two, wearing what they wore at dinner. Your own deaths are "lets": you replay, and one more spectator
wears your shirt.

**The umpire's chair is taller every round.** Nobody remarks on this.

## Sound

Everything is synthesised in the browser. The score is one forty-note melody. **Each stroke of a rally plays the
next note**, so long rallies travel further into it. The title screen always breaks off at note sixteen. The only
way to hear the end is to keep the ball in play for forty strokes.

The umpire is a small formant synthesiser through a bad loudspeaker.

## Structure

Arrival → four days. Each day: explore, train, play; then the walk back to Room 16 in the dark. The corridor is
longer every time.

## Endings

* **Love All**: forty strokes with Billie.
* **Champion**: beat Billie, walk out onto the Flat, beat yourself.
* **Spectator**: lose, and choose to stay seated.
* **Walkover**: on the last day the tide is out. You can leave. Billie gets a walkover.

## Technical shape

Plain ES modules, no build step, Three.js vendored. `src/tennis/` is pure simulation with no rendering and runs under
Node for tests and bot-versus-bot balancing. `src/gfx/` is the look, `src/world/` the places, `src/story/` the words
and direction, `src/audio/` the synth.
