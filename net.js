// ====== طريق احتياطي للغرف ======
// الهواتف تتصل ببعضها مباشرة. إن منعت الشبكة ذلك (شبكات كثيرة للهاتف والبيوت تمنعه) تمر رسائل الغرفة مشفّرة عبر وسيط على الإنترنت.
// بقية الملفات لا تعرف الفرق: نغلّف Peer فقط.
(() => {
  window.KhNet = 1; const Real = window.Peer, cs = window.crypto && crypto.subtle;
  if (!Real || !cs || !window.WebSocket || !window.TextEncoder) return;
  const HUBS = ["wss://broker.emqx.io:8084/mqtt", "wss://broker.hivemq.com:8884/mqtt", "wss://mqtt.eclipseprojects.io:443/mqtt"];
  const ONLY = /[?&]relay=1/.test(location.search);   // للفحص: الطريق الاحتياطي وحده
  const WAIT = 2000, CHUNK = 40000, DEAD = 30000, enc = new TextEncoder(), dec = new TextDecoder();
  const rid = () => Array.from(crypto.getRandomValues(new Uint8Array(10)), b => ("0" + b.toString(16)).slice(-2)).join("");
  // خوادم تساعد الهواتف على الوصول لبعضها مباشرة: كلما نجح الطريق المباشر كان الصوت أوضح وأسرع
  const ICE = {iceServers: [{urls: ["stun:stun.l.google.com:19302", "stun:stun.cloudflare.com:3478"]}, {urls: ["turn:eu-0.turn.peerjs.com:3478", "turn:us-0.turn.peerjs.com:3478"], username: "peerjs", credential: "peerjsp"}], sdpSemantics: "unified-plan"};
  let slowNet = false;   // المباشر فشل مرة، فلا ننتظره في المحاولة التالية

  // --- عميل MQTT صغير ---
  function Hub(url, onMsg, onUp) {
    let ws = null, up = false, dead = false, buf = new Uint8Array(0), beat = 0, tries = 0, timer = 0; const subs = new Set();
    const str = s => { const b = enc.encode(s), o = new Uint8Array(b.length + 2); o[0] = b.length >> 8; o[1] = b.length & 255; o.set(b, 2); return o; };
    const pkt = (h, ...parts) => {
      let n = parts.reduce((a, p) => a + p.length, 0); const len = []; do { let d = n % 128; n = Math.floor(n / 128); len.push(n ? d | 128 : d); } while (n);
      const o = new Uint8Array(1 + len.length + parts.reduce((a, p) => a + p.length, 0)); o[0] = h; o.set(len, 1); let i = 1 + len.length; parts.forEach(p => { o.set(p, i); i += p.length; });
      try { ws.send(o); } catch (e) {}
    };
    const sub = t => pkt(0x82, new Uint8Array([0, 1]), str(t), new Uint8Array([0]));
    function read() {
      for (;;) {
        if (buf.length < 2) return; let n = 0, m = 1, i = 1, b; do { if (i >= buf.length) return; b = buf[i++]; n += (b & 127) * m; m *= 128; } while (b & 128);
        if (buf.length < i + n) return; const h = buf[0] >> 4, d = buf.subarray(i, i + n); buf = buf.slice(i + n);
        if (h === 2) { if (d[1] !== 0) return ws.close(); up = true; tries = 0; subs.forEach(sub); }
        else if (h === 9) onUp(self);
        else if (h === 3) { const l = d[0] << 8 | d[1]; onMsg(self, dec.decode(d.subarray(2, 2 + l)), d.slice(2 + l)); }
      }
    }
    function open() {
      if (dead) return; clearTimeout(timer); buf = new Uint8Array(0); let w; try { w = ws = new WebSocket(url, "mqtt"); } catch (e) { return; } w.binaryType = "arraybuffer";
      const late = setTimeout(() => { if (ws === w && !up) w.close(); }, 8000);
      w.onopen = () => pkt(0x10, str("MQTT"), new Uint8Array([4, 2, 0, 60]), str("kh" + rid()));
      w.onmessage = e => { if (ws !== w) return; const a = new Uint8Array(e.data), o = new Uint8Array(buf.length + a.length); o.set(buf); o.set(a, buf.length); buf = o; read(); };
      w.onclose = () => { clearTimeout(late); if (ws !== w) return; up = false; if (!dead) timer = setTimeout(open, Math.min(15000, 1000 * 2 ** tries++)); };
    }
    beat = setInterval(() => { if (up) pkt(0xC0); }, 25000);
    const self = {
      ready: () => up, load: () => ws ? ws.bufferedAmount : 0,
      sub(t) { if (subs.has(t)) return; subs.add(t); if (up) sub(t); },
      unsub(t) { if (subs.delete(t) && up) pkt(0xA2, new Uint8Array([0, 2]), str(t)); },
      pub(t, d) { if (up) pkt(0x30, str(t), d); },
      kick() { if (dead) return; const w = ws; ws = null; up = false; tries = 0; try { if (w) w.close(); } catch (e) {} open(); },
      stop() { dead = true; clearInterval(beat); clearTimeout(timer); if (ws) setTimeout(() => { try { ws.close(); } catch (e) {} }, 300); }
    };
    open(); return self;
  }

  // الهاتف يقطع الوصلات بصمت حين نطلع لواتساب أو الصور أو تُقفل الشاشة، فتبقى الغرفة مفتوحة عند صاحبها ولا يجدها أحد. عند الرجوع نجدّد وصلة كل غرفة فوراً
  const homes = new Set(); let hidAt = 0, woke = 0, pulse = Date.now();
  const wake = () => { const n = Date.now(); if (n - woke < 1500) return; woke = n; homes.forEach(h => { if (h.p.destroyed) return homes.delete(h); try { if (!h.p.disconnected && h.p.open) h.p.disconnect(); if (h.p.disconnected) h.p.reconnect(); } catch (e) {} (h.hubs() || []).forEach(x => x.kick()); }); };
  document.addEventListener("visibilitychange", () => { if (document.hidden) hidAt = Date.now(); else { if (hidAt && Date.now() - hidAt > 1500) wake(); hidAt = 0; } });
  addEventListener("online", wake); addEventListener("pageshow", e => { if (e.persisted) wake(); }); setInterval(() => { const n = Date.now(); if (n - pulse > 8000 && !document.hidden) wake(); pulse = n; }, 1000);

  window.KhHub = {Hub, HUBS, keep: p => homes.add({p, hubs: () => null})};   // تستعملها «هوشة» لتوزيع اللاعبين العشوائيين

  // --- التشفير: المفتاح واسم القناة من رمز الغرفة ---
  const rooms = new Map();
  const room = id => { if (!rooms.has(id)) rooms.set(id, (async () => {
    const h = async s => new Uint8Array(await cs.digest("SHA-256", enc.encode(s))), t = await h("khammen-topic|" + id), k = await h("khammen-key|" + id);
    return {t: "khm1/" + Array.from(t.subarray(0, 14), b => ("0" + b.toString(16)).slice(-2)).join(""), k: await cs.importKey("raw", k, "AES-GCM", false, ["encrypt", "decrypt"])};
  })()); return rooms.get(id); };
  const lock = async (k, o) => { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await cs.encrypt({name: "AES-GCM", iv}, k, enc.encode(JSON.stringify(o)))), r = new Uint8Array(12 + c.length); r.set(iv); r.set(c, 12); return r; };
  const unlock = async (k, d) => JSON.parse(dec.decode(await cs.decrypt({name: "AES-GCM", iv: d.subarray(0, 12)}, k, d.subarray(12))));

  const events = o => { const m = {}; o.on = (e, f) => { (m[e] = m[e] || []).push(f); return o; }; o.fire = (e, a) => (m[e] || []).slice().forEach(f => f(a)); return o; };

  // --- اتصال عبر الوسيط، بشكل اتصال PeerJS ---
  function Pipe(cid, peerId, r, to) {
    let hub = null, q = Promise.resolve(), seq = 0, got = null, hold = {}, over = false;
    const put = o => { q = q.then(() => lock(r.k, Object.assign({c: cid}, o))).then(d => hub && hub.pub(to, d)).catch(() => {}); };
    // لقطات الحركة كثيرة: نرسل آخر واحدة فقط كل فترة قصيرة، ولا نضيّع الأحداث التي فيها
    const thin = (k, m, ms) => {
      const h = hold[k] = hold[k] || {at: 0, t: 0, m: null}; if (h.m && m.f && h.m.f && Array.isArray(h.m.f.ev)) m = {f: Object.assign({}, m.f, {ev: h.m.f.ev.concat(m.f.ev || [])})}; h.m = m; if (h.t) return;
      const go = () => { h.t = 0; if (!c.open || !h.m) return; if (hub.load() > 60000) { h.t = setTimeout(go, 100); return; } h.at = Date.now(); const x = h.m; h.m = null; raw(x); }; h.t = setTimeout(go, Math.max(0, h.at + ms - Date.now()));
    };
    const flush = () => Object.keys(hold).forEach(k => { const h = hold[k]; if (h.m && k === "f") { clearTimeout(h.t); h.t = 0; const x = h.m; h.m = null; raw(x); } });
    const raw = m => { const s = JSON.stringify(m); if (s === undefined) return; const n = Math.ceil(s.length / CHUNK) || 1, id = ++seq; for (let i = 0; i < n; i++) put({k: "d", i: id, a: i, n, s: s.slice(i * CHUNK, (i + 1) * CHUNK)}); };
    const c = events({open: false, peer: peerId, relay: true, seen: Date.now(),
      send(m) { if (!c.open) return; if (m && m.f) return thin("f", m, 80); if (m && m.t === "i") return thin("i", m, 60); flush(); raw(m); },
      close() { if (over) return; over = true; if (hub) put({k: "x"}); c.end(); },
      end() { over = true; const was = c.open; c.open = false; if (c.gone) c.gone(); if (was) c.fire("close"); }});
    c.start = h => { if (c.open || over) return; hub = h; c.open = true; c.seen = Date.now(); c.fire("open"); };
    c.hub = () => hub; c.ctl = k => put({k});
    c.data = o => {
      c.seen = Date.now(); if (o.k !== "d" || !c.open) return; if (o.n === 1) return c.fire("data", JSON.parse(o.s));
      if (o.a === 0) got = {i: o.i, l: []}; if (!got || got.i !== o.i || got.l.length !== o.a) { got = null; return; } got.l.push(o.s); if (got.l.length === o.n) { const s = got.l.join(""); got = null; c.fire("data", JSON.parse(s)); }
    };
    return c;
  }

  function wrap(id, opts) {
    const p = new Real(id, Object.assign({config: ICE}, opts)), direct = p.connect.bind(p), destroy = p.destroy.bind(p), pipes = new Map();
    p.born = Date.now(); let hubs = null, stopped = false; if (id) homes.add({p, hubs: () => hubs}); const heard = new Map(), chain = new Map();
    // هاتف انقطع نته لا يُغلق اتصاله وحده، فتبقى اللعبة تنتظره. نراقبه، وبعد 9 ثوانٍ نعتبره خرج، وهو يعود وحده حين يرجع نته
    const links = new Map(), watch = c => { if (c && c.peerConnection !== undefined) links.set(c, 0); return c; };
    const guard = setInterval(() => links.forEach((t, c) => { const k = c.peerConnection, st = k && k.iceConnectionState; if (!k || st === "closed") { if (!c.open && (t = t || Date.now()) && Date.now() - t > 30000) links.delete(c); else if (!c.open) links.set(c, t); return; } if (st !== "disconnected" && st !== "failed") { if (t) links.set(c, 0); return; } if (!t) links.set(c, Date.now()); else if (Date.now() - t > 9000) { links.delete(c); try { c.close(); } catch (e) {} } }), 1500);
    // لاعب يغرق الغرفة بالرسائل لا يوقف هاتف صاحبها: لكل اتصال رصيد واسع يتجدد، ومن يتجاوزه طويلاً يخرج
    const meter = c => { let left = 2400, at = Date.now(), lost = 0; const k = c.relay ? "fire" : "emit", f = c[k]; c[k] = function (e, m) { if (e === "data") { if (!m || typeof m !== "object") return false; const n = Date.now(); left = Math.min(2400, left + (n - at) * .24); at = n; if (left < 1) { if (++lost === 4000) setTimeout(() => c.close(), 0); return false; } left--; } return f.apply(this, arguments); }; };
    p.on("connection", c => { if (!c.relay) watch(c); meter(c); });
    if (!id) addEventListener("pagehide", () => links.forEach((t, c) => { try { c.close(); } catch (e) {} }));   // من يغلق الصفحة يخرج فوراً
    // رجع من واتساب أو من قفل الشاشة بعد غياب: نعيد الاتصال فوراً بدل انتظار أن يكتشف الهاتف أنه انقطع
    let away = 0; if (!id) document.addEventListener("visibilitychange", () => { if (document.hidden) { away = Date.now(); return; } const t = away; away = 0; if (!t || stopped || Date.now() - t < 9000 || typeof pub !== "undefined" && pub) return; links.forEach((t, c) => { if (c.open) { links.delete(c); try { c.close(); } catch (e) {} } }); const again = n => { if (stopped) return; try { if (typeof conn !== "undefined" && conn && conn.open) return; if (!p.disconnected && typeof connect === "function") return connect(); } catch (e) {} if (n) setTimeout(again, 700, n - 1); }; setTimeout(again, 400, 6); });
    // مكالمة المايك مع لاعب طلع أو انقطع نته تفشل وحدها، وصوته يمر عبر الغرفة. هذا ليس عطلاً في الغرفة فلا نُظهره كخطأ
    const dialed = new Set(), emit = p.emit; p.emit = function (e, x) { if (e === "error" && x && x.type === "peer-unavailable") { const to = String(x.message || "").split(" ").pop(); if (!dialed.has(to)) return false; } return emit.apply(p, arguments); };
    const hail = c => c.dial && c.dial();
    const start = () => { if (!hubs && !stopped) hubs = HUBS.map(u => Hub(u, (h, t, d) => { const f = heard.get(t); if (!f) return; chain.set(h, (chain.get(h) || Promise.resolve()).then(() => f(h, d)).catch(() => {})); }, () => pipes.forEach(hail))); return hubs || []; };
    const listen = (t, f) => { heard.set(t, f); start().forEach(h => h.sub(t)); };
    const tick = setInterval(() => pipes.forEach(c => { if (!c.open) return; if (Date.now() - c.seen > DEAD) return c.close(); c.ctl("p"); }), 5000);

    // صاحب الغرفة يسمع من الطريقين
    if (id) p.on("open", () => { if (stopped || heard.size) return; room(id).then(r => { if (stopped) return; listen(r.t + "/h", async (h, d) => {
      const o = await unlock(r.k, d), key = String(o.c || ""); if (!/^[0-9a-f]{20}$/.test(key)) return; let c = pipes.get(key);
      if (o.k === "hi") {
        if (!c) { if (pipes.size > 40) return; c = Pipe(key, String(o.p || key), r, r.t + "/" + key); pipes.set(key, c); c.gone = () => pipes.delete(key); p.emit("connection", c); c.start(h); }
        if (c.hub() === h) c.ctl("ok"); return;
      }
      if (!c) { if (o.k !== "x") h.pub(r.t + "/" + key, await lock(r.k, {c: key, k: "x"})); return; }
      if (c.hub() !== h) return; if (o.k === "x") c.end(); else c.data(o);
    }); }); });

    p.connect = (to, o) => {
      dialed.add(String(to));
      let rtc = null, pipe = null, live = null, over = false, t0 = 0, t1 = 0, t2 = 0; const born = Date.now();
      const f = events({peer: to, close() { if (over) return; over = true; clearTimeout(t0); clearTimeout(t1); clearTimeout(t2); const was = !!live; if (!was && Date.now() - born > 3500) slowNet = true; if (rtc) rtc.close(); if (pipe) pipe.close(); live = null; if (was) f.fire("close"); }, send(m) { if (live) live.send(m); }});
      Object.defineProperties(f, {open: {get: () => !!(live && live.open)}, relay: {get: () => !!live && live === pipe}, dataChannel: {get: () => rtc && live === rtc ? rtc.dataChannel : null}, peerConnection: {get: () => rtc ? rtc.peerConnection : null}});
      const win = c => { if (over || live) return; live = c; clearTimeout(t0); clearTimeout(t1); clearTimeout(t2); if (c === pipe) { slowNet = true; if (rtc) rtc.close(); } else if (pipe) pipe.close(); f.fire("open"); };
      const tie = c => { c.on("open", () => win(c)); c.on("data", m => { if (live !== c) return; if (m && m.hop) { if (typeof Hop !== "undefined") Hop.go(m.hop); return; } if (m && m.as) { if (typeof Back !== "undefined") Back.as(m.as); return; } f.fire("data", m); }); c.on("close", () => { if (live === c) f.close(); }); };
      if (!ONLY) { rtc = watch(direct(to, o)); if (rtc) { tie(rtc); rtc.on("error", () => {}); } }
      t0 = setTimeout(start, 900);
      t1 = setTimeout(async () => {
        const r = await room(to); if (over || live || stopped) return; const key = rid(); pipe = Pipe(key, to, r, r.t + "/h"); pipes.set(key, pipe); tie(pipe);
        pipe.gone = () => { pipes.delete(key); heard.delete(r.t + "/" + key); };
        pipe.dial = () => { if (!pipe.open) (hubs || []).forEach(async h => { if (h.ready()) h.pub(r.t + "/h", await lock(r.k, {c: key, k: "hi", p: p.id})); }); };
        listen(r.t + "/" + key, async (h, d) => { const m = await unlock(r.k, d); if (m.c !== key) return; if (m.k === "x") return pipe.hub() && pipe.hub() !== h ? 0 : pipe.end(); if (m.k === "ok") return pipe.start(h); if (pipe.hub() === h) pipe.data(m); });
        const again = setInterval(() => { if (over || pipe.open || stopped) return clearInterval(again); pipe.dial(); }, 1500);
      }, ONLY || slowNet ? 0 : WAIT);
      t2 = setTimeout(() => { if (!over && !live && !stopped && typeof msg === "function" && !(typeof isHost !== "undefined" && isHost) && !(typeof pub !== "undefined" && pub)) msg("الاتصال بطيء، نحاول مرة أخرى..."); }, 5500);
      return f;
    };
    p.destroy = () => { if (!stopped) { stopped = true; clearInterval(tick); clearInterval(guard); [...pipes.values()].forEach(c => c.close()); const h = hubs; if (h) setTimeout(() => h.forEach(x => x.stop()), 200); } destroy(); };
    return p;
  }
  window.RealPeer = Real; window.Peer = function (id, opts) { return wrap(id, opts); };
})();
