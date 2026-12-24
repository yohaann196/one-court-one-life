// Everything there is to find when you walk about. The rule for this file is the same as for words.js: short, plain sentences.
export const TIP = ['Walking about', 'Use the arrow keys or [W] [A] [S] [D] to walk, and the mouse to look around. Yellow lights show you what you haven\u2019t looked at yet. Press [E] or click to use something.', 'Drag your left thumb to walk, and your right thumb to look around. Yellow lights show you what you haven\u2019t looked at yet. Tap [Look] to use something.'];
// The changing room, the first time
export const FIRST = {
  screens: 'Look at the screens', goal: ['Find out where you are', 'Omar told you to look at the screens on the wall.'],
  Grace: { label: 'Talk to Grace', lines: ['Grace: I was putting my bins out. That\u2019s the last thing I remember.', 'Grace: I keep thinking that I\u2019ve left the back door open.'] },
  Omar: { label: 'Talk to Omar', lines: ['Omar: Don\u2019t waste your strength on the doors. I\u2019ve looked at the locks, and there\u2019s a man with a gun behind each one.'] },
  Finn: { label: 'Talk to Finn', lines: ['Finn: I\u2019ve got an exam on Monday. I was really worried about it this morning.', 'Finn: That seems a bit silly now.'] },
  teach: { label: 'Show Finn how to block', lines: ['Finn: Do you know how to use one of these swords?', 'You: A bit. Somebody\u2019s been teaching me.', 'Finn: Can you show me? There are some old broom handles in the corner. We won\u2019t hurt each other with those.'],
    go: 'Finn: I\u2019ll try to hit you. You show me how to stop me.', block: 'Finn: Oh! So you just knock it away?', done: ['Finn: Okay. Block first, and then hit. I think I can do that.', 'Finn: Whoever taught you must be really good.', 'You: Yes. Sam\u2019s the best.'], again: ['Finn: Block first, and then hit. Block first, and then hit.'], tip: ['Practise with Finn', 'Block him first. Then swing at the yellow ring. Nobody can get hurt.'] },
  ready: ['Number One', 'They\u2019ve called your number. Look around for as long as you like. When you\u2019re ready, go to the door that says \u201cPool\u201d.'], door: 'Go through to the pool', shut: ['The door\u2019s locked. You can hear a guard coughing on the other side.'],
};
export const LOCKERS = {
  lost: { label: 'Open the locker that says LOST', lines: ['There\u2019s one armband in here, and one very small flip-flop.', 'Nobody ever came back for them.'] },
  ted: { label: 'Open the locker that says TED', lines: ['There\u2019s a certificate inside. \u201cTed has swum ten metres without stopping.\u201d', 'Somebody has written \u201cWell done Dad!\u201d on it, in crayon.'] },
  keys: { label: 'Open the locker that says KEYS', lines: ['There are forty hooks in here, and no keys.'] },
};
export const SHOWERS = {
  mirror: { label: 'Look in the mirror', lines: ['You can\u2019t see your face. All you can see is the mask.', 'If Sam was standing right in front of you, Sam wouldn\u2019t know that it was you.'] },
  window: { label: 'Look at the window', lines: ['There used to be a window here. Somebody has filled it in with bricks.', 'The cement is new.'] },
  pipe: { label: 'Listen to the pipe', lines: ['You put your ear against the pipe. You can hear knives and forks, and people laughing.', 'There\u2019s somebody having dinner upstairs.'] },
  bin: { label: 'Look in the laundry basket', lines: ['Your own clothes are in here, with everybody else\u2019s. Somebody has folded them all very neatly.', 'Your phone\u2019s gone. So is your ring.'] },
  tap: { label: 'Turn on a shower', lines: ['Nothing comes out. Then there\u2019s a bit of brown water, and a horrible noise.'] },
  drain: { label: 'Look in the drain', before: ['There\u2019s something shiny in the drain, under all the hair. You leave it where it is.'], find: ['There\u2019s something shiny in the drain, under all the hair. You pull it out.', 'It\u2019s a metal hair clip.'], after: ['There\u2019s nothing else in there. Only hair.'] },
};
// While the others are fighting
export const WAITING = {
  goal: ['You have a few minutes', 'Walk around, and talk to people. When you\u2019re ready to carry on, sit down on the bench by the door.'], sit: 'Sit down and wait', early: 'You haven\u2019t talked to Omar yet.', back: 'Go back',
  Grace: { label: 'Practise with Grace', lines: ['Grace: I saw you helping Finn. Would you help me as well?', 'Grace: I\u2019m a teacher. I\u2019m good at learning things.'], go: 'Grace: I\u2019ll be quicker than he was. I\u2019ve been watching.', done: ['Grace: That\u2019s not so hard. It\u2019s only angles.', 'Grace: If I had to teach this, I\u2019d draw it on the board first.'], tip: ['Practise with Grace', 'She\u2019s faster than Finn. Block her twice, and hit her twice.'] },
  finn: { label: 'Look at the broom handle', lines: ['Finn has put his broom handle back in the corner, so that nobody trips over it.'] },
};
export const QUEST = {
  ask: ['You: You\u2019re a locksmith. Can you open these masks?', 'Omar: I sold them the padlocks. An old man came into my shop in March, and bought forty. He lined them all up on my counter, in a perfectly straight row.', 'Omar: I could have done it in ten seconds. But they said that they\u2019d shoot Layla if I tried.', 'You: She isn\u2019t in the chair.', 'Omar: No. She isn\u2019t.', 'Omar: I need something thin, and made of metal. Have a look in the showers, quickly.'],
  goal: ['Find something to open the padlock', 'Omar needs something thin, and made of metal. Look in the showers.'], still: ['Omar: Have you found anything yet? It has to be thin, and made of metal.'], give: 'Give Omar the hair clip',
  got: ['Omar: A hair clip. That\u2019s perfect.', 'Omar: You do it. My hands are shaking too much. Push it into the bottom of your padlock, and turn it to the left.'],
  pick: ['Open the padlock', 'There are three pins inside. Press [Space] or click when the dot is in the yellow part.', 'There are three pins inside. Tap when the dot is in the yellow part.'], early: ['Too soon.', 'Not quite.', 'Wait for it.'], pin: ['One.', 'Two.', 'It\u2019s open!'],
  open: ['Omar: You\u2019ve got it! Now close it again, quickly, before they see.', 'You: Let me do yours.'], late: ['Announcer: Number Three, please come back to the pool.', 'Omar: There isn\u2019t time. Keep that clip. You might need it.'],
};
// Walking out to the bridge
export const WALK = {
  goal: ['Walk to the bridge', 'Go to the edge of the pool when you\u2019re ready to fight.'], cross: 'Cross over to the bridge',
  guard: { label: 'Talk to the guard', lines: ['You: Why are you doing this?', 'Guard: Keep walking.'], again: ['Guard: I said, keep walking.'] },
  cafe: 'Look up at the caf\u00e9', red: { label: 'Look at the red door', lines: ['There\u2019s another door on the other side of the pool. That must be where the other four are.'] }, deep: { label: 'Look over the edge', lines: ['There\u2019s no water in the pool. It\u2019s a long way down, and the bottom is hard.'] },
  Dev: { label: 'Look at Dev', lines: ['Dev\u2019s still lying at the bottom of the pool. Nobody has moved him.', 'He was worried about his wife being cold.'] }, Grace: { label: 'Look at Grace', lines: ['Grace is only a few metres away from Dev.', 'Neither of them ever knew how close they were.'] }, Finn: { label: 'Look at Finn', lines: ['Finn is lying on his back. You\u2019ve still got the photo of his brother in your pocket.'] },
  Omar: { label: 'Look at Omar', lines: ['Omar\u2019s still smiling. You close his eyes.'] }, both: { label: 'Look at Omar and Layla', lines: ['Omar and Layla are lying next to each other, where you left them.', 'Somebody has taken her yellow trainers.'] },
};
// The last night, if you can open the door
export const SNEAK = {
  bed: ['The last night', 'You can\u2019t sleep. Walk around, or lie down on the mattress when you\u2019re ready for the morning.'],
  door: 'Open the lock on the door', nodoor: ['The door\u2019s locked. If you had something to open it with, you could look around.'], pick: ['It\u2019s the same kind of padlock as the one on your mask.'], out: ['There\u2019s only one guard tonight. The caf\u00e9 is at the top of the stairs, in the far corner.'],
  goal: ['Get to the caf\u00e9', 'Don\u2019t let the guard see you. Watch where his torch is pointing. If you run when he\u2019s close, he\u2019ll hear you.'], blue: 'Go back to the changing room', stairs: 'Go up the stairs to the caf\u00e9',
  red: { label: 'Listen at the red door', lines: ['You can hear feet moving on the other side. It\u2019s Sam, practising.', 'You want to knock more than anything. But the guard would hear you, and he said that he\u2019d shoot Sam.'] },
  caught: ['Guard: Hey! How did you get out?', 'Guard: Get back in there, now. If anybody finds out about this, they\u2019ll shoot me as well.', 'He pushes you back into the changing room, and locks the door.'], look: 'The guard has heard something', once: 'The lock isn\u2019t broken. You can try again.',
};
export const UPSTAIRS = {
  card: 'THE CAF\u00c9', goal: ['Look around', 'This is where they sit. See what you can find.'], down: 'Go back downstairs',
  tea: { label: 'Look at the teacup', lines: ['The cup is still full, and the tea is stone cold. There\u2019s a spoon in it.', 'She didn\u2019t drink any of it.'] },
  forks: { label: 'Look at the knives and forks', lines: ['Somebody has lined up all of the knives and forks. They\u2019re perfectly straight.', 'You move one of them. You can\u2019t help it.'] },
  book: { label: 'Read the notebook', lines: ['The writing is very small and neat. There aren\u2019t any names in it, only numbers.', '\u201cNumber Four. Male, aged 19. Eleven minutes.\u201d That was Finn.', '\u201cNumber One. Fit to carry on.\u201d That\u2019s you.'] },
  cake: { label: 'Look at the plate', lines: ['There\u2019s half a slice of cake on the plate, and a big pile of wet tissues.'] },
  chair: { label: 'Look at the chair that\u2019s facing the wrong way', lines: ['This one has been turned round, so that it faces the wall. There\u2019s an empty champagne bottle on the floor.', 'He pays to come here, and then he can\u2019t watch.'] },
  phone: { label: 'Pick up the telephone', lines: ['There\u2019s still somebody on the other end. You can hear an old man breathing.', 'Telephone: Hello? Who\u2019s that? Has somebody won?', 'Telephone: Nobody ever tells me anything. Eleven years, and I\u2019ve never seen a single fight.', 'You put it down again, very quietly.'] },
  bets: { label: 'Look at the blackboard', lines: ['It\u2019s a list of bets. \u201cNumber One and Sam. 3 to 1.\u201d', 'They don\u2019t even know what you\u2019re called.'] },
  plan: { label: 'Look at the seating plan', lines: ['It\u2019s a seating plan for tomorrow. Table One is right next to the window.', 'You and Sam never finished yours.'] },
  doors: { label: 'Look at the front doors', lines: ['There\u2019s a chain on the doors, as thick as your arm. You can see the white van through the glass.', 'You wouldn\u2019t leave without Sam, anyway.'] },
  menu: { label: 'Read the menu', lines: ['\u201cFriday. Soup, then steak, then cake.\u201d \u201cSaturday. To be decided by the winner.\u201d', 'You don\u2019t want to think about what that means.'] },
  hide: ['Hide!', 'Somebody\u2019s coming up the stairs. Get behind the counter.'], who: ['Guard: Hello? Is there somebody up here?', 'Guard: No. It\u2019s only that telephone again.'], safe: 'He\u2019s gone. You should go back down soon.',
};
