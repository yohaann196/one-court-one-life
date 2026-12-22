// Everything written down at Nethersea, and what is said between matches.
export const DOCS = {
  invite: { title: 'NETHERSEA', head: 'Table Tennis & Convalescent Club, est. 1911', foot: 'The Committee', body:
`Dear Competitor,

The Committee has watched your progress with pleasure and offers you the last place in the draw for this year's Invitational.

Sixteen will play. Singles only. One night.

Please arrive before the tide. The causeway is passable for two hours and the sea is punctual.

You need bring nothing. Bats, balls and a bed are provided. You are in bed sixteen.

There is one prize. We feel it is the only one worth having.` },
  rules: { title: 'RULES OF THE HALL', head: 'to be observed at all times', foot: 'framed, by the door', body:
`1. First to three games.
2. A game lost is one round. Two games, two. The match, all six.
3. The Umpire is not to be appealed to.
4. Nobody leaves the table.
5. Stewards do not fire while the ball is in play.
6. A player who is out will be given a seat.
7. There is one winner. There has only ever been one winner. We should like to be proved wrong.` },
  programme: { title: 'PROGRAMME, 1927', head: 'First Invitational', foot: 'from the rack', body:
`The Committee thanks Dr Penhale, without whom there would be no tournament, and Miss Carrow and Mr Lisle, without whom there would be no doctor.

Visitors have asked why a hospital should hold a table tennis competition. We can only say that it was found to do the patients good.

For the first time this year, play will be ENCOURAGED. Please do not be alarmed by the stewards.` },
  edith: { title: '', hand: 1, size: 13, foot: 'E. Carrow, bed four, October 1926', body:
`Dearest Nan,

The whole ward has gone ping-pong mad. They have pushed the dinner table into the middle for us. Tom Lisle has the worse chest but the better wrist, so we are a fair match. We do not count. We just try to keep it going.

Now here is a queer thing. Yesterday we got to thirty-one and the night sister came running in her stockings. She said old Mr Abbs had stopped breathing at four o'clock and then thought better of it.

At four o'clock we were in the middle of the rally.

Tom says we ought to try for longer.` },
  matron: { title: 'NIGHT REGISTER', head: 'October 1926', foot: 'Sr. M. Dunmore', body:
`14th. Two lost before supper. None during play.

15th. Dr Penhale has moved a lamp over the table. Carrow and Lisle began at dusk. All quiet.

16th. All quiet.

17th. They are still playing. The Doctor feeds them with a spoon between strokes. Nobody on the ward has so much as coughed. Mr Abbs asked for an egg.

18th, 5.10 a.m. Heard the ball stop.

18th. Eleven.` },
  penhale: { title: 'ON THE RALLY', head: 'Dr A. Penhale, unpublished', foot: 'p. 1 of 212', body:
`I have satisfied myself on the following. While a ball is properly in play, that is, struck back and forth by two persons neither of whom wishes it to stop, nobody in the room can die.

Not the players. Not the watchers. It lapses when the ball does.

It is not enough that they are skilled. I have had county players here who could rally all day and it did nothing, because each was waiting for the other to fail.

I must find two people who do not want to win. I have tried asking nicely.

I shall see what they do when it matters.` },
  ledger: { title: 'STORES', head: 'cartridges, .38', foot: 'kept by the stewards', body:
`1927   ninety-one
1928   eighty-eight
1929   ninety
1930   ninety-four (one player ran)
1931   eighty-nine

To each new steward, on taking the gloves:

You will find it heavy. You will find that it goes off. Do not look at their hands.

Remember that you were good at this once, and that somebody stood where you are standing.` },
  bed: { title: '', hand: 1, size: 14, foot: 'under the mattress, bed sixteen', body:
`if you are reading this you are the last name in the draw. so was I

they give you tea and you win and you win and then its the person you like

I won

they gave me gloves

dont` },
  champ: { title: 'HONOURS', head: 'back of the board', foot: '', body:
`The Champion is given a blazer, a bed, and a position. There are at present eleven former champions on the staff.

It is the only prize we have.

Miss Carrow, 1927, asks again whether anybody has come who would just like to knock up.

We have told her what we always tell her. We have told her to load.` },
  tally: { title: '', hand: 1, size: 13, foot: 'pencil, on the wall by bed four', body:
`Their best, before the long one. I counted from my pillow, I have nothing else to do.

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

// The ward. TALK[night so far][who]: each entry is said in turn, the last one repeats.
export const TALK = [
  {
    pell: [['Mrs Pell: There you are. We\u2019d nearly shut the sea on you.', 'Mrs Pell: You\u2019re in sixteen, by the door. There\u2019s tea. They\u2019ll start whenever you go through.', 'Mrs Pell: Do have a knock-up first, dear. People wish they had.']],
    billie: [['Billie: Oh thank God, someone else who looks lost.', 'Billie: Billie. Marsh. I\u2019m in the other half of the draw, so we can be friends until the final.', 'Billie: I drove four hours for this. My mum thinks it\u2019s a cruise.', 'Billie: Fancy a knock? I won\u2019t keep score if you don\u2019t.'], ['Billie: No signal, no telly, and nobody\u2019s mentioned money. It\u2019s a murder mystery. I bet you a fiver it\u2019s a murder mystery.']],
    pruitt: [['Pruitt: Ah! You\u2019ll be my first round. Gerald Pruitt, Pruitt\u2019s Conservatories.', 'Pruitt: I haven\u2019t played since I was a lad. My wife put me in for it. Said I needed to get out of the house.'], ['Pruitt: Marjorie\u2019s driving up for the quarters. She\u2019ll have done sandwiches. She does them with the pickle.']],
    kitts: [['Kitts: You\u2019re the last one in? No offence, but the last one in always loses. That\u2019s, like, statistically what they\u2019re for.']],
    rourke: [['Rourke: Did you read the entry form? The small print?', 'Rourke: \u201CThe Competitor accepts one round per game.\u201D One round of what? I\u2019ve been a solicitor nineteen years.']],
    varga: [['Varga: \u2026', 'Varga: My cousin came here. In October, six years ago. I am only looking.']],
    moss: [['Moss: Two boys. Eight and five. That\u2019s them. I said I\u2019d bring them back a trophy.']],
    fenwick: [['Fenwick: They\u2019ve given everyone their favourite pudding. I never told anyone my favourite pudding.']],
    osei: [['Osei: Hospital beds. Did you notice? They\u2019ve all got the bit at the end where the chart goes.']],
    oyelaran: [['Oyelaran: I am going to enjoy this. My daughter says I never do anything silly.']],
  },
  {
    pell: [['Mrs Pell: Eight for supper. So much easier than sixteen.', 'Mrs Pell: Drink it while it\u2019s hot, dear. You\u2019ve got a bit of him on your sleeve.'], ['Mrs Pell: I only do the teas.']],
    billie: [['Billie: Lorna was twenty-six. She was telling me about her cat.', 'Billie: I won three\u2013one. I kept thinking, if I just hit it nicely. If I hit it nicely they\u2019ll stop.', 'Billie: How are your hands? Mine won\u2019t.', 'Billie: Can we just hit it for a bit? Not to win. Just so there\u2019s a noise.']],
    varga: [['Varga: This is Zsofi. She drew this. That is me, that is the dog. We do not have a dog.', 'Varga: You are my next. I looked at the board.', 'Varga: I wanted you to see her first.'], ['Varga: Please go away now.']],
    moss: [['Moss: I hit it as hard as I could. Every ball. I didn\u2019t look at him once.', 'Moss: That\u2019s the way to do it. Don\u2019t look at them. I\u2019m not going to look at you.']],
    osei: [['Osei: There are thirty-four people a year go missing on this coast. I used to do the statistics. I used to do the STATISTICS.']],
    szabo: [['Szabo: The windows are painted shut. The door is locked. But the hall has a door. At the back, behind the umpire. I saw it.', 'Szabo: I run marathons. I can run it.']],
    takeda: [['Takeda: They fire when the point\u2019s over. Always when the point\u2019s over. I\u2019ve been counting.']],
    abendroth: [['Abendroth: I nursed for thirty years. I went to the boy, after. The Kitts boy. There was nothing to hold together.', 'Abendroth: I told his mother\u2019s number to myself so I\u2019d remember it.']],
  },
  {
    pell: [['Mrs Pell: Four. I shall hardly need to stand up.', 'Mrs Pell: They only ever wanted somebody to keep it going. You\u2019d think in a hundred years there\u2019d have been two.']],
    billie: [['Billie: You\u2019ve got Moss. I\u2019ve got Takeda.', 'Billie: If we both win, it\u2019s us.', 'Billie: So one of us should lose. Only I\u2019ve seen what losing is.', 'Billie: \u2026I\u2019m going to win this one. I\u2019m sorry. I think you should too.'], ['Billie: They don\u2019t fire while the ball\u2019s going. Not once. Not even when Nora ran.', 'Billie: They waited for the ball.']],
    moss: [['Moss: Get away from me.', 'Moss: Ollie\u2019s got a spelling test Monday. I do them with him. In the car.', 'Moss: Get AWAY from me.']],
    takeda: [['Takeda: Billie\u2019s nice, isn\u2019t she. I wish she wasn\u2019t.', 'Takeda: I\u2019ve written to everybody. It\u2019s under my pillow. If it\u2019s you, will you post them?'], ['Takeda: Under the pillow.']],
  },
  {
    pell: [['Mrs Pell: Two.', 'Mrs Pell: The tide\u2019s out this morning, if that\u2019s any use to anyone. It only does it for the final. The front door\u2019s not locked, dear. It hasn\u2019t been since five.', 'Mrs Pell: I\u2019m supposed to say that. Nobody ever hears the rest of it. If one walks, the other one\u2019s champion.']],
    billie: [['Billie: Hi.', 'Billie: You could walk. I checked, the road\u2019s dry. I\u2019d be all right. They\u2019d give me some gloves.', 'Billie: Or we go in there and I promise you now, I\u2019m not going to try and win. I\u2019ll stand there and hit it back to you until my arm comes off.', 'Billie: Edith and Tom got to forty. It\u2019s on the wall. Everybody sat up.', 'Billie: That\u2019s all I\u2019ve got. That\u2019s my whole tactic.'], ['Billie: To me. Not past me. To me.']],
  },
];
export const LEFT = { // what is on a bed when nobody is coming back to it
  pruitt: 'Reading glasses, a cardigan, and a tin. Cheese and pickle. She must have packed him some for the drive.', oyelaran: 'A birthday card he had already signed. \u201CSee? I can be silly.\u201D', lindgren: 'Shoes, side by side. Shoe trees in them.', kitts: 'A yellow cap. A phone with nineteen per cent and no signal. An unsent message: \u201Ceveryone here is SO old\u201D.', fenwick: 'A photograph of a cat.', duarte: 'A harmonica. You leave it alone.', rourke: 'The entry form. He has underlined \u201Cround\u201D four times.', pelletier: 'A paperback, face down, to keep the page.',
  varga: 'A child\u2019s drawing. Somebody has cut the crusts off a sandwich and left it next to it.', abendroth: 'A telephone number, written on the sheet in biro. It isn\u2019t hers.', osei: 'She has made the bed. She has done the corners.', szabo: 'Running shoes. She went in her socks, for the grip.', moss: 'A list of spellings. Because. Beautiful. Believe.', takeda: 'Eleven letters under the pillow, with stamps on. You put them inside your shirt.',
};
export const WINDOW = ['Rain. The road you came in on is under the sea.', 'Rain. You can see the lights on the mainland. They look very ordinary.', 'Painted shut. Nora has been at this one with a teaspoon.', 'It has stopped raining. The sea has gone out. There is the road.'];
export const TEA = ['Tea. It is good tea.', 'There are sixteen cups. Somebody has turned eight of them upside down.', 'You hold it until it goes cold. It\u2019s something to hold.', 'Two cups.'];
