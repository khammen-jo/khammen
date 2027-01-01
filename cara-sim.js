// ====== «القافلة»: قوانين المعركة والبوتات. لا يلمس الصفحة، فيعمل كما هو في المتصفح وفي الاختبارات ======
// فريقان يجمعون التمر ويحمّلونه على الجمل الماشي. من يقع ينثر تمره. الدقيقة الأخيرة النقاط دبل
const CS = (() => {
  const {abs, min, max, hypot, sin, cos, atan2, PI, round, random, floor, sign} = Math, DT = 1 / 30, HX = 22, HZ = 13, BX = 19.3, CA = 12, CB = 7.6, RC = .62, CAP = 30, cl = (v, a, b) => v < a ? a : v > b ? b : v;
  // الأبطال: الحياة، السرعة، الضربة العادية (مدى، راحة، ضرر، رمية؟)، ثم قدرتان [اسم، رمز، راحة، مدى]
  const H = {
    bear: {n: "دبدوب", i: "🐻", r: "درع الفريق", hp: 590, sp: 4.5, at: [2, .78, 27, 0], s: [["دعسة", "💥", 8, 3.4], ["درع", "🛡️", 11, 5]], d: "قوي وبطيء. بيدوّخ اللي حوله وبيحمي أصحابه"},
    cat: {n: "بسّة", i: "🐱", r: "خطف سريع", hp: 430, sp: 5.9, at: [1.9, .45, 23, 0], s: [["نقزة", "🐾", 6, 6], ["دوّامة", "🌀", 8, 2.6]], d: "أسرع وحدة. بتنقز عليهم وبتهرب"},
    fox: {n: "ثعلوب", i: "🦊", r: "رامي بعيد", hp: 440, sp: 5.5, at: [7.4, .58, 27, 1], s: [["ثلاث سهام", "🏹", 6, 8], ["زوغان", "💨", 8, 5]], d: "بيضرب من بعيد وبيزوغ لورا"},
    bunny: {n: "أرنوب", i: "🐰", r: "معالج", hp: 450, sp: 5.4, at: [6.6, .6, 18, 1], s: [["دوا", "💚", 9, 4.2], ["نطة سريعة", "⚡", 9, 5]], d: "بيعالج الفريق وبيسرّعهم"},
    dino: {n: "دينو", i: "🦖", r: "نار ونطح", hp: 540, sp: 5, at: [3.1, .55, 19, 2], s: [["نفخة نار", "🔥", 7, 5.2], ["نطحة", "🦏", 9, 7]], d: "بينفخ نار وبينطح اللي قدامه"},
    frog: {n: "ضفدوع", i: "🐸", r: "مصيدة", hp: 500, sp: 5.2, at: [6.3, .6, 20, 1], s: [["لسان", "👅", 8, 8.4], ["وحل", "💧", 10, 6]], d: "بيشدّهم بلسانه وبيعلّقهم بالوحل"}
  }, HK = Object.keys(H);
  // العوائق دوائر متناظرة: الواحة بالنص، صخور، ونخل
  const OB = [[0, 0, 3.1, "w"], [6.9, 0, 1, "r"], [-6.9, 0, 1, "r"], [9.5, 11.9, 1.3, "r"], [-9.5, 11.9, 1.3, "r"], [9.5, -11.9, 1.3, "r"], [-9.5, -11.9, 1.3, "r"], [16.6, 6, .5, "p"], [-16.6, 6, .5, "p"], [16.6, -6, .5, "p"], [-16.6, -6, .5, "p"], [3.9, 3.4, .5, "p"], [-3.9, 3.4, .5, "p"], [3.9, -3.4, .5, "p"], [-3.9, -3.4, .5, "p"], [0, 12.2, .5, "p"], [0, -12.2, .5, "p"]];
  const NEST = [[15.5, 9.8, 0], [-15.5, 9.8, 0], [15.5, -9.8, 0], [-15.5, -9.8, 0], [0, 4.9, 1], [0, -4.9, 1]], camelAt = t => { const a = PI / 2 + t * .17; return [cos(a) * CA, sin(a) * CB, atan2(-sin(a) * CA, cos(a) * CB)]; };

  // حركة واحدة عند صاحب الغرفة وعند الضيف الذي يتوقع مكانه
  function walk(c, x, z) { c.x = cl(x, -HX + .6, HX - .6); c.z = cl(z, -HZ + .6, HZ - .6); for (const o of OB) { const dx = c.x - o[0], dz = c.z - o[1], d = hypot(dx, dz), m = o[2] + RC; if (d < m) { const k = d > .001 ? m / d : 1; c.x = o[0] + (d > .001 ? dx * k : m); c.z = o[1] + dz * k; } } }
  const speed = c => H[c.k].sp * (c.sl > 0 ? .5 : 1) * (c.ha > 0 ? 1.45 : 1) * (c.d > 18 ? .9 : 1);
  function move(c, ix, iz, dt) { if (c.dead > 0 || c.st > 0) return; if (c.ds > 0) { const q = min(dt, c.ds); walk(c, c.x + c.dx * q, c.z + c.dz * q); return; } const l = hypot(ix, iz); if (l < .12) return; const s = speed(c) * min(1, l) * dt / l; walk(c, c.x + ix * s, c.z + iz * s); c.a = atan2(ix, iz); }

  function make(units, secs, diff = 1) {
    const w = {t: 0, T: secs, sc: [0, 0], over: 0, ev: [], C: [], I: [], M: [], B: [], Z: [], id: 1, nx: 0, diff, cm: camelAt(0), frenzy: false};
    units.forEach((u, i) => { const h = H[u.k]; const c = {i, tm: u.tm, k: u.k, bot: !!u.bot, lv: 1, xp: 0, hp: h.hp, mh: h.hp, d: 0, kl: 0, dt: 0, ld: 0, in: {x: 0, z: 0, a: 0, q: 0, w: 0}, lq: 0, lw: 0}; w.C.push(c); home(w, c, i); });
    NEST.forEach((n, i) => w.M.push({i, x: n[0], z: n[1], big: n[2], hp: 0, mh: n[2] ? 300 : 130, re: 1.5, a: 0, cd: 0, tg: -1})); return w;
  }
  function home(w, c) { const s = c.tm ? 1 : -1, n = w.C.filter(q => q.tm === c.tm).indexOf(c); Object.assign(c, {x: s * BX, z: (n - 2) * 1.5, a: -s * PI / 2, cd: 0, c1: 0, c2: 0, st: 0, sl: 0, ha: 0, sh: 0, sht: 0, ds: 0, dead: 0, hit: 9, sp: 0, by: -1}); c.hp = c.mh; }
  const foe = (w, c, r, mob) => { let b = null, m = r; for (const q of w.C) if (q.tm !== c.tm && q.dead <= 0) { const d = hypot(q.x - c.x, q.z - c.z) - RC; if (d < m) { m = d; b = q; } } if (mob && !b) for (const q of w.M) if (q.hp > 0) { const d = hypot(q.x - c.x, q.z - c.z) - .7; if (d < m) { m = d; b = q; } } return b; };
  const power = c => 1 + (c.lv - 1) * .07;
  function grow(w, c, x) { c.xp += x; const need = 14 + c.lv * 10; if (c.xp >= need && c.lv < 7) { c.xp -= need; c.lv++; const k = c.hp / c.mh; c.mh = round(H[c.k].hp * (1 + (c.lv - 1) * .07)); c.hp = c.mh * min(1, k + .2); w.ev.push(["lv", c.i]); } }
  function drop(w, x, z, n) { let g = 0; while (n > 0 && g++ < 10) { const k = min(n, n > 12 ? 5 : 3), a = random() * 6.28, r = .5 + random() * 1.5, o = {x: x, z: z}; walk(o, x + cos(a) * r, z + sin(a) * r); w.I.push({id: w.id++, x: o.x, z: o.z, n: k, at: w.t + .35}); n -= k; } }
  function hurt(w, by, q, dmg, o = {}) {
    if (w.over) return; if (by && by.bot) dmg *= [.55, .8, 1][w.diff]; if (by) dmg *= power(by); dmg = round(dmg);
    if (q.big !== undefined) { if (q.hp <= 0) return; q.hp -= dmg; q.tg = by ? by.i : -1; w.ev.push(["h", -1 - q.i, dmg, by ? by.i : -1]); if (q.hp <= 0) { q.re = q.big ? 24 : 15; drop(w, q.x, q.z, q.big ? 15 : 7); if (by) grow(w, by, q.big ? 10 : 5); w.ev.push(["m", q.i]); } return; }
    if (q.dead > 0 || q.hp <= 0) return; if (q.sh > 0) { const a = min(q.sh, dmg); q.sh -= a; dmg -= a; } q.hp -= dmg; q.hit = 0; if (by) q.by = by.i; if (o.st) q.st = max(q.st, o.st); if (o.sl) q.sl = max(q.sl, o.sl); w.ev.push(["h", q.i, dmg, by ? by.i : -1]);
    if (q.hp <= 0) { q.hp = 0; q.dt++; q.dead = min(9, 4 + (1 - w.T / 240) * 3 + q.lv * .4); q.ds = 0; const k = w.C[q.by]; if (k && k !== q) { k.kl++; grow(w, k, 8); } const n = Math.ceil(q.d * .7); q.d = 0; drop(w, q.x, q.z, n); w.ev.push(["k", q.i, k ? k.i : -1, n]); }
  }
  function area(w, c, x, z, r, dmg, o, cone) { const go = (q, R) => { const dx = q.x - x, dz = q.z - z, d = hypot(dx, dz); if (d > r + R) return; if (cone && d > .8) { let a = atan2(dx, dz) - c.a; a = atan2(sin(a), cos(a)); if (abs(a) > cone) return; } hurt(w, c, q, dmg, o); }; w.C.forEach(q => { if (q.tm !== c.tm && q.dead <= 0) go(q, RC); }); w.M.forEach(q => { if (q.hp > 0) go(q, .7); }); }
  function shoot(w, c, a, v, l, dmg, k, o) { const b = {id: w.id++, x: c.x + sin(a) * .8, z: c.z + cos(a) * .8, vx: sin(a) * v, vz: cos(a) * v, l: l / v, by: c.i, tm: c.tm, dmg, k, o}; w.B.push(b); w.ev.push(["s", b.id, r2(b.x), r2(b.z), r2(b.vx), r2(b.vz), r2(b.l), k]); }
  const r2 = v => round(v * 100) / 100, face = (c, t) => { if (t) c.a = atan2(t.x - c.x, t.z - c.z); }, dash = (c, a, v, t) => { c.dx = sin(a) * v; c.dz = cos(a) * v; c.ds = t; };
  function strike(w, c) { const [r, cd, dm, ty] = H[c.k].at, t = foe(w, c, r, 1); c.cd = cd; face(c, t); w.ev.push(["a", c.i, r2(c.a)]); if (ty === 1) shoot(w, c, c.a, 15, r + .6, dm, c.k); else if (ty === 2) area(w, c, c.x, c.z, r, dm, {}, .6); else if (t) hurt(w, c, t, dm); }
  function skill(w, c, n) {
    const s = H[c.k].s[n], t = foe(w, c, s[3] + 1, 1); c[n ? "c2" : "c1"] = s[2] * (1 - (c.lv - 1) * .03); if (!(n && (c.k === "fox" || c.k === "bunny"))) face(c, t); w.ev.push(["q", c.i, n, r2(c.a), r2(c.x), r2(c.z)]);
    if (c.k === "bear") { if (!n) area(w, c, c.x, c.z, s[3], 46, {st: .9}); else w.C.forEach(q => { if (q.tm === c.tm && q.dead <= 0 && hypot(q.x - c.x, q.z - c.z) < s[3]) { q.sh = q === c ? 150 : 90; q.sht = 4; } }); }
    if (c.k === "cat") { if (!n) { const d = t ? min(s[3], hypot(t.x - c.x, t.z - c.z)) : s[3]; dash(c, c.a, 24, d / 24); c.hitN = {r: 2, dm: 56, o: {}}; } else { c.sp = .75; c.spt = 0; c.ha = max(c.ha, 1.2); } }
    if (c.k === "fox") { if (!n) for (const a of [-.2, 0, .2]) shoot(w, c, c.a + a, 17, s[3], 34, "fox2"); else { const a = t ? atan2(c.x - t.x, c.z - t.z) : c.a; dash(c, a, 20, .25); c.ha = 1.6; } }
    if (c.k === "bunny") { if (!n) w.C.forEach(q => { if (q.tm === c.tm && q.dead <= 0 && hypot(q.x - c.x, q.z - c.z) < s[3]) { q.hp = min(q.mh, q.hp + 120 * power(c)); w.ev.push(["g", q.i]); } }); else { dash(c, c.a, 18, .28); w.C.forEach(q => { if (q.tm === c.tm && q.dead <= 0 && hypot(q.x - c.x, q.z - c.z) < 5) q.ha = 2.6; }); } }
    if (c.k === "dino") { if (!n) area(w, c, c.x, c.z, s[3], 68, {}, .62); else { dash(c, c.a, 20, s[3] / 20); c.hitN = {r: 1.9, dm: 38, o: {st: .7}, all: 1, S: new Set()}; } }
    if (c.k === "frog") { if (!n) shoot(w, c, c.a, 24, s[3], 34, "ton", {pull: 1, st: .35}); else { const d = t ? min(s[3], hypot(t.x - c.x, t.z - c.z)) : 3.5; w.Z.push({x: c.x + sin(c.a) * d, z: c.z + cos(c.a) * d, r: 2.9, t: 4.2, tm: c.tm, by: c.i, k: 0}); w.ev.push(["z", r2(c.x + sin(c.a) * d), r2(c.z + cos(c.a) * d), c.tm]); } }
  }

  function step(w) {
    w.t += DT; if (w.over) return w; w.T -= DT; w.cm = camelAt(w.t); if (!w.frenzy && w.T <= 60) { w.frenzy = true; w.ev.push(["x2"]); }
    for (const c of w.C) {
      for (const k of ["cd", "c1", "c2", "st", "sl", "ha"]) if (c[k] > 0) c[k] = max(0, c[k] - DT); c.hit += DT; if (c.sht > 0 && (c.sht -= DT) <= 0) c.sh = 0;
      if (c.dead > 0) { if ((c.dead -= DT) <= 0) { home(w, c); w.ev.push(["r", c.i]); } c.lq = c.in.q; c.lw = c.in.w; continue; }
      if (c.bot) think(w, c); const I = c.in; if (c.ds > 0) { move(c, 0, 0, DT); c.ds -= DT; if (c.hitN) { const h = c.hitN; if (h.all) w.C.concat(w.M).forEach(q => { if ((q.big !== undefined ? q.hp > 0 : q.tm !== c.tm && q.dead <= 0) && !h.S.has(q) && hypot(q.x - c.x, q.z - c.z) < h.r) { h.S.add(q); hurt(w, c, q, h.dm, h.o); } }); if (c.ds <= 0) { if (!h.all) area(w, c, c.x, c.z, h.r, h.dm, h.o); c.hitN = null; } } } else move(c, I.x, I.z, DT);
      if (c.st <= 0 && c.ds <= 0) { if (I.q !== c.lq) { c.lq = I.q; if (c.c1 <= 0) skill(w, c, 0); } if (I.w !== c.lw) { c.lw = I.w; if (c.c2 <= 0) skill(w, c, 1); } if (I.a && c.cd <= 0) strike(w, c); }
      if (c.sp > 0) { c.sp -= DT; if ((c.spt -= DT) <= 0) { c.spt = .25; area(w, c, c.x, c.z, 2.6, 24, {}); } }
      // الخيمة: علاج لأهلها وحماية من الضيوف الثقلاء
      const s = c.tm ? 1 : -1; if (hypot(c.x - s * BX, c.z) < 3.4) c.hp = min(c.mh, c.hp + c.mh * .28 * DT); else if (hypot(c.x + s * BX, c.z) < 3.4) { c.hot = (c.hot || 0) + DT; if (c.hot > .3) { c.hot = 0; hurt(w, null, c, 34); if (c.dead > 0) continue; } } else if (c.hit > 6) c.hp = min(c.mh, c.hp + c.mh * .025 * DT);
      // التحميل على الجمل
      if (c.d > 0 && c.hit > .8 && c.st <= 0 && hypot(c.x - w.cm[0], c.z - w.cm[1]) < 3.3) { c.ld += DT; while (c.ld > .14 && c.d > 0) { c.ld -= .14; c.d--; w.sc[c.tm] += w.frenzy ? 2 : 1; c.tot = (c.tot || 0) + 1; grow(w, c, .6); } c.lo = 1; } else { c.ld = 0; c.lo = 0; }
    }
    for (let i = 0; i < w.C.length; i++) for (let j = i + 1; j < w.C.length; j++) { const a = w.C[i], b = w.C[j]; if (a.dead > 0 || b.dead > 0 || a.ds > 0 || b.ds > 0) continue; const dx = b.x - a.x, dz = b.z - a.z, d = hypot(dx, dz); if (d < 1.05 && d > .001) { const k = (1.05 - d) * .25 / d; walk(a, a.x - dx * k, a.z - dz * k); walk(b, b.x + dx * k, b.z + dz * k); } }
    for (const b of w.B) { b.x += b.vx * DT; b.z += b.vz * DT; b.l -= DT; if (OB.some(o => o[3] !== "w" && hypot(b.x - o[0], b.z - o[1]) < o[2])) b.l = 0; if (b.l <= 0) continue; const c = w.C[b.by]; let t = w.C.find(q => q.tm !== b.tm && q.dead <= 0 && hypot(q.x - b.x, q.z - b.z) < RC + .35) || w.M.find(q => q.hp > 0 && hypot(q.x - b.x, q.z - b.z) < 1.05); if (!t) continue; b.l = 0; w.ev.push(["x", b.id]); hurt(w, c, t, b.dmg, b.o); if (b.o && b.o.pull && t.big === undefined && t.dead <= 0 && c.dead <= 0) { const d = hypot(t.x - c.x, t.z - c.z), a = atan2(c.x - t.x, c.z - t.z); if (d > 1.6) dash(t, a, 22, (d - 1.4) / 22); t.st = 0; t.sl = 1.1; } } w.B = w.B.filter(b => b.l > 0);
    for (const z of w.Z) { z.t -= DT; z.k -= DT; if (z.k <= 0) { z.k = .5; w.C.forEach(q => { if (q.tm !== z.tm && q.dead <= 0 && hypot(q.x - z.x, q.z - z.z) < z.r) hurt(w, w.C[z.by], q, 9, {sl: .7}); }); } } w.Z = w.Z.filter(z => z.t > 0);
    // الصبّار: يدافع عن مكانه
    for (const m of w.M) { const n = NEST[m.i]; if (m.hp <= 0) { if ((m.re -= DT) <= 0) { m.hp = m.mh; m.x = n[0]; m.z = n[1]; m.tg = -1; } continue; } const t = w.C[m.tg], ok = t && t.dead <= 0 && hypot(t.x - n[0], t.z - n[1]) < 7, gx = ok ? t.x : n[0], gz = ok ? t.z : n[1], d = hypot(gx - m.x, gz - m.z); if (!ok) { m.tg = -1; if (d < .3 && m.hp < m.mh) m.hp = min(m.mh, m.hp + 40 * DT); } if (d > (ok ? 1.5 : .2)) { m.a = atan2(gx - m.x, gz - m.z); const o = {x: m.x, z: m.z}; walk(o, m.x + sin(m.a) * 3.2 * DT, m.z + cos(m.a) * 3.2 * DT); m.x = o.x; m.z = o.z; } m.cd -= DT; if (ok && d < 1.8 && m.cd <= 0) { m.cd = 1.1; hurt(w, null, t, m.big ? 26 : 16); w.ev.push(["b", m.i]); } }
    if ((w.nx -= DT) <= 0) { w.nx = w.frenzy ? 1 : 1.8; if (w.I.length < 22) for (const s of [1, -1]) { const o = {}; for (let g = 0; g < 9; g++) { walk(o, (3 + random() * 14) * s, (random() * 2 - 1) * 11.5); if (abs(hypot(o.x / CA, o.z / CB) - 1) > .12) break; } w.I.push({id: w.id++, x: o.x, z: o.z, n: 2, at: 0}); } }
    w.I = w.I.filter(i => { if (i.at > w.t) return true; for (const c of w.C) if (c.dead <= 0 && c.d < CAP && hypot(c.x - i.x, c.z - i.z) < 1.25) { const n = min(i.n, CAP - c.d); c.d += n; i.n -= n; w.ev.push(["p", c.i, n]); if (!i.n) return false; } return true; });
    if (w.T <= 0) { w.T = 0; w.over = 1; w.ev.push(["end"]); } return w;
  }

  // ====== البوتات ======
  function steer(c, x, z) { let dx = x - c.x, dz = z - c.z; const L = hypot(dx, dz) || 1; dx /= L; dz /= L; for (const o of OB) { const ox = o[0] - c.x, oz = o[1] - c.z, f = ox * dx + oz * dz, R = o[2] + RC + .35; if (f < 0 || f > min(L, R + 2.4)) continue; const s = ox * dz - oz * dx; if (abs(s) < R) { const g = s > 0 ? -1 : 1, d = hypot(ox, oz); const tx = -oz / d * -g, tz = ox / d * -g; const k = cl(1 - (d - R) / 2.4, .35, 1); dx = dx * (1 - k) + tx * k; dz = dz * (1 - k) + tz * k; break; } } const l = hypot(dx, dz) || 1; c.in.x = dx / l; c.in.z = dz / l; }
  function think(w, c) {
    const I = c.in, h = H[c.k], r = h.at[0]; if ((c.th = (c.th || 0) - DT) <= 0) {
      c.th = [.5, .32, .2][w.diff] * (.8 + random() * .5); const low = c.hp < c.mh * (c.low ? .7 : .28); c.low = low; const e = foe(w, c, 9), cm = w.cm, dc = hypot(c.x - cm[0], c.z - cm[1]), full = c.d >= (c.full || 9) || c.d > 0 && w.T < 16 || c.d >= 4 && dc < 5; if (!c.full || !c.d) c.full = 8 + floor(random() * 9); let g = null;
      if (low) g = ["home", (c.tm ? 1 : -1) * BX, 0]; else if (full) g = ["load"]; else if (e && (hypot(e.x - c.x, e.z - c.z) < (e.d > 6 ? 9 : 6) || e.lo)) g = ["foe", e.i]; else { let b = null, m = 1e9; for (const i of w.I) { const d = hypot(i.x - c.x, i.z - c.z) / (1 + i.n * .25) + (w.C.some(q => q !== c && q.bot && q.tm === c.tm && q.gi === i.id) ? 6 : 0); if (d < m) { m = d; b = i; } } for (const q of w.M) if (q.hp > 0) { const d = hypot(q.x - c.x, q.z - c.z) * .75 + (q.big ? 1 : 2.5); if (d < m) { m = d; b = q; } } c.gi = b && b.n ? b.id : 0; if (b) g = b.n ? ["it", b.x, b.z] : ["mob", b.i]; else g = ["load"]; } c.g = g; c.jx = random() - .5; c.jz = random() - .5;
      const d = e ? hypot(e.x - c.x, e.z - c.z) : 99, use = random() < [.35, .6, .9][w.diff]; if (use && e && c.c1 <= 0 && c.k !== "bunny" && d < h.s[0][3]) I.q++; if (c.k === "bunny" && c.c1 <= 0 && w.C.some(q => q.tm === c.tm && q.dead <= 0 && q.hp < q.mh * .65 && hypot(q.x - c.x, q.z - c.z) < 4)) I.q++; if (use && c.c2 <= 0) { if (c.k === "fox" ? e && d < 3 || low && e : c.k === "bunny" ? low && e || e && d < 4 : c.k === "bear" ? e && d < 4 : e && d < h.s[1][3] * .9) I.w++; }
    }
    const g = c.g; I.a = foe(w, c, r, g[0] === "mob" || g[0] === "it") ? 1 : 0; let x = c.x, z = c.z; if (g[0] === "home") { x = g[1]; z = g[2]; } else if (g[0] === "load") { x = w.cm[0] + c.jx * 3; z = w.cm[1] + c.jz * 3; } else if (g[0] === "it") { x = g[1]; z = g[2]; } else { const t = g[0] === "foe" ? w.C[g[1]] : w.M[g[1]], d = hypot(t.x - c.x, t.z - c.z) || 1, k = h.at[3] === 1 ? r * .75 : r * .6; if (d > k) { x = t.x; z = t.z; } else if (h.at[3] === 1 && d < k * .55) { x = c.x - (t.x - c.x); z = c.z - (t.z - c.z); } else { x = c.x + c.jx * 3; z = c.z + c.jz * 3; } }
    if (hypot(x - c.x, z - c.z) < .45) { I.x = I.z = 0; } else steer(c, x, z);
  }

  // ====== لقطة للشبكة: أرقام صحيحة قصيرة ======
  const q = v => round(v * 50), A = c => round(atan2(sin(c.a), cos(c.a)) * 40);
  const save = w => ({t: round(w.t * 1000), T: round(w.T * 10), s: w.sc, o: w.over, C: w.C.map(c => c.dead > 0 ? [0, round(c.dead * 10), c.lv, c.kl, c.dt, c.tot || 0] : [q(c.x), q(c.z), A(c), round(c.hp), c.mh, c.d, (c.st > 0 ? 1 : 0) | (c.sl > 0 ? 2 : 0) | (c.ha > 0 ? 4 : 0) | (c.lo ? 8 : 0) | (c.ds > 0 ? 16 : 0) | (c.sp > 0 ? 32 : 0), round(c.sh), c.lv, round(c.c1 * 10), round(c.c2 * 10), c.kl, c.dt, c.tot || 0]), M: w.M.map(m => m.hp > 0 ? [q(m.x), q(m.z), A(m), round(m.hp)] : 0), I: w.I.map(i => [i.id, q(i.x), q(i.z), i.n])});
  const open = f => ({t: f.t / 1000, T: f.T / 10, sc: f.s, over: f.o, C: f.C.map(a => a.length < 8 ? {dead: a[1] / 10, lv: a[2], kl: a[3], dt: a[4], tot: a[5], x: 0, z: 0, a: 0, hp: 0, mh: 1, d: 0, fl: 0, sh: 0, c1: 0, c2: 0} : {dead: 0, x: a[0] / 50, z: a[1] / 50, a: a[2] / 40, hp: a[3], mh: a[4], d: a[5], fl: a[6], sh: a[7], lv: a[8], c1: a[9] / 10, c2: a[10] / 10, kl: a[11], dt: a[12], tot: a[13]}), M: f.M.map(m => m ? {x: m[0] / 50, z: m[1] / 50, a: m[2] / 40, hp: m[3]} : {hp: 0}), I: f.I.map(i => ({id: i[0], x: i[1] / 50, z: i[2] / 50, n: i[3]}))});
  // لاعب استلم الغرفة: نبني المعركة من آخر لقطة وصلته
  function revive(units, f, diff) { const w = make(units, 1, diff), o = open(f); w.t = o.t; w.T = o.T; w.sc = o.sc.slice(); w.over = o.over; w.frenzy = w.T <= 60; w.cm = camelAt(w.t); w.id = 1e5; w.I = o.I.map(i => ({...i, at: 0})); o.C.forEach((c, i) => { const d = w.C[i]; if (!d) return; d.lv = c.lv; d.kl = c.kl; d.dt = c.dt; d.tot = c.tot; d.mh = round(H[d.k].hp * (1 + (c.lv - 1) * .07)); if (c.dead) d.dead = c.dead; else Object.assign(d, {x: c.x, z: c.z, a: c.a, hp: c.hp, d: c.d, c1: c.c1, c2: c.c2, sh: c.sh, sht: c.sh ? 2 : 0}); }); o.M.forEach((m, i) => { const d = w.M[i]; d.hp = m.hp; if (m.hp) { d.x = m.x; d.z = m.z; } else d.re = 8; }); return w; }
  return {H, HK, OB, NEST, HX, HZ, BX, CA, CB, CAP, DT, RC, make, step, save, open, revive, move, speed, camelAt};
})();
if (typeof module !== "undefined") module.exports = CS;
