// ====== «إيد وحدة»: فيزياء الفناجين والمراحل. لا يلمس الصفحة، فيعمل كما هو في المتصفح وفي الاختبارات ======
// y للأعلى. اللاعب مستطيل موقعه (x وسط، y أسفل). كل خطوة 1/60 ثانية، والحساب نفسه عند الكل
const TS = (() => {
  const {abs, min, max, sign, sqrt, round} = Math, W = .8, H = .9, HW = W / 2, DT = 1 / 60, GR = 40, JV = 13.4, SP = 6, E = .001, ROPE = 3.1, FALL = -5;
  const cl = (v, a, b) => v < a ? a : v > b ? b : v;

  // ====== بناء المراحل: كل مرحلة قطع متتابعة، وتتغير مع عدد اللاعبين n. وحدك = فنجانين تبدّل بينهم ======
  function B(n, solo) {
    const L = {n, solo, S: [], O: [], F: [], x: 0, y: 0, pot: null, tb: null, rope: 0}; const need = k => solo ? 1 : min(n, k);
    const api = {L,
      ground(w, y = api.y) { api.y = y; L.S.push([L.x, y - 9, w, 9]); L.x += w; return api; }, y: 0, gap(w) { L.x += w; return api; },
      block(dx, y, w, h) { L.S.push([L.x + dx, api.y + y, w, h]); return api; }, flag(dx = 1.5) { L.F.push([L.x + dx, api.y]); return api; },
      pot(dx, y = 0) { L.pot = [L.x + dx, api.y + y]; return api; }, table() { const w = max(4.5, n * .9 + 1.2); L.tb = [L.x + 2, api.y, w]; api.ground(w + 5); L.S.push([L.x, api.y - 9, 1, 30]); return api; },
      obj(o) { L.O.push(o); return L.O.length - 1; },
      // جدار أعلى من قفزة واحد: لازم تطلعوا على بعض، واللي فوق يفتح النفق للباقين
      stack(pot) { const k = min(n, 3), h = .9 * (k - 1) + 1.7; api.flag(1); api.ground(9); const x = L.x; api.ground(5); L.S.push([x, api.y + 1.35, 5, h - 1.35]); const b = api.obj({t: "btn", x: x + 2.6, y: api.y + h, w: 1.1, c: -1, latch: 1}); api.obj({t: "door", x: x + .1, y: api.y, w: .45, h: 1.35, b: [b], any: 1}); if (pot) L.pot = [x + 4.2, api.y + h]; return api.ground(3); },
      // الباب مفتوح ما دام واحد واقف على الزر
      hold(pot) { api.flag(1); const x = L.x; api.ground(13); const a = api.obj({t: "btn", x: x + 5, y: api.y, w: 1.1, c: -1}), b = api.obj({t: "btn", x: x + 10.5, y: api.y, w: 1.1, c: -1}); api.obj({t: "door", x: x + 8, y: api.y, w: .5, h: 13, b: [a, b], any: 1}); if (pot) L.pot = [x + 12.3, api.y]; return api; },
      push() { api.flag(1); const x = L.x; api.ground(13); L.O.push({t: "box", x: x + 6, y: api.y, w: 1.7, h: 1.7, need: need(3), mx: x + 13}); const k = L.x; api.ground(5); const b = api.obj({t: "btn", x: k + 2.6, y: api.y, w: 1.1, c: -1, latch: 1}); api.obj({t: "door", x: k, y: api.y, w: 1, h: 3.6, b: [b], any: 1}); return api; },
      lift(h = 5) { api.flag(1); api.ground(5); const w = max(3, n * .92 + .7), y = api.y; L.O.push({t: "lift", x: L.x, y0: y, y1: y + h, w, need: n}); L.x += w; api.y = y + h; api.ground(3); return api.flag(-2); },
      colors() { api.flag(1); const x = L.x; api.ground(3 + n * 2.7); const ids = []; for (let i = 0; i < n; i++) { const X = x + 3 + i * 2.7, up = i % 2 ? 1.5 : 0; if (up) L.S.push([X, api.y, 1.7, up]); ids.push(api.obj({t: "btn", x: X + .3, y: api.y + up, w: 1.1, c: i})); } const a = api.obj({t: "all", b: ids}); api.obj({t: "brg", x: L.x, y: api.y, w: 9, b: [a], any: 1}); return api.gap(9).ground(2); },
      crumble(k = 6, g = 1.6) { api.flag(1); api.ground(5); for (let i = 0; i < k; i++) { L.x += g; L.O.push({t: "crm", x: L.x, y: api.y + (i % 3 === 1 ? .7 : 0), w: 2.1}); L.x += 2.1; } L.x += g; return api.ground(3); },
      tray(d = 15, pot) { api.flag(1); api.ground(5); const w = max(6, n * .92 + 2); L.O.push({t: "tray", x: L.x, y: api.y, w, x0: L.x, x1: L.x + d}); if (pot) L.pot = [L.x + d * .6 + w / 2, api.y + 1.9]; L.x += w + d; return api.ground(3); },
      steps(k, h = 1.4) { for (let i = 1; i <= k; i++) { api.y += h; api.ground(2.6); } return api; }, down(d) { api.y -= d; return api; }
    }; return api;
  }
  const START = n => max(5, n * .9 + 2);
  const LV = [
    {n: "أول دلّة", h: "خذوا الدلّة ☕ ووصلوا كلكم للصينية", f: b => b.gap(2.4).ground(5).steps(2).pot(1).ground(4).gap(2.6).down(1.4).ground(3).down(1.4).table()},
    {n: "على كتافي", h: "اطلعوا فوق بعض، واللي فوق يدعس الزر", f: b => b.stack(1).table()},
    {n: "امسك الباب", h: "الباب بيضل مفتوح ما دام حدا على الزر", f: b => b.hold().hold(1).table()},
    {n: "زقّوا سوا", h: "الصندوق ثقيل، زقّوه مع بعض", f: b => b.push().pot(1).table()},
    {n: "المصعد", h: "ما بيطلع إلا إذا كنتوا كلكم عليه", f: b => b.lift(5).pot(1, 0).ground(3).gap(2.6).ground(3).down(2).table()},
    {n: "بتختفي من تحتك", h: "لا توقف! الأرض بتختفي", f: b => b.crumble(6).pot(1).table()},
    {n: "لكل واحد لونه", h: "كل فنجان على الزر اللي بلونه، بنفس الوقت", f: b => b.colors().pot(1).table()},
    {n: "مربوطين", h: "الحبل بيجمعكم، نطّوا واحد ورا الثاني", r: 1, f: b => b.ground(3).gap(1.9).ground(5).steps(1).ground(3).gap(2).ground(5).flag(-3).steps(1).pot(-1).down(1.4).ground(4).gap(2).ground(4).table()},
    {n: "صينية الميزان", h: "اركبوا كلكم، والصينية بتمشي لوين ما تميلوا", f: b => b.tray(15, 1).table()},
    {n: "طابقين", h: "مصعد، وبعده أكتاف بعض", f: b => b.lift(4).stack(1).down(2).table()},
    {n: "الجسر الملوّن", h: "ألوان، وبعدها بسرعة قبل ما تختفي", f: b => b.colors().crumble(5).pot(1).table()},
    {n: "إيد وحدة", h: "كل اللي تعلمتوه، بمرحلة وحدة", f: b => b.hold().push().crumble(4).tray(10).stack(1).lift(4).table()}
  ];

  function make(lv, n, solo) {
    const b = B(n, solo); b.ground(START(n)); LV[lv].f(b); const L = b.L; if (LV[lv].r) L.rope = ROPE; L.S.push([-1, -9, 1, 40]); L.F = [[1, 0], ...L.F].sort((p, q) => p[0] - q[0]); L.lv = lv;
    L.O.forEach(o => { if (o.t === "btn") o.on = 0; if (o.t === "all") o.on = 0; if (o.t === "door" || o.t === "brg") o.o = 0; if (o.t === "box") { o.x0 = o.x; o.pu = 0; } if (o.t === "lift") { o.y = o.y0; o.c = 0; o.wt = 0; } if (o.t === "crm") { o.s = 0; } if (o.t === "tray") { o.v = 0; o.mi = 0; o.ti = 0; o.c = 0; o.need = n; } });
    return {L, t: 0, fl: 0, win: 0, pot: -1, at: 0, ev: [], P: Array.from({length: n}, (_, i) => mkp(i, 1 + i * .95, 0))};
  }
  const mkp = (i, x, y) => ({i, x, y, vx: 0, vy: 0, on: -1, k: 0, j: 0, jl: 0, jb: 0, cy: 0, f: 1, d: 0});

  // مستطيل الجسم المتحرك الآن، أو null إذا ليس صلباً
  function rect(o) {
    if (o.t === "door") return o.o > .97 ? null : [o.x, o.y + o.h * o.o, o.w, o.h * (1 - o.o)]; if (o.t === "box") return [o.x, o.y, o.w, o.h]; if (o.t === "lift") return [o.x, o.y - .45, o.w, .45]; if (o.t === "brg") return o.o > .5 ? [o.x, o.y - .4, o.w * o.o, .4] : null; if (o.t === "crm") return o.s < .75 ? [o.x, o.y - .45, o.w, .45] : null; if (o.t === "tray") return [o.x, o.y - .4, o.w, .4]; return null;
  }
  const hit = (x, y, r) => x + HW > r[0] + E && x - HW < r[0] + r[2] - E && y + H > r[1] + E && y < r[1] + r[3] - E;
  function near(w, x0, x1) { const A = []; w.L.S.forEach((r, i) => { if (r[0] < x1 && r[0] + r[2] > x0) A.push([r, 100 + i]); }); w.L.O.forEach((o, i) => { const r = rect(o); if (r && r[0] < x1 && r[0] + r[2] > x0) A.push([r, 1000 + i]); }); return A; }

  function moveX(w, p, d, dep = 0) {
    if (abs(d) < 1e-6) return 0; let x = p.x + d; const R = near(w, min(p.x, x) - 1, max(p.x, x) + 1);
    for (const [r] of R) if (!hit(p.x, p.y, r) && hit(x, p.y, r)) x = d > 0 ? min(x, r[0] - HW) : max(x, r[0] + r[2] + HW);
    for (const q of w.P) if (q !== p && !q.d && abs(q.y - p.y) < H - .02 && !(abs(q.x - p.x) < W - .01) && abs(q.x - x) < W) x = d > 0 ? min(x, q.x - W) : max(x, q.x + W);
    if (d > 0 ? x < p.x : x > p.x) x = p.x; const m = x - p.x; p.x = x; if (m && dep < 8) for (const q of w.P) if (q.on === p.i && !q.d) moveX(w, q, m, dep + 1); return m;
  }
  function moveY(w, p, d) {
    let y = p.y + d, on = -1; for (const [r, id] of near(w, p.x - 1, p.x + 1)) if (!hit(p.x, p.y, r) && p.x + HW > r[0] + E && p.x - HW < r[0] + r[2] - E) { const top = r[1] + r[3]; if (d <= 0 && p.y >= top - .02 && y <= top) { if (top > y || on < 0) { y = top; on = id; } } else if (d > 0 && p.y + H <= r[1] + .02 && y + H > r[1]) { y = r[1] - H; p.vy = 0; } }
    for (const q of w.P) if (q !== p && !q.d && abs(q.x - p.x) < W - .01) { if (d <= 0 && p.y >= q.y + H - .03 && y <= q.y + H) { if (q.y + H >= y) { y = q.y + H; on = q.i; } } else if (d > 0 && q.y >= p.y + H - .03 && y + H > q.y) { y = min(y, q.y - H); p.vy = min(p.vy, 0); } }
    p.y = y; return on;
  }
  // الواقفون على جسم، ومن فوقهم
  function riders(w, id) { const R = new Set(); let more = true; while (more) { more = false; for (const p of w.P) if (!p.d && !R.has(p) && (p.on === id || p.on >= 0 && p.on < 100 && R.has(w.P[p.on]))) { R.add(p); more = true; } } return R; }
  const active = (w, o) => { const f = i => w.L.O[i].on; return o.any ? o.b.some(f) : o.b.every(f); };

  function objects(w) {
    const O = w.L.O, n = w.P.length;
    O.forEach((o, i) => {
      if (o.t === "btn") { const was = o.on, d = w.P.some(p => !p.d && (o.c < 0 || p.i === o.c) && p.x + HW * .6 > o.x && p.x - HW * .6 < o.x + o.w && p.y > o.y - .05 && p.y < o.y + .12); if (!(o.latch && was)) o.on = d ? 1 : 0; if (o.on !== was) w.ev.push([o.on ? "on" : "off", o.x, o.y]); }
      else if (o.t === "all") { if (!o.on && o.b.every(k => O[k].on)) { o.on = 1; w.ev.push(["yes", 0, 0]); } }
      else if (o.t === "door") { const a = active(w, o), v = cl(o.o + (a ? 1 : -1) * DT * (o.h > 5 ? 2.6 : 2), 0, 1); if (v < o.o) { const r = [o.x, o.y + o.h * v, o.w, o.h * (1 - v)]; if (w.P.some(p => !p.d && hit(p.x, p.y, r))) return; } o.o = v; }
      else if (o.t === "brg") { if (active(w, o)) o.o = min(1, o.o + DT * .9); }
      else if (o.t === "box") {
        // كل من يدفع باتجاه الصندوق، ومن يدفع خلفه
        const C = []; let edge = o.x, more = true; while (more) { more = false; for (const p of w.P) if (!p.d && !C.includes(p) && p.k & 2 && p.on >= 0 && abs(p.x + HW - edge) < .06 && p.y > o.y - .1 && p.y < o.y + .5) { C.push(p); edge = p.x - HW; more = true; break; } }
        o.pu = C.length; if (C.length >= o.need && o.x + o.w < o.mx - E) { const d = min(2.2 * DT, o.mx - o.x - o.w); if (!w.P.some(p => !p.d && !C.includes(p) && p.x > o.x + o.w && p.x - HW < o.x + o.w + d && p.y < o.y + o.h - .02 && p.y + H > o.y + .02)) { const R = riders(w, 1000 + i); o.x += d; R.forEach(p => { if (p.on === 1000 + i) moveX(w, p, d); }); if (w.t % 14 === 0) w.ev.push(["drag", o.x, o.y]); } }
      }
      else if (o.t === "lift") { const R = riders(w, 1000 + i); const left = w.P.filter(p => p.d || p.x < o.x + o.w + .3 && !(p.y > o.y1 - .3 && !R.has(p) && p.x > o.x + o.w - .3)).length, top = o.y >= o.y1 - E; o.c = R.size; o.need = left; if (!left) return; const up = R.size >= left, d = up ? min(2.1 * DT, o.y1 - o.y) : top && o.wt < 1 ? 0 : max(-2.6 * DT, o.y0 - o.y); o.wt = top && !up ? o.wt + DT : 0; if (!d) return; if (up && o.y + d >= o.y1 - E) w.ev.push(["yes", 0, 0]); o.y += d; R.forEach(p => { p.y += d; }); }
      else if (o.t === "crm") { if (o.s > 0) { o.s += DT; if (o.s > 3.2 && !w.P.some(p => !p.d && hit(p.x, p.y, [o.x, o.y - .45, o.w, .45]))) o.s = 0; } else if (w.P.some(p => p.on === 1000 + i)) { o.s = DT; w.ev.push(["crk", o.x, o.y]); } }
      else if (o.t === "tray") {
        const R = riders(w, 1000 + i), end = o.x1 + o.w, left = w.P.filter(p => p.d || p.x < end - .1 || R.has(p)).length; let a = 0; R.forEach(p => { a += cl((p.x - o.x - o.w / 2) / (o.w / 2), -1, 1); }); a /= max(1, R.size); o.ti += (a - o.ti) * .12; let v = abs(a) < .08 ? 0 : sign(a) * min(3.4, 1 + abs(a) * 5); o.c = R.size; o.need = left;
        o.mi = R.size < left ? o.mi + DT : 0; if (o.mi > 0) v = o.mi > 1.6 ? -3.6 : 0; if (!left) v = 0; o.v += (v - o.v) * .08; const x = cl(o.x + o.v * DT, o.x0, o.x1), d = x - o.x; o.x = x; if (abs(d) < 1e-7) o.v = 0; else R.forEach(p => { if (p.on === 1000 + i) moveX(w, p, d); });
      }
    });
  }

  function spawn(w, p) { const f = w.L.F[w.fl] || w.L.F[0]; let x = f[0] + (p.i % 3) * .95, y = f[1] + .02; for (let g = 0; g < 40; g++) { if (w.P.some(q => q !== p && !q.d && abs(q.x - x) < W && abs(q.y - y) < H)) y += .91; else break; } Object.assign(p, {x, y, vx: 0, vy: 0, on: -1, d: 0}); w.ev.push(["pop", x, y]); }
  function die(w, p) { if (p.d) return; w.ev.push(["die", p.x, p.y, p.i]); w.falls = (w.falls || 0) + 1; if (w.pot === p.i) w.pot = -1; if (w.L.rope) w.P.forEach(q => { q.d = 45; if (w.pot === q.i) w.pot = -1; }); else p.d = 45; }

  function step(w) {
    w.t++; if (w.win) { w.win++; }
    objects(w);
    for (const p of w.P) {
      if (p.d) { if (--p.d <= 0) spawn(w, p); continue; } if (p.j !== p.jl) { p.jl = p.j; p.jb = 9; } else if (p.jb) p.jb--;
      const t = ((p.k & 2 ? 1 : 0) - (p.k & 1 ? 1 : 0)) * SP; if (t) p.f = sign(t); p.vx += cl(t - p.vx, -(p.on >= 0 ? 1.1 : .75), p.on >= 0 ? 1.1 : .75);
      p.cy = p.on >= 0 ? 6 : max(0, p.cy - 1); const cap = w.P.some(q => q.on === p.i && !q.d);
      if (p.jb && p.cy) { p.jb = 0; p.cy = 0; if (cap) w.ev.push(["no", p.x, p.y]); else { p.vy = JV; p.on = -1; w.ev.push(["jump", p.x, p.y, p.i]); } } if (!(p.k & 4) && p.vy > 6) p.vy *= .86;
    }
    // من الأسفل إلى الأعلى حتى يمشي البرج مع بعضه
    for (const p of w.P.slice().sort((a, b) => a.y - b.y || a.i - b.i)) {
      if (p.d) continue; const m = moveX(w, p, p.vx * DT); if (abs(m) < abs(p.vx * DT) * .5) p.vx *= .3; p.vy = max(-22, p.vy - GR * DT); const was = p.on, v = p.vy, on = moveY(w, p, v * DT); if (on >= 0) { if (was < 0 && v < -7) w.ev.push(["land", p.x, p.y, p.i]); p.vy = 0; } p.on = on; if (p.y < FALL) die(w, p);
    }
    if (w.L.rope) for (let it = 0; it < 3; it++) for (let i = 1; i < w.P.length; i++) { const a = w.P[i - 1], b = w.P[i]; if (a.d || b.d) continue; const dx = b.x - a.x, dy = b.y - a.y, l = sqrt(dx * dx + dy * dy); if (l <= ROPE) continue; const c = (l - ROPE) / l, wa = a.on >= 0 ? .12 : 1, wb = b.on >= 0 ? .12 : 1, s = wa + wb, f = (p, k) => { const X = dx * c * k, Y = dy * c * k; moveX(w, p, X); if (abs(Y) > .0005 && p.on < 0) { moveY(w, p, Y); if (sign(Y) !== sign(p.vy)) p.vy *= .8; if (Y > 0) p.vy = max(p.vy, -2); } }; f(a, wa / s); f(b, -wb / s); }
    // الدلّة، نقاط الرجوع، والصينية
    if (w.pot < 0) { const c = w.L.pot; if (c) for (const p of w.P) if (!p.d && abs(p.x - c[0]) < .75 && p.y < c[1] + .9 && p.y + H > c[1] - .1) { w.pot = p.i; w.ev.push(["pot", c[0], c[1]]); break; } }
    for (let i = w.fl + 1; i < w.L.F.length; i++) if (w.P.some(p => !p.d && p.on >= 0 && p.x > w.L.F[i][0] && p.x < w.L.F[i][0] + 4 && abs(p.y - w.L.F[i][1]) < 2.5)) { w.fl = i; w.ev.push(["flag", ...w.L.F[i]]); }
    const t = w.L.tb; w.at = 0; for (const p of w.P) if (!p.d && p.x > t[0] - .3 && p.x < t[0] + t[2] + .3 && p.y > t[1] - .1) w.at++; if (!w.win && w.pot >= 0 && w.at === w.P.length) { w.win = 1; w.ev.push(["win", t[0] + t[2] / 2, t[1]]); }
    return w;
  }

  // ====== لقطة صغيرة للشبكة ======
  const r2 = v => round(v * 1e4) / 1e4, KV = {btn: ["on"], all: ["on"], door: ["o"], brg: ["o"], box: ["x", "pu"], lift: ["y", "c", "need", "wt"], crm: ["s"], tray: ["x", "v", "mi", "ti", "c", "need"]};
  const save = w => ({t: w.t, fl: w.fl, w: w.win, pt: w.pot, fa: w.falls || 0, P: w.P.map(p => [r2(p.x), r2(p.y), r2(p.vx), r2(p.vy), p.on, p.k, p.j, p.jl, p.jb, p.cy, p.f, p.d]), O: w.L.O.map(o => KV[o.t].map(k => r2(o[k])))});
  function restore(w, s) { w.t = s.t; w.fl = s.fl; w.win = s.w; w.pot = s.pt; w.falls = s.fa; s.P.forEach((a, i) => { const p = w.P[i]; if (p) [p.x, p.y, p.vx, p.vy, p.on, p.k, p.j, p.jl, p.jb, p.cy, p.f, p.d] = a; }); s.O.forEach((a, i) => { const o = w.L.O[i]; if (o) KV[o.t].forEach((k, j) => { o[k] = a[j]; }); }); return w; }
  return {LV, make, step, save, restore, rect, W, H, ROPE, DT};
})();
if (typeof module !== "undefined") module.exports = TS;
