// ====== الأصوات: كلها مولّدة هنا، بدون مقاطع لأحد ======
const Snd = (() => {
  let c, out, mus, muted = false, low = false, rolls = []; const V = {m: 1, s: 1}; try { Object.assign(V, JSON.parse(localStorage.getItem("kh-vol")) || {}); } catch (e) {} ["m", "s"].forEach(k => { if (!(V[k] >= 0 && V[k] <= 1)) V[k] = 1; }); const vol = () => muted ? 0 : (low ? .26 : .5) * V.s, mvol = () => muted ? 0 : .5 * V.m;   // أصوات اللعبة تهدأ حتى يُسمع الكلام
  try { muted = localStorage.getItem("mute") === "1"; } catch (e) {}
  function on() {
    if (!c) {
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return false;
      c = new A(); out = c.createGain(); out.gain.value = vol(); const k = c.createDynamicsCompressor(); k.threshold.value = -10; k.ratio.value = 12; out.connect(k); mus = c.createGain(); mus.gain.value = mvol(); mus.connect(k); k.connect(c.destination);
    }
    if (c.state !== "running") c.resume().then(() => { try { sessionStorage.setItem("kh-aud", "1"); } catch (e) {} }).catch(() => {});
    return true;
  }
  const ok = () => c && !muted;
  // نغمة: من تردد إلى تردد
  function tone(t, d, f, f2, type, vol, cut) {
    const o = c.createOscillator(), g = c.createGain(), l = c.createBiquadFilter(), T = c.currentTime + t;
    o.type = type; o.frequency.setValueAtTime(f, T); o.frequency.exponentialRampToValueAtTime(f2 || f, T + d);
    l.type = "lowpass"; l.frequency.value = cut || 8000;
    g.gain.setValueAtTime(.0001, T); g.gain.linearRampToValueAtTime(vol, T + .015); g.gain.setValueAtTime(vol, T + d * .7); g.gain.linearRampToValueAtTime(.0001, T + d);
    o.connect(l).connect(g).connect(out); o.start(T); o.stop(T + d + .02); return o;
  }
  function noise(t, d, f, vol) {
    const n = Math.ceil(c.sampleRate * d), b = c.createBuffer(1, n, c.sampleRate), x = b.getChannelData(0), T = c.currentTime + t;
    for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
    const s = c.createBufferSource(), l = c.createBiquadFilter(), g = c.createGain();
    s.buffer = b; l.type = "bandpass"; l.frequency.value = f; g.gain.value = vol; s.connect(l).connect(g).connect(out); s.start(T);
  }
  // ضربات واقعية: جسم ثقيل + احتكاك القماش + فرقعة السطح. ضجيج واحد محفوظ بدل توليده كل مرة
  let nb = null, lastHit = 0, bedN = null; const MATS = {wood: [420, 2.2], stone: [900, 1.3], grass: [260, .7], carpet: [200, .6], sand: [330, .7], asphalt: [760, 1.1], tile: [1500, 1.6]};
  function grain(t, d, f, vol, q = .8, type = "bandpass") {
    if (!nb) { const n = c.sampleRate; nb = c.createBuffer(1, n, n); const x = nb.getChannelData(0); for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1; }
    const s = c.createBufferSource(), l = c.createBiquadFilter(), g = c.createGain(), T = c.currentTime + t; s.buffer = nb; l.type = type; l.frequency.value = f; l.Q.value = q; g.gain.setValueAtTime(.0001, T); g.gain.linearRampToValueAtTime(vol, T + .003); g.gain.exponentialRampToValueAtTime(.0008, T + d); s.connect(l).connect(g).connect(out); s.start(T, Math.random() * .7, d + .02);
  }
  function thud(t, d, f, vol) { const o = c.createOscillator(), g = c.createGain(), T = c.currentTime + t; o.type = "sine"; o.frequency.setValueAtTime(f, T); o.frequency.exponentialRampToValueAtTime(Math.max(28, f * .35), T + d); g.gain.setValueAtTime(.0001, T); g.gain.linearRampToValueAtTime(vol, T + .004); g.gain.exponentialRampToValueAtTime(.0008, T + d); o.connect(g).connect(out); o.start(T); o.stop(T + d + .02); }
  const chord = (t, d, a, v) => a.forEach(f => tone(t, d, f, f, "sawtooth", v, 2600));
  const P = {
    hit(s = .5, m = "carpet", metal) { const n = c.currentTime; if (n - lastHit < .045) return; lastHit = n; const k = MATS[m] || MATS.carpet, v = Math.min(1, .3 + s * .75), r = .92 + Math.random() * .16; thud(0, .1 + s * .14, (150 + s * 60) * r, v * .95); grain(0, .05 + s * .05, 700 * r, v * .55, .6); grain(.008, .09 + s * .08, k[0] * r, v * .32 * k[1], .9); if (metal) { grain(0, .2, 2300 * r, v * .35, 7); thud(0, .16, 420 * r, v * .25); } },
    // خلفية حية: جمهور يعلو مع الحماس، ومطر، وريح. حلقة واحدة هادئة تُغلق وحدها
    bed(v, rain = 0, wind = 0) {
      if (!bedN) { if (!v) return; grain(0, .02, 400, .0002); const mk = (f, q, t) => { const s = c.createBufferSource(), l = c.createBiquadFilter(), g = c.createGain(); s.buffer = nb; s.loop = true; s.playbackRate.value = .7 + Math.random() * .5; l.type = t || "bandpass"; l.frequency.value = f; l.Q.value = q; g.gain.value = 0; s.connect(l).connect(g).connect(out); s.start(); return g.gain; }; bedN = {a: mk(520, .9), b: mk(1150, 1.4), r: mk(3800, .5), w: mk(260, 1.6), at: 0}; }
      const T = c.currentTime; if (v && T - bedN.at < .2) return; bedN.at = T; const k = base ? 1 : .25, z = Math.sin(T * 1.7) * .15 + 1, set = (p, x) => p.setTargetAtTime(x, T, v ? .35 : .08); set(bedN.a, v * v * .16 * k * z); set(bedN.b, v * v * v * .13 * k); set(bedN.r, rain * v ? .05 * k : 0); set(bedN.w, wind * v ? .16 * k * z : 0);
    },
    tune(l) { l.forEach(([t, m, d]) => { const f = hz(m); tone(t, Math.max(.12, d * .95), f, f, "triangle", .34); tone(t, Math.max(.1, d * .6), f * 2, f * 2, "sine", .09); }); },
    heart(v = .5) { thud(0, .11, 74, .3 + v * .5); thud(.17, .13, 60, .22 + v * .4); },
    // أصوات الغرف في لعبة الاختباء
    room(k) { if (k === "garden") { const f = 2600 + Math.random() * 1500; for (let i = 0; i < 3; i++) tone(i * .11, .07, f * (1 + i * .06), f * 1.25, "sine", .035); } else if (k === "tile") { tone(0, .05, 1500 + Math.random() * 700, 620, "sine", .06); } else if (k === "wood") { grain(0, .16, 180 + Math.random() * 120, .1, 5); } else grain(0, .5, 240, .03, 1.2); },
    // أبواب، خزاين، تحوّل، ومسك
    door(o = 1, v = 1) { const k = o ? 1 : .8; for (let i = 0; i < 5; i++) grain(i * .05 + Math.random() * .015, .05, (620 + i * 90) * k, .06 * v, 9); thud(o ? .02 : .24, .1, 120, .34 * v); grain(o ? .02 : .24, .05, 900, .16 * v, 2); },
    chest(v = 1) { thud(0, .12, 110, .4 * v); grain(.02, .16, 420, .2 * v, 4); grain(.18, .05, 1300, .1 * v, 3); },
    morph(v = 1) { tone(0, .2, 240, 980, "triangle", .32 * v); tone(.06, .22, 480, 1500, "sine", .2 * v); grain(0, .28, 2600, .16 * v, .9); thud(.2, .1, 170, .3 * v); },
    jump(v = 1) { tone(0, .13, 260, 520, "sine", .16 * v); grain(0, .07, 500, .1 * v, .8); },
    whoosh(v = 1) { grain(0, .2, 900, .26 * v, 1.1); },
    land(s = .4, m = "carpet") { const k = MATS[m] || MATS.carpet; thud(0, .12, 95 + s * 30, .25 + s * .5); grain(0, .1, k[0], (.12 + s * .28) * k[1], .7); },
    step(m = "carpet", v = 1) { const k = MATS[m] || MATS.carpet, r = .85 + Math.random() * .3; grain(0, .055, k[0] * r, .085 * k[1] * v, .8); thud(0, .05, 85 * r, .09 * v); },
    pop() { tone(0, .09, 320, 1050, "sine", .5); },
    // سباق المجانين والهروب
    slip(v = 1) { tone(0, .34, 1500, 320, "sine", .3 * v); tone(.3, .12, 260, 120, "triangle", .3 * v); },
    squish(v = 1) { for (let i = 0; i < 4; i++) grain(i * .07, .09, 420 - i * 60, .3 * v, 3); tone(0, .28, 210, 90, "sine", .25 * v); },
    siren(v = .5) { tone(0, .42, 620, 960, "triangle", .13 * v, 2400); tone(.42, .42, 960, 620, "triangle", .13 * v, 2400); },
    surprise() { [523, 659, 784, 1047].forEach((f, i) => tone(i * .07, .1, f, f * 1.02, "square", .09, 3000)); tone(.3, .35, 700, 1600, "sine", .2); },
    boing() { tone(0, .12, 180, 620, "triangle", .5); tone(.12, .22, 620, 240, "triangle", .4); },
    buzz() { tone(0, .16, 190, 170, "sawtooth", .3, 1200); tone(.2, .3, 165, 140, "sawtooth", .3, 1200); },
    fuse(n) { tone(0, .035, n ? 1500 : 1150, 0, "square", .07); },
    boom() { thud(0, .9, 130, 1); thud(.05, .7, 70, 1); noise(0, 1.1, 320, 1); noise(.02, .5, 1500, .6); noise(.3, 1.2, 140, .7); },
    tick(n) { tone(0, .06, 500 + (5 - n) * 130, 0, "square", .16); },
    reveal() { for (let i = 0; i < 16; i++) noise(i * .045, .05, 260, .3 + i * .05); chord(.76, .12, [392, 494, 587], .13); chord(.92, .6, [523, 659, 784], .14); noise(.92, .5, 6000, .3); },
    // زغرودة
    zaghrouta(t = 0) {
      const o = c.createOscillator(), g = c.createGain(), l = c.createBiquadFilter(), T = c.currentTime + t, D = 1.7;
      o.type = "sawtooth"; l.type = "bandpass"; l.frequency.value = 1700; l.Q.value = 1.4;
      for (let i = 0, x = 0; x < D; i++, x += .055) { o.frequency.setValueAtTime((i % 2 ? 1180 : 900) * (1 + .12 * Math.sin(Math.PI * x / D)), T + x); g.gain.setValueAtTime(i % 2 ? .75 : .4, T + x); }
      g.gain.linearRampToValueAtTime(.0001, T + D + .1); o.connect(l).connect(g).connect(out); o.start(T); o.stop(T + D + .15);
    },
    claps(t, n) { for (let i = 0; i < n; i++) noise(t + i * .07 + Math.random() * .05, .06, 1200 + Math.random() * 900, .7); },
    // واه واه واااه
    lose(t = 0) {
      [[0, .3, 294, 285], [.36, .3, 277, 268], [.72, .3, 262, 252]].forEach(n => tone(t + n[0], n[1], n[2], n[3], "sawtooth", .34, 1100));
      const o = tone(t + 1.08, 1.2, 247, 175, "sawtooth", .36, 1000), v = c.createOscillator(), g = c.createGain();
      v.frequency.value = 6; g.gain.value = 9; v.connect(g).connect(o.frequency); v.start(c.currentTime + t + 1.08); v.stop(c.currentTime + t + 2.3);
    },
    champion() { [523, 523, 523, 659].forEach((f, i) => chord(i * .15, .13, [f, f * 1.25], .15)); chord(.62, .9, [784, 988, 1175], .13); P.zaghrouta(.8); P.claps(.7, 30); }
  };
  // ====== موسيقى الخلفية: تُعزف مباشرة وتتغير مع اللعب ======
  let notes = 0, base = .55, bus, bufs, mood = "", step = 0, nextT = 0, left = 99, quiet = 0;
  const MEL = [74, 0, 75, 74, 78, 0, 79, 78, 81, 0, 79, 78, 75, 0, 74, 0, 74, 78, 79, 81, 82, 0, 81, 79, 78, 79, 78, 75, 74, 0, 74, 0];
  const BASS = [38, 38, 43, 38], hz = m => 440 * 2 ** ((m - 69) / 12);
  function setup() {
    bus = c.createGain(); bus.gain.value = base; bus.connect(mus);
    const mk = (d, fn) => { const n = Math.ceil(c.sampleRate * d), b = c.createBuffer(1, n, c.sampleRate), x = b.getChannelData(0); let ph = 0; for (let i = 0; i < n; i++) { const t = i / c.sampleRate; x[i] = fn(t, f => (ph += 2 * Math.PI * f / c.sampleRate, Math.sin(ph))); } return b; };
    const N = () => Math.random() * 2 - 1;
    bufs = {
      dum: mk(.3, (t, o) => o(50 + 95 * Math.exp(-t * 22)) * Math.exp(-t * 13)),
      tek: mk(.09, (t, o) => (o(850) * .5 + N() * .5) * Math.exp(-t * 60)),
      hat: mk(.05, t => N() * Math.exp(-t * 95)),
      clap: mk(.14, t => N() * Math.exp(-t * 34))
    };
  }
  function hit(b, T, v, hp) {
    const q = c.createBufferSource(), g = c.createGain(); q.buffer = bufs[b]; g.gain.value = v;
    if (hp) { const h = c.createBiquadFilter(); h.type = "highpass"; h.frequency.value = hp; q.connect(h).connect(g); } else q.connect(g);
    g.connect(bus); q.start(T);
  }
  function note(f, T, d, type, v, cut) {
    const o = c.createOscillator(), l = c.createBiquadFilter(), g = c.createGain();
    o.type = type; o.frequency.value = f; l.type = "lowpass"; l.frequency.value = cut;
    g.gain.setValueAtTime(.0001, T); g.gain.linearRampToValueAtTime(v, T + .01); g.gain.exponentialRampToValueAtTime(.001, T + d);
    o.connect(l).connect(g).connect(bus); o.start(T); o.stop(T + d + .02);
  }
  // لحن لكل لعبة. كل لحن مقطعان يتبادلان حتى لا يمل، ودرجات الباس لكل مقياس
  const TH = {
    hide: {b: 92, l: "triangle", v: .2, cut: 2600, d: "x...o...x..xo...", h: 0, B: [38, 38, 41, 37], A: [62, 0, 0, 65, 0, 0, 69, 0, 68, 0, 0, 65, 0, 0, 0, 0, 62, 0, 0, 65, 0, 69, 0, 70, 69, 0, 65, 0, 61, 0, 0, 0], Z: [74, 0, 0, 0, 72, 0, 70, 0, 69, 0, 0, 0, 65, 0, 0, 0, 67, 0, 69, 0, 70, 0, 69, 0, 68, 0, 65, 0, 62, 0, 0, 0]},
    hunt: {b: 120, l: "sawtooth", v: .085, cut: 2200, d: "x.o.x.o.x.o.xxo.", h: 1, B: [38, 38, 39, 36], A: [62, 62, 0, 63, 62, 0, 66, 0, 62, 62, 0, 63, 67, 0, 66, 63, 62, 62, 0, 63, 62, 0, 66, 0, 69, 0, 67, 66, 63, 0, 62, 0], Z: [74, 0, 72, 70, 69, 0, 67, 66, 67, 0, 69, 0, 66, 0, 63, 0, 74, 0, 75, 74, 72, 0, 70, 69, 70, 69, 67, 66, 63, 0, 62, 0]},
    run: {b: 144, l: "square", v: .05, cut: 3600, d: "x.o.x.ox.xo.x.o.", h: 1, B: [43, 40, 36, 38], A: [67, 0, 71, 74, 0, 74, 76, 74, 71, 0, 67, 0, 71, 0, 74, 0, 72, 0, 76, 79, 0, 79, 76, 72, 74, 0, 71, 0, 69, 0, 0, 0], Z: [79, 0, 78, 79, 0, 74, 0, 71, 76, 0, 74, 76, 0, 71, 0, 67, 72, 74, 76, 0, 79, 0, 76, 0, 74, 72, 71, 69, 67, 0, 0, 0]},
    mad: {b: 152, l: "square", v: .05, cut: 3400, d: "x.oxx.o.x.oxx.oo", h: 1, B: [36, 41, 43, 36], A: [72, 0, 72, 76, 0, 79, 0, 76, 77, 0, 77, 81, 0, 84, 0, 81, 79, 0, 79, 83, 0, 86, 83, 79, 84, 0, 79, 76, 72, 0, 0, 0], Z: [84, 83, 84, 0, 79, 0, 76, 0, 81, 80, 81, 0, 77, 0, 72, 0, 83, 82, 83, 0, 79, 0, 74, 0, 76, 79, 84, 79, 72, 0, 72, 0]},
    battle: {b: 126, l: "sawtooth", v: .09, cut: 2800, d: "x.ox.xo.x.ox.xoo", h: 1, B: [38, 43, 39, 38], A: [74, 0, 75, 78, 0, 75, 74, 0, 79, 0, 78, 75, 74, 0, 72, 0, 70, 0, 72, 74, 0, 75, 74, 0, 78, 75, 74, 72, 74, 0, 0, 0], Z: [81, 0, 79, 78, 79, 0, 75, 0, 78, 0, 75, 74, 75, 0, 72, 0, 74, 75, 78, 79, 81, 0, 82, 81, 79, 78, 75, 0, 74, 0, 0, 0]},
    think: {b: 84, l: "sine", v: .2, cut: 4000, d: "x.......o.......", h: 0, pad: 1, B: [41, 38, 46, 36], A: [77, 0, 81, 0, 84, 0, 81, 0, 74, 0, 77, 0, 81, 0, 0, 0, 82, 0, 86, 0, 84, 0, 82, 0, 79, 0, 76, 0, 72, 0, 0, 0], Z: [84, 0, 0, 81, 0, 0, 77, 0, 81, 0, 0, 77, 0, 0, 74, 0, 82, 0, 0, 77, 0, 0, 74, 0, 79, 0, 76, 0, 79, 0, 0, 0]},
    cafe: {b: 106, l: "triangle", v: .17, cut: 3200, d: "x..xo..xx..xo.o.", h: 1, B: [43, 36, 38, 43], A: [67, 0, 70, 0, 74, 0, 72, 70, 72, 0, 75, 0, 79, 0, 75, 0, 74, 0, 78, 0, 81, 0, 78, 74, 79, 0, 74, 0, 70, 0, 67, 0], Z: [79, 79, 0, 77, 75, 0, 74, 0, 75, 75, 0, 74, 72, 0, 70, 0, 74, 72, 70, 69, 70, 0, 72, 0, 70, 0, 69, 0, 67, 0, 0, 0]}
  };
  function theme(H, T, d) { const i = step % 16, n = step % 32, m = (Math.floor(step / 64) % 2 ? H.Z : H.A)[n], B = H.B[Math.floor(n / 8)], k = H.d[i], hot = mood === "hunt" && left <= 20; if (k === "x") hit("dum", T, H.pad ? .4 : .75); if (k === "o") hit("tek", T, H.pad ? .1 : .26, 700); if (H.h) { hit("hat", T, .07, 6000); hit("hat", T + d / 2, .1, 6000); } if (hot && i % 4 === 2) hit("clap", T, .2, 900); if (i % 8 === 0 || i % 8 === 3 || H.h && i % 8 === 6) note(hz(B), T, d * 1.5, H.pad ? "triangle" : "sawtooth", H.pad ? .2 : .2, 400); if (H.pad && n % 8 === 0) [12, 16 - (B === 38 ? 1 : 0), 19].forEach(q => note(hz(B + q), T, d * 7.4, "sine", .055, 1600)); if (m) { note(hz(m), T, H.pad ? .7 : .28, H.l, H.v, H.cut); if (H.pad || mood === "hide") note(hz(m + 12), T, .16, "sine", H.v * .35, 6000); } }
  const bpm = () => TH[mood] ? TH[mood].b * (mood === "hunt" && left <= 10 ? 1.22 : mood === "hunt" && left <= 25 ? 1.1 : mood === "mad" && left <= 20 ? 1.16 : 1) : mood === "lobby" ? 100 : mood === "end" ? 126 : mood !== "guess" ? 112 : left <= 5 ? 150 : left <= 12 ? 132 : 118;
  setInterval(() => {
    if (!c || c.state !== "running" || !mood || document.hidden) return;
    if (!bus) setup();
    const now = c.currentTime; if (nextT < now) nextT = now + .05;
    while (nextT < now + .22) {
      const T = nextT, d = 30 / bpm(), b = step % 8, hot = mood === "end" || (mood === "guess" && left <= 12);
      if (T >= quiet && base && TH[mood]) { notes++; theme(TH[mood], T, d); } else if (T >= quiet && base) { notes++;
        if (b === 0 || b === 4) hit("dum", T, .85);
        if (b === 1 || b === 3 || b === 6) hit("tek", T, .3, 700);
        if (mood !== "lobby") { if (b === 2 || b === 6) hit("clap", T, .28, 900); hit("hat", T, .1, 6000); hit("hat", T + d / 2, .15, 6000); }
        if (hot) { hit("tek", T + d / 2, .2, 900); if (b % 2 === 0) hit("dum", T, .35); }
        if (b === 0 || b === 3 || b === 4 || b === 7) note(hz(BASS[Math.floor(step / 8) % 4]), T, d * .95, "sawtooth", .26, 420);
        const m = MEL[step % 32];
        if (m && (mood !== "lobby" || b % 2 === 0)) { note(hz(m), T, .32, "sawtooth", .1, 3000); if (hot) note(hz(m + 12), T, .2, "square", .035, 5000); }
      }
      step++; nextT += d;
    }
  }, 50);
  P.duck = d => { if (!bus) return; const T = c.currentTime; bus.gain.cancelScheduledValues(T); bus.gain.setTargetAtTime(Math.min(.16, base), T, .05); bus.gain.setTargetAtTime(base, T + d, .3); };
  P.talk = on => { if (on !== low) { low = on; if (c && out) out.gain.setTargetAtTime(vol(), c.currentTime, .15); } const v = on ? 0 : .55; if (v === base) return; base = v; if (bus) { bus.gain.cancelScheduledValues(c.currentTime); bus.gain.setTargetAtTime(v, c.currentTime, on ? .06 : .4); } };   // الموسيقى تتوقف ما دام أي مايك مفتوحاً
  P.guess = n => { [0, 4, 7].forEach((k, i) => tone(i * .06, .16, hz(74 + k + n * 2), 0, "triangle", .3)); };   // كل تخمين يصل يعلو النغم
  P.key = () => tone(0, .035, 900 + Math.random() * 500, 500, "triangle", .22);
  P.stop = d => { if (c) { quiet = c.currentTime + d; step = 0; } };
  document.addEventListener("visibilitychange", () => { if (c) document.hidden ? c.suspend() : c.resume().catch(() => {}); });
  // أول لمسة بأي مكان تشغّل الصوت، وبعد الانتقال لصفحة ثانية يكمّل وحده إذا سمح المتصفح
  ["pointerup", "touchend", "keydown"].forEach(k => addEventListener(k, () => { if (!c || c.state !== "running") on(); }, true)); try { if (sessionStorage.getItem("kh-aud") && !(navigator.userActivation && !navigator.userActivation.hasBeenActive && /iP(hone|ad)/.test(navigator.userAgent))) setTimeout(on, 200); } catch (e) {}
  document.addEventListener("touchend", () => { if (c && c.state !== "running" && !document.hidden) c.resume().catch(() => {}); }, true);   // الآيفون يوقف الأصوات لحظة فتح المايك
  document.addEventListener("input", () => play("key"));
  const play = (k, ...a) => { try { if (k === "talk" || ok()) P[k](...a); } catch (e) {} };
  const li = () => { let l = "ar"; try { l = JSON.parse(localStorage.getItem("kh-lang")) || (navigator.language || "ar").slice(0, 2); } catch (e) {} const k = ["ar", "en", "fr", "es", "tr"].indexOf(l); return k < 0 ? 1 : k; }, TX = {m: ["الموسيقى", "Music", "Musique", "Música", "Müzik"], s: ["المؤثرات", "Sound effects", "Effets", "Efectos", "Efektler"], t: ["الصوت", "Sound", "Son", "Sonido", "Ses"], on: ["🔊 الصوت شغّال", "🔊 Sound is on", "🔊 Son activé", "🔊 Sonido activado", "🔊 Ses açık"], off: ["🔇 الصوت مكتوم", "🔇 Muted", "🔇 Muet", "🔇 Silenciado", "🔇 Sessiz"], ok: ["تم", "Done", "OK", "Listo", "Tamam"]}, X = k => TX[k][li()];
  const label = () => { const b = document.getElementById("mute"); if (!b) return; b.textContent = muted ? "🔇" : "🔊"; b.setAttribute("aria-label", X("t")); };
  const level = () => { try { localStorage.setItem("kh-vol", JSON.stringify(V)); } catch (e) {} if (out) { const T = c.currentTime; [[out, vol()], [mus, mvol()]].forEach(([n, v]) => { n.gain.cancelScheduledValues(T); n.gain.setTargetAtTime(v, T, .03); }); } };
  const mute = v => { muted = v; try { localStorage.setItem("mute", muted ? "1" : "0"); } catch (e) {} on(); level(); label(); };
  // نفس لوحة الصوت في كل الألعاب: موسيقى لحالها، ومؤثرات لحالها
  function panel(el) {
    el.innerHTML = ["m", "s"].map(k => `<label class="vl"><span>${k === "m" ? "🎵" : "🔔"} ${X(k)}</span><input type="range" min="0" max="100" step="5" data-v="${k}" value="${Math.round(V[k] * 100)}" aria-label="${X(k)}"></label>`).join("") + `<button type="button" class="alt" data-mute aria-pressed="${muted}">${X(muted ? "off" : "on")}</button>`;
    el.querySelectorAll("[data-v]").forEach(r => { r.oninput = () => { V[r.dataset.v] = r.value / 100; if (muted) { mute(false); el.querySelector("[data-mute]").textContent = X("on"); } on(); level(); }; r.onchange = () => { if (r.dataset.v === "s") play("pop"); }; }); const b = el.querySelector("[data-mute]"); b.onclick = () => { mute(!muted); b.textContent = X(muted ? "off" : "on"); b.setAttribute("aria-pressed", muted); };
  }
  const css = document.createElement("style"); css.textContent = ".vl{display:block;text-align:start;font-weight:700;margin:12px 0;color:#17302f}.vl span{display:block;margin-bottom:4px}.vl input[type=range]{width:100%;height:34px;margin:0;padding:0;border:0;background:none;box-shadow:none;accent-color:#e4572e;touch-action:pan-x}"; document.head.appendChild(css);
  label(); if (document.getElementById("mute")) document.getElementById("mute").onclick = () => {
    on(); const d = document.createElement("div"); d.className = "ask"; d.innerHTML = `<div class="card center" role="dialog" aria-modal="true" aria-label="${X("t")}"><h2>${X("t")}</h2><div></div><button type="button">${X("ok")}</button></div>`; document.body.appendChild(d); panel(d.querySelector(".card div")); d.onclick = e => { if (e.target === d || e.target === d.firstChild.lastChild) d.remove(); };
  };
  document.addEventListener("click", e => { on(); if (e.target.closest("button")) play(e.target.id === "send" ? "boing" : "pop"); }, true);
  return {play, mood: (m, l) => { mood = m; left = l; }, left: l => { left = l; }, panel, cur: () => ({mood, notes, state: c ? c.state : "none", muted, m: V.m, s: V.s, mg: mus ? mus.gain.value : 0, sg: out ? out.gain.value : 0})};
})();
function confetti() {
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  const v = document.getElementById("fx"), x = v.getContext("2d"), W = v.width = innerWidth, H = v.height = innerHeight, C = ["#ffd166", "#e4572e", "#2ec4b6", "#fffaf0", "#ff6b9d"];
  const p = Array.from({length: 130}, () => ({x: Math.random() * W, y: -Math.random() * H * .6, v: 2 + Math.random() * 4, w: 6 + Math.random() * 7, a: Math.random() * 6, c: C[Math.floor(Math.random() * 5)]}));
  const t0 = performance.now();
  requestAnimationFrame(function f(t) {
    x.clearRect(0, 0, W, H); if (t - t0 > 4500) return;
    p.forEach(q => { q.y += q.v; q.a += .1; x.save(); x.translate(q.x + Math.sin(q.a) * 12, q.y); x.rotate(q.a); x.fillStyle = q.c; x.fillRect(-q.w / 2, -q.w / 4, q.w, q.w / 2); x.restore(); });
    requestAnimationFrame(f);
  });
}
