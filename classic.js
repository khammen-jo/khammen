// ====== ثلاث ألعاب خفيفة للشلة: لودو، آخر ورقة، كلمة السر ======
// الأحكام كلها عند صاحب الغرفة، وكل هاتف يستلم ما يحق له رؤيته فقط
const PP = {
  by: id => players.find(p => p.id === id), on: id => { const p = PP.by(id); return !!(p && p.on && !p.kicked); }, name: id => (PP.by(id) || {name: "؟"}).name,
  bots(n) { if (!solo) { players = players.filter(p => !p.bot); return; } (LN < 0 ? ["مشمش", "فستق", "كوكي"] : ["Mishmish", "Fustuq", "Cookie"]).slice(0, n).forEach((x, i) => { if (!players.some(p => p.id === "bot" + i)) players.push({id: "bot" + i, name: x, bot: 1, on: true, score: 0, pts: 0}); }); },
  // من يغيب عن دوره مرتين نلعب عنه بسرعة حتى لا ينتظره أحد
  wait: id => { const p = PP.by(id); return p && p.afk > 1 ? 1500 : (G.secs || 20) * 1000; },
  stop(t) { G.phase = "end"; G.nx = 0; R = null; push(); if (t) msg(t); },
  // شلة كبيرة: أسماؤهم في صندوق قصير، ونُظهر صاحب الدور فيه
  seek: e => { const b = e && e.parentNode; if (b && b.scrollHeight > b.clientHeight) b.scrollTop = e.offsetTop - b.clientHeight / 2 + e.offsetHeight / 2; },
  medal: i => ["🥇", "🥈", "🥉"][i] || i + 1
};

