// ====== الكلام الصوتي داخل الغرفة ======
// الصوت يذهب مباشرة بين الهواتف. إن منعت الشبكة ذلك يمر عبر اتصال الغرفة نفسه (وهو مشفّر إن مر بوسيط). لا يُسجَّل شيء.
const Voice = (() => {
  const mk = (t, id) => { const e = document.createElement(t); e.id = id; e.hidden = true; document.body.append(e); return e; };
  const st = document.createElement("style"); st.textContent = "#micq{position:fixed;z-index:31;width:44px;min-height:36px;height:36px;margin:0;padding:0;font-size:17px;border-radius:12px}#micp{position:fixed;z-index:31;width:min(290px,calc(100vw - 24px));max-height:60vh;overflow:auto;background:#fffaf0;color:#17302f;border-radius:16px;padding:12px 14px;box-shadow:0 8px 28px rgba(0,0,0,.45);font-size:15px;line-height:1.5}#micq[hidden],#micp[hidden]{display:none}#micp p{margin:0 0 6px;font-weight:800}#micp .v{padding:6px 0;border-top:1px solid rgba(23,48,47,.14)}#micp .v b{display:block}#micp .v span{display:block}#micp .y{color:#1b7a43}#micp .n{color:#b5341a}#micp i{display:block;height:8px;border-radius:4px;background:rgba(23,48,47,.15);overflow:hidden;margin:4px 0}#micp small{opacity:.55}#micr{margin:8px 0 4px;min-height:44px;font-size:16px;padding:6px 10px}#mic.join{animation:khj 1s ease-in-out infinite alternate}@keyframes khj{to{box-shadow:0 0 0 5px rgba(255,209,102,.75)}}@media(prefers-reduced-motion:reduce){#mic.join{animation:none}}#micp i u{display:block;height:100%;width:0;background:#1f8a4c}"; document.head.append(st);
  const b = mk("button", "mic"), q = mk("button", "micq"), box = mk("div", "micp"); b.type = q.type = "button"; q.textContent = "🔎"; q.setAttribute("aria-label", "فحص الصوت");
  let mic = null, busy = false, ros = [], wait = [], ctx = null, tap = null, err = "", hint = "", code = "";
  const spk = new Set(), inn = new Map(), out = inn, T = Date.now, isPub = () => typeof pub !== "undefined" && pub;
  const label = () => { const join = !mic && ros.some(r => r[2] && r[0] !== myId); b.textContent = mic ? "🎙️ أغلق" : join ? "🎙️ انضم" : "🎙️ تكلّم"; b.classList.toggle("join", join); b.setAttribute("aria-pressed", !!mic); };
  label();
  const has = id => ros.some(r => r[0] === id && r[2]);
  function play(a) { const p = a.play(); if (p) p.catch(() => paint()); }
  function drop(m, pid) { const x = m.get(pid); if (!x) return; m.delete(pid); if (x.a) { x.a.srcObject = null; x.a.remove(); } try { x.c.close(); } catch (e) {} }
  // المكالمة المباشرة: صوت واضح، مع نسخة احتياطية داخل كل قطعة تعوّض ما يضيع من الشبكة
  const sdp = t => { const m = /a=rtpmap:(\d+) opus\/48000/i.exec(t); if (!m) return t; const want = {minptime: 10, useinbandfec: 1, usedtx: ros.length > 3 || slow0() || weak ? 1 : 0, stereo: 0, "sprop-stereo": 0, maxaveragebitrate: 40000, maxplaybackrate: 48000}, re = new RegExp("a=fmtp:" + m[1] + " ([^\\r\\n]*)"), f = re.exec(t), o = {}; if (f) f[1].split(";").forEach(x => { const [k, v] = x.trim().split("="); if (k) o[k] = v; }); Object.assign(o, want); const l = "a=fmtp:" + m[1] + " " + Object.keys(o).map(k => k + "=" + o[k]).join(";"); t = f ? t.replace(re, l) : t.replace(m[0] + "/2", m[0] + "/2\r\n" + l); const pt = slow0() || weak ? 60 : ros.length > 4 ? 40 : 20; return /a=ptime:\d+/.test(t) ? t.replace(/a=ptime:\d+/g, "a=ptime:" + pt) : t.replace(l, l + "\r\na=ptime:" + pt); };
  // كلما زاد عدد المتكلمين أو ضعف النت خففنا الحمل حتى لا يتقطع الصوت ولا اللعب. الكلام مفهوم حتى على 10 كيلوبت
  const nc = navigator.connection || {}, slow0 = () => !!nc.saveData || /2g|3g/.test(nc.effectiveType || "") || nc.downlink > 0 && nc.downlink < .8;
  let weak = 0; function tune() { const n = out.size, base = n < 4 ? 40000 : n < 7 ? 28000 : n < 10 ? 22000 : 18000; out.forEach(x => { const lv = Math.max(x.lv || 0, slow0() ? 1 : 0), rate = lv > 1 ? 10000 : lv ? Math.min(base, 16000) : base, k = x.c.peerConnection; if (!k || !k.getSenders || x.rate === rate || k.connectionState !== "connected") return; k.getSenders().forEach(d => { if (!d.track || d.track.kind !== "audio" || !d.getParameters) return; try { const p = d.getParameters(); if (!p.encodings || !p.encodings.length) return; p.encodings[0].maxBitrate = rate; p.encodings[0].priority = p.encodings[0].networkPriority = "high"; x.rate = rate; d.setParameters(p).catch(() => {}); } catch (e) {} }); }); }
  function calm(x) { const k = x.c.peerConnection; if (!k || !k.getReceivers) return; k.getReceivers().forEach(r => { if (!r.track || r.track.kind !== "audio") return; try { const t = x.jb || 90; if ("jitterBufferTarget" in r) r.jitterBufferTarget = t; else if ("playoutDelayHint" in r) r.playoutDelayHint = t / 1000; } catch (e) {} }); }
  // اتصال واحد بين كل هاتفين، بالاتجاهين. من مايكه مغلق يرسل صمتاً، وعند فتحه نبدّل المسار فقط بدون اتصال جديد
  let hush = null; const quiet = () => { if (hush && hush.getTracks()[0].readyState === "live") return hush; try { const c = audio(); hush = c.createMediaStreamDestination().stream; } catch (e) { hush = null; } return hush; };
  function tie(x, p) {
    const c = x.c; inn.set(p, x); c.on("stream", s => { if (inn.get(p) !== x || x.a) return; const a = x.a = document.createElement("audio"); a.autoplay = true; a.setAttribute("playsinline", ""); a.srcObject = s; document.body.append(a); x.s = s; single(); play(a); calm(x); });
    const end = () => { if (inn.get(p) === x) drop(inn, p); }; c.on("close", end); c.on("error", end);
  }
  function take(c) {
    const o = inn.get(c.peer), k = o && o.c.peerConnection; if (o && o.out && k && k.connectionState !== "connected" && T() - o.at < 9000 && peer.id < c.peer) { try { c.close(); } catch (e) {} return; }   // اتصلنا ببعض في اللحظة نفسها: نبقي اتصالاً واحداً
    drop(inn, c.peer); const m = mic || quiet(), x = {c, a: null, n: 0, ok: false, at: T(), snd: !!m, on: !!mic}; tie(x, c.peer); c.answer(m || undefined, {sdpTransform: sdp});
  }
  function call(p) { const c = peer.call(p, mic, {sdpTransform: sdp}); if (c) tie({c, a: null, n: 0, ok: false, at: T(), snd: true, on: true, out: true}, p); }
  function swap() { const m = mic || quiet(), t = m && m.getAudioTracks()[0]; [...inn].forEach(([p, x]) => { if (x.on === !!mic) return; const k = x.c.peerConnection, d = k && k.getSenders && k.getSenders().find(d => d.track && d.track.kind === "audio"); if (!d || !t || !d.replaceTrack) { if (mic) drop(inn, p); return; } x.on = !!mic; d.replaceTrack(t).catch(() => { if (inn.get(p) === x) drop(inn, p); }); }); }

  // ====== الطريق الثاني: صوت مضغوط داخل رسائل الغرفة ======
  // الهاتف الحديث يستعمل Opus (نفس ترميز المكالمات)، والقديم ترميزاً أبسط بتردد أعلى من قبل
  const OPUS = 24000, PCM = 16000, STEP = [7, 8, 9, 10, 11, 12, 13, 14, 16, 17, 19, 21, 23, 25, 28, 31, 34, 37, 41, 45, 50, 55, 60, 66, 73, 80, 88, 97, 107, 118, 130, 143, 157, 173, 190, 209, 230, 253, 279, 307, 337, 371, 408, 449, 494, 544, 598, 658, 724, 796, 876, 963, 1060, 1166, 1282, 1411, 1552, 1707, 1878, 2066, 2272, 2499, 2749, 3024, 3327, 3660, 4026, 4428, 4871, 5358, 5894, 6484, 7132, 7845, 8630, 9493, 10442, 11487, 12635, 13899, 15289, 16818, 18500, 20350, 22385, 24623, 27086, 29794, 32767], IDX = [-1, -1, -1, -1, 2, 4, 6, 8];
  let rr = 28000; function rateR(d) { if (d) rr = d < 0 ? Math.max(10000, rr * .7) : Math.min(28000, rr + 2000); const v = Math.round(Math.min(rr, weak ? 16000 : 28000) / 1000) * 1000; if (wk && v !== rateR.v) { rateR.v = v; wk.postMessage({rate: v}); } }
  const lim = (v, a, z) => v < a ? a : v > z ? z : v;
  function next(s, n) { const k = STEP[s.i]; let d = k >> 3; if (n & 4) d += k; if (n & 2) d += k >> 1; if (n & 1) d += k >> 2; s.p = lim(s.p + (n & 8 ? -d : d), -32768, 32767); s.i = lim(s.i + IDX[n & 7], 0, 88); return s.p; }
  const b64 = o => { let t = ""; for (let i = 0; i < o.length; i++) t += String.fromCharCode(o[i]); return btoa(t); }, bin = t => { const r = atob(t), o = new Uint8Array(r.length); for (let i = 0; i < o.length; i++) o[i] = r.charCodeAt(i); return o; };
  let ei = 0; function pack(f) {
    const s = {p: Math.round(lim(f[0], -1, 1) * 32767), i: ei}, o = new Uint8Array(3 + (f.length >> 1)); o[0] = s.p & 255; o[1] = s.p >> 8 & 255; o[2] = s.i;
    for (let i = 0; i < f.length; i++) { let d = Math.round(lim(f[i], -1, 1) * 32767) - s.p, n = 0, k = STEP[s.i]; if (d < 0) { n = 8; d = -d; } if (d >= k) { n |= 4; d -= k; } k >>= 1; if (d >= k) { n |= 2; d -= k; } k >>= 1; if (d >= k) n |= 1; next(s, n); o[3 + (i >> 1)] |= i & 1 ? n << 4 : n; } ei = s.i; return b64(o);
  }
  function unpack(t) { const r = atob(t), s = {p: (r.charCodeAt(0) | r.charCodeAt(1) << 8) << 16 >> 16, i: lim(r.charCodeAt(2), 0, 88)}, f = new Float32Array((r.length - 3) * 2); for (let i = 0; i < f.length; i++) { const c = r.charCodeAt(3 + (i >> 1)); f[i] = next(s, i & 1 ? c >> 4 : c & 15) / 32768; } return f; }
  function audio() {
    if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ctx = new A(); }
    try { if (navigator.audioSession) navigator.audioSession.type = mic || busy ? "play-and-record" : "playback"; } catch (e) {}   // آيفون: لا يسكت مع زر الصامت
    if (ctx.state !== "running") { const p = ctx.resume(); if (p) p.catch(() => {}); } return ctx;
  }
  // هل يدعم هذا الهاتف Opus في الاتجاهين؟
  const ENC = {codec: "opus", sampleRate: OPUS, numberOfChannels: 1, bitrate: 28000}, DEC = {codec: "opus", sampleRate: 48000, numberOfChannels: 1};
  let opus = false, wk = null;
  // الترميز والفك في خيط مستقل: ثقل اللعبة لا يؤخر الصوت. المفكوك يذهب من هذا الخيط إلى السماعة مباشرة
  function Codec(ENC, DEC) {
    const L = new Map(); let enc = null, bag = [], ts = 0, bad = 0; const no = () => { if (++bad > 2) postMessage({no: 1}); };
    (async () => { let ok = false; try { const a = await AudioEncoder.isConfigSupported(ENC), b = await AudioDecoder.isConfigSupported(DEC); ok = !!(a.supported && b.supported); } catch (e) {} postMessage({ok}); })();
    const end = l => { if (l.end && l.n <= 0) { l.end = false; l.port.postMessage({e: 1}); } };
    onmessage = ({data: m}) => {
      if (m.port) return L.set(m.id, {port: m.port, dec: null, t: 0, n: 0, end: false}); const l = L.get(m.id);
      if (m.bye) { if (l) { L.delete(m.id); try { l.dec.close(); } catch (e) {} l.port.close(); } return; }
      if (m.rate) { ENC.bitrate = m.rate; try { if (enc && enc.state === "configured") enc.configure(ENC); } catch (e) {} return; } if (m.stop) { try { enc.close(); } catch (e) {} enc = null; bag = []; return; }
      if (m.end) { if (l) { l.end = true; end(l); setTimeout(() => { if (l.end) { l.n = 0; end(l); } }, 250); } return; }
      try {
        if (m.f) {
          if (!enc || enc.state !== "configured") { bag = []; ts = 0; enc = new AudioEncoder({output: k => { const u = new Uint8Array(k.byteLength); k.copyTo(u); bag.push(u); if (bag.length < 3) return; const a = bag; bag = []; const o = new Uint8Array(a.reduce((s, x) => s + 2 + x.length, 0)); let i = 0; a.forEach(x => { o[i++] = x.length & 255; o[i++] = x.length >> 8; o.set(x, i); i += x.length; }); postMessage({o}, [o.buffer]); }, error: no}); enc.configure(ENC); }
          const d = new AudioData({format: "f32-planar", sampleRate: ENC.sampleRate, numberOfFrames: m.f.length, numberOfChannels: 1, timestamp: ts, data: m.f}); ts += 60000; enc.encode(d); d.close(); return;
        }
        if (!l) return; l.end = false; if (!l.dec || l.dec.state !== "configured") { l.n = 0; l.dec = new AudioDecoder({output: a => { const f = new Float32Array(a.numberOfFrames), r = a.sampleRate; a.copyTo(f, {planeIndex: 0, format: "f32-planar"}); a.close(); l.n--; l.port.postMessage({f, r}, [f.buffer]); end(l); }, error: no}); l.dec.configure(DEC); }
        const o = m.d; for (let i = 0; i + 2 <= o.length;) { const n = o[i] | o[i + 1] << 8; i += 2; if (!n || i + n > o.length) break; l.n++; l.dec.decode(new EncodedAudioChunk({type: "key", timestamp: l.t, duration: 20000, data: o.subarray(i, i + n)})); l.t += 20000; i += n; }
      } catch (e) { no(); }
    };
  }
  try { if (window.Worker && window.AudioWorkletNode) { wk = new Worker(URL.createObjectURL(new Blob([`(${Codec})(${JSON.stringify(ENC)}, ${JSON.stringify(DEC)})`], {type: "text/javascript"}))); wk.onmessage = ({data: m}) => { if ("ok" in m) opus = m.ok; else if (m.no) { opus = false; report(true); } else if (m.o && mic) emit("~o" + b64(m.o)); }; wk.onerror = () => { opus = false; }; } } catch (e) { wk = null; }
  // المايك: نقيس مستواه، ونجهّز قطعاً صغيرة للطريق الثاني
  let level = 0, peak = 0, openAt = 0, seq = 0, hot = 0, prev = [], probe = 0, needed = true, allOpus = false, floor = .004, talking = false;
  const mod = new WeakMap(), code1 = t => URL.createObjectURL(new Blob([t], {type: "text/javascript"}));
  const load = c => { if (!mod.has(c)) mod.set(c, c.audioWorklet ? c.audioWorklet.addModule(code1("const Core=" + Core + ";registerProcessor('kh-mic',class extends AudioWorkletProcessor{constructor(){super();this.b=new Float32Array(960);this.n=0}process(i){const f=i[0][0];if(f)for(let k=0;k<f.length;k++){this.b[this.n++]=f[k];if(this.n===960){this.port.postMessage(this.b,[this.b.buffer]);this.b=new Float32Array(960);this.n=0}}return true}});registerProcessor('kh-out',class extends AudioWorkletProcessor{constructor(){super();this.k=Core(sampleRate);const g=e=>{const m=e.data;if(m===0)this.x=1;else if(m.port){m.port.onmessage=x=>{if(!this.y&&x.data.f){this.y=1;this.port.postMessage(1)}g(x)};this.q=m.port}else this.k.put(m)};this.port.onmessage=g}process(i,o){this.k.pull(o[0][0]);for(let n=1;n<o[0].length;n++)o[0][n].set(o[0][0]);return !this.x}})")).then(() => true, () => false) : Promise.resolve(false)); return mod.get(c); };
  async function listenMic() {
    const c = audio(); if (!c || !mic) return; const m = mic, src = c.createMediaStreamSource(mic), z = c.createGain(), hp = c.createBiquadFilter(), l1 = c.createBiquadFilter(), l2 = c.createBiquadFilter(); z.gain.value = 0; z.connect(c.destination); let node = null;
    // فلتر يزيل هدير الهواء والتمسيك، وفلتران يمنعان تشوه الحروف الحادة عند تصغير الصوت
    hp.type = "highpass"; hp.frequency.value = 85; l1.type = l2.type = "lowpass"; l1.Q.value = -5.3; l2.Q.value = 2.3;
    let rate = 0, r = 1, pos = 0, old = 0, buf = null, n = 0;
    const set = () => { const w = opus && allOpus ? OPUS : PCM; if (w === rate) return; rate = w; r = c.sampleRate / rate; l1.frequency.value = l2.frequency.value = Math.min(rate * .44, c.sampleRate * .45); buf = new Float32Array(rate * .06); n = 0; prev = []; }; set();
    const feed = f => { if (mic !== m) return; set(); for (let i = 0; i < f.length; i++) { while (pos <= 1) { buf[n++] = old + (f[i] - old) * pos; pos += r; if (n === buf.length) { const o = buf; buf = new Float32Array(o.length); n = 0; piece(o, rate); } } pos -= 1; old = f[i]; } };
    if (await load(c)) { if (mic !== m) return; node = new AudioWorkletNode(c, "kh-mic", {numberOfOutputs: 1, channelCount: 1, channelCountMode: "explicit"}); node.port.onmessage = e => feed(e.data); }
    else { if (mic !== m) return; node = c.createScriptProcessor(2048, 1, 1); node.onaudioprocess = e => feed(e.inputBuffer.getChannelData(0)); }
    src.connect(hp); hp.connect(l1); l1.connect(l2); l2.connect(node); node.connect(z); tap = {src, node, z};
  }
  function piece(f, rate) {
    let e = 0; for (let i = 0; i < f.length; i++) e += f[i] * f[i]; level = Math.sqrt(e / f.length); peak = Math.max(peak * .995, level);
    // حد الكلام يتبع ضجيج المكان: الصوت الواطي في غرفة هادئة يصل، ومروحة السيارة لا تفتح الخط
    floor = level < floor ? floor * .8 + level * .2 : Math.min(.02, floor * 1.006 + 1e-6); if (level > Math.max(.0035, floor * 2.6)) hot = T() + 900;
    if (!needed) { prev = []; talking = false; return; }
    if (T() < hot) { talking = true; prev.forEach(p => code2(p, rate)); prev = []; return code2(f, rate); }
    if (talking) { talking = false; for (let i = 0; i < f.length; i++) f[i] *= 1 - i / f.length; code2(f, rate); if (rate === OPUS) setTimeout(() => { if (!talking) emit("~e"); }, 120); else emit("~e"); return; }
    prev.push(f); if (prev.length > 2) prev.shift(); if (T() - probe > 2000) { probe = T(); emit(""); }   // الصمت لا يستهلك إنترنت
  }
  // كل رسالة 60 جزءاً من الألف: ثلاث قطع Opus، أو قطعة واحدة بالترميز البسيط
  function code2(f, rate) {
    if (rate === OPUS && wk) return wk.postMessage({f}, [f.buffer]);
    emit("~p" + pack(f));
  }
  function emit(d) { const s = ++seq; if (isHost) spread(myId, s, d); else if (conn && conn.open) { const k = conn.dataChannel, q = k ? k.bufferedAmount : 0; if (d && d !== "~e") { if (q > 9000) { rateR(-1); dropN++; return; } if (q < 400 && ++okN % 25 === 0) rateR(1); } conn.send({t: "vo", on: true, x: {a: [s, d]}}); } } let dropN = 0, okN = 0;
  let comp = null; const mix = c => { if (!comp) { comp = c.createDynamicsCompressor(); comp.threshold.value = -9; comp.knee.value = 8; comp.ratio.value = 12; comp.attack.value = .004; comp.release.value = .18; comp.connect(c.destination); } return comp; };   // حتى لا يتكسر الصوت إن تكلم أكثر من واحد
  // خزّان الصوت: يعمل في خيط الصوت نفسه فلا يتأثر بثقل اللعبة. يخزّن قليلاً، ويكبر وحده إن تقطعت الشبكة، ويلحق بتسريع لا يُسمع
  function Core(sr) {
    const N = 1 << 18, M = N - 1, b = new Float32Array(N); let w = 0, r = 0, src = 0, on = false, end = true, g = 0, sp = 1, tgt = .15, tail = 0, calm = 0, gap = -1; const st = {under: 0, skip: 0};
    return {st, info: () => ({fill: (w - r) / (src || 1), tgt, on, ...st}),
      put(m) { if (m.e) { end = true; gap = -1; return; } if (m.r !== src) { src = m.r; w = r = 0; on = false; } if (gap >= 0) { if (!end) { tgt = Math.min(.6, Math.max(tgt + .04, tgt + gap * .8 + .02)); st.under++; } gap = -1; } end = false; const f = m.f; for (let i = 0; i < f.length; i++) b[(w + i) & M] = f[i]; w += f.length; if (w - r > src * (tgt + 1)) { r = w - Math.floor(src * tgt); g = 0; st.skip++; } },
      pull(o) {
        const up = 1 / (sr * .006), fill = src ? (w - r) / src : 0, want = fill > tgt + .3 ? 1.06 : fill > tgt + .1 ? 1.025 : fill < tgt * .35 && !end ? .975 : 1;
        for (let i = 0; i < o.length; i++) {
          if (!on) { if (src && w - r > 4 && (w - r >= src * tgt || end)) { on = true; g = 0; } else { tail *= .985; o[i] = tail; if (gap >= 0) gap += 1 / sr; continue; } }
          if (w - r < 4) { on = false; gap = 0; calm = 0; tail *= .985; o[i] = tail; continue; }
          const k = Math.floor(r), t = r - k, a = b[(k - 1) & M], c = b[k & M], d = b[(k + 1) & M], e = b[(k + 2) & M]; let v = c + .5 * t * (d - a + t * (2 * a - 5 * c + 4 * d - e + t * (3 * (c - d) + e - a)));
          if (g < 1) { g = Math.min(1, g + up); v = v * g + (tail *= .985) * (1 - g); } if (g === 1) tail = v; o[i] = v; sp += (want - sp) * .0004; r += src / sr * sp;
        }
        if (on && (calm += o.length) > sr * 8) { calm = 0; tgt = Math.max(.13, tgt - .015); } if (r > N * 4) { const q = Math.floor(r / N) * N; r -= q; w -= q; }
      }};
  }
  const last = new Map(), line = new Map();   // آخر قطعة وصلت من كل لاعب، وخزّان صوته
  // الترميز الحديث لم يُخرج صوتاً على هذا الهاتف: نطلب من الجميع الترميز البسيط بدل السكوت
  function plain() { if (!opus) return; opus = false; report(true); }
  function cutLine(id) { const l = line.get(id); if (!l) return; line.delete(id); try { l.g.disconnect(); if (l.node) { if (l.node.port) l.node.port.postMessage(0); l.node.disconnect(); } if (l.wk) wk.postMessage({id, bye: 1}); } catch (e) {} }
  function lineOf(id, c) {
    let l = line.get(id); if (l) return l; l = {s: 0, g: c.createGain(), wait: [], early: [], node: null, wk: false, ack: false, try: 0}; line.set(id, l); l.g.gain.value = 1.5; l.g.connect(mix(c));
    load(c).then(ok => { if (line.get(id) !== l) return; if (ok) { l.node = new AudioWorkletNode(c, "kh-out", {numberOfInputs: 0, outputChannelCount: [1]}); l.put = m => l.node.port.postMessage(m, m.f ? [m.f.buffer] : []); l.node.port.onmessage = () => { l.ack = true; }; if (wk) try { const h = new MessageChannel(); l.node.port.postMessage({port: h.port1}, [h.port1]); wk.postMessage({id, port: h.port2}, [h.port2]); l.wk = true; l.early.forEach(d => wk.postMessage({id, d})); } catch (e) { plain(); } l.early = []; } else { const k = Core(c.sampleRate); l.node = c.createScriptProcessor(2048, 1, 1); l.node.onaudioprocess = e => k.pull(e.outputBuffer.getChannelData(0)); l.put = m => k.put(m); } l.node.connect(l.g); l.wait.forEach(l.put); l.wait = []; }); l.put = m => { if (l.wait.length < 20) l.wait.push(m); }; return l;
  }
  function hear(id, s, d) {
    last.set(id, T()); const r = ros.find(r => r[0] === id); if (!d || typeof d !== "string" || !r || !r[2]) return; if (direct(r[1])) return cutLine(id); const c = audio(); if (!c || c.state !== "running") return paint();
    const l = lineOf(id, c); single(); if (s <= l.s && l.s - s < 50) return; l.s = s; const k = d.slice(0, 2); if (k === "~e") return l.op && l.wk ? wk.postMessage({id, end: 1}) : l.put({e: 1});
    try {
      l.op = k === "~o"; if (!l.op) return l.put({f: unpack(k === "~p" ? d.slice(2) : d), r: k === "~p" ? PCM : 12000});
      const o = bin(d.slice(2)); if (!l.ack && ++l.try > 30) return plain(); if (l.wk) wk.postMessage({id, d: o}); else if (l.early.length < 12) l.early.push(o);
    } catch (e) {}
  }

  // ====== التأكد: من يسمع من ======
  const need = new Map(), hears = new Map(), can = new Set(); let heardBy = new Map(), sent = "", sentAt = 0, stKey = "", since = new Map();
  // صوت كل لاعب من طريق واحد فقط: ما دام الاحتياطي يصل والمباشر لم يثبت، نُسكت المباشر. وحين يثبت المباشر نقطع الاحتياطي فوراً. بدون هذا تُسمع الكلمة مرتين
  function single() { inn.forEach((x, p) => { if (!x.s) return; const r = ros.find(r => r[1] === p), id = r && r[0], d = direct(p), hush = !d && !!id && !!ctx && ctx.state === "running" && T() - (last.get(id) || 0) < 5000; x.s.getAudioTracks().forEach(t => { if (t.enabled === hush) t.enabled = !hush; }); if (d && id && line.has(id)) cutLine(id); }); }
  setInterval(single, 700);
  const direct = p => { const x = inn.get(p); return !!(x && x.ok && x.a && !x.a.paused); };
  function report(force) {
    if (isPub() || !ros.length) return; const n = [], h = []; ros.forEach(([id, p, on]) => { if (id === myId || !on) return; const d = direct(p); if (!d) n.push(id); if (d || T() - (last.get(id) || 0) < 7000) h.push(id); });
    const k = JSON.stringify([n, h, opus]); if (!force && k === sent && T() - sentAt < 9000) return; if (!n.length && !h.length && sent === k) return; sent = k; sentAt = T(); if (isHost) fromAll(myId, {n, h, o: opus}); else if (conn && conn.open) conn.send({t: "vo", on: !!mic, x: {n, h, o: opus}});
  }
  function fromAll(id, x) {   // عند صاحب الغرفة
    if (x.a) { if (spk.has(id) && typeof x.a[1] === "string" && x.a[1].length < 3000) spread(id, +x.a[0] || 0, x.a[1]); return; }
    if (Array.isArray(x.n) && Array.isArray(x.h)) { need.set(id, new Set(x.n.slice(0, 20).map(String))); hears.set(id, x.h.slice(0, 20).map(String)); if (x.o === true) can.add(id); else can.delete(id); status(); }
  }
  function status(force) { const live = new Set([myId, ...conns.values()]); [...need.keys()].forEach(i => { if (!live.has(i)) { need.delete(i); hears.delete(i); } }); const nd = new Set(); need.forEach(s => s.forEach(i => nd.add(i))); const m = {st: [...hears], nd: [...nd], op: [...spk].filter(id => [...need].every(([i, s]) => !s.has(id) || can.has(i)))}, k = JSON.stringify(m); if (k === stKey && !force) return; stKey = k; conns.forEach((id, c) => { if (c.open && need.has(id)) c.send({vo: m}); }); ext(m); }
  // في الغرف الكبيرة نمرر أعلى 4 متكلمين فقط في اللحظة نفسها، حتى لا يختنق نت صاحب الغرفة
  const live = new Map(); function room4(id, d) { if (!d) return true; const n = T(); live.forEach((t, k) => { if (n - t > 600) live.delete(k); }); if (!live.has(id) && live.size >= 4) return false; if (d === "~e") live.delete(id); else live.set(id, n); return true; }
  function spread(id, s, d) { if (!room4(id, d)) return; conns.forEach((to, c) => { const n = need.get(to); if (!c.open || to === id || !n || !n.has(id)) return; const k = c.dataChannel; if (k && k.bufferedAmount > 14000) return; c.send({vo: {a: [id, s, d]}}); }); const n = need.get(myId); if (id !== myId && n && n.has(id)) hear(id, s, d); }
  function ext(o) { if (o.a) return hear(String(o.a[0]), +o.a[1], o.a[2]); if (o.st) { heardBy = new Map(o.st); needed = o.nd.includes(myId); allOpus = Array.isArray(o.op) && o.op.includes(myId); paint(); } }
  setInterval(() => {   // هل يصل صوت فعلاً؟ نعدّ البايتات، لا نكتفي بأن الاتصال مفتوح
    if (!ros.length) return; inn.forEach(x => { const k = x.c.peerConnection; if (!k || !k.getStats) return; k.getStats().then(r => { let n = 0, l = 0, g = 0, j = 0, cs = 0, ts = 0, fl = 0, rtt = 0; r.forEach(s => { const au = (s.kind || s.mediaType) === "audio"; if (s.type === "inbound-rtp" && au) { n += s.bytesReceived || 0; l += s.packetsLost || 0; g += s.packetsReceived || 0; j = Math.max(j, s.jitter || 0); cs += (s.concealedSamples || 0) - (s.silentConcealedSamples || 0); ts += s.totalSamplesReceived || 0; } if (s.type === "remote-inbound-rtp" && au) { fl = Math.max(fl, s.fractionLost || 0); rtt = Math.max(rtt, s.roundTripTime || 0); } }); x.ok = n > x.n; x.n = n; const o = x.q || {l, g, cs, ts}, dl = l - o.l, dg = g - o.g, dc = ts > o.ts ? (cs - o.cs) / (ts - o.ts) : 0; x.q = {l, g, cs, ts}; x.loss = dl + dg > 20 ? dl / (dl + dg) : 0;
      // الإرسال: نخفف بسرعة عند الضياع، ونرجع للجودة بهدوء بعد استقرار
      const b0 = fl > .14 || rtt > 1.1 ? 2 : fl > .05 || rtt > .6 ? 1 : 0; if (b0 > (x.lv || 0)) { x.lv = b0; x.good = 0; } else if (b0 < (x.lv || 0) && ++x.good > 5) { x.lv--; x.good = 0; } const jb = Math.round(Math.min(420, Math.max(90, 70 + j * 2600 + (dc > .04 ? 90 : 0) + x.loss * 500))), now = x.jb || 90, want = jb > now ? jb : now - Math.min(12, now - jb); if (Math.abs(want - now) > 4) { x.jb = want; calm(x); } single(); }).catch(() => {}); });
    { const bad = [...inn.values()].filter(x => (x.lv || 0) > 0 || x.loss > .08).length, w = inn.size && bad >= Math.ceil(inn.size / 2) || slow0() ? 1 : 0; if (w !== weak) { weak = w; rateR(); } tune(); } setTimeout(() => { report(); paint(); }, 150);
  }, 2000);

  // ====== لوحة الفحص ======
  let shown = false, auto = 0, moved = false; const nameOf = id => { const p = S && S.players && S.players.find(p => p.id === id); return p ? p.name : "؟"; }, E = t => String(t).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
  function spot() { const r = b.getBoundingClientRect(), left = r.left + r.width / 2 < innerWidth / 2; q.style.top = r.bottom + 8 + "px"; q.style.left = left ? r.left + "px" : "auto"; q.style.right = left ? "auto" : innerWidth - r.right + "px"; box.style.top = r.bottom + 50 + "px"; box.style.left = left ? "12px" : "auto"; box.style.right = left ? "auto" : "12px"; }
  function show(v, a) { shown = v; auto = v && a ? 1 : 0; paint(); }
  function paint() {
    const any = ros.some(r => r[2]); q.hidden = b.hidden || !(any || mic || err); if (q.hidden && !err) shown = false; if (!shown) { box.hidden = true; if (!q.hidden) spot(); return; } spot(); box.hidden = false; let good = true; const L = [], ln = (ok, t) => { if (ok === 0) good = false; return `<span class="${ok ? "y" : ok === 0 ? "n" : ""}">${t}</span>`; };
    let me; if (err) me = ln(0, err) + (hint ? ln(null, hint) : "") + (busy ? "" : '<button type="button" id="micr">🎙️ اطلب الإذن مرة أخرى</button>') + (code && !hint && !busy ? `<small dir="ltr">${E(code)}</small>` : ""); else if (!mic) me = ln(null, "المايك عندك مغلق"); else { const t = mic.getTracks()[0]; if (gag) me = ln(null, gag); else if (t.muted) me = ln(0, "الهاتف أوقف المايك مؤقتاً. أغلق المكالمات أو التطبيقات الأخرى"); else if (peak > .012) me = ln(1, "✓ المايك يلتقط صوتك"); else if (T() - openAt < 7000) { good = false; me = ln(null, "تكلّم الآن لنتأكد من المايك..."); } else me = ln(0, "✗ لا نسمع صوتك. ارفع يدك عن المايك أو أغلق التطبيقات التي تستخدمه"); me += "<i><u></u></i>"; }
    if (weak && (mic || any)) me += ln(null, "📶 النت ضعيف: شغّلنا وضع التوفير حتى يبقى الصوت واضح"); L.push(`<div class="v"><b>أنت</b>${me}</div>`); if (any && (ctx && ctx.state !== "running" || [...inn.values()].some(x => x.a && x.a.paused))) L.push(`<div class="v">${ln(0, "المس الشاشة لتشغيل الصوت")}</div>`);
    const others = ros.filter(r => r[0] !== myId); if (!others.length) L.push('<div class="v"><span>لا يوجد أحد غيرك في الغرفة بعد</span></div>');
    others.forEach(([id, p, on]) => { let h = ""; if (!on) { since.delete(id); h += ln(null, "مايكه مغلق"); } else { if (!since.has(id)) since.set(id, T()); const d = direct(p), f = T() - (last.get(id) || 0) < 7000; h += d || f ? ln(1, "✓ صوته يصل إليك") : T() - since.get(id) < 12000 ? (good = false, ln(null, "نوصل صوته إليك...")) : ln(0, "✗ صوته لا يصل. اطلب منه أن يحدّث الصفحة"); if (!d && f) h += ln(null, "عبر الطريق الاحتياطي"); } if (mic) h += (heardBy.get(id) || []).includes(myId) ? ln(1, "✓ يسمعك") : T() - openAt < 12000 ? (good = false, ln(null, "ننتظر تأكيد أنه يسمعك...")) : ln(0, "✗ لا يسمعك. اطلب منه أن يحدّث الصفحة"); L.push(`<div class="v"><b>${E(nameOf(id))}</b>${h}</div>`); });
    const H = `<p>فحص الصوت</p>${L.join("")}`; if (box.dataset.h !== H) { box.innerHTML = H; box.dataset.h = H; } bar(); if (auto && good && others.length) { if (auto === 1) { auto = 2; setTimeout(() => { if (auto === 2) show(false); }, 3500); } } else if (auto === 2) auto = 1;
  }
  const bar = () => { const u = box.querySelector("u"); if (u) u.style.width = Math.min(100, level * 700) + "%"; }; setInterval(() => { if (shown) bar(); }, 120);
  q.onclick = () => show(!shown); box.onclick = e => { if (e.target.id === "micr") return open(); show(false); }; addEventListener("resize", () => { if (!q.hidden) spot(); });

  // القائمة: [رقم اللاعب، عنوان هاتفه، هل المايك مفتوح]
  const turn = new Map();
  let gag = ""; const hushNow = () => { if (mic) mic.getAudioTracks().forEach(t => { if (t.enabled === !!gag) t.enabled = !gag; }); };
  function got(r) {
    if (!Array.isArray(r)) return ext(r); const old = new Set(ros.filter(x => x[2]).map(x => x[0]));
    ros = r; b.hidden = false; const me = peer && peer.id, on = new Map(r.map(x => [x[1], x[2]]));
    wait = wait.filter(c => { if (!c.open && T() - c.at > 15000) return false; if (on.get(c.peer)) { take(c); return false; } return true; });
    r.forEach(x => { if (!x[2]) { last.delete(x[0]); cutLine(x[0]); } });
    [...inn.keys()].forEach(p => { if (!on.has(p) || !mic && !on.get(p)) drop(inn, p); }); swap();
    if (peer && !peer.disconnected && !peer.destroyed) for (const p of on.keys()) {
      if (p === me) continue; const o = inn.get(p);
      if (o) { const k = o.c.peerConnection, st = k && k.connectionState; if (st === "connected") o.bad = 0; else if (!o.bad) o.bad = T(); if (st === "failed" || st === "closed" || o.bad && T() - o.bad > (o.was ? 9000 : 16000)) drop(inn, p); else { if (st === "connected") o.was = 1; continue; } }
      if (!mic) continue; if (on.get(p) && me > p) { if (!turn.has(p)) turn.set(p, T()); if (T() - turn.get(p) < 7000) continue; } turn.delete(p); call(p);   // الاثنان فاتحان: يتصل صاحب الرقم الأصغر أولاً
    }
    tune(); if (!busy) label(); const any = r.some(x => x[2]); Snd.play("talk", any); if (any) audio(); report(r.some(x => x[2] && !old.has(x[0]))); paint(); if (S && $("list")) $("list").innerHTML = list(S);
  }
  function sync() {   // صاحب الغرفة يوزع القائمة
    if (!isHost || !peer || isPub()) return; const seen = new Map([[myId, peer.id]]); conns.forEach((id, c) => { if (c.open) seen.set(id, c.peer); });
    [...spk].forEach(id => { if (!seen.has(id)) spk.delete(id); });
    const r = [...seen].map(([id, p]) => [id, p, spk.has(id)]);
    conns.forEach((id, c) => { if (c.open) c.send({vo: r}); }); got(r); status(true);
  }
  function set(id, on) { if (isPub() || spk.has(id) === on) return; on ? spk.add(id) : spk.delete(id); sync(); }
  function tell() { if (isHost) set(myId, !!mic); else if (conn && conn.open) conn.send({t: "vo", on: !!mic}); }
  function off() { if (mic) mic.getTracks().forEach(t => { t.onended = null; t.stop(); }); mic = null; level = peak = 0; prev = []; talking = false; if (wk) wk.postMessage({stop: 1}); if (tap) { try { tap.src.disconnect(); tap.node.disconnect(); tap.z.disconnect(); } catch (e) {} tap = null; } swap(); label(); tell(); audio(); paint(); }
  // الإذن لا يعطيه إلا صاحب الهاتف: نطلبه، وإن كان مرفوضاً نشرح أين يغيّره
  const session = t => { try { if (navigator.audioSession) navigator.audioSession.type = t; } catch (e) {} }, nap = ms => new Promise(r => setTimeout(r, ms));
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || navigator.maxTouchPoints > 1 && /Mac/.test(navigator.userAgent);
  const inApp = /Instagram|FBAN|FBAV|TikTok|musical_ly|BytedanceWebview|Snapchat|Line\//i.test(navigator.userAgent);
  async function ask() {   // نجرب بأكثر من طريقة قبل أن نقول إن المايك لا يعمل
    const full = {audio: {echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1, sampleRate: {ideal: 48000}}}; let e0 = null;
    for (const [t, c] of [["play-and-record", full], ["auto", full], ["auto", {audio: true}]]) { session(t); try { return await navigator.mediaDevices.getUserMedia(c); } catch (e) { e0 = e; if (e.name === "NotAllowedError" || e.name === "SecurityError") break; await nap(250); } } throw e0;
  }
  async function open() {
    if (busy || mic) return; err = ""; hint = code = ""; if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { err = "المتصفح لا يسمح بالمايك. افتح الرابط من كروم أو سفاري"; show(true); return msg(err); }
    busy = true; session("play-and-record"); audio(); b.textContent = "🎙️ ..."; const slow = setTimeout(() => { if (busy) { err = "اختر «سماح» في رسالة الهاتف ليعمل المايك"; show(true); } }, 1500);
    try {
      const s = await ask(); clearTimeout(slow); err = ""; mic = s; busy = false; openAt = T(); peak = 0; needed = true; since.clear(); const t = mic.getTracks()[0]; try { t.contentHint = "speech"; } catch (e) {} t.onended = off; t.onmute = t.onunmute = paint; audio(); label(); swap(); hushNow(); tell(); listenMic().catch(() => {}); show(true, true); msg("المايك مفتوح");
    } catch (e) {
      clearTimeout(slow); busy = false; label(); audio(); const no = e.name === "NotAllowedError" || e.name === "SecurityError"; err = no ? "المايك مرفوض على هذا الهاتف" : e.name === "NotReadableError" || e.name === "AbortError" ? "تطبيق آخر يستخدم المايك. أغلقه ثم جرّب" : e.name === "NotFoundError" ? "لم نجد مايكاً يعمل على هذا الجهاز" : "لم يفتح المايك، جرّب مرة أخرى";
      if (no) hint = inApp ? "افتح الرابط من سفاري أو كروم، لأن هذا التطبيق يمنع المايك" : ios ? "الإعدادات، ثم التطبيقات، ثم Safari، ثم المايكروفون، واختر «سماح». بعدها حدّث الصفحة" : "اضغط على القفل بجانب الرابط، ثم الأذونات، ثم المايكروفون، واختر «سماح»"; else code = e.name; msg(err); show(true);
    }
  }
  // خرج من الغرفة وبقي في الصفحة (طرد، غرفة مكتملة، صفحة ثانية): نقفل المايك ونقطع كل المكالمات
  function quit() { if (mic) off(); wait.forEach(c => { try { c.close(); } catch (e) {} }); wait = []; [...inn.keys()].forEach(p => drop(inn, p)); [...line.keys()].forEach(cutLine); ros = []; [last, need, hears, turn, since, spk, can].forEach(m => m.clear()); heardBy = new Map(); err = hint = code = ""; sent = stKey = ""; label(); b.hidden = true; show(false); Snd.play("talk", false); }
  b.onclick = () => { if (busy) return; if (mic) { off(); show(false); return msg("أغلقت المايك"); } open(); };
  // المتصفح لا يشغّل الصوت قبل لمسة. اللمس داخل اللعبة لا يصبح «ضغطة»، لذلك نسمع كل أنواع اللمس
  const wake = () => { if (ctx && ctx.state !== "running" || !ctx && ros.some(r => r[2])) audio(); inn.forEach(x => { if (x.a && x.a.paused) x.a.play().then(() => paint()).catch(() => {}); }); };
  ["click", "touchend", "pointerup", "keydown"].forEach(t => document.addEventListener(t, wake, true)); document.addEventListener("visibilitychange", () => { if (!document.hidden) wake(); });
  setInterval(() => { if (ros.length) got(ros); }, 5000); if (nc.addEventListener) nc.addEventListener("change", () => { weak = slow0() ? 1 : weak; rateR(); tune(); });
  return {gag: why => { why = why || ""; if (why === gag) return; gag = why; hushNow(); b.style.opacity = why && mic ? .5 : ""; if (mic) msg(why || "المايك رجع يشتغل 🎙️"); paint(); }, _t: () => ({weak, rr, dropN, tune, line, comp, ctx, opus, allOpus, needed, out, inn, Core}), has, got, sync, set, quit, tell: () => { if (mic) tell(); }, hook: p => { p.on("call", c => { c.at = T(); if (ros.some(r => r[1] === c.peer && r[2])) take(c); else wait.push(c); }); p.on("connection", c => c.on("data", m => { if (m && m.t === "vo" && m.x && isHost && !isPub()) { const id = conns.get(c); if (id) fromAll(id, m.x); } })); }};
})();
