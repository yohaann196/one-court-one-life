// Everything written down at Nethersea, and most of what is said.

export const DOCS = {
  invite: { title: 'NETHERSEA', head: 'Lawn Tennis & Convalescent Club, est. 1911', foot: 'The Committee', body:
`Dear Competitor,

The Committee has watched your progress with pleasure and offers you the last place in the draw for this year's Invitational.

Sixteen will play. Singles only. One short set per round.

Please arrive before the tide. The causeway is passable for two hours and the sea is punctual.

You need bring nothing. Balls, towels and a bed are provided. Your room is number sixteen.

There is one prize. We feel it is the only one worth having.` },
  rules: { title: 'RULES OF THE CLUB', head: 'to be observed at all times', foot: 'framed, locker room', body:
`1. White is preferred.
2. Ends are never changed.
3. The Umpire is not to be addressed.
4. The ball is in play until it is dead.
5. A player is in the match for as long as the ball is in play.
6. A player who is no longer in the match will please take a seat.
7. Nobody is asked to win. It is only that somebody always does.` },
  programme: { title: 'PROGRAMME, 1927', head: 'First Invitational', foot: 'lobby rack', body:
`The Committee thanks Dr Penhale, without whom there would be no tournament, and Miss Carrow and Mr Lisle, without whom there would be no doctor.

Visitors have asked why a hospital should hold a tennis competition. We can only say that it was found to do the patients good.

Winners will be determined in the usual way.

THIS WAS NOT, WE STRESS, THE ORIGINAL INTENTION.` },
  edith: { title: '', hand: 1, size: 13, foot: 'E. Carrow, Ward Two, October 1926', body:
`Dearest Nan,

They let us out on the grass again. I am not strong but Tom Lisle is worse, so we are a fair match. We do not count. We just try to keep it going.

Now here is a queer thing. Yesterday we got to thirty-one and the night sister came running across the lawn in her stockings. She said old Mr Abbs had stopped breathing at four o'clock and then thought better of it.

At four o'clock we were in the middle of the rally.

Tom says we ought to try for longer.` },
  matron: { title: 'NIGHT REGISTER', head: 'Ward Two. October 1926', foot: 'Sr. M. Dunmore', body:
`14th. Two lost before supper. None during play.

15th. Dr Penhale has had lamps brought out to the lawn. Carrow and Lisle began at dusk. All quiet.

16th. All quiet.

17th. They are still playing. The Doctor feeds them with a spoon between strokes. Nobody on the ward has so much as coughed. Mr Abbs asked for an egg.

18th, 5.10 a.m. Heard the ball stop.

18th. Eleven.` },
  penhale: { title: 'ON THE RALLY', head: 'Dr A. Penhale, unpublished', foot: 'p. 1 of 212', body:
`I have satisfied myself on the following. While a ball is properly in play, that is, struck alternately by two persons neither of whom wishes it to stop, no one in the vicinity dies.

Not the players. Not the watchers. The effect lapses at the second bounce.

It is not enough that they are skilled. I have had county players here who could rally all day and it did nothing, because each was waiting for the other to fail.

I must find two people who do not want to win.

I shall hold a competition.` },
  coyle: { title: '', hand: 1, size: 13, foot: "groundsman's book", body:
`MON. Marked Nine and Centre.
TUES. Marked Nine, Centre, Red.
WEDS. Lines on the terrace this morning. Not mine.
THURS. Marked nothing. Lines in the corridor. Straight as you like. Better than mine.
FRI. Measured them. 78 foot by 27. It's all the one court. It's just getting closer.` },
  bed: { title: '', hand: 1, size: 14, foot: 'under the mattress, Room 16', body:
`if you are reading this you are the qualifier. I was the qualifier

they are kind to you and you win and you win and then its the person you like

I won

dont` },
  champ: { title: 'HONOURS', head: 'back of the board', foot: '', body:
`The Champion does not play through the draw. The Champion waits, and is challenged.

It is the only privilege of the title.

1927  E. CARROW
1928  the same
1929  the same
1930  the same

Miss Carrow asks again whether anybody has come who would just like to knock up.` },
  tally: { title: '', hand: 1, size: 13, foot: 'pencil, on the wall by the last bed', body:
`Their best, before the long one. I counted from the window, I have nothing else to do.

12
19
31
27
38
40

At forty the bell on the ward stopped by itself, and the light came in, and everybody sat up. They could have stopped there. It would have held. Forty was enough.

Nobody told them. They were looking at each other.` },
};
export const DOC_COUNT = Object.keys(DOCS).length;

