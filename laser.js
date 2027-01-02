// ====== طاخ طيخ: ليزر بالكاميرا ======
// الكاميرا والذكاء يعملان داخل الهاتف فقط. لا تُرسل أي صورة لأحد، فقط «أصبت فلاناً».
const $ = id => document.getElementById(id), V = $("view");
const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const msg = t => { $("msg").textContent = t || ""; };
const load = k => { try { return JSON.parse(localStorage.getItem("kh-" + k)); } catch (e) { return null; } };
const keep = (k, v) => { try { localStorage.setItem("kh-" + k, JSON.stringify(v)); } catch (e) {} };
let myId; try { myId = sessionStorage.getItem("id") || Math.random().toString(36).slice(2); sessionStorage.setItem("id", myId); } catch (e) { myId = Math.random().toString(36).slice(2); }
const PRE = "khammen-l-", CDN = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0";
const GUNS = {
  b: {n: "مسدس", i: "متوازن", dmg: 20, gap: 260, mag: 12, rel: 1200, c: "255,110,45", mz: [.11, .08]},
  r: {n: "رشاش", i: "سريع", dmg: 9, gap: 105, mag: 30, rel: 1700, auto: 1, c: "40,225,205", mz: [.1, .07]},
  s: {n: "قنّاص", i: "بعيد وقوي", dmg: 55, gap: 1150, mag: 4, rel: 2100, zoom: 2.2, c: "185,115,255", mz: [.09, .12]}
};
let peer, isHost = false, solo = false, code = "", myName = "", conn = null, retry = null, S = null, endAt = 0;
let conns = new Map(), players = [], G = {phase: "lobby", mins: 3, end: 0};
let gun = GUNS[load("gun")] ? load("gun") : "b", ammo = GUNS[gun].mag, relEnd = 0, lastShot = 0, firing = false;

