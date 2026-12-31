// ====== «البقاء»: بطولة خروج. كل جولة لعبة، والأضعف يطلع، وآخر واحد واقف يربح ======
MG.cookie = {n: "قرص السكر", i: "🍪", th: "tent", h: "مرّر إصبعك على خط الشكل لتقصّه. على مهلك! إذا طلعت عن الخط أو أسرعت بينكسر القرص.", T: 45, ck: 1, nj: 1, f: "c", c: "#e9c46a", rim: "#b9782f",
  init() { W.x = one([0, 1, 2, 3]); P.forEach(p => { p.sk = rnd(17, 40); p.oops = p.bot && Math.random() < .3 ? rnd(8, 30) : 0; }); },
  step(dt) { alive().forEach(p => { p.k = 0; p.vx = p.vz = 0; if (p.bot) { p.s = Math.min(100, Math.floor(W.t / p.sk * 100)); if (p.oops && W.t > p.oops) crumble(p); else if (p.s >= 100) carved(p); } }); if (!alive().length) W.done = 1; },
  bot(p) { p.ix = p.iz = 0; }};
KEYS.push("cookie");
function crumble(p) { if (p.dead || p.fin) return; p.dead = true; p.at = W.t; ev("o", p.x, 1, p.z); }
function carved(p) { if (p.dead || p.fin) return; p.s = 100; p.fin = true; p.at = W.t; ev("g", p.x, 1.5, p.z); }
function carve(id, v, d) { const p = P.find(p => p.id === id); if (!p || !W || W.k !== "cookie" || G.phase !== "play" || p.dead || p.fin) return; if (d) return crumble(p); v = cl(Number(v) || 0, 0, 100); if (v >= 100 && W.t > 3) carved(p); else p.s = Math.max(p.s, Math.min(99, Math.round(v))); }
const Surv = (() => {
  const on = () => G.mode === "surv", inn = () => players.filter(p => !p.ko && (p.on || p.bot));
  // عدد الجولات حسب عدد اللاعبين، والنهائي دائماً على الصينية
  const plan = n => ({2: ["glass", "sumo"], 3: ["statue", "sumo"], 4: ["statue", "cookie", "sumo"], 5: ["statue", "cookie", "glass", "sumo"]})[n] || ["statue", "cookie", "tug", "glass", "sumo"];
  function start() { players.forEach(p => { p.ko = 0; p.rk = 0; }); G.q = plan(players.length); }
  // قبل كل جولة: من خرج يتفرّج فقط
  function seat(P) { P.forEach(p => { if (p.q.ko) { p.dead = true; p.at = -1; } }); const l = P.filter(p => !p.dead); l.forEach((p, i) => { p.tm = i % 2; if (MG[W.k].race) p.x = (i - (l.length - 1) / 2) * 1.3; }); }
  // بعد الجولة: كم واحد يطلع حتى يبقى واحد في النهاية
  function judge(l) {
    const a = l.filter(p => !p.q.ko), left = G.q.length - G.r, n = a.length; let out = left ? Math.max(n > 2 || left < 1 ? 1 : 0, Math.min(n - 2, Math.round((n - 1) / (left + 1)))) : n - 1; if (left && n <= 2) out = 0;
    a.forEach((p, i) => { const lost = i >= n - out; p.w = lost ? 0 : 1; if (lost) { p.q.ko = G.r; p.q.rk = i + 1; } else p.q.rk = 1; }); l.forEach(p => { if (p.q.ko && p.w == null) p.w = 0; });
  }
  // انتهت مبكراً: بقي واحد، أو طلع كل اللاعبين الحقيقيين
  const over = () => { const l = inn(); if (l.length > 1 && l.some(p => !p.bot)) return false; mix(l).forEach((p, i) => { p.rk = i + 1; if (i) p.ko = G.r; }); return true; };
  const rank = () => { players.sort((a, b) => (a.ko ? 1 : 0) - (b.ko ? 1 : 0) || (b.ko || 0) - (a.ko || 0) || (a.rk || 9) - (b.rk || 9)); players.forEach((p, i) => { p.star = players.length - i; }); };
  return {on, start, seat, judge, over, rank, plan, inn};
})();
// ====== لوح قرص السكر على شاشة اللاعب ======
const Cookie = (() => {
  let box = null, cv, x, pts = [], hit = null, crack = 0, last = null, done = 0, N = 120, sent = 0, id = "", cracks = [], K = 1;
  const SH = [t => { const s = Math.floor(t * 3) % 3, u = t * 3 - Math.floor(t * 3), P = [[0, -.62], [.58, .42], [-.58, .42]], a = P[s], b = P[(s + 1) % 3]; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; }, t => [Math.sin(t * 6.2832) * .56, -Math.cos(t * 6.2832) * .56],
    t => { const n = 10, s = Math.floor(t * n) % n, u = t * n - Math.floor(t * n), p = i => { const r = i % 2 ? .29 : .66, a = i / n * 6.2832; return [Math.sin(a) * r, -Math.cos(a) * r]; }, a = p(s), b = p((s + 1) % n); return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; },
    t => { if (t < .6) { const a = -2.3 + t / .6 * 4.6; return [-Math.cos(a) * .6 + .08, Math.sin(a) * .6]; } const u = (t - .6) / .4, a = 2.3 - u * 4.6, X = -Math.cos(a) * .6 + .08; return [X * .42 + .48 * .58 - .02, Math.sin(a) * .6]; }];
  function open(key, sh) {
    if (id === key) return; close(); id = key; box = document.createElement("div"); box.id = "ck"; box.innerHTML = `<canvas width="640" height="640"></canvas><div><i></i></div>`; $("arena").append(box); cv = box.firstChild; x = cv.getContext("2d"); N = 120; pts = Array.from({length: N}, (_, i) => { const p = SH[sh](i / N); return [320 + p[0] * 290, 325 + p[1] * 290]; }); hit = new Uint8Array(N); crack = done = sent = 0; cracks = []; last = null;
    const at = e => { const b = cv.getBoundingClientRect(); return [(e.clientX - b.left) / b.width * 640, (e.clientY - b.top) / b.height * 640]; };
    cv.addEventListener("pointerdown", e => { e.preventDefault(); e.stopPropagation(); if (last || done) return; const p = at(e); last = {id: e.pointerId, p, t: performance.now()}; go(p, 0); try { cv.setPointerCapture(e.pointerId); } catch (x) {} });
    cv.addEventListener("pointermove", e => { if (!last || e.pointerId !== last.id || done) return; e.stopPropagation(); const n = performance.now(); (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]).forEach(q => { const p = at(q), d = hyp(p[0] - last.p[0], p[1] - last.p[1]), k = Math.max(1, Math.ceil(d / 7)), a = last.p; for (let i = 1; i <= k && !done; i++) go([a[0] + (p[0] - a[0]) * i / k, a[1] + (p[1] - a[1]) * i / k], d / k); last.p = p; }); const v = (last.d = (last.d || 0) * .7 + hyp(last.p[0] - (last.q || last.p)[0], last.p[1] - (last.q || last.p)[1]) * .3) / Math.max(8, n - last.t); last.q = last.p; last.t = n; if (v > 1.15 && !done) hurt((v - 1.15) * 5); draw(); });
    const up = e => { if (last && e.pointerId === last.id) last = null; }; cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up); draw();
  }
  function go(p, d) { let m = 1e9, k = 0; pts.forEach((q, i) => { const r = hyp(q[0] - p[0], q[1] - p[1]); if (r < m) { m = r; k = i; } }); if (m < 27) { let n = 0; for (let i = -1; i <= 1; i++) { const j = (k + i + N) % N; if (!hit[j] && hyp(pts[j][0] - p[0], pts[j][1] - p[1]) < 27) { hit[j] = 1; n++; } } if (n) { if (Math.random() < .35) Snd.play("step", "sand", .7); tell(); } } else if (m > 38) hurt(d * .16, p); }
  function hurt(v, p) { const o = Math.floor(crack / 20); crack += v; if (Math.floor(crack / 20) > o) { cracks.push([p || last && last.p || [320, 320], Math.random() * 6.28]); Snd.play("hit", .35, "tile"); Hit.shake(.3 + crack / 200); } if (crack >= 100 && !done) { done = -1; Snd.play("lose"); Hit.shake(1); send(0, 1); draw(); } }
  function tell() { const v = pct(); if (v >= 98) { done = 1; Snd.play("champion"); Hit.shake(.6); send(100); draw(); } else if (v - sent >= 5) { sent = v; send(v); } }
  const pct = () => { let n = 0; for (let i = 0; i < N; i++) n += hit[i]; return n / N * 100; }, send = (v, d) => { if (isHost) carve(myId, v, d); else if (conn && conn.open) conn.send({t: "ck", v, d}); };
  function draw() {
    x.clearRect(0, 0, 640, 640); const g = x.createRadialGradient(250, 220, 40, 320, 320, 310); g.addColorStop(0, "#f6d08a"); g.addColorStop(.7, "#dfa24b"); g.addColorStop(1, "#b9752a"); x.fillStyle = "rgba(0,0,0,.35)"; x.beginPath(); x.arc(320, 330, 306, 0, 7); x.fill(); x.fillStyle = g; x.beginPath(); x.arc(320, 320, 304, 0, 7); x.fill(); x.fillStyle = "rgba(255,246,214,.28)"; for (let i = 0; i < 46; i++) { const a = i * 2.4, r = 24 + i * 5.7; x.beginPath(); x.arc(320 + Math.cos(a) * r, 320 + Math.sin(a) * r, 3 + i % 4 * 2, 0, 7); x.fill(); }
    x.lineJoin = x.lineCap = "round"; const path = f => { x.beginPath(); for (let i = 0; i <= N; i++) { const p = pts[i % N], on = f(i % N) && f((i + N - 1) % N); if (i && on) x.lineTo(p[0], p[1]); else x.moveTo(p[0], p[1]); } x.stroke(); };
    x.strokeStyle = "rgba(120,66,16,.35)"; x.lineWidth = 34; path(() => 1); x.strokeStyle = "#8f541b"; x.lineWidth = 9; path(() => 1); x.strokeStyle = "#fff6dc"; x.lineWidth = 13; path(i => hit[i]);
    x.strokeStyle = "#5e3410"; x.lineWidth = 5; cracks.forEach(([p, a]) => { [0, 2.1, 4.2].forEach(b => { x.beginPath(); x.moveTo(p[0], p[1]); let X = p[0], Y = p[1]; for (let i = 1; i < 5; i++) { X += Math.cos(a + b + Math.sin(i * 9) * .6) * 26; Y += Math.sin(a + b + Math.sin(i * 7) * .6) * 26; x.lineTo(X, Y); } x.stroke(); }); });
    if (done) { x.font = "170px system-ui"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(done > 0 ? "✅" : "💔", 320, 330); } box.lastChild.firstChild.style.width = Math.min(100, crack) + "%";
  }
  function close() { if (box) box.remove(); box = null; id = ""; last = null; }
  return {open, close, sync() { if (!S || S.k !== "cookie" || S.phase !== "play" || !F) return close(); const i = S.players.findIndex(p => p.id === myId); if (i < 0 || S.players[i].ko || F.p[i] && F.p[i][4] & 3 && !box) return close(); if (F.p[i][4] & 3) { if (box) box.classList.add("bye"); return; } open(S.r + "ck", F.x); }, st: () => ({pts, crack, done, pct: pct()})};
})();
if (!isHost && !S && !peer) home();   // حتى تظهر اللعبة الجديدة في قائمة الاختيار
