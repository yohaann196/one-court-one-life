# ONE COURT, ONE LIFE: design

**This file spoils everything.** Play first if you can.

## The idea underneath

Table tennis already talks like a horror story. *Love* means nothing. *Sudden death. Dead ball. Service. Let.
Retired. Walkover.* The game never invents a spooky vocabulary; it only takes the real one literally. (The space a
table stands in really is called a court.)

The horror is one rule, discovered at a sanatorium in 1926:

> **While the ball is in play, nobody dies.**

Two patients kept a rally going and the ward stopped dying. When the ball finally dropped, eleven beds emptied.
The doctor founded a tournament to find two people who could keep a ball alive. A century later everybody has
forgotten what it was for. They think it is for finding a winner.

So the game spends three matches training you to end points, showing you exactly what that costs, and then puts you
across the net from your only friend. The true ending is not winning. It is refusing to finish.

## The people are the horror

Nobody here is a monster and nobody is anonymous. You eat with them, read the names on their beds, and play them. Then
they are close enough to see crying, and what they say is about crusts, conservatories and two boys. No masks, no
uniformed ranks, no giant toys: the stewards are pensioners in club blazers and the umpire is polite.

* **It happens on the court.** No cutting away. The camera leans across the table and stays there.
* **It stays.** Blood lands on the table you are playing on, on the ball's path, on your bat, on you. Bodies are
  dragged off and seated on the stage, where they watch the rest.
* **It is not only you.** The other tables play real matches. You hear theirs end.
* **The ward empties.** Sixteen beds, then eight, four, two. What they left is still on the blankets.
* **You may look away.** Hold anything and your eyes shut. You still hear it.

## The revolver

One game lost, one round. Two, two. The match, all six. The scoreboard shows chambers beside the score.

Where the odds are real and where they are not:

* Opponents face real odds between games, except that Pruitt's first pull always clicks (he has to think it is a joke)
  and Billie's always click.
* Your own pulls between games always click. The game does not say so. Losing the match is always final.
* Deaths at other tables follow the draw sheet.

Steward and revolver are the same machine the whole way: the champion's prize is the gloves.

## The draw

| Round | Opponent | What they know | What happens |
|---|---|---|---|
| 1 | Gerald Pruitt | Nothing. Thinks it is a murder mystery. | The next table finishes first, and both of you learn the rules. |
| Quarter | Ilona Varga | Everything. Has a daughter, Zsofi. | She puts a drawing on the table. Somebody else runs. |
| Semi | Moss | Enough to be angry. Two boys. | Tries for the door, is shot in the leg, and has to play on. |
| Final | Billie Marsh | You. | Deliberately loses points. The rally is up to you. |

Losing to somebody makes them slightly easier next time.

## Endings

* **Love All**: forty strokes with Billie. The gun clicks. It keeps clicking.
* **One Life**: beat her. A year later you have a blazer, and there is somebody across the table.
* **Love**: lose to her, and let it stand.
* **Walkover**: at dawn the tide is out and the front door is not locked.

## Table tennis

Real units, real table, simulated ball: gravity, drag, Magnus lift, spin-aware bounce. Shots are not canned arcs; a
solver finds the launch that lands on the target you aimed at, then error is added for stretch, bad timing and pace.
One decision per stroke: be behind it, press on the ring, flick to aim. Rallies speed up as they lengthen. In the
final, once a rally is properly going, both sides start hitting it *to* each other.

A game is five points, two clear, with sudden death at seven. *Options* has seven and eleven.

## Art direction: three rules, not a filter

1. **Optic yellow is life.** The palette is drained: bone, tide-grey, institutional teal. The living wear a little
   yellow. Names still in the draw are written in it. Red is only ever one thing.
2. **Low resolution, high attention.** The world is vertex-lit low poly at 360 lines; faces get the detail, because
   faces are where it happens.
3. **The lights are over the tables.** Everything that matters is under a lamp. Everything else can be guessed at.

## Sound

Everything is synthesised in the browser. The score is one forty-note melody. **Each stroke of a rally plays the next
note**, so the only way to hear the end is to keep the ball in play for forty strokes. The umpire is a small formant
synthesiser through a bad loudspeaker.

## Technical shape

Plain ES modules, no build step, Three.js vendored. `src/pong/` is pure simulation with no rendering and runs under
Node for tests and bot-versus-bot balancing. `src/gfx/` is the look, `src/world/` the places, `src/story/` the words
and direction, `src/audio/` the synth.