// ====== الأصوات ======
const Sfx = (() => {
  let c, out, rev;
  const on = () => {
    if (!c) {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return; c = new A(); out = c.createGain(); const k = c.createDynamicsCompressor(); k.threshold.value = -14; out.connect(k).connect(c.destination);
      rev = c.createConvolver(); const n = c.sampleRate * .7, b = c.createBuffer(2, n, c.sampleRate); for (let h = 0; h < 2; h++) { const d = b.getChannelData(h); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3.2; } rev.buffer = b; const g = c.createGain(); g.gain.value = .22; out.connect(rev).connect(g).connect(k);
    }
    if (c.state !== "running") c.resume().catch(() => {});
  };
  const quiet = () => { try { return localStorage.getItem("mute") === "1"; } catch (e) { return false; } };
  const tone = (t, d, a, b, w, v) => { const o = c.createOscillator(), g = c.createGain(), T = c.currentTime + t; o.type = w; o.frequency.setValueAtTime(a, T); o.frequency.exponentialRampToValueAtTime(b, T + d); g.gain.setValueAtTime(v, T); g.gain.exponentialRampToValueAtTime(.001, T + d); o.connect(g).connect(out); o.start(T); o.stop(T + d); };
  const nz = (t, d, f, v, q = 1) => { const n = Math.ceil(c.sampleRate * d), b = c.createBuffer(1, n, c.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2; const s = c.createBufferSource(), l = c.createBiquadFilter(), g = c.createGain(); s.buffer = b; l.type = "bandpass"; l.frequency.value = f; l.Q.value = q; g.gain.value = v; s.connect(l).connect(g).connect(out); s.start(c.currentTime + t); };
  const P = {
    b() { nz(0, .07, 3200, .9); tone(0, .17, 1500, 160, "sawtooth", .3); tone(0, .12, 160, 45, "sine", .8); },
    r() { nz(0, .04, 4200, .6); tone(0, .09, 1900, 320, "square", .13); tone(0, .06, 190, 60, "sine", .5); },
    s() { nz(0, .16, 1500, 1.2); tone(0, .5, 2400, 70, "sawtooth", .34); tone(0, .35, 130, 32, "sine", 1); nz(.12, .5, 500, .4); },
    empty() { nz(0, .03, 2600, .5, 4); }, rel() { nz(0, .05, 1300, .8, 3); nz(.22, .04, 2100, .6, 3); }, full() { nz(0, .05, 900, .9, 3); tone(.03, .14, 420, 940, "triangle", .25); },
    hit() { tone(0, .07, 1250, 1250, "square", .16); tone(.05, .1, 1800, 1800, "square", .13); }, head() { [1320, 1760, 2640].forEach((f, i) => tone(i * .05, .2, f, f, "triangle", .3)); },
    ouch() { nz(0, .2, 260, 1.4); tone(0, .28, 210, 55, "sawtooth", .5); }, kill() { [523, 659, 784, 1047].forEach((f, i) => tone(i * .08, .26, f, f, "square", .14)); }, dead() { tone(0, .9, 420, 48, "sawtooth", .4); nz(0, .6, 320, .8); },
    beep() { tone(0, .12, 660, 660, "square", .16); }, go() { tone(0, .45, 990, 990, "square", .2); }, up() { tone(0, .3, 300, 1200, "triangle", .3); }, boom() { nz(0, .55, 380, 1.6); tone(0, .4, 170, 34, "sine", 1); }, warn() { tone(0, .1, 880, 440, "square", .1); }
  };
  return {on, play: k => { try { if (c && !quiet()) { out.gain.value = Snd.cur().s; P[k](); } } catch (e) {} }};
})();

// ====== الكاميرا والتعرف على الأشخاص ======
const cam = $("cam"), eye = document.createElement("canvas"); eye.width = eye.height = 320; const ex = eye.getContext("2d", {willReadFrequently: true});
let stream = null, ai = null, aiPct = 0, aiErr = "", aiTry = 0, aiLoading = null, last = {t: 0, box: null, all: []}, cost = 60, gyro = null;
async function camera() {
  if (stream && stream.active) return true;
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { msg("المتصفح لا يسمح بالكاميرا. افتح الرابط من كروم أو سفاري"); return false; }
  try {
    stream = await navigator.mediaDevices.getUserMedia({audio: false, video: {facingMode: {ideal: "environment"}, width: {ideal: 1280}, height: {ideal: 720}, frameRate: {ideal: 30}}});
    cam.srcObject = stream; await cam.play().catch(() => {}); return true;
  } catch (e) { msg(e.name === "NotAllowedError" ? "اسمح للموقع باستخدام الكاميرا ثم جرّب مرة أخرى" : "لم نجد كاميرا تعمل على هذا الجهاز"); return false; }
}
function motion() {   // يُطلب من ضغطة زر مباشرة، كما يشترط الآيفون
  const D = window.DeviceOrientationEvent; if (!D) return; const go = () => addEventListener("deviceorientation", e => { if (e.alpha != null) gyro = e; });
  if (D.requestPermission) D.requestPermission().then(r => r === "granted" && go()).catch(() => {}); else go();
}
function brain() {
  if (aiLoading) return aiLoading; aiErr = "";
  return aiLoading = (async () => {
    const mod = import(CDN + "/vision_bundle.mjs" + (aiTry ? "?t=" + aiTry : "")); mod.catch(() => {}); const res = await fetch("laser/person.tflite"); if (!res.ok) throw Error("model");
    const total = 4602795, rd = res.body.getReader(), parts = []; let got = 0;
    for (;;) { const {done, value} = await rd.read(); if (done) break; parts.push(value); got += value.length; aiPct = Math.min(70, Math.round(70 * got / total)); progress(); }
    const buf = new Uint8Array(got); let o = 0; parts.forEach(p => { buf.set(p, o); o += p.length; });
    const {ObjectDetector, FilesetResolver} = await mod; aiPct = 75; progress(); const fs = await FilesetResolver.forVisionTasks(CDN + "/wasm"); aiPct = 85; progress();
    const make = delegate => ObjectDetector.createFromOptions(fs, {baseOptions: {modelAssetBuffer: buf.slice(), delegate}, runningMode: "IMAGE", scoreThreshold: .33, maxResults: 8, categoryAllowlist: ["person"]});
    const ios = /iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
    for (const d of ios ? ["CPU"] : ["GPU", "CPU"]) { try { const m = await make(d); m.detect(eye); const t = performance.now(); m.detect(eye); cost = performance.now() - t; if (d === "GPU" && cost > 250) { m.close(); continue; } ai = m; break; } catch (e) {} }
    if (!ai) throw Error("ai"); aiPct = 100; progress();
  })().catch(e => { aiLoading = null; aiErr = "تعذر تجهيز الكاميرا الذكية، تأكد من الإنترنت"; progress(); setTimeout(() => { if (!ai) brain(); }, Math.min(20000, 4000 * ++aiTry)); });   // النت رجع؟ نكمل وحدنا، بدل أن تبقى الغرفة تنتظر
}
// ننظر إلى مربع وسط الصورة فقط، فنرى الشخص البعيد بوضوح أكبر
function look() {
  const t = performance.now(); if (!ai || cam.readyState < 2) return last;
  const w = cam.videoWidth, h = cam.videoHeight, z = GUNS[gun].zoom || 1, q = Math.min(w, h) / z; ex.drawImage(cam, (w - q) / 2, (h - q) / 2, q, q, 0, 0, 320, 320);
  let all = []; try { all = ai.detect(eye).detections.map(d => ({x: d.boundingBox.originX, y: d.boundingBox.originY, w: d.boundingBox.width, h: d.boundingBox.height, s: d.categories[0].score})); } catch (e) { return last; }
  const in_ = b => 160 > b.x + b.w * .08 && 160 < b.x + b.w * .92 && 160 > b.y && 160 < b.y + b.h;
  const box = all.filter(b => in_(b) && b.w * b.h > 260 && b.s > (last.box ? .34 : .42)).sort((a, b) => b.s - a.s)[0] || null;
  cost = cost * .8 + (performance.now() - t) * .2; last = {t: performance.now(), box, all}; return last;
}
// بصمة لون القميص: 12 لوناً مع الأسود والرمادي والأبيض
function shirt(b) {
  const x = Math.max(0, Math.round(b.x + b.w * .28)), y = Math.max(0, Math.round(b.y + b.h * .2)), w = Math.min(320 - x, Math.max(3, Math.round(b.w * .44))), h = Math.min(320 - y, Math.max(3, Math.round(b.h * .3)));
  if (w < 3 || h < 3) return null; const d = ex.getImageData(x, y, w, h).data, v = Array(15).fill(0); let R = 0, Gr = 0, B = 0, n = 0;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], g = d[i + 1], l = d[i + 2], M = Math.max(r, g, l), m = Math.min(r, g, l), c = M - m, sat = M ? c / M : 0; R += r; Gr += g; B += l; n++;
    if (M < 50) { v[12]++; continue; } if (sat < .2) { v[M < 140 ? 13 : 14]++; continue; }
    const H = ((M === r ? (g - l) / c : M === g ? (l - r) / c + 2 : (r - g) / c + 4) * 2 + 12) % 12, a = Math.floor(H), f = H - a; v[a] += 1 - f; v[(a + 1) % 12] += f;
  }
  return {v: v.map(k => +(k / n).toFixed(3)), c: [R, Gr, B].map(k => Math.round(k / n))};
}
const like = (a, b) => a.reduce((s, k, i) => s + Math.min(k, b[i]), 0);
// من الذي في مرمى التصويب؟
function target(L) {
  if (!L.box || !S) return null; const foes = S.players.filter(p => p.on && !p.wait && p.id !== myId);
  if (foes.length === 1) return foes[0].id;
  const s = shirt(L.box); if (!s) return null; const r = foes.filter(p => p.sig).map(p => [like(p.sig, s.v), p.id]).sort((a, b) => b[0] - a[0]);
  return r[0] && r[0][0] > .4 && (!r[1] || r[0][0] - r[1][0] > .08) ? r[0][1] : null;
}

