// The Lamb, New Year's Eve. Eight customers, the landlady, and the landlady's daughter. Everybody here is a grown-up.
export const CAST = {
  You: { look: { skin: 0xc99a7a, shirt: 0x4a5a72, shorts: 0x2c3548, trousers: 0x2c3548, long: 1, hair: 0x2e231c, seed: 121 } },
  Colin: { full: 'Colin Tuck', job: 'school bus driver', voice: 120, flight: 0xe0563a, look: { skin: 0xd6ab8f, shirt: 0x9a3038, stripe: 0xe0d6c0, shorts: 0x34363c, trousers: 0x34363c, hair: 0xb8b0a4, hairStyle: 'bald', beard: 1, wide: 1.16, age: 1, shoes: 0x2a2420, seed: 122 } },
  Maureen: { full: 'Maureen Tull', job: 'landlady', voice: 190, look: { skin: 0xd0a890, shirt: 0x2f6058, shorts: 0x202226, trousers: 0x202226, long: 1, hair: 0x4a201a, hairStyle: 'long', age: 1, shoes: 0x1c1c1c, seed: 123 } },
  Katie: { full: 'Katie Tull', job: 'barmaid', voice: 235, flight: 0xf0f0e8, look: { skin: 0xdcb49c, shirt: 0x3a4f86, shorts: 0x2a2c34, trousers: 0x2a2c34, long: 1, hair: 0x7c3420, hairStyle: 'long', scarf: 0xc01c24, shoes: 0x3a2a22, seed: 131 } },
  Anita: { full: 'Anita Rao', job: 'doctor', voice: 215, look: { skin: 0x8a5c42, shirt: 0x5a4a78, shorts: 0x2a2a34, trousers: 0x2a2a34, long: 1, hair: 0x17120f, hairStyle: 'long', seed: 124 } },
  Rob: { full: 'Rob Hollins', job: 'sheep farmer', voice: 112, flight: 0x4aa05a, look: { skin: 0xd2a084, shirt: 0x5c6a44, shorts: 0x4a4034, trousers: 0x4a4034, long: 1, hair: 0xa4502a, beard: 1, wide: 1.18, shoes: 0x2c241c, seed: 125 } },
  Jean: { full: 'Jean Whitlock', job: 'retired teacher', voice: 205, flight: 0xd890b0, look: { skin: 0xdbb9a2, shirt: 0xb08a9a, shorts: 0x4a4450, trousers: 0x4a4450, long: 1, hair: 0xc9c2b8, hairStyle: 'bun', age: 1, shoes: 0x3a3030, seed: 126 } },
  Marcus: { full: 'Marcus Bell', job: 'mechanic', voice: 140, flight: 0x5a90e0, look: { skin: 0x5d3d2b, shirt: 0xc8a050, shorts: 0x2b2d30, trousers: 0x2b2d30, long: 1, hair: 0x14100e, shoes: 0x2a2420, seed: 127 } },
  Gemma: { full: 'Gemma Shaw', job: 'police officer', voice: 210, look: { skin: 0xd8b6a2, shirt: 0xe4e0d4, shorts: 0x3a4660, trousers: 0x3a4660, long: 1, hair: 0x7a4a2c, hairStyle: 'tail', shoes: 0x22242a, seed: 128 } },
  Len: { full: 'Len Cooper', job: 'postman', voice: 118, look: { skin: 0xc48e6c, shirt: 0x3a4a5a, shorts: 0x2c2c2e, trousers: 0x2c2c2e, long: 1, hair: 0x3a2a20, hairStyle: 'cap', cap: 0x59503e, age: 1, shoes: 0x2a2420, seed: 129 } },
  Billie: { full: 'Billie Marsh', job: 'visitor from One Serve, One Life', voice: 235, flight: 0x5fa098, look: { skin: 0x9a6a4c, shirt: 0x5fa098, shorts: 0xe2ded2, skirt: 1, hair: 0x1d1512, hairStyle: 'curly', headband: 0xd8f03a, seed: 33 } }, // only in the friendly matches
};
// Where everybody sits when they are not playing: [side, place along the bench]
export const SEATS = { Anita: [-1, 0], Rob: [-1, 1], Jean: [-1, 2], Marcus: [1, 0], Gemma: [1, 1], Len: [1, 2] };
export const EVERYBODY = Object.keys(SEATS);
export const VOICE = { Colin: 0.9, Maureen: 1.4, You: 1.2, Katie: 1.75, Anita: 1.55, Rob: 0.82, Jean: 1.5, Marcus: 1.05, Gemma: 1.6, Len: 0.92, Billie: 1.7 };
// How shaky each of them is. Lower is better.
export const SKILL = { Colin: 0.6, Rob: 0.5, Marcus: 0.4, Jean: 0.06, Billie: 0.28 };
// Who is still alive, and still sitting down, at each point in the night
export const LEFT = { one: ['Anita', 'Rob', 'Jean', 'Marcus', 'Gemma', 'Len'], two: ['Rob', 'Jean', 'Marcus'], final: [] };
