# One Dart, One Life

Eight people are locked in a pub on New Year's Eve. One of them killed the landlady's daughter, and she has a shotgun. Darts, one story, five endings.

- `src/story.js` is the running order: a year ago, three matches, two breaks, midnight, and the final.
- `src/words.js` holds nearly everything anybody says. Short, plain sentences that make sense the first time; `test/story.test.mjs` checks some of that.
- `src/endings.js` has the five endings. `src/match.js` is a match and the wall. `src/hand.js` is how your hand shakes.
- `src/state.js` has the chapters, the clues and the save codes. `src/cast.js` has the people and how good they are.
- `src/pub.js` and `src/yard.js` are the places.

`DESIGN.md` has the whole plot, so read it after playing.

For trying things out: `?ch=4` starts at a chapter (0 to 5), and `?ch=5&know=car,sheep` starts there with those clues already found.
