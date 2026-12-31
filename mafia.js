// ====== «المافيا»: الهاتف هو الراوي. ليل سري، ثم نقاش بالمايك، ثم تصويت ======
const Mafia = (() => {
  const RO = {
    m: ["😈", "مافيا", "كل ليلة اختاروا واحد تطلعوه، وبالنهار مثّلوا إنكم أبرياء."],
    d: ["💉", "الدكتور", "كل ليلة احمِ واحد. ما بتقدر تحمي نفس الشخص ليلتين ورا بعض."],
    p: ["🕵️", "المحقق", "كل ليلة اكشف واحد: مافيا ولا لأ. احكي بذكاء عشان ما يطلعوك."],
    j: ["🤡", "المهرّج", "هدفك إنهم يصوتوا عليك ويطلعوك بالنهار. إذا صار، إنت الفايز!"],
    c: ["🧑", "مواطن", "ما عندك قدرة خاصة. راقب واسأل وصوّت صح."], x: ["👀", "متفرج", "بتلعب من الجولة الجاي."]};
  const FACE = ["🦁", "🐯", "🦅", "🐪", "🐺", "🦊", "🐻", "🐼", "🐸", "🐵", "🦉", "🐙", "🐨", "🐰", "🐮", "🐷", "🦄", "🐲", "🐧", "🦋"];
  const by = id => players.find(p => p.id === id), nm = id => (R.pl.get(id) || {n: "؟"}).n, live = () => [...R.pl].filter(([, x]) => !x.dead).map(([id]) => id), here = id => { const p = by(id); return !!(p && p.on); };
  const role = id => (R.pl.get(id) || {r: "x"}).r, count = n => n < 7 ? 1 : n < 10 ? 2 : n < 14 ? 3 : Math.floor(n / 4);
  function begin() {
    const ids = mix(players.map(p => p.id)), n = ids.length, roles = [...Array(count(n)).fill("m"), "d", "p"]; if (n > 7) roles.push("j"); while (roles.length < n) roles.push("c"); const r = mix(roles);
    G.day = 0; G.total = 1; G.res = null; R = {ids: players.map(p => p.id), id: "", pl: new Map(players.map((p, i) => [p.id, {n: p.name, f: FACE[i % 20], r: r[ids.indexOf(p.id)], dead: 0, note: []}])), v: new Map(), last: "", news: null}; players.forEach(p => { p.a = null; p.pts = 0; p.score = 0; }); go("roles", 14);
  }
  function go(ph, sec) { G.phase = ph; G.round++; R.v = new Map(); R.t0 = Date.now(); G.nx = Date.now() + sec * 1000; push(); }
  function night() { live().forEach(id => { if (!here(id)) { R.pl.get(id).dead = 2; } }); if (won()) return; G.day++; go("night", 35); }
  const top = l => { const c = new Map(); l.forEach(x => c.set(x, (c.get(x) || 0) + 1)); const m = Math.max(0, ...c.values()); return [[...c].filter(e => e[1] === m).map(e => e[0]), m]; };
  function dawn() {
    const g = [], act = k => live().filter(id => role(id) === k && R.v.has(id)).map(id => R.v.get(id)), kill = act("m"), sv = act("d")[0]; R.last = sv || "";
    let hit = kill.length ? one(top(kill)[0]) : ""; if (G.day === 1 && R.pl.size < 7) hit = ""; const saved = hit && hit === sv; if (hit && !saved) { R.pl.get(hit).dead = 1; g.push(hit); }
    R.news = {k: "dawn", who: g[0] || "", saved: saved ? 1 : 0, first: G.day === 1 && R.pl.size < 7 ? 1 : 0}; go("dawn", 8);
  }
  function verdict() {
    const v = [...R.v].filter(([id]) => live().includes(id)), [t, m] = top(v.map(e => e[1])); let out = t.length === 1 && t[0] !== "-" && m > 0 ? t[0] : ""; const tie = !out && t.length > 1 ? 1 : 0;
    R.news = {k: "vote", who: out, role: out ? role(out) : "", tie, v: v.map(([a, b]) => [nm(a), b === "-" ? "تخطّى" : nm(b)])}; if (out) R.pl.get(out).dead = 1; go("verdict", 10);
  }
  function won() {
    const l = live(), m = l.filter(id => role(id) === "m").length; let w = ""; if (R.news && R.news.k === "vote" && R.news.role === "j") w = "j"; else if (!m) w = "c"; else if (m >= l.length - m) w = "m"; if (!w) return false;
    const win = id => w === "j" ? role(id) === "j" && id === R.news.who : w === "m" ? role(id) === "m" : !["m", "j"].includes(role(id)); players.forEach(p => { p.score = R.pl.has(p.id) && win(p.id) ? R.pl.get(p.id).dead && w !== "j" ? 100 : 150 : 0; });
    G.res = {w, l: [...R.pl].map(([id, x]) => [x.n, x.r, x.dead ? 1 : 0, x.f, id])}; G.phase = "end"; G.nx = 0; R = null; push(); return true;
  }
  const can = id => live().includes(id) && here(id), all = () => live().filter(here).every(id => R.v.has(id));
  function act(id, t, v, r) {
    if (!R || r !== G.round || !can(id)) return; const x = R.pl.get(id);
    if (t === "ok" && (G.phase === "roles" || G.phase === "day")) { R.v.set(id, 1); if (G.phase === "roles" ? all() : R.v.size > live().filter(here).length / 2) G.nx = Math.min(G.nx, Date.now() + 1500); return push(); }
    if (t === "a" && G.phase === "night") {
      if (!live().includes(v) || (x.r === "p" || x.r === "m") && v === id || x.r === "m" && role(v) === "m" || x.r === "d" && v === R.last || x.r === "p" && R.v.has(id)) return;
      R.v.set(id, v); if (x.r === "p") x.note.push([nm(v), role(v) === "m" ? 1 : 0]); if (all()) G.nx = Math.min(G.nx, Math.max(R.t0 + 9000, Date.now() + 2500)); return push();
    }
    if (t === "a" && G.phase === "vote" && (v === "-" || live().includes(v) && v !== id)) { R.v.set(id, v); if (all()) G.nx = Math.min(G.nx, Date.now() + 2000); push(); }
  }
  function tick() {
    if (!R || G.phase === "lobby" || G.phase === "end") return; if (players.filter(p => p.on && R.pl.has(p.id)).length < 2) { G.phase = "end"; G.res = null; R = null; push(); return msg("خرج بعض اللاعبين، فانتهت اللعبة"); }
    if (Date.now() < G.nx) return; const f = G.phase;
    if (f === "roles") night(); else if (f === "night") dawn(); else if (f === "dawn") { if (!won()) go("day", G.secs || 90); } else if (f === "day") go("vote", 30); else if (f === "vote") verdict(); else if (f === "verdict") { if (!won()) night(); }
  }
  // كل هاتف يستلم ما يحق لصاحبه أن يعرفه فقط
  function view(s, id) {
    if (G.phase === "end") { s.mf = G.res; return; } if (!R || G.phase === "lobby") return; const me = R.pl.get(id), my = me ? me.r : "x", ghost = !me || me.dead, f = G.phase;
    const c = s.ch = {day: G.day, r: my, dead: ghost ? 1 : 0, act: R.v.has(id) ? R.v.get(id) : "", n: R.v.size, of: live().filter(here).length, last: my === "d" ? R.last : "", note: my === "p" ? me.note : null, news: f === "dawn" || f === "verdict" || f === "day" ? R.news : null, cnt: [...R.pl.values()].reduce((o, x) => { o[x.r] = (o[x.r] || 0) + 1; return o; }, {})};
    if (c.news && c.news.who) c.news = {...c.news, name: nm(c.news.who), f: R.pl.get(c.news.who).f};
    c.pl = [...R.pl].map(([k, x]) => ({id: k, n: x.n, f: x.f, d: x.dead, on: here(k) ? 1 : 0, r: ghost && me || k === id || my === "m" && x.r === "m" || x.dead && f !== "night" && R.news ? x.r : "", by: f === "night" && my === "m" && !ghost ? live().filter(q => role(q) === "m" && R.v.get(q) === k).map(nm) : null}));
    if (!me && !ghost) c.dead = 1;
  }
  // ====== الشاشة ======
  let ph0 = "", html0 = ""; const T = {roles: "وزّعنا الأدوار", night: "الليل", dawn: "طلع الصبح", day: "النقاش", vote: "التصويت", verdict: "النتيجة"};
  const hold = (r, big) => `<button type="button" class="mrole${big ? " big" : ""}" id="mr" aria-label="اضغط مطوّلاً لتشوف دورك"><span class="bk">${big ? "🎴<b>اضغط مطوّلاً لتشوف دورك</b><small>انتبه حدا جنبك يشوف!</small>" : "👁 دوري (اضغط مطوّلاً)"}</span><span class="fr">${RO[r][0]}<b>${RO[r][1]}</b>${big ? `<small>${RO[r][2]}</small>` : ""}</span></button>`;
  function grid(c, pick, skip) { return `<div class="mg">${c.pl.map(p => { const me = p.id === myId, off = p.d || !pick || !pick(p); return `<button type="button" data-v="${esc(p.id)}" class="${p.d ? "dd " : ""}${c.act === p.id ? "on " : ""}${me ? "me" : ""}"${off ? " disabled" : ""}><i>${p.d ? "💀" : p.f}</i><b>${esc(p.n)}</b>${p.r && !(me && !c.dead) ? `<small>${RO[p.r][0]} ${RO[p.r][1]}</small>` : ""}${p.by && p.by.length ? `<em>${p.by.map(esc).join("، ")}</em>` : ""}${!p.on && !p.d ? "<small>منقطع</small>" : ""}</button>`; }).join("")}</div>${skip ? `<button type="button" class="alt" data-v="-"${c.act === "-" ? ' aria-pressed="true"' : ""}>${c.act === "-" ? "✓ " : ""}تخطّي، ما بدي أطلّع حدا</button>` : ""}`; }
  function body(s, c) {
    const f = s.phase, N = c.news, g = c.dead; let h = "";
    if (f === "roles") h = g ? `<p class="q">بتتفرج هالجولة 👀</p>` : hold(c.r, 1) + `<p class="muted">باللعبة: ${Object.keys(c.cnt).map(k => `${RO[k][0]} ${RO[k][1]} ${c.cnt[k]}`).join("، ")}</p><button type="button" id="mok"${c.act ? " disabled" : ""}>${c.act ? "✓ جاهز" : "شفت دوري، جاهز"}</button><p class="muted">${c.n} من ${c.of} جاهزين</p>`;
    if (f === "night") {
      const ask = {m: "مين بدكم تطلعوا الليلة؟", d: "مين بدك تحمي الليلة؟", p: "مين بدك تكشف؟", j: "مين بتشك إنه مافيا؟", c: "مين بتشك إنه مافيا؟"}[c.r];
      if (g) h = `<p class="q">إنت شبح 👻 بتشوف كل الأدوار</p>` + grid(c); else h = `<p class="q">${ask}</p>${c.r === "c" || c.r === "j" ? `<p class="muted">اختيارك سري وما بيأثر، بس عشان ما ينعرف مين إله دور</p>` : c.r === "m" && c.day === 1 && c.pl.length < 7 ? `<p class="muted">الليلة الأولى ما حدا بيطلع، بس اتفقوا على هدف</p>` : ""}` + grid(c, p => !(c.r === "p" && (p.id === myId || c.act) || c.r === "m" && (p.id === myId || p.r === "m") || c.r === "d" && p.id === c.last || (c.r === "c" || c.r === "j") && p.id === myId));
      if (!g && c.note && c.act) { const l = c.note[c.note.length - 1]; if (l) h += `<p class="mres ${l[1] ? "bad" : "ok"}">${esc(l[0])}: ${l[1] ? "😈 مافيا!" : "✅ مش مافيا"}</p>`; }
    }
    if (f === "dawn") h = N.who ? `<div class="mbig">${N.f}</div><p class="q">${esc(N.name)} طلع من اللعبة الليلة 💀</p>` : `<div class="mbig">${N.saved ? "💉" : "🌤️"}</div><p class="q">${N.saved ? "الدكتور أنقذ واحد الليلة!" : N.first ? "ليلة هادية. بلشوا شكّوا ببعض 😏" : "ما حدا طلع الليلة"}</p>`;
    if (f === "day") h = `<p class="q">مين المافيا؟ احكوا ودافعوا عن حالكم 🎙️</p>${N && N.k === "dawn" ? `<p class="muted">${N.who ? "طلع الليلة: " + esc(N.name) : "ما حدا طلع الليلة"}</p>` : ""}` + grid(c) + (g ? "" : `<button type="button" id="mok"${c.act ? " disabled" : ""}>${c.act ? "✓ جاهز للتصويت" : "خلص، بدي أصوّت"} (${c.n}/${Math.floor(c.of / 2) + 1})</button>`);
    if (f === "vote") h = `<p class="q">مين بتطلعوا؟</p>` + grid(c, g ? null : p => p.id !== myId, !g) + `<p class="muted">صوّت ${c.n} من ${c.of}</p>`;
    if (f === "verdict") h = (N.who ? `<div class="mbig">${N.f}</div><p class="q">${esc(N.name)} طلع بالتصويت</p><p class="mres ${N.role === "m" ? "ok" : "bad"}">كان ${RO[N.role][0]} ${RO[N.role][1]}</p>` : `<div class="mbig">🤷</div><p class="q">${N.tie ? "تعادل! ما حدا طلع" : "ما حدا طلع"}</p>`) + `<div class="mv">${N.v.map(x => `<span>${esc(x[0])} 👈 ${esc(x[1])}</span>`).join("")}</div>`;
    if (!g && f !== "roles") h += hold(c.r); if (!g && c.note && c.note.length && f !== "roles") h += `<details class="mn"><summary>دفتر التحقيق</summary>${c.note.map(x => `<span>${esc(x[0])}: ${x[1] ? "😈 مافيا" : "✅ بريء"}</span>`).join("")}</details>`; return h;
  }
  function screen(s) {
    const c = s.ch, ph = s.phase + s.round, nw = ph !== ph0; lastKey = ""; lastPh = ph + "mafia"; Mod.clock(s); quietMic();
    if (nw || !$("mf")) { ph0 = ph; html0 = ""; Mod.shell(s, "mafia", `<div class="top"><span>${{night: "🌙 ", day: "☀️ ", vote: "🗳️ "}[s.phase] || ""}${T[s.phase]}${c.day ? " " + c.day : ""}</span><span id="clock2"></span></div><div id="mf"></div>`); if ($("list")) $("list").remove(); V.firstElementChild.classList.add("mfc", s.phase === "night" ? "nt" : s.phase); scrollTo(0, 0); }
    const h = body(s, c); if (h !== html0) {
      const op = V.querySelector(".mn[open]"), dn = $("mr") && $("mr").classList.contains("sh"); html0 = h; $("mf").innerHTML = h; if (op && V.querySelector(".mn")) V.querySelector(".mn").open = true; if (dn && $("mr")) $("mr").classList.add("sh");
      if ($("mr")) { const b = $("mr"); b.oncontextmenu = e => e.preventDefault(); b.onpointerdown = e => { e.preventDefault(); b.classList.add("sh"); buzz(15); }; b.onkeydown = e => { if (e.key === " " || e.key === "Enter") b.classList.add("sh"); }; b.onkeyup = b.onblur = () => b.classList.remove("sh"); }
      if ($("mok")) $("mok").onclick = () => Mod.send("ok"); V.querySelectorAll("[data-v]").forEach(b => b.onclick = () => { buzz(20); Mod.send("a", b.dataset.v); });
    }
    if (nw) { const N = c.news; if (s.phase === "night") Snd.play("heart", .9); else if (s.phase === "dawn") Snd.play(N.who ? "lose" : "claps", 0, 10); else if (s.phase === "verdict") Snd.play(N.role === "m" ? "claps" : "reveal", 0, 16); else Snd.play("pop"); if (s.phase === "dawn" && N.who === myId || s.phase === "verdict" && N.who === myId) buzz([200, 80, 200]); else buzz(40); }
  }
  addEventListener("pointerup", () => { const b = $("mr"); if (b) b.classList.remove("sh"); }); addEventListener("pointercancel", () => { const b = $("mr"); if (b) b.classList.remove("sh"); });
  // بالليل الكل ساكت، ومن طلع لا يتكلم حتى نهاية اللعبة
  function quietMic() { const on = typeof S !== "undefined" && S && S.game === "mafia" && S.ch, why = !on ? "" : S.phase === "night" || S.phase === "dawn" && S.ch.dead ? "المايك ساكت بالليل 🌙" : S.ch.dead ? "طلعت من اللعبة، فالمايك ساكت 👻" : ""; if (Voice.gag) Voice.gag(why); }
  setInterval(quietMic, 700);
  const over = s => { const r = s.mf; if (!r) return `<div class="big-ic">🎭</div><h2>انتهت اللعبة</h2>`; return `<div class="big-ic">${{m: "😈", c: "🎉", j: "🤡"}[r.w]}</div><h2>${{m: "المافيا فازت!", c: "المدينة فازت!", j: "المهرّج ضحك عليكم وفاز!"}[r.w]}</h2><div class="mv end">${r.l.slice().sort((a, b) => "mjpdc".indexOf(a[1]) - "mjpdc".indexOf(b[1])).map(x => `<span>${x[2] ? "💀" : x[3]} ${esc(x[0])}: ${RO[x[1]][0]} ${RO[x[1]][1]}</span>`).join("")}</div>`; };
  return {begin, act, tick, view, screen, over, won: s => { const m = s.players.find(p => p.id === myId); return !!(m && m.score); }};
})();
