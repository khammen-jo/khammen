// ====== فيزياء البلياردو: دحرجة وانزلاق ودوران وارتداد. لا نستعمل sin أو cos هنا، فالضربة تطلع نفسها بالضبط على كل هاتف ======
const PP = (() => {
  const {sqrt, abs, min, max} = Math, R = .028575, W = .635, L = 1.27, H = 1 / 1000, g = 9.81, MS = .2, MR = .0125, SPIN = 11, EB = .95, MB = .055, EC = .8, MC = .17, CG = .0884, SG = .0675;
  // الجيوب: مركز ونصف قطر الالتقاط
  const PK = [[W + .035, L + .035, .06], [-W - .035, L + .035, .06], [W + .035, -L - .035, .06], [-W - .035, -L - .035, .06], [W + .058, 0, .056], [-W - .058, 0, .056]];
  // المطاط: قطعة الوجه وقطعتا الفم لكل ضلع. n يشير لداخل الطاولة
  const SEG = [], seg = (ax, az, bx, bz, nx, nz) => { const dx = bx - ax, dz = bz - az, l = sqrt(dx * dx + dz * dz); SEG.push({ax, az, bx, bz, dx: dx / l, dz: dz / l, l, nx, nz}); };
  const A1 = .6157, A2 = .788, B1 = .9703, B2 = .2419, J = .06, CU = [];
  for (const s of [1, -1]) {
    for (const e of [1, -1]) { // الضلعان الطويلان، كل واحد نصفان
      const x = s * W, z0 = e * SG, z1 = e * (L - CG); seg(x, z0, x, z1, -s, 0); seg(x, z1, x + s * A1 * J, z1 + e * A2 * J, 0, 0); seg(x, z0, x + s * B1 * J, z0 - e * B2 * J, 0, 0);
      CU.push([[x, z0], [x, z1], [x + s * A1 * J, z1 + e * A2 * J], [x + s * B1 * J, z0 - e * B2 * J]]);
    }
    const z = s * L, x0 = -(W - CG), x1 = W - CG; seg(x0, z, x1, z, 0, -s); seg(x1, z, x1 + A2 * J, z + s * A1 * J, 0, 0); seg(x0, z, x0 - A2 * J, z + s * A1 * J, 0, 0);
    CU.push([[x0, z], [x1, z], [x1 + A2 * J, z + s * A1 * J], [x0 - A2 * J, z + s * A1 * J]]);
  }
  const mk = (x, z, on = true) => ({x, z, vx: 0, vz: 0, wx: 0, wy: 0, wz: 0, on, mv: false});
  const FOOT = -L / 2, HEAD = L / 2;
  // المثلث: 8 بالوسط، وزاويتا الصف الأخير من مجموعتين مختلفتين
  function rack(rnd = Math.random) {
    const l = [1, 2, 3, 4, 5, 6, 7, 9, 10, 11, 12, 13, 14, 15]; for (let i = l.length; i > 1;) { const j = Math.floor(rnd() * i--); [l[i], l[j]] = [l[j], l[i]]; }
    const o = Array(15); o[4] = 8; const a = l.findIndex(v => v < 8); o[10] = l.splice(a, 1)[0]; const b = l.findIndex(v => v > 8); o[14] = l.splice(b, 1)[0]; if (rnd() < .5) [o[10], o[14]] = [o[14], o[10]]; for (let i = 0; i < 15; i++) if (!o[i]) o[i] = l.pop();
    const B = [[0, HEAD, 1]], d = 2 * R + .0004; let k = 0; for (let r = 0; r < 5; r++) for (let i = 0; i <= r; i++) { B[o[k++]] = [(i - r / 2) * d + (rnd() - .5) * 2.6e-4, FOOT - r * d * .8660254 + (rnd() - .5) * 2.6e-4, 1]; } return B;
  }
  function world(B) { return {b: B.map(p => mk(p[0], p[1], !!p[2])), t: 0, n: 0, first: 0, pots: [], rail: false, ev: null}; }
  // ضربة العصا: d اتجاه، v سرعة، a يمين/يسار، b فوق/تحت (نسبة من نصف القطر)
  const speed = p => .25 + 9.4 * p * sqrt(p) * (.55 + .45 * p);
  function strike(w, dx, dz, p, a, b) {
    const l = sqrt(dx * dx + dz * dz) || 1; dx /= l; dz /= l; const m = sqrt(a * a + b * b); if (m > 1) { a /= m; b /= m; } a *= .5; b *= .5; const c = w.b[0], v = speed(max(0, min(1, p))), k = 2.5 * v / R; c.vx = dx * v; c.vz = dz * v; c.wx = dz * k * b; c.wz = -dx * k * b; c.wy = k * a; c.mv = true;
  }
  function roll(o, h) {
    const ux = o.vx + o.wz * R, uz = o.vz - o.wx * R, u = sqrt(ux * ux + uz * uz), v = sqrt(o.vx * o.vx + o.vz * o.vz);
    if (u > 3.5 * MS * g * h) { const ax = -MS * g * ux / u, az = -MS * g * uz / u; o.vx += ax * h; o.vz += az * h; o.wx -= 2.5 * az / R * h; o.wz += 2.5 * ax / R * h; }
    else { const dv = MR * g * h * (v < .12 ? 1.8 : 1); if (v <= dv) { o.vx = o.vz = 0; } else { const k = (v - dv) / v; o.vx *= k; o.vz *= k; } o.wz = -o.vx / R; o.wx = o.vz / R; }
    const s = SPIN * h; o.wy = o.wy > s ? o.wy - s : o.wy < -s ? o.wy + s : 0; if (!o.vx && !o.vz && !o.wy && u < .001) o.mv = false;
  }
  function pair(w, i, j) {
    const p = w.b[i], q = w.b[j]; let dx = q.x - p.x, dz = q.z - p.z, d2 = dx * dx + dz * dz; if (d2 >= 4 * R * R) return; const apart = () => { const e = q.x - p.x, f = q.z - p.z, D = sqrt(e * e + f * f); if (D < 2 * R && D > 0) { const k = (2 * R - D) / D * .5; p.x -= e * k; p.z -= f * k; q.x += e * k; q.z += f * k; } }; const rx = q.vx - p.vx, rz = q.vz - p.vz, dv = dx * rx + dz * rz; if (dv >= 0) return apart();
    // نرجع للحظة التلامس بالضبط حتى تكون الزاوية دقيقة
    const vv = rx * rx + rz * rz, disc = dv * dv - vv * (d2 - 4 * R * R); let t = vv > 1e-12 ? (dv + sqrt(max(0, disc))) / vv : 0; t = max(0, min(H, t)); p.x -= p.vx * t; p.z -= p.vz * t; q.x -= q.vx * t; q.z -= q.vz * t; dx = q.x - p.x; dz = q.z - p.z; const d = sqrt(dx * dx + dz * dz) || 1e-9, nx = dx / d, nz = dz / d;
    const vn = (p.vx - q.vx) * nx + (p.vz - q.vz) * nz; if (vn > 0) {
      const jn = (1 + (vn < .05 ? .8 : EB - min(.035, vn * .006) + .015)) / 2 * vn, sx = p.wx + q.wx, sy = p.wy + q.wy, sz = p.wz + q.wz; let cx = p.vx - q.vx - vn * nx + R * sy * nz, cy = R * (sz * nx - sx * nz), cz = p.vz - q.vz - vn * nz - R * sy * nx; const c = sqrt(cx * cx + cy * cy + cz * cz);
      p.vx -= jn * nx; p.vz -= jn * nz; q.vx += jn * nx; q.vz += jn * nz;
      if (c > 1e-6) { const jt = min(MB * jn, c / 7); cx /= c; cy /= c; cz /= c; p.vx -= jt * cx; p.vz -= jt * cz; q.vx += jt * cx; q.vz += jt * cz; const k = 2.5 / R * jt, tx = -nz * cy, ty = nz * cx - nx * cz, tz = nx * cy; p.wx -= k * tx; p.wy -= k * ty; p.wz -= k * tz; q.wx -= k * tx; q.wy -= k * ty; q.wz -= k * tz; }
      if (!w.first && (i === 0 || j === 0)) { w.first = i || j; w.rail = false; } if (w.ev) w.ev("b", i, j, vn);
    }
    p.x += p.vx * t; p.z += p.vz * t; q.x += q.vx * t; q.z += q.vz * t; p.mv = q.mv = true; apart();
  }
  function cushion(w, i) {
    const o = w.b[i]; if (abs(o.x) < W - R && abs(o.z) < L - R) return;
    for (const s of SEG) {
      const px = o.x - s.ax, pz = o.z - s.az, k = max(0, min(s.l, px * s.dx + pz * s.dz)); let nx = px - s.dx * k, nz = pz - s.dz * k; const d = sqrt(nx * nx + nz * nz); if (d >= R || d < 1e-9) { if (d >= 1e-9 || !s.nx && !s.nz) continue; nx = s.nx; nz = s.nz; } else { nx /= d; nz /= d; } if ((s.nx || s.nz) && nx * s.nx + nz * s.nz < 0) { nx = -nx; nz = -nz; }
      const vn = o.vx * nx + o.vz * nz; o.x += nx * (R - d); o.z += nz * (R - d); if (vn >= 0) continue; const e = vn > -.04 ? .3 : EC - min(.22, -vn * .035), jn = -(1 + e) * vn;
      let cx = o.vx - vn * nx - R * o.wy * nz, cy = -R * (o.wz * nx - o.wx * nz), cz = o.vz - vn * nz + R * o.wy * nx; const c = sqrt(cx * cx + cy * cy + cz * cz); o.vx += jn * nx; o.vz += jn * nz;
      if (c > 1e-6) { const jt = min(MC * jn, c / 3.5); cx /= c; cy /= c; cz /= c; o.vx -= jt * cx; o.vz -= jt * cz; const q = 2.5 / R * jt; o.wx += q * -nz * cy; o.wy += q * (nz * cx - nx * cz); o.wz += q * nx * cy; }
      if (w.first) w.rail = true; if (w.ev && vn < -.05) w.ev("c", i, 0, -vn);
    }
  }
  function step(w) {
    const B = w.b, n = B.length; for (let i = 0; i < n; i++) { const o = B[i]; if (o.on && o.mv) { roll(o, H); o.x += o.vx * H; o.z += o.vz * H; } }
    for (let k = 0; k < (w.n < 400 ? 6 : 1); k++) for (let i = 0; i < n; i++) if (B[i].on) for (let j = i + 1; j < n; j++) if (B[j].on && (B[i].mv || B[j].mv)) { const dz = B[i].z - B[j].z; if (dz < 2 * R && dz > -2 * R) pair(w, i, j); }
    let mv = false; for (let i = 0; i < n; i++) { const o = B[i]; if (!o.on || !o.mv) continue; cushion(w, i); if (abs(o.x) > W - .05 && (abs(o.z) > L - .07 || abs(o.z) < .08) || abs(o.x) > W + .02 || abs(o.z) > L + .02) for (let k = 0; k < 6; k++) { const p = PK[k], x = o.x - p[0], z = o.z - p[1]; if (x * x + z * z < p[2] * p[2] || k === 5 && (abs(o.x) > W + .07 || abs(o.z) > L + .07)) { o.on = false; o.mv = false; w.pots.push(i); if (w.ev) w.ev("p", i, k, sqrt(o.vx * o.vx + o.vz * o.vz)); break; } } if (o.mv) mv = true; }
    w.n++; w.t = w.n * H; return mv && w.n < 45000;
  }
  function run(B, s) { const w = world(B); w.b[0].x = s.x; w.b[0].z = s.z; w.b[0].on = true; strike(w, s.dx, s.dz, s.p, s.a, s.b); while (step(w)); return w; }
  const out = w => w.b.map(o => [o.x, o.z, o.on ? 1 : 0]);
  const free = (B, x, z, kitchen, skip = 0) => abs(x) <= W - R && z <= L - R && z >= (kitchen ? HEAD : -(L - R)) && !B.some((b, i) => i !== skip && b[2] && (b[0] - x) * (b[0] - x) + (b[1] - z) * (b[1] - z) < 4 * R * R + 1e-5);
  // خط التصويب: أول ما تلمسه البيضاء
  function aim(B, x, z, dx, dz) {
    let t = 9, hit = -1; const lx = W - R, lz = L - R, tx = dx > 0 ? (lx - x) / dx : dx < 0 ? (-lx - x) / dx : 9, tz = dz > 0 ? (lz - z) / dz : dz < 0 ? (-lz - z) / dz : 9; t = max(0, min(tx, tz)); const side = tx < tz ? 0 : 1;
    for (let i = 1; i < B.length; i++) if (B[i][2]) { const ex = B[i][0] - x, ez = B[i][1] - z, k = ex * dx + ez * dz; if (k <= 0) continue; const q = ex * ex + ez * ez - k * k; if (q >= 4 * R * R) continue; const s = k - sqrt(4 * R * R - q); if (s < t) { t = max(0, s); hit = i; } }
    const gx = x + dx * t, gz = z + dz * t; if (hit < 0) return {x: gx, z: gz, hit, rx: side ? dx : -dx, rz: side ? -dz : dz}; const nx = (B[hit][0] - gx) / (2 * R), nz = (B[hit][1] - gz) / (2 * R), c = dx * nx + dz * nz; return {x: gx, z: gz, hit, nx, nz, c, rx: dx - c * nx, rz: dz - c * nz};
  }
  return {R, W, L, H, PK, CU, FOOT, HEAD, rack, world, strike, step, run, out, free, aim, speed};
})();
// ====== قوانين 8 كرات ======
const Rules = (() => {
  const grp = i => i === 0 || i === 8 ? 0 : i < 8 ? 1 : 2, left = (B, g) => B.reduce((n, b, i) => n + (b[2] && grp(i) === g ? 1 : 0), 0);
  // g: {B, team, own:[0,0], brk}. يرجع ما حدث
  function judge(g, w) {
    const t = g.team, own = g.own.slice(), mine = own[t], B = PP.out(w), pots = w.pots.filter(i => i), scratch = w.pots.includes(0), clear = mine && left(g.B, mine) === 0; let foul = "", win = -1, note = "";
    if (scratch) foul = "البيضاء وقعت"; else if (!w.first) foul = "ما لمست ولا كرة"; else if (!g.brk && w.first === 8 && !clear) foul = "لمست السوداء أول"; else if (mine && !clear && grp(w.first) !== mine) foul = "لمست كرة الخصم أول"; else if (clear && w.first !== 8) foul = "لازم تلمس السوداء أول"; else if (!pots.length && !w.rail && !g.brk) foul = "ولا كرة لمست الحافة";
    if (pots.includes(8)) { if (g.brk) { spot(B); note = "السوداء رجعت مكانها"; } else { win = !foul && clear ? t : 1 - t; note = win === t ? "دخّل السوداء!" : "السوداء دخلت بالغلط"; return {B, own, foul, win, again: false, pots, note}; } }
    const c = pots.filter(i => i !== 8); if (!mine && !g.brk && !foul && c.length) { own[t] = grp(c[0]); own[1 - t] = 3 - own[t]; note = "set"; }
    const again = !foul && c.length > 0 && (!own[t] || c.some(i => grp(i) === own[t])); return {B, own, foul, win, again, pots, note};
  }
  function spot(B) { let z = PP.FOOT; for (let k = 0; k < 80 && !PP.free(B, 0, z, false, 8); k++) z -= .015; B[8] = [0, z, 1]; }
  return {grp, left, judge};
})();
if (typeof module !== "undefined") module.exports = {PP, Rules};
