// Everything anybody says. The rule for this file: short, plain sentences that make sense the first time.
export const PAST = {
  hello: ['Sam: The kids have all gone home. Do you want a lesson?', 'You: We still haven\u2019t finished the seating plan.', 'Sam: We\u2019re getting married in two days. This is my last chance to hit you with a sword before I\u2019m your family.', 'Sam: Five minutes. Then we\u2019ll do the seating plan. I promise.'],
  ask: ['Pick up a sword', 'Look at the noticeboard first'],
  girls: ['Sam: Two of the kids haven\u2019t been back since that happened. They\u2019re sisters. Their dad was Rob Hollins.', 'You: Was he one of the people who were shot?', 'Sam: Yes. I\u2019ve kept their swords for them, in case they ever want to come back.'],
  one: ['Sam: These swords are plastic, so they don\u2019t hurt. Watch the end of mine. When it comes at you, knock it away.'],
  two: ['Sam: That\u2019s it! Now, just after you\u2019ve blocked me, I can\u2019t defend myself. That\u2019s when you swing.'],
  three: ['Sam: Good! See? I had to jump back. But I\u2019ve run out of room now, so next time I won\u2019t be able to.', 'Sam: That\u2019s how you win. Keep pushing me back until I\u2019ve got nowhere left to go.'],
  dies: ['Sam: You got me! Tell my mum that I love her! Tell her I was very, very brave!', 'You: You do this every week.', 'Sam: The kids love it. Do you want to know how it works?', 'Sam: Look. The sword goes under my arm. From the front, it looks as if it\u2019s gone right through me.'],
  taps: ['You: Why do you always tap the floor like that?', 'Sam: My first teacher used to do it. Two taps means, \u201cI won\u2019t start until you\u2019re ready.\u201d', 'Sam: Ready when you are.'],
  won: ['Sam: You beat me! You actually beat me!'], lost: ['Sam: I win! But you\u2019re getting really good.'],
  last: ['Sam: Come here. You\u2019re going to be so tired at the wedding.'], love: ['\u201cI love you.\u201d', '\u201cYou still have to do the seating plan.\u201d'], loved: ['Sam: I love you too. Even if you can\u2019t block a high one.', 'Sam: I know, I know. I\u2019ll do it tonight.'],
  after: ['Sam: You get the car. I\u2019ll lock up.', 'There\u2019s a white van parked next to your car. The back doors are open.', 'Somebody grabs you, and puts a bag over your head.', 'You hear Sam shouting your name.'],
  chair: ['You remember being tied to a chair. There was a bright light in your face, and a camera.', 'Then somebody put a needle in your arm, and you fell asleep.'],
};
// The noticeboard in the church hall. It knows how the other two games ended for you, and makes sense if you have never played them.
const PUB = n => `There\u2019s a page from a newspaper on the noticeboard. It\u2019s about a landlady who locked her customers in her pub on New Year\u2019s Eve, and shot ${n} of them.`;
export const BOARD = {
  head: { none: ['SHOOTING AT', 'THE LAMB'], six: ['SIX DEAD', 'AT THE LAMB'], seven: ['SEVEN DEAD', 'AT THE LAMB'] }, pub: { none: PUB('most'), checkout: PUB('six'), bullseye: PUB('six'), wrongbed: PUB('seven'), bust: PUB('seven'), gameshot: PUB('seven') },
  lorna: { missing: 'Next to it is a poster with a photo of a young woman on it. \u201cLorna Fenwick, aged 26. Missing since last year.\u201d', known: 'Next to it is a photo of a young woman. \u201cIn memory of Lorna Fenwick, aged 26.\u201d' },
};
export const TIPS = {
  move: ['Your sword', 'The end of your sword follows the mouse. The arrow keys and a gamepad stick work too.', 'The end of your sword follows your thumb. Put it anywhere on the screen, and drag.'],
  block: ['Block', 'A red ring shows where they\u2019re going to hit you. Move the end of your sword into it before they do.'],
  strike: ['Strike', 'A ring on their chest means they can\u2019t defend themselves. Swing your sword through it, fast.'],
  edge: ['Push them back', 'Every time you hit them, they jump back one step. When they reach the edge, the ring turns white. Hit them then, and you win.'],
};
export const WAKE = {
  floor: ['You wake up on a cold floor. There\u2019s something heavy around your head.', 'It\u2019s a fencing mask. There\u2019s a padlock on the back of it.', 'You\u2019re wearing somebody else\u2019s clothes, and you\u2019ve got no shoes on. There\u2019s a real sword on the floor next to you.'],
  hello: ['Grace: You\u2019re awake. Don\u2019t try to pull the mask off. We\u2019ve all tried.', 'Grace: I\u2019m Grace. This is Omar, and that\u2019s Finn.', 'Finn: Did they take somebody of yours, too?', 'You: What do you mean?', 'Omar: Look at the screens.'],
  screens: ['There are four screens on the wall. Each one shows a person tied to a chair.', 'One of them is Sam.', 'There\u2019s a photo of Sam in your pocket. Somebody has written on the back of it. \u201cYou are fighting for Sam.\u201d'],
  rules: ['Announcer: Good evening, everybody. Welcome to the swimming pool.', 'Announcer: There are eight of you. Four of you are on this side of the pool, and four of you are on the other side.', 'Announcer: You will fight one person at a time, until one of you is dead. We will stop when there is only one person left.', 'Announcer: If you are the last one left, you can go home. So can the person on your screen.', 'Finn: This is a joke. This has to be a joke.', 'Announcer: If you refuse to fight, we will shoot the person on your screen. If you take off your mask, we will shoot the person on your screen.', 'Announcer: Your masks will play loud music while you fight, so you won\u2019t hear each other. The lights are very bright, so you won\u2019t see each other\u2019s faces.', 'Announcer: We find that it makes things easier.', 'Announcer: When somebody loses, we unlock their mask. Number One, please come to the pool.'],
  one: ['Grace: It says \u201cOne\u201d on your back.', 'Omar: Listen to me. Think about the person on your screen. Don\u2019t think about anything else.'],
};
// What you can see, because you can\u2019t hear. One for each step you push them back.
export const SIGNS = {
  Dev: ['He holds up one hand, as if he\u2019s saying sorry.', 'He\u2019s shaking his head. He doesn\u2019t want to do this.', 'He\u2019s got nowhere left to go. He looks down at the pool, and then at you.'],
  Layla: ['Her shoulders are shaking. She\u2019s crying.', 'She keeps looking past you, at Omar.', 'She wipes the front of her mask, as if that would stop the tears.'],
  Sam: ['Sam used to laugh when you did that.', 'Sam steps back, and shakes out one arm. You\u2019ve seen that a hundred times.', 'Sam\u2019s heel is over the edge. You could end it now.'],
  mine: ['You step back. There isn\u2019t much of the bridge left behind you.', 'Your heel is over the edge. One more hit, and you\u2019re dead.'],
};
export const DEV = {
  bow: 'He bows to you before you start. He\u2019s being polite.',
  end: ['Dev: Oh. Oh, that really hurts.', 'Dev: It\u2019s all right. You\u2019ve got somebody on a screen as well, haven\u2019t you?', 'You: Yes.', 'Dev: My wife\u2019s in there, tied to a chair. She hates the cold. Will somebody give her a coat?'],
  ask: ['\u201cI\u2019ll make sure of it.\u201d', '\u201cI\u2019m sorry.\u201d', 'Say nothing.'], cut: ['Thank you. Tell her that I burnt the toast on purpose. She\u2019ll know what I\u2014', 'I know you are. I\u2019m sorry too. Tell her I\u2019m sorry that I\u2014', 'Please. She\u2019ll be so cold. She\u2019s only wearing a\u2014'],
  photo: ['There\u2019s a photo in his pocket. It\u2019s him and a woman, laughing on a beach.', 'Grace is in your changing room.'],
};
export const FINN = {
  back: ['Finn: You\u2019re alive! What was it like?', 'Finn: No. Don\u2019t tell me.', 'Announcer: Number Four, please come to the pool.', 'Finn: That\u2019s me.', 'Finn: I\u2019ve never even held a sword. My brother Luke\u2019s good at this sort of thing. He\u2019s good at everything.', 'Finn: He brought me up, after our mum died. He was only eighteen.', 'Finn: Can you keep this photo of him for me? I don\u2019t want to get blood on it.', 'Finn: If I don\u2019t come back, will somebody tell him that I tried?'],
  tap: 'Through the wall, you hear somebody tap the floor twice.', lost: ['Announcer: Number Four has lost.', 'Grace: He was nearly the same age as my students.'],
};
export const ROOM = {
  Grace: { label: 'Talk to Grace', lines: ['Grace: I teach maths. I\u2019ve never hit anybody in my life.', 'Grace: My husband\u2019s called Dev. We\u2019ve been married for fifteen years. He tells me the same joke every morning, while he\u2019s making the toast.', 'Grace: I always say that it isn\u2019t funny. I\u2019d give anything to hear it again.'],
    ask: ['Tell her the truth. \u201cThe man I killed was Dev.\u201d', '\u201cWhat\u2019s the joke?\u201d', 'Say nothing.'],
    truth: ['Grace: No. You\u2019ve made a mistake. Dev\u2019s there, on the screen. Look, he\u2019s moving.', 'You: He had a photo of you in his pocket. It said that he was fighting for you.', 'Grace: Then somebody put it there to trick you. He\u2019s right there! I can see him!'], truth2: ['You look at the screen. She\u2019s right. Dev is still there, and he\u2019s still moving.', 'But you watched him die.'],
    joke: ['Grace: Why did the toast go to the doctor?', 'Grace: Because it was feeling crumby.', 'Grace: See? It\u2019s terrible.'], joke2: ['You don\u2019t tell her.'], quiet: ['Grace: You\u2019ve gone very quiet. Did something happen out there?', 'You: No.'] },
  Omar: { label: 'Talk to Omar', clue: 'shoes', lines: ['Omar: I\u2019m a locksmith. I\u2019ve spent thirty-five years getting people out of locked rooms.', 'Omar: That\u2019s my daughter on the screen. Layla. She\u2019s twenty-four, and she thinks I worry too much.', 'Omar: Can you see her yellow trainers? I bought her those for her birthday. She says they\u2019re the ugliest shoes in the world.', 'Omar: She wears them every day.'] },
  screen: { label: 'Look at Sam\u2019s screen', plain: ['Sam is tied to a chair, in the same red shoes as always.', 'Sam looks up at the door, looks down again, and coughs. You wish that you could say something.'] },
  board: { label: 'Look at the old noticeboard', plain: ['It\u2019s from when this place was still open. Everything on it is eleven years old.', '\u201cSwimming gala. With thanks to Pruitt\u2019s Conservatories. Ask for Gerald.\u201d', '\u201cThursday darts league. In last place, again: The Lamb.\u201d'] },
  wait: 'Sit down and wait', told: ['Announcer: Number Two, please come to the pool.', 'Grace: I\u2019m going to win this. Then I\u2019m going to take Dev home, and you\u2019ll see that you were wrong.'], untold: ['Announcer: Number Two, please come to the pool.', 'Grace: That\u2019s me. Wish me luck.'], lost: ['Announcer: Number Two has lost.', 'Announcer: Number Three, please come to the pool.', 'Omar: Stay away from the door. You don\u2019t want to hear it.'],
};
export const OMAR = {
  back: ['Omar: I won.', 'Omar: I\u2019ve killed somebody\u2019s son. His mask came off, and he looked about the same age as Layla.', 'Omar: He had a photo in his pocket. Read what it says on the back.'],
  know: ['You: Finn was in here with us. His brother\u2019s called Luke.', 'You: And the man I killed had a photo of Grace.', 'Omar: So they took people who love each other, and split them up. They put one of them in here, and the other one over there.', 'You: But they\u2019re on the screens. They\u2019re tied to chairs.', 'Omar: I was tied to a chair too, when they first caught me. There was a camera.', 'You: So was I.', 'Omar: Then it\u2019s only a video. There\u2019s nobody in those chairs.', 'Omar: Layla\u2019s on the other side of the pool, with a sword.', 'You: So is Sam.'],
  ask: { clip: 'Ask Omar if he can open the masks', plan: 'Ask Omar what you should do', wait: 'Say nothing, and wait' },
  plan: ['Omar: If we tell the guards that we know, they\u2019ll shoot all of us. Us first, and then them.', 'Omar: I only need to get close enough for Layla to see that it\u2019s me.'],
  clip: ['You: You\u2019re a locksmith. Can you open these masks?', 'Omar: I could have done it in ten seconds. But they said that they\u2019d shoot Layla if I tried.', 'You: She isn\u2019t in the chair.', 'Omar: No. She isn\u2019t.', 'Omar: Here. I found a hair clip in the drain. Push it into the bottom of the padlock, and turn it to the left.', 'You: Let me do yours.', 'Announcer: Number Three, please come back to the pool.', 'Omar: There isn\u2019t time. You keep it. My hands are shaking too much to use it, anyway.'],
  noclip: ['Announcer: Number Three, please come back to the pool.'], go: ['Omar: If it\u2019s Layla, I\u2019ll know. I\u2019d know her anywhere.'],
  sure: 'Omar will be called back to the pool soon. He\u2019s a locksmith, and you haven\u2019t asked him about the padlocks.',
};
export const LAYLA = {
  watch: ['You watch through the window in the door.'], shoes: ['The person in front of him is wearing yellow trainers.', 'He drops his sword, and holds out his arms.'],
  dad: ['Layla: Dad?', 'Layla: No. No, you\u2019re in the chair. You\u2019re in the CHAIR!'], call: ['Announcer: Number Three has lost.', 'Announcer: Number One, please come to the pool.'], guard: ['There\u2019s a guard behind you with a gun. You can\u2019t go back.'],
  end: ['Layla: That was my dad. I killed my dad.', 'You: He knew that it was you. He put his sword down.', 'Layla: He bought me these stupid shoes.'], ask: ['\u201cHe told me. He was so proud of you.\u201d', '\u201cI\u2019m sorry, Layla.\u201d', 'Say nothing.'], cut: ['Was he? He never said. He only ever told me to put a coat on. He only\u2014', 'Is he still there? Can you put me next to him? I don\u2019t want to be on my\u2014', 'Is he cold? Can you put something over him? He always gets\u2014'],
  after: ['You carry her along the bridge, and lay her down next to her dad.'],
};
export const NIGHT = {
  brief: ['Announcer: There are two of you left. The last fight will be at midday tomorrow.', 'Announcer: You should try to get some sleep.'], alone: ['Tomorrow is Saturday. You were supposed to be getting married.'],
  wall: { label: 'Listen at the wall', plain: ['Somebody on the other side is practising. You can hear their feet moving.', 'Then they stop, and tap the floor twice.', 'It\u2019s Sam. Now you\u2019re certain.', 'You knock on the wall, twice.', 'Guard: Get away from that wall. If you do that again, I\u2019ll go round there and shoot Sam.', 'They know. They\u2019ve known the whole time.'] },
  screen: { label: 'Look at Sam\u2019s screen again', plain: ['Sam looks up at the door, looks down again, and coughs.', 'Then it starts again. Sam looks up at the door, looks down again, and coughs, in exactly the same way.', 'It\u2019s a video. They filmed it before the first fight.'] },
  card: { label: 'Pick up the card on the floor', plain: ['It must have fallen out of the guard\u2019s pocket.'] },
  clip: { label: 'Try the hair clip on your padlock', plain: ['You push it into the bottom of the padlock, and turn it to the left. It clicks open.', 'You lock it again before anybody sees.'] },
  sleep: 'Try to sleep', win: ['They said that the winner goes home with the person on the screen. But that can\u2019t happen.', 'If you win, Sam is dead. If Sam wins, you\u2019re dead. They lied to all of you.'],
};
const CARD = last => ({ title: 'FOR SUBSCRIBERS', head: 'please do not let the fighters see this', foot: 'found on the floor', body: `Eight people. Four couples and families. We split each pair up, and we do not tell them.\n\nPlease bet on which pair will meet each other.\n\nGrace and Dev. Married for fifteen years. 6 to 1.\nOmar and Layla. Father and daughter. 5 to 1.\nFinn and Luke. Brothers. 8 to 1.\nNumber One and Sam. Getting married on Saturday. 3 to 1.\n\nSome of them are still wearing their own shoes. We want to see if anybody notices.\n\nDrinks are served in the caf\u00e9 upstairs, where you will have the best view.\n\n${last}` });
export const SUBS = { going: CARD('Table tennis will be back in the autumn.'), stopped: CARD('We are sorry that there will be no more table tennis.'), none: CARD('We hope that you enjoyed the table tennis.') };
export const FINAL = {
  start: ['There are twice as many people at the caf\u00e9 window today. They\u2019re all in evening dress.', 'Sam doesn\u2019t know that it\u2019s you.'], tap: 'Sam taps the floor twice.',
  prompt: 'What you do now decides how the story ends.',
  mask: 'Take off your mask. (You and Sam will fight the guards together.)', nomask: 'Take off your mask. (You don\u2019t know how to open the padlock.)', tapback: 'Tap the floor twice, so that Sam knows it\u2019s you. (Sam will pretend to die.)', lose: 'Let Sam win. (You will die. Sam will go home.)', win: 'Fight to win. (Sam will die. You will go home.)',
};
export const RIPOSTE = {
  off: ['You push the hair clip into the padlock, and turn it to the left.'], stop: ['Announcer: Number One, put your mask back on.', 'Announcer: If you don\u2019t, we will shoot Sam.', 'You: Go on, then! Sam\u2019s right there!'], sees: 'Sam has stopped moving. Sam can see your face.', both: ['Announcer: Guards, shoot them both.'], sam: 'Sam turns round, and hits the other guard before he can lift his gun.', open: 'You open Sam\u2019s padlock with the hair clip.', turn: 'There\u2019s a guard behind you. Knock the gun away, and then hit him.', again: 'The guard shot you',
  meet: ['Sam: You were in the chair. I saw you, in the chair.', 'You: I thought that you were.'], face: ['Sam: I killed somebody. He was so young. He dropped his sword, and it was too late to stop.', 'You: I know. His name was Finn.', 'You: I killed two people. I\u2019ll tell you their names as well.', 'Sam: What do we do now?', 'You: That guard\u2019s got a phone. We\u2019re going to ring the police.', 'You look up at the window. The people in evening dress are running for the stairs.'],
  end: ['Sam: Did they catch any of them? The people at the window?', 'You: Not yet. The police have got their names, though. They left a list behind in the caf\u00e9.', 'Sam: Do you remember the two sisters who stopped coming, after their dad was shot in that pub?', 'Sam: They came back today. I gave them their swords.', 'You: How were they?', 'Sam: Terrible. It was lovely.', 'Sam: I still haven\u2019t done the seating plan.', 'You: We\u2019ve got all summer.'], tap: 'Sam: Ready when you are.',
};
export const FEINT = {
  you: 'You tap the floor twice.', still: ['Sam stops. Sam is looking at you.', 'Then Sam taps the floor twice, and lifts one arm, just like at the club.'], tip: ['Under the arm', 'Swing your sword through the yellow ring. It has to look real.'], miss: 'You missed. Sam is still waiting. Try again.',
  won: ['Announcer: Number Eight has lost. Congratulations, Number One.'], guard: ['Guard: Is that one dead?', 'You: Don\u2019t touch Sam. Don\u2019t you dare touch Sam.', 'Announcer: Let them go. We always keep our promises.', 'Announcer: You may both go home.'], whisper: ['Sam: Was I brave?', 'You: Shut up. You\u2019re dead.', 'Sam: It really hurts, you know. You actually cut me.'],
  end: ['Sam: The police went to look. They said that the whole place had been cleaned. There was nothing there.', 'You: No blood?', 'Sam: No blood, and no bodies. Six people are missing, and the police don\u2019t know where to look next.', 'You: Then those people are still out there.', 'Sam: I know. But so are we.', 'Sam: Do you still want to get married?', 'You: Yes. Today, if you like.'],
};
export const SALUTE = {
  you: ['You hold your sword straight up in front of your face, like Sam taught you. Then you lower it.'], hit: ['Announcer: Number One has lost.', 'The music in your mask stops, and both of your masks click open.'], sees: ['Sam: No.', 'Sam: No, no, no. You\u2019re in the chair. You\u2019re in the chair!'], ask: ['\u201cIt\u2019s all right. I knew that it was you.\u201d', '\u201cDo the seating plan.\u201d', '\u201cI love you.\u201d'], says: ['Sam: You knew? Then why didn\u2019t you fight?', 'Sam: Don\u2019t. Don\u2019t make a joke. Please don\u2019t.', 'Sam: I love you. I love you. Stay awake. Please stay awake.'], last: ['You: Ready when you are.'],
  end: ['Sam taught the kids on Thursday, the same as always.', 'When they had all gone home, Sam tapped the floor twice, and waited.'],
};
export const TOUCHE = {
  off: ['Announcer: Number Eight has lost.', 'Both of your masks click open.'],
  end: ['Sam: Oh. It\u2019s you.', 'Sam: You\u2019re not in the chair. I\u2019m so glad that you\u2019re not in the chair.'], ask: ['\u201cI knew that it was you.\u201d', '\u201cI didn\u2019t know that it was you.\u201d', 'Say nothing.'], says: ['Sam: You knew?', 'Sam: No. Of course you didn\u2019t. It\u2019s all right.', 'Sam: It\u2019s all right. You don\u2019t have to say anything.'], last: ['Sam: You blocked every single one. I told you that you were getting good. I told you that\u2014'],
  won: ['Announcer: Congratulations, Number One. You may go home.', 'You: You said that Sam could go home, too.', 'Announcer: Sam may go home as well. We will send a van.'],
  after: ['You taught the kids on Thursday, because there was nobody else to do it.', 'One of them asked you when Sam was coming back. You said that you didn\u2019t know.'],
};
export const ENDINGS = {
  riposte: { title: 'RIPOSTE', hint: 'Take off your mask before the last fight. You\u2019ll need to have talked to Omar about the padlocks.', term: 'In fencing, a riposte is when you hit back straight after you\u2019ve defended yourself.',
    happened: ['You showed Sam your face, and the two of you turned on the guards together. You both got out, and the police found everything.', 'The people at the window got away that night, but the police know who they are. You got married in September.'] },
  feint: { title: 'FEINT', hint: 'Before the last fight, let Sam know that it\u2019s you.', term: 'In fencing, a feint is when you pretend to attack.',
    happened: ['You tapped the floor twice, and Sam understood. Sam pretended to die, and you carried Sam out of there. You\u2019re both alive.', 'By the time the police arrived, the pool was empty. Nobody was ever caught.'] },
  salute: { title: 'SALUTE', hint: 'In the last fight, let Sam win.', term: 'Fencers salute each other with their swords before they fight. It\u2019s a sign of respect.',
    happened: ['You knew that it was Sam, and you let Sam kill you. Sam only found out when your mask came off.', 'Sam went home, and told the police everything. By the time they found the pool, it was empty. Sam still taps the floor twice before every lesson.'] },
  touche: { title: 'TOUCH\u00c9', hint: 'Win the last fight.', term: '\u201cTouch\u00e9\u201d means \u201ctouched\u201d. It\u2019s what fencers say when somebody hits them.',
    happened: ['You knew that it was Sam, and you won. Sam died on the bridge, and you were the only one of the eight who went home.', 'You told the police everything, but the pool was empty when they got there. The winner was supposed to go home with the person they loved. It was never true.'] },
};
