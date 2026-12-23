// Everything written down at Nethersea, and what is said between matches.
// People say what they mean, in whole sentences. {ME} is your surname. Somebody put it on a form.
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

Somebody who knows you has put your name forward for this year's Nethersea Invitational.

It is a table tennis tournament for sixteen players. It lasts one night. The winner is given fifty thousand pounds.

Please arrive before the tide comes in. The road to the island is only open for two hours, and it will not open again until morning.

You do not need to bring anything. We will give you a bat, a meal and a bed.` },
  rules: { title: 'RULES OF THE HALL', head: 'please read these carefully', foot: 'framed, by the door', body:
`1. Sixteen people play. One person wins.
2. A match is the first to three games.
3. A player who walks out has lost the match.
4. The Umpire's decision is final.
5. The Stewards do whatever the Umpire tells them to do.
6. The winner is given \u00a350,000 and must name one person to play next year.
7. A winner who will not name anybody must stay here and work as a Steward, until they do.
8. Players are asked not to discuss who put them forward. It only upsets people.` },
  programme: { title: 'FOR SUBSCRIBERS', head: 'please do not let the players see this', foot: 'found under the teacups', body:
`These are some of tonight's players, with the odds on each of them surviving.

G. PRUITT. Sells conservatories. Has two granddaughters. 40 to 1.
I. VARGA. Has a six-year-old daughter. 9 to 1.
T. MOSS. Has two young sons. 4 to 1.
S. KITTS. Twenty-two. Will probably cry. 25 to 1.
N. SZABO. Runs marathons, and may try to run. 12 to 1.
{ME}. Has not spoken to a brother in three years. 33 to 1.

B. MARSH joined at the last minute. We know nothing about her, so we are not taking bets.

One of you will be betting by telephone again.

At New Year, we hope to be able to show you some darts. Next year, there will also be a night of fencing. We will send you the details.` },
  pruitt: { title: 'ENTRY FORM', head: 'one per player', foot: 'in his tin, under the sandwiches', size: 12, body: FORM(2, 'Gerald Pruitt, 54', 'Marjorie Pruitt, his wife', '\u00a320,000', 'We need the money. He has never won anything in his life, so I expect it will be quick.') },
  varga: { title: 'ENTRY FORM', head: 'one per player', foot: 'folded very small, by her bed', size: 12, body: FORM(3, 'Ilona Varga, 38', 'Ilona Varga, herself', '\u00a320,000, to be kept for Zsofia Varga, aged 6', 'I have read every page. I understand that I will probably die.') },
  moss: { title: 'ENTRY FORM', head: 'one per player', foot: 'hidden behind the draw', size: 11, body: FORM(5, 'Thomas Moss, 41', 'Lee Moss, his brother', '\u00a320,000', 'He will tell you that he has children to look after. So do I. I will drive him there myself, to make sure that he goes.') },
  payments: { title: 'WHO SENT THEM', head: 'payments, last ten years', foot: 'Mrs Pell\u2019s drawer', body:
`Each of these people was paid \u00a320,000 for sending us a player.

Husbands 21
Wives 26
Business partners 19
Sons and daughters 28
Brothers and sisters 40
Friends 13
Landlords, customers and exes 6
Sent themselves 6

That makes 159. There should be 160. The missing one is from this year: nobody sent Miss Marsh.

Players often ask if they were picked at random. Nobody has ever been picked at random. Every one of them was sent here by somebody they know.` },
  gloves: { title: '', hand: 1, size: 13, foot: 'hidden inside a white glove', body:
`To whoever wins next,

When you win, they give you the money and a form with a blank space on it. You have to write down the name of somebody to play next year. If you do that, you can go home.

I sat there for an hour and thought about everyone I have ever met. I couldn't do it to any of them.

If you leave it blank, they keep you here. They give you white gloves and a gun, and you shoot the players who lose. That is what a steward is.

There are four of us now. We all won, and none of us could write down a name.

