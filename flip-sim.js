// ====== «نطنط»: الفيزيا والمراحل. نفس الرقم يبني نفس المسار عند الكل، فلا نرسل إلا الكبسات ======
const FX = (() => {
  const DT = 1 / 60, G = 20, VJ = 7.5, V = 4.4, FLOOR = -3, TC = 1.7, TAU = Math.PI * 2, {sin, sqrt, abs, max, min, round} = Math;
  const TH = ["kitchen", "street", "class", "market", "roof"];
  const KIND = {kitchen: ["cab", "table", "fridge", "plates", "stool", "pot"], street: ["crate", "barrel", "tyre", "table", "crate", "carpet"], class: ["books", "desk", "locker", "books", "stool"], market: ["carton", "shelf", "fridge", "melon", "carton"], roof: ["tank", "crate", "speaker", "tyre", "cushion"]};
  const rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const air = (v, dh) => { const q = v * v - 2 * G * dh; return q < 0 ? 0 : (v + sqrt(q)) / G; };   // زمن الطيران حتى ارتفاع dh
  const dbl = (t, dh) => { const h = VJ * t - G * t * t / 2, a = air(VJ, dh - h); return a ? V * (t + a) : 0; };   // مسافة النطة المزدوجة إذا كانت الكبسة الثانية بعد t
  function build(seed, mode, no) {
    const r = rng(seed), R = (a, b) => a + r() * (b - a), th = TH[(seed >>> 0) % TH.length], ks = KIND[th], n = mode === "one" ? 40 : mode === "fall" ? 20 + no * 2 : 16 + no * 3, P = [{z: 0, l: 1.5, h: 0, k: "start"}]; let lk = "", sp = 0;
    for (let i = 1; i < n; i++) {
      const a = P[i - 1], d = min(1, i / n * (mode === "one" ? 1.1 : .6) + no * .13); let l = R(.95, 1.1) - d * R(.25, .55), h, D, k; do k = ks[r() * ks.length | 0]; while (k === lk && ks.length > 1); lk = k;
      const o = {k, c: r() * 8 | 0, v: r()};
      if (a.sp) { h = min(3, max(-.4, a.h + R(-.6, 1.8))); D = V * air(11, h - a.h) + R(-.15, .15); l = max(l, .85); }
      else {
        const mv = i > 3 && r() < .08 + d * .3; const easy = i < 4 || r() < .5 - d * .25; h = a.h + (easy ? R(-.9, .9) : R(-1.2, 1.6)); h = min(3.1, max(-.5, h)); const dh = h - a.h; if (mv && dh > .9) h = a.h + .6; const e = h - a.h, one = V * air(VJ, e), lo = max(dbl(.06, e), l + a.l + .4); let hi = 0; for (let t = .06; t < .74; t += .02) hi = max(hi, dbl(t, e));
        D = easy && e < 1 ? one + R(-.2, .2) * l : lo + (hi - .45 - lo) * R(.1, .55 + d * .4); if (a.mv || mv) D = max(l + a.l + .5, lo + (hi - lo) * .45);
        if (mv) { o.mv = r() < .55 ? "y" : "z"; o.am = o.mv === "y" ? R(.35, .7) : R(.35, .6); o.w = TAU / R(2.3, 3.4); o.f = R(0, TAU); l = max(l, .72); }
        if (!mv && !a.mv && i > 5 && i < n - 1 && i - sp > 5 && r() < .16) { o.sp = 1; sp = i; l = max(l, .8); }
      }
      if (D < l + a.l + .3) { l = max(.5, D - a.l - .3); D = max(D, l + a.l + .3); } P.push(Object.assign(o, {z: a.z + D, l, h}));
    }
    const a = P[n - 1], e = {k: "end", l: 2.3, h: max(0, min(2, a.h))}; e.z = a.z + (a.sp ? V * air(11, e.h - a.h) : V * air(VJ, e.h - a.h)) + 1.2; if (a.mv) e.z += .5; P.push(e); return {P, th, n: P.length, mode, len: e.z};
  }
  const zc = (o, t) => o.mv === "z" ? o.z + sin(t * o.w + o.f) * o.am : o.z, top = (o, t) => o.mv === "y" ? o.h + sin(t * o.w + o.f) * o.am : o.h;
  const KEYS = ["z", "y", "vy", "vz", "air", "j", "i", "dead", "fell", "st", "tip", "sk", "at", "a"];
  const mk = () => ({z: 0, y: 0, vy: 0, vz: 0, air: 0, j: 0, i: 0, dead: 0, fell: 0, st: 0, tip: 0, sk: 0, at: 0, a: 0, off: 0, to: 0, done: "", best: 0, ta: 0});
  const jump = (p, ev) => { p.air = 1; p.j++; p.vy = VJ; p.vz = V; p.at += TAU; p.ta = 0; p.tip = 0; ev.push([p.j > 1 ? "jump2" : "jump", p.i]); }, tumble = (p, v, ev, k) => { p.air = 1; p.fell = 1; p.j = 2; p.vz = v; p.sk = 0; ev.push([k]); };
  function tick(W, p, tap, t, go) {
    const ev = [], P = W.P; if (p.done) return ev;
    if (p.dead > 0) { p.dead -= DT; if (p.dead <= 0) { p.dead = 0; p.air = p.fell = p.j = p.sk = p.tip = p.off = p.to = 0; p.vy = p.vz = 0; p.st = -1; p.a = p.at = 0; p.z = zc(P[p.i], t); p.y = top(P[p.i], t); ev.push(["back"]); } return ev; }
    const k = 1 + min(4, p.sk) * .06, d = DT * k;
    if (!p.air) {
      const o = P[p.i]; p.off += (p.to - p.off) * .12; p.z = zc(o, t) + p.off; p.y = top(o, t); p.a += (p.at - p.a) * .35; if (!go) return ev; p.st += DT;
      if (p.tip) { p.tip = abs(p.tip) <= DT ? 0 : p.tip - (p.tip > 0 ? DT : -DT); if (!p.tip) { tumble(p, p.off < 0 ? -1.6 : 1.6, ev, "slip"); p.vy = 1; return ev; } }
      if (W.mode === "fall" && p.i && p.st > TC) { p.air = 1; p.j = 1; p.vy = 0; p.vz = 0; p.ta = 0; ev.push(["crack", p.i]); return ev; }
      if (tap) jump(p, ev); return ev;
    }
    if (tap && p.j < 2 && !p.fell) { if (!p.vz) p.vz = V; jump(p, ev); p.j = 2; }
    const y0 = p.y, z0 = p.z; p.ta += DT; p.vy -= G * d; p.y += p.vy * d; p.z += p.vz * d; if (p.fell) p.a += 8 * DT; else p.a += min(p.at - p.a, (p.at - p.a > TAU ? 15 : 9.6) * d);
    if (!p.fell) for (let i = max(0, p.i - 1); i <= min(P.length - 1, p.i + 3); i++) {
      if (W.mode === "fall" && i <= p.i && i) continue; const o = P[i], c = zc(o, t), h = top(o, t), q = p.z - c, h1 = top(o, t - DT);
      if (p.vy <= 0 && y0 >= h1 - .03 && p.y <= h + .001 && abs(q) < o.l + .13) {
        const nw = i > p.i; p.y = h; p.air = 0; p.j = 0; p.vy = p.vz = 0; p.off = q; p.st = 0; p.i = i; if (i > p.best) p.best = i; const r = o.l - abs(q);
        if (o.k === "end") { p.done = "fin"; p.to = q; p.a = p.at; ev.push(["land", i, 0], ["fin"]); return ev; }
        if (o.sp) { p.air = 1; p.j = 1; p.vy = 11; p.vz = V; p.at += TAU; p.ta = 0; ev.push(["spring", i]); return ev; }
        if (r < .15) { p.tip = 1.05 * (q < 0 ? -1 : 1); p.to = q; p.sk = 0; ev.push(["edge", i]); } else { p.to = q * .4; const pf = nw && abs(q) < .17; if (pf) p.sk++; else if (p.sk) p.sk--; ev.push([pf ? "perfect" : "land", i, abs(q) / o.l]); } return ev;
      }
      if (p.vz > 0 && p.y < h - .05 && p.y + .85 > h - 1.2 && p.z + .2 > c - o.l && z0 + .2 <= c - o.l + .09) { p.z = c - o.l - .2; tumble(p, -1.4, ev, "bonk"); p.vy = min(p.vy, 1); break; }
    }
    if (p.y <= FLOOR + .2) { p.y = FLOOR + .2; p.vy = p.vz = 0; p.dead = .95; p.fell = 1; p.sk = 0; ev.push(["fall"]); if (W.mode === "one") { p.done = "out"; ev.push(["out"]); } }
    return ev;
  }
  // وين بينزل إذا كبس هلأ (أو بدون كبسة): [z, الارتفاع، على منصة؟، رقمها، البعد عن النص]
  function pred(W, p, t, tap) { const q = {...p}; for (let i = 0; i < 150; i++) { const e = tick(W, q, tap && !i, t + i * DT, 1); for (const x of e) { if (x[0] === "land" || x[0] === "perfect" || x[0] === "edge" || x[0] === "spring") return [q.z, q.y, 1, x[1], x[0] === "edge" ? 9 : abs(q.z - zc(W.P[x[1]], t + i * DT))]; if (x[0] === "fall" || x[0] === "bonk") return [q.z, q.y, 0, -1, 9]; } } return [q.z, q.y, 0, -1, 9]; }
  // عقل البوت: يجرّب الكبسات بذهنه ويختار أقربها للنص، مع غلطة بشرية
  function think(W, p, t, er, rnd = Math.random) {
    if (p.dead > 0 || p.done) { p.wt = .5; return 0; } if (p.air) { if (p.pl != null && p.ta >= p.pl && p.j === 1) { p.pl = null; return 1; } return 0; }
    if (p.st < (p.tip ? .2 : p.wt || .4) || (p.nx || 0) > t) return 0; let b = null; const T = [null]; for (let x = .05; x < .74; x += .05) T.push(x);
    for (const x of T) { const q = {...p}; let u = 0; for (let i = 0; i < 170; i++) { const e = tick(W, q, i === 0 || x != null && !u && q.ta >= x && q.j === 1 && (u = 1), t + i * DT, 1), y = e.find(y => ["land", "perfect", "edge", "spring", "fall", "bonk"].includes(y[0])); if (!y) continue; if (y[1] > p.i && y[0] !== "edge" && y[0] !== "fall") { const o = W.P[y[1]], s = y[0] === "spring" ? .1 : abs(q.z - zc(o, t + i * DT)) / o.l - (y[1] - p.i) * .05; if (!b || s < b[0]) b = [s, x]; } break; } }
    if (!b || b[0] > .8) { if (!p.tip && !(W.mode === "fall" && p.st > 1.3)) { p.nx = t + .08; return 0; } if (!b) b = [1, .3]; }
    p.pl = b[1] == null ? (rnd() < er * .35 ? .1 + rnd() * .5 : null) : max(.04, b[1] + (rnd() + rnd() - 1) * er * .6); p.wt = .18 + rnd() * .5; return 1;
  }
  const pack = (p, t) => [...KEYS.map(k => round(p[k] * 1000) / 1000), round(t * 1000) / 1000], N = KEYS.length + 1;
  function unpack(W, p, v, t) { KEYS.forEach((k, i) => { p[k] = v[i]; }); p.i = min(W.n - 1, max(0, p.i | 0)); if (p.i > p.best) p.best = p.i; const t0 = v[N - 1]; if (!p.air) p.to = p.off = p.z - zc(W.P[p.i], t0); p.ta = 0; for (let n = min(40, round((t - t0) / DT)), i = 1; i <= n; i++) tick(W, p, 0, t0 + i * DT, 1); }
  return {DT, FLOOR, TC, TH, KEYS, N, build, zc, top, mk, tick, pred, think, pack, unpack};
})();
if (typeof module !== "undefined") module.exports = FX;
