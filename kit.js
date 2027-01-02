// ====== غرف مشتركة للألعاب الجديدة: دخول، عشوائي، مايك، طرد، واستلام الغرفة إذا طلع صاحبها. كل لعبة تعطي GM ======
const $ = id => document.getElementById(id), V = $("view"), esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";"), one = a => a[Math.floor(Math.random() * a.length)];
const load = k => { try { return JSON.parse(localStorage.getItem("kh-" + k)); } catch (e) { return null; } }, keep = (k, v) => { try { localStorage.setItem("kh-" + k, JSON.stringify(v)); } catch (e) {} }, msg = t => { $("msg").textContent = t ? tr(t) : ""; }, cl = (v, a, b) => v < a ? a : v > b ? b : v, now = () => performance.now();
const ABC = "ABCDEFGHJKMNPQRSTUVWXYZ23456789", EMO = ["👏", "😂", "😱", "🔥", "👉"];
let myId; try { myId = sessionStorage.getItem("id") || Math.random().toString(36).slice(2); sessionStorage.setItem("id", myId); } catch (e) { myId = Math.random().toString(36).slice(2); }
let offP = 0, peer = null, conn = null, retry = null, isHost = false, solo = false, pub = false, code = "", myName = "", S = null, conns = new Map(), players = [], off = 0, best = 1e9, playing = false;
const G = {phase: "lobby"}, BUSY = () => G.phase !== "lobby" && G.phase !== "end";
const NA = "الأسد النمر الصقر الجمل الحصان الفهد الدب الثعلب البطريق الأرنب القط الذئب النسر الدلفين الغزال الكنغر".split(" "), NB = "السريع الذكي الضاحك الهادئ النشيط الشجاع الطائر الجائع النعسان المحظوظ الأزرق الذهبي الفضولي الغامض اللطيف الخارق".split(" "), nick = id => { let h = 7; for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0; return NA[h % 16] + " " + NB[(h >>> 4) % 16]; };
const freeC = () => { const u = new Set(players.map(p => p.c)); for (let i = 0; i < GM.MAX; i++) if (!u.has(i)) return i; return 0; }, mkP = (id, name) => Object.assign({id, name, on: true, c: freeC()}, GM.mkP ? GM.mkP() : {}), real = () => players.filter(p => p.on);
const send = o => { if (conn && conn.open) conn.send(o); }, cast = o => conns.forEach((_, c) => { if (c.open) c.send(o); });
const view = () => { const o = {phase: G.phase, pub, solo, go: G.go ? Math.max(0, G.go - now()) : 0, hn: now(), h: myId, g: rg, players: players.map(({offAt, kicked, ...p}) => p)}; GM.KEEP.forEach(k => { o[k] = G[k]; }); return o; };
function push() { if (!isHost) return; const s = view(); cast({s}); render(s); }
function render(s) { S = s; if (!isHost && s.hn && best > 1e8) off = s.hn - now(); if (s.phase === "lobby") return lobby(s); lobK = ""; GM.render(s); }
// ساعة مشتركة: نقيس فرق الوقت عن صاحب الغرفة ونثق بأسرع قياس
function sync(m) { const t = now(), rtt = t - m.hb; if (!(rtt >= 0 && rtt < 5000)) return; const o = m.h + rtt / 2 - t; if (rtt < best * 1.15 + 4) { off = best > 1e8 ? o : off + (o - off) * .5; best = Math.min(best, rtt); } best += .4; }


