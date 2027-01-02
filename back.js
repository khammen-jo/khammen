// ====== الرجوع للغرفة: من انقطع نته أو سكّر الصفحة يرجع لنفس مكانه ونقاطه، وصاحب الغرفة يفتح غرفته من جديد بنفس الكود ======
// يُحمّل قبل اللعبة حتى يعيد هوية اللاعب القديمة قبل أن تقرأها
const Back = (() => {
  const KEY = "kh-last", LIFE = 108e5, page = location.pathname.split("/").pop() || "index.html", get = f => { try { return f(); } catch (e) { return undefined; } };
  const ls = (k, v) => { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} return null; };
  const ss = (k, v) => { try { if (v === undefined) return sessionStorage.getItem(k); v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch (e) {} return null; };
  const PAGES = ["play", "price", "party", "camo", "hide", "laser", "brawl", "pool", "rail", "mb", "pr", "team", "cara", "race", "ball", "flip", "crowd", "climb"].map(p => p + ".html"), STAY = ["play.html", "price.html", "camo.html", "hide.html", "laser.html"];   // هذه غرفها تعيش عند صاحبها فقط
  const ok = r => !!r && PAGES.includes(r.p) && /^[A-Z0-9]{4,10}$/.test(r.c) && typeof r.id === "string" && Date.now() - r.at < LIFE && Date.now() >= r.at - 6e4;
  const last = () => { const r = ls(KEY); return ok(r) ? r : null; }, L = (() => { const l = ls("kh-lang") || (navigator.language || "ar").slice(0, 2), i = ["ar", "en", "fr", "es", "tr"].indexOf(l); return i < 0 ? 1 : i; })();
  const W = {go: ["بنرجّعك للعبة...", "Taking you back to the game...", "On te ramène au jeu...", "Volviendo a la partida...", "Oyuna geri dönülüyor..."], ho: ["بنفتح غرفتك من جديد...", "Reopening your room...", "On rouvre ta salle...", "Reabriendo tu sala...", "Odan yeniden açılıyor..."], sl: ["نفس اسمك ونقاطك، ثواني بس", "Same name, same points", "Même nom, mêmes points", "Mismo nombre, mismos puntos", "Aynı isim, aynı puanlar"], x: ["إلغاء", "Cancel", "Annuler", "Cancelar", "Vazgeç"], no: ["الغرفة مش شغالة هلأ. جرّب «ادخل» بعد شوي", "The room isn't open right now. Try Join again soon", "La salle n'est pas ouverte. Réessaie bientôt", "La sala no está abierta. Intenta de nuevo pronto", "Oda şu an açık değil. Birazdan tekrar dene"], re: ["رجعت غرفتك! بنكمّل أول ما يرجعوا", "Your room is back! We continue when everyone returns", "Ta salle est de retour ! On reprend dès leur retour", "¡Tu sala volvió! Seguimos cuando regresen", "Odan geri geldi! Herkes dönünce devam"], rl: ["رجعت غرفتك! اكبس ابدأ لما يرجعوا", "Your room is back! Press start when they return", "Ta salle est de retour ! Lance quand ils reviennent", "¡Tu sala volvió! Empieza cuando regresen", "Odan geri geldi! Dönünce başlat"]}, w = k => W[k][L];
  // الكود كما يكتبه الناس: مسافات، أرقام عربية، حرف O بدل الصفر، أو الرابط كله
  const clean = s => { s = String(s || ""); if (s.includes("#")) s = s.split("#").pop(); return s.replace(/[٠-٩۰-۹]/g, d => d.charCodeAt(0) & 15).toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/O/g, "0").replace(/I/g, "1"); };
  const where = c => { const n = c.length; if (n === 6) return (/^00/.test(c) ? "crowd" : /^01/.test(c) ? "flip" : /^20/.test(c) ? "climb" : /^10/.test(c) ? "ball" : /^11/.test(c) ? "race" : c[0] === "1" ? "rail" : c[0] === "0" ? "pool" : /^L1/.test(c) ? "mb" : /^L0/.test(c) ? "pr" : /^L[2-9]/.test(c) ? "team" : c[0] === "L" ? "cara" : "laser") + ".html"; return ({4: "play", 5: "price", 7: "party", 8: "hide", 9: "camo", 10: "brawl"}[n] || "") && {4: "play", 5: "price", 7: "party", 8: "hide", 9: "camo", 10: "brawl"}[n] + ".html"; };
  const api = {clean, where, last, drop: () => { ls(KEY, null); ls("kh-snap", null); ss("kh-in", null); }, as() {}, claim: () => false, save() {}, had: () => ({}), fresh() {}}; if (!PAGES.includes(page)) { ss("kh-in", null); addEventListener("pageshow", () => ss("kh-in", null)); return api; }   // الرئيسية المحفوظة بزر الرجوع تنسى الغرفة أيضاً، فنختار أي لعبة

  // ====== قبل اللعبة: هل هذا لاعب راجع؟ ======
  const tab = ss("kh-tab") || Math.random().toString(36).slice(2); ss("kh-tab", tab);
  const go0 = !!ss("kh-go"); ss("kh-go", null); const typed = clean(location.hash), auto0 = !!ss("auto"), hop0 = !!ss("kh-hop");
  if (typed && !auto0 && !hop0 && where(typed) && where(typed) !== page) { location.replace(where(typed) + "#" + typed); return api; }
  if (typed && where(typed) && typed !== location.hash.slice(1)) history.replaceState(null, "", location.pathname + location.search + "#" + typed);
  // مسح باركود غرفة ثانية والصفحة مفتوحة: المتصفح يغيّر آخر الرابط فقط، فندخلها نحن
  addEventListener("hashchange", () => { const c = clean(location.hash); if (where(c) && c !== get(() => code)) { get(() => Exit.set(() => false)); location.reload(); } });
  let old = [], want = "", rec = last(); const hash = () => location.hash.slice(1).toUpperCase(), hop = get(() => JSON.parse(ss("kh-hop"))), re = get(() => JSON.parse(ss("kh-rehost"))); ss("kh-rehost", null);
  const home = r => r.p + (r.p === "play.html" ? "?g=" + r.k : r.k === "surv" ? "?m=surv" : r.p === "race.html" || r.p === "crowd.html" ? "?g=" + r.k : "");
  if (hop && hop.p === page) old = (Array.isArray(hop.old) ? hop.old : []).map(i => String(i).split("-")[2]).filter(Boolean);
  else if (re && re.p === page && ok(re)) { rec = re; old = re.old || []; want = "host"; ss("id", re.id); }
  else if (rec && !ss("auto")) {
    const h = hash(), Q = new URLSearchParams(location.search), g0 = Q.get("g") || (page === "party.html" ? Q.get("m") === "surv" ? "surv" : "haysa" : ""), same = !g0 || g0 === rec.k || Q.has("r"), here = rec.p === page && (h === rec.c || !h && same && ss("kh-in") === rec.c), moved = h && h !== rec.c && (rec.old || []).includes(h), busy = rec.up && rec.tab !== tab && Date.now() - rec.at < 2500;   // مفتوحة الآن بصفحة ثانية
    // صفحة انهارت قبل لحظة تبدو كأنها ما زالت مفتوحة: ننتظر قليلاً، فإن لم تتحرك نرجع مكانها
    if (busy && (here || moved)) { const a = rec.at; setTimeout(() => { const r = last(); if (r && r.at === a && !get(() => S) && !get(() => peer)) location.reload(); }, 2700); }
    if (!busy && (here || moved)) {
      ss("id", rec.id); old = rec.old || [];
      if (moved) { ss("kh-in", rec.c); if (rec.p === page) { history.replaceState(null, "", home(rec) + "#" + rec.c); want = "join"; } else location.replace(home(rec) + "#" + rec.c); } else want = "join";
      if (want && rec.h && (STAY.includes(page) || !rec.o)) { want = "host"; history.replaceState(null, "", home(rec)); } else if (want && !h) history.replaceState(null, "", home(rec) + "#" + rec.c);
    }
  }

  // ====== أثناء اللعب: نتذكر الغرفة كل ثانية ======
  const inRoom = () => get(() => S) && get(() => peer && !peer.destroyed) && !get(() => solo) && !get(() => pub) && /^[A-Z0-9]{4,10}$/.test(get(() => code) || ""), key = () => page === "play.html" ? get(() => gid || S.game) : page === "party.html" ? get(() => (isHost ? G.mode === "surv" : S.sv)) ? "surv" : "haysa" : page === "race.html" || page === "crowd.html" ? get(() => G.mode) : page.replace(".html", "");
  function note(up) {
    if (!inRoom()) return; const k = key(), g = get(() => Hop.L.find(x => x[0] === k)) || [], h = get(() => isHost) === true, c = get(() => code);
    if (get(() => Hop.leaving)) return; const r0 = h ? null : last(); if (r0 && r0.h && r0.up && r0.tab !== tab && Date.now() - r0.at < 2500) return ss("kh-in", c);   // صفحة صاحب الغرفة مفتوحة بنفس المتصفح: لا نمحو سجلها
    ls(KEY, {p: page, k, c, g: get(() => S.g) || 0, id: get(() => myId), n: get(() => myName) || "", h, o: get(() => S.players.filter(p => p.on && !p.bot && p.id !== myId).length) || 0, i: g[3] || "🎮", t: g[6] ? g[6][L] || g[6][0] : "", old: [...new Set(old)].filter(x => x !== c).slice(-6), at: Date.now(), tab, up}); ss("kh-in", c);
    if (h && !back) { keepAll(); const s = snap(); if (s) ls("kh-snap", {c, at: Date.now(), ...s}); }
  }
  setInterval(() => note(1), 1000); addEventListener("pagehide", () => { note(0); if (STAY.includes(page) && inRoom() && get(() => isHost)) get(() => conns.forEach((_, c) => c.close())); });   // نخبر الباقين فوراً حتى يبدأوا بالرجوع document.addEventListener("visibilitychange", () => note(1));

  // ====== عند صاحب الغرفة: نقاط من خرج تبقى محفوظة له ======
  const bank = new Map(), PART = ["star", "ko", "rk", "pts", "score", "c"], real = () => get(() => players.filter(p => !p.bot && !p.kicked)) || [];
  function keepAll(l) { (l || real()).forEach(p => { if (!p.bot && !p.kicked) bank.set(p.id, {name: p.name, ...PART.reduce((o, k) => { if (p[k] != null) o[k] = p[k]; return o; }, {})}); }); }
  api.save = keepAll; api.fresh = () => bank.clear(); api.had = (id, ...ks) => { const b = bank.get(id), o = {}; if (b) ks.forEach(k => { if (b[k] != null) o[k] = b[k]; }); return o; };
  // رجع من متصفح ثاني بنفس الاسم، ومكانه القديم فاضي: نعطيه مكانه
  api.claim = (m, c) => { const id = String(m.id).slice(0, 30), nm = String(m.name || "").slice(0, 15).trim(); if (m.as || !nm || nm === "؟" || bank.has(id) || real().some(p => p.id === id)) return false; const on = new Set(real().filter(p => p.on).map(p => p.id)), q = real().filter(p => !p.on && p.name === nm).map(p => p.id).concat([...bank].filter(([i, b]) => b.name === nm).map(([i]) => i)).find(i => !on.has(i) && i !== get(() => myId)); if (!q || real().some(p => p.on && p.name === nm)) return false; c.send({as: q}); return true; };
  api.as = id => { if (typeof id !== "string" || id.length > 30 || get(() => isHost)) return; const c = get(() => code), r = {p: page, k: key(), c, g: 0, id, n: get(() => myName) || "", h: false, o: 1, old, at: Date.now(), tab, up: 0}; ss("kh-go", "1"); ss("id", id); ss("kh-in", c); ls(KEY, r); get(() => Exit.set(() => false)); location.replace(location.pathname + location.search + "#" + c); location.reload(); };

  // ====== نسخة من حالة اللعبة عند صاحبها، لتكمل إذا انقطع هو ======
  const pl = ks => real().map(p => { const o = {id: p.id, name: p.name, on: p.on}; ks.forEach(k => { if (p[k] !== undefined) o[k] = p[k]; }); return o; }), cut = (o, ks) => ks.reduce((r, k) => { r[k] = o[k]; return r; }, {});
  // نحفظ القوائم والمجموعات أيضاً، ونزيح المواعيد بقدر وقت الغياب
  const pack = o => JSON.stringify(o, function (k, v) { if (typeof v === "function") throw Error("fn"); return v instanceof Map ? {$m: [...v]} : v instanceof Set ? {$s: [...v]} : v; }), unpack = (t, dt) => JSON.parse(t, (k, v) => v && v.$m ? new Map(v.$m) : v && v.$s ? new Set(v.$s) : typeof v === "number" && v > 16e11 && v < 3e12 ? v + dt : v);
  const SNAP = {
    "play.html": {mid: ["play", "vote", "pick", "ready", "reveal"], save: () => { const mod = !!Mod.get(gid); return {ph: G.phase, k: gid, mod, G: mod ? null : G, all: mod && G.phase !== "lobby" && G.phase !== "end" ? pack({G, R, P: players.filter(p => !p.kicked)}) : null, pl: pl(["score", "miss", "tm"])}; }, able: s => s.k === gid && (s.all || !s.mod && s.G),
      async go(s) {
        if (s.all) { const o = unpack(s.all, Date.now() - s.at), on = new Set(players.filter(p => p.on).map(p => p.id)), more = players.filter(p => !o.P.some(q => q.id === p.id)); players = o.P.concat(more); players.forEach(p => { p.on = on.has(p.id); }); G = o.G; R = o.R; return push(); }   // ألعاب الأدوار: نكمل من نفس الحركة
        await Promise.race([Bank.load(), new Promise(r => setTimeout(r, 5000))]); if (G.phase !== "lobby") return; G = {...s.G, nx: 0, tile: null, over: false}; if (["play", "vote"].includes(s.ph)) G.round = Math.max(0, G.round - 1); R = null; next(); }, min: () => GAMES[gid].min},
    "price.html": {mid: ["guess", "reveal"], save: () => ({ph: G.phase, pl: pl(["score", "bias", "n"]), x: {deck, round: G.round, MKT, CAT, ROUNDS, SECONDS}}), able: s => s.x.deck.length, go(s) { ({deck, MKT, CAT, ROUNDS, SECONDS} = s.x); G.round = Math.max(0, s.x.round - (s.ph === "guess" ? 1 : 0)); next(); }},
    "camo.html": {mid: ["hide", "col", "hunt", "res"], save: () => ({ph: G.phase, pl: pl(["pts", "c"]), x: cut(G, ["r", "n", "sec", "fill", "mode", "map"])}), able: () => true, async go(s) { if (!await gfx() || G.phase !== "lobby") return; Object.assign(G, s.x); if (s.ph !== "res") G.r = Math.max(0, G.r - 1); G.phase = "res"; round(); }},
    "hide.html": {mid: ["hide", "col", "hunt", "res"], save: () => ({ph: G.phase, pl: pl(["pts", "c"]), x: cut(G, ["r", "n", "sec", "role"])}), able: () => true, go(s) { Object.assign(G, s.x); if (s.ph !== "res") G.r = Math.max(0, G.r - 1); order = players.map(p => p.id); round(); }},
    "laser.html": {mid: ["count", "play"], save: () => ({ph: G.phase, pl: pl(["k", "d", "hp", "w", "sig", "col"]), x: {mins: G.mins, left: G.end - Date.now()}}), able: s => s.x.left > 3000, go(s) { G.mins = s.x.mins; G.phase = "play"; G.end = Date.now() + (s.ph === "play" ? s.x.left : G.mins * 6e4); players.forEach(p => { p.hp = 100; p.dead = 0; p.inv = Date.now() + 3000; }); push(); }, make: p => ({...fresh(p.id, p.name), pct: 100})}
  }, snap = () => SNAP[page] && get(() => SNAP[page].save());
  let back = false;   // نرجّع الآن، فلا نكتب فوق النسخة
  function restore(s) {
    const A = SNAP[page]; if (!A || !s || s.c !== code || Date.now() - s.at > LIFE) return; const mine = s.pl.find(p => p.id === myId), n = s.pl.filter(p => p.on).length;
    s.pl.forEach(p => { const q = players.find(q => q.id === p.id), {on, name, ...d} = p; if (q) Object.assign(q, d); else players.push({...(A.make ? A.make(p) : {pts: 0, add: 0, score: 0}), ...p, on: false}); }); if (!mine) return push();
    keepAll(); push(); const go = (A.mid.includes(s.ph) || s.all) && get(() => A.able(s)); msg(w(go ? "re" : "rl")); if (!go) return;
    const t0 = Date.now(), min = A.min ? A.min() : 2, t = setInterval(() => { const on = players.filter(p => p.on && !p.bot).length, d = Date.now() - t0; if (G.phase !== "lobby" || d > 12e4) { clearInterval(t); msg(""); return; } if (on >= n && on >= min && d > 1500 || on >= min && d > 25000) { clearInterval(t); msg(""); A.go(s); } }, 400);
  }

  // ====== الرجوع نفسه ======
  const cover = k => { let d = document.getElementById("bkc"); if (!d) { d = document.createElement("div"); d.id = "bkc"; d.setAttribute("role", "status"); d.style.cssText = "position:fixed;top:0;right:0;bottom:0;left:0;z-index:60;background:#0f3d3e;color:#fff;display:flex;align-items:center;justify-content:center;text-align:center"; document.body.appendChild(d); } d.innerHTML = `<div><div style="font-size:70px;line-height:1.2">${rec.i || "🎮"}</div><p style="font:400 29px/1.3 Lalezar,system-ui;color:#ffd166;margin:8px 16px">${w(k)}</p><p style="font-size:15px;color:#cfe3de;margin:0 16px 22px">${w("sl")}</p><button type="button" style="width:auto;padding:10px 30px;font-size:16px;margin:0 auto">${w("x")}</button></div>`; d.querySelector("button").onclick = () => { ss("kh-in", null); location.replace("./"); }; }, uncover = () => { const d = document.getElementById("bkc"); if (d) d.remove(); };
  const name = () => { const e = document.getElementById("name"); if (e) e.value = rec.n || e.value || "؟"; }, btn = i => { const b = document.getElementById(i); return b && !b.disabled ? b : null; };
  function rehost() { ss("kh-rehost", JSON.stringify({...rec, at: Date.now()})); location.replace(home(rec) + (home(rec).includes("?") ? "&" : "?") + "r=" + Date.now().toString(36)); }
  function join() {
    cover("go"); const t0 = Date.now(), LIM = rec.h ? 24000 : 45000; let n = 0, at = 0, shown = page !== "laser.html";
    const t = setInterval(() => {
      const d = Date.now() - t0; if (get(() => S)) { clearInterval(t); get(() => msg("")); return uncover(); } if (!shown && d > 2000) { shown = true; uncover(); }   // الليزر يطلب الكاميرا أولاً
      if (d > LIM) { clearInterval(t); if (rec.h) return rehost(); uncover(); get(() => msg(w("no"))); return; }
      if (!window.Peer) return; const b = btn("join");
      if (b && Date.now() - at > 1200) { name(); b.click(); at = Date.now(); const g = n++ % 2 ? 0 : (rec.g || 0) + (rec.h ? 1 : 0); get(() => { joinG = g; }); if (page === "party.html") get(() => { tries = g % 3; }); }
      else if (!b && Date.now() - at > 7500) { at = Date.now(); get(() => { joinG = (joinG + 1) % 4; }); }   // باب لا يجيب: نجرّب الذي بعده
    }, 300);
  }
  // رقم الغرفة قد يبقى محجوزاً دقيقة بعد انقطاع مفاجئ، فننتظر حتى يفرغ ثم نفتحها
  function open() {
    cover("ho"); back = true; const t0 = Date.now(), s = ls("kh-snap"), id = (get(() => PRE) || get(() => GM.PRE)) + rec.c, h0 = window.HopCode; let uses = 0; window.HopCode = () => h0 && h0() || (uses++ < 8 ? rec.c : "");
    const fail = () => { back = false; uncover(); get(() => msg(w("no"))); }, make = () => { const b = btn("make"); if (!b) return fail(); name(); b.click(); if (page === "laser.html") setTimeout(uncover, 1500); const t1 = Date.now(), t = setInterval(() => { if (get(() => isHost && S)) { clearInterval(t); uncover(); get(() => restore(s)); back = false; note(1); } else if (Date.now() - t1 > 30000) { clearInterval(t); fail(); } }, 100); };
    (function knock() { if (!window.Peer) return setTimeout(knock, 400); if (Date.now() - t0 > 80000) return fail(); const K = window.RealPeer || window.Peer, p = new K(id); let done = false; const end = (f, ms) => { if (done) return; done = true; clearTimeout(x); try { p.destroy(); } catch (e) {} setTimeout(f, ms); }, x = setTimeout(() => end(knock, 500), 9000); p.on("open", () => end(make, 350)); p.on("error", () => end(knock, 2500)); })();
  }
  addEventListener("DOMContentLoaded", () => {
    const K = get(() => Kick); if (K) { const g0 = K.got; K.got = m => { const r = g0(m); if (r) api.drop(); return r; }; }
    if (want) setTimeout(want === "host" ? open : join, 60);
    // فتح الباركود واسمه محفوظ عندنا: يدخل الغرفة مباشرة بدون أي ضغطة. الليزر يحتاج ضغطة للكاميرا
    else if (typed && where(typed) === page && !auto0 && !hop0 && page !== "laser.html" && (go0 || !(rec && rec.c === typed)) && ls("kh-name")) { const t0 = Date.now(), t = setInterval(() => { if (Date.now() - t0 > 12000 || get(() => S) || get(() => peer)) return clearInterval(t); const b = btn("join"), e = document.getElementById("name"); if (!b || !e || !window.Peer) return; clearInterval(t); if (!e.value) e.value = ls("kh-name"); b.click(); }, 60); }
  });
  return api;
})();
