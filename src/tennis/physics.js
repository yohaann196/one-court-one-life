// Ball flight and court geometry. Metres, seconds. Origin at the middle of the net.
// +z is the near (player's) end, +x is the player's right, y is up.

export const COURT = {
  HL: 11.885,   // half length (baseline)
  HW: 4.115,    // half width, singles
  DW: 5.485,    // half width, doubles
  SL: 6.40,     // service line distance from net
  POST: 5.03,   // net post
};
export const BALL_R = 0.034;
export const DT = 1 / 120;

export const SURFACES = {
  grass: { e: 0.68, f: 0.24, name: 'grass' },
  hard:  { e: 0.75, f: 0.33, name: 'hard' },
  clay:  { e: 0.79, f: 0.41, name: 'clay' },
  sand:  { e: 0.70, f: 0.34, name: 'sand' },
};

const G = 9.81, DRAG = 0.0165, LIFT = 0.0105;

export const netHeight = x => 0.914 + 0.156 * Math.min(1, Math.abs(x) / COURT.POST);

export function makeBall() {
  return { x: 0, y: 1, z: 0, vx: 0, vy: 0, vz: 0, top: 0, side: 0 };
}

// Advance the ball one step. Returns null | 'bounce' | 'net' | 'cord'.
export function stepBall(b, surf, dt = DT) {
  const v = Math.hypot(b.vx, b.vy, b.vz), h = Math.hypot(b.vx, b.vz) || 1e-6;
  let ax = -DRAG * v * b.vx, ay = -G - DRAG * v * b.vy, az = -DRAG * v * b.vz;
  // Magnus: "lift" axis is perpendicular to travel in the vertical plane, "right" is level.
  const m = LIFT * v * v, fx = b.vx / h, fz = b.vz / h, s = b.vy / (v || 1), c = h / (v || 1);
  const L = -b.top * m;
  ax += L * (-fx * s) + b.side * m * -fz;
  ay += L * c;
  az += L * (-fz * s) + b.side * m * fx;
  b.vx += ax * dt; b.vy += ay * dt; b.vz += az * dt;
  const oz = b.z, oy = b.y;
  b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;

  if ((oz > 0) !== (b.z > 0) && Math.abs(b.x) < COURT.POST) {
    const k = oz / (oz - b.z), y = oy + (b.y - oy) * k, n = netHeight(b.x);
    if (y < n - 0.05) {
      b.z = Math.sign(oz || 1) * 0.08;
      b.vz *= -0.1; b.vx *= 0.25; b.vy *= 0.25; b.top = b.side = 0;
      return 'net';
    }
    if (y < n + 0.02) {
      b.vz *= 0.6; b.vx *= 0.7; b.vy = Math.max(1.1, Math.abs(b.vy) * 0.5);
      return 'cord';
    }
  }
  if (b.y < BALL_R && b.vy < 0) {
    b.y = BALL_R;
    const spin = b.top;
    b.vy = -b.vy * surf.e * (1 + 0.12 * spin);
    const keep = 1 - surf.f * (spin > 0 ? 1 - 0.55 * spin : 1 + 0.12 * spin);
    b.vx *= keep; b.vz *= keep;
    b.top *= 0.35; b.side *= 0.35;
    if (b.vy < 0.35) b.vy = 0;
    return 'bounce';
  }
  return null;
}

