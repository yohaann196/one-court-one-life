// A room to walk around in, with things to look at and people to talk to. Each game says what there is, and what happens.
import { Walker } from './walk.js';
import { V3, speak, talk } from './stage.js';
import { input } from './input.js';
import { game } from './game.js';
import { ui } from './ui.js';

const box = (P, s = 0.24) => { const p = P.root.position; return { x0: p.x - s, z0: p.z - s, x1: p.x + s, z1: p.z + s }; };
// v: the view. o: where you start, what is solid, id (so that two rooms can both have a window: a name with a colon in it is used as it is), and count (what it says in the corner). T: what there is. Each one is { label, do, ... }:
//   at: [x, y, z], or P: somebody in v.cast          r: how close you have to be
//   again: what happens the second time (lines, or a function), or false if there is nothing more to see
//   when: a function that says whether it is there yet          keep: it never counts as seen          quiet: it doesn't count, and gets no yellow light (true, or a function)
//   look: { at, from, fov } where your eyes go. Lines can stand in for do.
// do resolves with something true to stop walking, and that is what you get back
export async function tour(v, o, T) {
  const did = game.save ? game.save.did ||= [] : [], id = o.id || '', W = v.feet = new Walker(o), base = o.solids || [], keys = Object.keys(T), full = k => k.includes(':') ? k : id + k, seen = k => did.includes(full(k)), hush = t => typeof t.quiet === 'function' ? t.quiet() : t.quiet, run = async (x, t) => { if (typeof x === 'function') return x(t); if (Array.isArray(x)) await (x.some(l => /^[A-Z][A-Za-z ]{1,14}: /.test(l)) ? speak(v, x) : talk(x)); };
  const here = P => P && !P.fall && !P.gone && P.root.visible, make = k => { const t = T[k], P = t.P && (typeof t.P === 'string' ? v.cast[t.P] : t.P); if (t.when && !t.when() || t.P && !here(P) || seen(k) && t.again === false) return null; const h = P && P.head.getWorldPosition(V3()), [x, y, z] = P ? [h.x, h.y - 0.12, h.z] : t.at; return { ...t, key: k, P, x, y, z, my: P ? h.y + 0.3 : t.my, label: typeof t.label === 'function' ? t.label() : t.label, fresh: !seen(k) && !hush(t) }; };
  const lay = () => { W.people = Object.values(v.cast || {}).filter(here); W.things = keys.map(make).filter(Boolean); W.solids = [...base, ...W.people.filter(P => !P.seated && !P.busy).map(P => box(P))]; W.mark(v.scene, v.env); const all = keys.filter(k => !hush(T[k]) && (seen(k) || W.things.some(t => t.key === k))); ui.foot(v.hide ? null : typeof o.count === 'function' ? o.count() : all.length && o.count !== false ? `${all.filter(seen).length} of ${all.length} found` : null); };
  W.lay = lay; input.setMode('walk'); lay(); try {
    for (;;) {
      const t = await W.pick(), again = seen(t.key), L = t.look || {}; ui.foot(null); ui.sub(null); W.face(L.at ? V3(...L.at) : t.P ? () => t.P.head.getWorldPosition(V3()).add(V3(0, -0.06, 0)) : V3(t.x, t.y, t.z), { from: L.from && V3(...L.from), fov: L.fov ?? (t.P ? 44 : 48), k: L.k ?? 5 });
      const out = await run(again && t.again ? t.again : t.do, t); if (v.dead || game.view !== v) return out; if (!t.keep && !again) { did.push(full(t.key)); if (game.save) game.store(); } if (out) return out; v.feet = W; W.aim = null; input.setMode('walk'); lay();
    }
  } finally { ui.prompt(null); ui.foot(null); W.got = null; for (const m of W.marks) m.removeFromParent(); }
}
// Stop walking, and give the camera back
export function sit(v, mode = 'match') { v.feet = null; v.snap = true; for (const P of Object.values(v.cast || {})) P.gaze = null; input.setMode(mode); }
export { Walker };
