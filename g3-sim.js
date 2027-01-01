// ====== فيزياء مشتركة لـ«مطبّات» و«تخفّى»: لاعب أسطواني وصناديق وأقراص وكرات تتحرك مع الساعة. لا يلمس الصفحة ======
const PX = (() => {
  const {sin, cos, abs, min, max, hypot, atan2, sign} = Math, cl = (v, a, b) => v < a ? a : v > b ? b : v, DT = 1 / 60, G = 25;
  // الجسم: {k: b صندوق | c قرص | s كرة, h: [نصف الأبعاد] أو r, p: [x,y,z], yaw, f: t => [x,y,z,yaw], hit, tr, cv, w: عرض أقصى للبحث}
  const pose = (s, t) => s.f ? s.f(t) : s.P || (s.P = [s.p[0], s.p[1], s.p[2], s.yaw || 0]), mk = (x, y, z) => ({x, y, z, vx: 0, vy: 0, vz: 0, on: -1, st: 0, a: 0, cy: 0, jb: 0, inv: 0, r: .42, hh: 1.5});
  const near = (s, p, q) => { const R = (s.R || (s.R = s.k === "b" ? hypot(s.h[0], s.h[2]) : s.r)) + 1.2, dx = p.x - q[0], dz = p.z - q[2]; return dx * dx + dz * dz < R * R; };
  function step(p, I, S, t, o = {}) {   // I: {x, z, j}. يرجع الأحداث
    const ev = [], sp = o.sp || 6.3, n = S.length; if (p.inv > 0) p.inv -= DT; if (p.st > 0) p.st -= DT;
    if (p.on >= 0) { const s = S[p.on]; if (s && s.f && !(o.off && o.off(s, p.on))) { const a = s.f(t - DT), b = s.f(t), w = b[3] - a[3], dx = p.x - a[0], dz = p.z - a[2], c = cos(w), q = sin(w); p.x = b[0] + dx * c + dz * q; p.z = b[2] - dx * q + dz * c; p.y += b[1] - a[1]; p.a += w; } if (s && s.cv) { p.x += s.cv[0] * DT; p.z += s.cv[1] * DT; } }
    const g = p.on >= 0, free = p.st <= 0, ac = (free ? g ? 46 : 21 : g ? 9 : 1.5) * DT, tx = free ? I.x * sp : 0, tz = free ? I.z * sp : 0; let ex = tx - p.vx, ez = tz - p.vz; const el = hypot(ex, ez); if (el > ac) { ex *= ac / el; ez *= ac / el; } p.vx += ex; p.vz += ez; if (free && hypot(I.x, I.z) > .15) p.a = atan2(I.x, I.z);
    if (I.j) { if (!p.jh) p.jb = .13; p.jh = 1; } else p.jh = 0; p.cy = g ? .1 : p.cy - DT; if (p.jb > 0) { p.jb -= DT; if (p.cy > 0 && free) { p.vy = o.jv || 9.4; p.jb = p.cy = 0; p.on = -1; ev.push(["jump"]); } }
    p.vy = max(-24, p.vy - G * DT); p.x += p.vx * DT; p.y += p.vy * DT; p.z += p.vz * DT; const was = p.on; p.on = -1;
    for (let i = 0; i < n; i++) {
      const s = S[i]; if (o.off && o.off(s, i)) continue; const q = pose(s, t); if (!near(s, p, q)) continue;
      let nx, nz, d, top, bot; const c = cos(q[3]), sn = sin(q[3]), dx = p.x - q[0], dz = p.z - q[2];
      if (s.k === "s") { const cy = p.y + cl(q[1] - p.y, .3, p.hh - .3), dy = cy - q[1], l = hypot(dx, dy, dz), R = s.r + p.r; if (l >= R) continue; const hl = hypot(dx, dz) || 1; nx = dx / hl; nz = dz / hl; d = R - l; top = 1e9; bot = -1e9; }
      else { top = q[1] + (s.k === "b" ? s.h[1] : s.hy); bot = q[1] - (s.k === "b" ? s.h[1] : s.hy); if (p.y >= top + .001 || p.y + p.hh <= bot) continue;
        if (s.k === "c") { const l = hypot(dx, dz); if (l >= s.r + p.r * .6) continue; nx = l ? dx / l : 1; nz = l ? dz / l : 0; d = s.r + p.r * .6 - l; }
        else { const lx = dx * c - dz * sn, lz = dx * sn + dz * c, px = cl(lx, -s.h[0], s.h[0]), pz = cl(lz, -s.h[2], s.h[2]), ox = lx - px, oz = lz - pz, l = hypot(ox, oz); if (l >= p.r) continue; let ax, az; if (l > 1e-5) { ax = ox / l; az = oz / l; d = p.r - l; } else { const X = s.h[0] - abs(lx), Z = s.h[2] - abs(lz); if (X < Z) { ax = sign(lx) || 1; az = 0; d = X + p.r; } else { ax = 0; az = sign(lz) || 1; d = Z + p.r; } } nx = ax * c + az * sn; nz = -ax * sn + az * c; } }
      if (s.k !== "s" && p.vy <= .01 + (s.f ? 3 : 0) && p.y >= top - (s.hit ? .16 : .5)) { if (s.tr) { p.y = top; p.vy = s.tr; p.jb = 0; ev.push(["tr", i]); continue; } if (p.vy <= .01 || p.y > top - .12) { if (was < 0 && p.vy < -7) ev.push(["land"]); p.y = top; p.vy = 0; p.on = i; if (s.hit === undefined || p.y >= top - .01) { ev.push(["on", i]); continue; } } }
      if (s.k !== "s" && p.vy > 0 && p.y + p.hh < bot + .35 && p.y < bot - .6) { p.y = bot - p.hh; p.vy = 0; continue; }
      if (s.br !== undefined) ev.push(["br", i]); p.x += nx * d; p.z += nz * d; let sx = 0, sz = 0; if (s.f) { const a = s.f(t - DT), w = (q[3] - a[3]) / DT; sx = (q[0] - a[0]) / DT + w * dz; sz = (q[2] - a[2]) / DT - w * dx; }
      if (s.hit && p.inv <= 0) { const k = max(0, sx * nx + sz * nz); p.vx = nx * (s.hit * .75 + k * .5) + sx * .25; p.vz = nz * (s.hit * .75 + k * .5) + sz * .25; p.vy = s.up || 5.4; p.st = .62; p.inv = .75; p.on = -1; ev.push(["hit", i, s.hit]); }
      else { const vn = (p.vx - sx) * nx + (p.vz - sz) * nz; if (vn < 0) { p.vx -= vn * nx; p.vz -= vn * nz; } }
    }
    return ev;
  }
  // شعاع: أقرب ضربة على الأجسام الثابتة
  function ray(S, o, d, far, t = 0, off) { let best = far, hit = -1; for (let i = 0; i < S.length; i++) { const s = S[i]; if (off && off(s, i)) continue; const q = pose(s, t); let h = null; if (s.k === "b") { const c = cos(q[3]), n = sin(q[3]), X = o[0] - q[0], Z = o[2] - q[2], O = [X * c - Z * n, o[1] - q[1], X * n + Z * c], D = [d[0] * c - d[2] * n, d[1], d[0] * n + d[2] * c]; let a = 0, b = best; for (let k = 0; k < 3; k++) { if (abs(D[k]) < 1e-7) { if (abs(O[k]) > s.h[k]) { a = 1; b = 0; } continue; } let u = (-s.h[k] - O[k]) / D[k], v = (s.h[k] - O[k]) / D[k]; if (u > v) [u, v] = [v, u]; a = max(a, u); b = min(b, v); } if (a < b) h = a; } else if (s.k === "c") h = cyl(o, d, q[0], q[1] - s.hy, q[2], s.r, s.hy * 2); if (h != null && h < best) { best = h; hit = i; } } return [best, hit]; }
  function cyl(o, d, x, y, z, r, h) { const X = o[0] - x, Z = o[2] - z, a = d[0] * d[0] + d[2] * d[2], b = X * d[0] + Z * d[2], c = X * X + Z * Z - r * r; if (a > 1e-8) { const D = b * b - a * c; if (D >= 0) { const t = (-b - Math.sqrt(D)) / a; if (t > 0) { const Y = o[1] + d[1] * t; if (Y >= y && Y <= y + h) return t; } } } if (abs(d[1]) > 1e-6) { const t = ((d[1] < 0 ? y + h : y) - o[1]) / d[1]; if (t > 0 && hypot(X + d[0] * t, Z + d[2] * t) < r) return t; } return null; }
  const RN = s => { let a = s >>> 0 || 1; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  return {DT, mk, step, pose, ray, cyl, RN, cl};
})();
if (typeof module !== "undefined") module.exports = PX;