// ====== البداية ======
const back = `<p class="links"><a href="./">كل الألعاب</a></p>`;
const guns = () => `<div class="wps">${Object.entries(GUNS).map(([k, g]) => `<button data-g="${k}" aria-pressed="${k === gun}"><img src="laser/${k}.webp" alt="">${g.n}<small>${g.i}</small></button>`).join("")}</div>`;
function bindGuns() { V.querySelectorAll("[data-g]").forEach(b => b.onclick = () => { setGun(b.dataset.g); V.querySelectorAll("[data-g]").forEach(x => x.setAttribute("aria-pressed", x === b)); }); }
function setGun(k) { gun = k; keep("gun", k); ammo = GUNS[k].mag; relEnd = 0; $("gun").src = "laser/" + k + ".webp"; $("wp").textContent = GUNS[k].n + " ⟳"; cam.style.transform = `scale(${GUNS[k].zoom || 1})`; last = {t: 0, box: null, all: []}; }
function home() {
  const c = location.hash.slice(1).toUpperCase(), inv = /^\w{6}$/.test(c), b = load("top-laser");
  V.innerHTML = `<div class="card"><div class="hero"><img class="d" src="laser/d.webp" alt=""><i></i><img class="g" src="laser/r.webp" alt=""></div>
    ${inv ? "" : `<ol class="how"><li>هاتفك مسدس ليزر. صوّب الكاميرا على صاحبك واضغط «طاخ!».</li><li>الحيطان والكنب درع حقيقي: إذا لم تره الكاميرا، لن يُصاب.</li><li>اختبئ قليلاً وترجع صحتك.</li></ol>`}
    <input id="name" maxlength="15" placeholder="اسمك" aria-label="اسمك" value="${esc(load("name") || "")}">
    ${inv ? `<button id="join">ادخل المعركة ${esc(c)}</button>` : `<button id="make">أنشئ معركة مع أصحابك</button><div class="jrow"><input id="cd" maxlength="90" autocapitalize="characters" autocorrect="off" spellcheck="false" placeholder="كود الغرفة" aria-label="كود الغرفة"><button id="jn" class="alt">ادخل</button></div><button id="solo" class="alt">تدرّب وحدك ضد الدرونز${b ? " (رقمك " + b + ")" : ""}</button>`}
    <p class="warn">⚠️ العبوا في مكان مفتوح وآمن، بعيداً عن الدرج والشارع والزجاج، ولا تركض وعينك على الشاشة. صورة الكاميرا تبقى في هاتفك ولا تُرسل لأحد.</p></div>` + back;
  const go = f => async () => {
    myName = $("name").value.trim(); if (!myName) return msg("اكتب اسمك أولاً"); if (!window.Peer) return msg("لم يتم تحميل مكتبة الاتصال، تأكد من الإنترنت وحدّث الصفحة");
    keep("name", myName); Sfx.on(); motion(); msg("اسمح بالكاميرا لتلعب..."); const bs = V.querySelectorAll("button"); bs.forEach(b => b.disabled = true);
    if (!await camera()) { bs.forEach(b => b.disabled = false); return; } msg(""); brain(); f();
  };
  if ($("make")) $("make").onclick = go(host); if ($("jn")) { const f = () => { const k = Back.clean($("cd").value), pg = Back.where(k); if (pg && pg !== "laser.html") return location.href = pg + "#" + k; if (!pg) return msg("اكتب كود الغرفة"); go(() => { code = k; guest(); })(); }; $("jn").onclick = f; $("cd").onkeydown = e => { if (e.key === "Enter") f(); }; } if ($("join")) $("join").onclick = go(() => { code = c; guest(); });
  if ($("solo")) $("solo").onclick = async () => { Sfx.on(); motion(); await camera(); msg(""); drones(); };
}

