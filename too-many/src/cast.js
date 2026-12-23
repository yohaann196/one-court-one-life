// Five Subscribers, six players, and three people who work here. Everybody is a grown-up.
const kit = { shirt: 0xe4e2d8, long: 0, shoes: 0x2a2a30 };
export const CAST = {
  Constance: { id: 'ashby', voice: 215, look: { skin: 0xe2bca6, hair: 0xd8d6d2, hairStyle: 'bun', age: 1, shirt: 0x6c4f78, shorts: 0x3c2e46, trousers: 0x3c2e46, skirt: 1, shoes: 0x241c2a, long: 1, wide: 0.94, eyes: '#4a6a80', seed: 301 } },
  Hugo: { id: 'hugo', voice: 145, look: { skin: 0xdcae92, hair: 0xc89648, hairStyle: 'curly', shirt: 0x8a2438, shorts: 0x2a2024, trousers: 0x2a2024, shoes: 0x141216, long: 1, tie: 0x1a1a1e, eyes: '#4a5a3a', seed: 302 } },
  Ines: { id: 'marlow', voice: 190, look: { skin: 0xb47e5c, hair: 0x1e1614, hairStyle: 'long', shirt: 0x2f5a5c, shorts: 0x1e3032, trousers: 0x1e3032, shoes: 0x141a1c, long: 1, wide: 0.93, seed: 303 } },
  Victor: { id: 'hale', voice: 98, look: { skin: 0xd8ae98, hair: 0x8e8c88, age: 1, shirt: 0x22242c, shorts: 0x1a1c22, trousers: 0x1a1c22, shoes: 0x101012, long: 1, tie: 0x7a1c20, wide: 1.14, eyes: '#5a6a78', seed: 304 } },
  Margot: { id: 'quill', voice: 235, look: { skin: 0xe6bea4, hair: 0xb06038, hairStyle: 'long', shirt: 0x2c6248, shorts: 0x1e4030, trousers: 0x2a2024, skirt: 1, shoes: 0x6a1420, long: 1, wide: 0.95, lips: 'rgba(168,36,48,.95)', seed: 305 } },
  Pauline: { n: 1, job: 'dinner lady', voice: 195, look: { ...kit, shorts: 0x34507a, skin: 0xe0b49a, hair: 0x9a8468, hairStyle: 'bun', age: 1, wide: 1.12, seed: 311 } },
  Callum: { n: 2, job: 'mechanic', voice: 142, look: { ...kit, shorts: 0x34507a, skin: 0xe2b8a0, hair: 0x6a4426, seed: 312 } },
  Ruth: { n: 3, job: 'librarian', voice: 212, look: { ...kit, shorts: 0x34507a, skin: 0x7a5038, hair: 0x18100c, hairStyle: 'curly', wide: 0.96, seed: 313 } },
  Gordon: { n: 4, job: 'PE teacher', voice: 108, look: { ...kit, shorts: 0x34507a, skin: 0xd6a68c, hair: 0xa8a49c, age: 1, beard: 1, wide: 1.1, seed: 314 } },
  Sofia: { n: 5, job: 'florist', voice: 220, look: { ...kit, shorts: 0x34507a, skin: 0xcf9a78, hair: 0x2a1a14, hairStyle: 'tail', wide: 0.95, seed: 315 } },
  Amir: { n: 6, job: 'bus driver', voice: 126, look: { ...kit, shorts: 0x34507a, skin: 0xa87450, hair: 0x18120e, beard: 1, wide: 1.06, seed: 316 } },
  Joel: { voice: 158, look: { skin: 0x8e6044, hair: 0x16100c, shirt: 0x1c1c22, shorts: 0x16161a, trousers: 0x16161a, long: 1, tie: 0xe8e4d8, shoes: 0x101012, seed: 321 } },
  Nina: { voice: 210, look: { skin: 0xe0b8a0, hair: 0x3a2418, hairStyle: 'bun', shirt: 0x1c1c22, shorts: 0x16161a, trousers: 0x16161a, long: 1, tie: 0xe8e4d8, shoes: 0x101012, seed: 322 } },
  Pete: { voice: 120, look: { skin: 0xd8a88c, hair: 0x7a6a50, shirt: 0x1c1c22, shorts: 0x16161a, trousers: 0x16161a, long: 1, tie: 0xe8e4d8, shoes: 0x101012, seed: 323 } },
  Guard: { voice: 96, look: { skin: 0xc89a80, shirt: 0xe8d428, shorts: 0xb82420, trousers: 0xb82420, long: 1, hair: 0x2a2420, hairStyle: 'cap', cap: 0xb82420, wide: 1.15, shoes: 0x1a1a1a, glove: 0x1c1c1c, seed: 324 } },
  Crewe: { voice: 104, look: { skin: 0xdab09a, hair: 0xe2e0dc, age: 1, shirt: 0x4a3a2a, shorts: 0x2a2420, trousers: 0x2a2420, shoes: 0x181412, long: 1, tie: 0x8a6a20, scarf: 0x7a2028, wide: 1.04, seed: 325 } },
};
export const VOICE = { Constance: 1.45, Hugo: 1.15, Ines: 1.5, Victor: 0.72, Margot: 1.68, Pauline: 1.4, Callum: 1.08, Ruth: 1.55, Gordon: 0.82, Sofia: 1.65, Amir: 0.95, Joel: 1.12, Guard: 0.76, Crewe: 0.8, Announcer: 1.45, Newsreader: 1.3, You: 1.2 };
export const NAME = { ashby: 'Constance', hugo: 'Hugo', marlow: 'Ines', hale: 'Victor', quill: 'Margot' };
export const WORD = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven'];
export const num = p => `Number ${WORD[CAST[p].n]}`;
