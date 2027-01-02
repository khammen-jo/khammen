// ====== «آخر حرف»: كلمة تبدأ بآخر حرف من الكلمة السابقة. الحكم عند صاحب الغرفة، والشلة تحكم على ما ليس في القاموس ======
const Letter = (() => {
  // القاموس: dict/ar-words.txt، مشتق من wordfreq (CC BY-SA 4.0)
  let D = null, P = null; const nz = w => String(w || "").replace(/[\u064B-\u0652\u0640]/g, "").replace(/[أإآٱ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي").replace(/ؤ/g, "و").replace(/ئ/g, "ي");
  const load = () => P || (P = fetch("dict/ar-words.txt?v=55").then(r => { if (!r.ok) throw 0; return r.text(); }).then(t => { const s = new Set(), re = /([a-z])([^a-z]*)/g; let m, p = ""; while ((m = re.exec(t))) s.add(p = p.slice(0, m[1].charCodeAt(0) - 97) + m[2]); D = s; }).catch(() => { P = null; }));
  let bank = null; const words = () => bank || (bank = ["animal", "plant", "thing"].flatMap(k => LEX[k].split(" ")).filter(w => /^[\u0621-\u064a]{3,9}$/.test(w)));
  const EASY = [..."ابتجحخدرسشصعفقكلمنهوي"], ends = w => { const c = nz(w).slice(-1); return c === "ه" ? ["ه", "ت"] : c === "ء" ? ["ا"] : /ى$/.test(w) ? ["ا", "ي"] : [c]; };
  const alive = () => R.ids.filter(id => R.l.get(id) > 0 && PP.on(id)), secs = () => Math.max(8, (G.secs || 20) - Math.floor(R.n / Math.max(2, alive().length * 2)));
  function begin() {
    if (!D && !begin.t) { msg("نجهّز القاموس..."); begin.t = 1; return load().then(() => { msg(""); begin(); }); } begin.t = 0;
    PP.bots(2); const ids = mix(players.map(p => p.id)); players.forEach(p => { p.a = null; p.pts = 0; p.score = 0; p.afk = 0; }); G.res = null;
    R = {ids, id: "", l: new Map(ids.map(id => [id, G.total || 3])), w: new Map(ids.map(id => [id, 0])), out: [], best: null, i: -1, need: [one(EASY)], used: new Set(), c: [], n: 0, seq: 0, ev: null, err: null, no: new Set(), ask: null}; step();
  }
  function seat() { players.forEach(p => { if (p.on && !R.l.has(p.id)) { R.ids.push(p.id); R.l.set(p.id, R.n < R.ids.length * 2 ? G.total || 3 : 0); R.w.set(p.id, 0); } }); }
  const ev = (t, id, x) => { R.ev = {s: ++R.seq, t, id, n: PP.name(id), x}; };
  function step() { const a = alive(); if (a.length < 2) return over1(a[0]); do R.i = (R.i + 1) % R.ids.length; while (!a.includes(R.ids[R.i])); R.err = null; R.asked = 0; R.no = new Set(); R.ask = null; R.id0 = R.ids[R.i]; arm(secs()); }
  function arm(s) { G.phase = "turn"; G.round++; G.nx = Date.now() + s * 1000; R.slip = Math.random() < .07 + R.n * .004; R.bt = Date.now() + 1800 + Math.random() * 3200; push(); }
  function over1(win) { if (win) R.out.push(win); R.ids.forEach(id => { if (!R.out.includes(id)) R.out.unshift(id); }); const l = [...new Set(R.out.slice().reverse())]; l.forEach((id, i) => { const p = PP.by(id); if (p) p.score = ([100, 70, 50, 35, 25][i] || 15) + R.w.get(id) * 5; }); G.res = {l: l.map(id => [PP.name(id), R.w.get(id)]), n: R.n, b: R.best}; PP.stop(); }
  function take(id, w) { R.used.add(nz(w)); R.c.push({w, id, n: PP.name(id)}); R.n++; R.w.set(id, R.w.get(id) + 1); R.need = ends(w); if (!R.best || w.length > R.best[0].length) R.best = [w, PP.name(id)]; ev("ok", id, w); step(); }
  const bad = (id, t, w, q) => { R.err = {id, t, w, q: q ? 1 : 0, s: ++R.seq}; push(); };
  function say(id, v) {
    const w = String(v || "").trim().replace(/[\u064B-\u0652\u0640]/g, "").slice(0, 24), k = nz(w); if (!w) return; if (/\s/.test(w)) return bad(id, "كلمة وحدة بس", w); if (!/^[\u0621-\u064a]+$/.test(w)) return bad(id, "اكتب بالعربي", w); if (k.length < 3) return bad(id, "3 حروف أو أكثر", w);
    if (!R.need.includes(k[0])) return bad(id, "لازم تبدأ بحرف", w); if (R.used.has(k)) return bad(id, "انحكت قبل!", w); if (R.no.has(k)) return bad(id, "الشلة رفضتها", w); if (/^ال/.test(k) && k.length > 4 && !(D && D.has(k))) return bad(id, "بدون «ال» التعريف", w);
    if (D ? D.has(k) : words().some(x => nz(x) === k)) return take(id, w); bad(id, "مش بالقاموس", w, !solo && !R.asked);
  }
  function act(id, t, v, r) {
    if (!R || !R.l || r !== G.round) return; const p = PP.by(id);
    if (G.phase === "turn" && id === R.id0) { if (p) p.afk = 0; if (t === "w") return say(id, v); if (t === "q" && R.err && R.err.q && R.err.id === id) { R.ask = {w: R.err.w, v: new Map(), left: Math.max(6000, G.nx - Date.now())}; R.asked = 1; R.err = null; G.phase = "ask"; G.round++; G.nx = Date.now() + 9000; ev("ask", id, R.ask.w); push(); } return; }
    if (G.phase === "ask" && t === "v" && id !== R.id0 && PP.on(id) && !R.ask.v.has(id)) { R.ask.v.set(id, v ? 1 : 0); if (R.ids.filter(x => x !== R.id0 && PP.on(x)).every(x => R.ask.v.has(x))) return judge(); push(); }
  }
  // الأغلبية تقرر. التعادل أو السكوت لصالح صاحب الكلمة
  function judge() { const a = R.ask, y = [...a.v.values()].filter(Boolean).length, n = a.v.size - y; if (y >= n) return take(R.id0, a.w); R.no.add(nz(a.w)); R.ask = null; ev("rej", R.id0, a.w); arm(a.left / 1000); R.err = {id: R.id0, t: "الشلة رفضتها", w: a.w, q: 0, s: ++R.seq}; push(); }
  function miss() { const id = R.id0, l = R.l.get(id) - 1, p = PP.by(id); R.l.set(id, l); if (p) p.afk = (p.afk || 0) + 1; if (l <= 0) R.out.push(id); ev(l > 0 ? "miss" : "out", id, l); R.need = [one(EASY)]; R.c.push({x: l > 0 ? 1 : 2, n: PP.name(id), id}); step(); }
  function bot(id) { if (R.slip) return; const l = words().filter(w => R.need.includes(nz(w)[0]) && !R.used.has(nz(w))); if (l.length) take(id, one(l)); }
  function tick() {
    if (!R || !R.l || G.phase === "lobby" || G.phase === "end") return; if (alive().length < 2) return over1(alive()[0]); const t = Date.now(), p = PP.by(R.id0);
    if (!PP.on(R.id0)) { R.ask = null; return step(); } if (G.phase === "ask") { if (t >= G.nx) judge(); return; } if (p.bot && t >= R.bt) { const k = R.round = G.round; bot(R.id0); if (G.phase === "turn" && G.round === k && t >= R.bt + 3500) return miss(); } if (R && G.phase === "turn" && t >= G.nx) miss();
  }
  function view(s, id) {
    if (G.phase === "end") { s.res = G.res; return; } if (!R || !R.l || G.phase === "lobby") return; seat(); const a = R.ask;
    s.ch = {who: R.id0, nm: PP.name(R.id0), need: R.need, c: R.c.slice(-14), cn: R.c.length, n: R.n, ev: R.ev, err: R.err && R.err.id === id ? R.err : null, ask: a ? {w: a.w, y: [...a.v.values()].filter(Boolean).length, n: [...a.v.values()].filter(x => !x).length, me: a.v.has(id) ? 1 : 0} : null, sec: secs(), pl: R.ids.filter(x => PP.on(x)).map(x => ({id: x, n: PP.name(x), l: R.l.get(x), w: R.w.get(x)}))};
  }

  // ====== الشاشة: لوحة الكتابة تبقى مفتوحة، فلا نعيد رسم خانة الكتابة أبداً ======
  let evs = 0, ers = 0, pl0 = "", cn0 = -1, told = -1, ask0 = ""; const hue = id => { let h = 0; for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return ["#1c6fb8", "#a8432a", "#6a45b8", "#1c7f4b", "#b0336e", "#8a5a00", "#0f7a7a", "#5b4a8a"][h % 8]; };
  const L2 = a => a.map(c => c === "ه" ? "هـ" : c).join(" / "), fit = () => { const e = document.getElementById("lcx"); if (!e) return; const h = window.visualViewport ? visualViewport.height : innerHeight; e.style.height = Math.max(92, Math.min(380, h - 372)) + "px"; e.scrollTop = e.scrollHeight; if (document.activeElement === $("lw1")) scrollTo(0, 0); };
  if (window.visualViewport) visualViewport.addEventListener("resize", () => fit()); addEventListener("resize", () => fit());
  function screen(s) {
    const c = s.ch, me = c.who === myId && s.phase === "turn", mine = c.pl.find(p => p.id === myId), live = mine && mine.l > 0; lastKey = ""; lastPh = s.phase + s.round + "letter"; Mod.clock(s);
    if (!$("lcx")) {
      evs = c.ev ? c.ev.s : 0; ers = c.err ? c.err.s : 0; pl0 = ask0 = ""; cn0 = told = -1; Mod.shell(s, "letter", `<div class="top"><span id="lwho"></span><span id="clock2"></span></div><div id="lpl"></div><div id="lcx" role="log"></div><div id="lask"></div><div id="lnd"><small id="lnt"></small><b id="lnl"></b></div><form id="lf1" autocomplete="off"><input id="lw1" maxlength="20" dir="rtl" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="send" aria-label="اكتب كلمة"><button id="lgo">إرسال</button></form><p id="ler" role="status"></p>`); if ($("list")) $("list").remove(); V.firstElementChild.classList.add("ldc", "lcc"); scrollTo(0, 0);
      $("lf1").onsubmit = e => { e.preventDefault(); const i = $("lw1"), v = i.value.trim(); if (!v || S.ch.who !== myId || S.phase !== "turn") return i.focus(); Mod.send("w", v); i.select(); }; $("lgo").addEventListener("pointerdown", e => e.preventDefault()); fit();   // الزر لا يغلق لوحة الكتابة
    }
    $("lwho").innerHTML = s.phase === "ask" ? "الشلة بتحكم" : me ? "<span>دورك!</span>" : `<span>الدور على ${esc(c.nm)}</span>`; V.firstElementChild.classList.toggle("mine", me);
    const h = c.pl.map(p => `<span class="${p.id === c.who ? "on" : ""}${p.l < 1 ? " x" : ""}" style="--k:${hue(p.id)}"><b>${esc(p.n)}</b><em>${p.l > 0 ? "❤️".repeat(Math.min(5, p.l)) : "💀"}</em>${Voice.has(p.id) ? "🎙️" : ""}${solo ? "" : Kick.btn(p.id)}</span>`).join(""); if (h !== pl0) { pl0 = h; $("lpl").innerHTML = h; PP.seek(V.querySelector("#lpl .on")); }
    if (c.cn !== cn0) { cn0 = c.cn; $("lcx").innerHTML = c.c.map((x, i) => x.x ? `<p class="ms">${esc(x.n)} <span>${x.x > 1 ? "طلع من اللعبة 💀" : "خلص وقته 💔"}</span></p>` : `<div class="wb${x.id === myId ? " me" : ""}${i === c.c.length - 1 ? " nw" : ""}" style="--k:${hue(x.id)}"><small>${esc(x.n)}</small><b data-raw>${esc(x.w.slice(0, -1))}<i>${esc(x.w.slice(-1))}</i></b></div>`).join("") || '<p class="ms">أول كلمة عليكم، يلا!</p>'; $("lcx").scrollTop = $("lcx").scrollHeight; }
    const a = c.ask, ah = a ? `<p>«<b>${esc(a.w)}</b>» <span>مش بالقاموس. بتقبلوها؟</span></p>${c.who === myId || a.me ? `<p class="muted">👍 ${a.y} · 👎 ${a.n}</p>` : '<div><button type="button" data-lv="1">👍 مقبولة</button><button type="button" data-lv="0" class="alt">👎 مش كلمة</button></div>'}` : ""; if (ah !== ask0) { ask0 = ah; $("lask").innerHTML = ah; $("lask").querySelectorAll("[data-lv]").forEach(b => { b.onclick = () => Mod.send("v", +b.dataset.lv); }); }
    $("lnt").textContent = me ? "اكتب كلمة أولها" : "الحرف المطلوب"; $("lnl").textContent = L2(c.need); const i = $("lw1"); i.placeholder = me ? L2(c.need) + "..." : live ? "استنّى دورك" : "بتتفرج 👀"; $("lgo").disabled = !me;
    if (c.err && c.err.s !== ers) { ers = c.err.s; const e = $("ler"); e.innerHTML = `<b>${esc(c.err.w)}</b>: <span>${c.err.t}</span>${c.err.t === "لازم تبدأ بحرف" ? " " + L2(c.need) : ""}${c.err.q ? ' <button type="button" id="lq1">🗳️ خلّي الشلة تحكم</button>' : ""}`; if ($("lq1")) { $("lq1").onpointerdown = x => x.preventDefault(); $("lq1").onclick = () => Mod.send("q"); } Snd.play("buzz"); buzz([40, 30, 40]); i.classList.remove("sk"); void i.offsetWidth; i.classList.add("sk"); } else if (!c.err) $("ler").textContent = "";
    if (c.ev && c.ev.s !== evs) { evs = c.ev.s; const t = c.ev.t; if (t === "ok") Snd.play("guess", Math.min(8, c.n % 9)); else Snd.play(t === "ask" ? "boing" : t === "rej" ? "buzz" : t === "out" ? "lose" : "buzz"); }
    if (me && told !== c.cn) { told = c.cn; i.value = ""; buzz([30, 50, 30]); if (document.activeElement !== i) i.focus({preventScroll: true}); } else if (!me) told = -1;
  }
  const over = s => !s.res ? "" : `<div class="big-ic">🔠</div><h2>${esc(s.res.l[0][0])} 🏆</h2><p><span>سلسلة من ${s.res.n} كلمة</span></p>${s.res.b ? `<p class="muted"><span>أطول كلمة</span>: <b>${esc(s.res.b[0])}</b> (${esc(s.res.b[1])})</p>` : ""}<div class="mv end">${s.res.l.map((x, i) => `<span>${PP.medal(i)} ${esc(x[0])}: ${x[1]} 🔠</span>`).join("")}</div>`;
  return {begin, act, tick, view, screen, over, load, _nz: nz, get D() { return D; }};
})();