// ====== الغرفة ======
let rg = 0, heard = Date.now(), lostAt = 0, claiming = false, tries = 0, beatAt = Date.now(), joinG = 0, tryAt = 0; const roomId = g => GM.PRE + code + (g ? "-" + g : ""), saw = new Map();
function host() {
  msg("لحظة من فضلك..."); code = window.HopCode && HopCode() || GM.code(); rg = 0; const p = peer = new Peer(GM.PRE + code); Voice.hook(p);
  p.on("open", () => { msg(""); if (isHost || p !== peer) return; isHost = true; G.phase = "lobby"; players = [mkP(myId, myName)]; push(); Voice.sync(); }); serve();
  p.on("error", e => { if (p !== peer || e.type === "peer-unavailable") return; if (e.type === "unavailable-id") { if (isHost) return rejoin(); p.destroy(); return host(); } msg("مشكلة في الاتصال: " + e.type); if (!isHost) V.querySelectorAll("button").forEach(b => { b.disabled = false; }); });
}
function serve() { const p0 = peer; p0.on("connection", c => { c.on("data", m => { if (p0 === peer) fromGuest(c, m); }); c.on("close", () => drop(c, p0)); }); p0.on("disconnected", () => setTimeout(() => { if (peer === p0 && !p0.destroyed && p0.disconnected) p0.reconnect(); }, 1000)); }
function drop(c, p0) { const id = conns.get(c); conns.delete(c); saw.delete(c); if (!id || p0 !== peer || [...conns.values()].includes(id)) return; gone(id); }
function gone(id) { const p = players.find(p => p.id === id); if (p) { p.on = false; p.offAt = Date.now(); } if (G.phase === "lobby" || G.phase === "end" && p && p.kicked) players = players.filter(p => p.on);  if (GM.gone) GM.gone(id); push(); Voice.sync(); }
Kick.after = id => { conns.forEach((i, c) => { if (i === id) conns.delete(c); }); gone(id); };
function fromGuest(c, m) {
  if (!m || typeof m !== "object") return; saw.set(c, Date.now());
  if (m.t === "join") {
    if (!pub && Kick.refuse(m, c)) return; const id = String(m.id).slice(0, 30); let p = players.find(p => p.id === id); if (p && p.kicked) return; if (pub && id === myId) return c.send({full: 1}); conns.forEach((i, o) => { if (i === id && o !== c) { conns.delete(o); try { o.send({dup: 1}); } catch (e) {} setTimeout(() => o.close(), 400); } });
    const nm = pub ? nick(id) : String(m.name || "؟").slice(0, 15); if (p) p.on = true; else { if (!BUSY()) players = players.filter(p => p.on); if (players.length >= GM.MAX) { const k = players.findIndex(p => !p.on); if (k < 0) return c.send({full: 1}); players.splice(k, 1); } p = mkP(id, nm); players.push(p); } if (GM.joined) GM.joined(p);
    conns.set(c, id); push(); return Voice.sync();
  }
  const id = conns.get(c); if (!id) return; if (m.t === "p") return c.send({hb: m.c, h: now()}); if (m.t === "vo") return Voice.set(id, m.on === true); if (m.t === "e" && EMO[m.k]) { if (Date.now() - (c.emo || 0) < 500) return; c.emo = Date.now(); return react(id, m.k | 0); } GM.fromGuest(id, m, c);
}
function react(id, k) { conns.forEach((_, c) => { if (c.open) c.send({e: [id, k]}); }); fly(id, k); }
function guest() {
  msg("جارٍ دخول الغرفة..."); joinG = 0; const p = peer = new Peer(); if (!pub) Voice.hook(p); p.on("open", connect); p.on("disconnected", () => setTimeout(() => { if (p === peer && !p.destroyed && p.disconnected) p.reconnect(); }, 700));
  p.on("error", e => { if (p !== peer) return; if (e.type === "peer-unavailable") { if (!S) msg("صاحب الغرفة مش متصل هلأ، بننتظره..."); if (!S && (p.k = (p.k || 0) + 1, joinG = [0, 1, 0, 2, 0, 3][p.k % 6], p.born ? Date.now() - p.born > 24000 : p.k > 5)) { p.destroy(); clearInterval(retry); home(); return msg("لم نجد الغرفة، تأكد أن صاحبها ما زال فاتحاً الصفحة"); } const c = conn; conn = null; if (c) c.close(); return setTimeout(connect, S ? 500 : 50); } msg("مشكلة في الاتصال، نحاول مرة أخرى..."); }); clearInterval(retry); retry = setInterval(() => { if ((!conn || !conn.open) && Date.now() - tryAt > 7000) connect(); }, 1000);
}
const hello = c => { msg(""); heard = Date.now(); c.send({t: "join", id: myId, name: pub ? "" : myName, dev: Kick.dev}); };
function connect() {
  if (conn && conn.open || claiming || isHost || !peer || peer.destroyed) return; if (peer.disconnected) { try { peer.reconnect(); } catch (e) {} return; } if (conn) { const o = conn; conn = null; o.close(); } tryAt = Date.now(); const c = conn = peer.connect(roomId(S ? (S.g || 0) + tries++ % 2 : joinG), {reliable: true}); if (!c) return; c.on("open", () => { if (c !== conn) return c.close(); hello(c); if (!pub) Voice.tell(); });
  wire(c, () => { clearInterval(retry); Voice.quit(); peer.destroy(); S = null; leave(); home(); msg("الغرفة مكتملة"); }); c.on("close", () => { if (c === conn) { conn = null; S ? lose() : setTimeout(connect, 600); } });
}
function wire(c, isFull) { best = 1e9; c.on("data", m => { if (c !== conn || !m) return; heard = Date.now(); if (m.e) return fly(m.e[0], m.e[1]); if (m.hb) return sync(m); if (m.bye) { conn = null; c.close(); return lose(true); } if (m.dup) { clearInterval(retry); conn = null; Voice.quit(); S = null; leave(); peer.destroy(); home(); return msg("فتحت نفس اللعبة بصفحة ثانية، فكمّلنا هناك"); } if (!pub && Kick.got(m)) return leave(); if (m.full) return isFull(); if (m.vo) return Voice.got(m.vo); if (m.s) { if (lostAt) { lostAt = 0; msg(""); $("toast").className = ""; } return render(m.s); } GM.got(m); }); }
function lose(fast) { if (!S || isHost) return; if (!lostAt) { lostAt = Date.now() - (fast ? 3300 : 0); tries = fast ? 1 : 0; } msg("انقطع الاتصال، نحاول العودة..."); toast("انقطع الاتصال، نحاول العودة...", "", 9000); if (!fast) connect(); }
setInterval(() => {
  const n = Date.now(), slept = n - beatAt > 4000; beatAt = n; if (!S) return;
  if (isHost) { conns.forEach((_, c) => { if (!slept && n - (saw.get(c) || n) > 20000) { drop(c, peer); c.close(); } }); if (slept) saw.forEach((_, c) => saw.set(c, n)); if (S.phase !== "lobby" && !conns.size && !pub && n - probeAt > 4000) { probeAt = n; probe(); } return; }
  if (slept) { heard = Math.max(heard, n - 1500); if (lostAt) lostAt = n; return; } if (conn && conn.open) { if (n - pingAt > 1800) { pingAt = n; conn.send({t: "p", c: now()}); } if (n - heard > 13000) { const c = conn; conn = null; c.close(); lose(); } }
  if (!lostAt || claiming || conn && conn.open) return; const l = S.players.filter(p => p.on && p.id !== S.h), k = l.findIndex(p => p.id === myId); if (k >= 0 && n - lostAt > 3500 + k * 4500 && navigator.onLine !== false) return claim((S.g || 0) + 1); if (n - tryAt > 2600) connect();
}, 400); let pingAt = 0, probeAt = 0;
// صاحب الغرفة اختفى: لاعب من الباقين يستلمها من نفس الوضع بالضبط
function claim(g) {
  claiming = true; const p = new Peer(roomId(g)); let done = false; const stop = () => { if (done) return; done = true; clearTimeout(t); p.destroy(); claiming = false; lostAt = Date.now(); tries = 1; connect(); }, t = setTimeout(stop, 8000); p.on("error", stop);
  p.on("open", () => {
    if (done) return; if (conn && conn.open) return stop(); done = true; clearTimeout(t); clearInterval(retry); const old = peer; if (conn) { const c = conn; conn = null; c.close(); } peer = p; try { old.destroy(); } catch (e) {} isHost = true; claiming = false; rg = g; lostAt = 0; conns.clear(); serve(); if (!pub) Voice.hook(p);
    const s = S, n = Date.now(); for (const k of ["phase", ...GM.KEEP]) G[k] = s[k]; offP = off; off = 0; players = s.players.map(p => ({...p, on: p.id === myId, offAt: n})); if (G.phase === "lobby") players = players.filter(p => p.on); if (GM.adopt) GM.adopt(s); msg(""); push(); toast("طلع صاحب الغرفة، وصرت إنت صاحبها", "", 3500); if (!pub) { Voice.tell(); Voice.sync(); } else { finder(); F1.adopt(code); }
  });
}
function probe() { if (!peer || peer.destroyed || peer.disconnected) return; const c = peer.connect(roomId(rg + 1), {reliable: true}); if (!c) return; const t = setTimeout(() => c.close(), 3500); c.on("open", () => { clearTimeout(t); c.close(); rejoin(); }); }
function rejoin() { try { sessionStorage.setItem("auto", code + "|" + (rg + 1)); } catch (e) {} location.hash = code; location.reload(); }
addEventListener("pagehide", () => { if (isHost) { conns.forEach((_, c) => { try { if (c.open) c.send({bye: 1}); } catch (e) {} }); if (F1) F1.stop(); } });

