// ====== هيصة: ألعاب حفلة ثلاثية الأبعاد ======
// هاتف صاحب الغرفة يحسب كل شيء ويرسل الصورة للباقين. الشخصيات والألعاب من رسمنا.
const $ = id => document.getElementById(id), V = $("view");
const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const msg = t => { $("msg").textContent = t || ""; };
const load = k => { try { return JSON.parse(localStorage.getItem("kh-" + k)); } catch (e) { return null; } };
const keep = (k, v) => { try { localStorage.setItem("kh-" + k, JSON.stringify(v)); } catch (e) {} };
let myId; try { myId = sessionStorage.getItem("id") || Math.random().toString(36).slice(2); sessionStorage.setItem("id", myId); } catch (e) { myId = Math.random().toString(36).slice(2); }
const PRE = "khammen-b-", MAX = 12, COL = ["#ff5a4d", "#2f8df0", "#ffc531", "#35b863", "#a45cf0", "#ff8a2b", "#ff70b5", "#25c6c0", ...COL2];
const HERO = ["سيف", "بدر", "سلمى", "فهد", "ليلى", "حسن", "نور", "زيد", ...NAMES2];
const rnd = (a, b) => a + Math.random() * (b - a), one = a => a[Math.floor(Math.random() * a.length)], cl = (v, a, b) => Math.max(a, Math.min(b, v));
const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const HSET = load("hs") || {}, saveSet = () => keep("hs", {n: G.n, sec: G.sec, off: G.off});
let peer, isHost = false, solo = false, code = "", myName = "", conn = null, retry = null, S = null;
let conns = new Map(), players = [], G = {phase: "lobby", n: HSET.n || 6, sec: HSET.sec || 0, off: Array.isArray(HSET.off) ? HSET.off : [], old: []};

