// Everything written down at Nethersea, and what is said between matches.
// {ME} is your surname. Somebody put it on a form.
const FORM = (no, name, by, sum, why, note = '') => `No. ${no}
${name}

Put forward by
${by}

Paid on arrival
${sum}

Reason given (optional)
${why}${note ? '\n\n' + note : ''}`;
export const DOCS = {
  invite: { title: 'NETHERSEA', head: 'Table Tennis & Convalescent Club, est. 1911', foot: 'The Committee', body:
`Dear Competitor,

You have been put forward for the last place in the draw for this year's Invitational, by somebody who thinks of you often.

Sixteen will play. Singles only. One night.

Please arrive before the tide. The causeway is passable for two hours and the sea is punctual.

You need bring nothing. Bats, balls and a bed are provided. You are in bed sixteen.

There is a cash prize. There is always a cash prize.` },
  rules: { title: 'RULES OF THE HALL', head: 'to be observed at all times', foot: 'framed, by the door', body:
`1. First to three games.
2. A game lost is one round. Two games, two. The match, all six.
3. The Umpire is not to be appealed to.
4. Nobody leaves the table.
5. A player who is out will be given a seat.
6. There is one winner.
7. Competitors are asked not to discuss how they came to be entered. It only upsets people.` },
  programme: { title: 'FOR SUBSCRIBERS', head: 'not to be left where competitors can see it', foot: 'found under the teacups', body:
`Your sixteen for this evening, with what each has to lose.

G. PRUITT. Granddaughters, two. Sells conservatories. 40 to 1.
I. VARGA. Daughter, six. 9 to 1.
T. MOSS. Sons, eight and five. 4 to 1.
S. KITTS. Twenty-two. Will cry. 25 to 1.
N. SZABO. Runs. 12 to 1.
{ME}. Last in. Nobody waiting up. 33 to 1.

B. MARSH is a late change. The Committee has no information on Miss Marsh. No price.` },
  pruitt: { title: 'ENTRY FORM', head: 'one per competitor', foot: 'in his tin, under the sandwiches', size: 12, body: FORM(2, 'Gerald Pruitt, 54', 'Marjorie Pruitt, wife', '\u00a320,000', 'He never wins anything, bless him. I shouldn\u2019t think he\u2019ll know much about it.') },
  varga: { title: 'ENTRY FORM', head: 'one per competitor', foot: 'folded very small, by her bed', size: 12, body: FORM(3, 'Ilona Varga, 38', 'Ilona Varga, self', '\u00a320,000, in trust, to Zsofia Varga, 6', 'I read all the pages. I understand all the pages.') },
  moss: { title: 'ENTRY FORM', head: 'one per competitor', foot: 'the back of the draw', size: 11, body: FORM(5, 'Thomas Moss, 41', 'Lee Moss, brother', '\u00a320,000', 'He\u2019ll say he\u2019s got kids. I\u2019ve got kids.', 'I can drive him.') },
  payments: { title: 'PROPOSERS', head: 'payments, last ten years', foot: 'Mrs Pell\u2019s drawer', body:
`Husbands 21
Wives 26
Business partners 19
Sons and daughters 34
Brothers and sisters 40
Friends 13
Self 6

One hundred and fifty-nine. There ought to be a hundred and sixty. That is this year. See M.

Nobody at Nethersea has ever been picked at random. People do ask.

We have never once had to advertise.` },
  gloves: { title: '', hand: 1, size: 13, foot: 'inside a white glove, left hand', body:
`To whoever is next

when you win they give you the money and a form with a blank on it. Next year's name. You put somebody down and you go home and that's it, you're out, you're one of them

I had the pen in my hand for an hour. I went through everyone I've ever met

if you leave it blank they give you the gloves instead

there are four of us on tonight. None of us could think of anybody

F. Abbs, bed sixteen, six years ago` },
  marsh: { title: 'LATE ENTRY', head: 'written in by hand', foot: 'on the end of her bed', size: 12, body: FORM('9, was R. Tully', 'Billie Marsh, 31', 'nobody', 'nil', '\u2014', 'Miss Marsh has done the Committee\u2019s envelopes for two years, from the agency in town. She came over on the last of the tide, asked to see the list, asked to see the manager, and then asked if there was a bat she could borrow.\n\nMr Tully was sent home. He was very cross.') },
  yours: { title: 'ENTRY FORM', head: 'one per competitor', foot: 'she has had it in her shoe all night', size: 12, body: FORM(1, '{ME}', 'Daniel {ME}, brother', '\u00a320,000', 'We don\u2019t really speak. It wouldn\u2019t be like losing someone.') },
};
export const DOC_COUNT = Object.keys(DOCS).length;