// ====== لاعبون عشوائيون، حسب النمط المختار ======
let F1 = null, adHubs = []; function finder() {
  if (F1) return; const E = new TextEncoder(), D = new TextDecoder(), H = window.KhHub, top = "khm1/" + GM.KEY + "/open"; let sub = true; adHubs = H ? H.HUBS.slice(0, 2).map(u => H.Hub(u, (h, t, d) => { if (d.length < 200) { try { F1.hear(JSON.parse(D.decode(d))); } catch (e) {} } }, () => {})) : []; adHubs.forEach(h => h.sub(top));
  F1 = Net.Finder({pub: a => { const d = E.encode(JSON.stringify(a)); adHubs.forEach(h => h.pub(top, d)); }, n: () => isHost ? real().length : 0, g: () => rg, cap: () => GM.MAX, open: openPub, join: joinPub}); setInterval(() => { if (isHost) F1.tick(); if (sub !== F1.listen) { sub = F1.listen; adHubs.forEach(h => sub ? h.sub(top) : h.unsub(top)); } }, 250);
}
async function match() { pub = true; isHost = false; S = null; clearInterval(retry); if (conn) { const c = conn; conn = null; c.close(); } if (peer) peer.destroy(); peer = null; conns.clear(); lostAt = 0; msg("نبحث عن لاعبين..."); finder(); await F1.seek(); }
function joinPub(c0, g, sw) {
  return new Promise(res => { let done = false; const p = new Peer(), end = ok => { if (done) return; done = true; clearTimeout(t); if (!ok) p.destroy(); res(ok); }, t = setTimeout(() => end(false), 7500); p.on("error", () => end(false));
    p.on("open", () => { const c = p.connect(GM.PRE + c0 + (g ? "-" + g : ""), {reliable: true}); if (!c) return end(false); c.on("open", () => { if (done) return c.close(); if (sw && conns.size) { c.close(); return end(false); } c.send({t: "join", id: myId, name: ""}); }); c.on("close", () => end(false));
      c.on("data", m => { if (done || !m) return; if (m.full) return end(false); if (!m.s) return; if (sw && conns.size) { c.close(); return end(false); } const old = peer; isHost = false; players = []; code = c0; peer = p; conn = c; joinG = g; if (old) old.destroy(); heard = Date.now(); wire(c, () => match()); c.on("close", () => { if (c === conn) { conn = null; lose(); } }); p.on("disconnected", () => setTimeout(() => { if (p === peer && !p.destroyed && p.disconnected) p.reconnect(); }, 700)); p.on("error", e => { if (p === peer && e.type === "peer-unavailable") { const o = conn; conn = null; if (o) o.close(); setTimeout(connect, 500); } }); clearInterval(retry); retry = setInterval(() => { if (lostAt && Date.now() - lostAt > 25000 && !claiming) { lostAt = 0; leave(); match(); } }, 2000); msg(""); end(true); render(m.s); }); }); });
}
function openPub() { return new Promise(res => { const mk = () => { code = Array.from({length: 10}, () => one([...ABC])).join(""); rg = 0; const p = peer = new Peer(GM.PRE + code); let up = false; p.on("open", () => { if (up || p !== peer) return; up = true; isHost = true; Object.assign(G, {phase: "lobby", go: 0}, GM.PUB); players = [mkP(myId, nick(myId))]; msg(""); push(); res(code); }); p.on("error", e => { if (p !== peer || up) return; p.destroy(); msg("مشكلة في الاتصال، نحاول مرة أخرى..."); setTimeout(mk, e.type === "unavailable-id" ? 100 : 3000); }); serve(); }; mk(); }); }