F. Abbs, champion, six years ago` },
  marsh: { title: 'LATE ENTRY', head: 'written in by hand', foot: 'on the end of her bed', size: 11, body: FORM('9, instead of R. Tully', 'Billie Marsh, 31', 'nobody', 'nothing', 'none given', 'Miss Marsh addresses our envelopes. She came to the door an hour before the last player and asked us to cross a name off the list. We refused. She then asked if she could play instead of somebody, so that she could be inside the building. We sent Mr Tully home.') },
  yours: { title: 'ENTRY FORM', head: 'one per player', foot: 'Billie has kept it in her shoe all night', size: 12, body: FORM(1, '{ME}', 'Daniel {ME}, brother', '\u00a320,000', 'We haven\u2019t spoken for three years. I have already lost my family, so I don\u2019t suppose this will make any difference.') },
};
export const DOC_COUNT = Object.keys(DOCS).length;

// Said to you as you come in, before you can walk about. These are the ones that explain how it works.
export const BRIEF = [
  ['Mrs Pell: There you are, dear. You\u2019re the last one. The sea has covered the road, so nobody can leave until morning.', 'Mrs Pell: I\u2019ll explain how tonight works. Sixteen of you play. If you lose a match, you\u2019re out. The last one left is the champion.', 'Mrs Pell: The champion gets fifty thousand pounds, and has to do one thing for us. They write down the name of somebody they know, and we invite that person to play next year.', 'You: What if the champion doesn\u2019t want to?', 'Mrs Pell: Then they stay here and work for us as a steward. The stewards are the ones in the navy blazers. Every one of them used to be a champion.', 'You: So they just live here?', 'Mrs Pell: Until they give us a name, dear. You\u2019re in bed sixteen. Go through the door marked Hall when you\u2019re ready to play.'],
  ['Mrs Pell: Well done, dear. That\u2019s the first round finished. You\u2019ve got some of his blood on your sleeve.', 'You: You killed him. You killed all of them.', 'Mrs Pell: The stewards did that, dear. It\u2019s their job. They load the gun, and they fire it when the umpire tells them to.', 'You: And the winner has to choose who dies here next year.', 'Mrs Pell: Or else they become a steward. I did tell you that when you arrived.', 'Mrs Pell: There are eight of you left, and only one of you can go home. Do sit down. You\u2019ve got another match soon.'],
  null,
  ['Mrs Pell: Good morning, dear. There are only two of you left now: you and Miss Marsh.', 'Mrs Pell: You\u2019re supposed to play each other in the final. The loser is shot. The winner gives us a name and goes home, or stays here as a steward.', 'You: What if I just walk out?', 'Mrs Pell: Walking out counts as losing, dear, so you\u2019d be shot. That\u2019s why nobody does it.', 'Mrs Pell: But Miss Marsh came to see me this morning. She has offered to be shot in your place. If you say yes, there won\u2019t be a final. You can go home now, and you won\u2019t have to give us a name.', 'You: Has anybody ever done that before?', 'Mrs Pell: No, dear. In all these years, nobody has ever offered to die for the other player.', 'Mrs Pell: I\u2019ve unlocked the front door for you. It\u2019s your decision.'],
];
// The ward. TALK[night so far][who]: each entry is said in turn, the last one repeats.
export const TALK = [
  {
    pell: [['You: Who put my name forward?', 'Mrs Pell: I\u2019m not allowed to tell you that, dear. It was somebody who knows you.'], ['Mrs Pell: There\u2019s tea if you want it. If I were you, I\u2019d have a practice before your first match.']],
    abbs: [['You: Are you one of the stewards?', 'Abbs: Yes. My name\u2019s Abbs. I won this tournament six years ago.', 'Abbs: They asked me for the name of somebody to play the next year, and I couldn\u2019t give them one. So I work here now.', 'You: Is it a good job?', 'Abbs: No. It isn\u2019t.'], ['Abbs: You should try to get some rest.']],
    billie: [['Billie: Oh, thank God. It really is you.', 'You: Sorry, do I know you?', 'Billie: No. No, of course you don\u2019t. I thought you were somebody else. I\u2019m Billie.', 'Billie: Is there any way for you to get back to the mainland tonight?', 'You: Not until morning. The road\u2019s under water.', 'Billie: I got here an hour before you did. I should have waited on the road and stopped you.', 'You: Why would you want to stop me?', 'Billie: I\u2019ll explain later. Come and practise with me first. I need to know if you can still play.'], ['You: Do you know who put my name forward?', 'Billie: Yes, I do. I promise I\u2019ll tell you. But I don\u2019t want to tell you just before you have to play.']],
    pruitt: [['Pruitt: Ah, you must be my first opponent! I\u2019m Gerald Pruitt, of Pruitt\u2019s Conservatories.', 'Pruitt: I haven\u2019t played since I was a boy. My wife Marjorie entered me as a surprise. We\u2019ve been married for thirty years, and she can still surprise me!'], ['Pruitt: Marjorie gave me such a long hug at the door when I left. She isn\u2019t usually a hugger.']],
    kitts: [['Kitts: Are you the last one here? No offence, but I bet the last person to arrive always loses.', 'Kitts: My flatmates signed me up for this. They were being really weird about it. One of them couldn\u2019t even look at me.', 'Kitts: Some rich guy called Hugo told them about it in a pub. He bought all their drinks, and he wouldn\u2019t stop telling jokes.']],
    rourke: [['Rourke: Did you ever see your own entry form? I never saw mine.', 'Rourke: I\u2019ve been a solicitor for nineteen years. Somebody has signed a legal document with my name on it, and I\u2019d very much like to know who.', 'Rourke: Have you read the rules by the door? They sound just like a judge I used to know. His name was Victor Hale, and he thought that everybody he sent to prison deserved worse.']],
    varga: [['Varga: You do not know what this place is, do you?', 'You: It\u2019s a table tennis tournament.', 'Varga: Yes. It is a table tennis tournament. A woman from a children\u2019s charity told me about it. Her name was Margot Quill.', 'Varga: She cried when I told her about my daughter, and she held on to her necklace. Then she gave me the form.', 'Varga: Please eat something, and rest while you can.']],
    moss: [['Moss: I\u2019ve got two boys, Ollie and Sam. They\u2019re eight and five. I promised I\u2019d bring them back a trophy.', 'Moss: My brother Lee drove me here. It took four hours, and he hardly said a word. He kept wiping his eyes. I think he must be proud of me.']],
    fenwick: [['Fenwick: They\u2019ve made everyone\u2019s favourite pudding. How did they know? I never told anybody here what mine was.', 'Fenwick: I suppose somebody who knows me must have told them.']],
    osei: [['Osei: My sister said that I needed a hobby, so she entered me for this. She even paid for my train ticket.', 'Osei: She has never paid for anything in her life.']],
    oyelaran: [['Oyelaran: I\u2019m determined to enjoy myself tonight! My daughter says I never do anything silly, so she entered me for this.']],
  },
  {
    pell: [['Mrs Pell: I only make the tea, dear.', 'Mrs Pell: I\u2019ve just taken a tray up to the people who come to watch. There\u2019s an old lady up there who never drinks hers. She just stirs it.']],
    abbs: [['You: You shot Gerald.', 'Abbs: Yes, I did.', 'You: How can you do that?', 'Abbs: If I refuse, another steward shoots me, and then he shoots the player anyway. I\u2019ve seen it happen. One person refusing doesn\u2019t change anything.', 'You: Who are you doing it for?', 'Abbs: The Subscribers. They pay to watch. They sit behind that window above the stage, and one of them laughs all night, until somebody gets shot.', 'Abbs: There\u2019s an old lady who knew my name, and my mum\u2019s name. She was lovely to me. I\u2019ve never been so frightened in my life.'], ['Abbs: I\u2019m sorry about Gerald. He seemed like a kind man.']],
    billie: [['Billie: I had to play Lorna. She was twenty-six. She\u2019d just been telling me about her cat.', 'Billie: Are you hurt? Is any of that blood yours?', 'You: You knew about this. You knew what this place was.', 'Billie: I knew that something was wrong. My job is to address their envelopes. After a while, I noticed that nobody I wrote to ever got a second letter.', 'Billie: Then I wrote your name on one. By the time I\u2019d worked out what this place was, it was already in the post.', 'You: Why would you come here for me? You don\u2019t even know me.', 'Billie: I\u2019ll tell you, but not yet. My hands won\u2019t stop shaking. Can we just hit the ball for a while?']],
    varga: [['Varga: My daughter Zsofi drew this picture. That is me, and that is our dog. We do not have a dog. She would like one.', 'Varga: You are my next opponent. I saw it on the board.', 'Varga: I am not trying to trick you by showing you this. I only want somebody else to know about her.'], ['Varga: Please leave me alone now.']],
    moss: [['Moss: I hit every ball as hard as I could, and I didn\u2019t look at him once.', 'Moss: That\u2019s how you get through this. You don\u2019t look at them. If I have to play you, I won\u2019t look at you either.']],
    osei: [['Osei: They knew my favourite pudding. They knew my shoe size. They knew that nobody would miss me until Tuesday.', 'Osei: You can\u2019t look that up. My sister must have told them. She sold me to these people.']],
    szabo: [['Szabo: The windows are painted shut, and I can\u2019t open the lock on the front door. It\u2019s a big one. It says \u201cHaddad Locksmiths\u201d on it.', 'Szabo: But there\u2019s another door at the back of the hall, behind the umpire. I saw it.', 'Szabo: I run marathons. I think I can reach it before they have time to aim.']],
    takeda: [['Takeda: When I left home, my husband kissed me on the forehead, the way you\u2019d kiss a child goodnight.', 'Takeda: He\u2019s never done that before. I think he knew that I wouldn\u2019t be coming back.']],
    abendroth: [['Abendroth: I was a nurse for thirty years. I went to help the Kitts boy after they shot him, but there was nothing I could do.', 'Abendroth: I found his mother\u2019s phone number by his bed. I keep repeating it to myself, so that I won\u2019t forget it.', 'Abendroth: They keep calling him \u201cNumber Eight\u201d. I used to work for a surgeon who did that. Dr Marlow. She\u2019d click her pen, and say that Bed Four was going to die, and write it down.']],
  },
  {
    pell: [['Mrs Pell: There are only four cups to wash now.', 'Mrs Pell: Try not to take it personally, dear. Most of the people who send us players just need the money.', 'Mrs Pell: I\u2019ve just taken the umpire his post. It\u2019s a photo of his son and his daughter. He gets a new one every month.', 'You: That\u2019s nice.', 'Mrs Pell: It isn\u2019t meant to be nice, dear.']],
    abbs: [['You: Who did you have to play, when you won?', 'Abbs: A woman called Ellen Price. She was a postwoman. We played each other in the final.', 'Abbs: She put her bat down on the table, and she asked me to put mine down too. She said that if neither of us played, then neither of us could lose.', 'You: What did you do?', 'Abbs: I was scared that she\u2019d pick hers up again. So I served, and I won, and they shot her.', 'Abbs: I\u2019ve worked every tournament since then. I\u2019ve never seen two people put their bats down together.'], ['Abbs: I think about Ellen every day. I wish I\u2019d put my bat down.']],
    billie: [['Billie: You\u2019ve got to play Moss, and I\u2019ve got to play Takeda.', 'You: You\u2019ve seen the entry forms. Who put my name forward?', 'Billie: If you win this match, I\u2019ll tell you.', 'You: Billie, please. Just tell me.', 'Billie: I\u2019ve watched people find out tonight, and it breaks their hearts. They can\u2019t play properly afterwards. I need you to win.'], ['Billie: Moss is going to talk about his boys. Try not to listen to him.', 'Billie: I can\u2019t believe I just said that. I don\u2019t like what this place is doing to me.']],
    moss: [['Moss: Stay away from me.', 'Moss: Ollie\u2019s got a spelling test on Monday. I always practise with him in the car on the way to school.', 'Moss: If I die, my brother Lee will have to raise my boys. He drove me here. He cried the whole way, and I still don\u2019t know why.', 'Moss: I said stay AWAY from me!']],
    takeda: [['Takeda: Billie\u2019s lovely, isn\u2019t she? I wish she wasn\u2019t. It would make this easier.', 'Takeda: I\u2019ve written a letter to everyone I love. They\u2019re under my pillow. If you get out of here, will you post them for me?', 'Takeda: There\u2019s one for my husband as well. Please don\u2019t post that one. Just burn it.'], ['Takeda: The letters are under my pillow. Please don\u2019t forget.']],
  },
  {
    pell: [['Mrs Pell: If you want to accept Miss Marsh\u2019s offer, use the front door. If you want to play the final, go through to the hall. It\u2019s up to you, dear.']],
    abbs: [['Abbs: I\u2019ll be the steward for your final. I wanted you to hear that from me.', 'Abbs: Ellen put her bat down on that same table. I\u2019ve been thinking about it all night.'], ['Abbs: I\u2019m sorry. I really am.']],
    billie: [['Billie: Hi.', 'You: I won my match. You said you\u2019d tell me who put my name forward.', 'Billie: I will. But there\u2019s something else that I have to tell you first.', 'Billie: We do know each other. We were doubles partners at school, every Tuesday and Thursday. I had braces, and I was too shy to talk to you.', 'You: Bee? Is that you?', 'Billie: Nobody\u2019s called me that for years. You told me that I had a good backhand. You were the only person at that school who was ever nice to me.', 'Billie: Your little brother used to wait for you after practice. He wore a great big coat, and he ate all your crisps.', 'You: That\u2019s Danny.', 'Billie: I know. I\u2019m so sorry. This is your entry form. I\u2019ve been hiding it in my shoe all night.'], ['You: Mrs Pell says you\u2019ve offered to be shot instead of me.', 'Billie: I came here to get you out. If one of us has to die, I\u2019d rather it was me.', 'You: I can\u2019t ask you to do that.', 'Billie: You didn\u2019t ask me. I offered. The road is dry and the front door is open, so you can go home right now. I won\u2019t be angry with you.'], ['Billie: Or there might be a way for both of us to live. They only shoot the person who loses. If neither of us plays, then nobody loses.', 'Billie: When the final starts, I\u2019m going to put my bat down on the table. Will you put yours down too? It only works if we both do it.']],
  },
];
export const LEFT = { // what is on a bed when nobody is coming back to it
  pruitt: 'Reading glasses, a cardigan, and a tin of cheese and pickle sandwiches. His wife packed them for the journey.', oyelaran: 'A birthday card for his daughter. He has already signed it: \u201CSee? I can be silly!\u201D', lindgren: 'A pair of smart shoes, placed neatly side by side.', kitts: 'A yellow cap, and a phone with no signal. There\u2019s a message he never managed to send: \u201CMum, everyone here is SO old.\u201D', fenwick: 'A photograph of her cat.', duarte: 'A harmonica. You don\u2019t touch it.', rourke: 'A letter he had started to write. \u201CTo whoever signed my name.\u201D', pelletier: 'A paperback, left open so that she wouldn\u2019t lose her page.',
  varga: 'A child\u2019s drawing of a woman and a dog. Next to it, somebody has left a sandwich with the crusts cut off.', abendroth: 'A phone number, written on the sheet in pen. It\u2019s for Kitts\u2019s mother.', osei: 'She made her bed before she went to play. She even folded the corners.', szabo: 'Her running shoes. She went in her socks, so that they wouldn\u2019t hear her.', moss: 'A list of spellings for his son to learn. Because. Beautiful. Believe.', takeda: 'Twelve letters, under the pillow. You take eleven of them to post. You leave the one to her husband.',
};
// What Abbs finds in the umpire's pocket. It isn't one of the papers you can collect
export const UMPIRE = { title: 'FOR THE UMPIRE', head: 'with a photo of a man and a woman', foot: 'in his jacket pocket', size: 12, body: 'Here is this month\u2019s photo. Your son and your daughter are both well.\n\nThey will stay well for as long as you keep calling the score.\n\nPlease do not write to us again. We have already told you that you cannot stop.\n\nThe Subscribers' };
export const WINDOW = ['It\u2019s raining. The road you drove in on is under the sea.', 'It\u2019s still raining. You can see the lights of the mainland. It isn\u2019t very far away.', 'This window is painted shut. Nora has been trying to scrape it open with a teaspoon.', 'It has stopped raining. The sea has gone out, and you can see the road.'];
export const TEA = ['You pour yourself some tea. It\u2019s nice.', 'There are sixteen cups. Somebody has turned eight of them upside down.', 'You don\u2019t want any tea. You just hold the cup because it\u2019s warm.', 'There are only two cups left.'];
export const BED = [ // a photograph, in the side pocket of your bag
  ['This is your bed, number sixteen. You put your bag down on it.', 'There\u2019s an old photo in the side pocket. It\u2019s you and Danny in the garage, holding your bats, with Dad behind you. You\u2019d forgotten it was in there.'],
  ['You look at the photo of you and Danny. He\u2019s eleven, and he\u2019s wearing Dad\u2019s coat. There\u2019s a packet of crisps sticking out of the pocket.'],
  ['You look at the photo again. Dad has written on the back of it: \u201CNobody\u2019s fault. Play it again.\u201D'],
  ['You put the photo of you and Danny in your shirt pocket.'],
];