// The ward. TALK[night so far][who]: each entry is said in turn, the last one repeats.
export const TALK = [
  {
    pell: [['Mrs Pell: There you are. We\u2019d nearly shut the sea on you.', 'Mrs Pell: You\u2019re in sixteen, by the door. There\u2019s tea. They\u2019ll start whenever you go through.', 'Mrs Pell: Do have a knock-up first, dear. People wish they had.'], ['Mrs Pell: Who put you in? Oh, I couldn\u2019t say, dear. Somebody who thinks of you often.']],
    billie: [['Billie: Oh thank God. It is you.', 'You: Do I know you?', 'Billie: \u2026No. No, course not. I thought you were somebody else.', 'Billie: Billie. Marsh. Listen, how did you get here? Did you drive? Is there any way at all back over that road tonight?', 'You: It\u2019s under the sea.', 'Billie: Right. Yeah. It is, isn\u2019t it. I was ten minutes behind you the whole way.', 'Billie: Okay. New plan. Come and hit a ball with me. I want to see if you can still do it.'], ['You: Do you know who entered me? I don\u2019t remember doing it.', 'Billie: \u2026Have you had the tea? They do a nice tea.']],
    pruitt: [['Pruitt: Ah! You\u2019ll be my first round. Gerald Pruitt, Pruitt\u2019s Conservatories.', 'Pruitt: I haven\u2019t played since I was a lad. My wife put me in for it! Marjorie. Filled in the form and everything. Thirty years, and she still surprises me.'], ['Pruitt: She gave me such a hug at the door. She\u2019s not a hugger, Marjorie.']],
    kitts: [['Kitts: You\u2019re the last one in? No offence, but the last one in always loses. That\u2019s, like, statistically what they\u2019re for.', 'Kitts: My flatmates put me up for this. They were being well weird about it.']],
    rourke: [['Rourke: Did you read the entry form? The small print?', 'Rourke: No, nor me. I never saw one. Nineteen years a solicitor, and somebody\u2019s signed me up for a thing and I never saw the form.']],
    varga: [['Varga: \u2026', 'Varga: You do not know what this is, do you.', 'Varga: No. Good. Eat your pudding.']],
    moss: [['Moss: Two boys. Eight and five. That\u2019s them. I said I\u2019d bring them back a trophy.', 'Moss: My brother drove me up. Four hours, and he didn\u2019t say a word. He just kept wiping his eyes. I think he was proud.']],
    fenwick: [['Fenwick: They\u2019ve given everyone their favourite pudding. I never told anyone here my favourite pudding.', 'Fenwick: Somebody must have, though. Mustn\u2019t they?']],
    osei: [['Osei: My sister said I needed a hobby. She paid for the train. She has never paid for anything.']],
    oyelaran: [['Oyelaran: I am going to enjoy this. My daughter says I never do anything silly.']],
  },
  {
    pell: [['Mrs Pell: Eight for supper. So much easier than sixteen.', 'Mrs Pell: Drink it while it\u2019s hot, dear. You\u2019ve got a bit of him on your sleeve.'], ['Mrs Pell: I only do the teas.']],
    billie: [['Billie: Lorna was twenty-six. She was telling me about her cat.', 'Billie: Are you hurt? Is any of that yours?', 'You: You knew. You knew what this was.', 'Billie: I knew it was something. I do their envelopes. People come here and I never have to write to them again.', 'You: So why did you come?', 'Billie: \u2026How are your hands? Mine won\u2019t stop. Can we just hit it for a bit?']],
    varga: [['Varga: This is Zsofi. She drew this. That is me, that is the dog. We do not have a dog.', 'Varga: You are my next. I looked at the board.', 'Varga: I wanted you to see her first. It is not a trick. It is only true.'], ['Varga: Please go away now.']],
    moss: [['Moss: I hit it as hard as I could. Every ball. I didn\u2019t look at him once.', 'Moss: That\u2019s the way to do it. Don\u2019t look at them. I\u2019m not going to look at you.']],
    osei: [['Osei: They knew my pudding. They knew my shoe size. They knew I would not be missed until Tuesday.', 'Osei: That is not a list you get from a phone book. Somebody TOLD them.']],
    szabo: [['Szabo: The windows are painted shut. The door is locked. But the hall has a door. At the back, behind the umpire. I saw it.', 'Szabo: I run marathons. I can run it.']],
    takeda: [['Takeda: My husband kissed me on the forehead when I left. Like you do with a child.', 'Takeda: I\u2019ve been thinking about that all evening.']],
    abendroth: [['Abendroth: I nursed for thirty years. I went to the boy, after. The Kitts boy. There was nothing to hold together.', 'Abendroth: I told his mother\u2019s number to myself so I\u2019d remember it.']],
  },
  {
    pell: [['Mrs Pell: Four. I shall hardly need to stand up.', 'Mrs Pell: You mustn\u2019t take it personally, dear. Well. No. I suppose you must.']],
    billie: [['Billie: You\u2019ve got Moss. I\u2019ve got Takeda.', 'You: Somebody put me in here. Same as all of them. You\u2019ve seen the list. Who was it?', 'Billie: Win this one, and I\u2019ll tell you.', 'You: Billie.', 'Billie: I mean it. You\u2019ll play worse if you know. I\u2019ve been watching people find out all night.'], ['Billie: Hit it hard at him and don\u2019t listen to anything he says about the boys.', 'Billie: \u2026God. Listen to me.']],
    moss: [['Moss: Get away from me.', 'Moss: Ollie\u2019s got a spelling test Monday. I do them with him. In the car.', 'Moss: Lee\u2019ll have to do it. My brother. He\u2019ll look after them. He\u2019s good like that.', 'Moss: Get AWAY from me.']],
    takeda: [['Takeda: Billie\u2019s nice, isn\u2019t she. I wish she wasn\u2019t.', 'Takeda: I\u2019ve written to everybody. It\u2019s under my pillow. If it\u2019s you, will you post them? Not the one to my husband. Burn that one.'], ['Takeda: Under the pillow.']],
  },
  {
    pell: [['Mrs Pell: Two.', 'Mrs Pell: The tide\u2019s out, if that\u2019s any use to anyone. It only does it for the final. The front door\u2019s not locked, dear. It hasn\u2019t been since five.', 'Mrs Pell: I\u2019m supposed to say that. They like to see who goes. If one walks, the other one doesn\u2019t.']],
    billie: [['Billie: Hi.', 'You: I won. You said you\u2019d tell me.', 'Billie: Yeah. I did say that.', 'Billie: We were mixed doubles. You and me. Second year seniors, Tuesdays and Thursdays. You don\u2019t remember, it\u2019s fine, I had braces and I never talked.', 'Billie: There was a boy used to wait for you after. Big coat. Used to eat your crisps.', 'You: Danny.', 'Billie: I do four hundred envelopes a year. I did yours on a Wednesday. And I thought, no. Not that one. I know that one.', 'Billie: Here. It\u2019s been in my shoe. I\u2019m sorry.'], ['Billie: You could walk. I checked, the road\u2019s dry. You should. That was the whole idea.', 'You: What happens to you?', 'Billie: \u2026Have you had the tea?'], ['Billie: I\u2019m not going to try and beat you. I\u2019m just saying. In case it helps.']],
  },
];
export const LEFT = { // what is on a bed when nobody is coming back to it
  pruitt: 'Reading glasses, a cardigan, and a tin. Cheese and pickle. She packed him some for the drive.', oyelaran: 'A birthday card he had already signed. \u201CSee? I can be silly.\u201D', lindgren: 'Shoes, side by side. Shoe trees in them.', kitts: 'A yellow cap. A phone with nineteen per cent and no signal. An unsent message: \u201Ceveryone here is SO old\u201D.', fenwick: 'A photograph of a cat.', duarte: 'A harmonica. You leave it alone.', rourke: 'A solicitor\u2019s letter he had started. \u201CTo whoever signed my name\u201D.', pelletier: 'A paperback, face down, to keep the page.',
  varga: 'A child\u2019s drawing. Somebody has cut the crusts off a sandwich and left it next to it.', abendroth: 'A telephone number, written on the sheet in biro. It isn\u2019t hers.', osei: 'She has made the bed. She has done the corners.', szabo: 'Running shoes. She went in her socks, for the grip.', moss: 'A list of spellings. Because. Beautiful. Believe.', takeda: 'Eleven letters under the pillow, with stamps on. You put them inside your shirt.',
};
export const WINDOW = ['Rain. The road you came in on is under the sea.', 'Rain. You can see the lights on the mainland. They look very ordinary.', 'Painted shut. Nora has been at this one with a teaspoon.', 'It has stopped raining. The sea has gone out. There is the road.'];
export const TEA = ['Tea. It is good tea.', 'There are sixteen cups. Somebody has turned eight of them upside down.', 'You hold it until it goes cold. It\u2019s something to hold.', 'Two cups.'];