// ====== الغرفة ======
const who = id => players.find(p => p.id === id), fresh = (id, name) => ({id, name, on: true, pct: 0, hp: 100, k: 0, d: 0, inv: 0, dead: 0, hurt: 0, w: "b", sig: null, col: null});
function host() {
  msg("لحظة من فضلك..."); const abc = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; code = window.HopCode && HopCode() || Array.from({length: 6}, () => abc[Math.floor(Math.random() * abc.length)]).join("");
  peer = new Peer(PRE + code); Voice.hook(peer);
  peer.on("open", () => { msg(""); if (isHost) return; isHost = true; players = [fresh(myId, myName)]; players[0].pct = aiPct; setInterval(tick, 200); push(); Voice.sync(); });
  peer.on("connection", c => {
    c.on("data", m => onGuest(c, m));
    c.on("close", () => { const id = conns.get(c); conns.delete(c); if (!id || [...conns.values()].includes(id)) return; const p = who(id); if (p) p.on = false; push(); Voice.sync(); });
  });
  peer.on("disconnected", () => setTimeout(() => { if (!peer.destroyed && peer.disconnected) peer.reconnect(); }, 1000));
  peer.on("error", e => { if (e.type === "unavailable-id" && !isHost) { peer.destroy(); return host(); } msg("مشكلة في الاتصال: " + e.type); if (!isHost) home(); });
}
function onGuest(c, m) {
  if (!m || typeof m !== "object") return;
  if (m.t === "join") {
    if (Kick.refuse(m, c)) return; const id = String(m.id).slice(0, 30), p = who(id); if (!p && players.filter(p => p.on).length >= 12) return c.send({full: 1});
    conns.set(c, id); if (p) p.on = true; else players.push(Object.assign(fresh(id, String(m.name || "؟").slice(0, 15)), {wait: G.phase === "count" || G.phase === "play"}));   // من وصل والمعركة شغالة يدخل التالية: قميصه لم يُمسح بعد
    push(); return Voice.sync();
  }
  const id = conns.get(c); if (!id) return; if (m.t === "vo") return Voice.set(id, m.on === true); act(id, m);
}
function act(id, m) {
  const p = who(id); if (!p) return; const now = Date.now();
  if (m.t === "pct") { p.pct = Math.max(0, Math.min(100, Number(m.v) || 0)); return push(); }
  if (m.t === "sig") { const q = who(m.of); if (q && q !== p && Array.isArray(m.v) && m.v.length === 15 && Array.isArray(m.c)) { q.sig = m.v.map(Number); q.col = m.c.slice(0, 3).map(n => Math.max(0, Math.min(255, Number(n) | 0))); push(); } return; }
  if (m.t === "hit") {
    const g = Object.prototype.hasOwnProperty.call(GUNS, m.w) && GUNS[m.w], q = who(m.to);
    if (!g || G.phase !== "play" || !q || q === p || !q.on || p.wait || q.wait || p.dead || q.dead || now < q.inv || now - (p.shot || 0) < g.gap * .7) return;
    p.shot = now; const dmg = Math.round(g.dmg * (m.h ? 1.5 : 1)); q.hp -= dmg; q.hurt = now; const kill = q.hp <= 0;
    if (kill) { q.hp = 0; q.dead = now + 5000; q.d++; p.k++; } cast({ev: [p.id, q.id, dmg, !!m.h, kill]}); push();
  }
}
function cast(m) { conns.forEach((i, c) => { if (c.open) c.send(m); }); event(m.ev); }
let beat = 0;
function tick() {
  const now = Date.now();
  if (G.phase === "count" && now >= G.end) { G.phase = "play"; G.end = now + G.mins * 6e4; players.forEach(p => p.inv = 0); return push(); }
  if (G.phase !== "play") return; if (now >= G.end || players.filter(p => p.on && !p.wait).length < 2) { G.phase = "end"; return push(); }
  let ch = false; players.forEach(p => { if (p.dead && now >= p.dead) { p.dead = 0; p.hp = 100; p.inv = now + 3000; ch = true; } else if (!p.dead && p.hp < 100 && now - p.hurt > 6000) p.hp = Math.min(100, p.hp + 2); });
  if (ch || ++beat % 3 === 0) push();
}
function start() {
  const on = players.filter(p => p.on); if (on.length < 2) return msg("تحتاج إلى لاعبَين على الأقل"); const w = on.filter(p => p.pct < 100); if (w.length) return msg("ننتظر تجهيز: " + w.map(p => p.name).join("، "));
  if (on.length > 2) {
    const u = on.filter(p => !p.sig); if (u.length) return msg("امسحوا لون قميص: " + u.map(p => p.name).join("، "));
    for (let i = 0; i < on.length; i++) for (let j = 0; j < i; j++) if (like(on[i].sig, on[j].sig) > .72) return msg("قميص " + on[i].name + " يشبه قميص " + on[j].name + "، غيّروا أحدهما ثم امسحوه من جديد");
  }
  players = on; players.forEach(p => Object.assign(p, {hp: 100, k: 0, d: 0, dead: 0, inv: 0, hurt: 0, wait: false})); G.phase = "count"; G.end = Date.now() + 6000; push();
}
function push() {
  const now = Date.now(), s = {phase: G.phase, mins: G.mins, left: Math.max(0, G.end - now), players: players.filter(p => !p.kicked).map(p => ({id: p.id, name: p.name, on: p.on, pct: p.pct, hp: Math.round(p.hp), k: p.k, d: p.d, dead: p.dead ? Math.max(1, p.dead - now) : 0, inv: now < p.inv, wait: !!p.wait, sig: p.sig, col: p.col}))};
  conns.forEach((i, c) => { if (c.open) c.send(s); }); render(s);
}
function guest() {
  msg("جارٍ دخول الغرفة..."); peer = new Peer(); Voice.hook(peer); peer.on("open", connect);
  peer.on("disconnected", () => setTimeout(() => { if (!peer.destroyed && peer.disconnected) peer.reconnect(); }, 1000));
  peer.on("error", e => { if (e.type === "peer-unavailable" && !S && Date.now() - peer.born < 20000) { setTimeout(connect, 300); return msg("صاحب الغرفة مش متصل هلأ، بننتظره..."); }
    if (e.type === "peer-unavailable" && !S) { peer.destroy(); clearInterval(retry); home(); return msg("لم نجد المعركة، تأكد أن صاحبها ما زال فاتحاً الصفحة"); } msg("مشكلة في الاتصال، نحاول مرة أخرى..."); });
  retry = setInterval(() => { if ((!conn || !conn.open) && !peer.disconnected && !peer.destroyed) connect(); }, 6000);
}
function connect() {
  if (conn && conn.open) return; if (conn) conn.close(); const c = conn = peer.connect(PRE + code, {reliable: true});
  c.on("open", () => { msg(""); c.send({t: "join", id: myId, name: myName, dev: Kick.dev}); c.send({t: "pct", v: aiPct}); Voice.tell(); });
  c.on("data", m => { if (c !== conn) return; if (Kick.got(m)) { arena(false); return; } if (m.full) { clearInterval(retry); peer.destroy(); home(); return msg("المعركة ممتلئة، الحد 12 لاعباً"); } if (m.vo) return Voice.got(m.vo); m.ev ? event(m.ev) : render(m); });
  c.on("close", () => { if (c === conn) msg("انقطع الاتصال، نحاول العودة..."); });
}
const send = m => { if (isHost) act(myId, m); else if (conn && conn.open) conn.send(m); };
let sentPct = -1;
function progress() { if (S && aiPct !== sentPct && (aiPct === 100 || aiPct - sentPct > 9)) { sentPct = aiPct; send({t: "pct", v: aiPct}); } if (aiErr) msg(aiErr); }