// ====== الألعاب ======
const R0 = 7.7, HX = 7.5, HZ = 12.5, NX = 10, NZ = 16, TS = 1.5, RW = 5.5, SP = 6.7;
const hyp = Math.hypot, tileAt = (x, z) => { const i = Math.floor(x / TS + NX / 2), j = Math.floor(z / TS + NZ / 2); return i < 0 || j < 0 || i >= NX || j >= NZ ? -1 : j * NX + i; };
const tx = t => (t % NX - NX / 2 + .5) * TS, tz = t => (Math.floor(t / NX) - NZ / 2 + .5) * TS;
let W = null, P = [];
const ev = (k, x, y, z, s) => { if (W.ev.length < 40) { const e = [k, +x.toFixed(1), +y.toFixed(1), +z.toFixed(1)]; if (s != null) e.push(+Math.min(1, s).toFixed(2)); W.ev.push(e); } };
const alive = () => P.filter(p => !p.dead && !p.fin);
const out = p => { if (p.dead) return; p.dead = true; p.at = W.t; Live.stat(p, "fall"); ev("o", p.x, Math.max(p.y, -2), p.z); };
const fling = (p, dx, dz, f, up = 3.5, st = .5) => { const d = hyp(dx, dz) || 1; p.vx += dx / d * f; p.vz += dz / d * f; p.vy = Math.max(p.vy, up); p.stun = st; p.g = false; ev("h", p.x, p.y, p.z, f / 12); };
const go = (p, x, z, r = .25) => { const dx = x - p.x, dz = z - p.z, d = hyp(dx, dz); p.ix = d > r ? dx / d : 0; p.iz = d > r ? dz / d : 0; return d; };
const foe = (p, l = alive()) => { let b = null, m = 1e9; l.forEach(q => { if (q === p) return; const d = hyp(q.x - p.x, q.z - p.z); if (d < m) { m = d; b = q; } }); return [b, m]; };
const wander = (p, r) => { if (!p.w || p.wt < W.t) { const a = rnd(0, 6.3), d = Math.sqrt(Math.random()) * r; p.w = [Math.cos(a) * d, Math.sin(a) * d]; p.wt = W.t + rnd(.6, 1.8); } return go(p, p.w[0], p.w[1]); };
const shove = (p, d) => { if (d < 1.35 && Math.random() < .07) p.b = 1; };
const LEN = 100, SLEN = 52, GAPS = [[-19, -21.7], [-48, -50.8], [-74, -76.9]], BARS = [-12, -42, -84], MOV = [[-29, 1.4, 0], [-35, 1.8, 2], [-57, 1.6, 1], [-64, 2, 3], [-88, 1.8, 0], [-94, 2.2, 2]], CHK = [0, -25, -54, -80];
const MG = {
  sumo: {n: "دفشة السدر", i: "🤼", th: "tent", h: "إنتو على سدر المنسف! ادفش الكل برّا، وانتبه، السدر بيصغر.", T: 50, live: 1, f: "c", c: "#f7e9c8", rim: "#c9d1d6",
    step() { W.R = Math.max(2.6, R0 - W.t * .125); },
    bot(p) { const [q, d] = foe(p), r = hyp(p.x, p.z); if (r > W.R - 1) go(p, 0, 0); else if (q) { go(p, q.x, q.z); shove(p, d); } if (Math.random() < .004) p.j = 1; }},
  paint: {n: "لوّن أرضك", i: "🎨", th: "village", h: "امشِ على البلاط ليصير بلونك. الأكثر بلاطاً يفوز.", T: 45, f: "t", wall: 1, c: "#e9e4d6",
    init() { W.tl = Array(NX * NZ).fill("."); },
    step() { alive().forEach(p => { const t = tileAt(p.x, p.z); if (p.g && t >= 0) W.tl[t] = String(p.i); }); P.forEach(p => { p.s = 0; }); W.tl.forEach(c => { if (c !== "." && P[c]) P[c].s++; }); },
    bot(p) { if (p.w == null || p.wt < W.t || go(p, tx(p.w), tz(p.w)) < .4) { let b = 0, m = 1e9; for (let k = 0; k < 14; k++) { const t = Math.floor(Math.random() * NX * NZ), d = hyp(tx(t) - p.x, tz(t) - p.z) + (W.tl[t] === String(p.i) ? 9 : 0); if (d < m) { m = d; b = t; } } p.w = b; p.wt = W.t + 2; } shove(p, foe(p)[1]); }},
  fall: {n: "البلاط الطاير", i: "🧱", th: "petra", h: "كل بلاطة تدوس عليها بتطير. لا توقف مكانك!", T: 60, live: 1, f: "t", c: "#e59a7c",
    init() { W.tl = Array(NX * NZ).fill("."); W.tt = Array(NX * NZ).fill(0); W.nx = 9; },
    step(dt) {
      if (W.t > .4) alive().forEach(p => { const t = tileAt(p.x, p.z); if (p.g && t >= 0 && W.tl[t] === ".") { W.tl[t] = "s"; W.tt[t] = .75; } });
      if (W.t > W.nx) { W.nx = W.t + Math.max(.09, .5 - W.t * .012); const l = W.tl.map((c, i) => c === "." ? i : -1).filter(i => i >= 0); if (l.length) { const t = one(l); W.tl[t] = "s"; W.tt[t] = .8; } }
      W.tt.forEach((v, i) => { if (v > 0 && (W.tt[i] = v - dt) <= 0) { W.tl[i] = "x"; ev("t", tx(i), 0, tz(i)); } });
    },
    bot(p) { const ok = t => t >= 0 && W.tl[t] === "."; if (p.w == null || p.wt < W.t || !ok(p.w)) { let b = -1, m = 1e9; const c = tileAt(p.x, p.z); for (let t = 0; t < NX * NZ; t++) if (ok(t) && t !== c) { let nb = 0; [1, -1, NX, -NX].forEach(q => { if (ok(t + q)) nb++; }); const d = hyp(tx(t) - p.x, tz(t) - p.z) - nb * .28 + Math.random() * .7; if (d < m) { m = d; b = t; } } p.w = b; p.wt = W.t + .5; } if (p.w >= 0) { go(p, tx(p.w), tz(p.w)); const n = tileAt(p.x + p.ix * .75, p.z + p.iz * .75); if (n < 0 || W.tl[n] === "x") p.j = 1; } }},
  laser: {n: "نُط السيخ", i: "🍢", th: "souq", h: "السيخ بيلف وبيسرّع. نُط فوقه قبل ما يوصلك!", T: 60, live: 1, f: "c", c: "#3b8f8a", rim: "#e9c46a",
    init() { W.o = [["L", 0, .45, 0, R0, 1]]; W.w = [1.1]; },
    step(dt) {
      if (W.t > 16 && W.o.length < 2) { W.o.push(["L", 0, .45, 0, R0, W.o[0][5] + 1.5]); W.w.push(-.55); }
      W.o.forEach((o, i) => { const w = i ? -.55 - W.t * .012 : Math.min(2.9, 1.1 + W.t * .045); o[5] += w * dt; const c = Math.cos(o[5]), s = Math.sin(o[5]); if (W.t > 1.2) alive().forEach(p => { if (p.y < .5 && Math.abs(p.x * s - p.z * c) < .34) { out(p); ev("b", p.x, .5, p.z); } }); });
    },
    bot(p) { wander(p, R0 - 1.3); { const r = hyp(p.x, p.z); if (r < 3.6) go(p, p.x * 3 || 2, p.z * 3); } W.o.forEach((o, i) => { const c = Math.cos(o[5]), s = Math.sin(o[5]), w = i ? -.55 : 1.1 + W.t * .045, d = p.z * c - p.x * s, r = p.x * c + p.z * s, v = w * r, t = (Math.abs(d) - .34) / Math.abs(v); if (d * v > 0 && t < .16 && Math.random() < .4) p.j = 1; }); }},
  race: {n: "سباق الحارة", i: "🏁", th: "village", h: "اركض للأمام! نُط عن الفراغات والحواجز، واهرب من عربات البطيخ.", T: 75, race: 1, f: "r", c: "#e3c79a",
    init() { W.len = LEN; W.o = MOV.map(m => ["M", 0, .8, m[0], 1, 0]); },
    step() {
      MOV.forEach((m, i) => { const o = W.o[i]; o[1] = Math.sin(W.t * m[1] + m[2]) * 3.8; alive().forEach(p => { if (Math.abs(p.x - o[1]) < 1.45 && Math.abs(p.z - m[0]) < 1.05 && p.y < 1.5 && p.stun <= 0) fling(p, p.x - o[1], 2.2, 7, 3, .45); }); });
      alive().forEach(p => { BARS.forEach(b => { if (p.y < .5 && Math.abs(p.z - b) < .6) { p.z = b + (p.pz >= b ? .6 : -.6); p.vz = 0; } }); if (p.z < -LEN) { p.fin = true; p.at = W.t; ev("c", p.x, 1, p.z); } CHK.forEach((c, i) => { if (p.z < c && i > p.ck) p.ck = i; }); p.s = Math.round(cl(-p.z / LEN, 0, 1) * 100); });
    },
    bot(p) { const m = MOV.findIndex(m => p.z > m[0] && p.z - m[0] < 3); let x = p.lx = p.lx == null ? rnd(-4, 4) : p.lx; if (m >= 0) x = W.o[m][1] > 0 ? -4.3 : 4.3; go(p, x, p.z - 3); if (GAPS.some(g => p.z - g[0] < .55 && p.z > g[0] - .1) || BARS.some(b => p.z - b < 1.5 && p.z > b)) p.j = 1; if (Math.random() < .012) p.iz = 0; }},
  goal: {n: "كرة المرمى الهارب", i: "⚽", th: "village", h: "فريقان، والمرمى بيتحرك! ادفش الكرة لمرمى الخصم.", T: 60, team: 1, f: "w", wall: 1, c: "#4faf5a",
    init() { W.b = {x: 0, y: .6, z: 0, vx: rnd(-1, 1), vy: 0, vz: 0}; W.g = [0, 0]; W.o = [["B", 0, .6, 0, .62, 0], ["G", 0, 0, -HZ, 0, 0], ["G", 0, 0, HZ, 1, 0]]; },
    step(dt) {
      const b = W.b, g1 = Math.sin(W.t * .6) * 4.3, g2 = Math.sin(W.t * .6 + 2) * 4.3; W.o[1][1] = g1; W.o[2][1] = g2;
      b.vy -= 18 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (b.y < .62) { b.y = .62; b.vy = Math.abs(b.vy) > 1.5 ? -b.vy * .55 : 0; } const f = 1 - .75 * dt; b.vx *= f; b.vz *= f;
      if (Math.abs(b.x) > HX - .6) { b.x = Math.sign(b.x) * (HX - .6); b.vx *= -.8; }
      if (Math.abs(b.z) > HZ - .6) { const up = b.z < 0, gx = up ? g1 : g2; if (Math.abs(b.x - gx) < 2) { W.g[up ? 0 : 1]++; ev("g", b.x, 1, b.z); Object.assign(b, {x: 0, y: 3, z: 0, vx: rnd(-1, 1), vy: 0, vz: 0}); } else { b.z = Math.sign(b.z) * (HZ - .6); b.vz *= -.8; } }
      P.forEach(p => { p.s = W.g[p.tm]; const dx = b.x - p.x, dz = b.z - p.z, d = hyp(dx, dz); if (d < 1.12 && p.y < 1.5) { const k = p.kick > 0 ? 14 : 5.6, n = d || 1; b.vx = dx / n * k + p.vx * .55; b.vz = dz / n * k + p.vz * .55; b.x = p.x + dx / n * 1.13; b.z = p.z + dz / n * 1.13; if (p.kick > 0) { b.vy = 3; p.kick = 0; ev("h", b.x, b.y, b.z); } } });
      W.o[0].splice(1, 3, b.x, b.y, b.z); W.o[0][5] += hyp(b.vx, b.vz) * dt;
    },
    bot(p) { const b = W.b, s = p.tm ? 1 : -1, gx = W.o[p.tm ? 2 : 1][1], k = P.filter(q => q.tm === p.tm).sort((a, c) => hyp(a.x - b.x, a.z - b.z) - hyp(c.x - b.x, c.z - b.z))[0] === p; const dx = b.x - gx, dz = b.z - s * HZ, n = hyp(dx, dz) || 1; if (k) { const d = go(p, b.x + dx / n * .9, b.z + dz / n * .9, .3); if (d < .5) { go(p, b.x, b.z); if (Math.random() < .12) p.b = 1; } } else go(p, b.x * .5 + (p.i - 3) * .9, b.z * .4 - s * 5); }},
  bomb: {n: "القنبلة", i: "💣", th: "desert", h: "معك القنبلة؟ المس غيرك بسرعة. مش معك؟ اهرب!", T: 99, live: 1, f: "w", wall: 1, c: "#d9a05b",
    init() { W.hd = one(P); W.bt = 8; W.ps = .8; },
    step(dt) {
      W.bt -= dt; W.ps -= dt; const l = alive(); if (!l.includes(W.hd)) W.hd = one(l); if (!W.hd) return;
      if (W.ps <= 0) { const [q, d] = foe(W.hd); if (q && d < 1.2) { W.hd = q; W.ps = .7; ev("p", q.x, 1, q.z); } }
      if (W.bt <= 0) { const h = W.hd; ev("b", h.x, .6, h.z); out(h); l.forEach(q => { const d = hyp(q.x - h.x, q.z - h.z); if (q !== h && d < 3) fling(q, q.x - h.x, q.z - h.z, 7); }); W.hd = one(alive()); W.bt = 7; W.ps = 1; }
      W.x = Math.ceil(W.bt);
    },
    bot(p) { if (p === W.hd) { const q = foe(p)[0]; if (q) go(p, q.x, q.z); return; } const h = W.hd; if (!h) return; const dx = p.x - h.x, dz = p.z - h.z, d = hyp(dx, dz); if (d < 6) { let x = p.x + dx / d * 2, z = p.z + dz / d * 2; if (Math.abs(x) > HX - .8) { x = p.x; z += Math.sign(dz || 1) * 2; } if (Math.abs(z) > HZ - .8) { z = p.z; x -= Math.sign(p.x || 1) * 3; } go(p, x, z); if (d < 1.7) shove(p, 1); } else wander(p, 7); }},
  coins: {n: "ذهب السوق", i: "🪙", th: "souq", h: "لمّ أكثر ذهب قبل ما يخلص الوقت. الكبيرة بثلاثة!", T: 35, f: "w", wall: 1, c: "#b5476b",
    init() { W.o = []; W.nx = 0; },
    step() { if (W.t > W.nx && W.o.length < 18) { W.nx = W.t + .22; W.o.push(["C", rnd(-HX + .8, HX - .8), .7, rnd(-HZ + .8, HZ - .8), Math.random() < .16 ? 1.7 : 1, 0]); } alive().forEach(p => { W.o = W.o.filter(o => { if (hyp(o[1] - p.x, o[3] - p.z) > .62 + o[4] * .35 || p.y > 1.6) return true; p.s += o[4] > 1 ? 3 : 1; ev("c", o[1], 1, o[3]); return false; }); }); },
    bot(p) { let b = null, m = 1e9; W.o.forEach(o => { const d = hyp(o[1] - p.x, o[3] - p.z) - (o[4] > 1 ? 2 : 0) + ((p.i * 7 + Math.round(o[1] * 9)) % 5) * .4; if (d < m) { m = d; b = o; } }); if (b) go(p, b[1], b[3], .1); else wander(p, 3); if (Math.random() < .1) p.ix *= .4; shove(p, foe(p)[1]); }},
  cannon: {n: "مدفع رمضان", i: "🌙", th: "desert", h: "المدفع بيصوّب عليك! اهرب من الكرات ولا توقع.", T: 60, live: 1, f: "c", c: "#6d5bb8", rim: "#ffd166",
    init() { W.o = [["K", 0, 0, 0, 1, 0]]; W.nx = 1.6; W.aim = null; },
    step(dt) {
      const k = W.o[0], a = alive(); if (!W.aim && a.length) W.aim = one(a); if (W.aim) { const w = Math.atan2(W.aim.z, W.aim.x); let d = (w - k[5]) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; if (W.nx - W.t > .35) k[5] += cl(d, -5 * dt, 5 * dt); }
      if (W.t > W.nx) { const sp = Math.min(15, 9 + W.t * .13), n = W.t > 12 && Math.random() < .4 ? [-.32, 0, .32] : [0]; n.forEach(o => W.o.push(["S", Math.cos(k[5] + o) * 1.3, .55, Math.sin(k[5] + o) * 1.3, sp, k[5] + o])); ev("k", 0, 1, 0); W.nx = W.t + Math.max(.6, 1.5 - W.t * .022); W.aim = null; }
      W.o = W.o.filter(o => { if (o[0] !== "S") return true; o[1] += Math.cos(o[5]) * o[4] * dt; o[3] += Math.sin(o[5]) * o[4] * dt; let hit = false; alive().forEach(p => { if (!hit && p.y < 1.25 && hyp(p.x - o[1], p.z - o[3]) < .95) { hit = true; fling(p, Math.cos(o[5]), Math.sin(o[5]), 9.5, 4.5, .7); } }); return !hit && hyp(o[1], o[3]) < 17; });
      a.forEach(p => { const d = hyp(p.x, p.z); if (d < 1.35 && p.y < 1.6) { p.x *= 1.35 / (d || 1); p.z *= 1.35 / (d || 1); } });
    },
    bot(p) { const a = Math.atan2(p.z, p.x) + (p.i % 2 ? .5 : -.5); if (!p.w || p.wt < W.t) { p.w = 1; p.wt = W.t + rnd(.4, 1.2); p.sg = Math.random() < .5 ? 1 : -1; } go(p, Math.cos(a + p.sg * .5) * 5, Math.sin(a + p.sg * .5) * 5); W.o.forEach(o => { if (o[0] === "S" && hyp(o[1] - p.x, o[3] - p.z) < 2.6 && Math.random() < .22) p.j = 1; }); if (hyp(p.x, p.z) > R0 - 1) go(p, p.x * .5, p.z * .5); }},
  rain: {n: "مطر البطيخ", i: "🍉", th: "village", h: "شفت ظل على الأرض؟ ابعد، بطيخة نازلة!", T: 60, live: 1, f: "w", wall: 1, c: "#4f8f6b",
    init() { W.o = []; W.nx = .8; },
    step(dt) { if (W.t > W.nx) { W.nx = W.t + Math.max(.1, .5 - W.t * .012); const q = Math.random() < .5 && one(alive()); W.o.push(["R", q ? cl(q.x + rnd(-1, 1), -HX + 1, HX - 1) : rnd(-HX + 1, HX - 1), 0, q ? cl(q.z + rnd(-1, 1), -HZ + 1, HZ - 1) : rnd(-HZ + 1, HZ - 1), 1.6, 0]); } W.o = W.o.filter(o => { o[5] += dt / 1.15; if (o[5] < 1) return true; ev("b", o[1], .4, o[3]); alive().forEach(p => { const d = hyp(p.x - o[1], p.z - o[3]); if (d < 1.6) out(p); else if (d < 2.7) fling(p, p.x - o[1], p.z - o[3], 4, 2, .25); }); return false; }); },
    bot(p) { let fx = 0, fz = 0; W.o.forEach(o => { const dx = p.x - o[1], dz = p.z - o[3], d = hyp(dx, dz); if (d < 2.6 && o[5] > .22 + (p.i % 3) * .13) { fx += dx / (d || 1); fz += (dz || .1) / (d || 1); } }); if (fx || fz) go(p, cl(p.x + fx * 3, -HX + .7, HX - .7), cl(p.z + fz * 3, -HZ + .7, HZ - .7)); else wander(p, 6.5); }},
  statue: {n: "صنم", i: "🗿", th: "petra", h: "اركض وهو مدير ظهره. لما يلتفت، جمّد مكانك!", T: 60, race: 1, f: "r", c: "#e8b98f", wall: 1,
    init() { W.len = SLEN; W.x = "g"; W.nx = 2.6; W.o = [["D", 0, 0, -SLEN - 3.5, 1, 0]]; },
    step(dt) {
      if (W.t > W.nx) { W.x = W.x === "g" ? "r" : "g"; W.nx = W.t + (W.x === "g" ? rnd(1.1, 3) : rnd(1.2, 2.1)); W.rt = W.t; ev(W.x === "r" ? "r" : "n", 0, 1, -SLEN); } W.o[0][5] += ((W.x === "r" ? Math.PI : 0) - W.o[0][5]) * Math.min(1, dt * 12);
      alive().forEach(p => { if (W.x === "r" && W.t - W.rt > .42 && (hyp(p.ix, p.iz) > .25 || hyp(p.vx, p.vz) > 2.2) && p.stun <= 0) { ev("b", p.x, .6, p.z); Object.assign(p, {z: Math.min(0, p.z + 9), vx: 0, vz: 0, stun: .7}); } if (p.z < -W.len) { p.fin = true; p.at = W.t; ev("c", p.x, 1, p.z); } p.s = Math.round(cl(-p.z / W.len, 0, 1) * 100); });
    },
    bot(p) { if (p.lx == null) p.lx = rnd(-4.5, 4.5); if (W.x === "r") { if (p.rr !== W.rt) { p.rr = W.rt; p.dl = Math.random() < .13 ? .8 : rnd(.05, .38); } if (W.t - W.rt > p.dl) { p.ix = p.iz = 0; return; } } else if (W.nx - W.t < .25 && p.i % 2) { p.ix = p.iz = 0; return; } go(p, p.lx, p.z - 3); }},
  hill: {n: "ملك السجادة", i: "👑", th: "tent", h: "خليك على السجادة أطول وقت، وادفش الباقين عنها.", T: 40, f: "w", wall: 1, c: "#d9b27c",
    init() { W.o = [["Z", 0, .03, 0, 2.7, 0]]; W.q = [2, 2]; W.nx = 6; },
    step(dt) { const o = W.o[0], d = hyp(W.q[0] - o[1], W.q[1] - o[3]); if (W.t > W.nx) { W.nx = W.t + rnd(4, 7); W.q = [rnd(-4.3, 4.3), rnd(-9, 9)]; } if (d > .1) { o[1] += (W.q[0] - o[1]) / d * 2.4 * dt; o[3] += (W.q[1] - o[3]) / d * 2.4 * dt; } P.forEach(p => { if (hyp(p.x - o[1], p.z - o[3]) < o[4]) p.hs = (p.hs || 0) + dt; p.s = Math.floor((p.hs || 0) * 10); }); },
    bot(p) { const o = W.o[0], [q, d] = foe(p); if (d < 1.4 && hyp(q.x - o[1], q.z - o[3]) < 2.2) { go(p, q.x, q.z, 0); if (Math.random() < .05) p.b = 1; } else go(p, o[1] + Math.cos(p.i * 2) * .7, o[3] + Math.sin(p.i * 2) * .7); }}
};
// ====== 12 لعبة جديدة ======
const flee = (p, x, z, r = 2) => { const dx = p.x - x, dz = p.z - z, d = hyp(dx, dz) || 1; let a = p.x + dx / d * r, b = p.z + dz / d * r; if (Math.abs(a) > HX - .8) { a = p.x; b += Math.sign(dz || 1) * r; } if (Math.abs(b) > HZ - .8) { b = p.z; a -= Math.sign(p.x || 1) * 3; } go(p, a, b); };
const spot = (m = 1.4) => [rnd(-HX + m, HX - m), rnd(-HZ + m, HZ - m)], CAML = 150, CAMB = [-16, -31, -46, -58, -72, -86, -98, -112, -124, -137], HOT = ["#ff2a1a", "#ff8a2b", "#ffd84a", "#7cc4e8", "#2f62c9"], CLR = ["#e4392f", "#2f7fe0", "#ffc531", "#35b863"];
const barrier = (p, l) => l.forEach(b => { if (p.y < .5 && Math.abs(p.z - b) < .6) { p.z = b + (p.pz >= b ? .6 : -.6); p.vz = 0; } });
const WG = c => [(Math.floor(c / 10) - 3) * 1.85, [3.9, 3.2, 2.6][c % 10]];
Object.assign(MG, {
  chairs: {n: "كراسي موسيقية", i: "🪑", th: "tent", h: "لما توقف الموسيقى، اركض على كرسي! دايماً في كرسي ناقص.", T: 90, live: 1, f: "w", wall: 1, c: "#c98f5a",
    init() { W.x = "g"; W.nx = rnd(3, 5); W.tk = []; },
    step() {
      const l = alive(); if (W.x === "g") { if (W.t < W.nx) return; W.x = "r"; W.lim = W.t + 7; W.rt = W.t; W.tk = []; W.o = []; ev("r", 0, 1, 0); for (let i = 0, g = 0; i < l.length - 1 && g < 400; g++) { const [x, z] = spot(1.6); if (W.o.every(o => hyp(o[1] - x, o[3] - z) > 2.4) && l.every(p => hyp(p.x - x, p.z - z) > 2)) { W.o.push(["H", x, 0, z, i++, rnd(0, 6)]); } } }
      l.forEach(p => { if (p.sit == null && p.stun <= 0) W.o.forEach((o, i) => { if (p.sit == null && !W.tk[i] && p.y < .8 && hyp(p.x - o[1], p.z - o[3]) < .95) { p.sit = i; W.tk[i] = p; ev("c", o[1], 1, o[3]); } }); if (p.sit != null) { const o = W.o[p.sit]; Object.assign(p, {x: o[1], z: o[3], y: .01, vx: 0, vz: 0, vy: 0, k: 0, a: o[5], stun: 0, j: 0, b: 0}); } });
      if (l.filter(p => p.sit != null).length >= W.o.length || W.t > W.lim) { l.forEach(p => { if (p.sit == null) out(p); p.sit = null; p.k = 1; }); W.x = "g"; W.o = []; W.nx = W.t + rnd(2.4, 4.6); }
    },
    bot(p) { if (p.sit != null) return; if (W.x === "g") return wander(p, 6); if (p.rr !== W.rt) { p.rr = W.rt; p.dl = rnd(.25, .95); } if (W.t - W.rt < p.dl) return; let b = null, m = 1e9; W.o.forEach((o, i) => { const d = hyp(o[1] - p.x, o[3] - p.z); if (!W.tk[i] && d < m) { m = d; b = o; } }); if (b) { go(p, b[1], b[3], .1); shove(p, foe(p)[1]); } }},
  flag: {n: "خطف الراية", i: "🚩", th: "desert", h: "فريقان! خذ الراية من النص ووصّلها لقاعدتك. ادفش حاملها لتوقع منه.", T: 75, team: 1, f: "w", wall: 1, c: "#d8b06a",
    init() { W.g = [0, 0]; W.fl = {x: 0, z: 0, by: null, lk: 0}; W.o = [["Q", 0, .03, HZ - 1.9, 0, 0], ["Q", 0, .03, -HZ + 1.9, 1, 0], ["F", 0, 0, 0, 1, 0]]; },
    step() {
      const f = W.fl; P.forEach(p => { p.k = p === f.by ? .84 : 1; p.s = W.g[p.tm]; }); if (f.by && (f.by.dead || f.by.stun > 0)) { f.x = cl(f.x, -HX + 1, HX - 1); f.by = null; f.lk = W.t + .45; }
      if (f.by) { const p = f.by, b = p.tm ? -HZ + 1.9 : HZ - 1.9; f.x = p.x; f.z = p.z; if (hyp(p.x, p.z - b) < 1.9) { W.g[p.tm]++; ev("w", p.x, 1, p.z); Object.assign(f, {x: rnd(-4, 4), z: 0, by: null, lk: W.t + 1}); } }
      else if (W.t > f.lk) alive().forEach(p => { if (!f.by && p.stun <= 0 && p.y < 1.2 && hyp(p.x - f.x, p.z - f.z) < 1.05) { f.by = p; ev("c", p.x, 1, p.z); } });
      const o = W.o[2]; o[1] = f.x; o[2] = f.by ? f.by.y + 1.9 : 0; o[3] = f.z;
    },
    bot(p) { const f = W.fl, h = f.by; if (h === p) { const b = p.tm ? -HZ + 1.9 : HZ - 1.9; const [q, d] = foe(p, alive().filter(q => q === p || q.tm !== p.tm)); go(p, q && d < 2.5 && Math.abs(p.z - b) > 4 ? p.x + Math.sign(p.x - q.x || 1) * 2 : 0, b); } else if (h && h.tm === p.tm) { const [q, d] = foe(h, alive().filter(q => q === h || q.tm !== p.tm)); if (q) { go(p, q.x, q.z); if (hyp(q.x - p.x, q.z - p.z) < 1.4) shove(p, d < 3 ? 1 : 9); } } else { const d = go(p, f.x + (p.i % 3 - 1) * .5, f.z, .1); if (h) shove(p, d); } }},
  zombie: {n: "العدوى", i: "🧟", th: "petra", h: "واحد معدي بيلحق الكل، واللي بينمسك بيصير معدي زيه. اصمد أطول وقت!", T: 60, f: "w", wall: 1, c: "#8a7f9a", top: 1.5,
    init() { P.forEach(p => { p.sv = 0; p.ct = 0; }); this.pick(); },
    pick() { const l = alive(); W.zt = W.t + 2.2; l.forEach(p => { p.zb = 0; }); mix(l).sort((a, b) => (a.zn || 0) - (b.zn || 0)).slice(0, l.length > 6 ? 2 : 1).forEach(p => { p.zb = 1; p.zn = (p.zn || 0) + 1; }); ev("r", 0, 1, 0); },
    step(dt) {
      const l = alive(), hm = l.filter(p => !p.zb), zs = l.filter(p => p.zb); zs.forEach(z => { z.k = W.t < W.zt ? 0 : Math.min(1.12, .94 + (W.t - W.zt) * .008); if (W.t > W.zt && z.stun <= 0) hm.forEach(p => { if (!p.zb && hyp(p.x - z.x, p.z - z.z) < 1.25 && Math.abs(p.y - z.y) < 1) { p.zb = 1; z.ct++; p.stun = .5; ev("o", p.x, 1, p.z); } }); });
      l.forEach(p => { if (!p.zb) p.sv += dt; p.s = Math.floor(p.sv) + p.ct * 5; }); W.o = l.filter(p => p.zb).map(p => ["I", p.x, p.y + 4, p.z, p.i, 0]); W.x = l.filter(p => !p.zb).length; if (!W.x || !zs.length) { if (W.t > TIME() - 8 || l.length < 2) W.done = 1; else this.pick(); }
    },
    bot(p) { const l = alive(); if (p.zb) { const q = foe(p, l.filter(q => q === p || !q.zb))[0]; if (q) go(p, q.x, q.z); return; } const [q, d] = foe(p, l.filter(q => q === p || q.zb)); if (q && d < 6) { flee(p, q.x, q.z); if (d < 1.8) shove(p, 1); } else wander(p, 7); }},
  camel: {n: "سباق الهجن", i: "🐪", th: "desert", h: "اضغط «أسرع» ليطير جملك، بس لا تكثر، الجمل بيتعب! ونُط عن الحواجز.", T: 60, race: 1, f: "r", c: "#e0bd84", L: CAML, bars: CAMB, btn: "أسرع", ride: 1, wall: 1,
    init() { W.len = CAML; P.forEach(p => { p.en = 1; }); },
    act(p) { if (p.tr > 0) return; p.en -= .3; p.bo = .9; if (p.en < 0) { p.en = 0; p.tr = 1.6; ev("n", p.x, 1, p.z); } },
    step(dt) { P.forEach(p => { p.en = Math.min(1, p.en + dt * .17); p.bo = (p.bo || 0) - dt; p.tr = (p.tr || 0) - dt; p.k = p.tr > 0 ? .55 : p.bo > 0 ? 1.55 : 1; if (!p.fin && !p.dead) { barrier(p, CAMB); if (p.z < -CAML) { p.fin = true; p.at = W.t; ev("c", p.x, 1, p.z); } } p.s = Math.round(cl(-p.z / CAML, 0, 1) * 100); }); W.o = P.map(p => ["E", p.x, p.y, p.z, p.i, p.a]); },
    bot(p) { if (p.lx == null) p.lx = (p.i - 3.5) * 1.25; go(p, p.lx, p.z - 3); if (CAMB.some(b => p.z - b < 1.7 && p.z > b) && Math.random() < .5) p.j = 1; if (p.en > .45 + p.i % 3 * .15 && Math.random() < .02) p.b = 1; }},
  color: {n: "اللون الصح", i: "🌈", th: "souq", h: "بنقلك لون، اركض عليه بسرعة! باقي الأرض بتوقع.", T: 90, live: 1, f: "t", c: "#e9e4d6",
    init() { W.tl = Array(NX * NZ).fill("."); W.n = 0; this.lay(); W.x = 0; W.nx = 2; },
    lay() { const w = 5, h = 8, c = mix(Array.from({length: w * h}, (_, i) => i % 4)); W.tl = W.tl.map((_, t) => "abcd"[c[Math.floor(Math.floor(t / NX) / 2) * w + Math.floor(t % NX / 2)]]); },
    step() {
      if (W.t < W.nx) return; if (!W.x) { W.x = 1 + Math.floor(Math.random() * 4); W.rt = W.t; const k = "abcd"[W.x - 1], keepN = Math.max(2, 9 - W.n), bl = {}; W.tl.forEach((c, t) => { if (c === k) { const b = Math.floor(Math.floor(t / NX) / 2) * 5 + Math.floor(t % NX / 2); (bl[b] = bl[b] || []).push(t); } }); mix(Object.values(bl)).slice(keepN).flat().forEach(t => { W.tl[t] = one([..."abcd"].filter(c => c !== k)); }); W.nx = W.t + Math.max(1.5, 3.7 - W.n * .24); ev("r", 0, 1, 0); }
      else if (W.x > 0) { const k = "abcd"[W.x - 1]; W.tl = W.tl.map(c => c === k ? c : "x"); W.x = -W.x; W.nx = W.t + 1.5; ev("b", 0, -3, 0); } else { W.x = 0; W.n++; this.lay(); W.nx = W.t + 1; }
    },
    bot(p) { if (!W.x) return wander(p, 5); if (p.rr !== W.rt) { p.rr = W.rt; p.dl = rnd(.2, .8) + (Math.random() < .07 ? 1.6 : 0); const k = "abcd"[Math.abs(W.x) - 1]; let m = 1e9; W.tl.forEach((c, t) => { if (c !== k) return; const d = hyp(tx(t) - p.x, tz(t) - p.z) + Math.random() * 1.5; if (d < m) { m = d; p.w = t; } }); } if (W.t - W.rt > p.dl && typeof p.w === "number") go(p, tx(p.w), tz(p.w), .3); }},
  lava: {n: "الأرض نار", i: "🌋", th: "petra", h: "البلاط اللي بيولّع رح يصير نار! اهرب منه أو نُط فوقه.", T: 60, live: 1, f: "t", c: "#b98d74", wall: 1,
    init() { W.tl = Array(NX * NZ).fill("."); W.tt = Array(NX * NZ).fill(0); W.nx = 1.4; },
    step(dt) {
      if (W.t > W.nx) { W.nx = W.t + Math.max(1, 2.5 - W.t * .03); const k = Math.floor(Math.random() * 5), q = Math.floor(Math.random() * 3), X = rnd(0, NX), Z = rnd(0, NZ), r = rnd(2.5, 4.5); W.tl.forEach((c, t) => { const i = t % NX, j = Math.floor(t / NX); if (c === "." && [j % 3 !== q, i % 3 !== q, (i + j) % 2 === q % 2, hyp(i - X, j - Z) < r, Math.random() < Math.min(.55, .25 + W.t * .006)][k]) { W.tl[t] = "s"; W.tt[t] = Math.max(.75, 1.25 - W.t * .008); } }); ev("n", 0, 1, 0); }
      W.tt.forEach((v, i) => { if (v > 0 && (W.tt[i] = v - dt) <= 0) { if (W.tl[i] === "s") { W.tl[i] = "v"; W.tt[i] = 1; } else W.tl[i] = "."; } });
      alive().forEach(p => { const t = tileAt(p.x, p.z); if (p.g && t >= 0 && W.tl[t] === "v") { ev("b", p.x, .4, p.z); out(p); } });
    },
    bot(p) { const c = tileAt(p.x, p.z), ok = t => t >= 0 && W.tl[t] === "."; if (ok(c)) { if (p.wt < W.t || p.wt == null) { p.wt = W.t + rnd(.5, 1.5); p.w = null; } p.ix *= .5; p.iz *= .5; const n = tileAt(p.x + p.ix, p.z + p.iz); if (!ok(n)) p.ix = p.iz = 0; return; } if (W.tl[c] === "s" && W.tt[c] > .95 - p.i % 4 * .12) return; let b = -1, m = 1e9; for (let t = 0; t < NX * NZ; t++) if (ok(t)) { const d = hyp(tx(t) - p.x, tz(t) - p.z); if (d < m) { m = d; b = t; } } if (b >= 0) go(p, tx(b), tz(b), .1); else if (Math.random() < .1) p.j = 1; if (W.tl[tileAt(p.x + p.ix, p.z + p.iz)] === "v") p.j = 1; }},
  balloon: {n: "حرب البالونات", i: "🎈", th: "village", h: "معك 3 بالونات. كل دفشة بتفقع وحدة! آخر واحد معه بالون بيفوز.", T: 75, live: 1, show: 1, f: "w", wall: 1, c: "#6fb7c9", top: 1.9,
    init() { P.forEach(p => { p.s = 3; p.im = 0; }); }, hit(p, q) { if (W.t < q.im) return; q.im = W.t + 1.8; q.s--; ev("b", q.x, 3.5, q.z); if (q.s <= 0) out(q); },
    step() { W.o = alive().map(p => ["U", p.x, p.y + 3.9, p.z, p.s * 20 + p.i, 0]); },
    bot(p) { const [q, d] = foe(p); if (!q) return; if (p.cool > .15 && d < 3) flee(p, q.x, q.z); else go(p, q.x, q.z); if (d < 1.7 && Math.random() < .035) p.b = 1; }},
  tomato: {n: "حرب البندورة", i: "🍅", th: "souq", h: "اضغط «ارمِ» وصيب غيرك. كل إصابة بنقطة!", T: 50, f: "w", wall: 1, c: "#d9c08a", btn: "ارمِ", aim: 13,
    init() { W.sh = []; W.n = 0; }, act(p, fx, fz) { p.cool = .5; W.sh.push({x: p.x + fx * .8, z: p.z + fz * .8, fx, fz, y: 1.5, p, n: W.n = (W.n + 1) % 1000, t: 0}); ev("j", p.x, 1, p.z); },
    step(dt) { W.sh = W.sh.filter(s => { s.x += s.fx * 15 * dt; s.z += s.fz * 15 * dt; s.t += dt; let hit = false; alive().forEach(q => { if (!hit && q !== s.p && q.y < 1.6 && hyp(q.x - s.x, q.z - s.z) < .85) { hit = true; s.p.s++; ev("q", s.x, 1.3, s.z); if (q.stun <= -.4) fling(q, s.fx, s.fz, 5, 2, .3); } }); if (!hit && (Math.abs(s.x) > HX || Math.abs(s.z) > HZ)) { hit = true; ev("q", s.x, 1, s.z); } return !hit; }); W.o = W.sh.map(s => ["T", s.x, s.y, s.z, s.n, s.t * 9]); },
    bot(p) { const [q, d] = foe(p); if (!q) return; if (d < 3.5) flee(p, q.x, q.z); else if (d > 7) go(p, q.x, q.z); else wander(p, 6); if (Math.random() < .02) { p.a = Math.atan2(q.x - p.x, q.z - p.z) + rnd(-.16, .16); p.b = 1; } }},
  wall: {n: "الحيط الماشي", i: "🚧", th: "village", h: "الحيطان جاية عليك! مرّ من الفتحة، والحيط الواطي نُط فوقه.", T: 60, live: 1, f: "w", edge: 1, c: "#7aa35a",
    init() { W.ws = []; W.nx = .8; },
    step(dt) {
      if (W.t > W.nx) { W.nx = W.t + Math.max(1.25, 2.9 - W.t * .032); const low = W.t > 6 && Math.random() < .3; W.ws.push({z: -HZ - 1, c: low ? 900 : Math.floor(Math.random() * 7) * 10 + (W.t < 14 ? 0 : W.t < 32 ? 1 : 2), v: Math.min(9.5, 5 + W.t * .09)}); ev("k", 0, 1, 0); }
      W.ws.forEach(w => { w.z += w.v * dt; const [g, s] = WG(w.c); alive().forEach(p => { if (Math.abs(p.z - w.z - .25) < .55 && p.y > -.5 && (w.c >= 900 ? p.y < .85 : Math.abs(p.x - g) > s / 2 - .3)) { p.z = w.z + .8; p.vz = Math.max(p.vz, w.v); } }); }); W.ws = W.ws.filter(w => w.z < HZ + 5); W.o = W.ws.map(w => ["Y", 0, w.z > HZ + .5 ? -(w.z - HZ) * 2 : 0, w.z, w.c, 0]);
    },
    bot(p) { const w = W.ws.filter(w => w.z < p.z + .3).sort((a, b) => b.z - a.z)[0]; if (!w || p.z - w.z > 5.5 + p.i % 4 * 1.6) { wander(p, 4); if (p.z > 6) p.iz = -1; return; } if (w.c >= 900) { go(p, p.x, 1); if (p.z - w.z < 1.75 && p.z > w.z && Math.random() < .55) p.j = 1; } else { const g = WG(w.c)[0]; go(p, g + (p.i % 3 - 1) * .3, Math.min(p.z, 6), .2); if (Math.abs(p.x - g) > 1) p.iz = Math.max(p.iz, .25); } }},
  chicken: {n: "هوش الجاج", i: "🐔", th: "village", h: "الجاج فلت! امسك أكثر عدد. الذهبية بثلاثة.", T: 45, f: "w", wall: 1, c: "#86b05c",
    init() { W.ck = Array.from({length: 8}, (_, n) => { const [x, z] = spot(); return {x, z, a: 0, n, g: n === 0, w: spot(), wt: 0}; }); },
    step(dt) {
      W.ck.forEach(c => {
        let b = null, m = 3.8; alive().forEach(p => { const d = hyp(p.x - c.x, p.z - c.z); if (d < m) { m = d; b = p; } });
        if (b && m < .95 && b.y < 1.4) { b.s += c.g ? 3 : 1; ev("c", c.x, .6, c.z); [c.x, c.z] = spot(); for (let i = 0; i < 12 && alive().some(p => hyp(p.x - c.x, p.z - c.z) < 5); i++) [c.x, c.z] = spot(); return; }
        if (c.wt < W.t) { c.w = spot(); c.wt = W.t + rnd(1, 3); } let dx = b ? c.x - b.x : c.w[0] - c.x, dz = b ? c.z - b.z : c.w[1] - c.z, n = hyp(dx, dz) || 1; dx /= n; dz /= n; if (b) { const z = Math.sin(W.t * 5 + c.n * 2) * .7; [dx, dz] = [dx - dz * z - c.x / HX * .7, dz + dx * z - c.z / HZ * .7]; n = hyp(dx, dz) || 1; dx /= n; dz /= n; } const v = b ? c.g ? 6.1 : 5.1 : 1.6; c.x = cl(c.x + dx * v * dt, -HX + .6, HX - .6); c.z = cl(c.z + dz * v * dt, -HZ + .6, HZ - .6); let q = (Math.atan2(dx, dz) - c.a) % 6.2832; if (q > Math.PI) q -= 6.2832; if (q < -Math.PI) q += 6.2832; c.a += q * Math.min(1, dt * 9);
      }); W.o = W.ck.map(c => ["N", c.x, 0, c.z, (c.g ? 100 : 0) + c.n, c.a]);
    },
    bot(p) { let b = null, m = 1e9; W.ck.forEach(c => { const d = hyp(c.x - p.x, c.z - p.z) - (c.g ? 2 : 0) + (p.i * 5 + c.n * 3) % 7 * .7; if (d < m) { m = d; b = c; } }); if (b) go(p, b.x, b.z, .1); if (Math.random() < .25) p.ix *= .3; }},
  bull: {n: "الثور الهايج", i: "🐂", th: "desert", h: "الخط الأحمر يعني الثور جاي! ابعد عن طريقه.", T: 60, live: 1, f: "w", wall: 1, c: "#d6a868",
    init() { W.bs = [{x: 0, z: -HZ + 3, a: 0, st: 0, t: 1.6}]; },
    step(dt) {
      if (W.t > 20 && W.bs.length < 2) W.bs.push({x: 0, z: HZ - 3, a: Math.PI, st: 0, t: 1.4});
      W.bs.forEach(b => {
        b.t -= dt; if (b.st === 0) { const l = alive(); if (!b.q || b.q.dead) b.q = one(l); if (b.q && b.t > .28) { let d = (Math.atan2(b.q.x - b.x, b.q.z - b.z) - b.a) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; b.a += cl(d, -6 * dt, 6 * dt); } if (b.t <= 0) { b.st = 1; b.v = Math.min(17, 11 + W.t * .1); ev("k", b.x, 1, b.z); } }
        else if (b.st === 1) { b.x += Math.sin(b.a) * b.v * dt; b.z += Math.cos(b.a) * b.v * dt; if (Math.abs(b.x) > HX - 1.3 || Math.abs(b.z) > HZ - 1.3) { b.x = cl(b.x, -HX + 1.3, HX - 1.3); b.z = cl(b.z, -HZ + 1.3, HZ - 1.3); b.st = 0; b.q = null; b.t = Math.max(.75, 1.5 - W.t * .012); ev("h", b.x, 1, b.z); } }
        alive().forEach(p => { const dx = p.x - b.x, dz = p.z - b.z, d = hyp(dx, dz); if (p.y > 1.15 || d > 1.5) return; if (b.st === 1) { ev("b", p.x, 1, p.z); out(p); } else fling(p, dx, dz, 7, 3, .4); });
      }); W.o = W.bs.flatMap((b, i) => [["X", b.x, 0, b.z, i, b.a], ["V", b.x, b.st === 0 ? .05 : -9, b.z, i, b.a]]);
    },
    bot(p) { let mv = false; W.bs.forEach(b => { const s = Math.sin(b.a), c = Math.cos(b.a), dx = p.x - b.x, dz = p.z - b.z, f = dx * s + dz * c, r = dx * c - dz * s; if (!mv && f > -1 && Math.abs(r) < 2 && (b.st === 1 || b.t < .55 - p.i % 4 * .09)) { const q = r >= 0 ? 1 : -1; let x = p.x + c * q * 3, z = p.z - s * q * 3; if (Math.abs(x) > HX - .6) x = p.x - c * q * 3; if (Math.abs(z) > HZ - .6) z = p.z + s * q * 3; go(p, x, z); mv = true; } else if (hyp(dx, dz) < 3) { flee(p, b.x, b.z); mv = true; } }); if (!mv) wander(p, 7); }},
  mansaf: {n: "وصّل المنسف", i: "🍛", th: "tent", h: "خذ سدر من المطبخ بالنص ووصّله للطاولة. إذا اندفشت بيوقع منك!", T: 50, f: "w", wall: 1, c: "#b9794d", top: 1.2,
    init() { W.tb = [[-4, -9], [4, 9]]; P.forEach(p => { p.ca = 0; }); },
    step() { alive().forEach(p => { if (p.ca && p.stun > 0) { p.ca = 0; ev("q", p.x, 1, p.z); } p.k = p.ca ? .86 : 1; if (p.stun > 0) return; if (!p.ca && hyp(p.x, p.z) < 1.9) { p.ca = 1; ev("n", p.x, 1, p.z); } if (p.ca) W.tb.forEach((t, i) => { if (p.ca && hyp(p.x - t[0], p.z - t[1]) < 1.75) { p.ca = 0; p.s++; ev("c", t[0], 1.4, t[1]); W.tc = W.tc || [0, 0]; if (++W.tc[i] % 2 === 0) do W.tb[i] = spot(2); while (hyp(...W.tb[i]) < 6 || hyp(W.tb[0][0] - W.tb[1][0], W.tb[0][1] - W.tb[1][1]) < 6); } }); });
      W.o = [["Q", 0, .03, 0, 2, 0], ...W.tb.map((t, i) => ["O", t[0], 0, t[1], i, 0]), ...alive().filter(p => p.ca).map(p => ["J", p.x, p.y + 3.55, p.z, p.i, 0])]; },
    bot(p) { if (!p.ca) go(p, 0, 0, .3); else { const [a, b] = W.tb, t = hyp(a[0] - p.x, a[1] - p.z) + p.i % 3 < hyp(b[0] - p.x, b[1] - p.z) + 1 ? a : b; go(p, t[0], t[1], .3); } const [q, d] = foe(p); if (q && q.ca && d < 1.4 && !p.ca) shove(p, d); }}
});
Object.assign(MG, MORE); Object.assign(MG.race, {L: LEN, gaps: GAPS, bars: BARS}); Object.assign(MG.statue, {L: SLEN});
const TIME = () => Surv.on() ? MG[W.k].T : G.sec || MG[W.k].T;
const KEYS = Object.keys(MG);

