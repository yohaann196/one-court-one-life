// Whatever comes out of the browser's storage may be old, half written, or somebody's experiment. Keep what makes sense, and use the usual value for the rest.
const kind = v => v === null || v === undefined ? 'none' : Array.isArray(v) ? 'list' : typeof v === 'number' && !Number.isFinite(v) ? 'none' : typeof v;
export const is = v => kind(v) === 'object', obj = v => is(v) ? v : {}, list = v => Array.isArray(v) ? v.filter(k => typeof k === 'string') : [], whole = (v, max) => kind(v) === 'number' ? Math.max(0, Math.min(max, Math.floor(v))) : 0;
export const read = key => { try { return obj(JSON.parse(localStorage.getItem(key))); } catch { return {}; } };
// The same shape as the model. Small extras are kept, because some games add their own.
export function like(model, v) { const out = { ...model }; v = obj(v); for (const k of Object.keys(v)) { const t = kind(v[k]); if (k in model ? t === kind(model[k]) : t === 'number' || t === 'boolean' || t === 'string') out[k] = v[k]; } return out; }
const LIMIT = { volume: [0, 1], music: [0, 1], gore: [0, 1], sens: [0.4, 2], hand: [0.4, 1], pace: [0.1, 1], ease: [0, 4], big: [0, 2], to: [5, 11] };
export function settings(model, v) { const out = like(model, v); for (const k in out) if (!(k in model) && !LIMIT[k]) delete out[k]; else if (LIMIT[k]) { if (typeof out[k] === 'number') out[k] = Math.max(LIMIT[k][0], Math.min(LIMIT[k][1], out[k])); else delete out[k]; } return out; }
