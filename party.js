// ====== هيصة: ألعاب حفلة ثلاثية الأبعاد ======
// هاتف صاحب الغرفة يحسب كل شيء ويرسل الصورة للباقين. الشخصيات والألعاب من رسمنا.
const $ = id => document.getElementById(id), V = $("view");
const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const msg = t => { $("msg").textContent = t || ""; };
const load = k => { try { return JSON.parse(localStorage.getItem("kh-" + k)); } catch (e) { return null; } };
const keep = (k, v) => { try { localStorage.setItem("kh-" + k, JSON.stringify(v)); } catch (e) {} };
let myId; try { myId = sessionStorage.getItem("id") || Math.random().toString(36).slice(2); sessionStorage.setItem("id", myId); } catch (e) { myId = Math.random().toString(36).slice(2); }
const PRE = "khammen-b-", MAX = 8, COL = ["#ff5a4d", "#2f8df0", "#ffc531", "#35b863", "#a45cf0", "#ff8a2b", "#ff70b5", "#25c6c0"];
const HERO = ["أبو محمود", "أبو فهد", "سلمى", "جدو سليم", "ليلى", "عم صابر", "نور", "زيد"];
const rnd = (a, b) => a + Math.random() * (b - a), one = a => a[Math.floor(Math.random() * a.length)], cl = (v, a, b) => Math.max(a, Math.min(b, v));
const mix = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
let peer, isHost = false, solo = false, code = "", myName = "", conn = null, retry = null, S = null;
let conns = new Map(), players = [], G = {phase: "lobby", n: 6, bots: 1};

// ====== الألعاب ======
const R0 = 5.2, HX = 5.2, HZ = 7.15, NX = 8, NZ = 11, TS = 1.3;
const hyp = Math.hypot, tileAt = (x, z) => { const i = Math.floor(x / TS + NX / 2), j = Math.floor(z / TS + NZ / 2); return i < 0 || j < 0 || i >= NX || j >= NZ ? -1 : j * NX + i; };
const tx = t => (t % NX - NX / 2 + .5) * TS, tz = t => (Math.floor(t / NX) - NZ / 2 + .5) * TS;
let W = null, P = [];
const ev = (k, x, y, z) => { if (W.ev.length < 40) W.ev.push([k, +x.toFixed(1), +y.toFixed(1), +z.toFixed(1)]); };
const alive = () => P.filter(p => !p.dead && !p.fin);
const out = p => { if (p.dead) return; p.dead = true; p.at = W.t; ev("o", p.x, Math.max(p.y, -2), p.z); };
const fling = (p, dx, dz, f, up = 3.5, st = .5) => { const d = hyp(dx, dz) || 1; p.vx += dx / d * f; p.vz += dz / d * f; p.vy = Math.max(p.vy, up); p.stun = st; p.g = false; ev("h", p.x, p.y, p.z); };
const go = (p, x, z, r = .25) => { const dx = x - p.x, dz = z - p.z, d = hyp(dx, dz); p.ix = d > r ? dx / d : 0; p.iz = d > r ? dz / d : 0; return d; };
const foe = (p, l = alive()) => { let b = null, m = 1e9; l.forEach(q => { if (q === p) return; const d = hyp(q.x - p.x, q.z - p.z); if (d < m) { m = d; b = q; } }); return [b, m]; };
const wander = (p, r) => { if (!p.w || p.wt < W.t) { const a = rnd(0, 6.3), d = Math.sqrt(Math.random()) * r; p.w = [Math.cos(a) * d, Math.sin(a) * d]; p.wt = W.t + rnd(.6, 1.8); } return go(p, p.w[0], p.w[1]); };
const shove = (p, d) => { if (d < 1.35 && Math.random() < .07) p.b = 1; };
const LEN = 62, GAPS = [[-12, -14.3], [-30, -32.4], [-46, -48.4]], BARS = [-7.5, -26, -52], MOV = [[-18, 1.5, 0], [-22, 1.9, 2], [-36, 1.7, 1], [-40.5, 2.2, 3], [-55, 2, 0], [-58, 2.4, 2]], CHK = [0, -16, -34, -50];
const MG = {
  sumo: {n: "دفشة السدر", i: "🤼", th: "tent", h: "إنتو على سدر المنسف! ادفش الكل برّا، وانتبه، السدر بيصغر.", T: 50, live: 1, f: "c", c: "#f7e9c8", rim: "#c9d1d6",
    step() { W.R = Math.max(1.9, R0 - W.t * .085); },
    bot(p) { const [q, d] = foe(p), r = hyp(p.x, p.z); if (r > W.R - 1) go(p, 0, 0); else if (q) { go(p, q.x, q.z); shove(p, d); } if (Math.random() < .004) p.j = 1; }},
  paint: {n: "لوّن أرضك", i: "🎨", th: "village", h: "امشِ على البلاط ليصير بلونك. الأكثر بلاطاً يفوز.", T: 35, f: "t", wall: 1, c: "#e9e4d6",
    init() { W.tl = Array(NX * NZ).fill("."); },
    step() { alive().forEach(p => { const t = tileAt(p.x, p.z); if (p.g && t >= 0) W.tl[t] = String(p.i); }); P.forEach(p => { p.s = 0; }); W.tl.forEach(c => { if (c !== "." && P[c]) P[c].s++; }); },
    bot(p) { if (p.w == null || p.wt < W.t || go(p, tx(p.w), tz(p.w)) < .4) { let b = 0, m = 1e9; for (let k = 0; k < 14; k++) { const t = Math.floor(Math.random() * NX * NZ), d = hyp(tx(t) - p.x, tz(t) - p.z) + (W.tl[t] === String(p.i) ? 9 : 0); if (d < m) { m = d; b = t; } } p.w = b; p.wt = W.t + 2; } shove(p, foe(p)[1]); }},
  fall: {n: "البلاط الطاير", i: "🧱", th: "petra", h: "كل بلاطة تدوس عليها بتطير. لا توقف مكانك!", T: 60, live: 1, f: "t", c: "#e59a7c",
    init() { W.tl = Array(NX * NZ).fill("."); W.tt = Array(NX * NZ).fill(0); W.nx = 9; },
    step(dt) {
      if (W.t > .4) alive().forEach(p => { const t = tileAt(p.x, p.z); if (p.g && t >= 0 && W.tl[t] === ".") { W.tl[t] = "s"; W.tt[t] = .55; } });
      if (W.t > W.nx) { W.nx = W.t + Math.max(.18, .9 - W.t * .02); const l = W.tl.map((c, i) => c === "." ? i : -1).filter(i => i >= 0); if (l.length) { const t = one(l); W.tl[t] = "s"; W.tt[t] = .8; } }
      W.tt.forEach((v, i) => { if (v > 0 && (W.tt[i] = v - dt) <= 0) { W.tl[i] = "x"; ev("t", tx(i), 0, tz(i)); } });
    },
    bot(p) { const ok = t => t >= 0 && W.tl[t] === "."; if (p.w == null || p.wt < W.t || !ok(p.w)) { let b = -1, m = 1e9; const c = tileAt(p.x, p.z); for (let t = 0; t < NX * NZ; t++) if (ok(t) && t !== c) { let nb = 0; [1, -1, NX, -NX].forEach(q => { if (ok(t + q)) nb++; }); const d = hyp(tx(t) - p.x, tz(t) - p.z) - nb * .28 + Math.random() * .7; if (d < m) { m = d; b = t; } } p.w = b; p.wt = W.t + .5; } if (p.w >= 0) { go(p, tx(p.w), tz(p.w)); const n = tileAt(p.x + p.ix * .75, p.z + p.iz * .75); if (n < 0 || W.tl[n] === "x") p.j = 1; } }},
  laser: {n: "نُط السيخ", i: "🍢", th: "souq", h: "السيخ بيلف وبيسرّع. نُط فوقه قبل ما يوصلك!", T: 60, live: 1, f: "c", c: "#3b8f8a", rim: "#e9c46a",
    init() { W.o = [["L", 0, .45, 0, R0, 1]]; W.w = [1.25]; },
    step(dt) {
      if (W.t > 16 && W.o.length < 2) { W.o.push(["L", 0, .45, 0, R0, W.o[0][5] + 1.5]); W.w.push(-.55); }
      W.o.forEach((o, i) => { const w = i ? -.55 - W.t * .012 : Math.min(3.1, 1.25 + W.t * .05); o[5] += w * dt; const c = Math.cos(o[5]), s = Math.sin(o[5]); if (W.t > 1.2) alive().forEach(p => { if (p.y < .5 && Math.abs(p.x * s - p.z * c) < .3) { out(p); ev("b", p.x, .5, p.z); } }); });
    },
    bot(p) { wander(p, R0 - 1.3); if (hyp(p.x, p.z) < 1.8) go(p, p.x * 3 || 2, p.z * 3); W.o.forEach((o, i) => { const c = Math.cos(o[5]), s = Math.sin(o[5]), w = i ? -.55 : 1.25 + W.t * .05, d = p.z * c - p.x * s, r = p.x * c + p.z * s, v = w * r, t = d / v; if (t > 0 && t < .2 && Math.random() < .42) p.j = 1; }); }},
  race: {n: "سباق الحارة", i: "🏁", th: "village", h: "اركض للأمام! نُط عن الفراغات والحواجز، واهرب من عربات البطيخ.", T: 75, race: 1, f: "r", c: "#e3c79a",
    init() { W.len = LEN; W.o = MOV.map(m => ["M", 0, .8, m[0], 1, 0]); },
    step() {
      MOV.forEach((m, i) => { const o = W.o[i]; o[1] = Math.sin(W.t * m[1] + m[2]) * 2.9; alive().forEach(p => { if (Math.abs(p.x - o[1]) < 1.45 && Math.abs(p.z - m[0]) < 1.05 && p.y < 1.5 && p.stun <= 0) fling(p, p.x - o[1], 2.2, 7, 3, .45); }); });
      alive().forEach(p => { BARS.forEach(b => { if (p.y < .5 && Math.abs(p.z - b) < .6) { p.z = b + (p.pz >= b ? .6 : -.6); p.vz = 0; } }); if (p.z < -LEN) { p.fin = true; p.at = W.t; ev("c", p.x, 1, p.z); } CHK.forEach((c, i) => { if (p.z < c && i > p.ck) p.ck = i; }); p.s = Math.round(cl(-p.z / LEN, 0, 1) * 100); });
    },
    bot(p) { const m = MOV.findIndex(m => p.z > m[0] && p.z - m[0] < 3); let x = p.lx = p.lx == null ? rnd(-3, 3) : p.lx; if (m >= 0) x = W.o[m][1] > 0 ? -3.4 : 3.4; go(p, x, p.z - 3); if (GAPS.some(g => p.z - g[0] < .55 && p.z > g[0] - .1) || BARS.some(b => p.z - b < 1.5 && p.z > b)) p.j = 1; if (Math.random() < .012) p.iz = 0; }},
  goal: {n: "كرة المرمى الهارب", i: "⚽", th: "village", h: "فريقان، والمرمى بيتحرك! ادفش الكرة لمرمى الخصم.", T: 60, team: 1, f: "w", wall: 1, c: "#4faf5a",
    init() { W.b = {x: 0, y: .6, z: 0, vx: rnd(-1, 1), vy: 0, vz: 0}; W.g = [0, 0]; W.o = [["B", 0, .6, 0, .62, 0], ["G", 0, 0, -HZ, 0, 0], ["G", 0, 0, HZ, 1, 0]]; },
    step(dt) {
      const b = W.b, g1 = Math.sin(W.t * .7) * 3, g2 = Math.sin(W.t * .7 + 2) * 3; W.o[1][1] = g1; W.o[2][1] = g2;
      b.vy -= 18 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (b.y < .62) { b.y = .62; b.vy = Math.abs(b.vy) > 1.5 ? -b.vy * .55 : 0; } const f = 1 - .75 * dt; b.vx *= f; b.vz *= f;
      if (Math.abs(b.x) > HX - .6) { b.x = Math.sign(b.x) * (HX - .6); b.vx *= -.8; }
      if (Math.abs(b.z) > HZ - .6) { const up = b.z < 0, gx = up ? g1 : g2; if (Math.abs(b.x - gx) < 1.35) { W.g[up ? 0 : 1]++; ev("g", b.x, 1, b.z); Object.assign(b, {x: 0, y: 3, z: 0, vx: rnd(-1, 1), vy: 0, vz: 0}); } else { b.z = Math.sign(b.z) * (HZ - .6); b.vz *= -.8; } }
      P.forEach(p => { p.s = W.g[p.tm]; const dx = b.x - p.x, dz = b.z - p.z, d = hyp(dx, dz); if (d < 1.12 && p.y < 1.5) { const k = p.kick > 0 ? 11 : 4.2, n = d || 1; b.vx = dx / n * k + p.vx * .55; b.vz = dz / n * k + p.vz * .55; b.x = p.x + dx / n * 1.13; b.z = p.z + dz / n * 1.13; if (p.kick > 0) { b.vy = 3; p.kick = 0; ev("h", b.x, b.y, b.z); } } });
      W.o[0].splice(1, 3, b.x, b.y, b.z); W.o[0][5] += hyp(b.vx, b.vz) * dt;
    },
    bot(p) { const b = W.b, s = p.tm ? 1 : -1, gx = W.o[p.tm ? 2 : 1][1], k = P.filter(q => q.tm === p.tm).sort((a, c) => hyp(a.x - b.x, a.z - b.z) - hyp(c.x - b.x, c.z - b.z))[0] === p; const dx = b.x - gx, dz = b.z - s * HZ, n = hyp(dx, dz) || 1; if (k) { const d = go(p, b.x + dx / n * .9, b.z + dz / n * .9, .3); if (d < .5) { go(p, b.x, b.z); if (Math.random() < .12) p.b = 1; } } else go(p, b.x * .5 + (p.i - 3) * .6, b.z * .4 - s * 3); }},
  bomb: {n: "القنبلة", i: "💣", th: "desert", h: "معك القنبلة؟ المس غيرك بسرعة. مش معك؟ اهرب!", T: 99, live: 1, f: "w", wall: 1, c: "#d9a05b",
    init() { W.hd = one(P); W.bt = 8; W.ps = .8; },
    step(dt) {
      W.bt -= dt; W.ps -= dt; const l = alive(); if (!l.includes(W.hd)) W.hd = one(l); if (!W.hd) return;
      if (W.ps <= 0) { const [q, d] = foe(W.hd); if (q && d < 1.2) { W.hd = q; W.ps = .7; ev("p", q.x, 1, q.z); } }
      if (W.bt <= 0) { const h = W.hd; ev("b", h.x, .6, h.z); out(h); l.forEach(q => { const d = hyp(q.x - h.x, q.z - h.z); if (q !== h && d < 3) fling(q, q.x - h.x, q.z - h.z, 7); }); W.hd = one(alive()); W.bt = 7; W.ps = 1; }
      W.x = Math.ceil(W.bt);
    },
    bot(p) { if (p === W.hd) { const q = foe(p)[0]; if (q) go(p, q.x, q.z); return; } const h = W.hd; if (!h) return; const dx = p.x - h.x, dz = p.z - h.z, d = hyp(dx, dz); if (d < 4.2) { let x = p.x + dx / d * 2, z = p.z + dz / d * 2; if (Math.abs(x) > HX - .8) { x = p.x; z += Math.sign(dz || 1) * 2; } if (Math.abs(z) > HZ - .8) { z = p.z; x -= Math.sign(p.x || 1) * 3; } go(p, x, z); if (d < 1.7) shove(p, 1); } else wander(p, 4.5); }},
  coins: {n: "ذهب السوق", i: "🪙", th: "souq", h: "لمّ أكثر ذهب قبل ما يخلص الوقت. الكبيرة بثلاثة!", T: 35, f: "w", wall: 1, c: "#b5476b",
    init() { W.o = []; W.nx = 0; },
    step() { if (W.t > W.nx && W.o.length < 11) { W.nx = W.t + .3; W.o.push(["C", rnd(-HX + .8, HX - .8), .7, rnd(-HZ + .8, HZ - .8), Math.random() < .16 ? 1.7 : 1, 0]); } alive().forEach(p => { W.o = W.o.filter(o => { if (hyp(o[1] - p.x, o[3] - p.z) > .62 + o[4] * .35 || p.y > 1.6) return true; p.s += o[4] > 1 ? 3 : 1; ev("c", o[1], 1, o[3]); return false; }); }); },
    bot(p) { let b = null, m = 1e9; W.o.forEach(o => { const d = hyp(o[1] - p.x, o[3] - p.z) - (o[4] > 1 ? 2 : 0) + ((p.i * 7 + Math.round(o[1] * 9)) % 5) * .4; if (d < m) { m = d; b = o; } }); if (b) go(p, b[1], b[3], .1); else wander(p, 3); if (Math.random() < .1) p.ix *= .4; shove(p, foe(p)[1]); }},
  cannon: {n: "مدفع رمضان", i: "🌙", th: "desert", h: "المدفع بيصوّب عليك! اهرب من الكرات ولا توقع.", T: 60, live: 1, f: "c", c: "#6d5bb8", rim: "#ffd166",
    init() { W.o = [["K", 0, 0, 0, 1, 0]]; W.nx = 1.6; W.aim = null; },
    step(dt) {
      const k = W.o[0], a = alive(); if (!W.aim && a.length) W.aim = one(a); if (W.aim) { const w = Math.atan2(W.aim.z, W.aim.x); let d = (w - k[5]) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; if (W.nx - W.t > .35) k[5] += cl(d, -5 * dt, 5 * dt); }
      if (W.t > W.nx) { const sp = Math.min(13, 7.5 + W.t * .12), n = W.t > 12 && Math.random() < .4 ? [-.32, 0, .32] : [0]; n.forEach(o => W.o.push(["S", Math.cos(k[5] + o) * 1.3, .55, Math.sin(k[5] + o) * 1.3, sp, k[5] + o])); ev("k", 0, 1, 0); W.nx = W.t + Math.max(.6, 1.5 - W.t * .022); W.aim = null; }
      W.o = W.o.filter(o => { if (o[0] !== "S") return true; o[1] += Math.cos(o[5]) * o[4] * dt; o[3] += Math.sin(o[5]) * o[4] * dt; let hit = false; alive().forEach(p => { if (!hit && p.y < 1.25 && hyp(p.x - o[1], p.z - o[3]) < .95) { hit = true; fling(p, Math.cos(o[5]), Math.sin(o[5]), 9.5, 4.5, .7); } }); return !hit && hyp(o[1], o[3]) < 13; });
      a.forEach(p => { const d = hyp(p.x, p.z); if (d < 1.35 && p.y < 1.6) { p.x *= 1.35 / (d || 1); p.z *= 1.35 / (d || 1); } });
    },
    bot(p) { const a = Math.atan2(p.z, p.x) + (p.i % 2 ? .5 : -.5); if (!p.w || p.wt < W.t) { p.w = 1; p.wt = W.t + rnd(.4, 1.2); p.sg = Math.random() < .5 ? 1 : -1; } go(p, Math.cos(a + p.sg * .5) * 3.1, Math.sin(a + p.sg * .5) * 3.1); W.o.forEach(o => { if (o[0] === "S" && hyp(o[1] - p.x, o[3] - p.z) < 2.6 && Math.random() < .22) p.j = 1; }); if (hyp(p.x, p.z) > R0 - 1) go(p, p.x * .5, p.z * .5); }},
  rain: {n: "مطر البطيخ", i: "🍉", th: "village", h: "شفت ظل على الأرض؟ ابعد، بطيخة نازلة!", T: 60, live: 1, f: "w", wall: 1, c: "#4f8f6b",
    init() { W.o = []; W.nx = .8; },
    step(dt) { if (W.t > W.nx) { W.nx = W.t + Math.max(.17, .85 - W.t * .022); const q = Math.random() < .5 && one(alive()); W.o.push(["R", q ? cl(q.x + rnd(-1, 1), -HX + 1, HX - 1) : rnd(-HX + 1, HX - 1), 0, q ? cl(q.z + rnd(-1, 1), -HZ + 1, HZ - 1) : rnd(-HZ + 1, HZ - 1), 1.35, 0]); } W.o = W.o.filter(o => { o[5] += dt / 1.15; if (o[5] < 1) return true; ev("b", o[1], .4, o[3]); alive().forEach(p => { const d = hyp(p.x - o[1], p.z - o[3]); if (d < 1.4) out(p); else if (d < 2.4) fling(p, p.x - o[1], p.z - o[3], 4, 2, .25); }); return false; }); },
    bot(p) { let fx = 0, fz = 0; W.o.forEach(o => { const dx = p.x - o[1], dz = p.z - o[3], d = hyp(dx, dz); if (d < 2.3 && o[5] > .22 + (p.i % 3) * .13) { fx += dx / (d || 1); fz += (dz || .1) / (d || 1); } }); if (fx || fz) go(p, cl(p.x + fx * 3, -HX + .7, HX - .7), cl(p.z + fz * 3, -HZ + .7, HZ - .7)); else wander(p, 4); }},
  statue: {n: "صنم", i: "🗿", th: "petra", h: "اركض وهو مدير ظهره. لما يلتفت، جمّد مكانك!", T: 60, race: 1, f: "r", c: "#e8b98f", wall: 1,
    init() { W.len = 34; W.x = "g"; W.nx = 2.6; W.o = [["D", 0, 0, -36.5, 1, 0]]; },
    step(dt) {
      if (W.t > W.nx) { W.x = W.x === "g" ? "r" : "g"; W.nx = W.t + (W.x === "g" ? rnd(1.1, 3) : rnd(1.2, 2.1)); W.rt = W.t; ev(W.x === "r" ? "r" : "n", 0, 1, -30); } W.o[0][5] += ((W.x === "r" ? Math.PI : 0) - W.o[0][5]) * Math.min(1, dt * 12);
      alive().forEach(p => { if (W.x === "r" && W.t - W.rt > .42 && (hyp(p.ix, p.iz) > .25 || hyp(p.vx, p.vz) > 2.2) && p.stun <= 0) { ev("b", p.x, .6, p.z); Object.assign(p, {z: Math.min(0, p.z + 9), vx: 0, vz: 0, stun: .7}); } if (p.z < -W.len) { p.fin = true; p.at = W.t; ev("c", p.x, 1, p.z); } p.s = Math.round(cl(-p.z / W.len, 0, 1) * 100); });
    },
    bot(p) { if (p.lx == null) p.lx = rnd(-3.4, 3.4); if (W.x === "r") { if (p.rr !== W.rt) { p.rr = W.rt; p.dl = Math.random() < .13 ? .8 : rnd(.05, .38); } if (W.t - W.rt > p.dl) { p.ix = p.iz = 0; return; } } else if (W.nx - W.t < .25 && p.i % 2) { p.ix = p.iz = 0; return; } go(p, p.lx, p.z - 3); }},
  hill: {n: "ملك السجادة", i: "👑", th: "tent", h: "خليك على السجادة أطول وقت، وادفش الباقين عنها.", T: 40, f: "w", wall: 1, c: "#d9b27c",
    init() { W.o = [["Z", 0, .03, 0, 1.9, 0]]; W.q = [2, 2]; W.nx = 6; },
    step(dt) { const o = W.o[0], d = hyp(W.q[0] - o[1], W.q[1] - o[3]); if (W.t > W.nx) { W.nx = W.t + rnd(4, 7); W.q = [rnd(-3, 3), rnd(-5, 5)]; } if (d > .1) { o[1] += (W.q[0] - o[1]) / d * 1.7 * dt; o[3] += (W.q[1] - o[3]) / d * 1.7 * dt; } P.forEach(p => { if (hyp(p.x - o[1], p.z - o[3]) < o[4]) p.hs = (p.hs || 0) + dt; p.s = Math.floor((p.hs || 0) * 10); }); },
    bot(p) { const o = W.o[0], [q, d] = foe(p); if (d < 1.4 && hyp(q.x - o[1], q.z - o[3]) < 2.2) { go(p, q.x, q.z, 0); if (Math.random() < .05) p.b = 1; } else go(p, o[1] + Math.cos(p.i * 2) * .7, o[3] + Math.sin(p.i * 2) * .7); }}
};
const KEYS = Object.keys(MG);