// Clubhouse conversation: TALK[day][who]
export const TALK = {
  1: {
    pell: [["Mrs Pell: There you are. We'd nearly shut the sea on you.", 'Mrs Pell: Dinner is at seven, the ball machine is on the terrace, and your match is whenever you go through the players\u2019 door. We don\u2019t like to rush people into it.', "Mrs Pell: Sixteen is the last room on the left. It's always the qualifier's. It's a good bed."], ['Mrs Pell: The tide\u2019s in, dear. It does that.'], ["Mrs Pell: The Umpire? I couldn't tell you. I've only been here since it was a hospital."]],
    billie: [["Billie: Oh thank God, someone else who looks lost.", "Billie: Billie. Marsh. I'm in the other half of the draw, so we can be friends until the final.", "Billie: I drove four hours for this. My mum thinks it's a cruise.", 'Billie: Go and hit some balls on the terrace before your match. The machine\u2019s ancient but it\u2019s got a lovely loopy feed.'], ["Billie: Have you noticed there's no signal, no telly, and nobody's mentioned money?", "Billie: Anyway. Don't lose. I'd have to talk to Rourke."]],
    pruitt: [["Pruitt: Ah! You'll be my first round. Gerald. Gerald Pruitt, Pruitt's Conservatories.", "Pruitt: I shan't lie to you, I'm fifty-four and I had the fish. But I shall run for everything."], ["Pruitt: My wife's driving up for the quarters. If there's quarters. Ha!"]],
    kitts: [["Kitts: You're the qualifier? No offence but qualifiers lose. It's like, statistically what they're for."]],
    rourke: [['Rourke: Did you read the entry form? The small print?', "Rourke: 'In the event of defeat the Competitor will be seated.' Seated. I've been a solicitor nineteen years and I don't know what that means."]],
    varga: [['Varga: \u2026', "She is looking just past you, at the place where you were standing a moment ago."]],
    moss: [['Moss: Have we played?', "Moss: No. No, you'd be sitting down.", 'Moss: Forget I said it.']],
    takeda: [["Takeda: I got up at five to stretch. Somebody had already painted the lines. Wet paint, all four courts. No footprints."]],
    osei: [["Osei: There are photographs all down that corridor. A hundred years of finalists. Have a look at who's sitting behind them."]],
    fenwick: [["Fenwick: They've given everyone their favourite pudding. I never told anyone my favourite pudding."]],
  },
  2: {
    pell: [['Mrs Pell: Eight places for breakfast. So much easier than sixteen.', "Mrs Pell: The others? They've been seated, dear."], ["Mrs Pell: He didn't leave a forwarding address, no. He didn't leave."]],
    billie: [["Billie: Lorna's stuff is still in her room. I looked. Her toothbrush is wet.", "Billie: Pell says they've been 'seated'. I said seated where. She said, 'You'll see them when you play.'", "Billie: That's a normal thing to say. Everything's fine. How's your backhand?"], ["Billie: If you see Lorna in the stand, wave, will you? I waved at Pruitt. He didn't blink. He was just following the ball. There wasn't a ball."]],
    varga: [['Varga: You will want to look at me. Do not trouble.', 'Varga: Look at where I am going to be.']],
    moss: [["Moss: I beat Lindgren. He was very nice about it.", "Moss: It's the points you lose you want to watch. They stay where you left them."]],
    osei: [['Osei: I asked for my car keys. Mrs Pell gave me a tennis ball.']],
    szabo: [["Szabo: I counted the chairs in the stand last night. Then I counted them again. I should not have counted them again."]],
    takeda: [["Takeda: There's a line down the corridor this morning. Chalk. It goes under your door."]],
    abendroth: [["Abendroth: I nursed for thirty years. This building was never a hotel. Look at the width of the doors. That's for beds."]],
  },
  3: {
    pell: [['Mrs Pell: Four for breakfast. I shall hardly need to stand up.', "Mrs Pell: The old ward's open, if you want somewhere quiet. It was always quiet, for those four days."], ["Mrs Pell: They only ever wanted somebody to keep it going. You'd think out of a hundred years there'd have been two."]],
    billie: [["Billie: I've got Takeda this afternoon. You've got Moss.", "Billie: If we both win, it's us.", "Billie: So one of us should lose. Except I've seen what losing is. It sits there. It's got Lorna's shoes on.", "Billie: \u2026I'm going to win today. I'm sorry. I think you should too."], ["Billie: What happens if nobody misses?", "Billie: No, I know. Somebody always misses."]],
    moss: [["Moss: There were more of me this morning. Did you count them?", "Moss: I'm in the corridor. I'm on the stairs. I lost a point there in 1974."]],
    takeda: [['Takeda: My room has a service line in it now. I slept behind it. I dreamt I was receiving.']],
  },
  4: {
    pell: [["Mrs Pell: Two for breakfast.", "Mrs Pell: You've a visitor's look about you. The tide's out this morning, if that's any use to anyone. It only does it for the final."], ["Mrs Pell: Edith used to stand just where you are. She never wanted a cup."]],
    billie: [["Billie: Hi.", "Billie: I'm not going to say anything clever. I've been trying since five.", "Billie: You could walk. The road's dry, I checked. They'd call it a walkover and I'd be champion of a haunted hospital.", "Billie: Or we go out there and I promise you now I'm not going to win. I'm not. I'll stand there and hit it back to you until my arm comes off.", "Billie: That's all I've got. That's my whole tactic."], ["Billie: I'll just keep hitting it back. You just keep hitting it back. See how far we get."]],
  },
};