// ====== المحاكاة عند صاحب الغرفة ======
function ground(x, z) {
  const f = MG[W.k].f; if (MG[W.k].gy) return MG[W.k].gy(x, z); if (f === "c") return hyp(x, z) < W.R + .25 ? 0 : -99; if (f === "t") { const t = tileAt(x, z); return t < 0 || W.tl[t] === "x" ? -99 : 0; }
  if (f === "r") return Math.abs(x) > RW || (MG[W.k].gaps || []).some(g => z < g[0] && z > g[1]) ? -99 : 0; return MG[W.k].edge && (Math.abs(x) > HX + .2 || Math.abs(z) > HZ + .2) ? -99 : 0;
}
function build(k) {
  const m = MG[k], on = players.filter(p => p.on); W = {k, t: 0, R: R0, o: [], ev: [], tl: null, x: ""};
  const n = on.length, sh = mix(on.map((_, i) => i));
  P = on.map((q, i) => { const s = sh.indexOf(i), a = s / n * 6.283, r = m.f === "c" ? 5 : 5.2; const o = {q, id: q.id, bot: q.bot, i, tm: s % 2, x: m.race ? (s - (n - 1) / 2) * 1.3 : Math.cos(a) * r, y: 0, z: m.race ? 0 : Math.sin(a) * r * (m.f === "c" ? 1 : 1.6), vx: 0, vy: 0, vz: 0, ix: 0, iz: 0, j: 0, b: 0, a: 0, stun: 0, cool: 0, kick: 0, g: true, dead: false, fin: false, s: 0, at: 0, ck: 0}; o.a = m.race ? Math.PI : Math.atan2(-o.x, -o.z); if (m.team) { o.z = (o.tm ? -1 : 1) * rnd(3, 8); o.a = o.tm ? 0 : Math.PI; } return o; });
  if (Surv.on()) Surv.seat(P); if (m.init) m.init();
}
function step(dt) {
  const m = MG[W.k]; W.t += dt; m.step(dt);
  alive().forEach(p => {
    if (p.bot) { p.j = p.b = 0; m.bot(p); Live.brain(p, m, dt); }
    p.stun -= dt; p.cool -= dt; p.kick -= dt; p.pz = p.z; const il = hyp(p.ix, p.iz), k = il > 1 ? 1 / il : 1, sp = (p.bot ? Live.pace(p) : p === W.hd ? 7.4 : SP) * (p.k == null ? 1 : p.k);
    const a = Math.min(1, dt * (m.car ? p.stun > 0 ? .8 : 2.3 : p.dv ? 1.2 : p.stun > 0 ? 1.4 : p.g ? 13 : 5)), wx = p.stun > 0 ? 0 : p.ix * k * sp, wz = p.stun > 0 ? 0 : p.iz * k * sp; p.vx += (wx - p.vx) * a; p.vz += (wz - p.vz) * a;
    if (il > .15 && p.stun <= 0) { const w = Math.atan2(p.ix, p.iz); let d = (w - p.a) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; p.a += d * Math.min(1, dt * 16); }
    p.air = p.g ? 0 : (p.air || 0) + dt;
    if (p.j) { if (p.k === 0 || m.nj) p.j = 0; else if ((p.g || p.air < .1 && p.vy <= 0 && p.y > -.4) && p.stun <= 0) { Live.stat(p, "jump"); p.vy = 7.4; p.g = false; p.air = 1; p.dv = 0; ev("j", p.x, p.y, p.z); p.j = 0; }
      // نطّة ثانية بالهوا = انزلاق للأمام
      else if (!p.g && !p.dv && !p.bot && p.stun <= 0 && p.y > .35 && (p.vy > -3.5 || p.y > 1.1)) { p.dv = 1; p.j = 0; p.vy = Math.max(p.vy, 2.6); const w = il > .15 ? Math.atan2(p.ix, p.iz) : p.a; p.a = w; p.vx += Math.sin(w) * 6; p.vz += Math.cos(w) * 6; ev("p", p.x, p.y, p.z); } else if ((p.jt = (p.jt || 0) + dt) > .15) { p.j = 0; p.jt = 0; } }
    if (p.b) {
      p.b = 0; if (p.cool <= 0 && p.stun <= 0 && p.k !== 0) {
        p.cool = .7; p.kick = .3; const tgt = W.k === "goal" && hyp(W.b.x - p.x, W.b.z - p.z) < 2.6 ? W.b : (q => q[0] && q[1] < (m.aim || 3) && (!m.team || q[0].tm !== p.tm) ? q[0] : null)(foe(p)); if (tgt && !p.bot) p.a = Math.atan2(tgt.x - p.x, tgt.z - p.z); const fx = Math.sin(p.a), fz = Math.cos(p.a); if (m.act) { p.pl = (p.pl || 0) + 1; m.act(p, fx, fz); } else { p.vx += fx * 4.5; p.vz += fz * 4.5; ev("p", p.x + fx, .7, p.z + fz);
        alive().forEach(q => { const dx = q.x - p.x, dz = q.z - p.z, d = hyp(dx, dz); if (q !== p && !(m.team && q.tm === p.tm) && d < 2.1 && Math.abs(q.y - p.y) < 1.2 && (dx * fx + dz * fz) / (d || 1) > .25) { fling(q, dx + fx, dz + fz, 10); q.gr = p; q.gt = W.t + 6; Live.stat(p, "push"); Live.stat(q, "hurt"); if (q.bot && Math.random() < .16) ev("z", q.i, one([1, 3]), 0); if (p.bot && Math.random() < .1) ev("z", p.i, one([0, 4]), 0); if (m.hit) m.hit(p, q); } }); }
      }
    }
    p.vy -= 21 * dt; Live.stat(p, "dist", hyp(p.vx, p.vz) * dt); p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    if (m.wall) { const hz = m.race ? 999 : m.f === "t" ? 12.4 : HZ; p.x = cl(p.x, -(m.race ? RW - .3 : HX - .5), m.race ? RW - .3 : HX - .5); p.z = cl(p.z, -hz + .5, hz - .5); } if (m.race && p.z > 1.5) p.z = 1.5;
    const g = ground(p.x, p.z); if (p.vy <= 0 && p.y <= g && p.y > -.55) { p.y = g; p.vy = 0; p.g = true; if (p.dv) { p.dv = 0; p.stun = Math.max(p.stun, .24); } } else if (p.y > .02 || g < 0) p.g = false;
    if (p.y < -5) { if (m.race) Object.assign(p, {x: rnd(-2, 2), y: 1.5, z: CHK[p.ck], vx: 0, vy: 0, vz: 0, stun: .3}); else if (m.live) out(p); else Object.assign(p, {x: 0, y: 3, z: 0, vx: 0, vy: 0, vz: 0}); }
  });
  const l = alive(); for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = l[i], b = l[j], dx = b.x - a.x, dz = b.z - a.z, d = hyp(dx, dz); if (m.tug) continue; const gap = m.car ? 1.95 : 1.08; if (d < gap && Math.abs(a.y - b.y) < .95) { const n = d || .01, o = (gap - n) / 2;
      if (m.car) { const X = dx / n, Z = dz / n, v = (a.vx - b.vx) * X + (a.vz - b.vz) * Z; if (v > 0) { const k = v * .95 + 1.2; a.vx -= X * k; a.vz -= Z * k; b.vx += X * k; b.vz += Z * k; if (v > 1.5) ev("h", (a.x + b.x) / 2, .8, (a.z + b.z) / 2, v / 11); } }
      else if (a.dv && b.stun <= 0) fling(b, dx, dz, 6, 2.5, .35); else if (b.dv && a.stun <= 0) fling(a, -dx, -dz, 6, 2.5, .35); a.x -= dx / n * o; a.z -= dz / n * o; b.x += dx / n * o; b.z += dz / n * o; } }
  const hum = P.filter(p => !p.bot), left = l.length;
  if (W.t >= TIME() || W.done || m.live && left <= 1 || Surv.on() && m.team && left <= 1 || m.race && !left) return finish();
  // خرج كل اللاعبين الحقيقيين: نكمل الباقي بسرعة بدل الانتظار
  if ((m.live || m.race) && !W.ff && hum.length && !l.some(p => !p.bot) && (W.ho = W.ho || W.t) < W.t - 2.5) { W.ff = 1; for (let i = 0; i < 6000 && G.phase === "play"; i++) { W.ev = []; step(1 / 60); } }
}
function finish() {
  const m = MG[W.k], sv = Surv.on(), key = p => sv && p.q.ko ? -1e9 : m.ck ? p.fin ? 1e6 - p.at : p.dead ? p.at / 1e3 - 1 : p.s : sv && m.team ? (W.g[p.tm] > W.g[1 - p.tm] ? 1e6 : 0) + (p.pl || 0) : m.live ? p.dead ? p.at : 1e6 + (m.show ? p.s : 0) : m.race ? p.fin ? 1e6 - p.at : p.s : p.s, l = P.slice().sort((a, b) => key(b) - key(a)), PR = [5, 3, 2, 1];
  if (sv) Surv.judge(l); else if (m.team) { const [a, b] = W.g; P.forEach(p => { p.w = a === b ? 2 : W.g[p.tm] > W.g[1 - p.tm] ? 4 : 0; }); } else l.forEach((p, i) => { const f = l.findIndex(q => key(q) === key(p)); p.w = PR[f] || 0; });
  P.forEach(p => { const q = players.find(q => q.id === p.id); if (q) { q.add = p.w; q.star += p.w; if (sv) q.ko = p.q.ko; } }); { const i = l.findIndex(p => !p.bot); if (i >= 0) Live.learned(i, l.length); } phase("res", 4600);
}
function phase(f, ms) { G.phase = f; G.end = ms ? Date.now() + ms : 0; push(); }
function begin() {
  Back.fresh(); players = players.filter(p => p.on && !p.bot); const n = players.length, want = solo ? 6 : n;   // اللاعبون الكمبيوتر في اللعب الفردي فقط
  if (n + (want - n) < 2) return msg("تحتاج إلى لاعبَين على الأقل");
  const free = c => !players.some(p => p.c === c); for (let i = n; i < want; i++) { const c = one(COL.map((_, c) => c).filter(free)); players.push({id: "bot" + i, name: tr(HERO[c]), bot: 1, on: true, c}); } players.forEach(p => { p.star = 0; p.add = 0; p.sx = null; });
  // نبدأ بما لم يُلعب بعد، فلا تتكرر لعبة قبل أن تمر كل الألعاب المختارة
  const on = KEYS.filter(k => !G.off.includes(k)), all = on.length ? on : KEYS, q = []; while (q.length < G.n) { let l = all.filter(k => !G.old.includes(k) && !q.includes(k)); if (!l.length) { G.old = []; l = all.filter(k => q.length < all.length ? !q.includes(k) : k !== q[q.length - 1]); if (!l.length) l = all; } q.push(one(l)); if (q.length % all.length === 0) G.old = []; } G.q = q; G.old = [...new Set([...G.old, ...q])]; if (G.test) G.q = G.test; G.r = 0; if (Surv.on()) Surv.start(); round();
}
function round() { if (G.r >= G.q.length || Surv.on() && G.r && Surv.over()) return ending(); G.k = G.q[G.r++]; if (!solo) Back.save(players); players = players.filter(p => p.on || p.bot); players.forEach(p => { p.add = 0; }); if (!solo && players.length < 2) { G.r = Math.max(0, G.r - 1); phase("lobby"); return msg("طلعوا الباقين، استنّى حدا يرجع"); } build(G.k); phase("intro", 4600); }
function ending() { if (Surv.on()) Surv.rank(); else players.sort((a, b) => b.star - a.star); const ord = players.map(p => p.id); W = {k: "pod", t: 0, R: R0, o: [], ev: [], tl: null, x: ""}; const X = [0, -2.5, 2.5], Y = [2, 1.35, .8]; P = players.map((p, i) => ({q: p, id: p.id, i, x: i < 3 ? X[i] : (i - 5) * 1.6, y: i < 3 ? Y[i] : 0, z: i < 3 ? -1 : 2, a: 0, s: p.star, vx: 0, vz: 0})); phase("end"); }
function view() { return {sv: G.mode === "surv" ? 1 : 0, sq: G.mode === "surv" ? G.q : null, aw: G.phase === "end" ? Live.awards(players) : null, phase: G.phase, k: G.k, r: G.r, n: G.mode === "surv" && G.phase !== "lobby" ? G.q.length : G.n, sec: G.sec, off: G.off, T: W && MG[W.k] ? TIME() : 0, left: G.end ? Math.max(0, G.end - Date.now()) : 0, h: myId, g: gen, players: (G.phase === "lobby" ? players.filter(p => !p.kicked) : P.map(q => players.find(p => p.id === q.id) || q.q)).map(p => ({id: p.id, name: p.name, on: p.on, bot: p.bot, c: p.c, star: p.star || 0, add: p.add || 0, ko: p.ko || 0})), tm: P.map(p => p.tm), len: W && W.len}; }
const r2 = v => Math.round(v * 100) / 100;
function frameData() { const f = {T: Math.max(0, Math.ceil((MG[W.k] ? TIME() : 0) - W.t)), R: r2(W.R), x: typeof W.x === "number" ? r2(W.x) : W.x, g: W.g, p: P.map(p => [r2(p.x), r2(p.y), r2(p.z), r2(p.a), (p.dead ? 1 : 0) | (p.fin ? 2 : 0) | (p.stun > 0 ? 4 : 0) | (W.hd === p ? 8 : 0) | (p.cool > .6 ? 16 : 0) | (p.g ? 32 : 0) | (p.dv ? 64 : 0), p.s]), o: W.o.map(o => o.map((v, i) => i ? r2(v) : v)), q: W.tl ? W.tl.join("") : "", ev: W.ev}; W.ev = []; return f; }
function push() { const v = view(); conns.forEach((id, c) => { if (c.open) c.send({s: v}); }); render(v); }

// ====== الغرفة ======
function hostOn(p) { p.on("connection", c => { c.on("data", m => { if (p === peer) fromGuest(c, m); }); c.on("close", () => gone(c)); }); }
function host() {
  msg("لحظة من فضلك..."); const abc = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; code = window.HopCode && HopCode() || Array.from({length: 7}, () => one([...abc])).join("");
  peer = new Peer(PRE + code); Voice.hook(peer);
  peer.on("open", () => { msg(""); if (isHost) return; isHost = true; players = [{id: myId, name: myName, on: true, star: 0, c: mine()}]; push(); Voice.sync(); });
  hostOn(peer);
  peer.on("disconnected", () => setTimeout(() => { if (!peer.destroyed && peer.disconnected) peer.reconnect(); }, 1000));
  peer.on("error", e => { if (e.type === "unavailable-id") { if (isHost) return rejoin(); peer.destroy(); return host(); } if (e.type === "peer-unavailable") return; msg("مشكلة في الاتصال: " + e.type); if (!isHost) V.querySelectorAll("button").forEach(b => b.disabled = false); });
}
function gone(c) { const id = conns.get(c); conns.delete(c); seen.delete(c); if (!id || [...conns.values()].includes(id)) return; const p = players.find(p => p.id === id); if (p) p.on = false; const q = P.find(q => q.id === id); if (q && !q.dead && G.phase === "play" && MG[W.k]) out(q); push(); Voice.sync(); }
// هاتف سكت 8 ثوانٍ أثناء اللعب يعني صاحبه خرج: نكمل بدونه، وإن رجع يدخل وحده
const seen = new Map(); let beatAt = Date.now();
setInterval(() => {
  const n = Date.now(), slept = n - beatAt > 3500; beatAt = n;
  if (isHost && !solo) { if (slept) conns.forEach((_, c) => seen.set(c, n)); else if (G.phase === "play") [...conns.keys()].forEach(c => { if (n - (seen.get(c) || n) > 8000) { gone(c); try { c.close(); } catch (e) {} } }); if (slept && G.phase !== "lobby") probe(); }
  if (!isHost && S && peer && code) { if (slept) heard = n; if (conn && conn.open && S.phase !== "lobby" && n - heard > 8000) { const c = conn; conn = null; c.close(); lose(); } if (lostAt) rescue(n); }
}, 1000);
// ====== خرج صاحب الغرفة: يستلمها واحد من الباقين وتكمل اللعبة بنفس النقاط ======
let gen = 0, heard = Date.now(), lostAt = 0, claiming = false, tries = 0;
const roomId = g => PRE + code + (g ? "-" + g : "");
function lose(fast) { if (!S || isHost) return; if (!lostAt) { lostAt = Date.now() - (fast ? 3500 : 0); tries = 0; } if (!$("arena").hidden) big("⏳", tr("انقطع الاتصال، نحاول العودة..."), 0); connect(); }
function rescue(n) {
  if (claiming || conn && conn.open) return; const l = S.players.filter(p => p.on && !p.bot && p.id !== S.h), k = l.findIndex(p => p.id === myId); if (k >= 0 && n - lostAt > 5000 + k * 9000) return claim((S.g || 0) + 1); if ((n - lostAt) / 1000 % 4 < 1) connect();
}
function claim(g) {
  claiming = true; const p = new Peer(roomId(g)), back = setTimeout(() => stop(), 9000); let done = false;
  const stop = () => { if (done) return; done = true; clearTimeout(back); p.destroy(); claiming = false; lostAt = Date.now(); connect(); };
  p.on("error", () => { if (!done) stop(); });
  p.on("open", () => {
    if (done) return; if (conn && conn.open) return stop(); done = true; clearTimeout(back); clearInterval(retry); const old = peer; if (conn) { const c = conn; conn = null; c.close(); } peer = p; try { old.destroy(); } catch (e) {}
    const s = S, mid = s.phase !== "lobby" && s.phase !== "end"; p.on("disconnected", () => setTimeout(() => { if (!p.destroyed && p.disconnected) p.reconnect(); }, 1000)); isHost = true; gen = g; lostAt = 0; claiming = false; hostOn(p); Voice.hook(p); G.n = s.n; G.sec = s.sec; G.off = s.off || []; G.r = s.phase === "res" ? s.r : Math.max(0, s.r - 1); W = null; P = [];
    Back.save(s.players); players = s.players.filter(q => q.id !== s.h && !q.bot).map(q => ({id: q.id, name: q.name, c: q.c, star: q.star, ko: q.ko, add: 0, on: q.id === myId})); const want = players.length; if (!players.some(q => q.id === myId)) players.push({id: myId, name: myName, on: true, star: 0, add: 0, c: mine()});
    const all = KEYS.filter(k => !G.off.includes(k)), rest = mix(all.filter(k => k !== s.k)); G.q = Array.from({length: Math.max(G.n, G.r)}, (_, i) => rest[i % rest.length] || s.k); if (s.sv) { G.mode = "surv"; if (s.sq) G.q = s.sq; } $("big").innerHTML = ""; phase("lobby"); Voice.tell(); Voice.sync(); msg(mid ? "طلع صاحب الغرفة، وصرت إنت صاحبها. بنكمّل هلأ..." : "طلع صاحب الغرفة، وصرت إنت صاحبها");
    if (mid) { const t0 = Date.now(), t = setInterval(() => { if (G.phase !== "lobby") return clearInterval(t); const on = players.filter(q => q.on && q.id !== s.h).length, dt = Date.now() - t0; if (on >= want && dt > 1500 || dt > 15000) { clearInterval(t); if (on < 2) return msg("استنّى حدا يرجع، أو ابعت الكود لأصحابك"); gfx().then(ok => { if (ok && G.phase === "lobby") { msg(""); G.r >= G.q.length ? ending() : round(); } }); } }, 500); }
  });
}
// رجع صاحب الغرفة القديم بعد ما استلمها غيره: يدخل عندهم لاعباً
function probe() { const c = peer.connect(roomId(gen + 1), {reliable: true}); if (!c) return; const t = setTimeout(() => c.close(), 9000); c.on("open", () => { clearTimeout(t); c.close(); rejoin(); }); }
function rejoin() { try { sessionStorage.setItem("auto", code); } catch (e) {} location.hash = code; location.reload(); }
addEventListener("pagehide", () => { if (isHost && !solo) conns.forEach((_, c) => { try { if (c.open) c.send({bye: 1}); } catch (e) {} }); });
function fromGuest(c, m) {
  seen.set(c, Date.now());
  if (!m || typeof m !== "object") return;
  if (m.t === "join") {
    if (Kick.refuse(m, c)) return; const id = String(m.id).slice(0, 30), p = players.find(p => p.id === id);
    if (p) { p.on = true; const q = P.find(q => q.id === id); if (q && q.dead && MG[W.k] && !MG[W.k].live) q.dead = false; } else { if (players.filter(p => p.on && !p.bot).length >= MAX) return c.send({full: 1}); if (players.length >= MAX) { const b = players.findIndex(p => p.bot || !p.on); if (b >= 0 && G.phase === "lobby") players.splice(b, 1); } const used = new Set(players.map(p => p.c)); let k = Number.isInteger(m.c) && m.c >= 0 && m.c < 16 ? m.c : 0; for (let i = 0; i < 16 && used.has(k); i++) k = (k + 1) % 16; players.push({id, name: String(m.name).slice(0, 15), on: true, star: 0, c: k, ...Back.had(id, "star", "ko", "rk")}); }
    conns.set(c, id); push(); return Voice.sync();
  }
  const id = conns.get(c); if (!id) return; if (m.t === "vo") return Voice.set(id, m.on === true);
  if (m.t === "ck") return carve(id, m.v, m.d); if (m.t === "e") return feel(id, m.n); if (m.t === "i" && Array.isArray(m.v)) input(id, m.v);
}
const mine = () => { const c = load("hero"); return Number.isInteger(c) && c >= 0 && c < 16 ? c : 0; };
const felt = new Map(); function feel(id, n) { const i = P.findIndex(p => p.id === id), t = Date.now(); if (i < 0 || !W || !Live.EMO[n] || t - (felt.get(id) || 0) < 1100) return; felt.set(id, t); ev("z", i, n, 0); }
const seenBtn = new Map();
function input(id, v) { const p = P.find(p => p.id === id); if (!p || p.bot) return; p.ix = cl(+v[0] || 0, -1, 1); p.iz = cl(+v[1] || 0, -1, 1); const o = seenBtn.get(id) || [0, 0]; if (v[2] !== o[0]) { p.j = 1; p.jt = 0; } if (v[3] !== o[1]) p.b = 1; seenBtn.set(id, [v[2], v[3]]); }
function guest() {
  msg("جارٍ دخول الغرفة..."); peer = new Peer(); Voice.hook(peer); peer.on("open", connect);
  peer.on("disconnected", () => setTimeout(() => { if (!peer.destroyed && peer.disconnected) peer.reconnect(); }, 1000));
  peer.on("error", e => { if (e.type === "peer-unavailable" && S) return; if (e.type === "peer-unavailable" && (peer.born ? Date.now() - peer.born < 20000 : tries < 10)) { msg("صاحب الغرفة مش متصل هلأ، بننتظره..."); setTimeout(connect, tries > 3 ? 350 : 0); return; } if (e.type === "peer-unavailable") { peer.destroy(); clearInterval(retry); home(); return msg("لم نجد الغرفة، تأكد أن صاحبها ما زال فاتحاً الصفحة"); } msg("مشكلة في الاتصال، نحاول مرة أخرى..."); });
  retry = setInterval(() => { if ((!conn || !conn.open) && !peer.disconnected && !peer.destroyed) connect(); }, 8000);
}
function connect() {
  if (conn && conn.open || claiming || isHost || !peer || peer.destroyed) return; if (conn) { const o = conn; conn = null; o.close(); } const g = S ? (S.g || 0) + tries++ % 2 : tries++ % 3, c = conn = peer.connect(roomId(g), {reliable: true}); if (!c) return;
  c.on("open", () => { if (c !== conn) return; heard = Date.now(); msg(""); c.send({t: "join", id: myId, name: myName, dev: Kick.dev, c: mine()}); Voice.tell(); });
  c.on("data", m => { if (c !== conn || !m) return; heard = Date.now(); if (m.bye) { conn = null; c.close(); return lose(true); } if (lostAt && (m.s || m.f)) { lostAt = 0; $("big").innerHTML = ""; } if (Kick.got(m)) { arena(false); return; } if (m.full) { clearInterval(retry); peer.destroy(); home(); return msg("الغرفة ممتلئة، الحد 12 لاعباً"); } if (m.vo) return Voice.got(m.vo); if (m.f) return take(m.f); if (m.s) render(m.s); });
  c.on("close", () => { if (c === conn) { msg("انقطع الاتصال، نحاول العودة..."); if (S) lose(); } });
}