// ====== الشاشات ======
let ph = "";
const me = () => S && S.players.find(p => p.id === myId) || {};
function list(s) {
  const need = s.players.filter(p => p.on).length > 2;
  return s.players.slice().sort((a, b) => b.k - a.k || a.d - b.d).map((p, i) => {
    let r = s.phase === "end" ? `${p.k} إصابة قاضية | خسر ${p.d}` : !p.on ? "غادر" : s.phase !== "lobby" && !p.wait ? `${p.k} إصابة قاضية | خسر ${p.d}` : p.wait ? "ينتظر الجولة القادمة" : p.pct < 100 ? "يجهّز " + p.pct + "%" : need && !p.sig ? (p.id === myId ? "دع صاحبك يمسح قميصك" : "ينقص لون القميص") : "جاهز ✓";
    if (s.phase === "lobby" && need && p.on && p.id !== myId) r = `<button class="mini alt" data-scan="${esc(p.id)}">${p.sig ? "أعد المسح" : "امسح قميصه"}</button>`;
    return `<div class="row"><b>${s.phase === "end" ? (["🥇", "🥈", "🥉"][i] || i + 1) + " " : ""}${esc(p.name)}${Voice.has(p.id) ? " 🎙️" : ""}${p.col && need ? `<i class="sw" style="background:rgb(${p.col.map(Number).join()})"></i>` : ""}${Kick.btn(p.id)}</b><span>${r}</span></div>`;
  }).join("");
}
function render(s) {
  const was = ph; S = s; endAt = Date.now() + s.left; ph = s.phase; const live = (s.phase === "count" || s.phase === "play") && !me().wait;
  if (live) { if ($("arena").hidden || mode !== "room") { arena(true, "room"); setGun(gun); $("feed").innerHTML = ""; } if (was === "count" && ph === "play") { Sfx.play("go"); banner("ابدأ! 🔥", "", 1200); } hud(); if (was === ph) return; }
  else if (mode !== "scan") arena(false);
  if (was === ph && $("list")) { $("list").innerHTML = list(s); return; } msg("");
  if (s.phase !== "end") V.innerHTML = `<div class="card center"><p>كود المعركة</p><div class="code">${esc(code)}</div><button id="share">أرسل الرابط عبر واتساب</button><button id="more" class="alt">تطبيقات أخرى أو نسخ الرابط</button>${guns()}
    ${isHost ? `<label style="display:block;font-weight:700;margin-top:10px">مدة المعركة<select id="mn">${[2, 3, 5, 8].map(n => `<option value="${n}"${n === s.mins ? " selected" : ""}>${n} دقائق</option>`).join("")}</select></label><button id="go">ابدأ المعركة</button>` : `<p class="muted">${me().wait ? "ستلعب من الجولة القادمة" : "ننتظر صاحب الغرفة ليبدأ"}</p>`}
    <p class="warn">لاعبان: العبوا مباشرة. 3 إلى 12 لاعباً: كل واحد يلبس لوناً مختلفاً، ثم امسحوا قمصان بعض من القائمة.</p></div><div class="card" id="list">${list(s)}</div><p class="links"><a href="./">خروج</a></p>`;
  if (s.phase === "end") {
    const a = s.players.slice().sort((x, y) => y.k - x.k || x.d - y.d), w = a[0], tie = a[1] && a[1].k === w.k && a[1].d === w.d;
    V.innerHTML = `<div class="card center"><div class="big-ic">${tie ? "🤝" : "🏆"}</div><h2>${tie ? "تعادل!" : "بطل المعركة: " + esc(w.name)}</h2>${isHost ? `<button id="go">معركة ثانية</button><button id="lob" class="alt">رجوع للغرفة</button>` : `<p class="muted">صاحب الغرفة يستطيع بدء معركة ثانية</p>`}<button id="shr" class="alt">تحدَّ أصحابك</button></div><div class="card" id="list">${list(s)}</div>${back}`;
    if (!tie && w.id === myId) { Snd.play("champion"); confetti(); } else Sfx.play("dead");
  }
  bindGuns(); const link = location.origin + location.pathname + "#" + code, on = (i, f) => { if ($(i)) $(i).onclick = f; };
  const tell = async (t, u) => { try { if (navigator.share) return await navigator.share({text: tr(t), url: u}); await navigator.clipboard.writeText(tr(t) + "\n" + u); msg("تم النسخ، الصقه في أي تطبيق"); } catch (e) { if (e.name !== "AbortError") msg(u); } };
  on("go", start); on("lob", () => { G.phase = "lobby"; players = players.filter(p => p.on); players.forEach(p => { p.wait = false; }); push(); }); on("share", () => window.open("https://wa.me/?text=" + encodeURIComponent(tr("تعال لمعركة ليزر! الكود " + code) + "\n" + link), "_blank")); on("more", () => tell("تعال لمعركة ليزر! الكود " + code, link));
  on("shr", () => tell("لعبت «طاخ طيخ»، هاتفك يصير مسدس ليزر. تتحداني؟", location.origin + location.pathname)); if ($("mn")) $("mn").onchange = () => { G.mins = +$("mn").value; push(); };
}
document.addEventListener("click", e => { const b = e.target.closest("[data-scan]"); if (b) scan(b.dataset.scan); });
Kick.after = () => { if (G.phase === "play" && players.filter(p => p.on && !p.wait).length < 2) G.phase = "end"; push(); Voice.sync(); };