// ====== لودو ======
const Ludo = (() => {
  const CO = ["#dd3434", "#1c9a50", "#eda912", "#2170d3"], SH = ["★", "●", "▲", "■"], SAFE = [0, 8, 13, 21, 26, 34, 39, 47], END = 56, STEP = 130;
  const abs = (c, p) => (c * 13 + p) % 52;
  function begin() {
    PP.bots(3); const ids = mix(players.map(p => p.id)), n = Math.min(4, ids.length), use = n === 2 ? [0, 2] : [0, 1, 2, 3].slice(0, n);
    const C = [null, null, null, null]; use.forEach(c => { C[c] = {m: [], k: 0, tk: Array.from({length: G.total}, (_, i) => i ? -1 : 0)}; }); ids.forEach((id, i) => C[use[i % n]].m.push(id));
    players.forEach(p => { p.a = null; p.pts = 0; p.score = 0; p.afk = 0; }); G.res = null; R = {ids, id: "", C, t: use[rnd(n)], die: 0, rolls: 0, six: 0, opts: [], last: null, seq: 0, who: ""}; R.t = (R.t + 3) % 4; turn();
  }
  const live = c => R.C[c] ? R.C[c].m.filter(PP.on) : [];
  function seat() { players.forEach(p => { if (!p.on || R.C.some(x => x && x.m.includes(p.id))) return; const l = R.C.filter(Boolean).sort((a, b) => a.m.filter(PP.on).length - b.m.filter(PP.on).length)[0]; l.m.push(p.id); R.ids.push(p.id); p.afk = 0; }); }
  function turn() {
    if (R.C.filter((x, c) => live(c).length).length < 2) return PP.stop("خرج بعض اللاعبين، فانتهت اللعبة");
    let c = R.t; do c = (c + 1) % 4; while (!live(c).length); R.t = c; R.six = 0; const l = live(c); R.who = l[R.C[c].k++ % l.length]; ask();
  }
  function ask() { if (!PP.on(R.who)) return turn(); G.phase = "roll"; G.round++; R.opts = []; R.bt = Date.now() + 800; G.nx = Date.now() + PP.wait(R.who); push(); }
  const can = (c, d) => R.C[c].tk.map((p, i) => i).filter(i => { const p = R.C[c].tk[i]; return p < 0 ? d === 6 : p < END && p + d <= END; });
  function roll() {
    const T = R.C[R.t].tk, home = T.every(p => p < 0 || p === END), d = home && Math.random() < .28 ? 6 : 1 + rnd(6); R.die = d; R.rolls++; R.six = d === 6 ? R.six + 1 : 0; G.round++;
    R.opts = R.six > 2 ? [] : can(R.t, d); const one1 = new Set(R.opts.map(i => T[i])).size < 2; R.bt = Date.now() + 1300;
    if (!R.opts.length) { G.phase = "pass"; G.nx = Date.now() + 1500; } else if (one1) { G.phase = "auto"; G.nx = Date.now() + 800; } else { G.phase = "move"; G.nx = Date.now() + PP.wait(R.who) + 600; } push();
  }
  const foes = (c, to) => { const r = []; if (to < 0 || to > 50 || SAFE.includes(abs(c, to))) return r; R.C.forEach((x, e) => { if (x && e !== c) x.tk.forEach((p, i) => { if (p >= 0 && p <= 50 && abs(e, p) === abs(c, to)) r.push([e, i, p]); }); }); return r; };
  const risk = (c, p) => p < 0 || p > 50 || SAFE.includes(abs(c, p)) ? 0 : R.C.reduce((n, x, e) => n + (x && e !== c ? x.tk.filter(q => { const g = (abs(c, p) - abs(e, q) + 52) % 52; return q >= 0 && q <= 50 && g > 0 && g < 7 && q + g <= 50; }).length : 0), 0);
  function best() { const T = R.C[R.t].tk; return R.opts.slice().map(i => { const p = T[i], to = p < 0 ? 0 : p + R.die; return [foes(R.t, to).reduce((s, f) => s + 60 + f[2], 0) + (to === END ? 70 : 0) + (p < 0 ? 55 : 0) + (to > 50 && p <= 50 ? 35 : 0) + risk(R.t, p) * 25 - risk(R.t, to) * 25 + to / 10, i]; }).sort((a, b) => b[0] - a[0])[0][1]; }
  function move(i) {
    const c = R.t, T = R.C[c].tk, from = T[i], to = from < 0 ? 0 : from + R.die, cap = foes(c, to); T[i] = to; cap.forEach(f => { R.C[f[0]].tk[f[1]] = -1; });
    R.again = R.die === 6 || cap.length || to === END; R.last = {c, i, from, to, cap, s: ++R.seq}; R.opts = []; G.phase = "go"; G.round++; G.nx = Date.now() + (from < 0 ? 1 : to - from) * STEP + (cap.length ? 750 : 350); push();
  }
  function after() {
    if (!R.C[R.t].tk.every(p => p === END)) return R.again ? ask() : turn();
    const sum = x => x.tk.reduce((s, p) => s + p + 1, 0), l = R.C.map((x, c) => [c, x]).filter(e => e[1]).sort((a, b) => sum(b[1]) - sum(a[1])); l.forEach(([, x], i) => x.m.forEach(id => { const p = PP.by(id); if (p) p.score = [100, 70, 45, 25][i]; }));
    G.res = l.map(([c, x]) => [c, x.m.map(PP.name), x.tk.filter(p => p === END).length]); PP.stop();
  }
  function act(id, t, v, r) {
    if (!R || !R.C || r !== G.round || id !== R.who) return; const p = PP.by(id); if (p) p.afk = 0;
    if (t === "r" && G.phase === "roll") roll(); if (t === "m" && G.phase === "move" && R.opts.includes(v)) move(v);
  }
  function tick() {
    if (!R || !R.C || G.phase === "lobby" || G.phase === "end") return; const now = Date.now(), p = PP.by(R.who), f = G.phase;
    if (f === "roll" || f === "move") { if (!PP.on(R.who)) { if (f === "roll") { R.t = (R.t + 3) % 4; return turn(); } return move(best()); } if (p.bot && now >= R.bt) return f === "roll" ? roll() : move(best()); if (now >= G.nx) { p.afk = (p.afk || 0) + 1; return f === "roll" ? roll() : move(best()); } return; }
    if (now < G.nx) return; if (f === "pass") turn(); else if (f === "auto") move(R.opts[0]); else if (f === "go") after();
  }
  function view(s, id) {
    if (G.phase === "end") { s.res = G.res; return; } if (!R || !R.C || G.phase === "lobby") return; seat();
    s.ch = {C: R.C.map(x => x && {tk: x.tk, m: x.m.filter(PP.on).map(PP.name)}), t: R.t, who: R.who, nm: PP.name(R.who), die: R.die, rolls: R.rolls, opts: G.phase === "move" && id === R.who ? R.opts : [], last: R.last, mc: R.C.findIndex(x => x && x.m.includes(id)), six: R.six};
  }
  // ====== الشاشة ======
  const PATH = (() => { const q = [[1, 6], [2, 6], [3, 6], [4, 6], [5, 6], [6, 5], [6, 4], [6, 3], [6, 2], [6, 1], [6, 0], [7, 0], [8, 0]], r = []; for (let k = 0; k < 4; k++) q.forEach(a => { let [x, y] = a; for (let i = 0; i < k; i++) [x, y] = [14 - y, x]; r.push([x, y]); }); return r; })();
  let turnK = 0, shown = {}, seen = 0, rolled = -1, rolling = 0, sig = "";
  const rot = (x, y, k) => { for (let i = 0; i < k; i++) [x, y] = [14 - y, x]; return [x, y]; };
  const cell = (c, p, i) => {
    let a; if (p < 0) { const h = [[1.5, 1.5], [3.5, 1.5], [1.5, 3.5], [3.5, 3.5]][i]; a = rot(h[0], h[1], c); } else if (p <= 50) a = PATH[abs(c, p)]; else a = p === END ? rot(6.05, 7, c) : rot(p - 50, 7, c);
    return rot(a[0], a[1], turnK);
  };
  function board() {
    const sq = (x, y, f, t) => { [x, y] = rot(x, y, turnK); return `<rect x="${x + .03}" y="${y + .03}" width=".94" height=".94" rx=".16" fill="${f}"/>${t ? `<text x="${x + .5}" y="${y + .77}" font-size=".74" text-anchor="middle" fill="${t[1]}">${t[0]}</text>` : ""}`; }; let h = "";
    for (let c = 0; c < 4; c++) { const [x, y] = rot(2.5, 2.5, (c + turnK) % 4), on = S.ch.C[c]; h += `<rect x="${x - 2.45}" y="${y - 2.45}" width="5.9" height="5.9" rx=".8" fill="${CO[c]}" opacity="${on ? 1 : .35}"/><rect x="${x - 1.55}" y="${y - 1.55}" width="4.1" height="4.1" rx=".6" fill="#fffaf0"/>`; [[1.5, 1.5], [3.5, 1.5], [1.5, 3.5], [3.5, 3.5]].forEach((a, i) => { if (!on || i >= on.tk.length) return; const [u, v] = rot(...rot(a[0], a[1], c), turnK); h += `<circle cx="${u + .5}" cy="${v + .5}" r=".66" fill="${CO[c]}" opacity=".22"/>`; }); }
    PATH.forEach(([x, y], i) => { const c = i / 13 | 0; h += i % 13 === 0 ? sq(x, y, CO[c], [SH[c], "#fff"]) : SAFE.includes(i) ? sq(x, y, "#e3dac4", ["☆", "#6d6450"]) : sq(x, y, "#fffdf7"); });
    for (let c = 0; c < 4; c++) for (let p = 1; p < 6; p++) { const [x, y] = rot(p, 7, c); h += sq(x, y, CO[c]); }
    for (let c = 0; c < 4; c++) { const k = (c + turnK) % 4, P = [[6, 6, 6, 9], [6, 6, 9, 6], [9, 6, 9, 9], [6, 9, 9, 9]][k]; h += `<path d="M${P[0]} ${P[1]}L${P[2]} ${P[3]}L7.5 7.5Z" fill="${CO[c]}" stroke="#fffaf0" stroke-width=".08"/>`; }
    return `<svg viewBox="0 0 15 15" aria-hidden="true"><rect width="15" height="15" rx=".8" fill="#cdbf9d"/>${h}</svg>`;
  }
  const face = n => `<span class="pip">${[0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => `<i${[[], [4], [2, 6], [2, 4, 6], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]][n].includes(i) ? ' class="o"' : ""}></i>`).join("")}</span>`;
  const put = (c, i, p, k, n) => { const e = $("t" + c + i); if (!e) return; const [x, y] = cell(c, p, i), o = n > 1 ? [[-.2, -.2], [.2, .2], [.2, -.2], [-.2, .2]][k % 4] : [0, 0]; e.style.left = (x + o[0]) / 15 * 100 + "%"; e.style.top = (y + o[1]) / 15 * 100 + "%"; e.style.zIndex = 2 + Math.round(y); e.classList.toggle("sm", n > 1); };
  // القطع التي في نفس المربع تتجاور حتى تظهر كلها
  function settle() { const g = {}; Object.keys(shown).forEach(k => { const c = +k[0], i = +k[1], p = shown[k], q = p < 0 ? "h" + k : p > 50 ? c + "e" + p : "p" + abs(c, p); (g[q] = g[q] || []).push([c, i, p]); }); Object.values(g).forEach(l => l.forEach((a, k) => put(a[0], a[1], a[2], k, l.length))); }
  function walk(l) {
    const k = "" + l.c + l.i, go = p => { shown[k] = p; settle(); Snd.play("key"); const e = $("t" + k); if (e) { e.classList.remove("hop"); void e.offsetWidth; e.classList.add("hop"); } }; let p = l.from;
    const done = () => { if (l.cap.length) { l.cap.forEach(f => { shown["" + f[0] + f[1]] = -1; }); settle(); Snd.play(S.ch && l.cap.some(f => f[0] === S.ch.mc) ? "lose" : "boing"); buzz([60, 40, 90]); } else if (l.to === END) Snd.play("claps", 0, 12); };
    (function f() { if (!$("lb") || seen !== l.s) return; p = p < 0 ? 0 : p + 1; go(p); if (p < l.to) setTimeout(f, STEP); else setTimeout(done, 120); })();
  }
  function screen(s) {
    const c = s.ch, mine = c.who === myId, f = s.phase, k = Math.max(0, c.mc), g = c.C.map(x => x ? x.tk.length : 0).join("") + c.mc; lastKey = ""; lastPh = f + s.round + "ludo"; Mod.clock(s);
    if (!$("lb") || sig !== g) {
      sig = g; turnK = (3 - k + 4) % 4; shown = {}; c.C.forEach((x, a) => { if (x) x.tk.forEach((p, i) => { shown["" + a + i] = p; }); }); seen = c.last ? c.last.s : 0; rolled = c.rolls;
      Mod.shell(s, "ludo", `<div class="top"><span id="lw"></span><span id="clock2"></span></div><div id="lb" dir="ltr">${board()}${Object.keys(shown).map(a => `<button type="button" class="lt" id="t${a}" data-tk="${a}" style="--k:${CO[a[0]]}" aria-label="${tr("قطعة")} ${+a[1] + 1}" disabled>${SH[a[0]]}</button>`).join("")}${[0, 1, 2, 3].map(a => `<small class="ln" id="n${a}"></small>`).join("")}</div><div class="ld"><button type="button" id="die" aria-label="ارمِ النرد">${face(c.die || 6)}</button><p id="lm" role="status"></p></div>`);
      V.firstElementChild.classList.add("ldc"); scrollTo(0, 0); $("die").onclick = () => { if (S.phase === "roll" && S.ch.who === myId) { $("die").disabled = true; Mod.send("r"); } };
      V.querySelectorAll("[data-tk]").forEach(b => b.onclick = () => { V.querySelectorAll("[data-tk]").forEach(x => { x.disabled = true; }); Mod.send("m", +b.dataset.tk[1]); }); settle();
    }
    if (c.rolls !== rolled) { rolled = c.rolls; rolling = Date.now() + 480; const d = $("die"); d.classList.add("rl"); Snd.play("tick", 2); buzz(25); let n = 0; const tm = setInterval(() => { if (!$("die")) return clearInterval(tm); if (++n > 5) { clearInterval(tm); $("die").classList.remove("rl"); $("die").innerHTML = face(c.die); Snd.play("pop"); paintTurn(); } else $("die").innerHTML = face(1 + rnd(6)); }, 80); }
    if (c.last && c.last.s !== seen) { const jump = c.last.s > seen + 1; seen = c.last.s; c.C.forEach((x, a) => { if (x) x.tk.forEach((p, i) => { const q = "" + a + i; if (jump || !(a === c.last.c && i === c.last.i || c.last.cap.some(e => e[0] === a && e[1] === i))) shown[q] = p; }); }); if (jump) settle(); else walk(c.last); }
    paintTurn(); if (mine && f === "roll" && turnTold !== s.round) { turnTold = s.round; buzz([30, 50, 30]); Snd.play("guess", 2); } if ($("list")) $("list").outerHTML = `<div class="card" id="list">${s.players.map(p => `<div class="row"><b>${esc(p.name)}${Voice.has(p.id) ? " 🎙️" : ""}${Kick.btn(p.id)}</b><span>${p.on ? "" : "غادر"}</span></div>`).join("")}</div>`;
  }
  let turnTold = -1;
  function paintTurn() {
    if (!S || !S.ch || !S.ch.C || !$("lb")) return; const c = S.ch, f = S.phase, mine = c.who === myId, still = Date.now() < rolling;
    $("lw").innerHTML = `<b class="lc" style="background:${CO[c.t]}">${SH[c.t]}</b> ${mine ? "<span>دورك!</span>" : `<span>الدور على ${esc(c.nm)}</span>`}`;
    const d = $("die"); d.disabled = !(mine && f === "roll"); d.classList.toggle("go", mine && f === "roll"); d.style.setProperty("--k", CO[c.t]);
    $("lm").textContent = tr(still ? "..." : mine && f === "roll" ? (c.six ? "ستة! ارمِ مرة ثانية 🎉" : "اضغط النرد 👈") : f === "move" ? (mine ? "اختر القطعة اللي بدك تمشيها" : "بيختار قطعة...") : f === "pass" ? (c.six > 2 ? "3 ستات ورا بعض! راح الدور 😅" : "ما في حركة") : "");
    for (let a = 0; a < 4; a++) { const e = $("n" + a), x = c.C[a], [u, v] = rot(2.5, 2.5, (a + turnK) % 4); e.style.left = (u - 2.4) / 15 * 100 + "%"; e.style.top = (v - 2.38) / 15 * 100 + "%"; e.textContent = x ? x.m.join("، ") || "—" : ""; e.classList.toggle("on", a === c.t); }
    V.querySelectorAll("[data-tk]").forEach(b => { const ok = !still && c.opts.length && +b.dataset.tk[0] === c.t && c.opts.includes(+b.dataset.tk[1]); b.disabled = !ok; b.classList.toggle("can", !!ok); });
  }
  const over = s => !s.res ? "" : `<div class="big-ic">🎲</div><h2>${s.res[0][1].map(esc).join("، ")} 🏆</h2><div class="mv end">${s.res.map((x, i) => `<span>${PP.medal(i)} <b class="lc" style="background:${CO[x[0]]}">${SH[x[0]]}</b> ${x[1].map(esc).join("، ")}: ${x[2]} 🏠</span>`).join("")}</div>`;
  return {begin, act, tick, view, screen, over};
})();