// ====== المحاكاة عند صاحب الغرفة ======
function ground(x, z) {
  const f = MG[W.k].f; if (f === "c") return hyp(x, z) < W.R + .25 ? 0 : -99; if (f === "t") { const t = tileAt(x, z); return t < 0 || W.tl[t] === "x" ? -99 : 0; }
  if (f === "r") return Math.abs(x) > 4.5 || W.k === "race" && GAPS.some(g => z < g[0] && z > g[1]) ? -99 : 0; return 0;
}
function build(k) {
  const m = MG[k], on = players.filter(p => p.on); W = {k, t: 0, R: R0, o: [], ev: [], tl: null, x: ""};
  const n = on.length, sh = mix(on.map((_, i) => i));
  P = on.map((q, i) => { const s = sh.indexOf(i), a = s / n * 6.283, r = m.f === "c" ? 3.6 : 3.9; const o = {id: q.id, bot: q.bot, i, tm: s % 2, x: m.race ? (s - (n - 1) / 2) * 1.05 : Math.cos(a) * r, y: 0, z: m.race ? 0 : Math.sin(a) * r * (m.f === "c" ? 1 : 1.25), vx: 0, vy: 0, vz: 0, ix: 0, iz: 0, j: 0, b: 0, a: 0, stun: 0, cool: 0, kick: 0, g: true, dead: false, fin: false, s: 0, at: 0, ck: 0}; o.a = m.race ? Math.PI : Math.atan2(-o.x, -o.z); if (m.team) { o.z = (o.tm ? -1 : 1) * rnd(2, 4.5); o.a = o.tm ? 0 : Math.PI; } return o; });
  if (m.init) m.init();
}
function step(dt) {
  const m = MG[W.k]; W.t += dt; m.step(dt);
  alive().forEach(p => {
    if (p.bot) { p.j = p.b = 0; m.bot(p); }
    p.stun -= dt; p.cool -= dt; p.kick -= dt; p.pz = p.z; const il = hyp(p.ix, p.iz), k = il > 1 ? 1 / il : 1, sp = p.bot ? 4.9 : p === W.hd ? 6 : 5.4;
    const a = Math.min(1, dt * (p.stun > 0 ? 1.4 : p.g ? 13 : 5)), wx = p.stun > 0 ? 0 : p.ix * k * sp, wz = p.stun > 0 ? 0 : p.iz * k * sp; p.vx += (wx - p.vx) * a; p.vz += (wz - p.vz) * a;
    if (il > .15 && p.stun <= 0) { const w = Math.atan2(p.ix, p.iz); let d = (w - p.a) % 6.2832; if (d > Math.PI) d -= 6.2832; if (d < -Math.PI) d += 6.2832; p.a += d * Math.min(1, dt * 16); }
    if (p.j) { if (p.g && p.stun <= 0) { p.vy = 7.4; p.g = false; ev("j", p.x, p.y, p.z); p.j = 0; } else if ((p.jt = (p.jt || 0) + dt) > .15) { p.j = 0; p.jt = 0; } }
    if (p.b) {
      p.b = 0; if (p.cool <= 0 && p.stun <= 0) {
        p.cool = .85; p.kick = .25; const fx = Math.sin(p.a), fz = Math.cos(p.a); p.vx += fx * 3.5; p.vz += fz * 3.5; ev("p", p.x + fx, .7, p.z + fz);
        alive().forEach(q => { const dx = q.x - p.x, dz = q.z - p.z, d = hyp(dx, dz); if (q !== p && d < 1.75 && Math.abs(q.y - p.y) < 1.2 && (dx * fx + dz * fz) / (d || 1) > .25) fling(q, dx + fx, dz + fz, 8.5); });
      }
    }
    p.vy -= 21 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
    if (m.wall) { const hz = m.race ? 99 : HZ; p.x = cl(p.x, -(m.race ? 4.2 : HX - .5), m.race ? 4.2 : HX - .5); p.z = cl(p.z, -hz + .5, hz - .5); } if (m.race && p.z > 1.5) p.z = 1.5;
    const g = ground(p.x, p.z); if (p.vy <= 0 && p.y <= g && p.y > -.55) { p.y = g; p.vy = 0; p.g = true; } else if (p.y > .02 || g < 0) p.g = false;
    if (p.y < -5) { if (m.race) Object.assign(p, {x: rnd(-2, 2), y: 1.5, z: CHK[p.ck], vx: 0, vy: 0, vz: 0, stun: .3}); else if (m.live) out(p); else Object.assign(p, {x: 0, y: 3, z: 0, vx: 0, vy: 0, vz: 0}); }
  });
  const l = alive(); for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = l[i], b = l[j], dx = b.x - a.x, dz = b.z - a.z, d = hyp(dx, dz); if (d < .98 && Math.abs(a.y - b.y) < .95) { const n = d || .01, o = (.98 - n) / 2; a.x -= dx / n * o; a.z -= dz / n * o; b.x += dx / n * o; b.z += dz / n * o; } }
  const hum = P.filter(p => !p.bot), left = l.length;
  if (W.t >= m.T || m.live && left <= 1 || m.race && !left) return finish();
  // خرج كل اللاعبين الحقيقيين: نكمل الباقي بسرعة بدل الانتظار
  if ((m.live || m.race) && !W.ff && hum.length && !l.some(p => !p.bot) && (W.ho = W.ho || W.t) < W.t - 2.5) { W.ff = 1; for (let i = 0; i < 6000 && G.phase === "play"; i++) { W.ev = []; step(1 / 60); } }
}
function finish() {
  const m = MG[W.k], key = p => m.live ? p.dead ? p.at : 1e6 : m.race ? p.fin ? 1e6 - p.at : p.s : p.s, l = P.slice().sort((a, b) => key(b) - key(a)), PR = [5, 3, 2, 1];
  if (m.team) { const [a, b] = W.g; P.forEach(p => { p.w = a === b ? 2 : W.g[p.tm] > W.g[1 - p.tm] ? 4 : 0; }); } else l.forEach((p, i) => { const f = l.findIndex(q => key(q) === key(p)); p.w = PR[f] || 0; });
  P.forEach(p => { const q = players.find(q => q.id === p.id); if (q) { q.add = p.w; q.star += p.w; } }); phase("res", 4600);
}
function phase(f, ms) { G.phase = f; G.end = ms ? Date.now() + ms : 0; push(); }
function begin() {
  players = players.filter(p => p.on && !p.bot); const n = players.length, want = solo ? 6 : G.bots ? Math.max(4, n) : n; if (n + (want - n) < 2) return msg("تحتاج إلى لاعبَين على الأقل");
  const free = c => !players.some(p => p.c === c); for (let i = n; i < want; i++) { const c = one(COL.map((_, c) => c).filter(free)); players.push({id: "bot" + i, name: tr(HERO[c]), bot: 1, on: true, c}); } players.forEach(p => { p.star = 0; p.add = 0; });
  let q = mix(KEYS); while (q.length < G.n) q = q.concat(mix(KEYS)); G.q = q.slice(0, G.n); if (G.test) G.q = G.test; G.r = 0; round();
}
function round() { if (G.r >= G.q.length) return ending(); G.k = G.q[G.r++]; players = players.filter(p => p.on || p.bot); players.forEach(p => { p.add = 0; }); build(G.k); phase("intro", 4600); }
function ending() { players.sort((a, b) => b.star - a.star); const ord = players.map(p => p.id); W = {k: "pod", t: 0, R: R0, o: [], ev: [], tl: null, x: ""}; const X = [0, -2.3, 2.3], Y = [2, 1.35, .8]; P = players.map((p, i) => ({id: p.id, i, x: i < 3 ? X[i] : (i - 5) * 1.3, y: i < 3 ? Y[i] : 0, z: i < 3 ? -1 : 2, a: 0, s: p.star, vx: 0, vz: 0})); phase("end"); }
function view() { return {phase: G.phase, k: G.k, r: G.r, n: G.n, bots: G.bots, left: G.end ? Math.max(0, G.end - Date.now()) : 0, players: players.filter(p => !p.kicked).map(p => ({id: p.id, name: p.name, on: p.on, bot: p.bot, c: p.c, star: p.star || 0, add: p.add || 0})), tm: P.map(p => p.tm), len: W && W.len}; }
const r2 = v => Math.round(v * 100) / 100;
function frameData() { const f = {T: Math.max(0, Math.ceil((MG[W.k] ? MG[W.k].T : 0) - W.t)), R: r2(W.R), x: W.x, g: W.g, p: P.map(p => [r2(p.x), r2(p.y), r2(p.z), r2(p.a), (p.dead ? 1 : 0) | (p.fin ? 2 : 0) | (p.stun > 0 ? 4 : 0) | (W.hd === p ? 8 : 0) | (p.cool > .6 ? 16 : 0) | (p.g ? 32 : 0), p.s]), o: W.o.map(o => o.map((v, i) => i ? r2(v) : v)), q: W.tl ? W.tl.join("") : "", ev: W.ev}; W.ev = []; return f; }
function push() { const v = view(); conns.forEach((id, c) => { if (c.open) c.send({s: v}); }); render(v); }