// ====== الشاشات ======
const back = `<p class="links"><a href="./">كل الألعاب</a></p>`;
const grid = () => `<div class="pg">${KEYS.map(k => `<button type="button" data-g="${k}" aria-pressed="${!G.off.includes(k)}"><i>${MG[k].i}</i>${MG[k].n}</button>`).join("")}</div>`;
const sets = () => { const o = (l, v, f) => l.map(x => `<option value="${x}"${x === v ? " selected" : ""}>${f(x)}</option>`).join(""); return `<div class="cfg"><label>عدد الجولات<select id="rn">${o([3, 4, 6, 8, 12, 18, 24, 32], G.n, x => x)}</select></label><label>وقت كل لعبة<select id="sn">${o([0, 30, 45, 60, 90, 120, 180], G.sec, x => x ? x + " ث" : "تلقائي")}</select></label></div><p class="muted center">اضغط على أي لعبة لتشيلها أو ترجعها</p>${grid()}`; };
function setBind(f) {
  $("rn").onchange = () => { G.n = +$("rn").value; saveSet(); if (f) f(); }; $("sn").onchange = () => { G.sec = +$("sn").value; saveSet(); if (f) f(); };
  V.querySelectorAll("[data-g]").forEach(b => b.onclick = () => { const k = b.dataset.g, off = G.off.includes(k); if (!off && G.off.length >= KEYS.length - 1) return msg("خلّي لعبة وحدة على الأقل"); msg(""); G.off = off ? G.off.filter(x => x !== k) : [...G.off, k]; b.setAttribute("aria-pressed", off); saveSet(); if (f) f(); });
}
const setTxt = s => `<span>${"الجولات: " + s.n}</span> <span>${s.sec ? "الوقت: " + s.sec : ""}</span>`;
const SVM = new URLSearchParams(location.search).get("m") === "surv"; const svHow = `<ol class="how"><li>كل جولة لعبة من ألعاب الحارة: صنم، قرص السكر، شد الحبل، وجسر الزجاج.</li><li>الأضعف بكل جولة بيطلع وبيصير يتفرج.</li><li>النهائي على الصينية، وآخر واحد واقف هو الملك 👑</li></ol>`;
function home() {
  if (SVM) { G.mode = "surv"; document.body.classList.add("sv"); if ($("ttl")) $("ttl").textContent = tr("البقاء"); }
  const c = location.hash.slice(1).toUpperCase(), inv = /^\w{7}$/.test(c);
  const pick = `<div class="hs" role="group" aria-label="اختر شخصيتك">${HERO.map((n, i) => `<button type="button" data-h="${i}" aria-pressed="${i === mine()}"><img src="party/h${i}.webp?v=29" alt="" width="64" height="72" loading="lazy">${n}</button>`).join("")}</div>`;
  V.innerHTML = `<div class="card"><p class="sec">اختر شخصيتك</p>${pick}${Surf.optHtml()}</div><div class="card">${inv ? '<p class="sec">أصحابك ينتظرونك</p>' : `${SVM ? svHow : '<p class="sec">33 لعبة، وكل جولة لعبة</p>'}<button id="solo">العب وحدك</button>${SVM ? "" : sets()}`}</div><div class="card">${inv ? "" : '<p class="sec">مع أصحابك</p>'}<input id="name" maxlength="15" placeholder="اسمك" aria-label="اسمك" value="${esc(load("name") || "")}">${inv ? `<button id="join">ادخل الغرفة ${esc(c)}</button>` : '<button id="make" class="alt">أنشئ غرفة</button>'}</div>${back}`;
  const go = f => () => { myName = $("name").value.trim(); if (!myName) return msg("اكتب اسمك أولاً"); if (!window.Peer) return msg("لم يتم تحميل مكتبة الاتصال، تأكد من الإنترنت وحدّث الصفحة"); keep("name", myName); V.querySelectorAll("button").forEach(b => b.disabled = true); gfx(); f(); };
  if ($("rn")) setBind(); V.querySelectorAll("[data-h]").forEach(b => b.onclick = () => { keep("hero", +b.dataset.h); V.querySelectorAll("[data-h]").forEach(x => x.setAttribute("aria-pressed", x === b)); });
  if ($("make")) $("make").onclick = go(host); if ($("join")) $("join").onclick = go(() => { code = c; guest(); });
  try { if ($("join") && sessionStorage.getItem("auto") === c && load("name")) { sessionStorage.removeItem("auto"); setTimeout(() => window.Peer && $("join") && $("join").click(), 600); } } catch (e) {}
  if ($("solo")) $("solo").onclick = async () => { $("solo").disabled = true; msg("لحظة من فضلك..."); if (!await gfx()) { $("solo").disabled = false; return; } msg(""); isHost = solo = true; players = [{id: myId, name: tr("أنت"), on: true, star: 0, c: mine()}]; begin(); };
}
function list(s) { return s.players.filter(p => !p.bot).map(p => `<div class="row"><b><i class="sw" style="background:${COL[p.c % 16]}"></i>${esc(p.name)}${Voice.has(p.id) ? " 🎙️" : ""}${Kick.btn(p.id)}</b><span>${p.on ? "جاهز" : "غادر"}</span></div>`).join(""); }
const link = () => location.origin + location.pathname + "#" + code;
async function tell(t, u) { try { if (navigator.share) return await navigator.share({text: tr(t), url: u}); await navigator.clipboard.writeText(tr(t) + "\n" + u); msg("تم النسخ، الصقه في أي تطبيق"); } catch (e) { if (e.name !== "AbortError") msg(u); } }
// باركود الغرفة: يظهر في شاشة الغرفة، ويُحفظ صورةً باسم اللعبة والكود
function qrCard(q, full) {
  const n = q.getModuleCount(), z = full ? Math.floor(800 / n) : 8, w = n * z, c = document.createElement("canvas"), g = c.getContext("2d"), x0 = full ? (1080 - w) / 2 | 0 : 0, y0 = full ? 330 : 0;
  c.width = full ? 1080 : w; c.height = full ? 1350 : w; g.fillStyle = "#fff"; if (full) { g.fillStyle = "#0b2f30"; g.fillRect(0, 0, 1080, 1350); g.fillStyle = "#fff"; g.fillRect(x0 - 50, y0 - 50, w + 100, w + 100); } else g.fillRect(0, 0, w, w);
  g.fillStyle = "#17302f"; for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) g.fillRect(x0 + k * z, y0 + r * z, z, z);
  if (full) { g.textAlign = "center"; g.fillStyle = "#ffd166"; g.font = "150px Lalezar, system-ui"; g.fillText(tr("هيصة"), 540, 190); g.fillStyle = "#fff"; g.font = "800 100px system-ui, sans-serif"; g.fillText(code.split("").join(" "), 540, 1290); }
  return c;
}
function roomQr() {
  if (!window.qrcode || !$("qr")) return; let file = null, c;
  try { const q = qrcode(0, "M"); q.addData(link()); q.make(); $("qr").firstChild.src = qrCard(q).toDataURL(); c = qrCard(q, true); } catch (e) { return; }
  $("qr").hidden = $("qrt").hidden = $("qrs").hidden = false; const name = "haysa-" + code + ".png";
  if (c.toBlob && window.File) c.toBlob(b => { try { file = new File([b], name, {type: "image/png"}); } catch (e) {} });
  $("qrs").onclick = async () => {
    if (file && navigator.canShare && navigator.canShare({files: [file]})) try { return await navigator.share({files: [file]}); } catch (e) { if (e.name === "AbortError") return; }
    const a = document.createElement("a"); a.href = file && window.URL ? URL.createObjectURL(file) : c.toDataURL("image/png"); a.download = name; a.click();
  };
}
let ph = "", endAt = 0;
function render(s) {
  document.body.classList.toggle("sv", !!s.sv); if (s.sv && $("ttl")) $("ttl").textContent = tr("البقاء");
  const was = ph, ok = S && S.k === s.k && S.r === s.r; S = s; endAt = Date.now() + s.left; ph = s.phase;
  if (s.phase === "lobby") {
    arena(false); if (was === ph && $("list")) { $("list").innerHTML = list(s); if ($("cfv")) $("cfv").innerHTML = setTxt(s); return; } Snd.mood("lobby");
    V.innerHTML = `<div class="card center"><p>كود الغرفة</p><div class="code">${esc(code)}</div><div id="qr" hidden><img alt="باركود الغرفة"></div><p class="muted" id="qrt" hidden>امسح الباركود وادخل الغرفة</p><button id="qrs" class="alt" hidden>احفظ الباركود في الصور</button><button id="share">أرسل الرابط عبر واتساب</button><button id="more" class="alt">تطبيقات أخرى أو نسخ الرابط</button>${isHost ? `<button id="go">ابدأ اللعب</button>${s.sv ? svHow : sets()}<p class="muted">أبقِ صفحتك مفتوحة طوال اللعبة، لأن الغرفة تعمل من هاتفك</p>` : `${s.sv ? svHow : `<p class="muted" id="cfv">${setTxt(s)}</p>`}<p class="muted">ننتظر صاحب الغرفة ليبدأ</p>`}</div><div class="card" id="list">${list(s)}</div><p class="links"><a href="./">خروج</a></p>`;
    const on = (i, f) => { if ($(i)) $(i).onclick = f; }, t = (s.sv ? "تعال العب معنا «البقاء»! الكود " : "تعال العب معنا «هيصة»! الكود ") + code; on("share", () => window.open("https://wa.me/?text=" + encodeURIComponent(tr(t) + "\n" + link()), "_blank")); on("more", () => tell(t, link())); roomQr(); scrollTo(0, 0);
    on("go", async () => { $("go").disabled = true; if (await gfx()) begin(); if ($("go")) $("go").disabled = false; }); if ($("rn")) setBind(push); return;
  }
  arena(true); const o = $("ovl"), m = MG[s.k]; if (was !== ph || !ok) {
    $("arena").classList.toggle("nc", s.phase !== "play" && s.phase !== "intro"); o.hidden = s.phase === "play"; o.classList.toggle("low", s.phase !== "play"); o.classList.toggle("res", s.phase === "res"); $("big").innerHTML = "";
    if (s.phase === "intro") { inp.x = inp.z = 0; Snd.mood("guess", 60); Snd.play("boing"); o.innerHTML = `<div class="card"><p class="muted">جولة ${s.r} من ${s.n}</p><div class="big-ic">${m.i}</div><h2>${m.n}</h2><p>${m.h}</p>${s.sv ? `<p class="svb">${s.r === s.n ? "🏁 النهائي!" : "الأضعف بهالجولة بيطلع"} · <span>${"باقي " + s.players.filter(p => !p.ko).length}</span></p>` : ""}${s.r === 1 && !m.nj && !s.sv ? `<p class="muted">في الهواء اضغط «نُط» مرة ثانية لتنزلق للأمام</p>` : ""}</div>`; setTimeout(() => { if (S === s || ph === "intro") o.hidden = true; }, 3000); }
    if (m) { $("arena").classList.toggle("cko", !!m.ck); $("bp").textContent = tr(m.btn || "ادفش"); $("bj").style.display = m.nj ? "none" : ""; $("stk").style.visibility = m.tug ? "hidden" : ""; } if (s.phase === "play") { big(tr("يلا!"), "", 800); Snd.play("claps", 0, 5); }
    if (s.phase === "res") { const l = s.players.slice().sort((a, b) => b.add - a.add || b.star - a.star), me = s.players.find(p => p.id === myId); if (s.sv) { const out = s.players.filter(p => p.ko === s.r), a = s.players.filter(p => !p.ko), mine = me && me.ko === s.r; Snd.play(mine ? "lose" : me && !me.ko ? "zaghrouta" : "claps", 0, 8); if (mine) Hit.shake(1); o.innerHTML = `<div class="card">${out.length ? `<h2>❌ ${"طلع من اللعبة"}</h2><p class="outs">${out.map(p => `<b style="background:${COL[p.c % 16]}">${esc(p.name)}</b>`).join(" ")}</p>` : "<h2>الكل كمّل!</h2>"}<p class="svb">${mine ? "حظ أوفر، شجّع الباقين" : me && !me.ko ? "✅ إنت لسا باللعبة" : ""} <span>${"باقي " + a.length}</span></p></div>`; return world(s); } if (me && me.add >= 4) Snd.play("zaghrouta"); else Snd.play("claps", 0, 8); o.innerHTML = `<div class="card"><h2>${m.i} ${l[0].add > 0 ? "الفائز" + (m.team ? "ون" : "") : "تعادل!"}</h2>${l.map(p => row(p, `<span class="st">+${p.add} ⭐</span> ${p.star}`)).join("")}</div>`; }
    if (s.phase === "end") { const l = s.players.slice().sort((a, b) => b.star - a.star), me = l[0].id === myId; Snd.mood("end"); if (me) { Snd.play("champion"); confetti(); } else Snd.play("reveal"); o.innerHTML = `<div class="card">${s.sv ? '<p class="muted">آخر واحد واقف</p>' : ""}<h2>${s.sv ? "👑" : "🏆"} ${esc(l[0].name)}</h2>${l.slice(0, 5).map((p, i) => row(p, s.sv ? i ? "طلع بالجولة " + p.ko : "✅" : `${p.star} ⭐`, ["🥇", "🥈", "🥉"][i] || i + 1)).join("")}${s.aw && s.aw.length ? `<div class="aw">${s.aw.map(a => `<span><i>${esc(a[1])}</i><b>${esc(a[0])}</b><small>${esc(tr(a[2]))}</small></span>`).join("")}</div>` : ""}${isHost ? `<button id="ag">العب مرة ثانية</button>${solo ? "" : '<button id="lob" class="alt">رجوع للغرفة</button>'}` : '<p class="muted">ننتظر صاحب الغرفة ليكمل</p>'}<button id="shr" class="alt">تحدَّ أصحابك</button></div>`; if ($("ag")) $("ag").onclick = begin; if ($("lob")) $("lob").onclick = () => { players = players.filter(p => p.on && !p.bot); phase("lobby"); }; $("shr").onclick = () => tell(s.sv ? "لعبت «البقاء»: آخر واحد واقف بيربح. تتحداني؟" : "لعبت «هيصة»، 33 لعبة مجنونة مع الشلة. تتحداني؟", location.origin + location.pathname + (s.sv ? "?m=surv" : "")); }
  }
  world(s); if (s.phase === "intro" && was !== ph && !s.players.some(p => p.id === myId)) big("⏳", tr("بتدخل معهم الجولة الجاية"), 3000);
}
const row = (p, r, n = "") => `<div class="row"><b>${n} <i class="sw" style="background:${COL[p.c % 16]}"></i>${esc(p.name)}</b><span>${r}</span></div>`;
let bt = 0; function big(t, s, ms) { $("big").innerHTML = esc(t) + (s ? `<small>${esc(s)}</small>` : ""); clearTimeout(bt); if (ms) bt = setTimeout(() => { $("big").innerHTML = ""; }, ms); }
let hudK = "";
function hud(f) {
  const m = MG[S.k]; if (S.phase === "end" || !m) { $("tm").hidden = true; $("inf").textContent = $("sc").innerHTML = ""; hudK = ""; return; } $("tm").hidden = false; const t = "⏱ " + (S.phase === "intro" ? S.T || m.T : f.T); if ($("tm").textContent !== t) { $("tm").textContent = t; if (S.phase === "play" && f.T <= 5 && f.T > 0) { Snd.play("tick", f.T); Hit.shake(.1 + (5 - f.T) * .05); } }
  const i = m.team && f.g ? `🔵 ${f.g[0]} : ${f.g[1]} 🟠` : S.k === "bomb" && f.x ? "💣 " + f.x : S.k === "statue" ? f.x === "r" ? "🔴 " + tr("جمّد!") : "🟢 " + tr("اركض!") : S.k === "chairs" ? f.x === "r" ? "🪑 " + tr("اقعد!") : "🎵 " + tr("الموسيقى شغالة") : S.k === "color" && f.x ? ["🟥 " + tr("أحمر"), "🟦 " + tr("أزرق"), "🟨 " + tr("أصفر"), "🟩 " + tr("أخضر")][Math.abs(f.x) - 1] : S.k === "zombie" ? "🏃 " + f.x : ""; if ($("inf").textContent !== i) { $("inf").textContent = i; if (S.phase === "play" && (S.k === "color" && f.x > 0 || S.k === "chairs" && f.x === "r")) big(i, "", 1300); }
  const k = S.k + S.phase + f.p.map(p => (p[4] & 3) + "," + p[5]).join("|"); if (k === hudK) return; hudK = k; $("sc").className = f.p.length > 8 ? "many" : ""; $("sc").innerHTML = S.players.slice(0, f.p.length).map((p, i) => `<span class="${f.p[i][4] & 1 ? "x " : ""}${p.id === myId ? "me" : ""}" style="background:${COL[p.c % 16]}">${esc(p.name)}${m.live && !m.show || m.team ? "" : " " + (f.p[i][4] & 2 ? "🏁" : f.p[i][5] + (m.race ? "%" : ""))}</span>`).join("");
}

// ====== التحكم ======
const inp = {x: 0, z: 0, j: 0, b: 0}, keysDown = new Set(); if ($("em")) { $("emw").innerHTML = Live.EMO.map((e, i) => `<button type="button" data-e="${i}">${e}</button>`).join(""); const shut = v => { $("emw").hidden = v; $("em").setAttribute("aria-expanded", !v); }; $("em").onclick = () => shut(!$("emw").hidden); $("emw").onclick = e => { const b = e.target.closest("[data-e]"); if (!b) return; shut(true); const n = +b.dataset.e; if (isHost) feel(myId, n); else if (conn && conn.open) conn.send({t: "e", n}); }; }
let look = null, lookAt = 0, stick = null, lastSend = "", sendT = 0;
$("arena").addEventListener("pointerdown", e => { if (e.target.closest("button")) return; e.preventDefault(); if (e.pointerType !== "mouse" && e.clientX > innerWidth * .5 || e.pointerType === "mouse" && e.button === 2) { if (!look) look = {id: e.pointerId, x: e.clientX}; return; } if (stick) return; stick = {id: e.pointerId, x: e.clientX, y: e.clientY}; const s = $("stk"); s.classList.remove("idle"); s.style.left = e.clientX + "px"; s.style.top = e.clientY + "px"; });
addEventListener("pointermove", e => { if (look && e.pointerId === look.id) { yawD -= (e.clientX - look.x) / innerWidth * (S && MG[S.k] && MG[S.k].race && cmode < 2 ? 1.2 : 3.2); if (S && MG[S.k] && MG[S.k].race) yawD = cl(yawD, -.7, .7); look.x = e.clientX; lookAt = performance.now(); return; } if (!stick || e.pointerId !== stick.id) return; let dx = e.clientX - stick.x, dy = e.clientY - stick.y; const d = hyp(dx, dy), m = 50; if (d > m) { const k = m / d, s = $("stk"); if (d > m + 14) { stick.x += dx * (1 - (m + 14) / d); stick.y += dy * (1 - (m + 14) / d); s.style.left = stick.x + "px"; s.style.top = stick.y + "px"; } dx *= k; dy *= k; } $("stk").firstElementChild.style.transform = `translate(${dx}px,${dy}px)`; const n = hyp(dx, dy) || 1, v = d < 5 ? 0 : Math.min(1, .2 + (d - 5) / 34); inp.x = dx / n * v; inp.z = dy / n * v; });
const lift = e => { if (look && e.pointerId === look.id) { look = null; return; } if (!stick || e.pointerId !== stick.id) return; stick = null; inp.x = inp.z = 0; const s = $("stk"); s.className = "idle"; s.style.left = s.style.top = ""; s.firstElementChild.style.transform = ""; };
addEventListener("pointerup", lift); addEventListener("pointercancel", lift);
// مكالمة أو خروج من الصفحة: لا يبقى اللاعب يركض وحده
const freeHands = () => { look = null; keysDown.clear(); if (stick) lift({pointerId: stick.id}); inp.x = inp.z = 0; }; addEventListener("blur", freeHands); document.addEventListener("visibilitychange", () => { if (document.hidden) freeHands(); });
$("bj").addEventListener("pointerdown", e => { e.preventDefault(); inp.j++; }); $("bp").addEventListener("pointerdown", e => { e.preventDefault(); inp.b++; buzz(18); });
$("arena").addEventListener("contextmenu", e => e.preventDefault()); $("arena").addEventListener("touchmove", e => e.preventDefault(), {passive: false});
$("qt").onclick = () => Exit.ask(() => location.replace("./"));
const KM = {ArrowUp: "u", KeyW: "u", ArrowDown: "d", KeyS: "d", ArrowLeft: "l", KeyA: "l", ArrowRight: "r", KeyD: "r"};
const keyMove = () => { inp.x = (keysDown.has("r") ? 1 : 0) - (keysDown.has("l") ? 1 : 0); inp.z = (keysDown.has("d") ? 1 : 0) - (keysDown.has("u") ? 1 : 0); };
addEventListener("keydown", e => { if ($("arena").hidden || e.repeat) return; if (KM[e.code]) { keysDown.add(KM[e.code]); keyMove(); e.preventDefault(); } if (e.code === "Space") { inp.j++; e.preventDefault(); } if (e.code === "KeyX" || e.code === "Enter" || e.code.startsWith("Shift")) inp.b++; });
addEventListener("keyup", e => { if (KM[e.code]) { keysDown.delete(KM[e.code]); keyMove(); } });
function sendInput(now) { const y = chase.on || Math.abs(yaw) > .01 ? yaw : 0, cs = Math.cos(y), sn = Math.sin(y), v = [r2(inp.x * cs + inp.z * sn), r2(-inp.x * sn + inp.z * cs), inp.j, inp.b]; if (isHost) return input(myId, v); const k = v.join(); if (k === lastSend && now - sendT < 250 || now - sendT < 30) return; lastSend = k; sendT = now; if (conn && conn.open) conn.send({t: "i", v}); }