// ====== آخر ورقة ======
const Last = (() => {
  const CO = ["#d9433a", "#158a86", "#e8a20c", "#6a45b8"], SH = ["★", "●", "▲", "■"], CN = ["أحمر", "تركواز", "ذهبي", "بنفسجي"], W = 4;
  function deck() { const d = [], n = Math.max(players.length > 7 ? 2 : 1, Math.ceil(players.length * (G.total || 7) / 80)); for (let z = 0; z < n; z++) for (let c = 0; c < 4; c++) { d.push([c, "0"]); for (let i = 0; i < 2; i++) [..."123456789SRD"].forEach(v => d.push([c, v])); d.push([W, "W"], [W, "F"]); } return mix(d).map((x, k) => ({c: x[0], v: x[1], k})); }
  const top = () => R.pile[R.pile.length - 1], hand = id => R.h.get(id) || [], ev = (t, id, x) => { R.ev = {s: ++R.seq, t, id, n: PP.name(id), x}; };
  function take(id, n) { const h = hand(id); for (let i = 0; i < n; i++) { if (!R.deck.length) { const t = R.pile.pop(); R.deck = mix(R.pile); R.pile = [t]; } if (!R.deck.length) break; h.push(R.deck.pop()); } if (R.un && R.un.id === id && h.length > 1) R.un = null; }
  const ok = c => R.pend ? c.v === "F" || c.v === "D" && R.pk === "D" : c.c === W || c.c === R.col || c.v === top().v;
  function begin() {
    PP.bots(3); const ids = mix(players.map(p => p.id)); players.forEach(p => { p.a = null; p.pts = 0; p.score = 0; p.afk = 0; }); G.res = null;
    R = {ids, id: "", h: new Map(), deck: deck(), pile: [], col: 0, dir: 1, i: -1, pend: 0, pk: "", un: null, dr: -1, ev: null, seq: 0}; ids.forEach(id => { R.h.set(id, []); take(id, G.total); });
    const i = R.deck.findIndex(c => c.v >= "0" && c.v <= "9"); R.pile = R.deck.splice(i, 1); R.col = top().c; step(1);
  }
  function seat() { players.forEach(p => { if (!p.on || R.h.has(p.id)) return; R.ids.push(p.id); R.h.set(p.id, []); take(p.id, G.total); p.afk = 0; }); }
  const nextI = (i, n) => { const L = R.ids.length; for (let g = 0; n > 0 && g < 200; g++) { i = (i + R.dir + L) % L; if (PP.on(R.ids[i])) n--; } return i; };
  function step(n) { if (R.ids.filter(PP.on).length < 2) return PP.stop("خرج بعض اللاعبين، فانتهت اللعبة"); R.i = nextI(R.i, n); R.dr = -1; G.phase = "turn"; G.round++; const id = R.ids[R.i]; G.nx = Date.now() + PP.wait(id); R.bt = Date.now() + 1200 + Math.random() * 1100; push(); }
  function play(id, k, col) {
    const h = hand(id), i = h.findIndex(c => c.k === k), c = h[i]; if (!c || !ok(c) || R.dr >= 0 && R.dr !== k) return; if (c.c === W && !(col >= 0 && col < 4)) return;
    h.splice(i, 1); R.pile.push(c); R.col = c.c === W ? col : c.c; let n = 1; const two = R.ids.filter(PP.on).length === 2;
    if (c.v === "S") n = 2; if (c.v === "R") { R.dir = -R.dir; if (two) n = 2; } if (c.v === "D") { R.pend += 2; R.pk = "D"; } if (c.v === "F") { R.pend += 4; R.pk = "F"; }
    const sk = n === 2 ? PP.name(R.ids[nextI(R.i, 1)]) : ""; ev(c.v === "S" || n === 2 ? "skip" : c.v === "R" ? "rev" : c.c === W ? "col" : "play", id, n === 2 ? sk : c.c === W ? R.col : "");
    if (!h.length) return finish(id); if (h.length === 1) { const t = Date.now(); R.un = {id, at: t, say: t + 500 + Math.random() * 2200, hit: t + 2200 + Math.random() * 3500, slip: Math.random() < .25}; } step(n);
  }
  function draw(id) {
    if (R.pend) { const n = R.pend; take(id, n); R.pend = 0; ev("take", id, n); return step(1); } if (R.dr >= 0) return step(1);
    take(id, 1); ev("draw", id); const h = hand(id), c = h[h.length - 1]; if (c && ok(c)) { R.dr = c.k; G.round++; G.nx = Date.now() + Math.min(9000, PP.wait(id)); R.bt = Date.now() + 1100; return push(); } step(1);
  }
  function finish(id) { const val = c => c.c === W ? 50 : c.v > "9" ? 20 : +c.v, l = R.ids.slice().sort((a, b) => a === id ? -1 : b === id ? 1 : hand(a).length - hand(b).length || hand(a).reduce((s, c) => s + val(c), 0) - hand(b).reduce((s, c) => s + val(c), 0)); l.forEach((x, i) => { const p = PP.by(x); if (p) p.score = Math.max(5, [100, 70, 50, 35, 25, 15][i] || 5); }); G.res = l.map(x => [PP.name(x), hand(x).length]); PP.stop(); }
  function act(id, t, v, r) {
    if (!R || !R.pile || G.phase !== "turn") return; const u = R.un;
    if (t === "u") { if (u && u.id === id) { R.un = null; ev("say", id); push(); } return; }
    if (t === "c") { if (u && u.id !== id && R.h.has(id) && Date.now() - u.at > 1500) { R.un = null; take(u.id, 2); ev("catch", id, PP.name(u.id)); push(); } return; }
    if (r !== G.round || id !== R.ids[R.i]) return; const p = PP.by(id); if (p) p.afk = 0;
    if (t === "p" && v && typeof v === "object") play(id, Number(v.k), Number(v.c)); if (t === "d") draw(id);
  }
  function bot(id) { const h = hand(id), l = h.filter(c => ok(c) && (R.dr < 0 || R.dr === c.k)); if (!l.length) return draw(id); const few = hand(R.ids[nextI(R.i, 1)]).length < 3, w = c => (c.c === W ? few ? 30 : -20 : c.v > "9" ? few ? 25 : 8 : +c.v) + Math.random() * 6, c = l.sort((a, b) => w(b) - w(a))[0], n = [0, 1, 2, 3].map(x => h.filter(y => y.c === x).length); play(id, c.k, n.indexOf(Math.max(...n))); }
  function tick() {
    if (!R || !R.pile || G.phase !== "turn") return; const now = Date.now(), id = R.ids[R.i], p = PP.by(id), u = R.un;
    if (u) { const q = PP.by(u.id); if (!q || now - u.at > 7000) { R.un = null; push(); } else if (q.bot && !u.slip && now > u.say) act(u.id, "u"); else if (!q.bot && solo && now > u.hit) act(one(R.ids.filter(x => x !== u.id)), "c"); }
    if (!PP.on(id)) return step(1); if (p.bot && now >= R.bt) return bot(id); if (now >= G.nx) { p.afk = (p.afk || 0) + 1; draw(id); }
  }
  function view(s, id) {
    if (G.phase === "end") { s.res = G.res; return; } if (!R || !R.pile || G.phase === "lobby") return; seat(); const who = R.ids[R.i], me = who === id;
    s.ch = {who, nm: PP.name(who), top: top(), col: R.col, dir: R.dir, pend: R.pend, dr: me ? R.dr : -1, ev: R.ev, un: R.un ? {id: R.un.id, n: PP.name(R.un.id)} : null, h: hand(id).slice().sort((a, b) => a.c - b.c || (a.v < b.v ? -1 : 1)).map(c => ({...c, ok: me && ok(c) && (R.dr < 0 || R.dr === c.k) ? 1 : 0})), pl: R.ids.filter(PP.on).map(x => ({id: x, n: PP.name(x), c: hand(x).length}))};
  }
  // ====== الشاشة ======
  const sym = v => ({S: "⊘", R: "⇄", D: "+2", W: "🎨", F: "+4"})[v] || v, nameOf = c => (c.c < 4 ? tr(CN[c.c]) + " " : "") + tr({S: "تخطّي", R: "عكس", D: "+2", W: "غيّر اللون", F: "+4"}[c.v] || c.v);
  const card = (c, a, tag) => `<${tag || "button"} ${tag ? "" : 'type="button" '}class="cd${c.c === W ? " wd" : ""}${a || ""}" style="--k:${c.c === W ? "#262233" : CO[c.c]}"${tag ? "" : ` data-k="${c.k}" aria-label="${nameOf(c)}"${c.ok ? "" : " disabled"}`}><u>${c.c === W ? "✦" : SH[c.c]}</u><span>${sym(c.v)}</span></${tag || "button"}>`;
  let html0 = "", evs = 0, told = -1, wild = null, unAt = 0;
  const say = e => !e ? "" : {skip: `<b>${esc(e.x)}</b> <span>راح دوره ⊘</span>`, rev: "<span>انعكس الدور ⇄</span>", col: `<b>${esc(e.n)}</b> <span>اختار</span> <span style="color:${CO[e.x]}">${SH[e.x]} ${CN[e.x]}</span>`, take: `<b>${esc(e.n)}</b> <span>سحب</span> ${e.x} 😱`, draw: `<b>${esc(e.n)}</b> <span>سحب ورقة</span>`, say: `<b>${esc(e.n)}</b>: <span>آخر ورقة! ☝️</span>`, catch: `<b>${esc(e.n)}</b> <span>مسك</span> <b>${esc(e.x)}</b> +2 😂`}[e.t] || "";
  function screen(s) {
    const c = s.ch, me = c.who === myId; lastKey = ""; lastPh = "turn" + s.round + "last"; Mod.clock(s); if (!me) wild = null; if (c.un) { if (!unAt) unAt = Date.now(); } else unAt = 0;
    if (!$("ck")) { html0 = ""; evs = c.ev ? c.ev.s : 0; Mod.shell(s, "last", `<div class="top"><span id="cw"></span><span id="clock2"></span></div><div id="ck"></div>`); V.firstElementChild.classList.add("ldc"); scrollTo(0, 0); if ($("list")) $("list").remove(); }
    $("cw").innerHTML = me ? `<span>${c.pend ? "عليك" : "دورك!"}</span>${c.pend ? " +" + c.pend : ""}` : `<span>الدور على ${esc(c.nm)}</span>`; const can = c.h.some(x => x.ok), nw = c.ev && c.ev.s !== evs;
    const h = `<div class="cp">${c.pl.map(p => `<span class="${p.id === c.who ? "on" : ""}${p.c === 1 ? " hot" : ""}"><b>${esc(p.n)}</b><em>${p.c} 🂠</em>${Voice.has(p.id) ? "🎙️" : ""}${solo ? "" : Kick.btn(p.id)}</span>`).join(`<i>${c.dir > 0 ? "‹" : "›"}</i>`)}</div>
<div class="ct2"><button type="button" id="dk" class="cd bk${me && !can ? " go" : ""}"${me ? "" : " disabled"}><span>${c.dr >= 0 ? "✕" : c.pend && me ? "+" + c.pend : "✦"}</span><small>${c.dr >= 0 ? "مرّر الدور" : c.pend && me ? "اسحبهم" : "اسحب ورقة"}</small></button>${card(c.top, nw && ["play", "skip", "rev", "col"].includes(c.ev.t) ? " in" : "", "div")}<div class="cc" style="background:${CO[c.col]}"><b>${SH[c.col]}</b><small>${CN[c.col]}</small></div></div>
<p class="ce" role="status">${say(c.ev)}</p>${c.un ? c.un.id === myId ? `<button type="button" id="su" class="go">☝️ <span>آخر ورقة!</span></button>` : c.h.length ? `<button type="button" id="sc">👀 <span>امسك</span> ${esc(c.un.n)}!</button>` : "" : ""}
${wild != null ? `<div class="cw2"><p class="q">اختر اللون</p>${CO.map((x, i) => `<button type="button" data-w2="${i}" style="background:${x}">${SH[i]} ${CN[i]}</button>`).join("")}</div>` : `<div class="hd2${c.h.length > 12 ? " sm" : ""}${me ? " me" : ""}">${c.h.map(x => card(x)).join("") || `<p class="muted">بتتفرج هالجولة 👀</p>`}</div>`}`;
    if (h !== html0) {
      html0 = h; $("ck").innerHTML = h; $("dk").onclick = () => { off(); Mod.send("d"); }; if ($("su")) $("su").onclick = () => Mod.send("u");
      if ($("sc")) { const b = $("sc"), l = 1700 - (Date.now() - unAt); if (l > 0) { b.disabled = true; setTimeout(() => { b.disabled = false; }, l); } b.onclick = () => Mod.send("c"); }
      V.querySelectorAll("[data-k]").forEach(b => b.onclick = () => { const x = c.h.find(y => y.k === +b.dataset.k); if (!x) return; if (x.c === W) { wild = x.k; return screen({...S, nx: Math.max(0, fastNx - Date.now())}); } off(); Mod.send("p", {k: x.k, c: 0}); });
      V.querySelectorAll("[data-w2]").forEach(b => b.onclick = () => { const k = wild; wild = null; off(); Mod.send("p", {k, c: +b.dataset.w2}); });
    }
    PP.seek(V.querySelector(".cp .on")); if (nw) { evs = c.ev.s; const t = c.ev.t; Snd.play(t === "take" || t === "catch" ? "lose" : t === "say" ? "guess" : t === "skip" || t === "rev" ? "boing" : "pop", 3); } if (me && told !== s.round) { told = s.round; buzz([30, 50, 30]); }
  }
  const off = () => V.querySelectorAll("[data-k],#dk,[data-w2]").forEach(b => { b.disabled = true; });
  const over = s => !s.res ? "" : `<div class="big-ic">🃏</div><h2>${esc(s.res[0][0])} 🏆</h2><div class="mv end">${s.res.map((x, i) => `<span>${PP.medal(i)} ${esc(x[0])}: ${x[1]} 🂠</span>`).join("")}</div>`;
  return {begin, act, tick, view, screen, over, ok: c => ok(c)};
})();