// ====== الغرفة ======
function host() {
  msg("لحظة من فضلك..."); const abc = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; code = Array.from({length: 7}, () => one([...abc])).join("");
  peer = new Peer(PRE + code); Voice.hook(peer);
  peer.on("open", () => { msg(""); if (isHost) return; isHost = true; players = [{id: myId, name: myName, on: true, star: 0, c: mine()}]; push(); Voice.sync(); });
  peer.on("connection", c => {
    c.on("data", m => fromGuest(c, m));
    c.on("close", () => { const id = conns.get(c); conns.delete(c); if (!id || [...conns.values()].includes(id)) return; const p = players.find(p => p.id === id); if (p) p.on = false; const q = P.find(q => q.id === id); if (q && !q.dead && G.phase === "play") { if (MG[W.k].live) out(q); else q.bot = 1; } push(); Voice.sync(); });
  });
  peer.on("disconnected", () => setTimeout(() => { if (!peer.destroyed && peer.disconnected) peer.reconnect(); }, 1000));
  peer.on("error", e => { if (e.type === "unavailable-id" && !isHost) { peer.destroy(); return host(); } msg("مشكلة في الاتصال: " + e.type); if (!isHost) V.querySelectorAll("button").forEach(b => b.disabled = false); });
}
function fromGuest(c, m) {
  if (!m || typeof m !== "object") return;
  if (m.t === "join") {
    if (Kick.refuse(m, c)) return; const id = String(m.id).slice(0, 30), p = players.find(p => p.id === id);
    if (p) { p.on = true; const q = P.find(q => q.id === id); if (q) q.bot = 0; } else { if (players.filter(p => p.on && !p.bot).length >= MAX) return c.send({full: 1}); if (players.length >= MAX) { const b = players.findIndex(p => p.bot || !p.on); if (b >= 0 && G.phase === "lobby") players.splice(b, 1); } const used = new Set(players.map(p => p.c)); let k = Number.isInteger(m.c) && m.c >= 0 && m.c < 8 ? m.c : 0; for (let i = 0; i < 8 && used.has(k); i++) k = (k + 1) % 8; players.push({id, name: String(m.name).slice(0, 15), on: true, star: 0, c: k}); }
    conns.set(c, id); push(); return Voice.sync();
  }
  const id = conns.get(c); if (!id) return; if (m.t === "vo") return Voice.set(id, m.on === true);
  if (m.t === "i" && Array.isArray(m.v)) input(id, m.v);
}
const mine = () => { const c = load("hero"); return Number.isInteger(c) && c >= 0 && c < 8 ? c : 0; };
const seenBtn = new Map();
function input(id, v) { const p = P.find(p => p.id === id); if (!p || p.bot) return; p.ix = cl(+v[0] || 0, -1, 1); p.iz = cl(+v[1] || 0, -1, 1); const o = seenBtn.get(id) || [0, 0]; if (v[2] !== o[0]) { p.j = 1; p.jt = 0; } if (v[3] !== o[1]) p.b = 1; seenBtn.set(id, [v[2], v[3]]); }
function guest() {
  msg("جارٍ دخول الغرفة..."); peer = new Peer(); Voice.hook(peer); peer.on("open", connect);
  peer.on("disconnected", () => setTimeout(() => { if (!peer.destroyed && peer.disconnected) peer.reconnect(); }, 1000));
  peer.on("error", e => { if (e.type === "peer-unavailable" && !S) { peer.destroy(); clearInterval(retry); home(); return msg("لم نجد الغرفة، تأكد أن صاحبها ما زال فاتحاً الصفحة"); } msg("مشكلة في الاتصال، نحاول مرة أخرى..."); });
  retry = setInterval(() => { if ((!conn || !conn.open) && !peer.disconnected && !peer.destroyed) connect(); }, 6000);
}
function connect() {
  if (conn && conn.open) return; if (conn) conn.close(); const c = conn = peer.connect(PRE + code, {reliable: true});
  c.on("open", () => { msg(""); c.send({t: "join", id: myId, name: myName, dev: Kick.dev, c: mine()}); Voice.tell(); });
  c.on("data", m => { if (c !== conn) return; if (Kick.got(m)) { arena(false); return; } if (m.full) { clearInterval(retry); peer.destroy(); home(); return msg("الغرفة ممتلئة، الحد 8 لاعبين"); } if (m.vo) return Voice.got(m.vo); if (m.f) return take(m.f); if (m.s) render(m.s); });
  c.on("close", () => { if (c === conn) msg("انقطع الاتصال، نحاول العودة..."); });
}