setInterval(() => { if (!isHost || solo) return; const t = now(); if (G.phase === "lobby" && pub) { const n = real().length; if (n >= GM.MIN) { const w = n >= GM.MAX ? 3000 : GM.WAIT || 12000; if (!G.go || G.go - t > w) { G.go = t + w; push(); } else if (t > G.go) { G.go = 0; GM.begin(); } } else if (G.go) { G.go = 0; push(); } } }, 250);

// ====== الشاشات ======
const back = `<p class="links"><a href="./">كل الألعاب</a></p>`, link = () => location.origin + location.pathname + "#" + code;
function leave() { if (!playing) return; playing = false; $("arena").hidden = true; $("ovl").hidden = true; GM.leave(); }
function home() {
  leave(); Snd.mood("lobby"); const c = location.hash.slice(1).toUpperCase(), inv = GM.RX.test(c);
  V.innerHTML = `<div class="card">${GM.hero}${inv ? '<p class="sec">أصحابك ينتظرونك</p>' : `<button id="quick" class="hot">${GM.soloT}</button>${GM.soloX ? GM.soloX() : ""}`}<input id="name" maxlength="15" placeholder="اسمك" aria-label="اسمك" value="${esc(load("name") || "")}">${inv ? `<button id="join">ادخل الغرفة ${esc(c)}</button>` : `<button id="make">أنشئ غرفة لأصحابك</button><button id="rand" class="alt">العب مع ناس عشوائيين 🌐</button><div class="joinrow" style="margin-top:12px"><input id="cd" maxlength="90" placeholder="كود الغرفة" aria-label="كود الغرفة" autocapitalize="characters" autocomplete="off"><button id="jn" type="button">ادخل</button></div>`}</div>${inv || !GM.homeUI ? "" : `<div class="card">${GM.homeUI()}</div>`}<div class="card"><p class="sec">كيف بتنلعب</p><ol class="how">${GM.how.map(x => `<li>${x}</li>`).join("")}</ol></div>` + back; if (GM.homeWire) GM.homeWire();
  const go = f => () => { myName = $("name").value.trim(); if (!myName) return msg("اكتب اسمك أولاً"); if (!window.Peer) return msg("لم يتم تحميل مكتبة الاتصال، تأكد من الإنترنت وحدّث الصفحة"); keep("name", myName); V.querySelectorAll("button").forEach(b => { b.disabled = true; }); pub = solo = false; f(); };
  if ($("quick")) $("quick").onclick = () => { solo = isHost = true; pub = false; myName = $("name").value.trim() || tr("أنت"); players = []; players = [mkP(myId, myName)]; GM.begin(); }; if ($("make")) $("make").onclick = go(host); if ($("join")) $("join").onclick = go(() => { code = c; guest(); }); if ($("jn")) { $("jn").onclick = () => { const k = Back.clean($("cd").value), pg = Back.where(k); if (pg && pg !== location.pathname.split("/").pop()) return location.href = pg + "#" + k; if (!GM.RX.test(k)) return msg("هذا الكود مش لهاي اللعبة"); go(() => { code = k; guest(); })(); }; $("cd").onkeydown = e => { if (e.key === "Enter") $("jn").click(); }; }
  if ($("rand")) $("rand").onclick = () => { if (!window.Peer) return msg("لم يتم تحميل مكتبة الاتصال، تأكد من الإنترنت وحدّث الصفحة"); solo = false; V.querySelectorAll("button,input").forEach(b => { b.disabled = true; }); match(); };
}
function toHome() { solo = isHost = false; S = null; players = []; G.phase = "lobby"; home(); }
function toLobby() { players = players.filter(p => p.on); G.phase = "lobby"; G.go = 0; push(); }
let lobK = ""; function lobby(s) {
  leave(); Snd.mood("lobby"); const k = JSON.stringify([s.players.map(p => [p, Voice.has(p.id)]), GM.KEEP.map(k => s[k]), s.pub, !!s.go, s.h]); if (k === lobK && $("lb")) return; lobK = k; const h = isHost && !s.pub, n = s.players.length, few = n < GM.MIN;
  V.innerHTML = `<div class="card" id="lb">${s.pub ? '<p class="sec">🌐 لاعبين عشوائيين</p>' : `<p class="center">كود الغرفة</p><div class="code">${esc(code)}</div><img id="qri" alt="باركود الغرفة"><button id="share">أرسل الرابط عبر واتساب</button><button id="more" class="alt">نسخ الرابط</button>`}</div><div class="card"><p class="sec">${GM.icon} ${n} / ${GM.MAX}</p>${GM.rows ? GM.rows(s, h) : s.players.map(p => `<div class="row"><b><i class="sw" style="background:${GM.COL[p.c]}"></i><span data-raw>${esc(p.name)}</span>${p.id === myId ? " ⭐" : ""}${Voice.has(p.id) ? " 🎙️" : ""}${Kick.btn(p.id)}</b><span>${p.id === s.h ? "👑" : "جاهز"}</span></div>`).join("")}${s.pub ? `<p class="muted center">${s.go ? "المباراة بتبدأ هلأ!" : "ننتظر لاعب واحد"}</p>` : h ? `<button id="go" class="hot"${few ? " disabled" : ""}>${few ? "ننتظر لاعب واحد" : GM.goT}</button><p class="muted center">أبقِ صفحتك مفتوحة طوال اللعبة، لأن الغرفة تعمل من هاتفك</p>` : '<p class="muted center">ننتظر صاحب الغرفة ليبدأ</p>'}</div>${h && GM.lobUI ? `<div class="card">${GM.lobUI(s)}</div>` : ""}<p class="links"><a href="./">خروج</a></p>`;
  if ($("qri")) try { const q = qrcode(0, "M"); q.addData(link()); q.make(); $("qri").src = q.createDataURL(5, 0); } catch (e) { $("qri").remove(); } if ($("share")) { $("share").onclick = () => window.open("https://wa.me/?text=" + encodeURIComponent(tr(`تعال نلعب «${GM.name}»`) + " " + code + "\n" + link()), "_blank"); $("more").onclick = async () => { try { if (navigator.share) return await navigator.share({text: tr(`تعال نلعب «${GM.name}»`), url: link()}); await navigator.clipboard.writeText(link()); msg("تم النسخ، الصقه في أي تطبيق"); } catch (e) { if (e.name !== "AbortError") msg(link()); } }; }
  if (GM.lobWire) GM.lobWire(s, h); if (h) $("go").onclick = () => { if (real().length >= GM.MIN) GM.begin(); };
}