// ====== الرسم ======
let T3 = null, gfxP = null, ren, scene, cam, sun, chars = [], root = null, objs = [], F = null, raf = 0, tiles = null, tcol = "", plat = null, puffs = null, camZ = 0, shake = 0, sea, tq = null;
const loadErr = "جهازك لا يدعم الرسم ثلاثي الأبعاد، جرّب كروم أو سفاري";
// بدون WebGL2 أو بذاكرة 1 جيجا: نستعمل الرسم الخفيف party2d.js
const FLAT = (() => { if (/[?&]flat=1/.test(location.search) || (navigator.deviceMemory || 8) <= 1) return true; try { const g = document.createElement("canvas").getContext("webgl2"); if (!g) return true; const x = g.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); return false; } catch (e) { return true; } })();
let d2P = null; const flatLoad = () => d2P || (d2P = new Promise((ok, no) => { const x = document.createElement("script"); x.src = "party2d.js?v=39"; x.onload = ok; x.onerror = no; document.head.append(x); }).then(() => D2.load()).catch(e => { console.log(e); d2P = null; msg("تعذر تحميل اللعبة، تأكد من الإنترنت"); return false; }));
function gfx() {
  if (FLAT) return flatLoad();
  return gfxP || (gfxP = import("./party/three.js?v=31").then(async t => {
    T3 = t; await Promise.all([0, 1, 2, 3, 4, 5, 6, 7].map(i => HD[i] || loadHuman(i))); mkRen(t); scene = new t.Scene(); cam = new t.PerspectiveCamera(36, 1, 1, 420);
    hemi = new t.HemisphereLight(0xffffff, 0xa08a78, 2.1); scene.add(hemi); sun = new t.DirectionalLight(0xfff2d8, 2.6); sun.position.set(-7, 15, 6); sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, {left: -17, right: 17, top: 19, bottom: -17, near: 1, far: 50}); sun.shadow.bias = -.0006; sun.shadow.normalBias = .035; sun.shadow.radius = 2.6; scene.add(sun, sun.target);
    sea = new t.Mesh(new t.PlaneGeometry(520, 520), new t.MeshLambertMaterial({map: duneMap()})); duneMap().repeat.set(26, 26); sea.rotation.x = -Math.PI / 2; sea.position.y = -7; scene.add(sea);
    puffs = Array.from({length: 60}, () => ({l: 0, p: new t.Vector3(), v: [0, 0, 0]})); puffM = inst(G3.puff(), new t.MeshBasicMaterial(), 60); streakM = inst(G3.box(), new t.MeshBasicMaterial({transparent: true, opacity: .38, depthWrite: false}), 72); streaks = Array.from({length: 72}, () => ({l: 0, p: new t.Vector3(), q: new t.Quaternion(), n: 0, w: 0})); dustM = Surf.dust(t, Q > 1 ? 64 : 32); scene.add(puffM, streakM, dustM.mesh);
    dome = new t.Mesh(new t.SphereGeometry(330, 40, 24), new t.MeshBasicMaterial({vertexColors: true, side: t.BackSide, fog: false, depthWrite: false})); dome.renderOrder = -2; dome.frustumCulled = false; glow = new t.Sprite(new t.SpriteMaterial({map: soft("255,236,200"), blending: t.AdditiveBlending, fog: false, depthWrite: false})); glow.renderOrder = -1; scene.add(dome, glow); lowQ(Q); return true;
  }).catch(e => { console.log(e); gfxP = null; msg(HD.filter(Boolean).length >= 8 ? loadErr : "تعذر تحميل اللعبة، تأكد من الإنترنت"); T3 = null; return false; }));
}
// الجودة: 2 خامات واقعية وانعكاسات، 1 إضاءة خفيفة مع المؤثرات، 0 أخف شيء. تنخفض وحدها إذا بطّأ الهاتف
let dustM = null, hemi, dome, glow, puffM, streakM, streaks, rays = null, crowd = null, limbs = null, introAt = 0, cheer = 0;
let Q = (() => { const c = Surf.opt("gfx"); if (c === "hi") return 2; if (c === "lo") return 0; const u = /[?&]q=([012])/.exec(location.search), k = load("gq3"); if (u) return +u[1]; if (k && Date.now() - k[1] < 3 * 864e5) return k[0]; if (/iPhone|iPad/.test(navigator.userAgent)) return 2; return (navigator.deviceMemory || 8) <= 3 || (navigator.hardwareConcurrency || 8) <= 4 ? 1 : 2; })();
let shd = Surf.opt("gfx") !== "lo" && !/[?&]q=[01]/.test(location.search) && !((load("gq3") || [])[2] === 0 && Date.now() - load("gq3")[1] < 3 * 864e5);   // ظلال حقيقية، أول شيء يخفّ إن بطّأ الهاتف
const shadows = on => { shd = on; ren.shadowMap.enabled = on; ren.shadowMap.type = 1; sun.castShadow = on; };
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const inst = (g, m, n) => { const o = new T3.InstancedMesh(g, m, n); o.frustumCulled = false; const z = new T3.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < n; i++) o.setMatrixAt(i, z); return o; };
function soft(rgb) { const v = document.createElement("canvas"); v.width = v.height = 64; const x = v.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(.35, `rgba(${rgb},.62)`); g.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const q = new T3.CanvasTexture(v); q.colorSpace = T3.SRGBColorSpace; return q; }
function lowQ(q) { const a = VC, b = TM; Q = q; VC = TM = null; hmats.splice(0).forEach(m => m && m.dispose()); const n = vmat(), k = tmat(); if (root) root.traverse(o => { if (o.material === a) o.material = n; else if (o.material === b) o.material = k; else if (o.hm >= 0) o.material = hmat(o.hm); }); if (a) { a.dispose(); b.dispose(); } if (Q < 2) shd = false; shadows(shd); hemi.color.set(Q > 1 ? 0xcfe0ff : 0xffffff); $("cv3").style.filter = Q ? "contrast(1.1) saturate(1.14)" : ""; if (crowd) crowd.forEach(c => { c.count = Math.ceil(c.l.length * (Q > 1 ? 1 : .55)); }); hemi.intensity = Q > 1 ? .55 : 2.1; sun.intensity = Q > 1 ? 3.5 : 2.6; if (S && scene.fog) Live.sky(); if (rays) rays.visible = Q > 0; if (crowd) crowd.forEach(c => { c.visible = Q > 0; }); }
const gc = {}, memo = (k, f) => gc[k] || (gc[k] = f());
const G3 = {
  puff: () => memo("pf", () => new T3.IcosahedronGeometry(.16, 0)), box: () => memo("bx", () => new T3.BoxGeometry(1, 1, 1)), ball: () => memo("bl", () => new T3.SphereGeometry(1, 20, 14)), disc: () => memo("dc", () => new T3.CircleGeometry(1, 28)), cyl: () => memo("cy", () => new T3.CylinderGeometry(1, 1, 1, 28)),
  smile: () => memo("sm", () => new T3.TorusGeometry(1, .2, 5, 10, Math.PI)), thobe: () => memo("tb", () => new T3.CylinderGeometry(.62, 1, 1, Q ? 24 : 14)), cone: () => memo("cn", () => new T3.ConeGeometry(1, 1, 12)), leaf: () => memo("lf", () => new T3.ConeGeometry(1, 1, 4)), pyr: () => memo("py", () => new T3.ConeGeometry(1, 1, 4, 1)), low: () => memo("lo", () => new T3.SphereGeometry(1, Q ? 20 : 14, Q ? 14 : 10)), mini: () => memo("mi", () => new T3.SphereGeometry(1, 8, 6)), tor: () => memo("to", () => new T3.TorusGeometry(1, .16, 6, 18)), post: () => memo("po", () => new T3.CylinderGeometry(1, 1, 1, 8)), rock: () => memo("ic", () => new T3.IcosahedronGeometry(1, 1))
};
const mat = (c, o) => new T3.MeshLambertMaterial({color: c, ...o}), dark = c => { const d = "#" + new T3.Color(c).multiplyScalar(.72).getHexString(); if (MR[c]) MR[d] = MR[c]; return d; };
function mesh(g, m, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx) { const o = new T3.Mesh(g, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); return o; }
function txt(t, c, w = 256, h = 64, f = 40) { const v = document.createElement("canvas"); v.width = w; v.height = h; const x = v.getContext("2d"); x.font = `800 ${f}px system-ui`; x.textAlign = "center"; x.textBaseline = "middle"; x.lineWidth = 9; x.strokeStyle = "rgba(0,0,0,.65)"; x.lineJoin = "round"; x.strokeText(t, w / 2, h / 2, w - 12); x.fillStyle = c; x.fillText(t, w / 2, h / 2, w - 12); const q = new T3.CanvasTexture(v); q.colorSpace = T3.SRGBColorSpace; return q; }
// دمج قطع كثيرة ملونة في شبكة واحدة: رسمة واحدة بدل عشرين
// خشونة ومعدنية وتوهج لكل لون: ذهب، فولاذ، خشب، بشرة، قشر البطيخ
const MR = {}; [["#ffd166 #d8a531 #b27d17 #ffc531 #d99a12 #fff0b0 #e9c46a", [.3, .72, 0]], ["#d7dde0 #c9d1d6 #cfd8dc #2f3440 #22262b #d08a4e", [.28, .75, 0]], ["#8a5a34 #7a4a24 #a8703c #9c6a3f #5b3a26 #3a2419", [.62, 0, 0]], ["#d9a074 #e0ab80 #f0c39c #edc09a #e8b68c #b87a4e #d59a6c", [.55, 0, 0]], ["#2f8f46 #1c5f2d #175427 #241a18", [.22, 0, 0]], ["#2f7f8f", [.2, .1, 0]]].forEach(([l, v]) => l.split(" ").forEach(c => { MR[c] = v; }));
if (window.MR2) Object.assign(MR, MR2);
// خشونة لكل سطح: حبيبات للحجر والجص، وألياف للخشب، وبروز خفيف يلتقط الضوء. كلها من صورة 256 مرسومة بالكود
const addMR = m => { const hi = Q > 1; m.onBeforeCompile = h => { h.uniforms.uDet = {value: detail()}; h.vertexShader = "attribute vec3 mr; varying vec3 vMr; varying vec3 vOp; varying vec3 vOn;\n" + h.vertexShader.replace("#include <color_vertex>", "#include <color_vertex>\nvMr = mr; vOp = position * vec3(length(modelMatrix[0].xyz), length(modelMatrix[1].xyz), length(modelMatrix[2].xyz)); vOn = normal;"); h.fragmentShader = "uniform sampler2D uDet; varying vec3 vMr; varying vec3 vOp; varying vec3 vOn;\n" + h.fragmentShader.replace("#include <color_fragment>", `#include <color_fragment>
vec3 aN = abs(vOn); vec2 dU = aN.y > .6 ? vOp.xz : aN.x > .6 ? vOp.zy : vOp.xy; float wd = step(.605, vMr.x) * step(vMr.x, .635); vec2 wU = dU.x * dU.x > 0. && aN.y > .6 ? dU.yx : dU; float dT = mix(texture2D(uDet, dU * .23).r * .65 + texture2D(uDet, dU * .9).r * .35, texture2D(uDet, wU.yx * vec2(1.1, .16)).g, wd); float dA = mix(.62, .22, step(.5, vMr.y)) * step(.3, vMr.x + vMr.y); diffuseColor.rgb *= 1. + (dT - .5) * dA * (1. - min(vMr.z, 1.));`).replace("#include <normal_fragment_maps>", hi ? `#include <normal_fragment_maps>
{ vec3 sX = dFdx(-vViewPosition), sY = dFdy(-vViewPosition), R1 = cross(sY, normal), R2 = cross(normal, sX); float fD = dot(sX, R1); vec3 gR = sign(fD) * (dFdx(dT) * R1 + dFdy(dT) * R2); normal = normalize(abs(fD) * normal - .055 * dA * gR); }` : "#include <normal_fragment_maps>").replace("#include <roughnessmap_fragment>", "float roughnessFactor = clamp(vMr.x + (dT - .5) * .35, .05, 1.);").replace("#include <metalnessmap_fragment>", "float metalnessFactor = vMr.y;").replace("#include <emissivemap_fragment>", "totalEmissiveRadiance += vColor.rgb * vMr.z;"); }; m.customProgramCacheKey = () => "mr" + hi; return m; };
let VC = null, TM = null; const vmat = () => VC || (VC = addMR(Q > 1 ? new T3.MeshStandardMaterial({vertexColors: true}) : new T3.MeshLambertMaterial({vertexColors: true}))), tmat = () => TM || (TM = Q > 1 ? new T3.MeshStandardMaterial({roughness: .62, map: tileMap(), bumpMap: tileMap(), bumpScale: 1.6}) : new T3.MeshLambertMaterial({map: tileMap()}));
function fuse(parts) {
  let T = 0; parts.forEach(([g]) => { T += g.index ? g.index.count : g.attributes.position.count; });
  const P = new Float32Array(T * 3), N = new Float32Array(T * 3), C = new Float32Array(T * 3), X = new Float32Array(T * 3), c = new T3.Color(), M = new T3.Matrix4(), inv = new T3.Matrix4(), v = new T3.Vector3(), q = new T3.Quaternion(), e = new T3.Euler(), A = new T3.Vector3(), B = new T3.Vector3(); let o = 0;
  parts.forEach(([g, col, x = 0, y = 0, z = 0, a = 1, b = a, d = a, rx = 0, ry = 0, rz = 0, em = 0]) => {
    const mr = MR[col] || [.8, 0, 0]; c.set(col); M.compose(A.set(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), B.set(a, b, d)); const p = g.attributes.position, n = g.attributes.normal, ix = g.index, L = ix ? ix.count : p.count; inv.copy(M).invert().transpose();
    for (let i = 0; i < L; i++, o += 3) { const k = ix ? ix.getX(i) : i; v.fromBufferAttribute(p, k).applyMatrix4(M); P[o] = v.x; P[o + 1] = v.y; P[o + 2] = v.z; v.fromBufferAttribute(n, k).transformDirection(inv); N[o] = v.x; N[o + 1] = v.y; N[o + 2] = v.z; C[o] = c.r; C[o + 1] = c.g; C[o + 2] = c.b; X[o] = mr[0]; X[o + 1] = mr[1]; X[o + 2] = em; }
  });
  const g = new T3.BufferGeometry(); [["position", P], ["normal", N], ["color", C], ["mr", X]].forEach(([k, a]) => g.setAttribute(k, new T3.BufferAttribute(a, 3))); return g;
}
// ====== شخصيات واقعية: مجسمات بشرية (MakeHuman / HumanForge، رخصة CC0) خففناها، والحركة محسوبة بالكود ======
const HN = ["hip", "sp", "ch", "nk", "hd", "la", "lf", "lh", "ra", "rf", "rh", "lt", "ls", "lo", "rt", "rs", "ro"], HP = [-1, 0, 1, 2, 3, 2, 5, 6, 2, 8, 9, 0, 11, 12, 0, 14, 15], ROBE = [1, 2, 3, 4], HS = 1.5, HD = [], hmats = [];
async function loadHuman(n) {
  const u = `party/c${n}`, [b, img] = await Promise.all([fetch(u + ".bin?v=17").then(r => { if (!r.ok) throw Error(u); return r.arrayBuffer(); }), new T3.TextureLoader().loadAsync(u + ".webp?v=17")]);
  const hl = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, hl))), v = h.v; let o = 4 + hl; const p = new Int16Array(b, o, v * 4), P = new Float32Array(v * 3); for (let i = 0; i < v; i++) for (let k = 0; k < 3; k++) P[i * 3 + k] = p[i * 4 + k] / 32767 * h.s; o += v * 8;
  const g = new T3.BufferGeometry(), A = (n, a, k, z) => g.setAttribute(n, new T3.BufferAttribute(a, k, z)); A("position", P, 3); A("normal", new Int8Array(b, o, v * 4), 4, true); o += v * 4; A("uv", new Uint16Array(b, o, v * 2), 2, true); o += v * 4; A("skinIndex", new Uint8Array(b, o, v * 4), 4); o += v * 4; A("skinWeight", new Uint8Array(b, o, v * 4), 4, true); o += v * 4; g.setIndex(new T3.BufferAttribute(new Uint16Array(b, o, h.i), 1)); const lod = new Uint16Array(b, o + h.i * 2, h.l);
  img.flipY = false; img.colorSpace = T3.SRGBColorSpace; img.anisotropy = 4; const J = HP.map((_, i) => new T3.Vector3(h.j[i * 3], h.j[i * 3 + 1], h.j[i * 3 + 2])), D = (a, b) => J[b].clone().sub(J[a]).normalize(), L = (a, b) => J[b].distanceTo(J[a]);
  gc["hm" + n] = g; HD[n] = {g, img, J, lod, inv: J.map(j => new T3.Matrix4().makeTranslation(-j.x, -j.y, -j.z)), d: {5: D(5, 6), 6: D(6, 7), 8: D(8, 9), 9: D(9, 10), 11: D(11, 12), 12: D(12, 13), 14: D(14, 15), 15: D(15, 16)}, lt: L(11, 12), ls: L(12, 13)};
}
const rim = m => { m.onBeforeCompile = h => { h.fragmentShader = h.fragmentShader.replace("#include <emissivemap_fragment>", "#include <emissivemap_fragment>\n{ float rF = pow(1. - clamp(abs(dot(normalize(vViewPosition), normal)), 0., 1.), 3.2); totalEmissiveRadiance += vec3(1., .62, .34) * rF * .3 * (diffuseColor.rgb + .18); }"); }; m.customProgramCacheKey = () => "rim"; return m; };
const hmat = n => dress(n) && hmats[n] || (hmats[n] = Q > 1 ? rim(new T3.MeshStandardMaterial({map: HD[n].img, bumpMap: HD[n].img, bumpScale: 1.6, alphaTest: .4, side: T3.DoubleSide, roughness: .66, envMapIntensity: 1})) : new T3.MeshLambertMaterial({map: HD[n].img, alphaTest: .4, side: T3.DoubleSide}));
function human(n, m) {
  const h = dress(n), bones = h.J.map((j, i) => { const b = new T3.Bone(); b.position.copy(j); if (HP[i] >= 0) b.position.sub(h.J[HP[i]]); return b; }); bones.forEach((b, i) => { if (HP[i] >= 0) bones[HP[i]].add(b); });
  const o = new T3.SkinnedMesh(h.g, m || hmat(n)); o.hm = m ? -1 : n; o.add(bones[0]); o.bind(new T3.Skeleton(bones, h.inv), new T3.Matrix4()); o.frustumCulled = false; o.H = {h, bones, w: bones.map(() => new T3.Quaternion()), a: null, robe: ROBE.includes(h.base == null ? n : h.base)}; o.castShadow = true; if (!m) gear(o, n); return o;
}
// زوايا الوضعية: فخذ وركبة لكل رجل، وعضد ومباعدة وكوع لكل يد، وميل الجسم ولفّه والرأس
const AQ = {};
function setPose(H, t, k) {
  if (!AQ.q) { AQ.q = new T3.Quaternion(); AQ.r = new T3.Quaternion(); AQ.e = new T3.Euler(); AQ.v = new T3.Vector3(); }
  const a = H.a ? H.a : (H.a = t.slice()); for (let i = 0; i < t.length; i++) a[i] += (t[i] - a[i]) * k; const B = H.bones, w = H.w, q = AQ.q, v = AQ.v;
  const E = (i, x, y, z) => { B[i].quaternion.setFromEuler(AQ.e.set(x, y, z)); if (HP[i] < 0) w[i].copy(B[i].quaternion); else w[i].multiplyQuaternions(w[HP[i]], B[i].quaternion); }, aim = (i, x, y, z) => { q.setFromUnitVectors(H.h.d[i], v.set(x, y, z).normalize()); w[i].copy(q); B[i].quaternion.copy(w[HP[i]]).invert().multiply(q); };
  E(0, a[10] * .45, a[11], a[12]); E(1, a[10] * .3, -a[11] * .7, -a[12] * .5); E(2, a[10] * .25, -a[11] * .9, -a[12] * .5); E(3, -a[10] * .4 + a[13] * .3, a[11] * .3, 0); E(4, -a[10] * .5 + a[13] * .7, a[11] * .3 + a[14], a[12] * -.4);
  let low = 9; [[11, 0, 1], [14, 2, -1]].forEach(([i, j, s]) => { const th = a[j], sh = th - a[j + 1], ox = s * .06; aim(i, ox, -Math.cos(th), Math.sin(th)); aim(i + 1, ox * .6, -Math.cos(sh), Math.sin(sh)); const ft = Math.max(-.2, Math.min(.9, -sh * .62)); w[i + 2].setFromEuler(AQ.e.set(ft, 0, 0)); B[i + 2].quaternion.copy(w[i + 1]).invert().multiply(w[i + 2]); low = Math.min(low, -Math.cos(th) * H.h.lt - Math.cos(sh) * H.h.ls - Math.max(0, ft) * .1); });
  [[5, 4, 1], [8, 7, -1]].forEach(([i, j, s]) => { const al = a[j], ab = a[j + 1], fa = al + a[j + 2]; aim(i, s * Math.sin(ab), -Math.cos(ab) * Math.cos(al), Math.cos(ab) * Math.sin(al)); const f = ab * .45 - (a[j + 2] > .8 ? .22 : 0); aim(i + 1, s * Math.sin(f), -Math.cos(f) * Math.cos(fa), Math.cos(f) * Math.sin(fa)); });
  B[0].position.y = H.h.J[0].y - (H.h.lt + H.h.ls) * .997 - low;
}
function gait(c, v, now, i, o) {
  const R = c.H.robe, sn = Math.sin(c.run), cs = Math.cos(c.run), A = (R ? .55 : .92) * v, K = R ? .75 : 1.3, br = Math.sin(now / 700 + i * 1.7) * .03, t = c.tp || (c.tp = Array(15).fill(0)), S = (...p) => p.forEach((x, k) => { t[k] = x; });
  if (o.air) S(.95, 1.35, -.25, .7, 1.7, .75, .5, 1.9, .75, .5, .1, 0, 0, -.1, 0);
  else if (v > .06) S(A * sn + .12 * v, v * (.22 + K * Math.max(0, cs)), -A * sn + .12 * v, v * (.22 + K * Math.max(0, -cs)), -sn * .8 * v - .15 * v, .2, .35 + 1.2 * v, sn * .8 * v - .15 * v, .2, .35 + 1.2 * v, .3 * v, sn * .16 * v, 0, .05, 0);
  else S(.03, .06, -.03, .06, .06 + br, .15, .3, .03 - br, .15, .3, br, 0, Math.sin(now / 1100 + i) * .025, 0, Math.sin(now / 1500 + i * 2) * .3);
  if (o.ride) { const f = Math.sin(now / 120 + i) * .08 * v; S(1.15 + f, 1.25, 1.15 - f, 1.25, .85 + f, .12, .5, .85 - f, .12, .5, .18 * v, 0, 0, 0, 0); }
  if (o.sit) S(1.5, 1.5, 1.5, 1.5, .5, .2, .7, .5, .2, .7, 0, 0, 0, 0, Math.sin(now / 500) * .3);
  if (o.push > .05) { t[4] = t[7] = 1.5; t[5] = t[8] = .1; t[6] = t[9] = .08; t[10] = .42; }
  if (o.stun) { const f = Math.sin(now / 55); t[4] = 2.3 + f * .4; t[7] = 2.3 - f * .4; t[5] = t[8] = .8; t[10] = -.4; t[12] = f * .25; }
  if (o.bomb) { t[4] = t[7] = 2.75; t[5] = t[8] = .22; t[6] = t[9] = .25; }
  if (o.win) { const f = Math.sin(now / 170 + i); S(.1 + f * .12, .25, .1 - f * .12, .25, 2.6 + f * .25, .3, .3, 2.6 - f * .25, .3, .3, 0, f * .3, f * .1, -.1, 0); }
  if (o.dive) S(-.35, .3, -.2, .5, 2.9, .2, .1, 2.8, .25, .15, 1.15, 0, 0, -.5, 0);
  if (o.tug) { const k = o.tug; S(.75, .5, .2, .55, 1.25, -.12, .5 * k, 1.2, -.12, .75 * k, -.62 * k, 0, 0, .25, 0); }
  if (o.clap) { const f = Math.sin(now / 75 + i); S(.03, .05, -.03, .05, .75, .12 + f * .1, 1.15, .75, .12 + f * .1, 1.15, .05, 0, Math.sin(now / 400 + i) * .05, 0, 0); }
  return t;
}
function hero(p, team) {
  const key = [p.id, p.c, p.name, team].join("|"), old = pool.get(key);
  if (old) { root.add(old.g, old.sh, old.ring, old.tag); if (old.ar) root.add(old.ar); old.H.a = old.tp = null; old.ln = old.lv = old.uv = old.py = old.top = null; old.fall = 0; old.b.rotation.set(0, 0, 0); old.b.scale.setScalar(HS); return Object.assign(old, {nq: 0, x: 0, y: 0, z: 0, run: 0, pa: 0, v: 0}); }
  const h = heroNew(p, team); pool.set(key, h); return h;
}
function heroNew(p, team) {
  const n = p.c % 16, c = COL[n], g = new T3.Group(), b = (() => { try { return human(n); } catch (e) { console.log(e); return human(n < 8 ? n : LOOK[n - 8].b); } })(); b.scale.setScalar(HS); g.add(b);
  if (b.cape) g.cape = b.cape; const sh = new T3.Object3D(); sh.rotation.x = -Math.PI / 2;
  const me = p.id === myId, tc = team == null ? c : team ? "#ff8a2b" : "#2f8df0", ring = mesh(memo("rg" + me, () => new T3.RingGeometry(me ? .8 : .78, me ? 1.06 : .88, 32)), memo("rm" + tc + me, () => new T3.MeshBasicMaterial({color: tc, transparent: true, opacity: me ? 1 : .8, depthWrite: false, toneMapped: false})), 0, .03, 0); ring.rotation.x = -Math.PI / 2;
  const tag = new T3.Sprite(new T3.SpriteMaterial({map: (() => { try { return txt(p.name, me ? "#ffd166" : "#fff"); } catch (e) { return null; } })(), depthTest: false, transparent: true, toneMapped: false, fog: false})); tag.scale.set(3.6, .9, 1); tag.renderOrder = 5;
  const bomb = new T3.Mesh(memo("bmb", () => fuse([[G3.low(), "#22262b", 0, 3.1, .1, .5], [G3.post(), "#d9a05b", .15, 3.6, .1, .07, .28, .07], [G3.puff(), "#ff8a2b", .15, 3.82, .1, 1.5, 1.5, 1.5, 0, 0, 0, 2.5]])), vmat()); bomb.visible = false; g.add(bomb);
  let ar = null; if (me) { ar = new T3.Mesh(memo("arw", () => fuse([[G3.pyr(), "#ffc632", 0, 0, 0, .34, .5, .34, Math.PI, 0, 0, .6]])), vmat()); root.add(ar); }
  root.add(g, sh, ring, tag); return {q: new T3.Quaternion(), H: b.H, g, b, sh, ring, tag, bomb, ar, x: 0, y: 0, z: 0, run: 0, pa: 0, v: 0, me};
}
// المناظر: نخل وبيوت شعر وجمال وبيوت حارة وواجهة وردية وسوق
const DECO = {
  palm(a, x, y, z, k = 1) { for (let i = 0; i < 5; i++) a(G3.thobe(), i % 2 ? "#8a5a34" : "#9c6a3f", x + i * i * .035 * k, y + (.45 + i * .85) * k, z, .27 * k, .95 * k, .27 * k); const tx = x + .75 * k, ty = y + 4.4 * k; for (let i = 0; i < 8; i++) { const t = i * .785, c = i % 2 ? "#2f9e4f" : "#42b862"; a(G3.leaf(), c, tx + Math.cos(t) * .95 * k, ty + .12 * k, z + Math.sin(t) * .95 * k, .3 * k, 2.1 * k, .1 * k, 0, -t, -1.85); } for (let i = 0; i < 4; i++) a(G3.low(), "#c9602a", tx + Math.cos(i * 1.6) * .3 * k, ty - .3 * k, z + Math.sin(i * 1.6) * .3 * k, .17 * k); },
  tent(a, x, y, z, k = 1) { a(G3.box(), "#2b211d", x, y + 1.75 * k, z + 1.05 * k, 5.4 * k, .14 * k, 2.5 * k, .42); a(G3.box(), "#2b211d", x, y + 1.75 * k, z - 1.05 * k, 5.4 * k, .14 * k, 2.5 * k, -.42); for (let i = 0; i < 4; i++) a(G3.box(), i % 2 ? "#f3e6cf" : "#c3202f", x + (i - 1.5) * 1.35 * k, y + 1.79 * k, z + 1.05 * k, .3 * k, .15 * k, 2.5 * k, .42); a(G3.box(), "#7a1f28", x, y + .7 * k, z - 1.9 * k, 5.2 * k, 1.4 * k, .1); [-2.6, 0, 2.6].forEach(q => a(G3.post(), "#7a4a24", x + q * k, y + .75 * k, z + 2.1 * k, .07 * k, 1.6 * k, .07 * k)); a(G3.box(), "#c3202f", x, y + .06, z, 4.6 * k, .1, 3 * k); a(G3.box(), "#ffd166", x, y + .08, z, 3.6 * k, .1, 2 * k); },
  camel(a, x, y, z, k = 1, s = 1) { const c = "#d2a065", d = "#b98549"; a(G3.low(), c, x, y + 1.7 * k, z, 1.1 * k, .6 * k, .55 * k); a(G3.low(), d, x, y + 2.25 * k, z, .48 * k, .55 * k, .42 * k); a(G3.box(), "#c3202f", x, y + 2.05 * k, z, .95 * k, .5 * k, 1.05 * k); a(G3.box(), "#ffd166", x, y + 1.85 * k, z, .97 * k, .1 * k, 1.1 * k); a(G3.post(), c, x + s * 1.3 * k, y + 2.25 * k, z, .19 * k, 1.35 * k, .19 * k, 0, 0, -s * .55); a(G3.low(), c, x + s * 1.85 * k, y + 2.9 * k, z, .42 * k, .23 * k, .23 * k); [[-.7, -.3], [-.7, .3], [.7, -.3], [.7, .3]].forEach(p => a(G3.post(), d, x + p[0] * k, y + .65 * k, z + p[1] * k, .13 * k, 1.35 * k, .13 * k)); },
  house(a, x, y, z, k = 1, c = "#efd9b4", h = 1) { const H = 3.4 * h * k; a(G3.box(), c, x, y + H / 2, z, 3.4 * k, H, 3 * k); a(G3.box(), dark(c), x, y + H, z, 3.7 * k, .25 * k, 3.3 * k); [-1.4, -.5, .5, 1.4].forEach(q => a(G3.box(), c, x + q * k, y + H + .3 * k, z + 1.5 * k, .45 * k, .4 * k, .3 * k)); const arch = (ax, ay, w, hh, col, em = 0) => { a(G3.box(), col, ax, ay + hh / 2, z + 1.52 * k, w, hh, .06, 0, 0, 0, em); a(G3.disc(), col, ax, ay + hh, z + 1.56 * k, w / 2, w / 2, w / 2, 0, 0, 0, em); }; arch(x, y, .95 * k, 1.35 * k, "#2f7f8f"); arch(x - 1.1 * k, y + H * .58, .5 * k, .5 * k, "#ffb54a", 1.1); arch(x + 1.1 * k, y + H * .58, .5 * k, .5 * k, "#5b3a26"); },
  petra(a, x, y, z, k = 1) { const c = "#d98263", d = "#b9603f", e = "#ecab8a"; a(G3.box(), "#c06d4c", x, y + 5 * k, z - 1.2 * k, 15 * k, 13 * k, 2 * k); a(G3.box(), c, x, y + 4.6 * k, z, 8.6 * k, 9.6 * k, 1 * k); a(G3.box(), "#5a2a1c", x, y + 1.7 * k, z + .45 * k, 1.7 * k, 3.4 * k, .4 * k); [-3.7, -2.2, -1.2, 1.2, 2.2, 3.7].forEach(q => { a(G3.post(), e, x + q * k, y + 2 * k, z + .8 * k, .3 * k, 4 * k, .3 * k); a(G3.box(), d, x + q * k, y + 4.05 * k, z + .8 * k, .75 * k, .25 * k, .75 * k); }); a(G3.box(), e, x, y + 4.45 * k, z + .75 * k, 8.7 * k, .55 * k, 1.1 * k); a(G3.pyr(), d, x, y + 5.3 * k, z + .5 * k, 2.5 * k, 1.2 * k, .5 * k, 0, .785); [-3.4, 3.4].forEach(q => { a(G3.box(), e, x + q * k, y + 6.6 * k, z + .6 * k, 1.6 * k, 2.8 * k, .8 * k); a(G3.pyr(), d, x + q * k, y + 8.4 * k, z + .6 * k, 1.2 * k, 1 * k, .8 * k, 0, .785); }); a(G3.post(), e, x, y + 6.9 * k, z + .7 * k, 1.05 * k, 2.6 * k, .7 * k); a(G3.cone(), d, x, y + 8.9 * k, z + .7 * k, 1.3 * k, 1.5 * k, .9 * k); a(G3.low(), e, x, y + 9.8 * k, z + .7 * k, .35 * k); },
  stall(a, x, y, z, k = 1, c = "#e4572e") { a(G3.box(), "#8a5a34", x, y + .55 * k, z, 2.8 * k, 1.1 * k, 1.3 * k); for (let i = 0; i < 6; i++) a(G3.box(), i % 2 ? "#fff4dc" : c, x + (i - 2.5) * .5 * k, y + 2.5 * k, z + .3 * k, .5 * k, .1 * k, 2.1 * k, .3); [-1.35, 1.35].forEach(q => a(G3.post(), "#7a4a24", x + q * k, y + 1.4 * k, z + .9 * k, .06 * k, 2.4 * k, .06 * k)); const F = ["#ff8a2b", "#d8232f", "#3f9e4f", "#ffc531"]; for (let i = 0; i < 12; i++) a(G3.low(), F[i >> 2 > 2 ? 3 : i >> 2], x + (i % 6 - 2.5) * .42 * k, y + 1.25 * k, z + (i < 6 ? -.25 : .25) * k, .21 * k); },
  dallah(a, x, y, z, k = 1) { const c = "#d8a531", d = "#b27d17"; a(G3.low(), c, x, y + 1.1 * k, z, 1 * k, 1.1 * k, 1 * k); a(G3.thobe(), c, x, y + 2.3 * k, z, .62 * k, 1.2 * k, .62 * k); a(G3.cone(), d, x, y + 3.35 * k, z, .5 * k, 1 * k, .5 * k); a(G3.low(), c, x, y + 3.95 * k, z, .14 * k); a(G3.leaf(), d, x + 1 * k, y + 2.5 * k, z, .25 * k, 1.5 * k, .4 * k, 0, 0, -1.1); a(G3.tor(), d, x - .95 * k, y + 1.8 * k, z, .65 * k, .8 * k, .7 * k); a(G3.thobe(), d, x, y + .12 * k, z, .8 * k, .3 * k, .8 * k); },
  dune(a, x, y, z, r, c) { a(G3.low(), c, x, y, z, r, r * .3, r * .7); },
  lamps(a, y, z) { const F = ["#ffd166", "#ff70b5", "#25c6c0", "#ff8a2b"]; for (let i = 0; i < 9; i++) { const q = (i - 4) / 4, X = q * 8, Y = y + q * q * 1.4; a(G3.post(), "#5b3a26", X, Y + .35, z, .03, .5, .03); a(G3.rock(), F[i % 4], X, Y, z, .24, .32, .24, 0, 0, 0, 1.5); } }
};
const THEME = {desert: ["#ffd9a3", "#e9b872"], tent: ["#ffc79a", "#e2ab6a"], petra: ["#ffd3bd", "#d99272"], village: ["#a9def2", "#dcc08a"], souq: ["#f7c6a0", "#cf9a63"]};
function scenery(th, race) {
  const o = [], a = (...p) => o.push(p), y = -6, D = DECO, sand = THEME[th][1], L = race || 0;
  for (let i = 0; i < 9; i++) D.dune(a, (i % 2 ? 1 : -1) * (15 + i % 3 * 4), y, 6 - i * (L ? 10 : 5), 8 + i % 4 * 2, i % 2 ? sand : dark(sand));
  if (L) { for (let z = -4, i = 0; z > -L - 14; z -= 8, i++) { const x = 9.5 + i % 2 * 1.2, H = ["#efd9b4", "#e8c9a0", "#f3e3c6", "#e2b893"]; if (th === "village") { D.house(a, -x, y + .5, z, 1.5, H[i % 4], 1 + i % 3 * .25); D.house(a, x, y + .5, z - 3, 1.5, H[(i + 2) % 4], 1.25 - i % 2 * .2); } else { D.palm(a, -x, y, z, 1.7); D.palm(a, x, y, z - 3, 1.6); } } if (th === "petra") D.petra(a, 0, y + 2, -L - 13, 1.25); else { D.palm(a, -6, y, -L - 8, 2); D.palm(a, 5, y, -L - 9, 2); } }
  else {
    if (th === "petra") { D.petra(a, 0, y, -20, 1.35); D.palm(a, -9, y, -13, 1.6); D.palm(a, 8.5, y, -13, 1.5); D.camel(a, -6, y, -12, 1.1); }
    if (th === "desert") { D.camel(a, -5, y, -14, 1.5); D.camel(a, 1, y, -17, 1.4); D.camel(a, 6.5, y, -15, 1.2, -1); D.palm(a, -9.5, y, -13, 1.8); D.palm(a, 9.5, y, -14, 1.7); D.tent(a, 0, y, -25, 1.7); D.dallah(a, 9.5, y, -4, 1.1); }
    if (th === "tent") { D.tent(a, 0, y, -17, 1.9); D.dallah(a, -7, y, -12.5, 1.25); D.palm(a, 7.5, y, -13, 1.8); D.camel(a, 8, y, -20, 1.5, -1); D.palm(a, -10, y, -20, 2); D.lamps(a, 2.2, -11); }
    if (th === "village") { D.house(a, -7.5, y, -15, 1.5, "#efd9b4", 1.2); D.house(a, -1.8, y, -17, 1.5, "#e8c9a0", 1.5); D.house(a, 4, y, -15, 1.5, "#f3e3c6", 1.1); D.house(a, 9.6, y, -17, 1.5, "#e2b893", 1.4); D.palm(a, 1.2, y, -12.5, 1.5); D.palm(a, -10.8, y, -11, 1.5); D.lamps(a, 1.6, -11.5); }
    if (th === "souq") { D.stall(a, -6, y, -13, 1.6); D.stall(a, .2, y, -14, 1.6, "#1f8a8a"); D.stall(a, 6.4, y, -13, 1.6, "#a45cf0"); D.house(a, -5, y, -20, 1.7, "#efd9b4", 1.3); D.house(a, 2, y, -21, 1.7, "#e2b893", 1.5); D.house(a, 8.5, y, -20, 1.7, "#f3e3c6", 1.2); D.lamps(a, 1.5, -10.5); }
    D.palm(a, -13, y, 3, 1.5); D.palm(a, 13, y, 1, 1.5);
  }
  const m = new T3.Mesh(fuse(o), vmat()); m.frustumCulled = false; return m;
}
// ارتفاع الشمس واتجاهها لكل مكان. السماء تُحسب بتشتت رايلي مرة واحدة وتُخزّن ألوانها، فلا تكلف شيئاً أثناء اللعب
const SKIN = ["#d9a074", "#e0ab80", "#f0c39c", "#edc09a"];
const SUN = {desert: [7, -.5, "#ffd9a8"], tent: [4, .45, "#ffcf9c"], petra: [10, -.7, "#ffd9ac"], village: [13, .6, "#ffdcae"], souq: [5, -.35, "#ffd2a0"]}, skyC = {};
function sky(th) {
  if (skyC[th]) return skyC[th]; const [el, az] = SUN[th], e = el * Math.PI / 180, sd = new T3.Vector3(Math.sin(az) * Math.cos(e), Math.sin(e), -Math.cos(az) * Math.cos(e)), bR = [5.8e-6, 13.5e-6, 33.1e-6], bM = 5e-6, p = dome.geometry.attributes.position, c = new Float32Array(p.count * 3), v = new T3.Vector3(), day = Math.min(1, el / 30), low = Math.pow(1 - sd.y, 4);
  const at = v => { const y = Math.max(.015, v.y), am = 1 / (y + .15 * Math.pow(Math.max(3.9, 93.885 - Math.acos(y) * 57.3), -1.253)), mu = v.dot(sd), pR = .0597 * (1 + mu * mu), pM = .0796 * (1 - .58) / Math.pow(1.5776 - 1.52 * mu, 1.5), as = 1 / (sd.y + .09); const ho = Math.pow(1 - y, 3) * (1 - day), ze = (1 - day) * y; return bR.map((b, n) => { const tint = 1 + ho * [.55, -.12, -.5][n] + ze * [.35, -.1, .45][n], tr = Math.exp(-(b * 8400 + bM * 1250) * am), li = Math.exp(-b * 8400 * as * 1.7); return Math.min(1.1, tint * (b * pR + bM * pM) / (b + bM) * (1 - tr) * 9.5 * (li * low + (1 - low)) * (.75 + day * .25) + .02); }); };
  for (let i = 0; i < p.count; i++) c.set(at(v.fromBufferAttribute(p, i).normalize()), i * 3);
  const hz = new T3.Color(...at(v.set(0, .05, -1).normalize())); return skyC[th] = {c, sd, hz, env: null};
}
function useSky(th) {
  const k = sky(th), t = THEME[th]; dome.geometry.setAttribute("color", new T3.Float32BufferAttribute(k.c, 3)); glow.position.copy(k.sd).multiplyScalar(310); const z = SUN[th][0] > 25 ? 66 : 115; glow.scale.set(z, z, 1); glow.material.color.set(SUN[th][2]); sun.color.set(SUN[th][2]);
  const f = new T3.Color(t[0]).lerp(k.hz, .45); scene.background = f; scene.fog = new T3.Fog(f, 75, 230);
  // انعكاسات جاهزة من السماء بدل تتبع الأشعة
  if (Q > 1 && !k.env) { const s = new T3.Scene(), d = dome.clone(), g = new T3.Mesh(G3.disc(), new T3.MeshBasicMaterial({color: t[1]})), b = new T3.Mesh(G3.ball(), new T3.MeshBasicMaterial({color: 0xffffff})); g.scale.setScalar(300); g.rotation.x = -Math.PI / 2; g.position.y = -4; b.material.color.setRGB(9, 7.5, 5.5); b.scale.setScalar(9); b.position.set(-40, 60, 45); s.add(d, g, b); const pm = new T3.PMREMGenerator(ren), tm = ren.toneMapping; k.env = pm.fromScene(s, .03, .1, 400).texture; ren.toneMapping = tm; pm.dispose(); g.material.dispose(); b.material.dispose(); }
  scene.environment = Q > 1 ? k.env : null; scene.environmentIntensity = 1; Live.sky();
}
// أشعة ضوء شكلية: شرائح شفافة أطرافها تتلاشى
function beams(th, race) {
  const P = [], C = [], c = new T3.Color(SUN[th][2]), one3 = (x, y, z, w, h, dx, k) => { const V = (u, v, b) => { P.push(x + u * w * (1 + v * .9) - v * dx, y - v * h, z + v * 4.5); C.push(c.r * b, c.g * b, c.b * b); }, q = (a, b) => { const i = Math.abs(a) ? 0 : k, j = Math.abs(b) ? 0 : k; [[0, 0, .3, 1], [.3, 1, 1, 0]].forEach(([u, f, v, g]) => { V(a, u, i * f); V(a, v, i * g); V(b, u, j * f); V(b, u, j * f); V(a, v, i * g); V(b, v, j * g); }); }; q(-1, 0); q(0, 1); };
  const s = SUN[th][1] < 0 ? -1 : 1; if (race) for (let i = 0, z = -6; z > -race - 8; z -= 11, i++) one3(s * (7 + i % 2 * 2), 10, z, 1.1, 14, s * 9, .07); else [[-9, 1], [-5.4, 1.6], [-1.5, .9], [2.4, 1.7], [6.4, 1.1], [10, 1.5]].forEach(([x, w], i) => one3(x + s * 4, 11, -15 + i % 2 * 2.5, w, 17, s * 7, .11));
  const g = new T3.BufferGeometry(); g.setAttribute("position", new T3.Float32BufferAttribute(P, 3)); g.setAttribute("color", new T3.Float32BufferAttribute(C, 3)); const m = new T3.Mesh(g, memo("bm", () => new T3.MeshBasicMaterial({vertexColors: true, blending: T3.AdditiveBlending, transparent: true, depthWrite: false, side: T3.DoubleSide, fog: false}))); m.frustumCulled = false; m.renderOrder = 3; return m;
}
// الجمهور: ثماني رسمات فقط لكل المتفرجين
function fans(race, pod) {
  const S = [];
  if (race) for (let r = 0; r < 3; r++) for (let z = 1, i = r; z > -race - 3; z -= 2.1, i++) [-1, 1].forEach(q => { if ((i * 5 + r * 3 + q) % 7) S.push([q * (7.6 + r * 1.15), -1.2 + r * .7, z + r * .4, -q * Math.PI / 2]); });
  else { for (let r = 0; r < 4; r++) for (let i = 0; i < 17; i++) if ((i * 5 + r * 3) % 9) S.push([(i - 8) * 1.25 + r % 2 * .5, -2 + r * .8, -HZ - 2.6 - r * 1.2, 0]); for (let r = 0; r < 3; r++) for (let i = 0; i < 17; i++) { if ((i * 7 + r) % 5) [-1, 1].forEach(q => S.push([q * (HX + 2.6 + r * 1.2), -2 + r * .8, (i - 8) * 1.45, -q * Math.PI / 2])); if (!pod && (i * 3 + r) % 5) S.push([(i - 8) * 1.25, -2 - r * .8, HZ + 2.6 + r * 1.2, Math.PI]); } }
  return HERO.slice(0, 8).map((_, i) => { const l = S.filter((_, k) => (k * 5 + (k >> 3)) % 8 === i), o = inst(fanGeo(i), hmat(i), Math.max(1, l.length)); o.l = l; if (Q < 2) o.count = Math.max(1, Math.ceil(l.length * .55)); o.hm = i; o.visible = Q > 0; root.add(o); return o; });
}
// متفرّج واقف رافع يديه: نثبّت الوضعية مرة واحدة على مجسم من 380 مثلثاً
function fanGeo(n) {
  return memo("fan" + n, () => {
    const h = human(n), G = h.geometry, up = n % 3; setPose(h.H, up === 0 ? [.03, .06, -.03, .06, 2.5, .4, .3, 2.6, .35, .3, 0, 0, 0, -.1, 0] : up === 1 ? [.03, .06, -.03, .06, .8, .12, 1.15, .8, .12, 1.15, .05, 0, 0, 0, 0] : [.03, .06, -.03, .06, 2.4, .3, .5, .2, .2, .5, 0, .1, 0, 0, 0], 1); h.updateMatrixWorld(true); h.skeleton.update();
    const m = new Map(), P = [], U = [], I = [], v = new T3.Vector3(); HD[n].lod.forEach(k => { let q = m.get(k); if (q == null) { q = P.length / 3; m.set(k, q); v.fromBufferAttribute(G.attributes.position, k); h.applyBoneTransform(k, v); P.push(v.x, v.y, v.z); U.push(G.attributes.uv.getX(k), G.attributes.uv.getY(k)); } I.push(q); });
    const g = new T3.BufferGeometry(); g.setAttribute("position", new T3.Float32BufferAttribute(P, 3)); g.setAttribute("uv", new T3.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
  });
}
function wave(now, dt) { cheer = Math.max(0, cheer - dt); const m = dm(), a = cheer > 0 ? .55 : .07, w = cheer > 0 ? 85 : 260; m.scale.set(1.15, 1.15, 1.15); crowd.forEach((o, k) => { o.l.forEach((p, i) => { m.position.set(p[0], p[1] + Math.abs(Math.sin(now / w + i * 1.9 + k)) * a, p[2]); m.rotation.set(0, p[3], Math.sin(now / 300 + i * 2 + k) * .07); m.updateMatrix(); o.setMatrixAt(i, m.matrix); }); o.instanceMatrix.needsUpdate = true; }); m.rotation.set(0, 0, 0); }
// الظلال كلها برسمة واحدة
const IK = {};
function setLimbs() {
  limbs = inst(G3.disc(), memo("shm", () => new T3.MeshBasicMaterial({map: soft("30,16,20"), transparent: true, opacity: .5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2})), chars.length); root.add(limbs);
  if (!IK.s) { ["p", "s"].forEach(k => { IK[k] = new T3.Vector3(); }); IK.q = new T3.Quaternion(); IK.m = new T3.Matrix4(); IK.up = new T3.Vector3(0, 1, 0); IK.z = new T3.Matrix4().makeScale(0, 0, 0); }
}
function shade(c, i, vis) { c.sh.updateMatrix(); limbs.setMatrixAt(i, vis && c.sh.visible ? c.sh.matrix : IK.z); }
// فيزياء خفيفة: الجسم يميل مع التسارع، ويرتدّ من الضربة، وينضغط عند النزول
function body(c, dt, p, gr, sx, sz, mg, seat) {
  const L = c.ln || (c.ln = [0, 0, 0]), V = c.lv || (c.lv = [0, 0, 0]), u = c.uv || (c.uv = [0, 0]), k = Math.min(1, dt * 12), vx = u[0] + (sx / dt - u[0]) * k, vz = u[1] + (sz / dt - u[1]) * k, ax = (vx - u[0]) / dt, az = (vz - u[1]) / dt; u[0] = vx; u[1] = vz;
  const lim = v => cl(v, -.3, .3), tx = seat || mg.ride ? 0 : lim(ax * .0085), tz = seat || mg.ride ? 0 : lim(az * .0085), h = Math.min(dt, .033); [tx, tz, 0].forEach((t, i) => { V[i] = cl(V[i] + ((t - L[i]) * (i > 1 ? 260 : 130) - V[i] * (i > 1 ? 17 : 12)) * h, -9, 9); L[i] = cl(L[i] + V[i] * h, -.55, .55); });
  const vy = (p[1] - (c.py == null ? p[1] : c.py)) / dt; c.py = p[1]; if (!gr) c.fall = Math.min(c.fall || 0, c.y - (c.top = Math.max(c.top == null ? c.y : c.top, c.y))); else if (c.air0) { const f = Math.min(1, -(c.fall || 0) / 2.2); if (f > .12) { V[2] += 2.5 + f * 5; if (Q) dustM.puff(c.x, .08, c.z, 3 + f * 6 | 0, 1 + f * 2, .5, DUSTC[soil()], .6); if (c.me) { Snd.play("land", f, soil()); Hit.shake(.12 + f * .35); if (!calm) shake = Math.max(shake, f * .09); } } c.fall = 0; c.top = null; } c.air0 = !gr;
  const st = Math.floor(c.run / Math.PI); if (st !== c.st0) { c.st0 = st; if (gr && c.v > .45 && !mg.car && !seat) { if (Q && (c.me || Q > 1)) dustM.puff(c.x, .05, c.z, 1, .5, .34, DUSTC[soil()], .45); if (c.me) Snd.play("step", soil(), Math.min(1, c.v)); } }
  const a = p[3], s = Math.sin(a), q = Math.cos(a), f = L[0] * s + L[1] * q, r = L[0] * q - L[1] * s; c.b.rotation.x = f; c.b.rotation.z = -r; const z = cl(L[2], -.12, .3); c.b.scale.set(HS * (1 + z * .35), HS * (1 - z * .6), HS * (1 + z * .35));
}
// ضبابية الحركة: خطوط سرعة خلف كل شيء سريع
function streak(x, y, z, dx, dy, dz, w, col, n = 1) { if (!Q) return; const l = Math.hypot(dx, dy, dz); if (l < .02) return; for (const s of streaks) { if (n <= 0) return; if (s.l > 0) continue; n--; s.l = .2; s.w = w; s.n = l * 1.9; s.q.setFromUnitVectors(IK.up, IK.s.set(dx / l, dy / l, dz / l)); s.p.set(x + rnd(-w, w) * 3.2, y + rnd(-w, w) * 4, z + rnd(-w, w) * 3.2); s.c = col; s.nw = 1; } }
function effects(dt) {
  const m = dm(), c = IK.c || (IK.c = new T3.Color()); let on = false; m.rotation.set(0, 0, 0);
  puffs.forEach((q, i) => { if (q.l <= 0 && !q.on) return; on = true; q.l -= dt; q.on = q.l > 0; q.v[1] -= 14 * dt; q.p.x += q.v[0] * dt; q.p.y += q.v[1] * dt; q.p.z += q.v[2] * dt; m.position.copy(q.p); m.scale.setScalar(q.on ? Math.max(.01, q.l * 2) : 0); m.updateMatrix(); puffM.setMatrixAt(i, m.matrix); puffM.setColorAt(i, c.setHex(q.c)); }); if (on) { puffM.instanceMatrix.needsUpdate = true; if (puffM.instanceColor) puffM.instanceColor.needsUpdate = true; } puffM.visible = on;
  dustM.step(dt, cam); on = false; streaks.forEach((s, i) => { if (s.l <= 0 && !s.on) return; on = true; s.l -= dt; s.on = s.l > 0; const k = s.on ? s.l / .2 : 0; streakM.setMatrixAt(i, IK.m.compose(s.p, s.q, IK.s.set(s.w * k, s.on ? s.n : 0, s.w * k))); if (s.nw) { s.nw = 0; streakM.setColorAt(i, c.set(s.c)); if (streakM.instanceColor) streakM.instanceColor.needsUpdate = true; } }); if (on) streakM.instanceMatrix.needsUpdate = true; streakM.visible = on;
}
let built = "";
function world(s) {
  if (FLAT) {
    if (typeof D2 === "undefined") { gfx().then(ok => ok && S === s && world(s)); return; } const id = s.phase + "|" + s.k + s.r + s.players.map(p => p.id + p.c); if (id.replace(/^(intro|play|res)/, "") === built) return; built = id.replace(/^(intro|play|res)/, ""); F = null; hudK = ""; D2.reset(); root = {}; chars = s.players.map(() => ({x: 0, y: 0, z: 0})); if (isHost && W) take(frameData()); return;
  }
  if (!T3) { gfx().then(ok => ok && S === s && world(s)); return; } const id = s.phase === "end" ? "pod" + s.r + s.players.map(p => p.star) : s.k + s.r + s.players.map(p => p.id + p.c); if (id === built) return; built = id;
  try { assemble(s); bad = 0; } catch (e) { fail(e); }
}
let bad = 0; const pool = new Map();
// فشل بناء الجولة (ذاكرة الهاتف غالباً): نفرّغ ونخفف ونعيد، ولا نكمل بلاعبين غير ظاهرين
function fail(e) { console.log(e); keep("err", String(e && e.stack || e).slice(0, 400)); built = ""; F = null; chars = []; objs = []; pool.forEach(junk); pool.clear(); purge(null); try { if (Q > 0) lowQ(Q - 1); } catch (x) {} if (++bad < 8) setTimeout(() => { if (S && !built && !$("arena").hidden) world(S); }, 150 * bad); }
const wipe = t => { if (t.image && t.image.getContext) t.image.width = t.image.height = 0; };
function junk(h) { [h.g, h.ring, h.tag, h.ar].forEach(o => o && o.parent && o.parent.remove(o)); if (h.b.skeleton) h.b.skeleton.dispose(); if (h.tag.material.map) { h.tag.material.map.dispose(); wipe(h.tag.material.map); } h.tag.material.dispose(); }
// أرضيات الألعاب السابقة تأخذ ذاكرة كبيرة، فنبقي أرضية الجولة الحالية فقط
function purge(k) { const kill = (o, n) => { if (o[n]) { o[n].dispose(); if (o[n].isTexture) wipe(o[n]); delete o[n]; } }; KEYS.forEach(g => { if (g === k) return; ["", "n", "r"].forEach(x => kill(TXC, "f" + g + x)); [true, false].forEach(h => kill(gc, "fm" + g + h)); Object.keys(FL).forEach(d => { ["", "n", "r"].forEach(x => kill(TXC, "r" + g + d + x)); [true, false].forEach(h => kill(gc, "sm" + g + d + h)); }); }); }
function assemble(s) {
  F = null; tq = null; tiles = plat = pane = null; tcol = ""; objs = []; hudK = "";
  pool.forEach(h => [h.g, h.sh, h.ring, h.tag, h.ar].forEach(o => o && root && root.remove(o))); if (root) { scene.remove(root); const kept = new Set(Object.values(gc)); root.traverse(o => { if (o.skeleton) o.skeleton.dispose(); if (o.isInstancedMesh) o.dispose(); else if (o.geometry && !o.isSprite && !kept.has(o.geometry)) o.geometry.dispose(); if (o.material && o.isSprite && !o.keep) { o.material.map.dispose(); o.material.dispose(); } }); } root = new T3.Group(); scene.add(root); purge(s.phase === "end" ? null : s.k); const opt = f => { try { return f(); } catch (e) { console.log(e); keep("err", String(e && e.stack || e).slice(0, 400)); return null; } };
  const pod = s.phase === "end", m = pod ? {f: "c", c: "#f7e9c8", rim: "#c9d1d6", th: "tent"} : MG[s.k], f = m.f; useSky(m.th); sea.position.y = m.open ? -.35 : -10.3; fit.k = ""; yaw = yawD = 0; chase.on = 0;
  chars = s.players.map((p, i) => hero(p, m.team ? s.tm[i] : null)); setLimbs(); const now = new Set(chars); pool.forEach((h, k) => { if (!now.has(h)) { junk(h); pool.delete(k); } });
  const o = [], a = (...p) => o.push(p), D = dark(m.c), rz = Math.PI / 4;
  if (f === "c") { const q = []; const cy = memo("cy6", () => new T3.CylinderGeometry(1, 1, 1, 72)); q.push([cy, m.rim, 0, -.35, 0, 1, .7, 1], [cy, dark(m.rim), 0, -1.1, 0, .8, .9, .8], [cy, m.c, 0, -.33, 0, .9, .7, .9], [cy, D, 0, -.325, 0, .5, .7, .5], [cy, m.c, 0, -.32, 0, .45, .7, .45]); for (let i = 0; i < 16; i++) { const t = i / 16 * 6.283; q.push([G3.box(), i % 2 ? "#c3202f" : D, Math.cos(t) * .7, .015, Math.sin(t) * .7, .1, .02, .1, 0, -t + rz]); } plat = new T3.Mesh(fuse(q), vmat()); plat.castShadow = plat.receiveShadow = true; plat.scale.set(R0 + .25, 1, R0 + .25); root.add(plat); }
  if (f === "w") { a(G3.box(), dark(m.c), 0, -.5, 0, HX * 2, 1, HZ * 2); root.add(ground2(s.k, m)); }
  if (f === "t") { tiles = new T3.InstancedMesh(G3.box(), tmat(), NX * NZ); tiles.frustumCulled = false; tiles.castShadow = tiles.receiveShadow = true; root.add(tiles); tiles.u = Array(NX * NZ).fill(0); }
  if (m.wall && f !== "r") { const w = "#fff4dc", T = "#c3202f"; [-1, 1].forEach(q => { a(G3.box(), w, q * (HX + .2), 0, 0, .4, 1.1, HZ * 2 + .8); a(G3.box(), w, 0, 0, q * (HZ + .2), HX * 2, 1.1, .4); for (let i = 0; i < 9; i++) a(G3.box(), i % 2 ? T : "#1f8a4c", q * (HX + .2), .56, (i - 4) * 2.9, .24, .05, .24, 0, rz); for (let i = 0; i < 7; i++) a(G3.box(), i % 2 ? T : "#1f8a4c", (i - 3) * 2.2, .56, q * (HZ + .2), .24, .05, .24, 0, rz); }); }
  if (f === "r") {
    const L = m.L, cut = m.gaps || []; let z = 3; const slab = (p, q) => { a(G3.box(), D, 0, -.5, (p + q) / 2, RW * 2, 1, p - q); root.add(strip(s.k, m, p, q)); }; if (m.road) buildRoad(m); else if (m.glass) { slab(3, -GL0); slab(-GL0 - GLN * GLS + .5, -L - 6); buildGlass(); } else [...cut, [-L - 6, 0]].forEach(g => { slab(z, g[0]); z = g[1]; });
    for (let i = 0; i < 22; i++) a(G3.box(), i % 2 ? "#17302f" : "#ffffff", (i % 11 - 5), .01, -L - (i > 10 ? 1.5 : .5), 1, m.road ? .3 : .06, 1); a(G3.post(), "#8a5a34", -5.4, 2.6, -L, .2, 5.2, .2); a(G3.post(), "#8a5a34", 5.4, 2.6, -L, .2, 5.2, .2); for (let i = 0; i < 11; i++) a(G3.box(), i % 2 ? "#fff4dc" : "#c3202f", i - 5, 5, -L, 1, .8, .2);
    if (m.bars) m.bars.forEach(b => { for (let i = 0; i < 7; i++) a(G3.box(), i % 2 ? "#fff4dc" : "#1f8a8a", (i - 3) * 1.57, .25, b, 1.57, .5, .4); }); if (m.wall && !m.open) [-RW - .1, RW + .1].forEach(x => a(G3.box(), "#fff4dc", x, .3, -L / 2, .3, 1.4, L + 8));
  }
  if (pod) [[0, 2], [-2.5, 1.35], [2.5, .8]].forEach(([x, h], i) => a(G3.box(), ["#ffc531", "#cfd8dc", "#d08a4e"][i], x, h / 2, -1, 2.3, h, 2));
  const RL = f === "r" ? m.L : 0, seat = (x, y, z, w, d, i) => m.open || a(G3.box(), i % 2 ? "#8a5a34" : "#a8703c", x, y - .4, z, w, .8, d); if (RL) for (let r = 0; r < 3; r++) [-1, 1].forEach(q => seat(q * (7.6 + r * 1.15), -1.2 + r * .7, -RL / 2 - 1, 1.15, RL + 8, r)); else { for (let r = 0; r < 4; r++) seat(0, -2 + r * .8, -HZ - 2.6 - r * 1.2, 26, 1.2, r); for (let r = 0; r < 3; r++) { [-1, 1].forEach(q => seat(q * (HX + 2.6 + r * 1.2), -2 + r * .8, 0, 1.2, 28, r)); if (!pod) seat(0, -2 - r * .8, HZ + 2.6 + r * 1.2, 26, 1.2, r); } }
  if (o.length) { const g = new T3.Mesh(fuse(o), vmat()); g.frustumCulled = false; g.castShadow = g.receiveShadow = true; root.add(g); } rays = null; crowd = []; opt(() => { const sc = scenery(m.th, RL / 1.7); sc.scale.setScalar(1.7); root.add(sc); }); opt(() => { rays = beams(m.th, RL / 1.7); rays.scale.setScalar(1.7); rays.visible = Q > 0; root.add(rays); }); opt(() => Live.build(s)); if (!m.open && Q > 0) crowd = opt(() => fans(RL, pod)) || []; introAt = s.phase === "intro" && !calm ? performance.now() : 0;
  camZ = camN = camX = camY = 0; size(); if (isHost && W) take(frameData());
}
function make(o) {
  const t = o[0], g = new T3.Group(), F = (k, f) => { const h = new T3.Mesh(memo("ob" + k, () => fuse(f())), vmat()); h.castShadow = h.receiveShadow = true; g.add(h); }, G = G3;
  if (t === "L") F("L", () => { const q = [[G.post(), "#d7dde0", 0, 0, 0, .06, o[4] * 2 + .5, .06, 0, 0, Math.PI / 2], [G.cyl(), "#8a5a34", 0, .05, 0, .5, 1.1, .5], [G.low(), "#ffd166", 0, .7, 0, .3]], K = ["#a5532a", "#d8232f", "#8c3f1d", "#f3e6cf", "#a5532a", "#3f9e4f"]; for (let i = 0; i < 10; i++) [-1, 1].forEach(s => q.push([i % 6 === 1 ? G.low() : G.post(), K[i % 6], s * (1 + i * .7), 0, 0, i % 6 === 1 ? .3 : .27, i % 6 === 1 ? .3 : .58, .27, 0, 0, Math.PI / 2])); return q; });
  if (t === "M") F("M", () => { const q = [[G.box(), "#a8703c", 0, -.1, 0, 2, .9, 1.25], [G.box(), "#7a4a24", 0, .1, 0, 2.06, .14, 1.3]]; [[-.75, -.55], [.75, -.55]].forEach(p => q.push([G.cyl(), "#3a2419", p[0], p[1], .66, .3, .12, .3, Math.PI / 2], [G.cyl(), "#3a2419", p[0], p[1], -.66, .3, .12, .3, Math.PI / 2])); [[-.6, 0], [0, .1], [.6, 0], [-.3, .42], [.3, .42]].forEach(p => q.push([G.low(), "#2f8f46", p[0], .5 + p[1], 0, .38], [G.tor(), "#1c5f2d", p[0], .5 + p[1], 0, .375, .375, .15])); return q; });
  if (MAKE2[t]) F(...MAKE2[t](o));
  if (t === "B") F("B", () => { const q = [[G.ball(), "#ffffff", 0, 0, 0, o[4]]]; for (let i = 0; i < 9; i++) { const y = 1 - i / 4, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.4; q.push([G.low(), "#17302f", Math.cos(a) * r * .47, y * .47, Math.sin(a) * r * .47, .2]); } return q; });
  if (t === "G") { const c = o[4] ? "#ff8a2b" : "#2f8df0"; F("G" + o[4], () => { const q = [[G.post(), c, -2.1, 1.3, 0, .15, 2.6, .15], [G.post(), c, 2.1, 1.3, 0, .15, 2.6, .15], [G.box(), c, 0, 2.6, 0, 4.4, .24, .24]]; for (let i = 0; i < 7; i++) q.push([G.box(), "#ffffff", (i - 3) * .6, 1.3, 0, .035, 2.5, .035]); for (let i = 0; i < 4; i++) q.push([G.box(), "#ffffff", 0, .4 + i * .6, 0, 4.1, .035, .035]); return q; }); }
  if (t === "C") F("C" + (o[4] > 1), () => [[G.cyl(), "#ffc531", 0, 0, 0, .38 * o[4], .12, .38 * o[4], Math.PI / 2], [G.cyl(), "#fff0b0", 0, 0, 0, .27 * o[4], .14, .27 * o[4], Math.PI / 2], [G.box(), "#d99a12", 0, 0, 0, .2 * o[4], .2 * o[4], .16, 0, 0, .785]]);
  if (t === "K") F("K", () => [[G.cyl(), "#2f3440", .7, .85, 0, .42, 1.9, .42, 0, 0, Math.PI / 2], [G.cyl(), "#d8a531", 1.55, .85, 0, .52, .25, .52, 0, 0, Math.PI / 2], [G.cyl(), "#d8a531", .35, .85, 0, .46, .16, .46, 0, 0, Math.PI / 2], [G.low(), "#2f3440", -.3, .85, 0, .45], [G.box(), "#8a5a34", 0, .4, 0, 1.6, .4, .7], ...[-.55, .55].flatMap(z => [[G.cyl(), "#7a4a24", 0, .55, z, .55, .14, .55, Math.PI / 2], [G.cyl(), "#d8a531", 0, .55, z, .16, .2, .16, Math.PI / 2]])]);
  if (t === "S") F("S", () => [[G.low(), "#22262b", 0, 0, 0, .45]]);
  if (t === "R") { const d = mesh(G.disc(), new T3.MeshBasicMaterial({color: 0x8c1420, transparent: true, opacity: .45, depthWrite: false}), 0, .04, 0, o[4]); d.rotation.x = -Math.PI / 2; g.add(d); F("R", () => { const q = [[G.ball(), "#2f8f46", 0, 0, 0, 1, .92, .92]]; for (let i = 0; i < 4; i++) q.push([G.tor(), "#175427", 0, 0, 0, .965, .9, .5, i * .785]); return q; }); g.children[1].position.y = 12; }
  if (t === "D") { F("D", () => [[G.cyl(), "#a58a70", 0, -.2, 0, 2.6, 1.2, 2.6], [G.cyl(), "#8d7560", 0, .5, 0, 2.1, .4, 2.1]]); const h = human(3, memo("stone", () => new T3.MeshLambertMaterial({color: 0xb39b80, side: T3.DoubleSide}))); setPose(h.H, [.05, .1, -.05, .1, .5, .3, 1.7, .5, .3, 1.7, .05, 0, 0, .15, 0], 1); h.scale.setScalar(4.2); h.position.y = .7; g.add(h); }
  if (t === "H") F("H", () => [[G.box(), "#c3202f", 0, .62, 0, 1.15, .16, 1.1], [G.box(), "#a8703c", 0, 1.35, -.5, 1.15, 1.1, .14], [G.box(), "#ffd166", 0, 1.8, -.5, 1.2, .16, .18], ...[[-.48, -.45], [.48, -.45], [-.48, .45], [.48, .45]].map(p => [G.post(), "#7a4a24", p[0], .3, p[1], .08, .6, .08])]);
  if (t === "Q") F("Q" + o[4], () => { const c = ["#2f8df0", "#ff8a2b", "#ffd166"][o[4]]; return [[G.cyl(), c, 0, 0, 0, 1.9, .05, 1.9, 0, 0, 0, .25], [G.cyl(), "#fff4dc", 0, .012, 0, 1.6, .05, 1.6], [G.cyl(), c, 0, .024, 0, 1.2, .05, 1.2, 0, 0, 0, .25], ...(o[4] === 2 ? [[G.cyl(), "#3a2e2a", 0, .35, 0, .8, .7, .8], [G.cyl(), "#fff4dc", 0, .72, 0, .74, .12, .74], [G.low(), "#e9b872", .2, .82, .1, .25], [G.low(), "#a5532a", -.25, .84, -.1, .25]] : [])]; });
  if (t === "F") F("F", () => [[G.post(), "#fff4dc", 0, 1.2, 0, .07, 2.4, .07], [G.low(), "#ffd166", 0, 2.45, 0, .14], [G.box(), "#e4392f", .55, 2, 0, 1.1, .7, .06, 0, 0, 0, .3], [G.cyl(), "#7a4a24", 0, .06, 0, .4, .12, .4]]);
  if (t === "I") F("I", () => [[G.low(), "#6fe04a", 0, 0, 0, .42, .42, .42, 0, 0, 0, .8], ...[0, 1, 2, 3, 4, 5].map(i => [G.low(), "#3f9e2f", Math.cos(i * 1.047) * .45, Math.sin(i * 1.047) * .45, 0, .13])]);
  if (t === "E") { F("E" + (o[4] % 4), () => { const c = ["#d2a065", "#c08a50", "#e3bd88", "#a87543"][o[4] % 4], d = dark(c); return [[G.low(), c, 0, 1.35, 0, .48, .5, 1], [G.low(), d, 0, 1.75, -.15, .36, .42, .42], [G.box(), "#c3202f", 0, 1.62, 0, 1, .4, .85], [G.box(), "#ffd166", 0, 1.44, 0, 1.02, .08, .87], [G.post(), c, 0, 1.75, 1.15, .16, 1.15, .16, .6], [G.low(), c, 0, 2.3, 1.62, .2, .2, .38], ...[[-.26, -.6], [.26, -.6], [-.26, .6], [.26, .6]].map(p => [G.post(), d, p[0], .55, p[1], .11, 1.1, .11])]; }); }
  if (t === "U") { const n = Math.floor(o[4] / 20), c = COL[(S.players[o[4] % 20] || {c: 0}).c % 16]; F("U" + n + c, () => { const q = []; for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * .62, y = i % 2 ? .25 : 0; q.push([G.low(), c, x, y + .35, 0, .34, .42, .34, 0, 0, 0, .15], [G.post(), "#ffffff", x * .6, y - .35, 0, .015, .7, .015]); } return q; }); }
  if (t === "T") F("T", () => [[G.low(), "#e4392f", 0, 0, 0, .34, .3, .34], [G.leaf(), "#2f8f46", 0, .3, 0, .16, .12, .16]]);
  if (t === "Y") F("Y" + o[4], () => { const c = o[4], q = [], A = "#d98263", B = "#fff4dc"; if (c >= 900) { for (let i = 0; i < 10; i++) q.push([G.box(), i % 2 ? "#1f8a8a" : B, (i - 4.5) * 1.5, .35, 0, 1.5, .7, .5]); return q; } const [g, s] = WG(c), part = (a, b) => { if (b - a < .1) return; q.push([G.box(), A, (a + b) / 2, 1.3, 0, b - a, 2.6, .5], [G.box(), B, (a + b) / 2, 2.65, 0, b - a, .16, .62], [G.box(), dark(A), (a + b) / 2, .9, .02, b - a, .12, .52], [G.box(), dark(A), (a + b) / 2, 1.75, .02, b - a, .12, .52]); }; part(-HX, g - s / 2); part(g + s / 2, HX); [-1, 1].forEach(k => q.push([G.box(), "#35b863", g + k * s / 2, 1.35, 0, .16, 2.7, .6, 0, 0, 0, .6])); return q; });
  if (t === "N") F("N" + (o[4] > 99), () => { const g = o[4] > 99, c = g ? "#ffc531" : "#fffaf0", d = g ? "#d99a12" : "#e6ddc9"; return [[G.low(), c, 0, .5, 0, .4, .38, .52], [G.low(), c, 0, .98, .34, .22, .25, .22], [G.cone(), "#ff8a2b", 0, .95, .62, .08, .2, .08, Math.PI / 2], [G.low(), "#e4392f", 0, 1.24, .32, .06, .12, .15], [G.leaf(), d, 0, .75, -.5, .25, .55, .12, -.7], [G.low(), d, .36, .52, 0, .1, .24, .34], [G.low(), d, -.36, .52, 0, .1, .24, .34], [G.post(), "#ff8a2b", .13, .12, 0, .035, .26, .035], [G.post(), "#ff8a2b", -.13, .12, 0, .035, .26, .035], [G.mini(), "#17302f", .17, 1.02, .46, .04], [G.mini(), "#17302f", -.17, 1.02, .46, .04]]; });
  if (t === "X") F("X", () => { const c = "#3a2419", d = "#241a18"; return [[G.low(), c, 0, 1.25, 0, .8, .78, 1.35], [G.low(), d, 0, 1.6, .75, .75, .7, .65], [G.low(), c, 0, 1.45, 1.6, .42, .45, .5], [G.low(), "#8a5a34", 0, 1.25, 2, .26, .22, .18], [G.cone(), "#fff4dc", .6, 1.95, 1.6, .13, .75, .13, 0, 0, -.6], [G.cone(), "#fff4dc", -.6, 1.95, 1.6, .13, .75, .13, 0, 0, .6], [G.mini(), "#ff2a00", .3, 1.6, 1.95, .08, .08, .08, 0, 0, 0, 2], [G.mini(), "#ff2a00", -.3, 1.6, 1.95, .08, .08, .08, 0, 0, 0, 2], ...[[-.42, -.8], [.42, -.8], [-.42, .8], [.42, .8]].map(p => [G.post(), d, p[0], .45, p[1], .17, .95, .17])]; });
  if (t === "V") { const d = mesh(G.box(), memo("lane", () => new T3.MeshBasicMaterial({color: 0xe4392f, transparent: true, opacity: .4, depthWrite: false})), 0, 0, 7.5, 1.9, .02, 13); g.add(d); }
  if (t === "O") F("O", () => [[G.cyl(), "#fff4dc", 0, .8, 0, 1.35, .14, 1.35], [G.cyl(), "#c3202f", 0, .7, 0, 1.4, .1, 1.4], [G.post(), "#7a4a24", 0, .35, 0, .18, .7, .18], [G.cyl(), "#1f8a4c", 0, .02, 0, 1.75, .04, 1.75, 0, 0, 0, .4], [G.pyr(), "#1f8a4c", 0, 3, 0, .45, .7, .45, Math.PI, 0, 0, .8]]);
  if (t === "J") F("J", () => [[G.cyl(), "#c9d1d6", 0, 0, 0, .8, .08, .8], [G.low(), "#fff4dc", 0, .1, 0, .65, .3, .65], [G.low(), "#a5532a", .2, .36, .1, .18], [G.low(), "#a5532a", -.2, .36, -.1, .18], [G.mini(), "#2f8f46", 0, .42, .15, .08]]);
  if (t === "Z") F("Z", () => { const q = [[G.cyl(), "#8c1420", 0, 0, 0, o[4], .05, o[4]], [G.cyl(), "#ffd166", 0, .006, 0, o[4] * .9, .05, o[4] * .9], [G.cyl(), "#c3202f", 0, .012, 0, o[4] * .84, .05, o[4] * .84], [G.cyl(), "#1f4f7a", 0, .018, 0, o[4] * .45, .05, o[4] * .45], [G.box(), "#ffd166", 0, .02, 0, .8, .06, .8], [G.box(), "#ffd166", 0, .02, 0, .8, .06, .8, 0, .785]]; for (let i = 0; i < 12; i++) { const a = i * .5236; q.push([G.box(), i % 2 ? "#ffd166" : "#fff4dc", Math.cos(a) * o[4] * .65, .02, Math.sin(a) * o[4] * .65, .22, .06, .22, 0, -a + .785]); } return q; });
  root.add(g); g.t = t; g.s = o[4]; g.k = g.children[g.children.length - 1]; g.position.set(o[1], o[2], o[3]); return g;
}
// الصدمة: صوت وغبار واهتزاز شاشة وهاتف، كلها بمقدار القوة والقرب منك
const soil = () => S && S.k && MG[S.k] ? MG[S.k].f === "w" || MG[S.k].f === "r" ? (S.k === "road" ? "asphalt" : FKIND[S.k] || "stone") : MG[S.k].f === "t" ? "tile" : "wood" : "wood", DUSTC = {sand: 0xe2c08c, grass: 0xa9b57c, stone: 0xd8c8ae, asphalt: 0xb4b0aa, carpet: 0xd9c0a0, wood: 0xdcc6a4, tile: 0xe2dccf};
function crash(e, s) {
  const i = S.players.findIndex(p => p.id === myId), m = !FLAT && i >= 0 && chars[i], d = m ? hyp(m.x - e[1], m.z - e[3]) : 6, near = Math.max(0, 1 - d / 13), g = soil(); burst(e, 0xffe2a8, 3 + s * 7 | 0, 2 + s * 3); if (dustM && Q) dustM.puff(e[1], Math.max(.1, e[2] * .4), e[3], 3 + s * 8 | 0, 1.4 + s * 3, .55 + s * .5, DUSTC[g], .55 + s * .4);
  Snd.play("hit", s * (.35 + near * .65), g, S.k === "cars"); if (!calm) shake = Math.max(shake, s * near * .34); if (d < 1.7) Hit.shake(s); else if (s > .8 && near > .4) Hit.shake(s * near * .4);
  if (!FLAT) Live.blast(e[1], e[3], s); if (!FLAT) chars.forEach(c => { const x = c.x - e[1], z = c.z - e[3], q = hyp(x, z); if (c.lv && q < 1.8) { const n = q || 1; c.lv[0] += x / n * s * 9; c.lv[1] += z / n * s * 9; c.lv[2] += s * 5; } });
}
const EV = {
  z: e => Live.emote(e[1], e[2]),
  f: e => { burst(e, 0xffc531, 26, 7); big(tr("لقى الكنز!"), "", 1300); Snd.play("claps", 0, 12); }, l: e => { burst(e, 0xbfeaff, 18, 5); shake = .25; Snd.play("tick", 5); },
  j: () => Snd.play("pop"), p: e => burst(e, 0xffffff, 5, 2), h: e => crash(e, e[4] == null ? .6 : e[4]), o: e => { burst(e, 0xff5a4d, 14, 5); Snd.play("boing"); shake = .25; }, c: e => { burst(e, 0xffc531, 7, 3); Snd.play("pop"); }, t: e => burst(e, 0x4fc3e8, 3, 1.5),
  b: e => { burst(e, 0xff8a2b, 16, 6); crash(e, 1); }, g: e => { burst(e, 0xffffff, 26, 7); shake = .4; big(tr("هدف!"), "", 1100); Snd.play("claps", 0, 14); }, w: e => { burst(e, 0xffd166, 26, 7); big(tr("نقطة!"), "", 1100); Snd.play("claps", 0, 12); }, q: e => { burst(e, 0xe4392f, 12, 3); Snd.play("pop"); }, k: () => { shake = Math.max(shake, .12); Snd.play("tick", 4); }, r: () => Snd.play("tick", 1), n: () => Snd.play("pop")
};
function burst(e, c, n, v) { if (FLAT) return D2.burst(e, c, n, v); for (const q of puffs) { if (n <= 0) break; if (q.l > 0) continue; n--; q.l = rnd(.4, .8); q.c = c; q.p.set(e[1], e[2] + .4, e[3]); q.v = [rnd(-v, v), rnd(1, v + 1), rnd(-v, v)]; } }
function take(f) { if (!S || !T3 && !FLAT || !root || f.p.length !== chars.length) return; const first = !F; F = f; if (first) chars.forEach((c, i) => { const p = f.p[i]; c.x = p[0]; c.y = p[1]; c.z = p[2]; c.a = p[3]; }); f.ev.forEach(e => EV[e[0]] && EV[e[0]](e)); const me = S.players.findIndex(p => p.id === myId), d = me >= 0 && f.p[me][4]; if (f.ev.some(e => "ogcb".includes(e[0]))) cheer = Math.max(cheer, 1.3); if (S.phase === "play" && d & 1 && !take.d) { big(tr("طلعت!"), tr("شجّع الباقين"), 1500); Hit.shake(1); } if (S.phase === "play" && d & 2 && !take.d) big("🏁", tr("وصلت!"), 1500); take.d = d & 3; hud(f); }
const dm = () => dm.o || (dm.o = new T3.Object3D());
function paint(q, dt, now) {
  if (q === tcol && !/s/.test(q) && !tiles.mv && tiles.rdy) return; tiles.mv = false; tiles.rdy = 1; const m = dm(), c = dm.c || (dm.c = new T3.Color()); const o0 = tcol; let ch = q !== tcol; if (ch && !/s/.test(q) && !/s/.test(o0)) tiles.mv = true; tcol = q; for (let i = 0; i < NX * NZ; i++) { const s = q[i] || "."; const u = tiles.u[i] = s === "x" ? Math.min(12, tiles.u[i] + dt * 14 + tiles.u[i] * dt * 3) : s === "s" ? Math.sin(now / 22 + i) * .05 + .06 : s === "v" ? .16 : 0; if (s === "x" && u < 12) tiles.mv = true; m.position.set(tx(i), -.4 - u, tz(i)); const z = s === "x" ? Math.max(.001, 1 - u / 12) : 1; m.scale.set((TS - .07) * z, .8 * z, (TS - .07) * z); m.updateMatrix(); tiles.setMatrixAt(i, m.matrix); if (ch) { const k = (i % NX + Math.floor(i / NX)) % 2; c.set(s === "s" ? "#ff8a5c" : s === "v" ? "#ff2a00" : s >= "a" && s <= "d" ? CLR[s.charCodeAt(0) - 97] : s >= "e" && s <= "i" ? HOT[s.charCodeAt(0) - 101] : s >= "0" && s <= "7" ? COL[(S.players[+s] || {c: 0}).c] : k ? MG[S.k].c : dark(MG[S.k].c)); if (S.k === "paint" && s === ".") c.set(k ? "#efe9db" : "#dcd4c2"); tiles.setColorAt(i, c); } } tiles.instanceMatrix.needsUpdate = true; if (ch && tiles.instanceColor) tiles.instanceColor.needsUpdate = true;
}
function size() { if (!ren) return; const w = innerWidth, h = innerHeight; ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
addEventListener("resize", size);
const fit = {k: "", D: 40, z: 0};
function frame(kind) {
  const k = kind + innerWidth + "x" + innerHeight; if (fit.k === k) return fit; fit.k = k; const v = new T3.Vector3(), round = kind === "c", tilt = fit.t = cam.aspect < 1 ? 1 : .82, bx = round ? R0 + .4 : HX + .5, bz = round ? R0 + .4 : HZ + .5, wide = cam.aspect >= 1, P = round ? Array.from({length: 16}, (_, i) => [Math.cos(i / 8 * Math.PI) * bx, 0, Math.sin(i / 8 * Math.PI) * bz]) : [[-bx, 0, -bz], [bx, 0, -bz], [-bx, 0, bz], [bx, 0, bz]];
  for (let D = 18; D < 90; D += .5) for (let z = -3; z <= 7; z += .5) { cam.position.set(0, Math.sin(tilt) * D, z + Math.cos(tilt) * D); cam.lookAt(0, 0, z); cam.updateMatrixWorld(); if (P.every(p => { v.set(...p).project(cam); return Math.abs(v.x) < .97 && v.y < (wide ? .84 : .76) && v.y > (wide ? -.95 : -.93); })) { fit.D = D; fit.z = z; return fit; } } return fit;
}
let cmode = [0, 1, 2].includes(load("cam2")) ? load("cam2") : 1, near = cmode > 0, yaw = 0, yawD = 0, camN = 0, camX = 0, camY = 0, camZm = .16; const chase = {on: 0, x: 0, z: 0, y: 0};
if (FLAT) $("cm").style.display = "none";
if ($("cm")) $("cm").onclick = () => { cmode = (cmode + 1) % 3; near = cmode > 0; yaw = yawD = 0; if (cmode === 2) chase.set = 1; keep("cam2", cmode); big(tr(["الملعب كامل", "كاميرا بتلحقك", "كاميرا خلفك"][cmode]), "", 900); };
let cap = false, was0 = 0, cut = 0, lt = 0, acc = 0, net = 0, slow = 0, cnt = 0, pr = 0;
// إذا بطّأ الهاتف نخفف الدقة تلقائياً حتى تبقى الحركة سلسة
function pace(ms) { if (ms > 200 || Surf.opt("gfx") === "hi") return; if (++cnt <= 0) return; slow += ms; if (cnt < 50) return; const a = slow / cnt; slow = cnt = 0; if (cap || half || a <= 21) return; if (was0 && a > 30 && a < 36 && a > was0 * .92) { cap = true; if (cut) { shadows(true); keep("gq3", [Q, Date.now(), 1]); } return; } was0 = a; if (shd) { cut = 1; shadows(false); keep("gq3", [Q, Date.now(), 0]); cnt = -40; } else if (Q > 0 && pr <= 1.2) { cut = 0; lowQ(Q - 1); keep("gq3", [Q, Date.now(), 0]); useSky(MG[S.k].th); cnt = -40; } else if (pr > .8) { cut = 0; pr = Math.max(.8, pr * .82); ren.setPixelRatio(pr); size(); } else half = true; }
let errs = 0, chkAt = 0, half = false, drew = 0;   // half: الهاتف الضعيف يرسم 30 لقطة ثابتة بدل سرعة متقطعة
function loop(now) {
  raf = requestAnimationFrame(loop); if (half && now - drew < 29) return; drew = now; try { draw(now); if (errs) errs -= .02; } catch (e) { if (++errs > 4) { errs = 0; fail(e); } }
  if (S && (S.k === "cookie" || document.getElementById("ck"))) Cookie.sync();
  if (now - chkAt > 700 && T3 && S && !FLAT) { chkAt = now; if (built && (S.phase === "play" || S.phase === "intro") && (chars.length !== S.players.length || chars.some(c => c.g.parent !== root || root.parent !== scene || c.x !== c.x || c.y !== c.y || c.z !== c.z))) { built = ""; world(S); } if (ren.getContext().isContextLost()) { if (!lostGl) lostGl = now; else if (now - lostGl > 2500) { lostGl = 0; newRen(); } } else lostGl = 0; }
}
let lostGl = 0;
function newRen() { const a = $("cv3"), b = a.cloneNode(false); a.replaceWith(b); try { ren.dispose(); } catch (e) {} Object.values(skyC).forEach(k => { k.env = null; }); mkRen(T3); shadows(shd); size(); if (S && MG[S.k]) useSky(MG[S.k].th); }
function mkRen(t) { const c = $("cv3"); ren = new t.WebGLRenderer({canvas: c, antialias: true, powerPreference: "high-performance"}); ren.setPixelRatio(pr = pr || Math.min(1.75, devicePixelRatio || 1)); ren.toneMapping = t.ACESFilmicToneMapping; ren.toneMappingExposure = .94; c.addEventListener("webglcontextrestored", () => setTimeout(() => { Object.values(skyC).forEach(k => { k.env = null; }); if (S && MG[S.k]) useSky(MG[S.k].th); }, 50)); }
function draw(now) {
  const dt = Math.min(.05, (now - lt) / 1000 || .016); if (S && S.phase === "play" && T3) pace(now - lt); lt = now; sendInput(now);
  if (isHost && W) {
    if (S.phase === "play") { acc += dt; while (acc > 1 / 60 && G.phase === "play") { acc -= 1 / 60; step(1 / 60); } }
    if (now - net > 48) { net = now; const f = frameData(); conns.forEach((id, c) => { const q = c.dataChannel; if (c.open && !(q && q.bufferedAmount > 30000)) c.send({f}); }); take(f); }
  }
  if (FLAT) { if (root && F) D2.draw(now, dt); return; }
  if (!T3 || !root || !F) return; const e = 1 - Math.exp(-dt * (isHost ? 22 : 15)), pod = S.phase === "end";
  chars.forEach((c, i) => {
    const p = F.p[i], fl = p[4] || 0, dead = fl & 1; let tx = p[0], ty = p[1], tz = p[2]; if (hyp(tx - c.x, tz - c.z) > 6) { c.x = tx; c.y = ty; c.z = tz; } const ox = c.x, oz = c.z; c.x += (tx - c.x) * e; c.y += (ty - c.y) * Math.min(1, e * 1.4); c.z += (tz - c.z) * e; c.q.setFromAxisAngle(IK.up, p[3]);
    const v = Math.min(1.2, hyp(c.x - ox, c.z - oz) / dt / SP), gr = fl & 32, vis = !dead; c.g.visible = c.sh.visible = c.tag.visible = vis; c.ring.visible = vis && !pod; if (!vis) { if (c.ar) c.ar.visible = false; return shade(c, i, false); }
    const mg = pod ? {} : MG[S.k], rd = mg.ride ? 1.55 : mg.car ? .1 : 0, dv = fl & 64, seat = mg.car || S.k === "chairs" && F.x === "r" && F.o.some(o => hyp(o[1] - c.x, o[3] - c.z) < .4); c.g.position.set(c.x, c.y + rd, c.z); if (c.nq) c.g.quaternion.slerp(c.q, e); else { c.nq = 1; c.g.quaternion.copy(c.q); } const sx = c.x - ox, sz = c.z - oz; if (S.phase === "play" && hyp(sx, sz) / dt > 9) streak(c.x - sx, c.y + 1.2, c.z - sz, sx, 0, sz, .05, "#ffffff", 2); c.v += (v - c.v) * Math.min(1, dt * 14); c.run += dt * (3.5 + c.v * 9); c.pa += ((fl & 16 ? 1 : 0) - c.pa) * Math.min(1, dt * 20); if (c.ar) { c.ar.visible = !pod; c.ar.position.set(c.x, c.y + (fl & 8 ? 6.3 : 4.3 + (S.k && MG[S.k] && !pod ? (MG[S.k].top || 0) + (MG[S.k].ride ? 1.9 : 0) : 0)) + Math.sin(now / 200) * .15, c.z); c.ar.rotation.y = now / 500; }
    const frozen = S.k === "statue" && c.v < .04 && F.x === "r"; if (!frozen || !c.H.a) setPose(c.H, gait(c, c.v, now, i, {air: !gr && !pod, push: c.pa, stun: fl & 4, bomb: fl & 8, ride: rd > 0, sit: seat, dive: dv, tug: mg.tug ? 1 + Math.sin(now / 130 + i * .3) * .25 : 0, win: pod && i < 3 || Live.wins().includes(i) && S.phase === "res", clap: pod && i >= 3 || S.phase === "res" && !Live.wins().includes(i)}), 1 - Math.exp(-dt * 20)); if (c.g.cape) c.g.cape.rotation.x = .12 + Math.min(1, c.v) * .75 + Math.sin(now / 130 + i) * .07 * (1 + c.v); c.b.position.y = pod && i < 3 ? Math.abs(Math.sin(now / 210 + i)) * .3 : 0; if (!pod) body(c, dt, p, gr, sx, sz, mg, seat);
    const g = S.k && !pod && MG[S.k].f === "c" && hyp(c.x, c.z) > F.R + .25 || c.y < -.3 ? 0 : 1; c.sh.visible = !!g && !pod; c.ring.visible = c.ring.visible && !!g; c.sh.position.set(c.x, .03, c.z); const k = Math.max(.3, .62 - c.y * .1); c.sh.scale.set(k * 1.7, k * 1.7, 1); c.ring.position.set(c.x, .04, c.z); { const z = 1 - chase.on * .38; c.tag.scale.set(3.6 * z, .9 * z, 1); } c.tag.position.set(c.x, c.y + (fl & 8 ? 5.2 : 3.2 + rd), c.z); c.bomb.visible = !!(fl & 8); if (fl & 8) { const z = 1 + Math.sin(now / 70) * .09; c.bomb.scale.set(z, z, z); }
    shade(c, i, true);
  });
  if (pane) paintGlass(F.q); if (plat && S.k === "spin") plat.rotation.y = -(plat.w = plat.w == null ? F.x : plat.w + (F.x - plat.w) * e);
  if (limbs) limbs.instanceMatrix.needsUpdate = true; if (crowd && Q) wave(now, dt); if (rays && Q) memo("bm").opacity = (.36 + Math.sin(now / 1900) * .08) * (1 - chase.on * .8);
  while (objs.length > F.o.length) root.remove(objs.pop());
  F.o.forEach((o, i) => { let g = objs[i]; if (!g || g.t !== o[0] || g.s !== o[4] || hyp(g.position.x - o[1], g.position.z - o[3]) > (o[0] === "P" ? 1.1 : 2.2)) { if (g) root.remove(g); g = objs[i] = make(o); g.r = o[5]; } const E = isHost ? e : e * 1.1, gx = g.position.x, gz = g.position.z, gr0 = g.r; g.position.x += (o[1] - g.position.x) * E; g.position.y += (o[2] - g.position.y) * E; g.position.z += (o[3] - g.position.z) * E; const turn = "ENXVW".includes(o[0]); if (turn) { let d = (o[5] - g.r) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; g.r += d * Math.min(1, E * 1.2); g.rotation.y = g.r; if (o[0] === "N") g.position.y = Math.abs(Math.sin(now / 90 + i)) * .16; if (o[0] === "E" || o[0] === "X") g.k.rotation.x = Math.sin(now / 95 + i) * Math.min(.07, hyp(g.position.x - gx, g.position.z - gz) * .8); } else g.r += (o[5] - g.r) * Math.min(1, E * 1.2); if (o[0] === "H") g.rotation.y = o[5]; if (o[0] === "T") g.rotation.x = g.r; if (o[0] === "U" || o[0] === "I" || o[0] === "J") g.rotation.y = Math.sin(now / 500 + i) * .35; if (o[0] === "L" || o[0] === "K") g.rotation.y = -g.r; if (o[0] === "D") g.rotation.y = g.r + Math.PI; const vx = g.position.x - gx, vz = g.position.z - gz, vl = hyp(vx, vz); if ((o[0] === "B" || o[0] === "S" || o[0] === "P") && vl > .001) g.quaternion.premultiply(IK.q.setFromAxisAngle(IK.p.set(vz / vl, 0, -vx / vl), vl / (o[0] === "B" ? .62 : o[0] === "P" ? o[4] : .45))); if ((o[0] === "B" || o[0] === "S") && vl / dt > 5) streak(g.position.x - vx, g.position.y, g.position.z - vz, vx, 0, vz, .07, o[0] === "S" ? "#ffb066" : "#ffffff", 2);
    if (o[0] === "L" && Math.abs(g.r - gr0) / dt > 1.2) [-1, 1].forEach(q => { const w = g.r - gr0, R = 7.6 * q, X = Math.cos(g.r) * R, Z = Math.sin(g.r) * R; streak(X, .45, Z, -Math.sin(g.r) * R * w, 0, Math.cos(g.r) * R * w, .05, "#ffd9a0"); }); if (o[0] === "C") g.rotation.y = now / 400 + i; if (o[0] === "R") { g.children[1].position.y = 13 * (1 - g.r) + .4; g.children[1].rotation.x = now / 200; g.children[0].material.opacity = .2 + g.r * .5; } });
  if (plat && !pod) plat.scale.x = plat.scale.z = F.R + .25; if (tiles) paint(F.q, dt, now);
  effects(dt); Live.step(dt, now);
  const race = !pod && MG[S.k].race, th = Math.tan(18 * Math.PI / 180), asp = cam.aspect; let D = pod ? Math.max(4.7 / (th * asp) + .5, 13) : race ? Math.max((RW + 1.6) / (th * asp) + 2, 22) : 0; const ft = pod || race ? null : frame(MG[S.k].f === "c" ? "c" : "w"); if (ft) D = ft.D; const me = S.players.findIndex(p => p.id === myId), mine2 = me >= 0 && !(F.p[me][4] & 1) ? chars[me] : null, nr = ft && near && mine2 && S.phase === "play" ? 1 : 0, zm = nr && MG[S.k].f === "c" ? .06 : .16;
  // الكاميرا القريبة تتبعك، وترجع بعيدة لما تطلع حتى تشوف الكل
  camN += (nr - camN) * Math.min(1, dt * 2.6); if (ft) { camZm += (zm - camZm) * .1; D *= 1 - camZm * camN; if (MG[S.k].tug) camX = camY = 0; else if (mine2) { camX += (cl(mine2.x, -HX, HX) * .62 - camX) * Math.min(1, dt * 5); camY += (cl(mine2.z, -HZ, HZ) * (MG[S.k].f === "c" ? .55 : .74) + 1.2 - camY) * Math.min(1, dt * 5); } } else if (race) D *= near ? 1 : 1.18; const cX = ft ? camX * camN : 0, cZ = ft ? (camY - ft.z) * camN : 0; let z = 0; if (race) { const l = F.p.filter(p => !(p[4] & 3)).sort((a, b) => a[2] - b[2]); const t = me >= 0 && !(F.p[me][4] & 3) ? chars[me].z : l[0] ? l[0][2] : -MG_LEN(); z = Math.max(t, -MG_LEN()) - 3; } camZ += (z - camZ) * Math.min(1, dt * 5);
  const tilt = race ? .74 : pod ? .2 : ft.t, port = asp < 1 ? 1 : 0; shake = Math.max(0, shake - dt); const sx = shake ? Math.sin(now * .083) * shake * .6 : 0; cam.position.set(sx + cX, Math.sin(tilt) * D, camZ + cZ + Math.cos(tilt) * D + (ft ? ft.z : port * (pod ? 1.4 : 2))); cam.lookAt(sx + cX, pod ? .9 - port * 1.2 : 0, camZ + cZ + (ft ? ft.z : port * (pod ? 0 : 2)));
  // إصبعك على يمين الشاشة يلف الكاميرا، و«كاميرا خلفك» تمشي وراك
  const third = cmode === 2 && mine2 && !pod && !MG[S.k].tug && S.phase === "play"; yaw += (yawD - yaw) * Math.min(1, dt * 14);
  if (third) {
    const p = F.p[me], back = p[3] + Math.PI; if (chase.set || !chase.on) { if (!chase.on) { chase.x = mine2.x; chase.y = mine2.y; chase.z = mine2.z; } chase.set = 0; if (!chase.on || race) yaw = yawD = race ? 0 : Math.atan2(mine2.x, mine2.z); }
    if (!look && now - lookAt > 1500 && mine2.v > .5) { let d = (back - yawD) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; if (Math.abs(d) < 2.2) yawD += d * Math.min(1, dt * .7); }
    const k = Math.min(1, dt * 9); chase.x += (mine2.x - chase.x) * k; chase.y += (Math.max(-1, mine2.y) * .5 - chase.y) * k; chase.z += (mine2.z - chase.z) * k; chase.on += (1 - chase.on) * Math.min(1, dt * 4); if (chase.on < .02) chase.on = .02;
  } else chase.on = chase.on > .02 ? chase.on * (1 - Math.min(1, dt * 5)) : 0;
  if (!pod && Math.abs(yaw) > .001 && !third) { const X = sx + cX, Z = camZ + cZ + (ft ? ft.z : port * 2), a = cam.position.x - X, b = cam.position.z - Z, c = Math.cos(yaw), q = Math.sin(yaw); cam.position.x = X + a * c + b * q; cam.position.z = Z - a * q + b * c; cam.lookAt(X, 0, Z); }
  if (chase.on > 0 && !pod) { const q = IK.cq || (IK.cq = new T3.Quaternion()), p = IK.cp || (IK.cp = new T3.Vector3()), D2 = asp < 1 ? 27 : 19, k = chase.on * chase.on * (3 - 2 * chase.on); q.copy(cam.quaternion); p.copy(cam.position); cam.position.set(chase.x + Math.sin(yaw) * D2 * .88 + sx, chase.y + 1.4 + D2 * .47, chase.z + Math.cos(yaw) * D2 * .88); cam.lookAt(chase.x + sx, chase.y + (asp < 1 ? .4 : 1.4), chase.z); q.slerp(cam.quaternion, k); p.lerp(cam.position, k); cam.quaternion.copy(q); cam.position.copy(p); }
  if (shd) { const q = Math.round(camZ); sun.position.set(-7, 15, q + 6); sun.target.position.set(0, 0, q - (race ? 5 : 0)); }
  // لقطة افتتاحية: الكاميرا تنزل من السماء والمنظر إلى الساحة بدوران ناعم
  if (S.phase === "intro" && introAt) { const t = cl((now - introAt - 900) / 2900, 0, 1), k = t * t * (3 - 2 * t); if (t < 1) { const q = IK.cq || (IK.cq = new T3.Quaternion()), p = IK.cp || (IK.cp = new T3.Vector3()); q.copy(cam.quaternion); p.copy(cam.position); cam.position.set(race ? 0 : -6, race ? 6 : 5, race ? 17 : HZ + 7); cam.lookAt(0, race ? 5 : 4, -22); cam.quaternion.slerp(q, k); cam.position.lerp(p, k); } }
  if (!pod) Live.shot(dt, now); if (shake) { cam.position.y += Math.sin(now * .067) * shake * .5; cam.rotateZ(Math.sin(now * .049) * shake * .02); } dome.position.copy(cam.position); if (ren.getContext().isContextLost()) return; ren.render(scene, cam);
}
const MG_LEN = () => MG[S.k].L || SLEN;
let lock = null;
function arena(on) { if ($("arena").hidden === !on) return; $("arena").hidden = !on; $("mute").hidden = on; document.body.style.overflow = on ? "hidden" : ""; if (on) { size(); lt = performance.now(); if (!raf) raf = requestAnimationFrame(loop); try { navigator.wakeLock.request("screen").then(l => lock = l).catch(() => {}); } catch (e) {} } else { Snd.play("bed", 0); if (raf) cancelAnimationFrame(raf); raf = 0; built = ""; if (lock) { lock.release().catch(() => {}); lock = null; } } }
setInterval(() => { if (isHost && G.end && Date.now() >= G.end) { G.end = 0; if (G.phase === "intro") { acc = 0; P.forEach(p => { const q = players.find(q => q.id === p.id); if (!q || !q.on && !q.bot) { p.dead = true; p.at = 0; } }); phase("play"); } else if (G.phase === "res") round(); } }, 100);
Kick.after = id => { const q = P.find(q => q.id === id); if (q) { if (MG[W.k]) out(q); } push(); Voice.sync(); };
Exit.set(() => !!S && S.phase !== "end", () => solo ? "" : isHost ? "إذا خرجت، بيستلم الغرفة واحد من أصحابك وبيكمّلوا" : "ستخرج من الغرفة، ويمكنك العودة بنفس الرابط");
home();
// نجهّز الملفات بهدوء واللاعب يختار شخصيته، فتبدأ اللعبة أسرع
if (FLAT) flatLoad(); else if (!(navigator.connection && navigator.connection.saveData)) setTimeout(() => { import("./party/three.js?v=31").catch(() => {}); HERO.slice(0, 8).forEach((_, i) => ["bin", "webp"].forEach(x => fetch(`party/c${i}.${x}?v=17`).catch(() => {}))); }, 500);