// ====== الشاشات ======
const back = `<p class="links"><a href="./">كل الألعاب</a></p>`;
const grid = () => `<div class="pg">${KEYS.map(k => `<div><i>${MG[k].i}</i>${MG[k].n}</div>`).join("")}</div>`;
function home() {
  const c = location.hash.slice(1).toUpperCase(), inv = /^\w{7}$/.test(c);
  const pick = `<div class="hs" role="group" aria-label="اختر شخصيتك">${HERO.map((n, i) => `<button type="button" data-h="${i}" aria-pressed="${i === mine()}"><img src="party/h${i}.webp?v=12" alt="" width="64" height="72" loading="lazy">${n}</button>`).join("")}</div>`;
  V.innerHTML = `<div class="card"><p class="sec">اختر شخصيتك</p>${pick}</div><div class="card">${inv ? '<p class="sec">أصحابك ينتظرونك</p>' : `<p class="sec">12 لعبة، وكل جولة لعبة</p>${grid()}<button id="solo">العب وحدك</button>`}</div><div class="card">${inv ? "" : '<p class="sec">مع أصحابك</p>'}<input id="name" maxlength="15" placeholder="اسمك" aria-label="اسمك" value="${esc(load("name") || "")}">${inv ? `<button id="join">ادخل الغرفة ${esc(c)}</button>` : '<button id="make" class="alt">أنشئ غرفة</button>'}</div>${back}`;
  const go = f => () => { myName = $("name").value.trim(); if (!myName) return msg("اكتب اسمك أولاً"); if (!window.Peer) return msg("لم يتم تحميل مكتبة الاتصال، تأكد من الإنترنت وحدّث الصفحة"); keep("name", myName); V.querySelectorAll("button").forEach(b => b.disabled = true); gfx(); f(); };
  V.querySelectorAll("[data-h]").forEach(b => b.onclick = () => { keep("hero", +b.dataset.h); V.querySelectorAll("[data-h]").forEach(x => x.setAttribute("aria-pressed", x === b)); });
  if ($("make")) $("make").onclick = go(host); if ($("join")) $("join").onclick = go(() => { code = c; guest(); });
  if ($("solo")) $("solo").onclick = async () => { $("solo").disabled = true; msg("لحظة من فضلك..."); if (!await gfx()) { $("solo").disabled = false; return; } msg(""); isHost = solo = true; players = [{id: myId, name: tr("أنت"), on: true, star: 0, c: mine()}]; begin(); };
}
function list(s) { return s.players.filter(p => !p.bot).map(p => `<div class="row"><b><i class="sw" style="background:${COL[p.c % 8]}"></i>${esc(p.name)}${Voice.has(p.id) ? " 🎙️" : ""}${Kick.btn(p.id)}</b><span>${p.on ? "جاهز" : "غادر"}</span></div>`).join(""); }
const link = () => location.origin + location.pathname + "#" + code;
async function tell(t, u) { try { if (navigator.share) return await navigator.share({text: tr(t), url: u}); await navigator.clipboard.writeText(tr(t) + "\n" + u); msg("تم النسخ، الصقه في أي تطبيق"); } catch (e) { if (e.name !== "AbortError") msg(u); } }
let ph = "", endAt = 0;
function render(s) {
  const was = ph, ok = S && S.k === s.k && S.r === s.r; S = s; endAt = Date.now() + s.left; ph = s.phase;
  if (s.phase === "lobby") {
    arena(false); if (was === ph && $("list")) { $("list").innerHTML = list(s); return; } Snd.mood("lobby");
    V.innerHTML = `<div class="card center"><p>كود الغرفة</p><div class="code">${esc(code)}</div><button id="share">أرسل الرابط عبر واتساب</button><button id="more" class="alt">تطبيقات أخرى أو نسخ الرابط</button>${isHost ? `<label style="display:block;font-weight:700;margin-top:10px">عدد الجولات<select id="rn">${[4, 6, 8, 12].map(n => `<option value="${n}"${n === s.n ? " selected" : ""}>${n}${n === 12 ? " (كل الألعاب)" : ""}</option>`).join("")}</select></label><label style="display:flex;gap:10px;align-items:center;justify-content:center;margin:12px 0"><input id="bt" type="checkbox" style="width:24px;height:24px;margin:0"${s.bots ? " checked" : ""}> كمّل العدد بلاعبين كمبيوتر</label><button id="go">ابدأ اللعب</button><p class="muted">أبقِ صفحتك مفتوحة طوال اللعبة، لأن الغرفة تعمل من هاتفك</p>` : '<p class="muted">ننتظر صاحب الغرفة ليبدأ</p>'}</div><div class="card" id="list">${list(s)}</div><p class="links"><a href="./">خروج</a></p>`;
    const on = (i, f) => { if ($(i)) $(i).onclick = f; }, t = `تعال العب معنا «هيصة»! الكود ${code}`; on("share", () => window.open("https://wa.me/?text=" + encodeURIComponent(tr(t) + "\n" + link()), "_blank")); on("more", () => tell(t, link()));
    on("go", async () => { $("go").disabled = true; if (await gfx()) begin(); if ($("go")) $("go").disabled = false; }); if ($("rn")) $("rn").onchange = () => { G.n = +$("rn").value; }; if ($("bt")) $("bt").onchange = () => { G.bots = $("bt").checked ? 1 : 0; }; return;
  }
  arena(true); const o = $("ovl"), m = MG[s.k]; if (was !== ph || !ok) {
    $("arena").classList.toggle("nc", s.phase !== "play" && s.phase !== "intro"); o.hidden = s.phase === "play"; o.classList.toggle("low", s.phase === "end" || s.phase === "intro"); $("big").innerHTML = "";
    if (s.phase === "intro") { inp.x = inp.z = 0; Snd.mood("guess", 60); Snd.play("boing"); o.innerHTML = `<div class="card"><p class="muted">جولة ${s.r} من ${s.n}</p><div class="big-ic">${m.i}</div><h2>${m.n}</h2><p>${m.h}</p></div>`; setTimeout(() => { if (S === s || ph === "intro") o.hidden = true; }, 3000); }
    if (s.phase === "play") { big(tr("يلا!"), "", 800); Snd.play("claps", 0, 5); }
    if (s.phase === "res") { const l = s.players.slice().sort((a, b) => b.add - a.add || b.star - a.star), me = s.players.find(p => p.id === myId); if (me && me.add >= 4) Snd.play("zaghrouta"); else Snd.play("claps", 0, 8); o.innerHTML = `<div class="card"><h2>${m.i} ${l[0].add > 0 ? "الفائز" + (m.team ? "ون" : "") : "تعادل!"}</h2>${l.map(p => row(p, `<span class="st">+${p.add} ⭐</span> ${p.star}`)).join("")}</div>`; }
    if (s.phase === "end") { const l = s.players.slice().sort((a, b) => b.star - a.star), me = l[0].id === myId; Snd.mood("end"); if (me) { Snd.play("champion"); confetti(); } else Snd.play("reveal"); o.innerHTML = `<div class="card"><h2>🏆 ${esc(l[0].name)}</h2>${l.slice(0, 5).map((p, i) => row(p, `${p.star} ⭐`, ["🥇", "🥈", "🥉"][i] || i + 1)).join("")}${isHost ? `<button id="ag">العب مرة ثانية</button>${solo ? "" : '<button id="lob" class="alt">رجوع للغرفة</button>'}` : '<p class="muted">ننتظر صاحب الغرفة ليكمل</p>'}<button id="shr" class="alt">تحدَّ أصحابك</button></div>`; if ($("ag")) $("ag").onclick = begin; if ($("lob")) $("lob").onclick = () => { players = players.filter(p => p.on && !p.bot); phase("lobby"); }; $("shr").onclick = () => tell("لعبت «هيصة»، 12 لعبة مجنونة مع الشلة. تتحداني؟", location.origin + location.pathname); }
  }
  world(s);
}
const row = (p, r, n = "") => `<div class="row"><b>${n} <i class="sw" style="background:${COL[p.c % 8]}"></i>${esc(p.name)}</b><span>${r}</span></div>`;
let bt = 0; function big(t, s, ms) { $("big").innerHTML = esc(t) + (s ? `<small>${esc(s)}</small>` : ""); clearTimeout(bt); if (ms) bt = setTimeout(() => { $("big").innerHTML = ""; }, ms); }
let hudK = "";
function hud(f) {
  const m = MG[S.k]; if (S.phase === "end" || !m) { $("tm").hidden = true; $("inf").textContent = $("sc").innerHTML = ""; hudK = ""; return; } $("tm").hidden = false; const t = "⏱ " + (S.phase === "intro" ? m.T : f.T); if ($("tm").textContent !== t) { $("tm").textContent = t; if (S.phase === "play" && f.T <= 5 && f.T > 0) Snd.play("tick", f.T); }
  const i = m.team && f.g ? `🔵 ${f.g[0]} : ${f.g[1]} 🟠` : S.k === "bomb" && f.x ? "💣 " + f.x : S.k === "statue" ? f.x === "r" ? "🔴 " + tr("جمّد!") : "🟢 " + tr("اركض!") : ""; if ($("inf").textContent !== i) $("inf").textContent = i;
  const k = S.k + S.phase + f.p.map(p => (p[4] & 3) + "," + p[5]).join("|"); if (k === hudK) return; hudK = k; $("sc").innerHTML = S.players.slice(0, f.p.length).map((p, i) => `<span class="${f.p[i][4] & 1 ? "x " : ""}${p.id === myId ? "me" : ""}" style="background:${COL[p.c % 8]}">${esc(p.name)}${m.live || m.team ? "" : " " + (f.p[i][4] & 2 ? "🏁" : f.p[i][5] + (m.race ? "%" : ""))}</span>`).join("");
}

// ====== التحكم ======
const inp = {x: 0, z: 0, j: 0, b: 0}, keysDown = new Set(); let stick = null, lastSend = "", sendT = 0;
$("arena").addEventListener("pointerdown", e => { if (e.target.closest("button")) return; e.preventDefault(); if (stick) return; stick = {id: e.pointerId, x: e.clientX, y: e.clientY}; const s = $("stk"); s.classList.remove("idle"); s.style.left = e.clientX + "px"; s.style.top = e.clientY + "px"; });
addEventListener("pointermove", e => { if (!stick || e.pointerId !== stick.id) return; let dx = e.clientX - stick.x, dy = e.clientY - stick.y; const d = hyp(dx, dy), m = 46; if (d > m) { dx *= m / d; dy *= m / d; } $("stk").firstElementChild.style.transform = `translate(${dx}px,${dy}px)`; const k = d < 8 ? 0 : Math.min(1, d / 34) / (d || 1) * (d > m ? d / m : 1); const n = hyp(dx, dy) || 1, v = d < 8 ? 0 : Math.min(1, d / 34); inp.x = dx / n * v; inp.z = dy / n * v; });
const lift = e => { if (!stick || e.pointerId !== stick.id) return; stick = null; inp.x = inp.z = 0; const s = $("stk"); s.className = "idle"; s.style.left = s.style.top = ""; s.firstElementChild.style.transform = ""; };
addEventListener("pointerup", lift); addEventListener("pointercancel", lift);
$("bj").addEventListener("pointerdown", e => { e.preventDefault(); inp.j++; }); $("bp").addEventListener("pointerdown", e => { e.preventDefault(); inp.b++; });
$("arena").addEventListener("contextmenu", e => e.preventDefault()); $("arena").addEventListener("touchmove", e => e.preventDefault(), {passive: false});
$("qt").onclick = () => Exit.ask(() => location.replace("./"));
const KM = {ArrowUp: "u", KeyW: "u", ArrowDown: "d", KeyS: "d", ArrowLeft: "l", KeyA: "l", ArrowRight: "r", KeyD: "r"};
const keyMove = () => { inp.x = (keysDown.has("r") ? 1 : 0) - (keysDown.has("l") ? 1 : 0); inp.z = (keysDown.has("d") ? 1 : 0) - (keysDown.has("u") ? 1 : 0); };
addEventListener("keydown", e => { if ($("arena").hidden || e.repeat) return; if (KM[e.code]) { keysDown.add(KM[e.code]); keyMove(); e.preventDefault(); } if (e.code === "Space") { inp.j++; e.preventDefault(); } if (e.code === "KeyX" || e.code === "Enter" || e.code.startsWith("Shift")) inp.b++; });
addEventListener("keyup", e => { if (KM[e.code]) { keysDown.delete(KM[e.code]); keyMove(); } });
function sendInput(now) { const v = [r2(inp.x), r2(inp.z), inp.j, inp.b]; if (isHost) return input(myId, v); const k = v.join(); if (k === lastSend && now - sendT < 250 || now - sendT < 30) return; lastSend = k; sendT = now; if (conn && conn.open) conn.send({t: "i", v}); }