export const LOOK = {
  register: { 1: ['The visitors\u2019 register. Yours is the last name on the page.', 'The ink on the fifteen above it is already brown.'], 2: ['The register. You turn back a few pages, to be nosy.', '1974. Eleventh line. Your name. Your handwriting.'], 3: ['1951. Your name.', '1938. Your name. The pen has gone through the paper.'], 4: ['Every line on every page.'] },
  phone: { 1: ['A dialling tone. It takes you a moment to notice it is somebody humming.'], 2: ['A ball. Struck, bounced, struck, bounced.', 'A long way down the line, a woman is counting under her breath.'], 3: ['You can hear the lobby. You can hear yourself, holding the phone.'], 4: ['Nothing. Then, very politely: \u201CLove all.\u201D'] },
  clock: { 1: ['Ten past five. It has been ten past five since you arrived.'], 2: ['Ten past five.'], 3: ['Ten past five. You put your ear to it. It is going.'], 4: ['Eleven minutes past five.'] },
  cabinet: { 1: ['One cup. The rest of the shelf is balls, on little brass stands, each with a date.'], 2: ['The balls are warm.'], 3: ['1926. The nap is worn completely off. Somebody has hit this one thousands of times.'], 4: ['The 1926 ball is gone from its stand.'] },
  shower: { 1: ['Somebody has left a shower running. You turn it off.'], 2: ['The shower is running. You turned it off.'], 3: ['The shower is running. There is a pair of tennis shoes standing under it, facing the wall.'], 4: ['The shower is off. The floor is dry. It has been dry for years.'] },
  mirror: { 1: ['You look tired. It was a long drive.'], 2: ['You look all right, considering.'], 3: ['You look all right. You are standing a little too close to the glass. You take a step back. It follows a moment later.'], 4: ['You wave. It waits to see if you mean it.'] },
};
export const CORRIDOR = { 1: 'The corridor smells of floor polish and, faintly, of grass.', 2: 'It took fewer steps yesterday.', 3: 'You counted sixty steps to your room. You are on fifty and you can\u2019t see the door.', 4: 'There is no reason for it to be this long.' };
export const DAYNAMES = ['', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY'];

export const SAY = { // during matches: [after this many points, who, what]
  pruitt: [[1, 'Pruitt', 'Oh, well played. Well played.'], [4, 'Pruitt', 'Lovely surface, isn\u2019t it. You can hardly hear yourself.'], [7, 'Pruitt', 'Is that Marjorie? In the stand? \u2026No.'], [10, 'Pruitt', 'I don\u2019t think I like this umpire.']],
  varga: [[2, 'Varga', 'You looked.'], [8, 'Varga', 'I was here before the lights.'], [13, 'Varga', 'It is easier in the dark. You will see.']],
  moss: [[2, 'Moss', 'I\u2019ll leave that one there.'], [6, 'Moss', 'Mind him. He\u2019s quick on the forehand.'], [11, 'Moss', 'I don\u2019t remember which of us you\u2019re playing.'], [16, 'Moss', 'We\u2019re all very tired.']],
  billie: [[1, 'Billie', 'Sorry! Habit.'], [3, 'Billie', 'You hit it, I hit it. How hard can it be.'], [6, 'Billie', 'Don\u2019t go for the lines, you idiot. Hit it to me.'], [10, 'Billie', 'What if we just didn\u2019t stop?'], [14, 'Billie', 'I can do this all day. I mean it. All day.']],
  champion: [[4, '', 'It breathes in when you do.'], [9, '', 'That was your backhand. That was exactly your backhand.'], [15, '', 'You are so tired of winning.']],
};