// ====== إطار اللعب ======
let toT = 0; function toast(t, sub, d = 2400) { if (!t) return; const b = $("toast"); b.innerHTML = esc(tr(t)) + (sub ? `<small>${esc(tr(sub))}</small>` : ""); b.className = "on"; clearTimeout(toT); toT = setTimeout(() => { b.className = ""; }, d); }
function fly(id, k) { if (!playing || !EMO[k]) return; if (GM.emote && GM.emote(id, EMO[k])) return; const d = document.createElement("div"), p = S.players.find(p => p.id === id); d.className = "fly"; d.innerHTML = EMO[k] + `<small>${esc(p ? p.name : "")}</small>`; d.style.left = 12 + Math.random() * 66 + "%"; $("arena").append(d); setTimeout(() => d.remove(), 2100); }
$("emw").innerHTML = EMO.map((e, i) => `<button type="button" data-e="${i}">${e}</button>`).join(""); let emAt = 0; $("em").onclick = () => { $("emw").hidden = !$("emw").hidden; }; $("emw").onclick = e => { const b = e.target.closest("[data-e]"); if (!b) return; $("emw").hidden = true; if (now() - emAt < 900) return; emAt = now(); const k = +b.dataset.e; solo || isHost ? react(myId, k) : send({t: "e", k}); };
$("qt").onclick = () => Exit.ask(() => location.replace("./")); Exit.set(() => playing || !!(S && !solo && S.players.length > 1), () => "ستخسر تقدمك في هذه اللعبة");
$("arena").addEventListener("contextmenu", e => e.preventDefault()); $("arena").addEventListener("touchmove", e => { if (!e.target.closest("#ovl, .cfx")) e.preventDefault(); }, {passive: false});
let wl = null; async function awake() { try { wl = await navigator.wakeLock.request("screen"); } catch (e) {} } document.addEventListener("visibilitychange", () => { if (!document.hidden && playing) awake(); });
function enter() { if (playing) return false; playing = true; $("arena").hidden = false; Snd.mood(GM.mood || "run"); awake(); return true; }
function boot() { home(); addEventListener("DOMContentLoaded", () => { let a = ""; try { a = sessionStorage.getItem("auto") || ""; sessionStorage.removeItem("auto"); } catch (e) {} if (!a || !window.Peer) return; myName = load("name") || "؟"; const [c, g] = a.split("|"); code = c; pub = c.length === 10; guest(); joinG = +g || 0; }); }