// ====== الرسم ======
let T3 = null, gfxP = null, ren, scene, cam, sun, chars = [], root = null, objs = [], F = null, raf = 0, tiles = null, tcol = "", plat = null, puffs = null, camZ = 0, shake = 0, sea, tq = null;
const loadErr = "جهازك لا يدعم الرسم ثلاثي الأبعاد، جرّب كروم أو سفاري";
function gfx() {
  return gfxP || (gfxP = import("./party/three.js?v=15").then(t => {
    T3 = t; ren = new t.WebGLRenderer({canvas: $("cv3"), antialias: true, powerPreference: "high-performance"}); ren.setPixelRatio(pr = Math.min(1.75, devicePixelRatio || 1)); ren.toneMapping = t.ACESFilmicToneMapping; ren.toneMappingExposure = 1.05; scene = new t.Scene(); cam = new t.PerspectiveCamera(42, 1, .5, 190);
    hemi = new t.HemisphereLight(0xffffff, 0xa08a78, 2.1); scene.add(hemi); sun = new t.DirectionalLight(0xfff2d8, 2.6); sun.position.set(-6, 14, 8); scene.add(sun);
    sea = new t.Mesh(new t.CircleGeometry(120, 40), new t.MeshBasicMaterial({color: 0x3aa8c9})); sea.rotation.x = -Math.PI / 2; sea.position.y = -7; scene.add(sea);
    puffs = Array.from({length: 60}, () => ({l: 0, p: new t.Vector3(), v: [0, 0, 0]})); puffM = inst(G3.puff(), new t.MeshBasicMaterial(), 60); streakM = inst(G3.box(), new t.MeshBasicMaterial({transparent: true, opacity: .38, depthWrite: false}), 72); streaks = Array.from({length: 72}, () => ({l: 0, p: new t.Vector3(), q: new t.Quaternion(), n: 0, w: 0})); scene.add(puffM, streakM);
    dome = new t.Mesh(new t.SphereGeometry(150, 40, 24), new t.MeshBasicMaterial({vertexColors: true, side: t.BackSide, fog: false, depthWrite: false})); dome.renderOrder = -2; dome.frustumCulled = false; glow = new t.Sprite(new t.SpriteMaterial({map: soft("255,236,200"), blending: t.AdditiveBlending, fog: false, depthWrite: false})); glow.renderOrder = -1; scene.add(dome, glow); lowQ(Q); return true;
  }).catch(e => { console.log(e); gfxP = null; msg(T3 ? loadErr : "تعذر تحميل اللعبة، تأكد من الإنترنت"); T3 = null; return false; }));
}
// الجودة: 2 خامات واقعية وانعكاسات، 1 إضاءة خفيفة مع المؤثرات، 0 أخف شيء. تنخفض وحدها إذا بطّأ الهاتف
let hemi, dome, glow, puffM, streakM, streaks, rays = null, crowd = null, limbs = null, introAt = 0, cheer = 0;
let Q = (() => { const u = /[?&]q=([012])/.exec(location.search), k = load("gq"); if (u) return +u[1]; if (k && Date.now() - k[1] < 3 * 864e5) return k[0]; return (navigator.deviceMemory || 8) <= 3 || (navigator.hardwareConcurrency || 8) <= 4 ? 1 : 2; })();
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const inst = (g, m, n) => { const o = new T3.InstancedMesh(g, m, n); o.frustumCulled = false; const z = new T3.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < n; i++) o.setMatrixAt(i, z); return o; };
function soft(rgb) { const v = document.createElement("canvas"); v.width = v.height = 64; const x = v.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(.35, `rgba(${rgb},.62)`); g.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = g; x.fillRect(0, 0, 64, 64); const q = new T3.CanvasTexture(v); q.colorSpace = T3.SRGBColorSpace; return q; }
function lowQ(q) { const a = VC, b = TM; Q = q; VC = TM = null; const n = vmat(), k = tmat(); if (root) root.traverse(o => { if (o.material === a) o.material = n; else if (o.material === b) o.material = k; }); if (a) { a.dispose(); b.dispose(); } hemi.intensity = Q > 1 ? .9 : 2.3; sun.intensity = Q > 1 ? 2.9 : 2.5; if (rays) rays.visible = Q > 0; if (crowd) crowd.forEach(c => { c.visible = Q > 0; }); }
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
const addMR = m => { m.onBeforeCompile = h => { h.vertexShader = "attribute vec3 mr; varying vec3 vMr;\n" + h.vertexShader.replace("#include <color_vertex>", "#include <color_vertex>\nvMr = mr;"); h.fragmentShader = "varying vec3 vMr;\n" + h.fragmentShader.replace("#include <roughnessmap_fragment>", "float roughnessFactor = vMr.x;").replace("#include <metalnessmap_fragment>", "float metalnessFactor = vMr.y;").replace("#include <emissivemap_fragment>", "totalEmissiveRadiance += vColor.rgb * vMr.z;"); }; return m; };
let VC = null, TM = null; const vmat = () => VC || (VC = addMR(Q > 1 ? new T3.MeshStandardMaterial({vertexColors: true}) : new T3.MeshLambertMaterial({vertexColors: true}))), tmat = () => TM || (TM = Q > 1 ? new T3.MeshStandardMaterial({roughness: .42}) : new T3.MeshLambertMaterial());
function fuse(parts) {
  const P = [], N = [], C = [], X = [], c = new T3.Color(), M = new T3.Matrix4(), v = new T3.Vector3(), q = new T3.Quaternion(), e = new T3.Euler();
  parts.forEach(([g, col, x = 0, y = 0, z = 0, a = 1, b = a, d = a, rx = 0, ry = 0, rz = 0, em = 0]) => {
    const mr = MR[col] || [.8, 0, 0]; c.set(col); M.compose(new T3.Vector3(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), new T3.Vector3(a, b, d)); const p = g.attributes.position, n = g.attributes.normal, ix = g.index, L = ix ? ix.count : p.count, inv = M.clone().invert().transpose();
    for (let i = 0; i < L; i++) { const k = ix ? ix.getX(i) : i; v.fromBufferAttribute(p, k).applyMatrix4(M); P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, k).transformDirection(inv); N.push(v.x, v.y, v.z); C.push(c.r, c.g, c.b); X.push(mr[0], mr[1], em); }
  });
  const g = new T3.BufferGeometry(); g.setAttribute("position", new T3.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new T3.Float32BufferAttribute(N, 3)); g.setAttribute("color", new T3.Float32BufferAttribute(C, 3)); g.setAttribute("mr", new T3.Float32BufferAttribute(X, 3)); return g;
}
// شخصياتنا: شماغ وعقال، غترة، حجاب، طربوش، ثوب مطرز، عمامة...
const SKIN = ["#d9a074", "#e0ab80", "#f0c39c", "#edc09a", "#e8b68c", "#b87a4e", "#f0c39c", "#d59a6c"];
function heroGeo(i, stone) {
  const c = i === 2 ? "#ffc632" : COL[i], S = SKIN[i], g = G3, K = "#241a18", W = "#fdf8ee", T = "#ffd166", o = [], a = (...p) => o.push(p);
  a(g.thobe(), c, 0, .44, 0, .4, .66, .34); a(g.low(), c, 0, .7, 0, .27, .16, .22); a(g.thobe(), dark(c), 0, .145, 0, .405, .07, .345);
  a(g.low(), S, 0, 1.06, .05, .34, .335, .32); a(g.low(), S, 0, 1.0, .37, .05, .045, .05);
  a(g.low(), "#ee8f7d", -.19, .97, .29, .055, .035, .03); a(g.low(), "#ee8f7d", .19, .97, .29, .055, .035, .03); a(g.smile(), "#8a2f2a", 0, .925, .335, .085, .07, .1, -.25, 0, Math.PI);
  const cloth = (col, r = .4) => { a(g.low(), col, 0, 1.12, -.07, r, .385, .37); a(g.thobe(), col, 0, .82, -.13, .4, .42, .24); };
  const agal = () => { a(g.tor(), K, 0, 1.33, -.05, .285, .285, .22, Math.PI / 2 - .12); a(g.tor(), K, 0, 1.385, -.055, .262, .262, .2, Math.PI / 2 - .12); };
  const dots = col => { for (let n = 0; n < 90; n++) { const y = 1 - n / 60, r = Math.sqrt(Math.max(0, 1 - y * y)), t = n * 2.4, z = Math.sin(t) * r; if (z > .5 || y < -.45) continue; a(g.puff(), col, Math.cos(t) * r * .385, 1.12 + y * .37, -.07 + z * .355, .2); } for (let n = 0; n < 9; n++) a(g.puff(), col, (n % 3 - 1) * .2, .72 + Math.floor(n / 3) * .12, -.36 + Math.floor(n / 3) * .035, .2); };
  const stache = (col = K, w = 1) => { a(g.low(), col, -.075 * w, .945, .355, .085 * w, .032, .035, 0, 0, .25); a(g.low(), col, .075 * w, .945, .355, .085 * w, .032, .035, 0, 0, -.25); };
  const brow = (col = K) => { a(g.box(), col, -.13, 1.225, .3, .12, .025, .04, 0, 0, .16); a(g.box(), col, .13, 1.225, .3, .12, .025, .04, 0, 0, -.16); };
  const stitch = (col, col2) => { a(g.box(), col, 0, .56, .272, .2, .3, .03, -.17); for (let n = 0; n < 4; n++) a(g.box(), n % 2 ? col2 : T, 0, .46 + n * .068, .3 - n * .012, .055, .055, .02, -.17, 0, .785); for (let n = 0; n < 8; n++) { const t = n / 8 * 6.283; a(g.box(), n % 2 ? col : T, Math.sin(t) * .365, .24, Math.cos(t) * .31, .06, .06, .02, 0, t, .785); } };
  const hijab = (col, trim) => { a(g.low(), col, 0, 1.1, -.055, .405, .4, .37); a(g.low(), col, 0, .8, .06, .31, .14, .27); a(g.thobe(), col, 0, .84, -.12, .37, .34, .24); if (trim) a(g.tor(), trim, 0, 1.115, .1, .33, .325, .2, .12); };
  if (i === 0) { cloth(W); dots("#d8232f"); agal(); stache(K, 1.25); brow(); a(g.box(), W, 0, .6, .262, .05, .26, .02, -.17); }
  if (i === 1) { cloth(W); agal(); brow(); a(g.low(), K, 0, .87, .24, .2, .09, .13); a(g.smile(), "#8a2f2a", 0, .925, .358, .085, .07, .1, -.25, 0, Math.PI); a(g.box(), W, 0, .6, .262, .05, .26, .02, -.17); }
  if (i === 2) { hijab("#f7a93b", "#fff3d0"); stitch("#b5361f", "#1f8a4c"); }
  if (i === 3) { a(g.thobe(), "#c3202f", 0, 1.47, 0, .27, .3, .27); a(g.post(), K, 0, 1.63, 0, .02, .05, .02); a(g.box(), K, .15, 1.6, 0, .3, .02, .02, 0, .5, -.15); a(g.low(), K, .26, 1.47, -.12, .035, .1, .035); a(g.low(), "#ecebe6", 0, 1.1, -.08, .355, .29, .3); stache("#f4f2ec", 1.35); brow("#f4f2ec"); a(g.box(), "#7a4a24", -.17, .58, .2, .17, .34, .06, -.17, -.3); a(g.box(), "#7a4a24", .17, .58, .2, .17, .34, .06, -.17, .3); }
  if (i === 4) { hijab(W, "#c3202f"); stitch("#c3202f", W); for (let n = -3; n <= 3; n++) a(g.low(), T, n * .085, 1.335 - Math.abs(n) * .016, .235 - Math.abs(n) * .02, .034, .034, .015); }
  if (i === 5) { a(g.low(), W, 0, 1.31, -.02, .37, .15, .34); a(g.tor(), "#e9e0cc", 0, 1.27, 0, .31, .3, .6, Math.PI / 2 - .1, .12); a(g.tor(), W, 0, 1.35, 0, .27, .26, .6, Math.PI / 2 + .12, -.1); a(g.low(), S, 0, 1.44, -.02, .12, .06, .12); stache(K, 1.4); brow(); a(g.box(), W, 0, .6, .262, .07, .26, .02, -.17); }
  if (i === 6) { const h = "#3a2018"; a(g.low(), h, 0, 1.12, -.09, .385, .36, .34); [[-.33, .98, -.02], [.33, .98, -.02], [-.36, 1.14, -.08], [.36, 1.14, -.08], [-.29, .82, -.1], [.29, .82, -.1], [-.2, 1.36, 0], [.2, 1.36, 0], [0, 1.41, -.03], [0, .85, -.28]].forEach(p => a(g.low(), h, ...p, .13)); a(g.tor(), T, 0, 1.18, -.02, .355, .33, .2, .5); a(g.low(), W, .25, 1.35, .16, .07, .07, .04); a(g.low(), T, .25, 1.35, .2, .03); stitch("#7b2d8b", W); }
  if (i === 7) { const h = "#1e1512"; a(g.low(), h, 0, 1.16, -.08, .365, .32, .33); [[-.16, 1.36, .13], [0, 1.39, .15], [.16, 1.36, .13], [-.24, 1.3, .03], [.24, 1.3, .03]].forEach(p => a(g.low(), h, ...p, .1)); brow(); a(g.tor(), W, 0, .77, .02, .25, .22, .6, Math.PI / 2 - .15); a(g.tor(), K, 0, .765, .02, .27, .24, .16, Math.PI / 2 - .15); a(g.box(), W, .1, .56, .27, .13, .34, .04, -.17, 0, .1); for (let n = 0; n < 6; n++) a(g.box(), K, .07 + (n % 2) * .065, .46 + Math.floor(n / 2) * .09, .3 - Math.floor(n / 2) * .012, .032, .032, .02, -.17, 0, .785); }
  if (stone) o.forEach(p => { p[1] = "#" + new T3.Color("#b9a48e").multiplyScalar(.72 + new T3.Color(p[1]).getHSL({}).l * .5).getHexString(); }); return o;
}
function hero(p, team) {
  const n = p.c % 8, c = COL[n], g = new T3.Group(), b = new T3.Group(), M = vmat(); b.add(new T3.Mesh(memo("hg" + n, () => fuse(heroGeo(n))), M));
  const eyes = new T3.Mesh(memo("ey", () => fuse([-1, 1].flatMap(s => [[G3.low(), "#ffffff", s * .13, 0, .325, .075, .092, .045], [G3.low(), "#241a18", s * .125, -.005, .36, .044, .06, .025], [G3.puff(), "#ffffff", s * .125 + .015, .022, .382, .09]]))), M); eyes.position.y = 1.095; b.add(eyes);
  const hg = memo("hd" + n, () => fuse([[G3.low(), c, 0, .07, -.01, .11, .13, .11], [G3.low(), SKIN[n], 0, -.04, .03, .092]]));
  const hands = [-1, 1].map(s => { const h = new T3.Mesh(hg, M); h.position.set(s * .42, .56, .05); b.add(h); return h; }), feet = [-1, 1].map(() => { const f = new T3.Object3D(); g.add(f); return f; }); g.add(b); g.scale.setScalar(1.28);
  const sh = new T3.Object3D(); sh.rotation.x = -Math.PI / 2;
  const me = p.id === myId, tc = team == null ? 0xffffff : team ? 0xff8a2b : 0x2f8df0, ring = mesh(memo("rg", () => new T3.RingGeometry(.58, .74, 26)), memo("rm" + tc, () => new T3.MeshBasicMaterial({color: tc, transparent: true, opacity: .9, depthWrite: false, toneMapped: false})), 0, .03, 0); ring.rotation.x = -Math.PI / 2; ring.visible = me || team != null;
  const tag = new T3.Sprite(new T3.SpriteMaterial({map: txt(p.name, me ? "#ffd166" : "#fff"), depthTest: false, transparent: true, toneMapped: false, fog: false})); tag.scale.set(2.4, .6, 1); tag.renderOrder = 5;
  const bomb = new T3.Mesh(memo("bmb", () => fuse([[G3.low(), "#22262b", 0, 1.9, 0, .34], [G3.post(), "#d9a05b", .1, 2.26, 0, .05, .2, .05], [G3.puff(), "#ff8a2b", .1, 2.4, 0, 1, 1, 1, 0, 0, 0, 2.5]])), M); bomb.visible = false; g.add(bomb);
  root.add(g, sh, ring, tag); return {col: new T3.Color(c), q: new T3.Quaternion(), vx: 0, vz: 0, g, b, eyes, hands, feet, sh, ring, tag, bomb, x: 0, y: 0, z: 0, a: 0, run: 0, pa: 0, me};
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
const SUN = {desert: [7, -.5, "#ffd9a8"], tent: [4, .45, "#ffcf9c"], petra: [16, -.7, "#ffe6c4"], village: [38, .6, "#fff4de"], souq: [5, -.35, "#ffd2a0"]}, skyC = {};
function sky(th) {
  if (skyC[th]) return skyC[th]; const [el, az] = SUN[th], e = el * Math.PI / 180, sd = new T3.Vector3(Math.sin(az) * Math.cos(e), Math.sin(e), -Math.cos(az) * Math.cos(e)), bR = [5.8e-6, 13.5e-6, 33.1e-6], bM = 5e-6, p = dome.geometry.attributes.position, c = new Float32Array(p.count * 3), v = new T3.Vector3(), day = Math.min(1, el / 30), low = Math.pow(1 - sd.y, 4);
  const at = v => { const y = Math.max(.015, v.y), am = 1 / (y + .15 * Math.pow(Math.max(3.9, 93.885 - Math.acos(y) * 57.3), -1.253)), mu = v.dot(sd), pR = .0597 * (1 + mu * mu), pM = .0796 * (1 - .58) / Math.pow(1.5776 - 1.52 * mu, 1.5), as = 1 / (sd.y + .09); const ho = Math.pow(1 - y, 3) * (1 - day), ze = (1 - day) * y; return bR.map((b, n) => { const tint = 1 + ho * [.55, -.12, -.5][n] + ze * [.35, -.1, .45][n], tr = Math.exp(-(b * 8400 + bM * 1250) * am), li = Math.exp(-b * 8400 * as * 1.7); return Math.min(1.1, tint * (b * pR + bM * pM) / (b + bM) * (1 - tr) * 9.5 * (li * low + (1 - low)) * (.75 + day * .25) + .02); }); };
  for (let i = 0; i < p.count; i++) c.set(at(v.fromBufferAttribute(p, i).normalize()), i * 3);
  const hz = new T3.Color(...at(v.set(0, .05, -1).normalize())); return skyC[th] = {c, sd, hz, env: null};
}
function useSky(th) {
  const k = sky(th), t = THEME[th]; dome.geometry.setAttribute("color", new T3.Float32BufferAttribute(k.c, 3)); glow.position.copy(k.sd).multiplyScalar(140); const z = SUN[th][0] > 25 ? 30 : 52; glow.scale.set(z, z, 1); glow.material.color.set(SUN[th][2]); sun.color.set(SUN[th][2]);
  const f = new T3.Color(t[0]).lerp(k.hz, .45); scene.background = f; scene.fog = new T3.Fog(f, 42, 105);
  // انعكاسات جاهزة من السماء بدل تتبع الأشعة
  if (Q > 1 && !k.env) { const s = new T3.Scene(), d = dome.clone(), g = new T3.Mesh(G3.disc(), new T3.MeshBasicMaterial({color: t[1]})), b = new T3.Mesh(G3.ball(), new T3.MeshBasicMaterial({color: 0xffffff})); g.scale.setScalar(120); g.rotation.x = -Math.PI / 2; g.position.y = -4; b.material.color.setRGB(9, 7.5, 5.5); b.scale.setScalar(9); b.position.set(-40, 60, 45); s.add(d, g, b); const pm = new T3.PMREMGenerator(ren), tm = ren.toneMapping; k.env = pm.fromScene(s, .03, .1, 200).texture; ren.toneMapping = tm; pm.dispose(); g.material.dispose(); b.material.dispose(); }
  scene.environment = Q > 1 ? k.env : null; scene.environmentIntensity = 1;
}
// أشعة ضوء شكلية: شرائح شفافة أطرافها تتلاشى
function beams(th, race) {
  const P = [], C = [], c = new T3.Color(SUN[th][2]), one3 = (x, y, z, w, h, dx, k) => { const V = (u, v, b) => { P.push(x + u * w * (1 + v * .9) - v * dx, y - v * h, z + v * 4.5); C.push(c.r * b, c.g * b, c.b * b); }, q = (a, b) => { const i = Math.abs(a) ? 0 : k, j = Math.abs(b) ? 0 : k; [[0, 0, .3, 1], [.3, 1, 1, 0]].forEach(([u, f, v, g]) => { V(a, u, i * f); V(a, v, i * g); V(b, u, j * f); V(b, u, j * f); V(a, v, i * g); V(b, v, j * g); }); }; q(-1, 0); q(0, 1); };
  const s = SUN[th][1] < 0 ? -1 : 1; if (race) for (let i = 0, z = -6; z > -race - 8; z -= 11, i++) one3(s * (7 + i % 2 * 2), 10, z, 1.1, 14, s * 9, .07); else [[-9, 1], [-5.4, 1.6], [-1.5, .9], [2.4, 1.7], [6.4, 1.1], [10, 1.5]].forEach(([x, w], i) => one3(x + s * 4, 11, -15 + i % 2 * 2.5, w, 17, s * 7, .11));
  const g = new T3.BufferGeometry(); g.setAttribute("position", new T3.Float32BufferAttribute(P, 3)); g.setAttribute("color", new T3.Float32BufferAttribute(C, 3)); const m = new T3.Mesh(g, memo("bm", () => new T3.MeshBasicMaterial({vertexColors: true, blending: T3.AdditiveBlending, transparent: true, depthWrite: false, side: T3.DoubleSide, fog: false}))); m.frustumCulled = false; m.renderOrder = 3; return m;
}
// الجمهور: أربع رسمات فقط لكل المتفرجين
function fans(race) {
  const L = [[COL[0], "#fdf8ee", 1], [COL[1], "#f7a93b", 0], [COL[3], "#fdf8ee", 1], ["#fdf8ee", "#c3202f", 1]], S = [];
  if (race) for (let z = -1.5, i = 0; z > -race - 3; z -= 1.25, i++) [-1, 1].forEach(q => S.push([q * (6.25 + (i % 2) * .75), -.95 + i % 2 * .35, z, -q * Math.PI / 2])); else for (let r = 0; r < 3; r++) for (let i = 0; i < 15; i++) S.push([(i - 7) * 1.12 + r % 2 * .5, -2.45 + r * .75, -10.1 - r * 1.05, 0]);
  const A = L.map(([c, h, ag], i) => { const g = memo("fan" + i, () => fuse([[G3.post(), c, 0, .38, 0, .3, .76, .26], [G3.mini(), SKIN[i], 0, .98, .05, .27], [G3.mini(), h, 0, 1.05, -.05, .31, .3, .29], ...(ag ? [[G3.post(), "#241a18", 0, 1.24, -.05, .22, .05, .2]] : []), [G3.mini(), "#241a18", -.1, 1.0, .29, .04], [G3.mini(), "#241a18", .1, 1.0, .29, .04], [G3.mini(), SKIN[i], -.36, .72, .12, .09], [G3.mini(), SKIN[i], .36, .72, .12, .09]])), l = S.filter((_, k) => (k * 7 + (k >> 2)) % 4 === i), o = inst(g, vmat(), l.length); o.l = l; o.visible = Q > 0; root.add(o); return o; }); return A;
}
function wave(now, dt) { cheer = Math.max(0, cheer - dt); const m = dm(), a = cheer > 0 ? .55 : .07, w = cheer > 0 ? 85 : 260; m.scale.set(1.15, 1.15, 1.15); crowd.forEach((o, k) => { o.l.forEach((p, i) => { m.position.set(p[0], p[1] + Math.abs(Math.sin(now / w + i * 1.9 + k)) * a, p[2]); m.rotation.set(0, p[3], Math.sin(now / 300 + i * 2 + k) * .07); m.updateMatrix(); o.setMatrixAt(i, m.matrix); }); o.instanceMatrix.needsUpdate = true; }); m.rotation.set(0, 0, 0); }
// حركة عكسية: نعرف مكان اليد أو القدم، ونحسب الكوع والركبة منها. كل الأطراف برسمة واحدة
const IK = {};
function setLimbs() {
  const n = chars.length, F = memo("ft", () => fuse([[G3.low(), "#5b3a26", 0, 0, 0, .13, .09, .19], [G3.box(), "#3a2419", 0, -.06, 0, .22, .04, .34]])), B = memo("bone", () => fuse([[G3.low(), "#ffffff", 0, .5, 0, 1, .12, 1], [G3.post(), "#ffffff", 0, 0, 0, 1, 1, 1], [G3.low(), "#ffffff", 0, -.5, 0, 1, .12, 1]]));
  limbs = {b: inst(B, vmat(), n * 8), f: inst(F, vmat(), n * 2), s: inst(G3.disc(), memo("shm", () => { const g = G3.disc().attributes.uv; return new T3.MeshBasicMaterial({map: soft("30,16,20"), transparent: true, opacity: .62, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2}); }), n)};
  const w = new T3.Color("#efe6d4"); chars.forEach((c, i) => { for (let k = 0; k < 8; k++) limbs.b.setColorAt(i * 8 + k, k < 4 ? c.col : w); }); root.add(limbs.b, limbs.f, limbs.s);
  if (!IK.a) { ["a", "t", "e", "d", "p", "s", "u"].forEach(k => { IK[k] = new T3.Vector3(); }); IK.q = new T3.Quaternion(); IK.m = new T3.Matrix4(); IK.up = new T3.Vector3(0, 1, 0); IK.z = new T3.Matrix4().makeScale(0, 0, 0); }
}
function bone(i, a, b, r) { const K = IK; K.s.subVectors(b, a); const l = K.s.length() || .001; K.q.setFromUnitVectors(K.up, K.s.multiplyScalar(1 / l)); K.u.addVectors(a, b).multiplyScalar(.5); K.s.set(r, l, r); limbs.b.setMatrixAt(i, K.m.compose(K.u, K.q, K.s)); }
function reach(i, r, px, py, pz, q) { const K = IK; K.d.subVectors(K.t, K.a); const d = Math.max(.02, K.d.length()), l = cl(d * .56, .2, .52), c = Math.min(d / 2, l), h = Math.sqrt(Math.max(0, l * l - c * c)); K.d.multiplyScalar(1 / d); K.p.set(px, py, pz).applyQuaternion(q); K.p.addScaledVector(K.d, -K.p.dot(K.d)).normalize(); K.e.copy(K.a).addScaledVector(K.d, d / 2).addScaledVector(K.p, h); bone(i, K.a, K.e, r); bone(i + 1, K.e, K.t, r * .86); }
function pose(c, i, vis) {
  const K = IK, L = limbs; c.sh.updateMatrix(); L.s.setMatrixAt(i, vis && c.sh.visible ? c.sh.matrix : K.z); if (!vis) { for (let k = 0; k < 8; k++) L.b.setMatrixAt(i * 8 + k, K.z); L.f.setMatrixAt(i * 2, K.z); L.f.setMatrixAt(i * 2 + 1, K.z); return; }
  c.g.updateMatrixWorld(true); for (let h = 0; h < 2; h++) { const s = h ? 1 : -1; K.a.set(s * .25, .8, 0).applyMatrix4(c.b.matrixWorld); K.t.setFromMatrixPosition(c.hands[h].matrixWorld); reach(i * 8 + h * 2, .115, s, -.35, -.7, c.g.quaternion); K.a.set(s * .14, .3, 0).applyMatrix4(c.b.matrixWorld); K.t.setFromMatrixPosition(c.feet[h].matrixWorld); reach(i * 8 + 4 + h * 2, .1, 0, .2, 1, c.g.quaternion); L.f.setMatrixAt(i * 2 + h, c.feet[h].matrixWorld); }
}
// ضبابية الحركة: خطوط سرعة خلف كل شيء سريع
function streak(x, y, z, dx, dy, dz, w, col, n = 1) { if (!Q) return; const l = Math.hypot(dx, dy, dz); if (l < .02) return; for (const s of streaks) { if (n <= 0) return; if (s.l > 0) continue; n--; s.l = .2; s.w = w; s.n = l * 1.9; s.q.setFromUnitVectors(IK.up, IK.s.set(dx / l, dy / l, dz / l)); s.p.set(x + rnd(-w, w) * 3.2, y + rnd(-w, w) * 4, z + rnd(-w, w) * 3.2); s.c = col; s.nw = 1; } }
function effects(dt) {
  const m = dm(), c = IK.c || (IK.c = new T3.Color()); let on = false; m.rotation.set(0, 0, 0);
  puffs.forEach((q, i) => { if (q.l <= 0 && !q.on) return; on = true; q.l -= dt; q.on = q.l > 0; q.v[1] -= 14 * dt; q.p.x += q.v[0] * dt; q.p.y += q.v[1] * dt; q.p.z += q.v[2] * dt; m.position.copy(q.p); m.scale.setScalar(q.on ? Math.max(.01, q.l * 2) : 0); m.updateMatrix(); puffM.setMatrixAt(i, m.matrix); puffM.setColorAt(i, c.setHex(q.c)); }); if (on) { puffM.instanceMatrix.needsUpdate = true; if (puffM.instanceColor) puffM.instanceColor.needsUpdate = true; } puffM.visible = on;
  on = false; streaks.forEach((s, i) => { if (s.l <= 0 && !s.on) return; on = true; s.l -= dt; s.on = s.l > 0; const k = s.on ? s.l / .2 : 0; streakM.setMatrixAt(i, IK.m.compose(s.p, s.q, IK.s.set(s.w * k, s.on ? s.n : 0, s.w * k))); if (s.nw) { s.nw = 0; streakM.setColorAt(i, c.set(s.c)); if (streakM.instanceColor) streakM.instanceColor.needsUpdate = true; } }); if (on) streakM.instanceMatrix.needsUpdate = true; streakM.visible = on;
}
let built = "";
function world(s) {
  if (!T3) { gfx().then(ok => ok && S === s && world(s)); return; } const id = s.phase === "end" ? "pod" + s.r + s.players.map(p => p.star) : s.k + s.r + s.players.map(p => p.id + p.c); if (id === built) return; built = id; F = null; tq = null; tiles = plat = null; tcol = ""; objs = []; hudK = "";
  if (root) { scene.remove(root); const kept = new Set(Object.values(gc)); root.traverse(o => { if (o.isInstancedMesh) o.dispose(); else if (o.geometry && !o.isSprite && !kept.has(o.geometry)) o.geometry.dispose(); if (o.material && o.isSprite) { o.material.map.dispose(); o.material.dispose(); } }); } root = new T3.Group(); scene.add(root);
  const pod = s.phase === "end", m = pod ? {f: "c", c: "#f7e9c8", rim: "#c9d1d6", th: "tent"} : MG[s.k], f = m.f; useSky(m.th); sea.material.color.set(THEME[m.th][1]); sea.position.y = -6.1;
  const o = [], a = (...p) => o.push(p), D = dark(m.c), rz = Math.PI / 4;
  if (f === "c") { const q = []; q.push([G3.cyl(), m.rim, 0, -.35, 0, 1, .7, 1], [G3.cyl(), dark(m.rim), 0, -1.1, 0, .8, .9, .8], [G3.cyl(), m.c, 0, -.33, 0, .9, .7, .9], [G3.cyl(), D, 0, -.325, 0, .5, .7, .5], [G3.cyl(), m.c, 0, -.32, 0, .45, .7, .45]); for (let i = 0; i < 16; i++) { const t = i / 16 * 6.283; q.push([G3.box(), i % 2 ? "#c3202f" : D, Math.cos(t) * .7, .015, Math.sin(t) * .7, .1, .02, .1, 0, -t + rz]); } plat = new T3.Mesh(fuse(q), vmat()); plat.scale.set(R0 + .25, 1, R0 + .25); root.add(plat); }
  if (f === "w") { a(G3.box(), m.c, 0, -.5, 0, HX * 2, 1, HZ * 2); a(G3.box(), D, 0, -.493, 0, HX * 2 - 1, 1, HZ * 2 - 1); a(G3.box(), m.c, 0, -.486, 0, HX * 2 - 1.5, 1, HZ * 2 - 1.5); for (let i = 0; i < 5; i++) for (let j = 0; j < 7; j++) a(G3.box(), (i + j) % 2 ? D : "#fff4dc", (i - 2) * 1.75, -.48, (j - 3) * 1.8, (i + j) % 2 ? .8 : .34, 1, (i + j) % 2 ? .8 : .34, 0, rz); }
  if (f === "t") { tiles = new T3.InstancedMesh(G3.box(), tmat(), NX * NZ); tiles.frustumCulled = false; root.add(tiles); tiles.u = Array(NX * NZ).fill(0); }
  if (m.wall && f !== "r") { const w = "#fff4dc", T = "#c3202f"; [-1, 1].forEach(q => { a(G3.box(), w, q * (HX + .2), 0, 0, .4, 1.1, HZ * 2 + .8); a(G3.box(), w, 0, 0, q * (HZ + .2), HX * 2, 1.1, .4); for (let i = 0; i < 9; i++) a(G3.box(), i % 2 ? T : "#1f8a4c", q * (HX + .2), .56, (i - 4) * 1.7, .24, .05, .24, 0, rz); for (let i = 0; i < 7; i++) a(G3.box(), i % 2 ? T : "#1f8a4c", (i - 3) * 1.55, .56, q * (HZ + .2), .24, .05, .24, 0, rz); }); }
  if (f === "r") {
    const L = s.k === "race" ? LEN : 34, cut = s.k === "race" ? GAPS : []; let z = 3; [...cut, [-L - 6, 0]].forEach(g => { const d = z - g[0]; a(G3.box(), m.c, 0, -.5, g[0] + d / 2, 9, 1, d); for (let q = g[0] + .9; q < z - .5; q += 1.8) for (let i = 0; i < 5; i++) a(G3.box(), i % 2 ? D : "#fff4dc", (i - 2) * 1.9, -.49, q, i % 2 ? .75 : .3, 1, i % 2 ? .75 : .3, 0, rz); z = g[1]; });
    for (let i = 0; i < 18; i++) a(G3.box(), i % 2 ? "#17302f" : "#ffffff", (i % 9 - 4), .01, -L - (i > 8 ? 1.5 : .5), 1, .04, 1); a(G3.post(), "#8a5a34", -4.4, 2, -L, .18, 4, .18); a(G3.post(), "#8a5a34", 4.4, 2, -L, .18, 4, .18); for (let i = 0; i < 9; i++) a(G3.box(), i % 2 ? "#fff4dc" : "#c3202f", i - 4, 3.8, -L, 1, .8, .2);
    if (s.k === "race") BARS.forEach(b => { for (let i = 0; i < 6; i++) a(G3.box(), i % 2 ? "#fff4dc" : "#1f8a8a", (i - 2.5) * 1.5, .25, b, 1.5, .5, .4); }); else [-4.6, 4.6].forEach(x => a(G3.box(), "#fff4dc", x, .3, -17, .3, 1.4, 42));
  }
  if (pod) [[0, 2], [-2.3, 1.35], [2.3, .8]].forEach(([x, h], i) => a(G3.box(), ["#ffc531", "#cfd8dc", "#d08a4e"][i], x, h / 2, -1, 2, h, 1.8));
  const RL = f === "r" ? s.k === "race" ? LEN : 34 : 0; if (RL) [-1, 1].forEach(q => { a(G3.box(), "#8a5a34", q * 6.25, -1.25, -RL / 2 - 1.5, .8, .6, RL + 5); a(G3.box(), "#a8703c", q * 7, -1.05, -RL / 2 - 1.5, .7, .9, RL + 5); }); else for (let i = 0; i < 3; i++) a(G3.box(), i % 2 ? "#8a5a34" : "#a8703c", 0, -2.85 + i * .75, -10.1 - i * 1.05, 18, .8, 1.05);
  if (o.length) { const g = new T3.Mesh(fuse(o), vmat()); g.frustumCulled = false; root.add(g); } root.add(scenery(m.th, RL)); rays = beams(m.th, RL); rays.visible = Q > 0; root.add(rays); crowd = fans(RL); introAt = s.phase === "intro" && !calm ? performance.now() : 0;
  chars = s.players.map((p, i) => hero(p, m.team ? s.tm[i] : null)); setLimbs(); camZ = 0; size(); if (isHost && W) take(frameData());
}
function make(o) {
  const t = o[0], g = new T3.Group(), F = (k, f) => g.add(new T3.Mesh(memo("ob" + k, () => fuse(f())), vmat())), G = G3;
  if (t === "L") F("L", () => { const q = [[G.post(), "#d7dde0", 0, 0, 0, .06, o[4] * 2 + .5, .06, 0, 0, Math.PI / 2], [G.cyl(), "#8a5a34", 0, .05, 0, .5, 1.1, .5], [G.low(), "#ffd166", 0, .7, 0, .3]], K = ["#a5532a", "#d8232f", "#8c3f1d", "#f3e6cf", "#a5532a", "#3f9e4f"]; for (let i = 0; i < 10; i++) [-1, 1].forEach(s => q.push([i % 6 === 1 ? G.low() : G.post(), K[i % 6], s * (.95 + i * .46), 0, 0, i % 6 === 1 ? .22 : .2, i % 6 === 1 ? .22 : .38, .2, 0, 0, Math.PI / 2])); return q; });
  if (t === "M") F("M", () => { const q = [[G.box(), "#a8703c", 0, -.1, 0, 2, .9, 1.25], [G.box(), "#7a4a24", 0, .1, 0, 2.06, .14, 1.3]]; [[-.75, -.55], [.75, -.55]].forEach(p => q.push([G.cyl(), "#3a2419", p[0], p[1], .66, .3, .12, .3, Math.PI / 2], [G.cyl(), "#3a2419", p[0], p[1], -.66, .3, .12, .3, Math.PI / 2])); [[-.6, 0], [0, .1], [.6, 0], [-.3, .42], [.3, .42]].forEach(p => q.push([G.low(), "#2f8f46", p[0], .5 + p[1], 0, .38], [G.tor(), "#1c5f2d", p[0], .5 + p[1], 0, .375, .375, .15])); return q; });
  if (t === "B") F("B", () => { const q = [[G.ball(), "#ffffff", 0, 0, 0, o[4]]]; for (let i = 0; i < 9; i++) { const y = 1 - i / 4, r = Math.sqrt(Math.max(0, 1 - y * y)), a = i * 2.4; q.push([G.low(), "#17302f", Math.cos(a) * r * .47, y * .47, Math.sin(a) * r * .47, .2]); } return q; });
  if (t === "G") { const c = o[4] ? "#ff8a2b" : "#2f8df0"; F("G" + o[4], () => { const q = [[G.post(), c, -1.45, .9, 0, .13, 1.8, .13], [G.post(), c, 1.45, .9, 0, .13, 1.8, .13], [G.box(), c, 0, 1.8, 0, 3.1, .22, .22]]; for (let i = 0; i < 7; i++) q.push([G.box(), "#ffffff", (i - 3) * .4, .9, 0, .03, 1.7, .03]); for (let i = 0; i < 4; i++) q.push([G.box(), "#ffffff", 0, .3 + i * .4, 0, 2.8, .03, .03]); return q; }); }
  if (t === "C") F("C" + (o[4] > 1), () => [[G.cyl(), "#ffc531", 0, 0, 0, .38 * o[4], .12, .38 * o[4], Math.PI / 2], [G.cyl(), "#fff0b0", 0, 0, 0, .27 * o[4], .14, .27 * o[4], Math.PI / 2], [G.box(), "#d99a12", 0, 0, 0, .2 * o[4], .2 * o[4], .16, 0, 0, .785]]);
  if (t === "K") F("K", () => [[G.cyl(), "#2f3440", .7, .85, 0, .42, 1.9, .42, 0, 0, Math.PI / 2], [G.cyl(), "#d8a531", 1.55, .85, 0, .52, .25, .52, 0, 0, Math.PI / 2], [G.cyl(), "#d8a531", .35, .85, 0, .46, .16, .46, 0, 0, Math.PI / 2], [G.low(), "#2f3440", -.3, .85, 0, .45], [G.box(), "#8a5a34", 0, .4, 0, 1.6, .4, .7], ...[-.55, .55].flatMap(z => [[G.cyl(), "#7a4a24", 0, .55, z, .55, .14, .55, Math.PI / 2], [G.cyl(), "#d8a531", 0, .55, z, .16, .2, .16, Math.PI / 2]])]);
  if (t === "S") F("S", () => [[G.low(), "#22262b", 0, 0, 0, .45]]);
  if (t === "R") { const d = mesh(G.disc(), new T3.MeshBasicMaterial({color: 0x8c1420, transparent: true, opacity: .45, depthWrite: false}), 0, .04, 0, o[4]); d.rotation.x = -Math.PI / 2; g.add(d); F("R", () => { const q = [[G.ball(), "#2f8f46", 0, 0, 0, 1, .92, .92]]; for (let i = 0; i < 4; i++) q.push([G.tor(), "#175427", 0, 0, 0, .965, .9, .5, i * .785]); return q; }); g.children[1].position.y = 12; }
  if (t === "D") { F("D", () => [[G.cyl(), "#a58a70", 0, -.6, 0, .8, .3, .8], ...heroGeo(0, 1)]); g.children[0].scale.setScalar(3); g.children[0].position.y = 2.2; }
  if (t === "Z") F("Z", () => { const q = [[G.cyl(), "#8c1420", 0, 0, 0, o[4], .05, o[4]], [G.cyl(), "#ffd166", 0, .006, 0, o[4] * .9, .05, o[4] * .9], [G.cyl(), "#c3202f", 0, .012, 0, o[4] * .84, .05, o[4] * .84], [G.cyl(), "#1f4f7a", 0, .018, 0, o[4] * .45, .05, o[4] * .45], [G.box(), "#ffd166", 0, .02, 0, .8, .06, .8], [G.box(), "#ffd166", 0, .02, 0, .8, .06, .8, 0, .785]]; for (let i = 0; i < 12; i++) { const a = i * .5236; q.push([G.box(), i % 2 ? "#ffd166" : "#fff4dc", Math.cos(a) * o[4] * .65, .02, Math.sin(a) * o[4] * .65, .22, .06, .22, 0, -a + .785]); } return q; });
  root.add(g); g.t = t; g.s = o[4]; g.k = g.children[g.children.length - 1]; g.position.set(o[1], o[2], o[3]); return g;
}
const EV = {
  j: () => Snd.play("pop"), p: e => burst(e, 0xffffff, 5, 2), h: e => { burst(e, 0xffd166, 8, 3); Snd.play("boing"); }, o: e => { burst(e, 0xff5a4d, 14, 5); Snd.play("boing"); shake = .25; }, c: e => { burst(e, 0xffc531, 7, 3); Snd.play("pop"); }, t: e => burst(e, 0x4fc3e8, 3, 1.5),
  b: e => { burst(e, 0xff8a2b, 16, 6); shake = .4; Snd.play("tick", 5); }, g: e => { burst(e, 0xffffff, 26, 7); shake = .4; big(tr("هدف!"), "", 1100); Snd.play("claps", 0, 14); }, k: () => { shake = Math.max(shake, .12); Snd.play("tick", 4); }, r: () => Snd.play("tick", 1), n: () => Snd.play("pop")
};
function burst(e, c, n, v) { for (const q of puffs) { if (n <= 0) break; if (q.l > 0) continue; n--; q.l = rnd(.4, .8); q.c = c; q.p.set(e[1], e[2] + .4, e[3]); q.v = [rnd(-v, v), rnd(1, v + 1), rnd(-v, v)]; } }
function take(f) { if (!S || !T3 || !root || f.p.length !== chars.length) return; const first = !F; F = f; if (first) chars.forEach((c, i) => { const p = f.p[i]; c.x = p[0]; c.y = p[1]; c.z = p[2]; c.a = p[3]; }); f.ev.forEach(e => EV[e[0]] && EV[e[0]](e)); const me = S.players.findIndex(p => p.id === myId), d = me >= 0 && f.p[me][4]; if (f.ev.some(e => "ogcb".includes(e[0]))) cheer = Math.max(cheer, 1.3); if (S.phase === "play" && d & 1 && !take.d) { big(tr("طلعت!"), tr("شجّع الباقين"), 1500); buzz(150); } if (S.phase === "play" && d & 2 && !take.d) big("🏁", tr("وصلت!"), 1500); take.d = d & 3; hud(f); }
const dm = () => dm.o || (dm.o = new T3.Object3D());
function paint(q, dt, now) {
  if (q === tcol && !/s/.test(q) && !tiles.mv && tiles.rdy) return; tiles.mv = false; tiles.rdy = 1; const m = dm(), c = dm.c || (dm.c = new T3.Color()); let ch = q !== tcol; tcol = q; for (let i = 0; i < NX * NZ; i++) { const s = q[i] || "."; const u = tiles.u[i] = s === "x" ? Math.min(12, tiles.u[i] + dt * 14 + tiles.u[i] * dt * 3) : s === "s" ? Math.sin(now / 22 + i) * .05 + .06 : 0; if (s === "x" && u < 12) tiles.mv = true; m.position.set(tx(i), -.4 - u, tz(i)); const z = s === "x" ? Math.max(.001, 1 - u / 12) : 1; m.scale.set((TS - .07) * z, .8 * z, (TS - .07) * z); m.updateMatrix(); tiles.setMatrixAt(i, m.matrix); if (ch) { const k = (i % NX + Math.floor(i / NX)) % 2; c.set(s === "s" ? "#ff8a5c" : s >= "0" && s <= "7" ? COL[(S.players[+s] || {c: 0}).c] : k ? MG[S.k].c : dark(MG[S.k].c)); if (S.k === "paint" && s === ".") c.set(k ? "#efe9db" : "#dcd4c2"); tiles.setColorAt(i, c); } } tiles.instanceMatrix.needsUpdate = true; if (ch && tiles.instanceColor) tiles.instanceColor.needsUpdate = true;
}
function size() { if (!ren) return; const w = innerWidth, h = innerHeight; ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
addEventListener("resize", size);
let lt = 0, acc = 0, net = 0, slow = 0, cnt = 0, pr = 0;
// إذا بطّأ الهاتف نخفف الدقة تلقائياً حتى تبقى الحركة سلسة
function pace(ms) { if (ms > 200) return; if (++cnt <= 0) return; slow += ms; if (cnt < 50) return; const a = slow / cnt; slow = cnt = 0; if (a <= 21) return; if (Q > 0 && pr <= 1.2) { lowQ(Q - 1); keep("gq", [Q, Date.now()]); useSky(MG[S.k].th); cnt = -40; } else if (pr > .8) { pr = Math.max(.8, pr * .82); ren.setPixelRatio(pr); size(); } }
function loop(now) {
  raf = requestAnimationFrame(loop); const dt = Math.min(.05, (now - lt) / 1000 || .016); if (S && S.phase === "play" && T3) pace(now - lt); lt = now; sendInput(now);
  if (isHost && W) {
    if (S.phase === "play") { acc += dt; while (acc > 1 / 60 && G.phase === "play") { acc -= 1 / 60; step(1 / 60); } }
    if (now - net > 48) { net = now; const f = frameData(); conns.forEach((id, c) => { const q = c.dataChannel; if (c.open && !(q && q.bufferedAmount > 30000)) c.send({f}); }); take(f); }
  }
  if (!T3 || !root || !F) return; const e = 1 - Math.exp(-dt * (isHost ? 22 : 15)), pod = S.phase === "end";
  chars.forEach((c, i) => {
    const p = F.p[i], fl = p[4] || 0, dead = fl & 1; let tx = p[0], ty = p[1], tz = p[2]; if (hyp(tx - c.x, tz - c.z) > 5) { c.x = tx; c.y = ty; c.z = tz; } const ox = c.x, oz = c.z; c.x += (tx - c.x) * e; c.y += (ty - c.y) * Math.min(1, e * 1.4); c.z += (tz - c.z) * e; c.q.setFromAxisAngle(IK.up, p[3]);
    const v = Math.min(1.2, hyp(c.x - ox, c.z - oz) / dt / 5), gr = fl & 32; c.run += dt * (6 + v * 13); const w = Math.sin(c.run) * v, vis = !dead; c.g.visible = c.sh.visible = c.tag.visible = vis; c.ring.visible = vis && (c.me || !!(S.k && MG[S.k].team && !pod)); if (!vis) return pose(c, i, false);
    c.g.position.set(c.x, c.y, c.z); if (c.nq) c.g.quaternion.slerp(c.q, e); else { c.nq = 1; c.g.quaternion.copy(c.q); } const sx = c.x - ox, sz = c.z - oz; if (S.phase === "play" && hyp(sx, sz) / dt > 7) streak(c.x - sx, c.y + .8, c.z - sz, sx, 0, sz, .05, "#ffffff", 2); c.b.position.y = Math.abs(w) * .1 + (v < .1 ? Math.sin(now / 300 + i) * .02 : 0); c.b.rotation.x = v * .16; c.b.rotation.z = fl & 4 ? Math.sin(now / 45) * .35 : w * .1; if (pod) { c.b.position.y = Math.abs(Math.sin(now / 190 + i)) * .35; }
    c.feet[0].position.set(-.15, .09 + Math.max(0, w) * .2, .04 + w * .26); c.feet[1].position.set(.15, .09 + Math.max(0, -w) * .2, .04 - w * .26); const pu = fl & 16 ? 1 : 0; c.pa += (pu - c.pa) * Math.min(1, dt * 18); [0, 1].forEach(h => { const s = h ? 1 : -1; c.hands[h].position.set(s * (pod ? .5 : .4 - c.pa * .22), (!gr && !pod ? .95 : .55) + (pod ? .95 : 0), .05 + c.pa * .62 + s * w * .2); }); const bl = (now / 1000 + i * 1.7) % 3.4 < .12 ? .1 : 1; c.eyes.scale.y = bl;
    const g = S.k && !pod && MG[S.k].f === "c" && hyp(c.x, c.z) > F.R + .25 || c.y < -.3 ? 0 : 1; c.sh.visible = !!g && !pod; c.ring.visible = c.ring.visible && !!g; c.sh.position.set(c.x, .03, c.z); const k = Math.max(.25, .5 - c.y * .12); c.sh.scale.set(k * 1.7, k * 1.7, 1); c.ring.position.set(c.x, .04, c.z); c.tag.position.set(c.x, c.y + (fl & 8 ? 3.4 : 2.4), c.z); c.bomb.visible = !!(fl & 8); if (fl & 8) { const z = 1 + Math.sin(now / 70) * .09; c.bomb.scale.set(z, z, z); }
    pose(c, i, true);
  });
  if (limbs) ["b", "f", "s"].forEach(k => { limbs[k].instanceMatrix.needsUpdate = true; }); if (crowd && Q) wave(now, dt); if (rays && Q) memo("bm").opacity = .8 + Math.sin(now / 1900) * .2;
  while (objs.length > F.o.length) root.remove(objs.pop());
  F.o.forEach((o, i) => { let g = objs[i]; if (!g || g.t !== o[0] || g.s !== o[4] || hyp(g.position.x - o[1], g.position.z - o[3]) > 2.2) { if (g) root.remove(g); g = objs[i] = make(o); g.r = o[5]; } const E = isHost ? e : e * 1.1, gx = g.position.x, gz = g.position.z, gr0 = g.r; g.position.x += (o[1] - g.position.x) * E; g.position.y += (o[2] - g.position.y) * E; g.position.z += (o[3] - g.position.z) * E; g.r += (o[5] - g.r) * Math.min(1, E * 1.2); if (o[0] === "L" || o[0] === "K") g.rotation.y = -g.r; if (o[0] === "D") g.rotation.y = g.r + Math.PI; const vx = g.position.x - gx, vz = g.position.z - gz, vl = hyp(vx, vz); if ((o[0] === "B" || o[0] === "S") && vl > .001) g.quaternion.premultiply(IK.q.setFromAxisAngle(IK.p.set(vz / vl, 0, -vx / vl), vl / (o[0] === "B" ? .62 : .45))); if ((o[0] === "B" || o[0] === "S") && vl / dt > 5) streak(g.position.x - vx, g.position.y, g.position.z - vz, vx, 0, vz, .07, o[0] === "S" ? "#ffb066" : "#ffffff", 2);
    if (o[0] === "L" && Math.abs(g.r - gr0) / dt > 1.2) [-1, 1].forEach(q => { const w = g.r - gr0, R = 5.2 * q, X = Math.cos(g.r) * R, Z = Math.sin(g.r) * R; streak(X, .45, Z, -Math.sin(g.r) * R * w, 0, Math.cos(g.r) * R * w, .05, "#ffd9a0"); }); if (o[0] === "C") g.rotation.y = now / 400 + i; if (o[0] === "R") { g.children[1].position.y = 13 * (1 - g.r) + .4; g.children[1].rotation.x = now / 200; g.children[0].material.opacity = .2 + g.r * .5; } });
  if (plat && !pod) plat.scale.x = plat.scale.z = F.R + .25; if (tiles) paint(F.q, dt, now);
  effects(dt);
  const race = !pod && MG[S.k].race, th = Math.tan(21 * Math.PI / 180), asp = cam.aspect; let D = Math.max((pod ? 4.6 : race ? 5.2 : 6.1) / (th * asp) + (pod ? 0 : 1.5), race ? 15 : pod ? 13 : 21); const me = S.players.findIndex(p => p.id === myId); let z = 0; if (race) { const l = F.p.filter(p => !(p[4] & 3)).sort((a, b) => a[2] - b[2]); const t = me >= 0 && !(F.p[me][4] & 3) ? chars[me].z : l[0] ? l[0][2] : -MG_LEN(); z = Math.max(t, -MG_LEN()) - 3; } camZ += (z - camZ) * Math.min(1, dt * 5);
  const tilt = race ? .72 : pod ? .2 : .98, port = asp < 1 ? 1 : 0; shake = Math.max(0, shake - dt); const sx = shake ? rnd(-shake, shake) * .5 : 0; cam.position.set(sx, Math.sin(tilt) * D, camZ + Math.cos(tilt) * D + port * (pod ? 1.4 : 2)); cam.lookAt(sx, pod ? .6 - port : 0, camZ + port * (pod ? 0 : 2));
  // لقطة افتتاحية: الكاميرا تنزل من السماء والمنظر إلى الساحة بدوران ناعم
  if (S.phase === "intro" && introAt) { const t = cl((now - introAt - 900) / 2900, 0, 1), k = t * t * (3 - 2 * t); if (t < 1) { const q = IK.cq || (IK.cq = new T3.Quaternion()), p = IK.cp || (IK.cp = new T3.Vector3()); q.copy(cam.quaternion); p.copy(cam.position); cam.position.set(race ? 0 : -5, race ? 5 : 3.2, race ? 14 : 15); cam.lookAt(0, race ? 5.5 : 4.6, -16); cam.quaternion.slerp(q, k); cam.position.lerp(p, k); } }
  dome.position.copy(cam.position); if (ren.getContext().isContextLost()) return; ren.render(scene, cam);
}
const MG_LEN = () => S.k === "race" ? LEN : 34;
let lock = null;
function arena(on) { if ($("arena").hidden === !on) return; $("arena").hidden = !on; $("mute").hidden = on; document.body.style.overflow = on ? "hidden" : ""; if (on) { size(); lt = performance.now(); if (!raf) raf = requestAnimationFrame(loop); try { navigator.wakeLock.request("screen").then(l => lock = l).catch(() => {}); } catch (e) {} } else { if (raf) cancelAnimationFrame(raf); raf = 0; built = ""; if (lock) { lock.release().catch(() => {}); lock = null; } } }
setInterval(() => { if (isHost && G.end && Date.now() >= G.end) { G.end = 0; if (G.phase === "intro") { acc = 0; phase("play"); } else if (G.phase === "res") round(); } }, 100);
Kick.after = id => { const q = P.find(q => q.id === id); if (q) { if (G.phase === "play" && MG[W.k] && MG[W.k].live) out(q); else q.bot = 1; } push(); Voice.sync(); };
Exit.set(() => !!S && S.phase !== "end", () => solo ? "" : isHost ? "أنت صاحب الغرفة، وإذا خرجت تنتهي للجميع" : "ستخرج من الغرفة، ويمكنك العودة بنفس الرابط");
home();
