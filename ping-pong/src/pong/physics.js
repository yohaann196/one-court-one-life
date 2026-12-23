// A table tennis ball. No rendering. Spin bends gravity instead of using drag, so every shot has an exact answer.
export const DT = 1 / 120;
export const TB = { HL: 1.37, HW: 0.7625, Y: 0.76, NET: 0.1525, R: 0.02 };
const G = 9.81, TOP = TB.Y + TB.R, NETY = TB.Y + TB.NET;
export const weight = top => G * (1 + 0.5 * top);
export const makeBall = () => ({ x: 0, y: 1, z: 0, vx: 0, vy: 0, vz: 0, top: 0, side: 0 });

export function kick(b) { // off the table: topspin leaps forward, backspin holds up
  b.vy = Math.abs(b.vy) * 0.86 * (1 - 0.08 * b.top); b.vz *= 1 + (b.top > 0 ? 0.14 : 0.26) * b.top; b.vx += b.side * 0.3; b.top *= 0.7; b.side *= 0.6;
}
// One step. Returns 'table' | 'floor' | 'net' | 'cord' | null
export function stepBall(b, dt = DT) {
  const px = b.x, py = b.y, pz = b.z, g = weight(b.top);
  b.x += b.vx * dt + b.side * dt * dt; b.y += b.vy * dt - 0.5 * g * dt * dt; b.z += b.vz * dt; b.vx += b.side * 2 * dt; b.vy -= g * dt;
  if (pz * b.z < 0 || (b.z === 0 && pz)) { const k = pz / (pz - b.z), y = py + (b.y - py) * k, x = px + (b.x - px) * k;
    if (Math.abs(x) < TB.HW + 0.15 && y < NETY + 0.012 && y > TB.Y - 0.05) {
      if (y > NETY - 0.012) { b.vz *= 0.62; b.vy = 0.75; b.y = NETY + 0.03; return 'cord'; }
      b.z = Math.sign(pz) * 0.03; b.vz *= -0.1; b.vx *= 0.3; b.vy *= 0.4; return 'net'; } }
  if (py >= TOP && b.y < TOP && b.vy < 0) { const k = (py - TOP) / (py - b.y || 1), x = px + (b.x - px) * k, z = pz + (b.z - pz) * k;
    if (Math.abs(x) <= TB.HW + 0.01 && Math.abs(z) <= TB.HL + 0.01) { b.y = TOP; kick(b); return 'table'; } }
  if (b.y < TB.R) { b.y = TB.R; b.vy = Math.abs(b.vy) * 0.62; b.vx *= 0.75; b.vz *= 0.75; if (b.vy < 0.35) b.vy = 0; b.top = b.side = 0; return 'floor'; }
  return null;
}
// Where it is going. Samples {t,x,y,z,vy,n} where n counts table bounces.
export function predict(b0) {
  const b = { ...b0 }, out = []; let n = 0; out.first = null; out.net = false;
  for (let i = 1; i <= 260; i++) { const e = stepBall(b); if (e === 'net') { out.net = true; break; } if (e === 'floor') break; if (e === 'table') { n++; if (n === 1) out.first = { t: i * DT, x: b.x, z: b.z }; if (n > 2) break; } out.push({ t: i * DT, x: b.x, y: b.y, z: b.z, vy: b.vy, n }); }
  return out;
}
// Launch from p so that the first bounce is at t. Slows down until it clears the net by `clear`.
export function solve(p, t, { speed = 6, top = 0, side = 0, clear = 0.05 } = {}) {
  const dz = t.z - p.z, g = weight(top); let T = Math.hypot(t.x - p.x, dz) / speed, vy = 0;
  for (let i = 0; i < 80; i++) { vy = (TOP - p.y + 0.5 * g * T * T) / T; if (p.z * t.z >= 0) break; const n = T * -p.z / dz; if (p.y + vy * n - 0.5 * g * n * n >= NETY + TB.R + clear) break; T *= 1.035; }
  return { vx: (t.x - p.x - side * T * T) / T, vy, vz: dz / T, top, side, T, speed: Math.hypot(dz, t.x - p.x) / T };
}
// A serve: own side at z1, then theirs at t. Works backwards from the second bounce, and picks the launch height.
export function solveServe(x, z0, z1, t, { speed = 5, top = 0, side = 0 } = {}) {
  const s = Math.sign(z0), D = Math.abs(t.z - z1), g1 = weight(top * 0.7), g0 = weight(top), kz = 1 + (top > 0 ? 0.14 : 0.26) * top; let T = D / speed;
  for (let i = 0; i < 60; i++) { const n = T * Math.abs(z1) / D, v = 0.5 * g1 * T; if (v * n - 0.5 * g1 * n * n >= TB.NET + TB.R + 0.012) break; T *= 1.02; }
  const vi = 0.5 * g1 * T / (0.86 * (1 - 0.08 * top)), vz = D / T / kz, T1 = Math.abs(z1 - z0) / vz, vy = g0 * T1 - vi, vx = (t.x - x) / (T1 + T);
  return { y: TOP - vy * T1 + 0.5 * g0 * T1 * T1, vx, vy, vz: -s * vz, top, side: 0, speed: vz };
}
export const onTable = (x, z, s) => Math.abs(x) <= TB.HW + 0.01 && z * s > 0 && Math.abs(z) <= TB.HL + 0.01;
