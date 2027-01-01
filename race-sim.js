// ====== ألعاب السيارات: المسارات، القيادة، الزحمة، والبوتات. لا يلمس الصفحة، ويعمل بنفس الطريقة عند الكل ======
const RS = (() => {
  const {sin, cos, abs, min, max, hypot, atan2, sign, floor, round, PI, sqrt} = Math, cl = (v, a, b) => v < a ? a : v > b ? b : v, DT = 1 / 60, wrap = a => atan2(sin(a), cos(a));
  const RN = s => { let a = s >>> 0 || 1; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };

  // ====== المسارات: نقاط تحكم [س، ص، ارتفاع] ======
  const TR = [
    {k: "rum", n: "وادي رم", th: "desert", W: 7, P: [[0, 0, 0], [0, 70, 0], [10, 135, 2], [60, 170, 5], [118, 150, 6], [126, 96, 4], [88, 62, 2], [92, 14, 0], [150, -14, 0], [156, -72, 2], [104, -104, 4], [40, -92, 3], [4, -58, 0]], ramp: [.07, .62], pad: [[.2, 0], [.47, -3], [.86, 3]], can: [[.14, -3], [.3, 3], [.41, 0], [.56, -3], [.74, 3], [.93, -2]]},
    {k: "amman", n: "ليل عمّان", th: "city", W: 7, P: [[0, 0, 0], [0, 88, 0], [-24, 128, 0], [-76, 132, 2], [-108, 98, 4], [-98, 50, 4], [-60, 24, 2], [-70, -28, 0], [-118, -58, 0], [-112, -110, 0], [-60, -128, 1], [-12, -104, 1], [0, -52, 0]], ramp: [.05, .7], pad: [[.17, 2], [.4, -3], [.83, 0]], can: [[.12, 3], [.25, -3], [.35, 0], [.5, 3], [.64, -3], [.9, 0]]},
    {k: "aqaba", n: "شط العقبة", th: "coast", W: 7.5, P: [[0, 0, 0], [0, 100, 0], [34, 142, 0], [84, 134, 1], [104, 88, 3], [146, 62, 4], [196, 86, 4], [228, 46, 2], [204, -8, 0], [146, -20, 0], [108, -66, 0], [46, -84, 0], [6, -52, 0]], ramp: [.08, .55], pad: [[.16, 0], [.37, 3], [.69, -3]], can: [[.12, -3], [.24, 3], [.44, 0], [.62, 3], [.78, 0], [.9, -3]]},
    {k: "ajloun", n: "جبال عجلون", th: "forest", W: 7, P: [[0, 0, 0], [6, 62, 2], [-26, 108, 6], [-10, 158, 9], [44, 174, 9], [82, 136, 7], [72, 84, 4], [108, 48, 3], [160, 40, 5], [172, -12, 5], [124, -44, 2], [70, -36, 1], [30, -70, 0], [2, -48, 0]], ramp: [.33, .8], pad: [[.1, 0], [.48, -2], [.92, 2]], can: [[.05, 3], [.2, -3], [.28, 0], [.42, 3], [.6, 0], [.72, -3]]}
  ];
  const cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  function finish(Q, ds, loop, W) {  // نقاط كثيفة → عينات متساوية
    const L = [0]; for (let i = 1; i < Q.length; i++) L.push(L[i - 1] + hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1])); const len = L[L.length - 1], N = round(len / ds), d = len / N, X = [], Z = [], H = []; let j = 0; for (let i = 0; i < N; i++) { const s = i * d; while (L[j + 1] < s) j++; const u = (s - L[j]) / (L[j + 1] - L[j] || 1); X.push(Q[j][0] + (Q[j + 1][0] - Q[j][0]) * u); Z.push(Q[j][1] + (Q[j + 1][1] - Q[j][1]) * u); H.push(Q[j][2] + (Q[j + 1][2] - Q[j][2]) * u); }
    const T = {N, ds: d, len, loop, W, X, Z, H, TX: [], TZ: [], K: []}, id = i => loop ? (i + N) % N : cl(i, 0, N - 1); for (let i = 0; i < N; i++) { const a = id(i - 1), b = id(i + 1), l = hypot(X[b] - X[a], Z[b] - Z[a]); T.TX.push((X[b] - X[a]) / l); T.TZ.push((Z[b] - Z[a]) / l); } for (let i = 0; i < N; i++) { const a = id(i - 2), b = id(i + 2); T.K.push(-wrap(atan2(T.TX[b], T.TZ[b]) - atan2(T.TX[a], T.TZ[a])) / (4 * d)); } T.id = id; return T;
  }
  const TC = new Map(); function track(n) {
    if (TC.has(n)) return TC.get(n); const D = TR[n], P = D.P, m = P.length, Q = []; for (let i = 0; i < m; i++) for (let j = 0; j < 40; j++) { const t = j / 40, f = k => cr(P[(i + m - 1) % m][k], P[i][k], P[(i + 1) % m][k], P[(i + 2) % m][k], t); Q.push([f(0), f(1), max(0, f(2))]); } Q.push(Q[0]);
    const T = finish(Q, 2, true, D.W); T.D = D; T.R = D.ramp.map(r => round(r * T.N)); for (const r of T.R) for (let i = 0; i <= 5; i++) T.H[(r + i) % T.N] += i * .32; T.pad = D.pad.map(([s, d]) => [round(s * T.N), d]); T.can = D.can.map(([s, d]) => [round(s * T.N), d]); T.laps = 3; T.goal = T.len * 3; TC.set(n, T); return T;
  }
  // الطريق السريع: يتلوى بلطف ويتغير كل مرة
  function road(seed) {
    const r = RN(seed), Q = []; let x = 0, z = 0, a = 0, k = 0, tk = 0, n = 0, h = 0; for (let i = 0; i < 1060; i++) { if (i > 40 && --n <= 0) { n = 20 + r() * 40; tk = abs(a) > .7 ? -sign(a) * (.002 + r() * .003) : (r() - .5) * .011; } k += (tk - k) * .08; a += k * 4; Q.push([x, z, h = max(0, 3 + sin(i * .03) * 3 - 3 * max(0, 1 - i / 50))]); x += sin(a) * 4; z += cos(a) * 4; }
    const T = finish(Q, 4, false, 7.6); T.R = []; T.goal = 3000; T.laps = 1; T.D = {n: "الخط السريع", th: ["desert", "city", "coast", "forest"][floor(r() * 4)]}; T.can = []; T.pad = []; for (let s = 260; s < 2900; s += 190 + r() * 120) { T.can.push([round(s / T.ds), LX[floor(r() * 4)]]); if (r() < .4) T.pad.push([round((s + 90) / T.ds), LX[floor(r() * 4)]]); }
    T.cars = []; LV.forEach((v, l) => { let s = -60 + r() * 60 + (l > 1 ? 130 : 120); while (s < 3700) { const q = r(), ty = q < .62 ? 0 : q < .84 ? 1 : 2; s += [0, 1, 7][ty]; T.cars.push({l, v, s, ty, c: floor(r() * 8), hl: [2.15, 2.5, 5][ty], hw: [.95, 1.02, 1.2][ty]}); s += [0, 1, 7][ty] + 62 + r() * 120; } }); return T;
  }
  const LX = [-5.6, -1.9, 1.9, 5.6], LV = [20, 15.5, 17, 12];   // الالمسرب اليمين أبطأ
  const at = (T, s, d = 0) => { let f = s / T.ds; f = T.loop ? (f % T.N + T.N) % T.N : cl(f, 0, T.N - 1.001); const i = floor(f), u = f - i, j = T.id(i + 1), x = T.X[i] + (T.X[j] - T.X[i]) * u, z = T.Z[i] + (T.Z[j] - T.Z[i]) * u, tx = T.TX[i] + (T.TX[j] - T.TX[i]) * u, tz = T.TZ[i] + (T.TZ[j] - T.TZ[i]) * u; return {x: x - tz * d, z: z + tx * d, y: T.H[i] + (T.H[j] - T.H[i]) * (T.H[i] - T.H[j] > .9 ? (u > .15 ? 1 : 0) : u), a: atan2(tx, tz), i}; };
  function locate(T, p, full) { let b = p.i || 0, m = 1e9; const n = full ? T.N : 5; for (let q = full ? 0 : -n; q <= (full ? T.N - 1 : n); q++) { const i = full ? q : T.id((p.i || 0) + q), dx = p.x - T.X[i], dz = p.z - T.Z[i], e = dx * dx + dz * dz; if (e < m) { m = e; b = i; } } const dx = p.x - T.X[b], dz = p.z - T.Z[b], u = dx * T.TX[b] + dz * T.TZ[b]; p.i = b; p.d = -dx * T.TZ[b] + dz * T.TX[b]; const s = b * T.ds + u; if (T.loop && !full) { let e = s - p.s0; if (e > T.len / 2) e -= T.len; if (e < -T.len / 2) e += T.len; p.tot += e; } else if (!T.loop) p.tot = s; p.s0 = s; return b; }

  // ====== الساحة: صناديق وأعمدة ======
  const AR = [
    {k: "yard", n: "ساحة الحاويات", th: "city", R: 40, B: [[-16, -16, 3, 9, "#d9573b"], [16, 16, 3, 9, "#2f7fd6"], [16, -16, 9, 3, "#2fa866"], [-16, 16, 9, 3, "#e8a52c"], [0, 30, 7, 1.6, "#7b5cd6"], [0, -30, 7, 1.6, "#7b5cd6"], [30, 0, 1.6, 7, "#c94b86"], [-30, 0, 1.6, 7, "#c94b86"]], C: [[0, 0, 5]]},
    {k: "ruins", n: "أعمدة جرش", th: "desert", R: 42, B: [[0, 20, 8, 1.6, "#d8b98a"], [0, -20, 8, 1.6, "#d8b98a"], [-28, 0, 1.6, 9, "#d8b98a"], [28, 0, 1.6, 9, "#d8b98a"]], C: [[-12, 8, 1.7], [-12, -8, 1.7], [12, 8, 1.7], [12, -8, 1.7], [-22, 24, 1.9], [22, 24, 1.9], [-22, -24, 1.9], [22, -24, 1.9], [0, 0, 3.2]]},
    {k: "souq", n: "سوق الجمعة", th: "coast", R: 40, B: [[-12, 0, 2.2, 7, "#1f9e97"], [12, 0, 2.2, 7, "#e4572e"], [0, 15, 7, 2.2, "#f2b21d"], [0, -15, 7, 2.2, "#9a5cf0"], [-26, 22, 4, 2.4, "#2f8df0"], [26, -22, 4, 2.4, "#2f8df0"], [26, 22, 2.4, 4, "#2fae5b"], [-26, -22, 2.4, 4, "#2fae5b"]], C: []}
  ];
  const arena = n => { const A = AR[n], I = []; for (let i = 0; i < 12; i++) { const a = i * PI / 6 + .26, r = i % 2 ? A.R * .88 : A.R * .5; let x = cos(a) * r, z = sin(a) * r; for (let g = 0; g < 30 && solid(A, x, z, 2.4); g++) { x *= 1.04; z *= 1.04; if (hypot(x, z) > A.R - 3) { x *= .4; z = z * .4 + 2; } } I.push([x, z]); } return {...A, I, arena: 1}; };
  function solid(A, x, z, r) { for (const b of A.B) if (abs(x - b[0]) < b[2] + r && abs(z - b[1]) < b[3] + r) return true; for (const c of A.C) if (hypot(x - c[0], z - c[1]) < c[2] + r) return true; return hypot(x, z) > A.R - r; }
  // كم تمشي الطلقة قبل ما تضرب حيط
  const fly = (A, x, z, a, far) => { const X = sin(a), Z = cos(a); for (let d = 0; d < far; d += .6) if (solid(A, x + X * d, z + Z * d, .2)) return d; return far; };

  // ====== السيارة ======
  const mk = () => ({x: 0, y: 0, z: 0, a: 0, vx: 0, vz: 0, vy: 0, on: 1, st: 0, dr: 0, dc: 0, ni: .35, bo: 0, cr: 0, inv: 0, i: 0, s0: 0, d: 0, tot: 0, gp: 0, sp: 0, no: 0, cb: 0, cbt: 0, ca: {}});
  function spawn(W, i, n, rnd) { const p = mk(); if (W.arena) { const a = i / max(n, 4) * 2 * PI, r = W.R - 5; p.x = cos(a) * r; p.z = sin(a) * r; for (let g = 0; g < 20 && solid(W, p.x, p.z, 1.4); g++) { p.x *= .97; p.z *= .97; } p.a = atan2(-p.x, -p.z); return p; } const s = W.loop ? -7 - floor(i / 3) * 6.5 - i % 3 * 1.2 : 70 - floor(i / 4) * 7 - i % 4 * .8, d = W.loop ? (i % 3 - 1) * 4.2 : LX[i % 4], q = at(W, s, d); p.x = q.x; p.z = q.z; p.y = q.y; p.a = q.a; locate(W, p, true); p.s0 = p.i * W.ds; p.tot = s; if (!W.loop) locate(W, p); return p; }
  // I: {s لف، b بريك/درفت، n نيترو، g بنزين}. يرجع الأحداث
  function drive(W, p, I, o = {}) {
    const E = [], A = W.arena, VM = (A ? 23 : 33) * (o.k || 1) * (1 + .1 * (p.slip || 0)); let sf = sin(p.a), cf = cos(p.a), vf = p.vx * sf + p.vz * cf, vr = -p.vx * cf + p.vz * sf; if (p.inv > 0) p.inv -= DT; if (p.bo > 0) p.bo -= DT; if (p.cr > 0) p.cr -= DT; if (p.cbt > 0 && (p.cbt -= DT) <= 0) p.cb = 0; const on = p.on, out = !A && abs(p.d) > W.W, free = p.cr <= 0;
    let s = free ? cl(I.s, -1, 1) : 0; p.st += (s - p.st) * min(1, DT * 11);
    if (!p.dr && I.b && abs(s) > .3 && vf > (A ? 11 : 14) && on && free) { p.dr = sign(s); p.dc = 0; E.push(["drift"]); }
    if (p.dr) { p.dc += DT * (.6 + abs(p.st) * .6); if (!I.b || vf < 7 || !free) { if (free && p.dc > .55) { p.bo = max(p.bo, min(1.3, p.dc * .6)); p.ni = min(1, p.ni + min(.3, p.dc * .14)); E.push(["turbo"]); } p.dr = 0; } }
    const nit = p.no = I.n && !A && p.ni > 0 && free && vf > 3 ? 1 : 0; if (nit) p.ni = max(0, p.ni - DT * .36);
    const gas = I.g === undefined ? 1 : I.g, top = (p.bo > 0 ? VM * 1.36 : nit ? VM * 1.33 : VM) * (out ? .55 : 1);
    if (on) { if (!free) vf -= vf * DT * 1.1; else if (I.b && !p.dr) vf = vf > 0 ? max(0, vf - 36 * DT) : max(-9, vf - 15 * DT); else if (gas) { const ac = (vf < 0 ? 34 : 19) * (p.bo > 0 || nit ? 2.1 : 1); vf = vf > top ? vf + (top - vf) * DT * (out ? 2.6 : 1.3) : min(top, vf + ac * (1 - max(0, vf) / top * .82) * DT); } else vf -= vf * DT * .9; }
    const q = min(1, abs(vf) / 8) * sign(vf || 1), rt = p.dr ? p.dr * 1.12 + p.st * (A ? 1.25 : .95) : p.st * (A ? 2.5 : 1.72 - .32 * min(1, abs(vf) / 40)); let da = -rt * q * (on ? 1 : .35) * DT;
    if (!A && on && free && abs(s) < .12 && !p.dr && vf > 5) { const e = wrap(atan2(W.TX[p.i], W.TZ[p.i]) - p.a); if (abs(e) < .6) da += e * DT * 1.7; }   // مساعدة خفيفة: يعتدل مع الطريق
    p.a += da; const g = on ? p.dr ? 2.5 : 8 : .4, v0 = vr; vr *= Math.exp(-g * DT); if (on) { vf += sign(vf) * abs(v0 - vr) * .5; if (!p.dr) vf -= vf * abs(p.st) * DT * .1; } p.vx = sf * vf - cf * vr; p.vz = cf * vf + sf * vr;
    if (on) { const c = cos(da), n = sin(da), k = p.dr ? .55 : .8, X = p.vx * c + p.vz * n, Z = p.vz * c - p.vx * n; p.vx += (X - p.vx) * k; p.vz += (Z - p.vz) * k; }
    p.x += p.vx * DT; p.z += p.vz * DT; p.sp = vf;
    if (A) { p.y = 0; wallA(W, p, E); } else {
      locate(W, p); const lim = W.W + 2; if (abs(p.d) > lim) { const e = abs(p.d) - lim, k = sign(p.d), nx = -W.TZ[p.i] * k, nz = W.TX[p.i] * k, vn = p.vx * nx + p.vz * nz; p.x -= nx * e; p.z -= nz * e; p.d = k * lim; if (vn > 0) { p.vx -= nx * vn * 1.25; p.vz -= nz * vn * 1.25; const f = 1 - min(.35, vn * .03); p.vx *= f; p.vz *= f; const ta = atan2(W.TX[p.i], W.TZ[p.i]), er = wrap(ta - p.a); if (abs(er) < 1.5) p.a += er * min(1, .1 + vn * .02); if (vn > 3) { p.dr = 0; E.push(["wall", vn]); } } }
      const gy = at(W, p.s0, 0).y, sl = cl((gy - p.gp) / DT, -14, 9); if (on && p.y - gy < .13 && sl < 9) { p.vy = sl; p.y = gy; } else { p.vy -= 25 * DT; p.y += p.vy * DT; } if (p.y <= gy) { if (!on && p.air > .25) E.push(["land", p.air]); p.y = gy; p.vy = max(p.vy, sl); p.on = 1; p.air = 0; } else if (p.y > gy + .02) { if (on) E.push(["jump"]); p.on = 0; p.air = (p.air || 0) + DT; } p.gp = gy;
      const M = W.loop ? W.N : 1e9; W.pad.forEach((b, i) => { const e = abs(p.i - b[0]); if (min(e, M - e) < 3 && abs(p.d - b[1]) < 1.9 && p.bo < .9 && on) { p.bo = 1.2; E.push(["pad"]); } }); W.can.forEach((b, i) => { const e = abs(p.i - b[0]); if (min(e, M - e) < 2 && abs(p.d - b[1]) < 2 && !(p.ca[i] > p.tot)) { p.ca[i] = p.tot + 60; p.ni = min(1, p.ni + .34); E.push(["can", i]); } });
    } return E;
  }
  function wallA(A, p, E) {
    const R = 1.15, push = (nx, nz, e) => { p.x += nx * e; p.z += nz * e; const vn = -(p.vx * nx + p.vz * nz); if (vn > 0) { p.vx += nx * vn * 1.35; p.vz += nz * vn * 1.35; if (vn > 4) { p.dr = 0; E.push(["wall", vn]); } const t = atan2(p.vx, p.vz), er = wrap(t - p.a); if (abs(er) < 1.4) p.a += er * .12; } };
    for (const b of A.B) { const dx = p.x - b[0], dz = p.z - b[1], X = cl(dx, -b[2], b[2]), Z = cl(dz, -b[3], b[3]), ox = dx - X, oz = dz - Z, l = hypot(ox, oz); if (l >= R) continue; if (l > 1e-4) push(ox / l, oz / l, R - l); else { const ex = b[2] - abs(dx), ez = b[3] - abs(dz); ex < ez ? push(sign(dx) || 1, 0, ex + R) : push(0, sign(dz) || 1, ez + R); } } for (const c of A.C) { const dx = p.x - c[0], dz = p.z - c[1], l = hypot(dx, dz) || 1; if (l < c[2] + R) push(dx / l, dz / l, c[2] + R - l); } const l = hypot(p.x, p.z); if (l > A.R - R) push(-p.x / l, -p.z / l, l - A.R + R);
  }
  // ضربة خفيفة بين سيارتين. q بعيدة ويحركها هاتف صاحبها
  function bump(p, q) { const dx = p.x - q.x, dz = p.z - q.z, l = hypot(dx, dz); if (l > 2.3 || l < 1e-4 || abs(p.y - q.y) > 1.4) return 0; const nx = dx / l, nz = dz / l, e = (2.3 - l) * .28, vn = (p.vx - (q.vx || 0)) * nx + (p.vz - (q.vz || 0)) * nz; p.x += nx * e; p.z += nz * e; if (vn < 0) { p.vx -= nx * vn * .75; p.vz -= nz * vn * .75; } return max(0, -vn); }
  // الزحمة: كل سيارة تمشي على الساعة المشتركة، فالكل يشوف نفس الزحمة
  const tcS = (c, t) => c.s + c.v * max(0, t); function traffic(W, p, t, E) {
    if (!W.cars) return; for (const c of W.cars) { const s = tcS(c, t), e = p.tot - s; if (abs(e) > 14) { continue; } const ds = c.hl + 2 - abs(e), dd = c.hw + .92 - abs(p.d - LX[c.l]), dv = p.sp - c.v; if (ds > 0 && dd > 0 && p.y - at(W, s).y < 1.2) { if (p.inv > 0) continue; const k = sign(p.d - LX[c.l]) || 1; if (dd < .45 && ds > .6) { const nx = -W.TZ[p.i] * k, nz = W.TX[p.i] * k, vn = p.vx * nx + p.vz * nz; p.x += nx * dd; p.z += nz * dd; if (vn < 1) { p.vx += nx * (1 - vn); p.vz += nz * (1 - vn); } if (!(p.scr > t)) { p.scr = t + .4; p.vx *= .93; p.vz *= .93; E.push(["scrape"]); } continue; } const f = e < 0 ? .22 : 1; p.vx *= f; p.vz *= f; p.inv = 2.1; p.cr = e < 0 ? .95 : .2; p.cb = 0; p.dr = 0; p.bo = 0; E.push(["crash", s, LX[c.l]]); } else if (ds > 0 && dd > -1.15 && dv > 9 && !(p.ca["t" + c.s] > 0) && p.inv <= 0) { p.ca["t" + c.s] = 1; p.cb++; p.cbt = 3.4; p.ni = min(1, p.ni + .1 + min(.12, p.cb * .02)); E.push(["near", p.cb]); } }
  }
  // ====== البوتات ======
  function think(W, b, t, all, lead) {
    const I = b.I || (b.I = {s: 0, b: 0, n: 0, g: 1}); if (!b.r) { b.r = RN(b.seed || 7); b.sk = .9 + b.r() * .085; b.ln = (b.r() - .5) * 7; } if (W.arena) return fight(W, b, t, all, I); if (b.r() < .008) b.ln = (b.r() - .5) * 8; let la = 9 + b.sp * .42, tg = b.ln;
    if (W.cars) { la = 14 + b.sp * .5; if (!(b.lt > t)) { b.lt = t + .12; const fr = LX.map((x, l) => { let g = 90; const sh = abs(x - b.d); for (const c of W.cars) { if (abs(LX[c.l] - b.d) > sh + 2 || abs(LX[c.l] - x) > sh + 2) continue; const e = tcS(c, t) - b.tot, me = c.l === l; if (!me && abs(LX[c.l] - b.d) < 2) continue; if (me ? e > -8 && e < g : sh > 2.2 && e > -c.hl - 3.5 && e < c.hl + 4 + b.sp * .12) g = me ? e - c.hl : -30; } return min(g, 80) - sh * 2 + (b.lc === l ? 7 : 0); }); b.lc = fr.indexOf(max(...fr)); b.gap = 90; for (const c of W.cars) { const e = tcS(c, t) - b.tot - c.hl; if (e > 0 && e < b.gap && abs(LX[c.l] - b.d) < 2.1) b.gap = e; } } tg = LX[b.lc]; }
    const q = at(W, b.s0 + la, tg), e = wrap(atan2(q.x - b.x, q.z - b.z) - b.a); I.s = cl(-e * 2.5, -1, 1); let k = 0; for (let j = 4; j < 16; j += 2) k = max(k, abs(W.K[W.id(b.i + j)])); I.b = W.cars ? b.gap < (b.sp - 13) ** 2 / 62 + (b.sp - 13) * .15 + 2 && b.sp > 13 ? 1 : 0 : k * b.sp > 1.55 && b.sp > 18 && !b.dr && abs(I.s) < .3 ? 1 : 0; I.n = b.ni > .55 || I.n && b.ni > .1 ? (k < .018 && (b.gap || 90) > 45 ? 1 : 0) : 0; const df = lead == null ? 0 : lead - b.tot; b.k = b.sk * (df > 60 ? 1.05 : df < -50 ? .9 : 1) * (W.cars ? 1.01 : 1);
    if (abs(b.sp) < 2.5 && t > 2) { b.sk2 = (b.sk2 || 0) + DT; if (b.sk2 > 1) { I.b = 1; I.s = -I.s; if (b.sk2 > 1.8) b.sk2 = 0; } } else if (!I.b || b.sp > 0) b.sk2 = 0;
  }
  function fight(W, b, t, all, I) {
    if (b.rv > 0) { b.rv -= DT; I.b = 1; I.s = b.rs; return; } if (abs(b.sp) < 2 && t > 1.5) { b.sk2 = (b.sk2 || 0) + DT; if (b.sk2 > .5) { b.sk2 = 0; b.rv = .7; b.rs = b.r() < .5 ? 1 : -1; } } else b.sk2 = 0;
    if (!(b.lt > t)) { b.lt = t + .25 + b.r() * .2; let m = 1e9; b.tg = null; if (!b.it) W.I.forEach((q, i) => { if (b.off && b.off(i)) return; const d = hypot(q[0] - b.x, q[1] - b.z) + b.r() * 8; if (d < m) { m = d; b.tg = {x: q[0], z: q[1]}; } }); else for (const e of all) { if (e.id === b.id || e.dead) continue; const d = hypot(e.x - b.x, e.z - b.z) + b.r() * 6; if (d < m) { m = d; b.tg = e; } } }
    const g = b.tg || {x: 0, z: 0}; let e = wrap(atan2(g.x - b.x, g.z - b.z) - b.a); b.al = abs(e); b.ds = hypot(g.x - b.x, g.z - b.z); const F = a => fly(W, b.x, b.z, b.a + a, 13), f0 = F(0); if (f0 < 9 && f0 < b.ds) { const l = F(.7), r = F(-.7); e = l > r ? .9 : -.9; } I.s = cl(-e * 2.2, -1, 1); I.b = abs(e) > 1.3 && b.sp > 13 ? 1 : 0; b.k = .8 + (b.sk - .9) * 1.4;
  }
  const AIM = .5, aim = (x, z, a, L) => { let m = 46, r = a; for (const e of L) { const dx = e.x + (e.vx || 0) * .3 - x, dz = e.z + (e.vz || 0) * .3 - z, d = hypot(dx, dz), q = atan2(dx, dz); if (d < m && abs(wrap(q - a)) < AIM) { m = d; r = q; } } return r; };
  return {DT, TR, AR, LX, track, road, arena, at, locate, spawn, mk, drive, bump, traffic, tcS, think, solid, fly, aim, wrap, cl, RN};
})();
if (typeof module !== "undefined") module.exports = RS;
