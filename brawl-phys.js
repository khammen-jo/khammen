// ====== محرك «هوشة»: أجسام رخوة لها عضلات. لا حركات مسجّلة: كل ضربة وإمساك ورمية تُحسب لحظتها ======
const Phys = (() => {
  const H = 0, C = 1, D = 2, HL = 3, HR = 4, FL = 5, FR = 6;   // الحوض، الصدر، الرأس، اليدان، القدمان
  const RAD = [.36, .39, .43, .17, .17, .19, .19], IM = [1 / 3, 1 / 3, 1 / 2.2, 1 / .55, 1 / .55, 1 / .9, 1 / .9], Y0 = [.62, 1.06, 1.6, .85, .85, .19, .19], X0 = [0, 0, 0, .55, -.55, .19, -.19];
  const { sqrt, abs, min, max, sin, cos, PI, random, floor, atan2, hypot } = Math, cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const rot = (q, x, y, z, o) => { const a = q[0], b = q[1], c = q[2], w = q[3], tx = 2 * (b * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - b * x); o[0] = x + w * tx + b * tz - c * ty; o[1] = y + w * ty + c * tx - a * tz; o[2] = z + w * tz + a * ty - b * tx; return o; };
  const inv = (q, x, y, z, o) => { const a = -q[0], b = -q[1], c = -q[2], w = q[3], tx = 2 * (b * z - c * y), ty = 2 * (c * x - a * z), tz = 2 * (a * y - b * x); o[0] = x + w * tx + b * tz - c * ty; o[1] = y + w * ty + c * tx - a * tz; o[2] = z + w * tz + a * ty - b * tx; return o; };
  const quat = (yaw = 0, pitch = 0, roll = 0) => { const a = cos(pitch / 2), b = sin(pitch / 2), c = cos(yaw / 2), d = sin(yaw / 2), e = cos(roll / 2), f = sin(roll / 2); return [b * c * e + a * d * f, a * d * e - b * c * f, a * c * f - b * d * e, a * c * e + b * d * f]; };
  const T1 = [0, 0, 0], T2 = [0, 0, 0], T3 = [0, 0, 0];
  const part = (x, y, z, r, im, own, k) => ({x, y, z, px: x, py: y, pz: z, vx: 0, vy: 0, vz: 0, r, im, own, k, g: 0, jx: 0, jy: 0, jz: 0});

  // ====== الأجسام الثابتة والمتحركة ======
  const box = (x, y, z, hx, hy, hz, o = {}) => solid("b", x, y, z, [hx, hy, hz], o), cyl = (x, y, z, r, h, o = {}) => solid("c", x, y, z, [r, h, r], o);
  function solid(t, x, y, z, h, o) { const s = {t, x, y, z, h, q: o.q || quat(o.yaw || 0, o.pitch || 0, o.roll || 0), mu: .75, bo: 0, on: true, vx: 0, vy: 0, vz: 0, wy: 0, wx: 0, wz: 0, sx: 0, sz: 0, x0: x, y0: y, z0: z, ...o}; s.R = t === "b" ? hypot(...h) : hypot(h[0], h[1]); s.moves = !!o.mv; return s; }
  function drive(s, t, dt) { if (!s.mv) return; const ox = s.x, oy = s.y, oz = s.z, m = s.mv(t, s); if (m.x != null) s.x = m.x; if (m.y != null) s.y = m.y; if (m.z != null) s.z = m.z; if (m.q) s.q = m.q; if (m.on != null) s.on = m.on; s.wy = m.wy || 0; s.wz = m.wz || 0; if (dt > 0 && dt < .1) { const j = hypot(s.x - ox, s.y - oy, s.z - oz); if (j < 2) { s.vx = (s.x - ox) / dt; s.vy = (s.y - oy) / dt; s.vz = (s.z - oz) / dt; } else s.vx = s.vy = s.vz = 0; } }
  const velAt = (s, x, y, z, o) => { const dx = x - s.x, dy = y - s.y, dz = z - s.z; o[0] = s.vx + s.sx + s.wy * dz - s.wz * dy; o[1] = s.vy + s.wz * dx; o[2] = s.vz + s.sz - s.wy * dx; return o; };
  // أقرب نقطة على السطح: يرجع عمق التداخل والاتجاه
  const N = [0, 0, 0];
  function touch(s, x, y, z, r) {
    const dx = x - s.x, dy = y - s.y, dz = z - s.z; if (dx * dx + dy * dy + dz * dz > (s.R + r) * (s.R + r)) return 0; inv(s.q, dx, dy, dz, T1); const lx = T1[0], ly = T1[1], lz = T1[2], h = s.h; let nx, ny, nz, d;
    if (s.t === "b") {
      const cx = cl(lx, -h[0], h[0]), cy = cl(ly, -h[1], h[1]), cz = cl(lz, -h[2], h[2]); nx = lx - cx; ny = ly - cy; nz = lz - cz; const l = nx * nx + ny * ny + nz * nz; if (l > r * r) return 0;
      if (l > 1e-9) { const q = sqrt(l); nx /= q; ny /= q; nz /= q; d = r - q; } else { const a = h[0] - abs(lx), b = h[1] - abs(ly), c = h[2] - abs(lz); if (b <= a && b <= c) { nx = nz = 0; ny = ly < 0 ? -1 : 1; d = b + r; } else if (a <= c) { ny = nz = 0; nx = lx < 0 ? -1 : 1; d = a + r; } else { nx = ny = 0; nz = lz < 0 ? -1 : 1; d = c + r; } }
    } else {
      const q = hypot(lx, lz) || 1e-6, cr = min(q, h[0]), cy = cl(ly, -h[1], h[1]); nx = lx - lx / q * cr; nz = lz - lz / q * cr; ny = ly - cy; const l = nx * nx + ny * ny + nz * nz; if (l > r * r) return 0;
      if (l > 1e-9) { const w = sqrt(l); nx /= w; ny /= w; nz /= w; d = r - w; } else { const a = h[0] - q, b = h[1] - abs(ly); if (b <= a) { nx = nz = 0; ny = ly < 0 ? -1 : 1; d = b + r; } else { nx = lx / q; nz = lz / q; ny = 0; d = a + r; } }
    } rot(s.q, nx, ny, nz, N); return d;
  }
  // شعاع إلى الأسفل
  function rayDown(s, x, y, z) {
    const dx = x - s.x, dz = z - s.z; if (dx * dx + dz * dz > s.R * s.R) return -1e9; inv(s.q, dx, y - s.y, dz, T1); inv(s.q, 0, -1, 0, T2); const h = s.h; let a = -1e9, b = 1e9;
    if (s.t === "b") { for (let i = 0; i < 3; i++) { const o = T1[i], d = T2[i]; if (abs(d) < 1e-6) { if (abs(o) > h[i]) return -1e9; } else { let t0 = (-h[i] - o) / d, t1 = (h[i] - o) / d; if (t0 > t1) { const q = t0; t0 = t1; t1 = q; } if (t0 > a) a = t0; if (t1 < b) b = t1; } } if (a > b || b < 0) return -1e9; return y - max(a, 0); }
    if (T1[0] * T1[0] + T1[2] * T1[2] > h[0] * h[0]) return -1e9; const top = s.y + h[1]; return y >= s.y - h[1] ? min(top, y) : -1e9;
  }

  // ====== العالم ======
  function World(map, seed) {
    const W = {t: 0, map, S: [], P: [], I: [], ev: [], gone: new Set(), g: [0, -19, 0], n: 0, kill: map.kill || -9, zones: map.zones || []}; W.S = map.solids(); W.S.forEach((s, i) => { s.i = i; drive(s, 0, 0); }); return W;
  }
  const KIND = {bat: {len: .95, r: [.11, .17], m: [.4, .7], pow: 9.5, dz: 40, sp: 1}, hammer: {len: .95, r: [.1, .3], m: [.4, 1.5], pow: 14, dz: 62, sp: .68}, pan: {len: .7, r: [.1, .27], m: [.4, .8], pow: 9, dz: 46, sp: 1.05}, fish: {len: .95, r: [.14, .2], m: [.4, .6], pow: 11, dz: 26, sp: 1.15}, lolly: {len: .85, r: [.09, .27], m: [.35, .7], pow: 8.5, dz: 36, sp: 1.1}, bomb: {r: [.27], m: [.9]}, nana: {r: [.2], m: [.35]}, ball: {r: [.42], m: [5]}, box: {r: [.45], m: [2.2]}}, KN = Object.keys(KIND);
  function item(W, k, x, y, z, v) { const d = KIND[k], it = {id: W.n++, k, p: d.r.map((r, i) => part(x + i * (d.len || 0), y, z, r, 1 / d.m[i], -1, i)), len: d.len || 0, by: -1, hot: 0, life: k === "ball" ? 5 : 40, fuse: 0, t: 0, last: -1}; if (v) it.p.forEach(p => { p.vx = v[0]; p.vy = v[1]; p.vz = v[2]; }); W.I.push(it); return it; }
  // بنية كل حيوان: السرعة، الوزن، القفز، القوة
  function fighter(W, i, st, x, z, y = .1) {
    const c = {i, st, p: RAD.map((r, k) => part(x + X0[k], y + Y0[k], z, r, IM[k] / st.w, i, k)), f: [0, 0, 1], u: [0, 1, 0], mus: 1, dz: 0, ko: 0, wake: 0, dead: false, gr: null, gy: -1e9, air: 0, ph: 0, atk: "", at: 0, side: 1, cd: 0, hit: new Set(), grip: [null, null], want: false, held: -1, esc: 0, carry: -1, cT: 0, tool: null, in: {x: 0, z: 0, p: 0, k: 0, j: 0, g: 0}, lp: 0, lk: 0, lj: 0, mv: 0, dive: 0, cling: 0, by: -1, byT: 0, kos: 0, slip: 0, tm: 0, hurt: 0, jb: 0};
    const a = atan2(-x, -z); c.f = [sin(a), 0, cos(a)]; c.yaw = a; W.P[i] = c; return c;
  }
  const alive = W => W.P.filter(c => c && !c.dead), foe = (W, a, b) => a !== b && !(W.teams && a.tm === b.tm);
  const ev = (W, ...a) => { if (W.ev.length < 60) W.ev.push(a); };
  function kick(c, x, y, z, m = 1) { c.p.forEach(p => { p.jx += x * m; p.jy += y * m; p.jz += z * m; }); }
  function hurt(W, c, dz, by, x, y, z, pow) {
    if (c.dead) return; if (by >= 0 && by !== c.i) { c.by = by; c.byT = W.t; } c.why = by >= 0 ? "strike" : "map"; c.hurt = .35; if (c.ko > 0) { ev(W, "h", x, y, z, min(1, pow / 14), c.i, by); return; } c.dz += dz * c.st.soft * .8; c.mus = max(.1, c.mus - dz / 48); ev(W, "h", x, y, z, min(1, pow / 14), c.i, by); if (c.dz >= 100) out(W, c, 2.6 + random() * 1.4 + min(1.5, (c.kos++) * .25));
  }
  function out(W, c, t) { if (c.dead || c.ko > 0) { c.ko = max(c.ko, t * .6); return; } c.ko = t; c.dz = 0; c.mus = 0; c.atk = ""; drop(W, c); letGo(W, c); ev(W, "k", c.p[D].x, c.p[D].y + .4, c.p[D].z, c.i); }
  function drop(W, c) { if (!c.tool) return; c.tool.by = -1; c.tool.hot = 0; c.tool = null; }
  function letGo(W, c) { c.grip[0] = c.grip[1] = null; if (c.carry >= 0) { const v = W.P[c.carry]; if (v && v.held === c.i) { v.held = -1; v.esc = 0; } c.carry = -1; } c.cT = 0; c.cling = 0; }
  function boom(W, x, y, z, by, R = 3.6, pow = 15) {
    ev(W, "b", x, y, z, R); W.P.forEach(c => { if (!c || c.dead) return; const q = c.p[C], dx = q.x - x, dy = q.y - y + .7, dz = q.z - z, d = hypot(dx, dy, dz); if (d > R) return; const k = 1 - d / R * .7, l = d || 1; letGo(W, c); if (c.held >= 0) letGo(W, W.P[c.held]); c.p.forEach(p => { const m = pow * k * (.85 + random() * .3); p.jx += dx / l * m; p.jy += dy / l * m * .8 + 3.5 * k; p.jz += dz / l * m; }); hurt(W, c, 125 * k, by, q.x, q.y, q.z, 14); });
    W.I.forEach(i => i.p.forEach(p => { const dx = p.x - x, dz = p.z - z, d = hypot(dx, p.y - y, dz); if (d < R && d > .01) { p.jx += dx / d * 9; p.jy += 6; p.jz += dz / d * 9; } }));
  }

  // عودة من السماء بمظلة، ومحمي ثانيتين
  function revive(W, c, x, z, y = 6.5) { const a = atan2(-x, -z); c.p.forEach((p, k) => { p.x = p.px = x + X0[k]; p.y = p.py = y + Y0[k]; p.z = p.pz = z; p.vx = p.vy = p.vz = p.jx = p.jy = p.jz = 0; }); Object.assign(c, {dead: false, ko: 0, dz: 0, mus: 1, wake: 0, dive: 0, atk: "", carry: -1, held: -1, cling: 0, tool: null, by: -1, slip: 0, yaw: a, chute: 1, safe: W.t + 4, kos: 0}); c.grip = [null, null]; c.f = [sin(a), 0, cos(a)]; ev(W, "v", x, y, z, c.i); }
  // ====== العضلات: تحوّل الأوامر إلى قوى ======
  const push = (p, ax, ay, az, dt) => { p.vx += ax * dt; p.vy += ay * dt; p.vz += az * dt; };
  const reach = (p, q, tx, ty, tz, k, d, dt, m = 0) => { const ax = (tx - p.x) * k - (p.vx - q.vx) * d, ay = (ty - p.y) * k - (p.vy - q.vy) * d, az = (tz - p.z) * k - (p.vz - q.vz) * d; push(p, ax, ay, az, dt); if (m) push(q, -ax * m, -ay * m, -az * m, dt); };
  function brain(W, c, dt) {
    const P = c.p, h = P[H], b = P[C], hd = P[D], inp = c.in, st = c.st; let l = hypot(b.x - h.x, b.y - h.y, b.z - h.z) || 1; const u = c.u; u[0] = (b.x - h.x) / l; u[1] = (b.y - h.y) / l; u[2] = (b.z - h.z) / l;
    const f = c.f; let k = f[0] * u[0] + f[1] * u[1] + f[2] * u[2]; f[0] -= u[0] * k; f[1] -= u[1] * k; f[2] -= u[2] * k; l = hypot(...f); if (l < .05) { f[0] = sin(c.yaw); f[1] = 0; f[2] = cos(c.yaw); } else { f[0] /= l; f[1] /= l; f[2] /= l; }
    // الأرض تحت الحوض
    let gy = -1e9, gs = null; for (const s of W.S) { if (!s.on || s.ghost) continue; const y = rayDown(s, h.x, h.y + .1, h.z); if (y > gy) { gy = y; gs = s; } } c.gy = gy; const hgt = h.y - gy, stand = .62, near = hgt < stand + .3;
    if (c.ko > 0) { c.ko -= dt; c.mus = 0; if (c.ko <= 0) { c.ko = 0; c.wake = .7; ev(W, "w", h.x, h.y, h.z, c.i); } } else { const cap = c.held >= 0 ? .4 : 1; c.mus = min(cap, c.mus + dt * (c.wake > 0 ? 1.5 : c.dive > 0 ? .4 : 1.35)); if (c.wake > 0) c.wake -= dt; } c.dz = max(0, c.dz - dt * 5.5); if (c.hurt > 0) c.hurt -= dt; if (c.dive > 0) c.dive -= dt; if (c.cd > 0) c.cd -= dt; if (c.slip > 0) c.slip -= dt; if (c.jb > 0) c.jb -= dt;
    if (c.chute) { if (c.gr || hgt < stand + .4) { c.chute = 0; c.safe = W.t + 1.6; } else c.p.forEach(p => { if (p.vy < -3) p.vy += (-3 - p.vy) * min(1, dt * 14); }); }
    const m = c.mus, act = c.ko <= 0 && c.held < 0; c.gr = near && m > .15 ? gs : null; c.air = c.gr ? 0 : c.air + dt; const gv = T3; gv[0] = gv[1] = gv[2] = 0; if (c.gr) velAt(c.gr, h.x, gy, h.z, gv);
    let mx = act ? inp.x : 0, mz = act ? inp.z : 0; const ml = min(1, hypot(mx, mz)); c.mv = ml; const slow = c.carry >= 0 ? .62 : c.want ? .8 : c.atk ? .75 : 1, sp = 5.1 * st.sp * slow, tr = c.gr ? c.gr.mu < .2 ? .16 : 1 : .28;
    if (ml > .1) { const y = atan2(mx, mz); let d = y - c.yaw; while (d > PI) d -= 2 * PI; while (d < -PI) d += 2 * PI; c.yaw += cl(d, -11 * dt, 11 * dt); }
    if (m > .2) { const tx = sin(c.yaw), tz = cos(c.yaw), r = min(1, dt * 16 * m); f[0] += (tx - f[0]) * r; f[1] += -f[1] * r; f[2] += (tz - f[2]) * r; }
    if (m > .15 && c.ko <= 0) {
      const ax = cl((mx * sp + gv[0] - h.vx) * 11, -46, 46) * tr * m, az = cl((mz * sp + gv[2] - h.vz) * 11, -46, 46) * tr * m; if (c.gr || ml > .1) for (let i = 0; i < 5; i++) push(P[i], ax, 0, az, dt);
      if (c.gr && c.dive <= 0) { const ay = cl((gy + stand + abs(sin(c.ph)) * .05 * ml - h.y) * 230 - (h.vy - gv[1]) * 21, -30, 95) * m + 19 * m * 1.6; push(h, 0, ay, 0, dt); }
      // العمود الفقري: كلما خارت العضلات تمايل الجسم
      const lean = c.dive > 0 ? 1.1 : .13 * ml + (c.carry >= 0 ? -.12 : 0), ks = 260 * m * m, ds = 17 * m, ux = f[0] * lean + (c.gr ? cl(ax * .004, -.18, .18) : 0) + sin(W.t * 3 + c.i) * .035 * (1.4 - m), uz = f[2] * lean + (c.gr ? cl(az * .004, -.18, .18) : 0) + cos(W.t * 2.6 + c.i) * .035 * (1.4 - m), ul = sqrt(ux * ux + uz * uz + 1);
      if (c.gr || c.dive > 0 || c.air < .5 || c.cling) { reach(b, h, h.x + ux / ul * .45, h.y + .45 / ul, h.z + uz / ul * .45, ks, ds, dt, .35); reach(hd, b, b.x + ux / ul * .5, b.y + .54 / ul, b.z + uz / ul * .5, ks * .9, ds, dt, .3); } else { reach(b, h, h.x + u[0] * .2 + f[0] * .1, h.y + .43, h.z + u[2] * .2 + f[2] * .1, ks * .35, ds * .6, dt, .4); }
    }
    const rx = u[1] * f[2] - u[2] * f[1], ry = u[2] * f[0] - u[0] * f[2], rz = u[0] * f[1] - u[1] * f[0]; c.r = c.r || [1, 0, 0]; c.r[0] = rx; c.r[1] = ry; c.r[2] = rz;   // يسار الجسم
    // القدمان
    c.ph += dt * (3 + hypot(h.vx - gv[0], h.vz - gv[2]) * 2.5) * (ml > .1 ? 1 : .0); const kicking = c.atk === "k" || c.atk === "d";
    for (let s = 0; s < 2; s++) {
      const q = P[FL + s], sg = s ? -1 : 1; if (m < .15) continue; const ph = c.ph + (s ? PI : 0), str = ml > .1 ? .3 * ml : 0; let tx = h.x + rx * .2 * sg + f[0] * sin(ph) * str, tz = h.z + rz * .2 * sg + f[2] * sin(ph) * str, ty = c.gr ? gy + .19 + max(0, cos(ph)) * .2 * (ml > .1 ? 1 : 0) : h.y - .42, kf = 420, df = 26;
      if (!c.gr) { tx += f[0] * (s ? -.12 : .16); tz += f[2] * (s ? -.12 : .16); }
      if (kicking && (c.atk === "d" || s === (c.side > 0 ? 0 : 1)) && c.at < .3) { const e = c.at < .07 ? -.25 : .82; tx = h.x + f[0] * e + rx * .1 * sg; tz = h.z + f[2] * e + rz * .1 * sg; ty = h.y + (c.at < .07 ? -.2 : .12); kf = 1500; df = 34; } reach(q, h, tx, ty, tz, kf * m, df, dt, .06);
    }
    // اليدان
    for (let s = 0; s < 2; s++) {
      const q = P[HL + s], sg = s ? -1 : 1; if (m < .12) continue; const sw = sin(c.ph + (s ? 0 : PI)) * .3 * ml; let fx = .1 + sw, up = -.24, sd = .5 * sg, kh = 200, dh = 17, w = .05; const armed = c.tool && s === 1;
      if (!c.gr && !c.cling) { up = .28 + sin(W.t * 17 + s * 2) * .14; sd = .62 * sg; }
      if (c.dive > 0) { fx = .7; up = .3; sd = .2 * sg; }
      if (armed) { fx = .3; up = .02; } if (c.want && !c.tool) { fx = .72; up = .02; sd = .24 * sg; kh = 480; dh = 25; }
      if (c.grip[0] || c.grip[1]) { if (c.carry >= 0 && c.cT > .22) { fx = .34; up = .86; sd = .3 * sg; kh = 560; dh = 26; w = .12; } else if (c.cling) { fx = .4; up = .7; } }
      if (c.atk === "p" && s === (c.side > 0 ? 0 : 1)) { if (c.at < .07) { fx = -.45; up = .05; sd = .52 * sg; kh = 900; } else if (c.at < .22) { fx = 1.12; up = .16; sd = .04 * sg; kh = 2100; dh = 34; w = .1; } }
      if (c.atk === "w" && armed) { const t = c.at * KIND[c.tool.k].sp; if (t < .16) { fx = -.35; up = .7; sd = .5 * sg; kh = 700; } else if (t < .34) { fx = .95; up = -.02; sd = -.12 * sg; kh = 1500; dh = 30; w = .1; } }
      if (c.atk === "t" && c.at < .16) { fx = 1; up = .55; sd = .25 * sg; kh = 1500; dh = 30; }
      reach(q, b, b.x + f[0] * fx + rx * sd + u[0] * up, b.y + f[1] * fx + ry * sd + u[1] * up, b.z + f[2] * fx + rz * sd + u[2] * up, kh * m, dh * (.4 + .6 * m), dt, w);
    }
    if (c.tool) { const it = c.tool, g = P[HR], e = it.p[1]; if (e) { const t = c.atk === "w" ? c.at * KIND[it.k].sp : -1; let a = .55, b2 = .85, c2 = -.1; if (t >= 0 && t < .16) { a = -.7; b2 = .75; } else if (t >= .16 && t < .36) { a = 1; b2 = -.25; c2 = .35; } const L = it.len / hypot(a, b2, c2); reach(e, g, g.x + (f[0] * a + u[0] * b2 + rx * c2) * L, g.y + (f[1] * a + u[1] * b2 + ry * c2) * L, g.z + (f[2] * a + u[2] * b2 + rz * c2) * L, (t >= .16 ? 1700 : 420) * m, 28 * m + 2, dt, .1); it.hot = t >= .15 && t < .38 ? 1 : 0; } }
    orders(W, c, dt, act, f, u);
  }
  function orders(W, c, dt, act, f, u) {
    const P = c.p, h = P[H], b = P[C], inp = c.in; const pr = inp.p !== c.lp, kr = inp.k !== c.lk, jr = inp.j !== c.lj; c.lp = inp.p; c.lk = inp.k; c.lj = inp.j; if (c.atk) { c.at += dt; if (c.at > (c.atk === "w" ? .5 / KIND[c.tool ? c.tool.k : "bat"].sp : c.atk === "d" ? .5 : .32)) { c.atk = ""; } }
    if (c.held >= 0) { const a = W.P[c.held]; if (!a || a.dead || a.carry !== c.i) { c.held = -1; } else if (c.ko <= 0 && (pr || jr || kr)) { c.esc += 1; if (c.esc >= 5 / c.st.pw) { letGo(W, a); a.mus = .35; a.cd = .8; a.want = false; kick(a, -a.f[0] * 3, 1, -a.f[2] * 3); c.held = -1; c.esc = 0; c.mus = .8; ev(W, "e", b.x, b.y, b.z, c.i); } } return; }
    if (!act || c.mus < .3) { c.want = false; if (c.grip[0] || c.grip[1]) letGo(W, c); return; } if (jr) c.jb = .12;
    const go = (a, cd) => { c.atk = a; c.at = 0; c.cd = cd; c.hit.clear(); c.side = -c.side; };
    if (pr && c.cd <= 0) { if (c.carry >= 0) toss(W, c); else if (c.tool) { if (c.tool.len) go("w", .55 / KIND[c.tool.k].sp); else hurl(W, c); } else { go("p", .3); kick(c, f[0] * 1.5, 0, f[2] * 1.5); } }
    if (kr && c.cd <= 0 && c.carry < 0 && !c.cling) { if (c.gr) { go("k", .5); kick(c, f[0] * 1.2, .4, f[2] * 1.2); } else { go("d", .8); kick(c, f[0] * 5.2, 1.4, f[2] * 5.2); c.dive = .45; } }
    if (c.jb > 0) { if (c.cling) { letGo(W, c); c.jb = 0; const v = 7.4 * c.st.jp; P.forEach(p => { p.vy = v; p.vx = f[0] * 2.8; p.vz = f[2] * 2.8; }); c.cd = .2; c.noc = W.t + .5; ev(W, "j", h.x, h.y, h.z, c.i); } else if (c.gr && c.air === 0 && c.dive <= 0) { c.jb = 0; const v = 7.3 * c.st.jp * (c.carry >= 0 ? .75 : 1); P.forEach(p => { p.vy = max(p.vy, v); }); c.air = .11; ev(W, "j", h.x, c.gy, h.z, c.i); } else if (jr && !c.gr && c.air > .16 && c.dive <= 0 && c.carry < 0 && c.mv > .1) { c.jb = 0; c.dive = .75; kick(c, f[0] * 4.2, .5, f[2] * 4.2); P[D].jy -= 2; P[FL].jy += 2; P[FR].jy += 2; } }
    // الإمساك: ما دام الزر مضغوطاً
    const g = !!inp.g; if (g && !c.want && c.tool) { drop(W, c); c.noI = W.t + .6; } if (!g && c.want) { letGo(W, c); } c.want = g && !c.tool && c.cd <= .25; if (c.want) grab(W, c); if (!c.want && !c.cling && !c.gr && h.vy < -.5 && c.air > .1) ledge(W, c, 1); else if (c.want && !c.gr) ledge(W, c, 0);
    if (c.cling) { c.cT += dt; if (c.cT > 3.2 && !c.want || c.cT > 6 || c.gr && c.cT > .3) { letGo(W, c); c.noc = W.t + 1; } }
    if (c.carry >= 0) { const v = W.P[c.carry]; c.cT += dt; if (!v || v.dead || v.held !== c.i) letGo(W, c); else { if (v.ko <= 0) v.esc = max(0, v.esc - dt * .9);
      // نثبّت المحمول فوق الراس شوي لقدّام حتى ما يقلب لورا
      if (c.cT > .2) { const b = c.p[C], g = .62 * min(1, c.mus * 1.3); for (let k = 0; k < 2; k++) { const q = v.p[k], ax = cl((b.x + f[0] * .3 - q.x) * 95 - (q.vx - b.vx) * 14, -60, 60) * g, az = cl((b.z + f[2] * .3 - q.z) * 95 - (q.vz - b.vz) * 14, -60, 60) * g, ay = cl((b.y + 1 - q.y) * 60 - (q.vy - b.vy) * 9, -10, 34) * g; push(q, ax, ay, az, dt); const m = b.im / q.im / 2; push(b, -ax * m, 0, -az * m, dt); push(h, -ax * m, 0, -az * m, dt); } } } }
  }
  function grab(W, c) {
    if (c.carry >= 0 || c.cling) return; const b = c.p[C], f = c.f; let best = null, bd = 1.35;
    if (!(c.noI > W.t)) for (const it of W.I) { if (it.by >= 0 || it.k === "ball") continue; const p = it.p[0], q = it.p[1] || p, dx = (p.x + q.x) / 2 - b.x, dy = (p.y + q.y) / 2 - b.y + .4, dz = (p.z + q.z) / 2 - b.z, d = hypot(dx, dy * .7, dz) - .15; if (d < bd && (dx * f[0] + dz * f[2] > -.2 || d < .7)) { bd = d; best = it; } }
    for (const v of W.P) { if (!v || v.dead || v === c || v.held >= 0 || v.carry === c.i) continue; if (W.teams && v.tm === c.tm && v.ko <= 0) continue; for (let k = 0; k < 3; k++) { const p = v.p[k], dx = p.x - b.x, dy = p.y - b.y, dz = p.z - b.z, d = hypot(dx, dy * .6, dz) - p.r * .55 - (v.ko > 0 ? .25 : 0); if (d < min(bd, .85) && dx * f[0] + dz * f[2] > 0) { bd = d; best = [v, k]; } } }
    if (!best) return; if (Array.isArray(best)) { const v = best[0]; if (v.carry >= 0) letGo(W, v); drop(W, v); v.held = c.i; v.esc = 0; v.by = c.i; v.byT = W.t; c.carry = v.i; c.cT = 0; c.grip[0] = {v, k: best[1] === D ? D : C}; c.grip[1] = {v, k: H}; ev(W, "g", b.x, b.y, b.z, c.i); } else { c.tool = best; best.by = c.i; best.last = c.i; best.life = max(best.life, 25); c.want = false; c.cd = .15; if (best.k === "bomb" && !best.fuse) best.fuse = 3.4; ev(W, "i", b.x, b.y, b.z, c.i); }
  }
  function toss(W, c) { const v = W.P[c.carry], f = c.f; letGo(W, c); c.atk = "t"; c.at = 0; c.cd = .6; c.want = false; if (!v) return; const fr = v.ko > 0 ? 1 : .34 + .5 * min(1, v.dz / 80), k = 7.6 * fr * (W.pm || 1) * (.45 + .55 * warm(W)) * c.st.pw / sqrt(v.st.w), s = 2.5 * (random() - .5); v.p.forEach((p, i) => { p.vx = c.p[H].vx * .5; p.vy = 0; p.vz = c.p[H].vz * .5; p.jx += f[0] * k * (.9 + random() * .2) + (i === D ? s : 0); p.jy += 1.6 + 2.1 * fr + (i === D ? -2 : i > 4 ? 2.5 : 0); p.jz += f[2] * k * (.9 + random() * .2) - (i === D ? s : 0); }); v.mus = v.ko > 0 ? 0 : .25; v.dive = .9 * fr; v.by = c.i; v.byT = W.t; v.why = "toss" + (v.ko > 0 ? "KO" : ""); if (v.ko <= 0) v.dz += 14; ev(W, "t", v.p[C].x, v.p[C].y, v.p[C].z, c.i); }
  function hurl(W, c) { const it = c.tool, f = c.f; drop(W, c); c.atk = "t"; c.at = 0; c.cd = .4; c.noI = W.t + .5; it.last = c.i; it.t = 0; const p = it.p[0], b = c.p[C]; p.x = b.x + f[0] * .75; p.y = b.y + .55; p.z = b.z + f[2] * .75; p.vx = c.p[H].vx * .6 + f[0] * 10; p.vy = 4.6; p.vz = c.p[H].vz * .6 + f[2] * 10; if (it.k === "box") it.hot = 1; ev(W, "t", b.x, b.y, b.z, c.i); }
  // التشبث بالحافة وقت السقوط
  function ledge(W, c, auto) {
    if (c.cling || c.carry >= 0 || c.noc > W.t) return; const b = c.p[C]; for (const s of W.S) {
      if (!s.on || s.ghost || s.slick || abs(s.q[0]) + abs(s.q[2]) > .12) continue; const top = s.y + s.h[1]; if (b.y > top + .35 || b.y < top - 1.15) continue; inv(s.q, b.x - s.x, 0, b.z - s.z, T1); let ex, ez, nx, nz;
      if (s.t === "b") { const ix = abs(T1[0]) - s.h[0], iz = abs(T1[2]) - s.h[2]; if (ix > .95 || iz > .95 || max(ix, iz) < -.1) continue; if (ix > iz) { nx = T1[0] < 0 ? -1 : 1; nz = 0; ex = nx * s.h[0]; ez = cl(T1[2], -s.h[2], s.h[2]); } else { nz = T1[2] < 0 ? -1 : 1; nx = 0; ez = nz * s.h[2]; ex = cl(T1[0], -s.h[0], s.h[0]); } } else { const q = hypot(T1[0], T1[2]); if (q - s.h[0] > .95 || q < s.h[0] - .1) continue; nx = T1[0] / q; nz = T1[2] / q; ex = nx * s.h[0]; ez = nz * s.h[0]; }
      let bl = false; rot(s.q, ex - nx * .15, 0, ez - nz * .15, T2); for (const o of W.S) if (o !== s && o.on && !o.ghost && touch(o, s.x + T2[0], top + .3, s.z + T2[2], .15)) { bl = true; break; } if (bl) continue;
      for (let k = 0; k < 2; k++) { const w = (k ? -1 : 1) * .24; c.grip[k] = {s, l: [ex - nx * .06 - nz * w, s.h[1] + .04, ez - nz * .06 + nx * w]}; } rot(s.q, -nx, 0, -nz, T2); c.yaw = atan2(T2[0], T2[2]); c.f[0] = T2[0]; c.f[1] = 0; c.f[2] = T2[2]; c.cling = 1; c.cT = 0; c.dive = 0; c.p.forEach(p => { p.vx *= .3; p.vz *= .3; p.vy *= .4; }); ev(W, "c", b.x, top, b.z, c.i); return;
    }
  }

  // ====== القيود والاصطدام ======
  function link(a, b, L, k, mode) { const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, d = sqrt(dx * dx + dy * dy + dz * dz) || 1e-6; if (mode === 1 && d < L || mode === 2 && d > L) return; const w = a.im + b.im, s = (d - L) / d / w * k; a.x += dx * s * a.im; a.y += dy * s * a.im; a.z += dz * s * a.im; b.x -= dx * s * b.im; b.y -= dy * s * b.im; b.z -= dz * s * b.im; }
  function frame(c) {
    const P = c.p; link(P[H], P[C], .45, 1, 0); link(P[C], P[D], .55, 1, 0); link(P[H], P[D], .74, .7, 2); link(P[HL], P[C], .92, 1, 1); link(P[HR], P[C], .92, 1, 1); link(P[HL], P[C], .4, .5, 2); link(P[HR], P[C], .4, .5, 2); link(P[FL], P[H], c.atk === "k" || c.atk === "d" ? .92 : .56, 1, 1); link(P[FR], P[H], c.atk === "k" || c.atk === "d" ? .92 : .56, 1, 1); link(P[FL], P[H], .3, .5, 2); link(P[FR], P[H], .3, .5, 2); link(P[FL], P[FR], .26, .5, 2); link(P[FL], P[C], .6, .5, 2); link(P[FR], P[C], .6, .5, 2);
    for (let k = 0; k < 2; k++) { const g = c.grip[k]; if (!g) continue; const q = P[HL + k]; if (g.v) { link(q, g.v.p[g.k], g.v.p[g.k].r * .9 + .1, .85, 1); } else { rot(g.s.q, ...g.l, T1); const x = g.s.x + T1[0], y = g.s.y + T1[1], z = g.s.z + T1[2]; if (!g.s.on) { c.grip[k] = null; c.cling = 0; continue; } q.x += (x - q.x) * .9; q.y += (y - q.y) * .9; q.z += (z - q.z) * .9; const dx = P[C].x - x, dy = P[C].y - y, dz = P[C].z - z, d = hypot(dx, dy, dz); if (d > .75) { const s = (d - .75) / d; P[C].x -= dx * s; P[C].y -= dy * s; P[C].z -= dz * s; } } }
    if (c.tool) { const p = c.tool.p[0], q = P[HR]; p.x = q.x; p.y = q.y - (c.tool.len ? 0 : -.1); p.z = q.z; }
  }
  function walls(W, p, dt, c, it) {
    p.g = 0; for (const s of W.S) {
      if (!s.on || s.ghost) continue; const d = touch(s, p.x, p.y, p.z, p.r); if (!d || s.hit && N[1] < -.35 && !s.press) continue; const nx = N[0], ny = N[1], nz = N[2], v = velAt(s, p.x, p.y, p.z, T3), dd = min(d, .22), vn = ((p.x - p.px) - v[0] * dt) * nx + ((p.y - p.py) - v[1] * dt) * ny + ((p.z - p.pz) - v[2] * dt) * nz;
      p.x += nx * dd; p.y += ny * dd; p.z += nz * dd; if (ny > .6) p.g = 1;
      const spd = -vn / dt; if (spd > 6.5 && c && !p.th) { p.th = 6; ev(W, "f", p.x, p.y, p.z, min(1, spd / 16)); if (spd > 12.5 && p.k < 3) hurt(W, c, (spd - 9) * 5, -1, p.x, p.y, p.z, spd * .5); }
      if (s.hit && c && !c.dead && !(c.safe > W.t)) { const sp = hypot(v[0], v[1], v[2]); if ((sp > 1.6 || s.hit > 80) && !(c.hz > W.t)) { c.hz = W.t + .7; const m = max(4, sp * .72) * (s.pw || 1) * (W.pm || 1) * (.5 + .5 * warm(W)); if (c.held >= 0) letGo(W, W.P[c.held]); letGo(W, c); kick(c, nx * m + v[0] * .35, 3.2 + abs(ny) * 1.5, nz * m + v[2] * .35); hurt(W, c, s.hit, -1, p.x, p.y, p.z, m); } }
      if (s.bo && ny > .5 && spd > 1.2) { const b = s.bo * 1; if (c) { c.p.forEach(q => { q.jy += max(0, b - max(0, q.vy) * .5) * .22; }); if (!(c.bz > W.t)) { c.bz = W.t + .3; ev(W, "o", p.x, p.y, p.z, 1); c.p.forEach(q => { q.vy = 0; q.jy = b; }); c.air = .2; } } else p.jy = b * .7; }
      if (s.bp && abs(ny) < .6 && c && !(c.bz > W.t)) { c.bz = W.t + .25; kick(c, nx * s.bp, 2.4, nz * s.bp); c.mus = min(c.mus, .4); ev(W, "o", p.x, p.y, p.z, 1); }
      const mu = min(s.mu, c && c.ko <= 0 && c.mus > .5 ? .5 : .8); let tx = (p.x - p.px) - v[0] * dt, ty = (p.y - p.py) - v[1] * dt, tz = (p.z - p.pz) - v[2] * dt; const tn = tx * nx + ty * ny + tz * nz; tx -= tn * nx; ty -= tn * ny; tz -= tn * nz; const tl = hypot(tx, ty, tz); if (tl > 1e-7) { const k = min(1, mu * max(dd, .0004) * 1.3 / tl) * (it && !it.len ? .35 : 1); p.x -= tx * k; p.y -= ty * k; p.z -= tz * k; }
      if (it && it.k === "ball" || it && it.hot === 1 && it.k === "box") { if (spd > 3) { p.jx += nx * spd * .5; p.jy += ny * spd * .55; p.jz += nz * spd * .5; } }
    }
  }
  const warm = W => min(1, .35 + W.t / 22);   // البداية أهدأ حتى يلحق الكل يفهم مكانه
  function strike(W, a, v, q, p, hot, dx, dy, dz) {
    if (a.hit.has(v.i) || !foe(W, a, v) || v.safe > W.t) return; a.hit.add(v.i); const f = a.f, w = hot === "w" ? KIND[a.tool.k] : null, rel = max(0, (q.vx - p.vx) * dx + (q.vy - p.vy) * dy + (q.vz - p.vz) * dz), base = w ? w.pow : hot === "d" ? 10.5 : hot === "k" ? 8.6 : 5.6, pow = base * a.st.pw * (.72 + min(.7, rel / 26)) * (.92 + random() * .16) / sqrt(v.st.w) * (v.ko > 0 ? .5 : .3 + .42 * min(1, v.dz / 85)) * (W.pm || 1) * warm(W), head = p.k === D ? 1.45 : 1; const ux = f[0] * .75 + dx * .35, uz = f[2] * .75 + dz * .35, l = hypot(ux, uz) || 1;
    if (v.carry >= 0) letGo(W, v); v.p.forEach(o => { const k = o === p ? 1.35 : o.k < 3 ? .78 : .5; o.jx += ux / l * pow * k; o.jz += uz / l * pow * k; o.jy += pow * (hot === "k" ? .3 : .2) * k; }); a.p[C].jx -= f[0] * .8; a.p[C].jz -= f[2] * .8;
    hurt(W, v, (w ? w.dz : hot === "d" ? 40 : hot === "k" ? 27 : 19) * head * a.st.pw * (.8 + min(.5, rel / 34)), a.i, p.x + dx * -p.r, p.y, p.z - dz * p.r, pow); if (w && a.tool.k === "fish") ev(W, "q", p.x, p.y, p.z, 1);
  }
  function crowd(W) {
    const L = W.P; for (let i = 0; i < L.length; i++) { const a = L[i]; if (!a || a.dead) continue; for (let j = i + 1; j < L.length; j++) { const b = L[j]; if (!b || b.dead) continue; const ca = a.p[C], cb = b.p[C]; if (abs(ca.x - cb.x) > 2.6 || abs(ca.z - cb.z) > 2.6 || abs(ca.y - cb.y) > 3) continue; const hold = a.carry === b.i || b.carry === a.i;
      for (const q of a.p) for (const p of b.p) {
        if (hold && (q.k > 2 && q.k < 5 || p.k > 2 && p.k < 5 || q.k === D && a.carry === b.i || p.k === D && b.carry === a.i)) continue; const dx = p.x - q.x, dy = p.y - q.y, dz = p.z - q.z, R = q.r + p.r, hx = hotOf(a, q), hy = hotOf(b, p), rr = R + (hx || hy ? .1 : 0), dd = dx * dx + dy * dy + dz * dz; if (dd > rr * rr || dd < 1e-8) continue; const d = sqrt(dd);
        if (hx && p.k < 5) strike(W, a, b, q, p, hx, dx / d, dy / d, dz / d); if (hy && q.k < 5) strike(W, b, a, p, q, hy, -dx / d, -dy / d, -dz / d); if (d >= R) continue; const w = q.im + p.im, s = (R - d) / d / w * .5; q.x -= dx * s * q.im; q.y -= dy * s * q.im; q.z -= dz * s * q.im; p.x += dx * s * p.im; p.y += dy * s * p.im; p.z += dz * s * p.im;
        // جسم مرمي يصطدم بغيره: يوقعه
        if (q.k < 3 && p.k < 3) { const rv = hypot(q.vx - p.vx, q.vy - p.vy, q.vz - p.vz); if (rv > 9.5) { if ((a.dive > 0 || a.ko > 0) && a.by !== b.i && b.ko <= 0 && !(b.cz > W.t)) { b.cz = W.t + .5; hurt(W, b, rv * 3, a.by, p.x, p.y, p.z, rv); kick(b, q.vx * .35, 1.5, q.vz * .35); } if ((b.dive > 0 || b.ko > 0) && b.by !== a.i && a.ko <= 0 && !(a.cz > W.t)) { a.cz = W.t + .5; hurt(W, a, rv * 3, b.by, q.x, q.y, q.z, rv); kick(a, p.vx * .35, 1.5, p.vz * .35); } } }
      } } }
    for (const it of W.I) for (const v of L) { if (!v || v.dead || it.by === v.i) continue; const cb = v.p[C], p0 = it.p[0]; if (abs(cb.x - p0.x) > 3 || abs(cb.z - p0.z) > 3) continue; const own = it.by >= 0 ? L[it.by] : null;
      for (const q of it.p) for (const p of v.p) { const dx = p.x - q.x, dy = p.y - q.y, dz = p.z - q.z, hot = own && it.hot && q.k === 1, R = q.r + p.r + (hot ? .14 : 0), dd = dx * dx + dy * dy + dz * dz; if (dd > R * R || dd < 1e-8) continue; const d = sqrt(dd); if (hot) { strike(W, own, v, q, p, "w", dx / d, dy / d, dz / d); continue; } if (own) continue;
        if (it.k === "nana") { if (p.k > 4 && v.ko <= 0 && it.t > .5 && v.mv > .2 && !(v.slip > 0)) { v.slip = 1.4; v.mus = .02; v.dive = .7; v.p[FL].jx += v.f[0] * 9; v.p[FL].jz += v.f[2] * 9; v.p[FR].jx += v.f[0] * 9; v.p[FR].jz += v.f[2] * 9; v.p[FL].jy += 5; v.p[FR].jy += 5; v.p[D].jx -= v.f[0] * 3; v.p[D].jz -= v.f[2] * 3; v.p[H].jy += 2.5; v.dz += 18; it.life = 0; ev(W, "s", p.x, p.y, p.z, v.i); } continue; }
        const sp = hypot(q.vx - p.vx, q.vy - p.vy, q.vz - p.vz); if ((it.k === "ball" || it.hot && it.k === "box") && sp > 4.5 && it.last !== v.i && !(v.cz > W.t)) { v.cz = W.t + .6; if (v.held >= 0) letGo(W, L[v.held]); letGo(W, v); const m = it.k === "ball" ? .85 : .55; kick(v, q.vx * m, 3 + abs(q.vy) * .2, q.vz * m); hurt(W, v, it.k === "ball" ? 58 : 34, it.last, p.x, p.y, p.z, 12); if (it.k === "box") it.hot = 0; }
        const w = q.im + p.im, s = (R - d) / d / w * .6; q.x -= dx * s * q.im; q.y -= dy * s * q.im; q.z -= dz * s * q.im; p.x += dx * s * p.im; p.y += dy * s * p.im; p.z += dz * s * p.im; } }
  }
  const hotOf = (c, q) => c.atk === "p" && c.at > .07 && c.at < .2 && q.k === (c.side > 0 ? HL : HR) ? "p" : c.atk === "k" && c.at > .07 && c.at < .24 && q.k === (c.side > 0 ? FL : FR) ? "k" : c.atk === "d" && c.at > .05 && c.at < .45 && q.k > 4 ? "d" : "";

  function step(W, dt) {
    W.t += dt; const n = 2, h = dt / n; if (W.map.tick) W.map.tick(W, dt); const all = []; W.P.forEach(c => { if (c && !c.dead) all.push(...c.p); }); W.I.forEach(i => all.push(...i.p)); const gx = W.g[0], gy = W.g[1], gz = W.g[2];
    for (let k = 0; k < n; k++) {
      const tt = W.t - dt + h * (k + 1); W.S.forEach(s => drive(s, tt, h)); W.P.forEach(c => { if (c && !c.dead) brain(W, c, h); });
      for (const p of all) { p.vx += p.jx + gx * h; p.vy += p.jy + gy * h; p.vz += p.jz + gz * h; p.jx = p.jy = p.jz = 0; const v = hypot(p.vx, p.vy, p.vz); if (v > 26) { const q = 26 / v; p.vx *= q; p.vy *= q; p.vz *= q; } p.px = p.x; p.py = p.y; p.pz = p.z; p.x += p.vx * h; p.y += p.vy * h; p.z += p.vz * h; if (p.th) p.th--; }
      for (let j = 0; j < 4; j++) { W.P.forEach(c => { if (c && !c.dead) frame(c); }); W.I.forEach(i => { if (i.len) link(i.p[0], i.p[1], i.len, 1, 0); }); if (j === 1) crowd(W); if (j > 1) { W.P.forEach(c => { if (c && !c.dead) c.p.forEach(p => { if (!(c.cling && p.k > 2 && p.k < 5)) walls(W, p, h, c, null); }); }); W.I.forEach(i => i.p.forEach(p => { if (i.by < 0) walls(W, p, h, null, i); })); } }
      for (const p of all) { p.vx = (p.x - p.px) / h; p.vy = (p.y - p.py) / h; p.vz = (p.z - p.pz) / h; }
      W.zones.forEach(z => W.P.forEach(c => { if (c && !c.dead) z(W, c, h); }));
    }
    W.P.forEach(c => { if (!c || c.dead) return; if (c.p[H].y < W.kill) { c.dead = true; drop(W, c); letGo(W, c); if (c.held >= 0) letGo(W, W.P[c.held]); const by = c.by >= 0 && W.t - c.byT < 9 ? c.by : -1; if (by >= 0) W.P[by].out = (W.P[by].out || 0) + 1; ev(W, "x", c.p[H].x, W.kill, c.p[H].z, c.i, by); } });
    W.I = W.I.filter(i => { i.t += dt; i.life -= dt; if (i.fuse) { i.fuse -= dt; if (i.fuse <= 0) { const p = i.p[0]; if (i.by >= 0) W.P[i.by].tool = null; boom(W, p.x, p.y, p.z, i.last); return false; } } if (i.k === "box" && i.hot && i.t > 1.4) i.hot = 0; if (i.p[0].y < W.kill || i.life <= 0 && i.by < 0) return false; return true; });
  }
  return {revive, H, C, D, HL, HR, FL, FR, RAD, KIND, KN, World, fighter, item, step, box, cyl, quat, rot, inv, touch, rayDown, drive, alive, boom, kick, hurt, out, letGo, drop, ev, foe, cl};
})();
if (typeof module !== "undefined") module.exports = Phys;