// ====== الساحة ======
let mode = "", raf = 0, W = 0, H = 0, dpr = 1, lock = null, kick = 0, shake = 0, sway = [0, 0], beams = [], bits = [], nums = [], hurtA = 0, hmA = 0, prevG = null, bt = 0;
const cv = $("cv"), x = cv.getContext("2d");
function arena(on, m) {
  mode = on ? m : ""; $("arena").hidden = !on; $("mute").hidden = on; document.body.style.overflow = on ? "hidden" : ""; $("arena").classList.toggle("scan", m === "scan"); firing = false;
  if (on) { size(); beams = []; bits = []; nums = []; $("big").innerHTML = ""; if (!raf) raf = requestAnimationFrame(frame); try { navigator.wakeLock.request("screen").then(l => lock = l).catch(() => {}); } catch (e) {} }
  else { if (raf) cancelAnimationFrame(raf); raf = 0; if (lock) { lock.release().catch(() => {}); lock = null; } }
}
function size() { dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; }
addEventListener("resize", () => { if (mode) size(); });
function banner(t, s, ms) { $("big").innerHTML = t ? esc(t) + (s ? `<small>${esc(s)}</small>` : "") : ""; clearTimeout(bt); if (ms) bt = setTimeout(() => { $("big").innerHTML = ""; }, ms); }
function note(t) { const p = document.createElement("p"); p.textContent = t; $("feed").prepend(p); while ($("feed").children.length > 4) $("feed").lastChild.remove(); setTimeout(() => p.remove(), 5000); }
function spark(px, py, n, c, v) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, s = v * (.3 + Math.random()); bits.push({x: px, y: py, vx: Math.cos(a) * s, vy: Math.sin(a) * s - v * .3, l: 1, d: 1.4 + Math.random() * 2, r: 1 + Math.random() * 2.6, c}); } }
const alive = () => mode === "solo" ? D && D.hp > 0 && !D.over : mode === "room" && S && S.phase === "play" && !me().dead && !me().wait;
function reload() { const g = GUNS[gun]; if (relEnd || ammo === g.mag) return; relEnd = performance.now() + g.rel; Sfx.play("rel"); buzz(20); }
function shoot() {
  const now = performance.now(), g = GUNS[gun]; if (!alive() || relEnd || now - lastShot < g.gap) return;
  if (!ammo) { lastShot = now; Sfx.play("empty"); return reload(); }
  lastShot = now; ammo--; kick = 1; shake = gun === "s" ? 1 : .45; Sfx.play(gun); buzz(gun === "s" ? 45 : 14);
  const b = $("gun").getBoundingClientRect(); beams.push({x: b.left + b.width * g.mz[0], y: b.top + b.height * g.mz[1], l: 1, c: g.c}); spark(W / 2, H / 2, 5, g.c, 130);
  if (mode === "solo") strike(g); else setTimeout(() => {
    const L = performance.now() - last.t < 110 ? last : look(), to = target(L); if (!to) { if (L.box) banner("", "", 0); return; }
    const k = L.box, head = k.y > 3 && k.h > k.w * 1.15 && 160 < k.y + k.h * .17; send({t: "hit", to, h: head, w: gun});
  }, 0);
  if (!ammo) setTimeout(reload, 180); ammoUI();
}
function marked(n, head) { hmA = 1; spark(W / 2, H / 2, 16, "255,220,120", 260); nums.push({t: (head ? "رأس! " : "") + n, x: W / 2 + 24, y: H / 2 - 26, l: 1, h: head}); Sfx.play(head ? "head" : "hit"); buzz(head ? [20, 30, 40] : 25); }
function event([by, to, n, head, kill]) {
  if (!S || mode !== "room") return; const nm = i => (S.players.find(p => p.id === i) || {}).name || "؟";
  if (by === myId) { marked(n, head); if (kill) { Sfx.play("kill"); banner("طيّرته! 💥", nm(to), 1500); } }
  if (to === myId) { hurtA = 1; shake = 1; Sfx.play(kill ? "dead" : "ouch"); buzz(kill ? [200, 80, 300] : 120); }
  if (kill) note(nm(by) + " 🔫 " + nm(to));
}
function ammoUI() { $("am").innerHTML = relEnd ? "<small>تعبئة...</small>" : `${ammo}<small> / ${GUNS[gun].mag}</small>`; }
function hpUI(h) { $("hp").firstElementChild.textContent = "❤️ " + h; const i = $("hp").querySelector("i"); i.style.width = h + "%"; i.style.background = h > 55 ? "#35d07f" : h > 25 ? "#ffb020" : "#ff3b30"; }
function hud() {
  const m = me(); hpUI(m.hp == null ? 100 : m.hp); $("sc").innerHTML = S.players.filter(p => !p.wait).sort((a, b) => b.k - a.k).map(p => `<span class="${p.id === myId ? "me" : ""}${p.dead || !p.on ? " x" : ""}">${esc(p.name)} ${p.k}</span>`).join("");
  if (m.dead) banner("طحت! اختبئ", "ترجع بعد " + Math.ceil(m.dead / 1000), 0); else if (m.inv) banner("رجعت!", "محمي 3 ثوانٍ", 900); if (m.dead) { ammo = GUNS[gun].mag; relEnd = 0; }
}
let pt = 0, cd = 0;
function frame(t) {
  raf = requestAnimationFrame(frame); const dt = Math.min(.05, (t - pt) / 1000 || .016), now = performance.now(); pt = t;
  if (mode === "scan" || mode === "room" && ai) { if (now - last.t > Math.max(95, cost * 2.3)) look(); $("ret").classList.toggle("on", mode === "scan" ? !!last.box : !!target(last)); }
  if (relEnd && now > relEnd) { relEnd = 0; ammo = GUNS[gun].mag; Sfx.play("full"); buzz(15); }
  if (firing && GUNS[gun].auto) shoot(); ammoUI();
  if (mode === "room" && S) { const l = Math.max(0, Math.ceil((endAt - Date.now()) / 1000)); if (S.phase === "count") { $("tm").textContent = "استعد"; if (l !== cd) { cd = l; if (l > 0) { banner(String(l), "انتشروا واختبئوا!", 0); Sfx.play("beep"); } } } else $("tm").textContent = Math.floor(l / 60) + ":" + String(l % 60).padStart(2, "0"); }
  // حركة السلاح مع اليد والارتداد
  if (gyro) { if (prevG) { const f = (a, b) => { let d = a - b; if (d > 180) d -= 360; if (d < -180) d += 360; return d; }; sway[0] += f(gyro.alpha, prevG[0]) * 2.2; sway[1] += f(gyro.beta, prevG[1]) * 1.6; } prevG = [gyro.alpha, gyro.beta]; }
  sway = sway.map(v => Math.max(-34, Math.min(34, v * Math.exp(-dt * 7)))); kick *= Math.exp(-dt * 13); shake *= Math.exp(-dt * 9); const g = GUNS[gun], dip = relEnd ? Math.sin(Math.PI * Math.min(1, 1 - (relEnd - now) / g.rel)) : 0, br = Math.sin(t / 900) * 2.5;
  $("gun").style.transform = `translate(${(sway[0] + kick * 20).toFixed(1)}px,${(sway[1] + kick * 16 + dip * 120 + br).toFixed(1)}px) rotate(${(kick * 7 + dip * 16).toFixed(2)}deg) scale(${(1 + kick * .06).toFixed(3)})`;
  hurtA *= Math.exp(-dt * 2.6); hmA *= Math.exp(-dt * 8); const lowHp = mode === "solo" ? D.hp : me().hp; $("hurt").style.opacity = Math.max(hurtA, lowHp > 0 && lowHp < 30 && mode !== "scan" ? .3 + .15 * Math.sin(t / 160) : me().dead ? .55 : 0).toFixed(2); $("hm").style.opacity = hmA.toFixed(2);
  x.setTransform(dpr, 0, 0, dpr, 0, 0); x.clearRect(0, 0, W, H); const sx = (Math.random() - .5) * shake * 14, sy = (Math.random() - .5) * shake * 14; x.translate(sx, sy);
  if (mode === "solo") world(dt, now);
  x.globalCompositeOperation = "lighter";
  beams = beams.filter(b => (b.l -= dt * 8.5) > 0); beams.forEach(b => {
    const q = 1 - b.l, tx = W / 2, ty = H / 2; [[20, .16], [9, .5]].forEach(([w, a]) => { x.fillStyle = `rgba(${b.c},${a * b.l})`; ray(b.x, b.y, tx, ty, w * (.6 + b.l * .6)); }); x.fillStyle = `rgba(255,255,255,${b.l})`; ray(b.x, b.y, tx, ty, 3.4);
    const r = 46 * (1 - q * .4), gr = x.createRadialGradient(b.x, b.y, 0, b.x, b.y, r); gr.addColorStop(0, `rgba(255,255,255,${b.l})`); gr.addColorStop(.3, `rgba(${b.c},${b.l * .8})`); gr.addColorStop(1, `rgba(${b.c},0)`); x.fillStyle = gr; x.fillRect(b.x - r, b.y - r, r * 2, r * 2);
  });
  bits = bits.filter(b => (b.l -= dt * b.d) > 0); bits.forEach(b => { b.vy += 420 * dt; b.x += b.vx * dt; b.y += b.vy * dt; x.fillStyle = `rgba(${b.c},${b.l})`; x.fillRect(b.x, b.y, b.r * 2, b.r * 2); });
  x.globalCompositeOperation = "source-over"; nums = nums.filter(n => (n.l -= dt * 1.3) > 0); nums.forEach(n => { n.y -= 46 * dt; x.globalAlpha = n.l; x.font = `800 ${n.h ? 30 : 24}px system-ui`; x.lineWidth = 5; x.strokeStyle = "#000"; x.strokeText(tr(String(n.t)), n.x, n.y); x.fillStyle = n.h ? "#ffd166" : "#fff"; x.fillText(tr(String(n.t)), n.x, n.y); x.globalAlpha = 1; });
}
function ray(a, b, c, d, w) { const k = Math.hypot(c - a, d - b) || 1, nx = -(d - b) / k, ny = (c - a) / k; x.beginPath(); x.moveTo(a + nx * w / 2, b + ny * w / 2); x.lineTo(c + nx * w * .12, d + ny * w * .12); x.lineTo(c - nx * w * .12, d - ny * w * .12); x.lineTo(a - nx * w / 2, b - ny * w / 2); x.fill(); }
const press = e => { e.preventDefault(); if (mode === "scan") return; firing = true; shoot(); }, free = () => { firing = false; };
$("fire").addEventListener("pointerdown", press); addEventListener("pointerup", free); addEventListener("pointercancel", free); addEventListener("blur", free);
$("arena").addEventListener("contextmenu", e => e.preventDefault());
$("rel").onclick = reload; $("wp").onclick = () => { if (relEnd) return; const k = Object.keys(GUNS); setGun(k[(k.indexOf(gun) + 1) % 3]); relEnd = performance.now() + 500; ammo = 0; Sfx.play("rel"); };
$("qt").onclick = () => { if (mode === "scan") { scanEnd(); return; } Exit.ask(() => location.replace("./")); };
addEventListener("keydown", e => { if (mode && e.code === "Space") { e.preventDefault(); if (!e.repeat) { firing = true; shoot(); } } if (mode && e.key === "r") reload(); }); addEventListener("keyup", e => { if (e.code === "Space") free(); });

