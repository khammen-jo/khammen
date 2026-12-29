// ====== هيصة الخفيفة: رسم ثنائي الأبعاد للأجهزة التي لا تدعم 3D. نفس الألعاب ونفس الغرف ======
const D2 = (() => {
  const TY = .74, UP = .8, cv = document.createElement("canvas"), c = cv.getContext("2d"), pic = {}, em = {}; cv.style.cssText = "position:absolute;top:0;left:0;width:100%;height:100%";
  let w = 0, h = 0, u = 10, ox = 0, oy = 0, cam = 0, obs = [], bits = [], tc = null, tk = "", up = null;
  const X = x => ox + x * u, Y = (z, y = 0) => oy + (z - cam) * u * TY - y * u * UP;
  const load = () => Promise.all(HERO.map((_, i) => new Promise(r => { const m = new Image(); m.onload = () => { const q = document.createElement("canvas"); q.width = q.height = 96; const x = q.getContext("2d"), s = m.naturalWidth; x.beginPath(); x.arc(48, 48, 43, 0, 7); x.save(); x.clip(); x.fillStyle = "#fff4dc"; x.fillRect(0, 0, 96, 96); x.drawImage(m, 0, 0, s, Math.min(s, m.naturalHeight), 4, 4, 88, 88); x.restore(); x.lineWidth = 8; x.strokeStyle = COL[i]; x.stroke(); pic[i] = q; r(); }; m.onerror = r; m.src = `party/h${i}.webp?v=17`; }))).then(() => { if (!cv.parentNode) $("cv3").after(cv); $("cv3").style.display = "none"; return true; });
  const emo = t => em[t] || (em[t] = (() => { const q = document.createElement("canvas"); q.width = q.height = 80; const x = q.getContext("2d"); x.font = "60px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(t, 40, 44); return q; })());
  const E = (t, x, z, s, y = 0, a = 0) => { const k = s * u * 1.33; c.save(); c.translate(X(x), Y(z, y) - k * .3); if (a) c.rotate(a); c.drawImage(emo(t), -k / 2, -k / 2, k, k); c.restore(); };
  const disc = (x, z, r, f, y = 0) => { c.save(); c.translate(X(x), Y(z, y)); c.scale(1, TY); c.beginPath(); c.arc(0, 0, r * u, 0, 7); c.restore(); c.fillStyle = f; c.fill(); };
  const ball = (x, z, y, r, f) => { c.beginPath(); c.arc(X(x), Y(z, y), r * u, 0, 7); c.fillStyle = f; c.fill(); };
  const box = (x, z, bw, bd, f, y = 0, bh = 0, side) => { const l = X(x - bw / 2), t = Y(z - bd / 2, y + bh), W2 = bw * u, D = bd * u * TY; if (bh) { c.fillStyle = side || dk(f); c.fillRect(l, t + D, W2, bh * u * UP); } c.fillStyle = f; c.fillRect(l, t, W2, D); };
  const dkc = {}, dk = f => dkc[f] || (dkc[f] = "#" + [1, 3, 5].map(i => Math.round(parseInt(f.substr(i, 2), 16) * .72).toString(16).padStart(2, "0")).join(""));
  function size(round, race, pod) {
    const W2 = innerWidth, H2 = innerHeight, r = Math.min(1.5, devicePixelRatio || 1); if (w !== W2 || h !== H2) { w = W2; h = H2; cv.width = w * r; cv.height = h * r; tk = ""; } c.setTransform(r, 0, 0, r, 0, 0);
    const top = 122, bot = w > h ? 20 : 214; if (pod) { u = Math.min(w / 10, h / 14); ox = w / 2; oy = h * .36; return; } if (race) { u = Math.min(w / 13.5, h / 17); ox = w / 2; oy = h * .62; return; }
    const bx = round ? R0 * 2 + 1 : HX * 2 + 1.2, bz = (round ? R0 * 2 + 1 : HZ * 2 + 1.2) * TY; u = Math.min(w / bx, (h - top - bot) / bz); ox = w / 2; oy = top + (h - top - bot) / 2;
  }
  function floor(m, k) {
    const f = m.f; if (f === "c") { disc(0, 0, F.R + .25, dk(m.rim), -.8); disc(0, 0, F.R + .25, m.rim); disc(0, 0, F.R * .92, m.c); disc(0, 0, F.R * .5, dk(m.c)); disc(0, 0, F.R * .45, m.c); return; }
    if (f === "r") { const L = m.L; box(0, -L / 2 - 1, RW * 2, L + 10, m.c); for (let z = Math.ceil((cam + 14) / 4) * 4; z > cam - 24; z -= 4) if (z < 3 && z > -L) box(0, z, .5, 1.6, dk(m.c)); (m.gaps || []).forEach(g => box(0, (g[0] + g[1]) / 2, RW * 2, g[0] - g[1], "#2f7f8f")); (m.bars || []).forEach(b => box(0, b, RW * 2, .4, "#fff4dc", 0, .5, "#1f8a8a")); for (let i = 0; i < 22; i++) box(i % 11 - 5, -L - (i > 10 ? 1.5 : .5), 1, 1, i % 2 ? "#17302f" : "#ffffff"); return; }
    if (m.wall) box(0, 0, HX * 2 + .8, HZ * 2 + .8, "#fff4dc", 0, 0); if (f === "w") { box(0, 0, HX * 2, HZ * 2, m.c, m.edge ? 0 : 0, 0); if (m.edge) box(0, HZ + .3, HX * 2, .6, dk(m.c)); for (let i = 0; i < 3; i++) for (let j = 0; j < 5; j++) disc((i - 1) * 4.6, (j - 2) * 4.6, .4, dk(m.c)); return; }
    // البلاط: نرسمه على لوح جانبي ولا نعيده إلا إذا تغيّر
    box(0, 0, NX * TS + .2, NZ * TS + .2, "#2b2433");
    const key = F.q + w + "x" + h; if (key !== tk) { tk = key; tc = tc || document.createElement("canvas"); tc.width = NX * 14; tc.height = NZ * 14; const x = tc.getContext("2d"); for (let i = 0; i < NX * NZ; i++) { const s = F.q[i], q = (i % NX + Math.floor(i / NX)) % 2; if (s === "x") continue; x.fillStyle = s === "s" ? "#ffb02e" : s === "v" ? "#ff2a00" : s >= "a" && s <= "d" ? CLR[s.charCodeAt(0) - 97] : s >= "0" && s <= "7" ? COL[(S.players[+s] || {c: 0}).c] : q ? m.c : k === "paint" ? "#dcd4c2" : dk(m.c); x.fillRect(i % NX * 14, Math.floor(i / NX) * 14, 13, 13); } }
    c.imageSmoothingEnabled = false; c.drawImage(tc, X(-NX * TS / 2), Y(-NZ * TS / 2), NX * TS * u, NZ * TS * u * TY); c.imageSmoothingEnabled = true;
  }
  // ما يُرسم على الأرض تحت الجميع
  const LOW = {Q: o => { const f = ["#2f8df0", "#ff8a2b", "#ffd166"][o[4]]; disc(o[1], o[3], 1.9, f); disc(o[1], o[3], 1.55, "#fff4dc"); disc(o[1], o[3], 1.2, f); if (o[4] === 2) { box(o[1], o[3], 1.4, 1, "#3a2e2a", 0, .7); disc(o[1], o[3], .6, "#fff4dc", .8); } },
    Z: o => { disc(o[1], o[3], o[4], "#8c1420"); disc(o[1], o[3], o[4] * .88, "#ffd166"); disc(o[1], o[3], o[4] * .8, "#c3202f"); disc(o[1], o[3], o[4] * .4, "#1f4f7a"); },
    V: o => { if (o[2] < -1) return; c.save(); c.translate(X(o[1]), Y(o[3])); c.scale(1, TY); c.rotate(-o[5]); c.fillStyle = "rgba(228,57,47,.42)"; c.fillRect(-.95 * u, 1 * u, 1.9 * u, 13 * u); c.restore(); },
    R: o => disc(o[1], o[3], o[4], `rgba(140,20,32,${(.2 + o[5] * .5).toFixed(2)})`), O: o => { disc(o[1], o[3], 1.8, "#35b863"); disc(o[1], o[3], 1.35, "#c3202f", .6); disc(o[1], o[3], 1.3, "#ffffff", .75); }};
  const OB = {
    L: o => { const C = Math.cos(o[5]) * o[4], s = Math.sin(o[5]) * o[4]; c.lineCap = "round"; [["rgba(30,16,20,.3)", 0], ["#a5532a", .45]].forEach(([f, y]) => { c.strokeStyle = f; c.lineWidth = .55 * u; c.beginPath(); c.moveTo(X(-C), Y(-s, y)); c.lineTo(X(C), Y(s, y)); c.stroke(); }); c.strokeStyle = "#ffd166"; c.lineWidth = .12 * u; c.beginPath(); c.moveTo(X(-C), Y(-s, .45)); c.lineTo(X(C), Y(s, .45)); c.stroke(); ball(0, 0, .5, .5, "#8a5a34"); },
    M: o => { box(o[1], o[3], 2, 1.2, "#a8703c", 0, .5); E("🍉", o[1] - .45, o[3], 1, .6); E("🍉", o[1] + .45, o[3], 1, .6); }, B: o => { disc(o[1], o[3], .5, "rgba(0,0,0,.25)"); E("⚽", o[1], o[3], 1.15, Math.max(0, o[2] - .6), o[5] % 6.28); },
    G: o => { const f = o[4] ? "#ff8a2b" : "#2f8df0"; box(o[1], o[3], 4.2, .5, "#ffffff", 0, .3); [-2.1, 2.1].forEach(q => box(o[1] + q, o[3], .35, .4, f, 0, 1.8)); box(o[1], o[3], 4.4, .25, f, 1.6, .25); },
    C: o => { ball(o[1], o[3], .4, .42 * o[4], "#d99a12"); ball(o[1], o[3], .46, .34 * o[4], "#ffc531"); }, K: o => { disc(0, 0, 1.1, "#8a5a34"); c.strokeStyle = "#2f3440"; c.lineWidth = .8 * u; c.lineCap = "butt"; c.beginPath(); c.moveTo(X(0), Y(0, .7)); c.lineTo(X(Math.cos(o[5]) * 1.7), Y(Math.sin(o[5]) * 1.7, .7)); c.stroke(); ball(0, 0, .7, .55, "#2f3440"); },
    S: o => { disc(o[1], o[3], .4, "rgba(0,0,0,.25)"); ball(o[1], o[3], .5, .45, "#22262b"); }, R: o => E("🍉", o[1], o[3], 1.9, 13 * (1 - o[5])), D: o => { disc(o[1], o[3], 2.4, "#a58a70"); E("🗿", o[1], o[3], 4, .3); if (F.x === "r") { ball(o[1] - .5, o[3], 2, .2, "#ff2a00"); ball(o[1] + .5, o[3], 2, .2, "#ff2a00"); } },
    H: o => { box(o[1], o[3] - .45, 1.15, .2, "#a8703c", .5, 1.1); box(o[1], o[3], 1.15, 1, "#e4392f", 0, .5, "#7a4a24"); }, F: o => { c.strokeStyle = "#fff4dc"; c.lineWidth = .14 * u; c.beginPath(); c.moveTo(X(o[1]), Y(o[3], o[2])); c.lineTo(X(o[1]), Y(o[3], o[2] + 2.4)); c.stroke(); c.fillStyle = "#e4392f"; c.fillRect(X(o[1]), Y(o[3], o[2] + 2.4), 1.2 * u, .7 * u); },
    I: o => { ball(o[1], o[3], o[2] - 1, .42, "#3f9e2f"); ball(o[1], o[3], o[2] - 1, .28, "#8dff5a"); }, E: o => E("🐫", o[1], o[3], 2.3, o[2]), T: o => E("🍅", o[1], o[3], .85, o[2] - .4, o[5] % 6.28),
    U: o => { const n = Math.floor(o[4] / 10), f = COL[(S.players[o[4] % 10] || {c: 0}).c % 8]; for (let i = 0; i < n; i++) ball(o[1] + (i - (n - 1) / 2) * .66, o[3], o[2] - .9, .34, f); }, J: o => { ball(o[1], o[3], o[2] - 1.1, .6, "#c9d1d6"); ball(o[1], o[3], o[2] - 1, .42, "#fff4dc"); ball(o[1], o[3], o[2] - .85, .16, "#a5532a"); },
    Y: o => { if (o[2] < 0) return; if (o[4] >= 900) return box(0, o[3], HX * 2, .5, "#fff4dc", 0, .7, "#1f8a8a"); const [g, s] = WG(o[4]), p = (a, b) => b - a > .1 && box((a + b) / 2, o[3], b - a, .5, "#fff4dc", 0, 1.7, "#d98263"); p(-HX, g - s / 2); p(g + s / 2, HX); [-1, 1].forEach(k => box(g + k * s / 2, o[3], .2, .5, "#35b863", 0, 1.7)); },
    N: o => { disc(o[1], o[3], .5, o[4] > 99 ? "#ffc531" : "rgba(0,0,0,.2)"); E("🐔", o[1], o[3], 1.15, Math.abs(Math.sin(up / 90 + o[4])) * .15); }, X: o => { disc(o[1], o[3], 1.4, "rgba(0,0,0,.3)"); E("🐂", o[1], o[3], 3); }
  };
  function hero(i, p, now, pod) {
    const q = chars[i], s = S.players[i], fl = p[4], me = s.id === myId; if (fl & 1) return; const ride = !pod && MG[S.k].ride ? 1.3 : 0, k = (pod ? 1.9 : 1.75) * u, mv = Math.min(1, q.v), b = fl & 32 ? Math.abs(Math.sin(now / 90 + i)) * .18 * mv : 0, y = Math.max(q.y, -3) + b + ride;
    if (q.y > -.3 && !pod) { disc(q.x, q.z, .72, "rgba(30,16,20,.28)"); if (me) { c.save(); c.translate(X(q.x), Y(q.z)); c.scale(1, TY); c.beginPath(); c.arc(0, 0, .98 * u, 0, 7); c.restore(); c.lineWidth = .16 * u; c.strokeStyle = "#ffd166"; c.stroke(); } }
    if (!pod && fl & 32) ball(q.x + Math.sin(p[3]) * .95, q.z + Math.cos(p[3]) * .95, .1, .13, MG[S.k].team ? S.tm[i] ? "#ff8a2b" : "#2f8df0" : "#ffffff");
    c.save(); c.translate(X(q.x), Y(q.z, y + .75)); c.rotate(fl & 4 ? Math.sin(now / 60) * .35 : Math.sin(now / 90 + i) * .1 * mv); if (pic[s.c % 8]) c.drawImage(pic[s.c % 8], -k / 2, -k / 2, k, k); c.restore();
    if (!pod && MG[S.k].team) { c.beginPath(); c.arc(X(q.x), Y(q.z, y + .75), k * .49, 0, 7); c.lineWidth = .16 * u; c.strokeStyle = S.tm[i] ? "#ff8a2b" : "#2f8df0"; c.stroke(); }
    if (fl & 8) E("💣", q.x, q.z, 1.3, y + 1.7 + Math.sin(now / 70) * .08); if (fl & 4) E("💫", q.x, q.z, .8, y + 1.5);
    const ty = Y(q.z, y + (pod ? 2.2 : 1.95)); c.font = "700 12px sans-serif"; c.textAlign = "center"; c.lineWidth = 3; c.strokeStyle = "rgba(0,0,0,.65)"; c.strokeText(s.name, X(q.x), ty); c.fillStyle = me ? "#ffd166" : "#ffffff"; c.fillText(s.name, X(q.x), ty);
  }
  function draw(now, dt) {
    const pod = S.phase === "end", m = pod ? {f: "c", th: "tent"} : MG[S.k], race = !!m.race, e = 1 - Math.exp(-dt * 18); up = now; if (F.p.length !== chars.length) return;
    chars.forEach((q, i) => { const p = F.p[i], x = q.x, z = q.z; if (hyp(p[0] - x, p[2] - z) > 6) { q.x = p[0]; q.y = p[1]; q.z = p[2]; } q.x += (p[0] - q.x) * e; q.y += (p[1] - q.y) * e; q.z += (p[2] - q.z) * e; q.v = (q.v || 0) + (hyp(q.x - x, q.z - z) / (dt || .02) / SP - (q.v || 0)) * .2; });
    size(m.f === "c", race, pod); let z = 0; if (race) { const a = S.players.findIndex(p => p.id === myId), l = F.p.filter(p => !(p[4] & 3)).sort((a, b) => a[2] - b[2]); z = Math.max(-m.L, a >= 0 && !(F.p[a][4] & 3) ? chars[a].z : l[0] ? l[0][2] : -m.L); } cam += (z - cam) * Math.min(1, dt * 6); if (!race) cam = 0;
    shake = Math.max(0, shake - dt); if (shake) ox += rnd(-shake, shake) * 10; c.fillStyle = THEME[m.th][1]; c.fillRect(0, 0, w, h);
    if (pod) [[-2.5, 1.35, "#cfd8dc"], [2.5, .8, "#d08a4e"], [0, 2, "#ffc531"]].forEach(([x, H, f]) => box(x, -1, 2.3, 1.4, f, 0, H)); else floor(m, S.k);
    obs.length = F.o.length; F.o.forEach((o, i) => { const g = obs[i]; if (!g || g[0] !== o[0] || g[4] !== o[4] || hyp(g[1] - o[1], g[3] - o[3]) > 2.2) { obs[i] = o.slice(); return; } for (let k = 1; k < 4; k++) g[k] += (o[k] - g[k]) * e; g[5] = "ENXV".includes(o[0]) ? o[5] : g[5] + (o[5] - g[5]) * e; });
    obs.forEach(o => LOW[o[0]] && LOW[o[0]](o)); const L = []; obs.forEach(o => OB[o[0]] && L.push([o[0] === "L" ? -99 : "UIJF".includes(o[0]) ? o[3] + .1 : o[0] === "E" ? o[3] - .05 : o[3], () => OB[o[0]](o)])); F.p.forEach((p, i) => L.push([chars[i].z, () => hero(i, p, now, pod)])); L.sort((a, b) => a[0] - b[0]).forEach(x => x[1]());
    bits = bits.filter(b => { b.l -= dt; b.y += b.v[1] * dt; b.v[1] -= 14 * dt; b.x += b.v[0] * dt; b.z += b.v[2] * dt; if (b.l > 0) ball(b.x, b.z, b.y, .16, b.c); return b.l > 0; });
  }
  return {load, draw, burst: (e, k, n, v) => { const f = "#" + ("000000" + k.toString(16)).slice(-6); for (let i = 0; i < Math.min(n, 9) && bits.length < 40; i++) bits.push({x: e[1], y: e[2] + .4, z: e[3], l: rnd(.3, .6), c: f, v: [rnd(-v, v), rnd(1, v + 1), rnd(-v, v)]}); }, reset: () => { obs = []; bits = []; tk = ""; cam = 0; }};
})();