// Fly to first touch-down ignoring the net, noting how it cleared.
function fly(p, vx, vy, vz, top, side) {
  const b = { x: p.x, y: p.y, z: p.z, vx, vy, vz, top, side };
  let clear = Infinity;
  for (let i = 0; i < 700; i++) {
    const oz = b.z, oy = b.y, ox = b.x;
    // inline the air step by asking for a surface that is never reached
    airStep(b, DT);
    if ((oz > 0) !== (b.z > 0)) {
      const k = oz / (oz - b.z);
      clear = oy + (b.y - oy) * k - netHeight(ox + (b.x - ox) * k);
    }
    if (b.y < BALL_R) return { x: b.x, z: b.z, clear, t: i * DT };
  }
  return { x: b.x, z: b.z, clear, t: 6 };
}
function airStep(b, dt) {
  const v = Math.hypot(b.vx, b.vy, b.vz), h = Math.hypot(b.vx, b.vz) || 1e-6;
  const m = LIFT * v * v, fx = b.vx / h, fz = b.vz / h, s = b.vy / (v || 1), c = h / (v || 1), L = -b.top * m;
  b.vx += (-DRAG * v * b.vx + L * -fx * s + b.side * m * -fz) * dt;
  b.vy += (-G - DRAG * v * b.vy + L * c) * dt;
  b.vz += (-DRAG * v * b.vz + L * -fz * s + b.side * m * fx) * dt;
  b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
}

// Find the launch that lands on `t`. Give a `speed` (angle is solved) or an `angle` in degrees (speed is solved).
export function solveShot(p, t, { speed = 24, angle = null, top = 0, side = 0, clear = 0.3 }) {
  const dist = Math.hypot(t.x - p.x, t.z - p.z), az0 = Math.atan2(t.x - p.x, t.z - p.z);
  let az = az0, best = null;
  const shoot = (sp, el, a) => {
    const h = sp * Math.cos(el), vy = sp * Math.sin(el);
    return fly(p, h * Math.sin(a), vy, h * Math.cos(a), top, side);
  };
  const along = r => (r.x - p.x) * Math.sin(az0) + (r.z - p.z) * Math.cos(az0);
  for (let tries = 0; tries < 16; tries++) {
    let sp = speed, el = 0;
    for (let pass = 0; pass < 2; pass++) {
      if (angle == null) {
        let lo = -0.32, hi = 0.8;
        for (let i = 0; i < 15; i++) { el = (lo + hi) / 2; along(shoot(sp, el, az)) < dist ? lo = el : hi = el; }
      } else {
        el = angle * Math.PI / 180;
        let lo = 3, hi = 38;
        for (let i = 0; i < 15; i++) { sp = (lo + hi) / 2; along(shoot(sp, el, az)) < dist ? lo = sp : hi = sp; }
      }
      const r = shoot(sp, el, az);
      best = { sp, el, r };
      az += az0 - Math.atan2(r.x - p.x, r.z - p.z);
    }
    if (best.r.clear >= clear) break;
    if (angle == null) speed *= 0.94; else angle = Math.min(75, angle + 4);
  }
  const h = best.sp * Math.cos(best.el);
  return { vx: h * Math.sin(az), vy: best.sp * Math.sin(best.el), vz: h * Math.cos(az), top, side, speed: best.sp };
}

// Predicted path, sampled at 60 Hz: [{t,x,y,z,n}] where n = bounces so far. Stops at the third bounce or the net.
export function predict(ball, surf, tmax = 5) {
  const b = { ...ball }, out = [{ t: 0, x: b.x, y: b.y, z: b.z, n: 0 }];
  let n = 0;
  for (let i = 1; i <= tmax / DT; i++) {
    const e = stepBall(b, surf);
    if (e === 'bounce' && ++n > 2) break;
    if (e === 'net') { out.net = true; }
    if (i % 2 === 0 || e) out.push({ t: i * DT, x: b.x, y: b.y, z: b.z, n, e });
  }
  out.first = out.find(q => q.e === 'bounce') || null;
  return out;
}

export const inCourt = (x, z, side) => // side: sign of the end it must land in
  Math.abs(x) <= COURT.HW + 0.05 && z * side >= 0 && Math.abs(z) <= COURT.HL + 0.05;
export const inBox = (x, z, side, bx) =>
  z * side >= 0 && Math.abs(z) <= COURT.SL + 0.05 && x * bx >= -0.05 && Math.abs(x) <= COURT.HW + 0.05;
