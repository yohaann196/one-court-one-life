// Sixteen people. Seven of them will talk to you. Remember their shirts.
export const CAST = {
  you:       { name: 'YOU', look: { skin: 0xc99a7a, shirt: 0x7f94ba, shorts: 0x2c3548, hair: 0x2e231c, hairStyle: 'short', band: 1, seed: 21 } },
  pruitt:    { name: 'PRUITT', full: 'Gerald Pruitt', look: { skin: 0xd3a78a, shirt: 0xd8cfae, stripe: 0x7a3038, shorts: 0x39424c, hair: 0x9a948a, wide: 1.22, age: 1, band: 1, seed: 4 } },
  varga:     { name: 'VARGA', full: 'Ilona Varga', look: { skin: 0xd9c3b4, shirt: 0xe9e6e0, shorts: 0xe4e1da, skirt: 1, long: 1, hair: 0x1a1718, hairStyle: 'bun', seed: 9, frame: 0x2a2a2a } },
  moss:      { name: 'MOSS', full: 'T. Moss', look: { skin: 0xc7a48c, shirt: 0x5c7060, shorts: 0x8b8a80, hair: 0x7c6238, seed: 14, frame: 0x3c4a3a } },
  billie:    { name: 'MARSH', full: 'Billie Marsh', look: { skin: 0x9a6a4c, shirt: 0x5fa098, shorts: 0xe2ded2, skirt: 1, hair: 0x1d1512, hairStyle: 'curly', headband: 0xd8f03a, band: 1, seed: 33, frame: 0xb8862f } },
  champion:  { name: '', full: '', look: { skin: 0xa79a94, shirt: 0x7f94ba, shorts: 0x2c3548, hair: 0x2e231c, seed: 21 } },
  oyelaran:  { name: 'OYELARAN', full: 'Dayo Oyelaran', look: { skin: 0x5d3d2b, shirt: 0xb5533c, shorts: 0xe6e2d6, hair: 0x14100e, band: 1, seed: 41 } },
  lindgren:  { name: 'LINDGREN', full: 'Per Lindgren', look: { skin: 0xdcb79e, shirt: 0x8a9cc0, shorts: 0xf0ece0, hair: 0xc9b27c, band: 1, seed: 42 } },
  abendroth: { name: 'ABENDROTH', full: 'Ruth Abendroth', look: { skin: 0xd6ab8f, shirt: 0x6b4a6e, shorts: 0x3a3440, skirt: 1, hair: 0x8f8a86, hairStyle: 'bun', age: 1, band: 1, seed: 43 } },
  kitts:     { name: 'KITTS', full: 'Sonny Kitts', look: { skin: 0xc48e6c, shirt: 0xd98a3a, shorts: 0x26282e, hair: 0x8c3f22, hairStyle: 'cap', cap: 0xd8f03a, band: 1, seed: 44 } },
  fenwick:   { name: 'FENWICK', full: 'Lorna Fenwick', look: { skin: 0xdbb39a, shirt: 0xc98a9a, shorts: 0xe8e4da, skirt: 1, hair: 0xa8743c, hairStyle: 'tail', band: 1, seed: 45 } },
  duarte:    { name: 'DUARTE', full: 'Caio Duarte', look: { skin: 0xa8764f, shirt: 0x3f7a4c, shorts: 0xe8e4da, hair: 0x201814, beard: 1, band: 1, seed: 46 } },
  osei:      { name: 'OSEI', full: 'Hannah Osei', look: { skin: 0x6b4631, shirt: 0xe4d9a8, shorts: 0x57423c, skirt: 1, hair: 0x15100e, hairStyle: 'bun', band: 1, seed: 47 } },
  takeda:    { name: 'TAKEDA', full: 'Mio Takeda', look: { skin: 0xd9b28e, shirt: 0x3c4d78, shorts: 0xdad6ca, skirt: 1, hair: 0x15130f, hairStyle: 'visor', cap: 0xe8e4d8, band: 1, seed: 48 } },
  rourke:    { name: 'ROURKE', full: 'Jim Rourke', look: { skin: 0xd8a48a, shirt: 0x4a4e52, shorts: 0x2b2d30, hair: 0xa4502a, beard: 1, wide: 1.12, band: 1, seed: 49 } },
  pelletier: { name: 'PELLETIER', full: 'Anouk Pelletier', look: { skin: 0xd8b6a2, shirt: 0xa83248, shorts: 0xe8e4da, skirt: 1, hair: 0x4a3020, hairStyle: 'long', band: 1, seed: 50 } },
  szabo:     { name: 'SZABO', full: 'Nora Szabo', look: { skin: 0xd6b095, shirt: 0xb9a66a, shorts: 0x4a4a40, hair: 0x5a4434, hairStyle: 'tail', band: 1, seed: 51 } },
  pell:      { name: 'PELL', full: 'Mrs Pell', look: { skin: 0xcfae9c, shirt: 0x3f4f55, shorts: 0x2f3a40, trousers: 0x2f3a40, long: 1, hair: 0x8d8780, hairStyle: 'bun', age: 1, seed: 60, shoes: 0x1c1c1c } },
  coyle:     { name: 'COYLE', full: 'Mr Coyle', look: { skin: 0xb98f78, shirt: 0x5b5a4c, shorts: 0x45443a, trousers: 0x45443a, long: 1, hair: 0x6f6b62, hairStyle: 'cap', cap: 0x45443a, age: 1, seed: 61, shoes: 0xd8d6cc } },
};
// The draw, top to bottom.
export const DRAW = ['you', 'pruitt', 'varga', 'oyelaran', 'moss', 'lindgren', 'abendroth', 'kitts', 'billie', 'fenwick', 'osei', 'duarte', 'takeda', 'rourke', 'szabo', 'pelletier'];
export const WINNERS = [['you', 'varga', 'moss', 'abendroth', 'billie', 'osei', 'takeda', 'szabo'], ['you', 'moss', 'billie', 'takeda'], ['you', 'billie'], ['you']];
export const losers = r => { const prev = r === 0 ? DRAW : WINNERS[r - 1]; return prev.filter(p => !WINNERS[r].includes(p)); }; // who went out in round r (0-based)
export const gone = n => Array.from({ length: n }, (_, r) => losers(r)).flat();                                       // everyone lost after n rounds
export const alive = n => n === 0 ? DRAW : WINNERS[n - 1];
export const looks = ids => ids.map(id => ({ id, ...CAST[id].look }));