// ====== مسح لون القميص ======
function scanEnd() { arena(false); $("fire").textContent = "طاخ!"; $("fire").onclick = null; cam.style.transform = `scale(${GUNS[gun].zoom || 1})`; ph = ""; if (S) render(S); }
async function scan(id) {
  const p = S.players.find(p => p.id === id); if (!p) return; if (!ai) return msg("انتظر حتى تجهز الكاميرا الذكية"); if (GUNS[gun].zoom) setGun("b"); if (!await camera()) return;
  arena(true, "scan"); banner("صوّب على " + p.name, "قف على بعد مترين، واضغط عندما تحمرّ العلامة", 0); $("fire").textContent = "التقط";
  $("fire").onclick = () => {
    const got = []; for (let i = 0; i < 4; i++) { const L = look(); if (L.box) { const s = shirt(L.box); if (s) got.push(s); } } if (!got.length) return banner("لم نره جيداً", "قرّب قليلاً وصوّب على القميص", 0);
    const av = k => got[0][k].map((_, i) => got.reduce((s, g) => s + g[k][i], 0) / got.length); send({t: "sig", of: id, v: av("v"), c: av("c")}); Sfx.play("up"); buzz(40); scanEnd();
  };
}

// ====== وحدك ضد الدرونز ======
const drone = new Image(); drone.src = "laser/d.webp"; let D = null, yaw0 = null, drag = [0, 0], dg = null;
const RAD = Math.PI / 180;
function drones() { solo = true; D = {hp: 100, k: 0, wave: 0, list: [], next: 0, over: false, hurt: 0, bolts: []}; yaw0 = null; drag = [0, 0]; S = null; setGun(gun); arena(true, "solo"); hpUI(100); $("feed").innerHTML = ""; $("sc").innerHTML = ""; banner("استعد!", gyro ? "لفّ حولك وصوّب" : "لفّ حولك، أو اسحب الشاشة لتصوّب", 1800); D.next = performance.now() + 1800; }
// محاور الكاميرا في العالم: يمين، فوق، أمام
function axes() {
  if (gyro) {
    const a = gyro.alpha * RAD, b = gyro.beta * RAD, g = gyro.gamma * RAD, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cg = Math.cos(g), sg = Math.sin(g);
    const X = [ca * cg - sa * sb * sg, sa * cg + ca * sb * sg, -cb * sg], Y = [-sa * cb, ca * cb, sb], Z = [ca * sg + sa * sb * cg, sa * sg - ca * sb * cg, cb * cg];
    const o = ((screen.orientation && screen.orientation.angle) || window.orientation || 0) * RAD, c = Math.cos(o), s = Math.sin(o); return [X.map((v, i) => v * c - Y[i] * s), X.map((v, i) => v * s + Y[i] * c), Z.map(v => -v)];
  }
  const w = drag[0], p = drag[1], cw = Math.cos(w), sw = Math.sin(w), cp = Math.cos(p), sp = Math.sin(p); return [[cw, sw, 0], [sw * sp, -cw * sp, cp], [-sw * cp, cw * cp, sp]];
}
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
function wave() {
  const A = axes()[2], y = Math.atan2(-A[0], A[1]); D.wave++; const n = Math.min(7, 1 + D.wave); banner("الموجة " + D.wave, "", 1300); Sfx.play("warn");
  for (let i = 0; i < n; i++) { const spread = Math.min(2.6, .5 + D.wave * .28); D.list.push({a: y + (Math.random() - .5) * 2 * spread, p: (-2 + Math.random() * 24) * RAD, r: 7 + Math.random() * 4, far: 3 + Math.random() * 1.6, hp: 20 + D.wave * 6, max: 20 + D.wave * 6, s: Math.random() * 9, w: (Math.random() - .5) * (.1 + D.wave * .03), at: performance.now() + 2600 + Math.random() * 3200, hit: 0}); }
}
const at = d => { const a = d.a + Math.sin(d.s) * .07, p = d.p + Math.sin(d.s * 1.7) * .035; return [-Math.sin(a) * Math.cos(p), Math.cos(a) * Math.cos(p), Math.sin(p)]; };
function world(dt, now) {
  if (D.over) return; const [R, U, F] = axes(), f = Math.max(W, H) / (2 * Math.tan(32 * RAD)) * (GUNS[gun].zoom || 1), scr = v => { const z = dot(v, F); return [W / 2 + dot(v, R) / z * f, H / 2 - dot(v, U) / z * f, z]; };
  if (!D.list.length && !D.next) D.next = now + 1500; if (D.next && now > D.next) { D.next = 0; wave(); } $("tm").textContent = "💥 " + D.k; let aim = false;
  D.list.sort((a, b) => b.r - a.r).forEach(d => {
    d.s += dt * 1.6; d.a += d.w * dt; d.r += (d.far - d.r) * dt * .35; const v = at(d), [px, py, z] = scr(v), sz = 1.15 / d.r * f; d.o = null; const ch = 1 - Math.max(0, Math.min(1, (d.at - now) / 1300));
    if (z > .05 && px > -sz && px < W + sz && py > -sz && py < H + sz) {
      d.o = [px, py, sz]; const h = sz * .325; x.fillStyle = "rgba(0,0,0,.22)"; x.save(); x.translate(px, py); x.rotate(Math.sin(d.s) * .09); if (d.hit > 0) { d.hit -= dt; x.filter = "brightness(2.2)"; } x.drawImage(drone, -sz / 2, -h / 2, sz, h); x.filter = "none"; x.restore();
      x.fillStyle = "rgba(0,0,0,.5)"; x.fillRect(px - sz * .25, py - h * .9, sz * .5, 5); x.fillStyle = "#ff5a45"; x.fillRect(px - sz * .25, py - h * .9, sz * .5 * d.hp / d.max, 5);
      if (ch > 0) { x.strokeStyle = `rgba(255,70,50,${ch})`; x.lineWidth = 3; x.beginPath(); x.arc(px, py + h * .05, sz * .5 * (1.25 - ch) + 6, 0, 6.3); x.stroke(); }
      if (Math.abs(px - W / 2) < sz * .4 && Math.abs(py - H / 2) < h * .62) aim = true;
    } else { const rx = dot(v, R), uy = dot(v, U), n = Math.hypot(rx, uy) || 1, m = 34; let k = Math.min((W / 2 - m) / Math.abs(rx / n || .001), (H / 2 - m) / Math.abs(uy / n || .001)); x.save(); x.translate(W / 2 + rx / n * k, H / 2 - uy / n * k); x.rotate(Math.atan2(-uy, rx)); x.fillStyle = ch > 0 ? "#ff3b30" : "#ffd166"; x.beginPath(); x.moveTo(15, 0); x.lineTo(-9, -11); x.lineTo(-9, 11); x.fill(); x.restore(); }
    if (now > d.at) { d.at = now + Math.max(1700, 4200 - D.wave * 180) + Math.random() * 1500; D.bolts.push({v, l: 1}); Sfx.play("r"); }
  });
  x.globalCompositeOperation = "lighter"; D.bolts = D.bolts.filter(b => { b.l -= dt * 1.5; const [px, py, z] = scr(b.v); if (z > .05) { const r = 8 + (1 - b.l) ** 2 * 150; const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, "rgba(255,255,255,.95)"); g.addColorStop(.35, "rgba(255,60,40,.8)"); g.addColorStop(1, "rgba(255,40,20,0)"); x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2); b.o = [px, py, r]; } else b.o = null;
    if (b.l <= 0) { D.hp = Math.max(0, D.hp - 12); D.hurt = now; hurtA = 1; shake = 1; Sfx.play("ouch"); buzz(120); hpUI(D.hp); if (!D.hp) over(); return false; } return true; }); x.globalCompositeOperation = "source-over";
  if (D.hp < 100 && now - D.hurt > 5000) { D.hp = Math.min(100, D.hp + dt * 9); hpUI(Math.round(D.hp)); } $("ret").classList.toggle("on", aim);
}
function strike(g) {
  const i = D.bolts.findIndex(b => b.o && Math.hypot(b.o[0] - W / 2, b.o[1] - H / 2) < Math.max(34, b.o[2] * .6)); if (i >= 0) { D.bolts.splice(i, 1); hmA = 1; Sfx.play("hit"); note("صدّيت الطلقة! 🛡️"); return; }
  const d = D.list.filter(d => d.o && Math.abs(d.o[0] - W / 2) < d.o[2] * .4 && Math.abs(d.o[1] - H / 2) < d.o[2] * .2).sort((a, b) => a.r - b.r)[0]; if (!d) return;
  const eyeHit = Math.abs(d.o[0] - W / 2) < d.o[2] * .09, n = Math.round(g.dmg * (eyeHit ? 1.5 : 1)); d.hp -= n; d.hit = .08; marked(n, false);
  if (d.hp <= 0) { D.list.splice(D.list.indexOf(d), 1); D.k++; Sfx.play("boom"); shake = .8; spark(d.o[0], d.o[1], 60, "255,150,60", 420); spark(d.o[0], d.o[1], 24, "255,255,255", 260); }
}
function over() {
  D.over = true; Sfx.play("dead"); buzz([200, 80, 300]); const o = load("top-laser") || 0, best = D.k > o; if (best) keep("top-laser", D.k);
  setTimeout(() => { arena(false); solo = false; V.innerHTML = `<div class="card center"><div class="big-ic">🛸</div><p class="muted">أسقطت</p><div class="price">${D.k} درون</div><p>وصلت الموجة ${D.wave}</p>${best && o ? `<p class="dbl">رقم قياسي جديد! 🎉</p>` : ""}${guns()}<button id="ag">مرة ثانية</button><button id="bk" class="alt">العب مع أصحابك</button></div>` + back; bindGuns(); $("ag").onclick = drones; $("bk").onclick = home; if (best) confetti(); }, 1100);
}
$("arena").addEventListener("pointerdown", e => { if (mode === "solo" && !gyro && !e.target.closest("button")) dg = [e.clientX, e.clientY]; }); addEventListener("pointermove", e => { if (!dg) return; drag[0] += (e.clientX - dg[0]) * .005; drag[1] = Math.max(-1, Math.min(1.2, drag[1] + (e.clientY - dg[1]) * .005)); dg = [e.clientX, e.clientY]; }); addEventListener("pointerup", () => { dg = null; });

setGun(gun); home();
Exit.set(() => mode === "solo" || !!S && S.phase !== "end", () => solo ? "" : isHost ? "أنت صاحب الغرفة، وإذا خرجت تنتهي للجميع" : "ستخرج من الغرفة، ويمكنك العودة بنفس الرابط");