// ====== كلمة السر: فريقين، وقائد يلمّح بكلمة واحدة ======
const CODEW = "عين، ليلة، سوق، بحر، صحراء، واحة، قهوة، شاي، ملك، ملكة، أمير، وزير، جيش، سيف، درع، قلعة، كنز، خريطة، جزيرة، قرصان، ساحر، شبح، وحش، تنين، غابة، ذئب، ثعلب، نمر، صقر، حمامة، غراب، عقرب، نملة، ذبابة، بعوضة، ديك، خروف، بقرة، حمار، غزال، دب، قنفذ، سلطعون، قرش، دلفين، لؤلؤ، ذهب، فضة، حديد، زجاج، خشب، ورق، حجر، رمل، ثلج، جليد، عاصفة، رعد، برق، ريح، موج، شلال، كهف، وادي، سماء، كوكب، فضاء، مريخ، رائد، تلسكوب، مختبر، دواء، إبرة، جرح، قلب، دماغ، عظم، سن، لسان، أنف، أذن، يد، قدم، ظهر، شعر، لحية، شارب، عطر، صابون، منشفة، مشط، خيط، زر، جيب، حزام، نظارات، قفاز، معطف، جورب، فستان، عباءة، شماغ، طربوش، عرس، عيد، رمضان، هلال، فانوس، مدفع، هدية، بالون، حلوى، عسل، تمر، زيتون، ليمون، برتقال، عنب، رمان، تين، لوز، فستق، خبز، جبنة، زبدة، بيض، أرز، عدس، ملح، سكر، فلفل، ثوم، بصل، بطاطا، خيار، جزر، مطبخ، فرن، سكين، صحن، كأس، إبريق، مسرح، فيلم، بطل، مخرج، أغنية، عود، طبل، ناي، بيانو، رقص، صورة، إطار، لوحة، تمثال، متحف، جريدة، رسالة، طابع، صندوق، قفل، سلسلة، حبل، سلم، مطرقة، مسمار، منشار، طوب، برج، مصعد، نافذة، ستارة، كنبة، طاولة، مخدة، حلم، نوم، صباح، ظل، نور، ظلام، دخان، رماد، بنزين، محرك، عجلة، إشارة، شارع، رصيف، نفق، ميناء، مرساة، قارب، شبكة، صنارة، هدف، مرمى، حكم، صافرة، بطولة، كأس العالم، سباق، ميدالية، ملاكم، فارس، سجن، شرطة، لص، محكمة، قاضي، محامي، بنك، عملة، فاتورة، سوبرماركت، عامل، مدير، مكتب، اجتماع، حاسوب، شاشة، بطارية، شاحن، إنترنت، واي فاي، رادار، قنبلة، لغز، سر، جاسوس، كذبة، ضحكة، دمعة، خوف، غضب، حب، صداقة، جار، ضيف، عائلة، جدة، توأم، طفل، لعبة، دمية، أرجوحة، شهادة، امتحان، سبورة، ممحاة، حقيبة، باص، مسطرة، رقم، صفر، مثلث، دائرة، نقطة، خط، لون، أسود، أبيض، أحمر، أخضر، أزرق".split("، ");
const Code = (() => {
  const bag = () => { const u = new Map(); [...CODEW, ...DRAW].forEach(w => { if (w.length < 11) u.set(norm(w), w); }); return [...u.values()]; }, tm = id => (PP.by(id) || {}).tm, side = t => players.filter(p => p.on && !p.kicked && p.tm === t);
  function begin() {
    Bomb.view({}); if (side(0).length < 2 || side(1).length < 2) { G.phase = "lobby"; push(); return msg("لازم يكون في لاعبَين على الأقل بكل فريق"); } G.sc = [0, 0]; G.f1 = rnd(2); G.cp = [rnd(20), rnd(20)]; players.forEach(p => { p.a = null; p.pts = 0; p.score = 0; }); round();
  }
  function round() {
    const ws = []; while (ws.length < 25) { const w = pickNew("code", bag(), x => x); Seen.add("code:" + w); if (!ws.includes(w)) ws.push(w); } G.day = (G.day || 0) + 1; const f = (G.f1 + G.day) % 2, k = mix([...Array(9).fill(f), ...Array(8).fill(1 - f), ...Array(7).fill(2), 3]);
    R = {ids: players.map(p => p.id), id: "", w: ws, k, op: [], t: f, cap: [0, 1].map(t => { const l = side(t); return l[(G.cp[t] + G.day) % l.length].id; }), cl: null, mk: new Map(), log: [], ev: null, seq: 0}; clue();
  }
  const left = t => R.k.filter((x, i) => x === t && !R.op.includes(i)).length;
  function clue() { G.phase = "clue"; G.round++; R.cl = null; R.mk = new Map(); G.nx = Date.now() + G.secs * 1000; push(); }
  function flip() { R.t = 1 - R.t; clue(); }
  function win(t, why) { G.sc[t]++; R.win = t; R.why = why; G.phase = "cend"; G.round++; G.nx = Date.now() + 10000; push(); }
  function open(id, i) {
    const k = R.k[i], t = R.t, p = PP.by(id); R.op.push(i); R.mk = new Map(); R.ev = {s: ++R.seq, k, t, w: R.w[i], n: PP.name(id)}; if (k === t && p) p.score++;
    if (k === 3) return win(1 - t, "b"); for (const x of [t, 1 - t]) if (!left(x)) return win(x, "a"); if (k !== t || --R.g < 1) return flip(); G.nx = Math.max(G.nx, Date.now() + 30000); push();
  }
  function act(id, t, v, r) {
    if (G.phase === "lobby") return Bomb.act(id, t, v, r); if (!R || !R.cap || r !== G.round) return; const cap = R.cap[R.t] === id;
    if (t === "cl" && G.phase === "clue" && cap && v && typeof v === "object") { const w = String(v.w).trim().slice(0, 20), n = Number(v.n), z = norm(w); if (!w || !(n >= 1 && n <= 9)) return; if (/\s/.test(w)) return tellNo(id, 1); if (R.w.some((x, i) => { const y = norm(x); return !R.op.includes(i) && (y === z || z.length > 2 && y.length > 2 && (y.includes(z) || z.includes(y))); })) return tellNo(id, 2); R.cl = {w, n}; R.g = n + 1; R.log.push([R.t, w, n]); G.phase = "gs"; G.round++; G.nx = Date.now() + G.secs * 1000; return push(); }
    if (G.phase !== "gs" || cap || tm(id) !== R.t) return;
    if (t === "s" && v >= 0 && v < 25 && !R.op.includes(v)) { if (R.mk.get(id) === v) R.mk.delete(id); else R.mk.set(id, v); return push(); }
    if (t === "o" && v >= 0 && v < 25 && !R.op.includes(v) && R.mk.get(id) === v) return open(id, v); if (t === "x" && R.g <= R.cl.n) flip();
  }
  let bare = 0;
  function tick() {
    if (!R || !R.cap || G.phase === "lobby" || G.phase === "end") return; const now = Date.now();
    if (G.phase !== "cend") { if (side(0).length < 2 || side(1).length < 2) { if (!bare) bare = now; if (now - bare > 20000) { bare = 0; return PP.stop("نقص لاعبين من فريق، فانتهت اللعبة"); } } else bare = 0; [0, 1].forEach(t => { const c = R.cap[t]; R.gone = R.gone || [0, 0]; if (PP.on(c) && tm(c) === t) { R.gone[t] = 0; return; } if (!R.gone[t]) { R.gone[t] = now; return; } const l = side(t); if (now - R.gone[t] > 8000 && l.length) { R.cap[t] = l[0].id; R.gone[t] = 0; push(); } }); }
    if (now < G.nx) return; if (G.phase === "clue" || G.phase === "gs") return flip(); if (G.day < G.total) round(); else { G.day = 0; PP.stop(); }
  }
  function view(s, id) {
    Bomb.view(s); if (!R || !R.cap || G.phase === "lobby" || G.phase === "end") return; const all = G.phase === "cend", cap = R.cap.includes(id);
    s.ch = {w: R.w, k: R.k.map((x, i) => all || cap || R.op.includes(i) ? x : -1), op: R.op, t: R.t, my: tm(id), cap: cap ? 1 : 0, cn: R.cap.map(PP.name), ci: R.cap, cl: R.cl, g: R.g, l: [left(0), left(1)], mk: R.w.map((_, i) => [...R.mk].filter(e => e[1] === i).map(e => PP.name(e[0]))), mm: R.mk.has(id) ? R.mk.get(id) : -1, log: R.log.slice(-6), ev: R.ev, win: R.win, why: R.why, day: G.day};
  }
  const TN = ["الأول", "الثاني"]; let html0 = "", ph0 = "", evs = 0;
  function no(j) { const f = $("cf"); if (!f) return; f.className = "bad"; $("cm").textContent = j === 1 ? "كلمة وحدة بس، بدون مسافات" : "هاي من كلمات اللوحة! غيّرها"; buzz(40); }
  function screen(s) {
    const c = s.ch, f = s.phase, turn = c.my === c.t, pick = f === "gs" && turn && !c.cap, ph = f + s.round, nw = ph !== ph0; lastKey = ""; lastPh = ph + "code"; Mod.clock(s);
    if (!$("cb")) { html0 = ""; evs = c.ev ? c.ev.s : 0; Mod.shell(s, "code", `<div class="bs2"><span class="t0" id="c0"></span><span id="clock2"></span><span class="t1" id="c1"></span></div><p id="ch" role="status"></p><div id="cb"></div><div id="cx"></div><div id="cg"></div>`); V.firstElementChild.classList.add("ldc"); scrollTo(0, 0); }
    [0, 1].forEach(t => { const e = $("c" + t); e.innerHTML = `<b>${c.l[t]}</b><small>🎩 ${esc(c.cn[t])}</small>`; e.classList.toggle("on", c.t === t && f !== "cend"); });
    $("ch").innerHTML = f === "cend" ? `${c.win === c.my ? "🏆" : "😅"} الفريق ${TN[c.win]} فاز! ${c.why === "b" ? "خصمه كشف القنبلة 💣" : "كشف كل كلماته"}` : f === "clue" ? (c.cap && turn ? "لمّح لفريقك بكلمة وحدة 👇" : `<b>${esc(c.cn[c.t])}</b> بيفكر بتلميح...`) : `<span class="tip t${c.t}">${esc(c.cl.w)} <b>${c.cl.n}</b></span>${pick ? `<small>اضغط الكلمة مرة لتختارها، ومرة ثانية لتكشفها. باقي ${c.g}</small>` : `<small>${turn ? "فريقك بيخمّن" : "الفريق الثاني بيخمّن"}، باقي ${c.g}</small>`}`;
    const h = c.w.map((w, i) => { const k = c.k[i], o = c.op.includes(i); return `<button type="button" data-cw="${i}" class="k${k < 0 ? "x" : k}${o ? " op" : ""}${c.mm === i ? " me" : ""}${w.length > 6 ? " lg" : ""}"${pick && !o ? "" : " disabled"}>${esc(w)}${k === 3 ? " 💣" : ""}${c.mk[i].length && !o ? `<em>${c.mm === i ? "اكشف؟" : c.mk[i].map(esc).join("، ")}</em>` : ""}</button>`; }).join("") + pick;
    if (h !== html0) { html0 = h; $("cb").innerHTML = h.replace(/(true|false)$/, ""); $("cb").querySelectorAll("[data-cw]").forEach(b => b.onclick = () => { const i = +b.dataset.cw; buzz(15); Mod.send(S.ch.mm === i ? "o" : "s", i); }); }
    if (nw || !$("cx").innerHTML && pick) {
      ph0 = ph; $("cx").innerHTML = f === "clue" && c.cap && turn ? `<form id="cf"><input id="g" maxlength="20" autocomplete="off" aria-label="تلميحك" placeholder="كلمة وحدة"><select id="cn" aria-label="عدد الكلمات">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => `<option${n === 2 ? " selected" : ""}>${n}</option>`).join("")}</select><button>أرسل</button></form><p id="cm" role="status" class="muted">الرقم هو كم كلمة بتنطبق على تلميحك</p>` : "";
      if ($("cf")) $("cf").onsubmit = e => { e.preventDefault(); const w = $("g").value.trim(); if (w) Mod.send("cl", {w, n: +$("cn").value}); };
      if (f === "cend") { Snd.play(c.win === c.my ? "champion" : "lose"); if (c.win === c.my) confetti(); } else if (turn) { Snd.play("guess", 2); buzz([30, 50, 30]); }
    }
    if (pick) { const end = c.g <= c.cl.n; if (end !== !!$("cz")) { $("cx").innerHTML = end ? `<button type="button" id="cz" class="alt">يكفي، سلّموا الدور</button>` : ""; if (end) $("cz").onclick = () => Mod.send("x"); } }
    if (c.ev && c.ev.s !== evs) { evs = c.ev.s; if (f !== "cend") Snd.play(c.ev.k === c.ev.t ? "claps" : "lose", 0, 8); buzz(c.ev.k === c.ev.t ? 40 : 120); }
    $("cg").innerHTML = c.log.slice().reverse().map(x => `<span class="t${x[0]}">${esc(x[1])} ${x[2]}</span>`).join(""); if ($("list")) $("list").outerHTML = `<div class="card" id="list">${Bomb.roster(s)}</div>`;
  }
  return {begin, act, tick, view, screen, no};
})();
