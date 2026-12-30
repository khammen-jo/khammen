// ====== الكلام الصوتي داخل الغرفة ======
// الصوت يذهب مباشرة بين الهواتف. إن منعت الشبكة ذلك يمر عبر اتصال الغرفة نفسه (وهو مشفّر إن مر بوسيط). لا يُسجَّل شيء.
const Voice = (() => {
  const mk = (t, id) => { const e = document.createElement(t); e.id = id; e.hidden = true; document.body.append(e); return e; };
  const st = document.createElement("style"); st.textContent = "#micq{position:fixed;z-index:31;width:44px;min-height:36px;height:36px;margin:0;padding:0;font-size:17px;border-radius:12px}#micp{position:fixed;z-index:31;width:min(290px,calc(100vw - 24px));max-height:60vh;overflow:auto;background:#fffaf0;color:#17302f;border-radius:16px;padding:12px 14px;box-shadow:0 8px 28px rgba(0,0,0,.45);font-size:15px;line-height:1.5}#micq[hidden],#micp[hidden]{display:none}#micp p{margin:0 0 6px;font-weight:800}#micp .v{padding:6px 0;border-top:1px solid rgba(23,48,47,.14)}#micp .v b{display:block}#micp .v span{display:block}#micp .y{color:#1b7a43}#micp .n{color:#b5341a}#micp i{display:block;height:8px;border-radius:4px;background:rgba(23,48,47,.15);overflow:hidden;margin:4px 0}#micp small{opacity:.55}#micr{margin:8px 0 4px;min-height:44px;font-size:16px;padding:6px 10px}#mic.join{animation:khj 1s ease-in-out infinite alternate}@keyframes khj{to{box-shadow:0 0 0 5px rgba(255,209,102,.75)}}@media(prefers-reduced-motion:reduce){#mic.join{animation:none}}#micp i u{display:block;height:100%;width:0;background:#1f8a4c}"; document.head.append(st);
  const b = mk("button", "mic"), q = mk("button", "micq"), box = mk("div", "micp"); b.type = q.type = "button"; q.textContent = "🔎"; q.setAttribute("aria-label", "فحص الصوت");
  let mic = null, busy = false, ros = [], wait = [], ctx = null, tap = null, err = "", hint = "", code = "";
  const spk = new Set(), out = new Map(), inn = new Map(), T = Date.now, isPub = () => typeof pub !== "undefined" && pub;
  const label = () => { const join = !mic && ros.some(r => r[2] && r[0] !== myId); b.textContent = mic ? "🎙️ أغلق" : join ? "🎙️ انضم" : "🎙️ تكلّم"; b.classList.toggle("join", join); b.setAttribute("aria-pressed", !!mic); };
  label();
  const has = id => ros.some(r => r[0] === id && r[2]);
  function play(a) { const p = a.play(); if (p) p.catch(() => paint()); }
  function drop(m, pid) { const x = m.get(pid); if (!x) return; m.delete(pid); if (x.a) { x.a.srcObject = null; x.a.remove(); } try { x.c.close(); } catch (e) {} }
  function take(c) {
    drop(inn, c.peer); const x = {c, a: null, n: 0, ok: false}; inn.set(c.peer, x);
    c.on("stream", s => { if (inn.get(c.peer) !== x || x.a) return; const a = x.a = document.createElement("audio"); a.autoplay = true; a.setAttribute("playsinline", ""); a.srcObject = s; document.body.append(a); play(a); });
    const end = () => { if (inn.get(c.peer) === x) drop(inn, c.peer); }; c.on("close", end); c.on("error", end);
    c.answer();
  }

  // ====== الطريق الثاني: صوت مضغوط داخل رسائل الغرفة ======
  const HZ = 12000, FR = 720, STEP = [7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 21, 23, 25, 28, 31, 34, 37, 41, 45, 50, 55, 60, 66, 73, 80, 88, 97, 107, 118, 130, 143, 157, 173, 190, 209, 230, 253, 279, 307, 337, 371, 408, 449, 494, 544, 598, 658, 724, 796, 876, 963, 1060, 1166, 1282, 1411, 1552, 1707, 1878, 2066, 2272, 2499, 2749, 3024, 3327, 3660, 4026, 4428, 4871, 5358, 5894, 6484, 7132, 7845, 8630, 9493, 10442, 11487, 12635, 13899, 15289, 16818, 18500, 20350, 22385, 24623, 27086, 29794, 32767], IDX = [-1, -1, -1, -1, 2, 4, 6, 8];
  const lim = (v, a, z) => v < a ? a : v > z ? z : v;
  function next(s, n) { const k = STEP[s.i]; let d = k >> 3; if (n & 4) d += k; if (n & 2) d += k >> 1; if (n & 1) d += k >> 2; s.p = lim(s.p + (n & 8 ? -d : d), -32768, 32767); s.i = lim(s.i + IDX[n & 7], 0, 88); return s.p; }
  let ei = 0; function pack(f) {
    const s = {p: Math.round(lim(f[0], -1, 1) * 32767), i: ei}, o = new Uint8Array(3 + (f.length >> 1)); o[0] = s.p & 255; o[1] = s.p >> 8 & 255; o[2] = s.i;
    for (let i = 0; i < f.length; i++) { let d = Math.round(lim(f[i], -1, 1) * 32767) - s.p, n = 0, k = STEP[s.i]; if (d < 0) { n = 8; d = -d; } if (d >= k) { n |= 4; d -= k; } k >>= 1; if (d >= k) { n |= 2; d -= k; } k >>= 1; if (d >= k) n |= 1; next(s, n); o[3 + (i >> 1)] |= i & 1 ? n << 4 : n; } ei = s.i;
    let t = ""; for (let i = 0; i < o.length; i++) t += String.fromCharCode(o[i]); return btoa(t);
  }
  function unpack(t) { const r = atob(t), s = {p: (r.charCodeAt(0) | r.charCodeAt(1) << 8) << 16 >> 16, i: lim(r.charCodeAt(2), 0, 88)}, f = new Float32Array((r.length - 3) * 2); for (let i = 0; i < f.length; i++) { const c = r.charCodeAt(3 + (i >> 1)); f[i] = next(s, i & 1 ? c >> 4 : c & 15) / 32768; } return f; }
  function audio() {
    if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ctx = new A(); }
    try { if (navigator.audioSession) navigator.audioSession.type = mic || busy ? "play-and-record" : "playback"; } catch (e) {}   // آيفون: لا يسكت مع زر الصامت
    if (ctx.state !== "running") { const p = ctx.resume(); if (p) p.catch(() => {}); } return ctx;
  }
  // المايك: نقيس مستواه، ونجهّز قطعاً صغيرة للطريق الثاني
  let level = 0, peak = 0, openAt = 0, seq = 0, hot = 0, prev = null, probe = 0, needed = true;
  async function listenMic() {
    const c = audio(); if (!c || !mic) return; const src = c.createMediaStreamSource(mic), z = c.createGain(); z.gain.value = 0; z.connect(c.destination); let node = null; const m = mic;
    const r = c.sampleRate / HZ; let pos = 0, sum = 0, cnt = 0, buf = new Float32Array(FR), n = 0;
    const feed = f => { if (mic !== m) return; for (let i = 0; i < f.length; i++) { sum += f[i]; cnt++; pos++; if (pos >= r) { pos -= r; buf[n++] = sum / cnt; sum = cnt = 0; if (n === FR) { const o = buf; buf = new Float32Array(FR); n = 0; piece(o); } } } };
    try { if (!c.audioWorklet) throw 0; const u = URL.createObjectURL(new Blob(["registerProcessor('kh-mic',class extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(512);this.n=0}process(i){const f=i[0][0];if(f){this.b.set(f,this.n);this.n+=f.length;if(this.n>=512){this.port.postMessage(this.b);this.b=new Float32Array(512);this.n=0}}return true}})"], {type: "text/javascript"})); await c.audioWorklet.addModule(u); if (mic !== m) return; node = new AudioWorkletNode(c, "kh-mic", {numberOfOutputs: 1}); node.port.onmessage = e => feed(e.data); }
    catch (e) { if (mic !== m) return; node = c.createScriptProcessor(1024, 1, 1); node.onaudioprocess = e => feed(e.inputBuffer.getChannelData(0)); }
    src.connect(node); node.connect(z); tap = {src, node, z};
  }
  function piece(f) {
    let e = 0; for (let i = 0; i < f.length; i++) e += f[i] * f[i]; level = Math.sqrt(e / f.length); peak = Math.max(peak * .995, level); if (level > .012) hot = T() + 700;
    if (!needed) return; if (T() < hot) { if (prev) emit(pack(prev)); prev = null; emit(pack(f)); return; } prev = f; if (T() - probe > 2000) { probe = T(); emit(""); }   // الصمت لا يستهلك إنترنت
  }
  function emit(d) { const s = ++seq; if (isHost) spread(myId, s, d); else if (conn && conn.open) conn.send({t: "vo", on: true, x: {a: [s, d]}}); }
  let comp = null; const mix = c => { if (!comp) { comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 8; comp.attack.value = .003; comp.release.value = .15; comp.connect(c.destination); } return comp; };   // حتى لا يتكسر الصوت إن تكلم أكثر من واحد
  const last = new Map(), line = new Map();   // آخر قطعة وصلت من كل لاعب، وموعد تشغيل التالية
  function hear(id, s, d) {
    last.set(id, T()); const r = ros.find(r => r[0] === id); if (!d || !r || !r[2] || direct(r[1])) return; const c = audio(); if (!c || c.state !== "running") return paint();
    let f; try { f = unpack(d); } catch (e) { return; } let l = line.get(id); if (!l) line.set(id, l = {t: 0, s: 0, j: .03, at: 0, g: c.createGain()}), l.g.gain.value = 1.6, l.g.connect(mix(c)); if (s <= l.s && l.s - s < 50) return; l.s = s;
    // أقل انتظار ممكن: نبدأ بـ 30 جزءاً من الألف، ونزيده فقط إن كانت الشبكة متقطعة، ونلحق إن تراكم الصوت
    const now = c.currentTime; const fresh = now - l.at > .25; if (l.t < now + .005) { if (fresh) l.j = Math.max(.03, l.j * .7); else l.j = Math.min(.2, l.j + .02); l.t = now + l.j; } else l.j = Math.max(.03, l.j - .0004); l.at = now; const wait = l.t - now; if (wait > .55) return; if (wait > l.j + .14) { let e = 0; for (let i = 0; i < f.length; i += 4) e += Math.abs(f[i]); if (e / (f.length / 4) < .02) return; }
    let u; try { u = c.createBuffer(1, f.length, HZ); u.getChannelData(0).set(f); } catch (e) { u = c.createBuffer(1, f.length * 2, HZ * 2); const x = u.getChannelData(0); for (let i = 0; i < f.length; i++) { x[i * 2] = f[i]; x[i * 2 + 1] = (f[i] + (i + 1 < f.length ? f[i + 1] : f[i])) / 2; } }
    const o = c.createBufferSource(); o.buffer = u; o.connect(l.g); const v = l.t - now > l.j + .08 ? 1.08 : 1; o.playbackRate.value = v; o.start(l.t); l.t += u.duration / v;   // نسرّع قليلاً لنلحق بالكلام
  }

  // ====== التأكد: من يسمع من ======
  const need = new Map(), hears = new Map(); let heardBy = new Map(), sent = "", sentAt = 0, stKey = "", since = new Map();
  const direct = p => { const x = inn.get(p); return !!(x && x.ok && x.a && !x.a.paused); };
  function report(force) {
    if (isPub() || !ros.length) return; const n = [], h = []; ros.forEach(([id, p, on]) => { if (id === myId || !on) return; const d = direct(p); if (!d) n.push(id); if (d || T() - (last.get(id) || 0) < 7000) h.push(id); });
    const k = JSON.stringify([n, h]); if (!force && k === sent && T() - sentAt < 9000) return; if (k === "[[],[]]" && sent === k) return; sent = k; sentAt = T(); if (isHost) fromAll(myId, {n, h}); else if (conn && conn.open) conn.send({t: "vo", on: !!mic, x: {n, h}});
  }
  function fromAll(id, x) {   // عند صاحب الغرفة
    if (x.a) { if (spk.has(id) && typeof x.a[1] === "string" && x.a[1].length < 3000) spread(id, +x.a[0] || 0, x.a[1]); return; }
    if (Array.isArray(x.n) && Array.isArray(x.h)) { need.set(id, new Set(x.n.slice(0, 20).map(String))); hears.set(id, x.h.slice(0, 20).map(String)); status(); }
  }
  function status(force) { const live = new Set([myId, ...conns.values()]); [...need.keys()].forEach(i => { if (!live.has(i)) { need.delete(i); hears.delete(i); } }); const nd = new Set(); need.forEach(s => s.forEach(i => nd.add(i))); const m = {st: [...hears], nd: [...nd]}, k = JSON.stringify(m); if (k === stKey && !force) return; stKey = k; conns.forEach((id, c) => { if (c.open && need.has(id)) c.send({vo: m}); }); ext(m); }
  function spread(id, s, d) { conns.forEach((to, c) => { const n = need.get(to); if (!c.open || to === id || !n || !n.has(id)) return; const k = c.dataChannel; if (k && k.bufferedAmount > 60000) return; c.send({vo: {a: [id, s, d]}}); }); const n = need.get(myId); if (id !== myId && n && n.has(id)) hear(id, s, d); }
  function ext(o) { if (o.a) return hear(String(o.a[0]), +o.a[1], o.a[2]); if (o.st) { heardBy = new Map(o.st); needed = o.nd.includes(myId); paint(); } }
  setInterval(() => {   // هل يصل صوت فعلاً؟ نعدّ البايتات، لا نكتفي بأن الاتصال مفتوح
    if (!ros.length) return; inn.forEach(x => { const k = x.c.peerConnection; if (!k || !k.getStats) return; k.getStats().then(r => { let n = 0; r.forEach(s => { if (s.type === "inbound-rtp" && (s.kind || s.mediaType) === "audio") n += s.bytesReceived || 0; }); x.ok = n > x.n; x.n = n; }).catch(() => {}); }); setTimeout(() => { report(); paint(); }, 150);
  }, 2000);

  // ====== لوحة الفحص ======
  let shown = false, auto = 0, moved = false; const nameOf = id => { const p = S && S.players && S.players.find(p => p.id === id); return p ? p.name : "؟"; }, E = t => String(t).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
  function spot() { const r = b.getBoundingClientRect(), left = r.left + r.width / 2 < innerWidth / 2; q.style.top = r.bottom + 8 + "px"; q.style.left = left ? r.left + "px" : "auto"; q.style.right = left ? "auto" : innerWidth - r.right + "px"; box.style.top = r.bottom + 50 + "px"; box.style.left = left ? "12px" : "auto"; box.style.right = left ? "auto" : "12px"; }
  function show(v, a) { shown = v; auto = v && a ? 1 : 0; paint(); }
  function paint() {
    const any = ros.some(r => r[2]); q.hidden = b.hidden || !(any || mic || err); if (q.hidden && !err) shown = false; if (!shown) { box.hidden = true; if (!q.hidden) spot(); return; } spot(); box.hidden = false; let good = true; const L = [], ln = (ok, t) => { if (ok === 0) good = false; return `<span class="${ok ? "y" : ok === 0 ? "n" : ""}">${t}</span>`; };
    let me; if (err) me = ln(0, err) + (hint ? ln(null, hint) : "") + (busy ? "" : '<button type="button" id="micr">🎙️ اطلب الإذن مرة أخرى</button>') + (code && !hint && !busy ? `<small dir="ltr">${E(code)}</small>` : ""); else if (!mic) me = ln(null, "المايك عندك مغلق"); else { const t = mic.getTracks()[0]; if (t.muted) me = ln(0, "الهاتف أوقف المايك مؤقتاً. أغلق المكالمات أو التطبيقات الأخرى"); else if (peak > .012) me = ln(1, "✓ المايك يلتقط صوتك"); else if (T() - openAt < 7000) { good = false; me = ln(null, "تكلّم الآن لنتأكد من المايك..."); } else me = ln(0, "✗ لا نسمع صوتك. ارفع يدك عن المايك أو أغلق التطبيقات التي تستخدمه"); me += "<i><u></u></i>"; }
    L.push(`<div class="v"><b>أنت</b>${me}</div>`); if (any && (ctx && ctx.state !== "running" || [...inn.values()].some(x => x.a && x.a.paused))) L.push(`<div class="v">${ln(0, "المس الشاشة لتشغيل الصوت")}</div>`);
    const others = ros.filter(r => r[0] !== myId); if (!others.length) L.push('<div class="v"><span>لا يوجد أحد غيرك في الغرفة بعد</span></div>');
    others.forEach(([id, p, on]) => { let h = ""; if (!on) { since.delete(id); h += ln(null, "مايكه مغلق"); } else { if (!since.has(id)) since.set(id, T()); const d = direct(p), f = T() - (last.get(id) || 0) < 7000; h += d || f ? ln(1, "✓ صوته يصل إليك") : T() - since.get(id) < 12000 ? (good = false, ln(null, "نوصل صوته إليك...")) : ln(0, "✗ صوته لا يصل. اطلب منه أن يحدّث الصفحة"); if (!d && f) h += ln(null, "عبر الطريق الاحتياطي"); } if (mic) h += (heardBy.get(id) || []).includes(myId) ? ln(1, "✓ يسمعك") : T() - openAt < 12000 ? (good = false, ln(null, "ننتظر تأكيد أنه يسمعك...")) : ln(0, "✗ لا يسمعك. اطلب منه أن يحدّث الصفحة"); L.push(`<div class="v"><b>${E(nameOf(id))}</b>${h}</div>`); });
    const H = `<p>فحص الصوت</p>${L.join("")}`; if (box.dataset.h !== H) { box.innerHTML = H; box.dataset.h = H; } bar(); if (auto && good && others.length) { if (auto === 1) { auto = 2; setTimeout(() => { if (auto === 2) show(false); }, 3500); } } else if (auto === 2) auto = 1;
  }
  const bar = () => { const u = box.querySelector("u"); if (u) u.style.width = Math.min(100, level * 700) + "%"; }; setInterval(() => { if (shown) bar(); }, 120);
  q.onclick = () => show(!shown); box.onclick = e => { if (e.target.id === "micr") return open(); show(false); }; addEventListener("resize", () => { if (!q.hidden) spot(); });

  // القائمة: [رقم اللاعب، عنوان هاتفه، هل المايك مفتوح]
  function got(r) {
    if (!Array.isArray(r)) return ext(r); const old = new Set(ros.filter(x => x[2]).map(x => x[0]));
    ros = r; b.hidden = false; const me = peer && peer.id, on = new Map(r.map(x => [x[1], x[2]]));
    wait = wait.filter(c => { if (!c.open && T() - c.at > 15000) return false; if (on.get(c.peer)) { take(c); return false; } return true; });
    [...inn.keys()].forEach(p => { if (!on.get(p)) drop(inn, p); }); r.forEach(x => { if (!x[2]) { last.delete(x[0]); line.delete(x[0]); } });
    [...out.keys()].forEach(p => { if (!mic || !on.has(p)) drop(out, p); });
    if (mic && peer && !peer.disconnected && !peer.destroyed) for (const p of on.keys()) {
      if (p === me) continue; const o = out.get(p);
      if (o) { const k = o.c.peerConnection, st = k && k.connectionState; if (st === "failed" || st === "closed" || (st !== "connected" && T() - o.at > 20000)) drop(out, p); else continue; }
      const c = peer.call(p, mic); if (!c) continue; const x = {c, at: T()}; out.set(p, x);
      const end = () => { if (out.get(p) === x) out.delete(p); }; c.on("close", end); c.on("error", end);
    }
    if (!busy) label(); const any = r.some(x => x[2]); Snd.play("talk", any); if (any) audio(); report(r.some(x => x[2] && !old.has(x[0]))); paint(); if (S && $("list")) $("list").innerHTML = list(S);
  }
  function sync() {   // صاحب الغرفة يوزع القائمة
    if (!isHost || !peer || isPub()) return; const seen = new Map([[myId, peer.id]]); conns.forEach((id, c) => { if (c.open) seen.set(id, c.peer); });
    [...spk].forEach(id => { if (!seen.has(id)) spk.delete(id); });
    const r = [...seen].map(([id, p]) => [id, p, spk.has(id)]);
    conns.forEach((id, c) => { if (c.open) c.send({vo: r}); }); got(r); status(true);
  }
  function set(id, on) { if (isPub() || spk.has(id) === on) return; on ? spk.add(id) : spk.delete(id); sync(); }
  function tell() { if (isHost) set(myId, !!mic); else if (conn && conn.open) conn.send({t: "vo", on: !!mic}); }
  function off() { if (mic) mic.getTracks().forEach(t => { t.onended = null; t.stop(); }); mic = null; level = peak = 0; if (tap) { try { tap.src.disconnect(); tap.node.disconnect(); tap.z.disconnect(); } catch (e) {} tap = null; } [...out.keys()].forEach(p => drop(out, p)); label(); tell(); audio(); paint(); }
  // الإذن لا يعطيه إلا صاحب الهاتف: نطلبه، وإن كان مرفوضاً نشرح أين يغيّره
  const session = t => { try { if (navigator.audioSession) navigator.audioSession.type = t; } catch (e) {} }, nap = ms => new Promise(r => setTimeout(r, ms));
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.maxTouchPoints > 1 && /Mac/.test(navigator.userAgent);
  const inApp = /Instagram|FBAN|FBAV|TikTok|musical_ly|BytedanceWebview|Snapchat|Line\//i.test(navigator.userAgent);
  async function ask() {   // نجرب بأكثر من طريقة قبل أن نقول إن المايك لا يعمل
    const full = {audio: {echoCancellation: true, noiseSuppression: true, autoGainControl: true}}; let e0 = null;
    for (const [t, c] of [["play-and-record", full], ["auto", full], ["auto", {audio: true}]]) { session(t); try { return await navigator.mediaDevices.getUserMedia(c); } catch (e) { e0 = e; if (e.name === "NotAllowedError" || e.name === "SecurityError") break; await nap(250); } } throw e0;
  }
  async function open() {
    if (busy || mic) return; err = ""; hint = code = ""; if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { err = "المتصفح لا يسمح بالمايك. افتح الرابط من كروم أو سفاري"; show(true); return msg(err); }
    busy = true; session("play-and-record"); audio(); b.textContent = "🎙️ ..."; const slow = setTimeout(() => { if (busy) { err = "اختر «سماح» في رسالة الهاتف ليعمل المايك"; show(true); } }, 1500);
    try {
      const s = await ask(); clearTimeout(slow); err = ""; mic = s; busy = false; openAt = T(); peak = 0; needed = true; since.clear(); const t = mic.getTracks()[0]; t.onended = off; t.onmute = t.onunmute = paint; audio(); label(); tell(); listenMic().catch(() => {}); show(true, true); msg("المايك مفتوح");
    } catch (e) {
      clearTimeout(slow); busy = false; label(); audio(); const no = e.name === "NotAllowedError" || e.name === "SecurityError"; err = no ? "المايك مرفوض على هذا الهاتف" : e.name === "NotReadableError" || e.name === "AbortError" ? "تطبيق آخر يستخدم المايك. أغلقه ثم جرّب" : e.name === "NotFoundError" ? "لم نجد مايكاً يعمل على هذا الجهاز" : "لم يفتح المايك، جرّب مرة أخرى";
      if (no) hint = inApp ? "افتح الرابط من سفاري أو كروم، لأن هذا التطبيق يمنع المايك" : ios ? "الإعدادات، ثم التطبيقات، ثم Safari، ثم المايكروفون، واختر «سماح». بعدها حدّث الصفحة" : "اضغط على القفل بجانب الرابط، ثم الأذونات، ثم المايكروفون، واختر «سماح»"; else code = e.name; msg(err); show(true);
    }
  }
  b.onclick = () => { if (busy) return; if (mic) { off(); show(false); return msg("أغلقت المايك"); } open(); };
  // المتصفح لا يشغّل الصوت قبل لمسة. اللمس داخل اللعبة لا يصبح «ضغطة»، لذلك نسمع كل أنواع اللمس
  const wake = () => { if (ctx && ctx.state !== "running" || !ctx && ros.some(r => r[2])) audio(); inn.forEach(x => { if (x.a && x.a.paused) x.a.play().then(() => paint()).catch(() => {}); }); };
  ["click", "touchend", "pointerup", "keydown"].forEach(t => document.addEventListener(t, wake, true)); document.addEventListener("visibilitychange", () => { if (!document.hidden) wake(); });
  setInterval(() => { if (ros.length) got(ros); }, 5000);
  return {has, got, sync, set, tell: () => { if (mic) tell(); }, hook: p => { p.on("call", c => { c.at = T(); if (ros.some(r => r[1] === c.peer && r[2])) take(c); else wait.push(c); }); p.on("connection", c => c.on("data", m => { if (m && m.t === "vo" && m.x && isHost && !isPub()) { const id = conns.get(c); if (id) fromAll(id, m.x); } })); }};
})();
