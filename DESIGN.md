# ONE COURT, ONE LIFE: design

**This file spoils everything.** Play first if you can.

## The idea underneath

Table tennis already talks like a horror story. *Love* means nothing. *Sudden death. Dead ball. Service. Let.
Retired. Walkover.* The game never invents a spooky vocabulary; it only takes the real one literally. (The space a
table stands in really is called a court.)

There is nothing supernatural at Nethersea. The secret is on the entry forms:

> **Nobody was picked at random. Somebody who knew them put them in, for money.**

Pruitt's wife. Moss's brother. Varga did it herself, for her daughter. You find the forms one at a time, on the beds of
people who are not coming back for them, and each one makes the next question louder: who put *you* in? Billie knows.
She dodges it for three nights. Nobody entered Billie at all: she saw your name on the list and came to get you out. On
the last morning she hands you your form. It was your brother.

Then you have to play her. And if you win, they give you the money, and a form with a blank on it for next year.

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
| Final | Billie Marsh | Who entered you. | Throws points away. Puts her bat down and waits to see what you do. |

Losing to somebody makes them slightly easier next time.

## Endings

* **One Life**: beat her. Twenty thousand pounds, and a form with a blank for next year's name. Write one and go home, or
  leave it blank and take the other job, with the gloves.
* **Return**: lose. She gets the form. It does not take her a minute: she writes your brother's name.
* **Walkover**: at dawn the tide is out and the front door is not locked. She stays. You hear it from the road.
* **Let**: she puts her bat down, and you put yours down too. Neither of you will play. The umpire has two people who
  have stopped, and one gun.

## Table tennis

Real units, real table, simulated ball: gravity, drag, Magnus lift, spin-aware bounce.

**Moving the bat is the only control.** It follows the hand one to one. If the bat meets the ball, that is a stroke, and
the swing it was making decides the shot: sideways speed is direction, forward speed is power, almost none is a drop
shot. A swing that is too hard for the height of the ball goes long, and the scoreboard says so. A solver then finds the
launch that does what the swing asked for. No dice are rolled for the player; only opponents make unforced errors.

Two honest exceptions: the bat finds its own height, and after a gunshot your hands shake for a while.

On a touch screen the bat is on a thumbstick that appears wherever the thumb lands. A stick covers its range faster than
an arm does, so its swing counts for a little less.

Rallies speed up as they lengthen. The horror gets into them: people beg in the middle of the point, lamps cut out with
the ball in the air, the next table finishes.

A game is five points, two clear, with sudden death at seven. *Options* has seven and eleven.

## Art direction: three rules, not a filter

1. **Optic yellow is life.** The palette is drained: bone, tide-grey, institutional teal. The living wear a little
   yellow. Names still in the draw are written in it. Red is only ever one thing.
2. **Low resolution, high attention.** The world is vertex-lit low poly at 360 lines; faces get the detail, because
   faces are where it happens.
3. **The lights are over the tables.** Everything that matters is under a lamp. Everything else can be guessed at.

## Sound

Effects are synthesised in the browser, and so is the umpire, a small formant synthesiser through a bad loudspeaker. The
music is recorded: eight pieces by Kevin MacLeod (CC BY 4.0), one for each place. In a match it leans in as the rally
goes on and stops dead for the gun. The first round has none until the first shot. The credits play Satie over the list
of who put whom forward.

## Technical shape

Plain ES modules, no build step, Three.js vendored. `src/pong/` is pure simulation with no rendering and runs under
Node for tests and bot-versus-bot balancing. `src/gfx/` is the look, `src/world/` the places, `src/story/` the words
and direction, `src/audio/` the synth and the music player.
