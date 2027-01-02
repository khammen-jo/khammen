// ====== «حمام السطح» و«الحرامي بالزحمة»: المكان والزحمة المزيفة. حركة كل مزيّف تُحسب من رقم الجولة والوقت، فتظهر نفسها عند الكل بدون إنترنت ======
const CW = (() => {
  const {sin, cos, abs, min, max, hypot, atan2, PI, floor} = Math, FL = {k: "b", p: [0, -.5, 0], h: [60, .5, 60]}, bx = (x, y, z, a, b, c, o) => Object.assign({k: "b", p: [x, y, z], h: [a, b, c]}, o), cy = (x, z, r, hy, o) => Object.assign({k: "c", p: [x, hy, z], r, hy}, o);
  const MAP = {
    pigeon: {w: 23, d: 17, sp: 1.55, r: .34, n: 36, S: [bx(-15, 4, -11.5, 5.5, 4, 4.2, {t: "room"}), cy(14, -10.5, 3.1, 1.9, {t: "tank"}), bx(15, .9, 8.5, 2.4, .9, 1.7, {t: "ac"}), bx(9.8, .7, 11.6, 1.5, .7, 1.2, {t: "ac"}), cy(-12.5, 9.6, .55, 1.3, {t: "dish"}), cy(-9.6, 11.4, .55, 1.3, {t: "dish"}), cy(3.5, -12.6, .3, 4, {t: "pole"}), cy(20, 1, .3, 4, {t: "pole"}), bx(-3.5, .55, 9.8, 1.5, .55, .8, {t: "crate"}), bx(-19, .6, 3, .9, .6, 1.8, {t: "crate"}), bx(5.2, .35, -3.4, 2.1, .35, .28, {t: "pipe"}), bx(-6.4, .35, 1.2, .28, .35, 2.1, {t: "pipe"}), cy(1, 3.6, .7, .8, {t: "vent"})], Z: [[-1.5, -6], [7, 3.5], [-8, 6.3], [11.5, -2], [-13, .5], [2.5, 12], [-4, -12.5], [17.5, 13]]},
    cop: {w: 21, d: 16, sp: 1.3, r: .32, n: 34, S: [cy(0, 0, 2.7, .45, {t: "fount"}), ...[[-13, -9], [-4.5, -10], [4.5, -10], [13, -9], [-14.5, 2], [14.5, 2], [-9, 10.5], [0, 11], [9, 10.5]].map(([x, z], i) => bx(x, .5, z, abs(x) > 14 ? .75 : 1.5, .5, abs(x) > 14 ? 1.5 : .75, {t: "stall", i})), ...[[-8, -3.5], [8, -3.5], [-7.5, 5.2], [7.5, 5.2]].map(([x, z]) => cy(x, z, .5, 2, {t: "tree"})), cy(-17.5, -4, .16, 2, {t: "lamp"}), cy(17.5, -4, .16, 2, {t: "lamp"}), cy(-4, 7, .16, 2, {t: "lamp"}), cy(4, -6, .16, 2, {t: "lamp"})], Z: []}
  };
  // أماكن الوقوف قدام البسطات
  MAP.cop.S.filter(s => s.t === "stall").forEach(s => { const [x, , z] = s.p, side = abs(x) > 14; s.at = side ? [x - Math.sign(x) * 1.35, z] : [x, z - Math.sign(z) * 1.35]; s.fa = atan2(x - s.at[0], z - s.at[1]); MAP.cop.Z.push(s.at); });
  const LEN = 400;
  function build(mode, seed) {
    const M = MAP[mode], S = [FL, ...M.S], W = M.w - .9, D = M.d - .9, inS = (x, z, m) => M.S.some(s => s.k === "c" ? hypot(x - s.p[0], z - s.p[2]) < s.r + m : abs(x - s.p[0]) < s.h[0] + m && abs(z - s.p[2]) < s.h[2] + m);
    const clear = (a, b, c, d, m = .5) => { const l = hypot(c - a, d - b), n = Math.ceil(l / .35); for (let i = 1; i <= n; i++) if (inS(a + (c - a) * i / n, b + (d - b) * i / n, m)) return false; return true; };
    const free = r => { for (let i = 0; i < 60; i++) { const x = (r() * 2 - 1) * W, z = (r() * 2 - 1) * D; if (!inS(x, z, .7)) return [x, z]; } return [0, M.d * .4]; };
    const P = new Map(); function path(i) {
      let p = P.get(i); if (p) return p; const r = PX.RN(seed * 31 + i * 7919 + 17), [x, z] = free(r); p = {r, L: [], x, z, a: r() * 6.28 - 3.14, t: -8 - r() * 4, c: 0}; P.set(i, p); while (p.t < 30) more(p); return p;
    }
    function more(p) {
      const r = p.r, q = r(), cop = mode === "cop"; let x, z, act = 0, fa = null, ok = false;
      if (q < (cop ? .62 : .4)) { const k = M.Z[floor(r() * M.Z.length)], s = cop ? .5 : 3; x = k[0] + (r() - .5) * s; z = k[1] + (r() - .5) * s; if (cop) { const st = M.S.find(s => s.at === k); fa = atan2(st.p[0] - x, st.p[2] - z); } act = 1; ok = !inS(x, z, .36) && clear(p.x, p.z, x, z, .36); }
      for (let i = 0; i < 24 && !ok; i++) { const a = r() * 6.283, l = 2 + r() * (cop ? 9 : 7); x = p.x + cos(a) * l; z = p.z + sin(a) * l; ok = abs(x) < W && abs(z) < D && clear(p.x, p.z, x, z, .42); act = !cop && r() < .45 ? 1 : 0; fa = null; } if (!ok) { x = p.x; z = p.z; }
      const l = hypot(x - p.x, z - p.z), T = l / M.sp; if (l > .05) { const a = atan2(x - p.x, z - p.z); p.L.push([p.t, p.t + T, p.x, p.z, x, z, a, p.a, 0]); p.t += T; p.a = a; p.x = x; p.z = z; }
      // وقفة: التفات، نقر أو تقليب بضاعة، ثم يكمل
      const w = act ? 1.6 + r() * 3.6 : .4 + r() * r() * 5, a1 = fa == null ? p.a + (r() - .5) * 1.6 : fa; p.L.push([p.t, p.t + w, p.x, p.z, p.x, p.z, a1, p.a, act ? 2 : 1]); p.t += w; p.a = a1;
    }
    const o = {x: 0, y: 0, z: 0, a: 0, v: 0, act: 0}; function at(i, t, q = o) { const p = path(i); while (p.t < t + 2 && p.t < LEN) more(p); const L = p.L; let c = p.c; if (c >= L.length || L[c][0] > t) c = 0; while (c < L.length - 1 && L[c][1] < t) c++; p.c = c; const s = L[c], k = min(1, max(0, (t - s[0]) / max(.001, s[1] - s[0]))), da = atan2(sin(s[6] - s[7]), cos(s[6] - s[7])), e = min(1, max(0, (t - s[0]) * 4.5)); q.x = s[2] + (s[4] - s[2]) * k; q.z = s[3] + (s[5] - s[3]) * k; q.y = 0; q.a = s[7] + da * e; q.v = s[8] === 0 ? M.sp : 0; q.act = s[8] === 2 && t > s[0] + .3 && t < s[1] - .2 ? 1 : 0; return q; }
    // للكاميرا فقط: أوراق الشجر والصحون والمظلات والجدران
    const C = [...S]; M.S.forEach(s => { const [x, , z] = s.p; if (s.t === "tree") C.push({k: "c", p: [x, 3.6, z], r: 1.75, hy: 1.5}); if (s.t === "dish") C.push({k: "c", p: [x, 2.7, z], r: 1.3, hy: .9}); if (s.t === "stall") C.push(bx(x, 2.55, z, s.h[0] + .35, .2, s.h[2] + .5)); if (s.t === "tank") C.push({k: "c", p: [x, 6.5, z], r: 3.1, hy: 2.9}); }); if (mode === "cop") for (const q of [-1, 1]) C.push(bx(0, 4, q * (M.d + 1.6), 60, 4, .8), bx(q * (M.w + 1.6), 4, 0, .8, 4, 60)); else for (const q of [-1, 1]) C.push(bx(0, .6, q * (M.d + .5), 60, .75, .5), bx(q * (M.w + .5), .6, 0, .5, .75, 60));
    return {mode, M, S, C, Z: M.Z, n: M.n, at, free, inS, clear, W, D, seed};
  }
  const hash = s => { let h = 7; s = String(s); for (let i = 0; i < s.length; i++) h = h * 31 + s.charCodeAt(i) >>> 0; h ^= h >>> 13; h = Math.imul(h, 1540483477) >>> 0; return (h ^ h >>> 15) >>> 0; };
  return {build, MAP, hash};
})();
if (typeof module !== "undefined") module.exports = CW;
