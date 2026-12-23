# One Blade, One Life

Eight people wake up in an empty swimming pool, with fencing masks locked onto their heads. Each of them is told to fight for somebody they love. Fencing, one story, four endings.

- `src/story.js` is the running order: the lesson, three fights, and what happens between them.
- `src/words.js` holds nearly everything anybody says. Short, plain sentences that make sense the first time; `test/story.test.mjs` checks some of that.
- `src/endings.js` has the four endings. `src/bout.js` is a fight, with no drawing in it. `src/view.js` draws it.
- `src/state.js` has the chapters, the clues and the save codes. `src/cast.js` has the people, who they love, and who fights whom.
- `src/places.js` has the places. `src/kit.js` has the masks and swords.

`DESIGN.md` has the whole plot, so read it after playing.

For trying things out: `?ch=4` starts at a chapter (0 to 5), and `?ch=5&know=clip` starts there with that clue already found.
