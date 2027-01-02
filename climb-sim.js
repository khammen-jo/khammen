// ====== «تسلّقها»: لاعب جوّا دولاب ومعه عصا بخطّاف. الخطاف يمسك بالصخر، والشد يرفع الجسم. نفس الجبل عند الكل ======
const CL = (() => {
  const {sin, cos, min, max, hypot, abs, atan2, PI, sign} = Math, DT = 1 / 120, G = 15, BR = .44, TR = .11, LEN = 2.35, cl = (v, a, b) => v < a ? a : v > b ? b : v;
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const ZN = ["rock", "crate", "ice", "pipe", "gold"];
  // الجبل: كتل (مستطيلات مائلة قليلاً) داخل بئر عرضه ثابت. كل مرحلة تنتهي بأرضية كاملة، فالوقعة ما بترجعك للصفر
  function build(seed, lv) {
    const r = rng(seed), R = (a, b) => a + r() * (b - a), W = 4.6, B = [], F = [0], way = []; let y = 0, sd = r() < .5 ? -1 : 1; const n = [2, 3, 4][lv] || 3, add = (x, y, hw, hh, a, k, o) => { B.push(Object.assign({x, y, hw, hh, a: a || 0, k, c: cos(a || 0), s: sin(a || 0), R: hypot(hw, hh)}, o)); };
    add(0, -1, W + 3, 1, 0, "floor", {f: 0});
    for (let z = 0; z < n; z++) {
      const top = y + R(10.5, 12.5), k = ZN[(z + (seed >>> 3)) % 4]; let h = y, x = sd * R(1.2, 2);
      let pw = 0; while (h < top - 2.1) { const up = R(1.2, 1.6 + z * .08), hw = R(.72, 1.1) - z * .05; h += up; if (pw) { const st = pw + hw + R(-.12, .38 + z * .1); if (abs(x + sd * st) > W - hw) sd = -sd; else if (r() < .2) sd = abs(x - sd * st) > W - hw ? sd : -sd; x += sd * st; } x = cl(x, -W + hw, W - hw); pw = hw; add(x, h - .25, hw, .25, R(-.1, .1), k, {v: r() * 9 | 0}); way.push([x, h]); if (r() < .16 && h < top - 3.5) { const q = x > 0 ? -1 : 1; if (abs(x - q * (W - .6)) > 3.6) add(q * (W - .5), h + .3, .5, .35, R(-.3, .3), k, {v: 3}); } }
      // أرضية المرحلة: تدخلها من تحت (منفذ باتجاه واحد)
      y = top; way.push([cl(x, -2, 2), y]); F.push(y); add(0, y - .3, W + 1, .3, 0, "floor", {one: 1, f: z + 1}); sd = -sd;
    }
    for (const s of [-1, 1]) add(s * (W + 1), y / 2, 1, y / 2 + 14, 0, "wall"); return {B, F, way, W, top: y, n, seed};
  }
  const KEYS = ["x", "y", "vx", "vy", "tx", "ty", "a", "best"], mk = (x = 0) => ({x, y: BR, vx: 0, vy: 0, tx: x + .9, ty: 1.3, ax: .9, ay: 1, hold: 0, a: 0, w: 0, best: 0, f: 0, done: "", gr: 0, hx: 0, hy: 0});
  // أقرب نقطة على كتلة من دائرة: العمق والاتجاه
  function hit(b, x, y, r) { const dx = x - b.x, dy = y - b.y; if (dx * dx + dy * dy > (b.R + r) * (b.R + r)) return null; const u = dx * b.c + dy * b.s, v = -dx * b.s + dy * b.c, cu = cl(u, -b.hw, b.hw), cv = cl(v, -b.hh, b.hh); let nu = u - cu, nv = v - cv, d = hypot(nu, nv), p; if (d > 1e-6) { if (d >= r) return null; nu /= d; nv /= d; p = r - d; } else { const X = b.hw - abs(u), Y = b.hh - abs(v); if (Y <= X) { nu = 0; nv = sign(v) || 1; p = Y + r; } else { nu = sign(u) || 1; nv = 0; p = X + r; } } return [nu * b.c - nv * b.s, nu * b.s + nv * b.c, p]; }
  const near = (W, y) => W.B.filter(b => b.k === "wall" || abs(b.y - y) < 4.2 + b.R * (b.k === "floor" ? 0 : 1));
  // نقطة على منفذ الأرضية: تمر من تحت لفوق فقط
  const pass = (b, y0, r) => b.one && y0 - r < b.y + b.hh - .1;
  // I: اتجاه العصا المطلوب [x, y] بطول لحد LEN
  function tick(W, p, I) {
    const ev = []; if (p.done === "fin") { p.vx *= .98; } let L = p.L; if (!L || abs(p.Ly - p.y) > 1.2) { L = p.L = near(W, p.y); p.Ly = p.y; }
    let ix = I ? I[0] : p.ax, iy = I ? I[1] : p.ay; const il = hypot(ix, iy) || 1, c = cl(il, .35, LEN); ix *= c / il; iy *= c / il; const ms = 15 * DT, dx = ix - p.ax, dy = iy - p.ay, dl = hypot(dx, dy), k = dl > ms ? ms / dl : 1; p.ax += dx * k; p.ay += dy * k;
    // الخطاف يتبع الهدف، وإن اصطدم بالصخر يثبت ويدفع الجسم
    const gx = p.x + p.ax, gy = p.y + p.ay; let tx = p.tx, ty = p.ty, con = null; const ox = gx - tx, oy = gy - ty, n = max(1, Math.ceil(hypot(ox, oy) / (TR * .8))); for (let i = 0; i < n; i++) { const y0 = ty; tx += ox / n; ty += oy / n; for (const b of L) { if (pass(b, p.hy0 != null ? min(p.hy0, y0) : y0, TR)) continue; const h = hit(b, tx, ty, TR); if (h) { tx += h[0] * h[2]; ty += h[1] * h[2]; con = h; } } }
    if (con) { if (!p.gr) { p.hx = tx; p.hy = ty; ev.push(["grab", min(1, hypot(p.vx, p.vy) / 5 + .25)]); } p.gr = .05; // احتكاك: الخطاف يبقى مكانه ما دام الدفع أقوى من الانزلاق
      const ex = gx - tx, ey = gy - ty, nr = -(ex * con[0] + ey * con[1]), tg = [-con[1], con[0]], sl = (tx - p.hx) * tg[0] + (ty - p.hy) * tg[1], mx = max(.015, nr * .1); if (abs(sl) < .6 && nr > 0) { const keep = cl(sl, -mx, mx); if (abs(sl) > mx * .0) { const q = abs(sl) <= mx * 9 ? 0 : keep; tx = p.hx + tg[0] * q; ty = p.hy + tg[1] * q; for (const b of L) { if (pass(b, ty, TR)) continue; const h = hit(b, tx, ty, TR); if (h) { tx += h[0] * h[2]; ty += h[1] * h[2]; } } } } p.hx = tx; p.hy = ty; } else p.gr = max(0, p.gr - DT);
    p.tx = tx; p.ty = ty; const ex = tx - (p.x + p.ax), ey = ty - (p.y + p.ay), el = hypot(ex, ey); if (con || p.gr) { const K = 190, D = 15, m = min(1, 1.1 / max(el, .001)); p.vx += (ex * m * K - p.vx * D) * DT; p.vy += (ey * m * K - p.vy * D + G * .75) * DT; }
    p.vy -= G * DT; const sp = hypot(p.vx, p.vy), mxv = 11; if (sp > mxv) { p.vx *= mxv / sp; p.vy *= mxv / sp; } const py = p.y; p.x += p.vx * DT; p.y += p.vy * DT; p.on = 0;
    for (const b of L) { if (b.one && (p.vy > 0 && py - BR < b.y + b.hh - .02 || py - BR < b.y + b.hh - .3)) continue; const h = hit(b, p.x, p.y, BR); if (!h) continue; p.x += h[0] * h[2]; p.y += h[1] * h[2]; const vn = p.vx * h[0] + p.vy * h[1]; if (vn < 0) { if (vn < -3.2) ev.push(["bump", min(1, -vn / 9)]); const e = vn < -3.5 ? 1.18 : 1; p.vx -= vn * h[0] * e; p.vy -= vn * h[1] * e; const t = -p.vx * h[1] + p.vy * h[0], f = cl(t, -6.5 * DT, 6.5 * DT); p.vx += h[1] * f; p.vy -= h[0] * f; } if (h[1] > .5) { p.on = 1; if (b.f != null && b.f > p.f) { p.f = b.f; ev.push(["floor", b.f]); if (b.f === W.n && !p.done) { p.done = "fin"; ev.push(["fin"]); } } } }
    p.a -= p.vx * DT / BR * (p.on ? 1 : .35); if (p.y > p.best) p.best = p.y; return ev;
  }
  const r2 = v => Math.round(v * 100) / 100, pack = p => [r2(p.x), r2(p.y), r2(p.vx), r2(p.vy), r2(p.tx), r2(p.ty), r2(p.a % 628), r2(p.best), p.f];
  return {DT, BR, TR, LEN, build, mk, tick, pack, hit, rng, N: 9};
})();
if (typeof module !== "undefined") module.exports = CL;
