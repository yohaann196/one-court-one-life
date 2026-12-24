// Eight people, in four pairs. Everybody here is a grown-up. They were all given the same white jackets, but most of them kept their own shoes.
const kit = { shirt: 0xd9d6cc, shorts: 0x4a4e54, trousers: 0x4a4e54, long: 1, glove: 0xc8c4b8 };
export const CAST = {
  You: { n: 1, side: 'blue', look: { ...kit, skin: 0xc99a7a, hair: 0x2e231c, shoes: 0xc99a7a, seed: 201 } },
  Sam: { n: 8, side: 'red', full: 'Sam', job: 'fencing teacher', voice: 175, look: { ...kit, skin: 0xb07c58, hair: 0x241812, hairStyle: 'curly', shoes: 0xd02a26, seed: 202 } },
  Grace: { n: 2, side: 'blue', full: 'Grace Nair', job: 'maths teacher', voice: 205, look: { ...kit, skin: 0xa8744e, hair: 0x1c1310, hairStyle: 'bun', shoes: 0x2c2c34, seed: 203 } },
  Dev: { n: 5, side: 'red', full: 'Dev Nair', job: 'bus driver', voice: 128, look: { ...kit, skin: 0x966440, hair: 0x18120f, beard: 1, age: 1, wide: 1.08, shoes: 0x5a4632, seed: 204 } },
  Omar: { n: 3, side: 'blue', full: 'Omar Haddad', job: 'locksmith', voice: 112, look: { ...kit, skin: 0xc08a62, hair: 0x9a948a, age: 1, beard: 1, wide: 1.16, shoes: 0x3a3028, seed: 205 } },
  Layla: { n: 6, side: 'red', full: 'Layla Haddad', job: 'nurse', voice: 225, look: { ...kit, skin: 0xc4906a, hair: 0x201612, hairStyle: 'tail', shoes: 0xe8d820, seed: 206 } },
  Finn: { n: 4, side: 'blue', full: 'Finn Doherty', job: 'student', voice: 150, look: { ...kit, skin: 0xe0b89e, hair: 0xb4622e, shoes: 0xe0ddd0, seed: 207 } },
  Luke: { n: 7, side: 'red', full: 'Luke Doherty', job: 'builder', voice: 132, look: { ...kit, skin: 0xdcb298, hair: 0x9a5026, wide: 1.08, shoes: 0x3c3a36, seed: 208 } },
  Guard: { voice: 100, look: { skin: 0xc89a80, shirt: 0xe8d428, shorts: 0xb82420, trousers: 0xb82420, long: 1, hair: 0x2a2420, hairStyle: 'cap', cap: 0xb82420, wide: 1.15, shoes: 0x1a1a1a, glove: 0x1c1c1c, seed: 209 } },
};
// What Sam wears to the club
export const HOME = { shirt: 0x35506e, shorts: 0x2a2c34, trousers: 0x2a2c34, glove: 0 };
export const VOICE = { Sam: 1.3, Grace: 1.5, Dev: 0.95, Omar: 0.82, Layla: 1.65, Finn: 1.15, Luke: 1, Guard: 0.78, Announcer: 1.45, Telephone: 0.74, You: 1.2 };
// Who they were fighting for, which is also who they were fighting
export const PAIRS = { Sam: 'You', Dev: 'Grace', Layla: 'Omar', Luke: 'Finn', You: 'Sam', Grace: 'Dev', Omar: 'Layla', Finn: 'Luke' };
// Every fight, in order: who won, and who died
export const FIGHTS = [['You', 'Dev'], ['Sam', 'Finn'], ['Luke', 'Grace'], ['Omar', 'Luke'], ['Layla', 'Omar'], ['You', 'Layla']];
export const dead = n => FIGHTS.slice(0, n).map(f => f[1]);
