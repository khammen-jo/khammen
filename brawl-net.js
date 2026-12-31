// ====== شبكة «هوشة»: ضغط اللقطات، التنعيم، التوقّع، السرعة المتكيّفة، وتوزيع اللاعبين على الغرف ======
// الملف لا يلمس الصفحة، فيعمل كما هو في المتصفح وفي اختبارات الضغط
const Net = (() => {
  const cl = (v, a, b) => v < a ? a : v > b ? b : v, AT = ["", "p", "k", "d", "w", "t"], R = 1.75, NOSEQ = 65535;
  // --- لقطة: 39 بايت للاعب، وبايت واحد لمن خرج من الجولة ---
  function enc(F, seq, r, KN) {
    const b = new DataView(new ArrayBuffer(24 + F.c.length * 39 + F.I.length * 17)); let o = 0; const u8 = v => b.setUint8(o++, v), i16 = v => { b.setInt16(o, cl(Math.round(v * 400), -32767, 32767), true); o += 2; };
    b.setFloat32(0, F.t, true); b.setUint16(4, seq, true); o = 6; u8(F.c.length); u8(F.I.length); u8(r & 255); o = 12; const g = new Uint8Array(12); F.gone.forEach(i => { if (i < 96) g[i >> 3] |= 1 << (i & 7); }); g.forEach(u8);
    F.c.forEach(c => {
      u8((c.dead ? 1 : 0) | (c.ko ? 2 : 0) | (c.air ? 4 : 0) | (c.ch ? 8 : 0) | (c.hl ? 16 : 0) | (c.hu ? 32 : 0) | (c.sf ? 64 : 0) | (c.win ? 128 : 0)); if (c.dead) return;
      u8(AT.indexOf(c.at) & 15); u8(Math.min(255, c.dz)); i16(Math.max(-40, c.gy)); i16(c.p[0]); i16(c.p[1]); i16(c.p[2]);
      for (let k = 3; k < 21; k += 3) { let w = 0; for (let j = 0; j < 3; j++) w = w << 10 | cl(Math.round((c.p[k + j] - c.p[j] + R) / (2 * R) * 1023), 0, 1023); b.setUint32(o, w, true); o += 4; } for (let k = 0; k < 3; k++) b.setInt8(o++, Math.round(c.f[k] * 127)); u8(0);
    });
    F.I.forEach(i => { b.setUint16(o, i.id & 65535, true); o += 2; u8(KN.indexOf(i.k)); u8(Math.min(255, (i.fz || 0) * 40)); u8(i.p.length); for (let k = 0; k < 6; k++) i16(i.p[k] || 0); }); return new Uint8Array(b.buffer, 0, o);
  }
  function dec(u, KN) {
    const b = new DataView(u.buffer, u.byteOffset, u.byteLength); let o = 6; const i16 = () => { const v = b.getInt16(o, true) / 400; o += 2; return v; }, u8 = () => b.getUint8(o++), F = {t: b.getFloat32(0, true), seq: b.getUint16(4, true), gone: new Set(), c: [], I: []}, n = u8(), m = u8(); F.r = u8(); o = 12;
    for (let k = 0; k < 12; k++) { const g = u8(); for (let j = 0; j < 8; j++) if (g >> j & 1) F.gone.add(k * 8 + j); }
    for (let i = 0; i < n; i++) {
      const f = u8(), c = {dead: !!(f & 1), ko: !!(f & 2), air: !!(f & 4), ch: !!(f & 8), hl: !!(f & 16), hu: !!(f & 32), sf: !!(f & 64), win: !!(f & 128), at: "", dz: 0, p: [], f: [0, 0, 1], gy: -40}; F.c.push(c); if (c.dead) { for (let k = 0; k < 7; k++) c.p.push(0, -60, 0); continue; }
      c.at = AT[u8()] || ""; c.dz = u8(); c.gy = i16(); c.p.push(i16(), i16(), i16()); for (let k = 0; k < 6; k++) { const w = b.getUint32(o, true); o += 4; for (let j = 0; j < 3; j++) c.p.push(c.p[j] + (w >>> (20 - j * 10) & 1023) / 1023 * 2 * R - R); } c.f = [b.getInt8(o++) / 127, b.getInt8(o++) / 127, b.getInt8(o++) / 127]; o++;
    }
    for (let i = 0; i < m; i++) { const id = b.getUint16(o, true); o += 2; const k = KN[u8()], fz = u8() / 40, l = u8(), p = []; for (let j = 0; j < 6; j++) { const v = i16(); if (j < l) p.push(v); } F.I.push({id, k, fz, p}); } return F;
  }

  // --- عند الضيف: مخزن قصير يخفي التأخير المتذبذب والحزم الضائعة، ويطول ويقصر وحده ---
  const mix = (a, b, k) => a + (b - a) * k;
  function Interp() {
    let L = [], off = null, jit = .02, sp = .045, last = 0, ls = -1, rx = 0, lost = 0, loss = 0, delay = .09, dry = 0;
    const T = {
      reset() { L = []; off = null; last = 0; }, get len() { return L.length; }, get jit() { return jit; }, get loss() { return loss; }, get delay() { return delay; }, get dry() { return dry; }, latest: () => L[L.length - 1],
      push(F, n) {
        if (F.seq !== NOSEQ) { const d = ls < 0 ? 1 : (F.seq - ls + 65535) % 65535; if (d && d < 3000) { lost += d - 1; ls = F.seq; } else if (d >= 65535 - 60) lost = Math.max(0, lost - 1); else ls = F.seq; } rx++;
        const o = F.t - n; if (off == null || Math.abs(o - off) > .8) { off = o; L = []; last = 0; } else { jit += (Math.min(.25, Math.abs(o - off)) - jit) * .06; off += (o - off) * (o > off ? .12 : .02); }
        let i = L.length; while (i && L[i - 1].t > F.t) i--; if (i && L[i - 1].t === F.t) return; if (i === L.length && i) sp += (Math.min(.3, F.t - L[i - 1].t) - sp) * .08; L.splice(i, 0, F); if (L.length > 24) L.shift(); last = n;
      },
      // كل ثانية: تقرير لصاحب الغرفة
      stat() { const t = rx + lost, l = t ? lost / t : 1; loss += (l - loss) * .5; const r = {n: rx, l: Math.round(loss * 100) / 100, j: Math.round(jit * 1000)}; rx = lost = 0; return r; },
      silent: n => last ? n - last : 0,
      at(n, dt, own, lead) {
        if (!L.length) return null; const want = cl(.02 + jit * 1.7 + sp * (1.05 + Math.min(1.1, loss * 6)), .05, .36); delay += (want - delay) * Math.min(1, dt * (want > delay ? 4 : .8));
        const pick = t => { let i = L.length - 1; while (i > 0 && L[i].t > t) i--; const A = L[i], B = L[i + 1]; if (B) return [A, B, cl((t - A.t) / (B.t - A.t), 0, 1)]; const P = L[i - 1]; if (!P || t <= A.t || A.t - P.t > .3) return [A, A, 0]; return [P, A, 1 + Math.min(.12, t - A.t) / (A.t - P.t) * .85]; };   // انقطعت الحزم لحظة: نكمل بنفس الاتجاه قليلاً بدل التجمّد
        const t = n + off - delay, [A, B, k] = pick(t), [A2, B2, k2] = pick(t + lead); if (t > L[L.length - 1].t + .12) dry += dt;
        const one = (a, b, k) => { if (!a) return b; if (!b || a.dead !== b.dead || Math.hypot(a.p[0] - b.p[0], a.p[2] - b.p[2]) > 4) return k < .5 ? a : b || a; if (a === b) return a; return {...(k < .5 ? a : b), p: a.p.map((v, i) => mix(v, b.p[i], k)), f: a.f.map((v, i) => mix(v, b.f[i], k)), gy: k < .5 ? a.gy : b.gy}; };
        return {t: mix(A.t, B.t, Math.min(1, k)), gone: B.gone, c: B.c.map((c, i) => i === own ? one(A2.c[i], B2.c[i], k2) : one(A.c[i], c, k)), I: B.I.map(i => { const a = A.I.find(q => q.id === i.id); return a && a !== i && a.p.length === i.p.length ? {...i, p: a.p.map((v, j) => mix(v, i.p[j], k))} : i; })};
      }
    }; return T;
  }

  // --- توقّع حركة لاعبك: يتحرك فور لمس العصا، والحكم على الضربات يبقى عند صاحب الغرفة ---
  function Predict() {
    let vx = 0, vz = 0, H = [], sx = null, sz = 0, wx = 0, wz = 0, trust = 1, ox = 0, oz = 0, T = 0;
    return {reset() { H = []; vx = vz = ox = oz = 0; sx = null; trust = 1; },
      step(c, inp, dt, lat, speed, grip) {
        if (dt <= 0) return [ox, oz]; T += dt; lat = cl(lat, 0, .4); const ok = c && !c.dead && !c.ko && !c.hl && !c.air && !c.ch && c.at !== "d", k = Math.min(1, dt * (grip ? 9 : 1.7)); vx += ((ok ? inp.x * speed : 0) - vx) * k; vz += ((ok ? inp.z * speed : 0) - vz) * k;
        if (c && !c.dead) { if (sx != null) { const a = (c.p[0] - sx) / dt, b = (c.p[2] - sz) / dt; if (Math.hypot(a, b) < 25) { const q = Math.min(1, dt * 10); wx += (a - wx) * q; wz += (b - wz) * q; } } sx = c.p[0]; sz = c.p[2]; }
        H.push([T, vx, vz, dt]); while (H.length && H[0][0] < T - .8) H.shift(); let ax = 0, az = 0, ex = 0, ez = 0; for (const h of H) if (h[0] > T - lat) { ax += h[1] * h[3]; az += h[2] * h[3]; } else { ex = h[1]; ez = h[2]; }
        const e2 = ex * ex + ez * ez, t = !ok ? 0 : e2 < 1.4 ? 1 : cl((wx * ex + wz * ez) / e2 * 1.25, 0, 1); trust += (t - trust) * Math.min(1, dt * (t < trust ? 9 : 4)); const m = Math.hypot(ax, az), s = trust * (m > 1.3 ? 1.3 / m : 1), q = Math.min(1, dt * 18); ox += (ax * s - ox) * q; oz += (az * s - oz) * q; return [ox, oz];
      }};
  }

  // --- عند صاحب الغرفة: سرعة إرسال لكل لاعب وحده. من ضعف نته لا يبطّئ غيره ---
  function Rate(relay) {
    const lo = relay ? 80 : 40, hi = relay ? 200 : 125; let gap = relay ? 85 : 45, best = 9999, at = 0, seq = 0; const r = {bad: 0, loss: 0, rtt: 0, get gap() { return gap; },
      due(now, floor) { if (now - at < Math.max(gap, floor || 0) - 4) return false; at = now; return true; }, seq: () => { const s = seq; seq = (seq + 1) % 65535; return s; },
      choke() { gap = Math.min(hi, gap * 1.25); r.bad = Math.min(5, r.bad + 1); },
      report(q, rtt) { r.loss = +q.l || 0; if (rtt > 0) { r.rtt = r.rtt ? r.rtt + (rtt - r.rtt) * .4 : rtt; best = Math.min(best * 1.01 + .2, rtt); } if (r.loss > .22 || (+q.j || 0) > 110 || r.rtt > best + 220) r.choke(); else { gap = Math.max(lo, gap - 5); r.bad = Math.max(0, r.bad - 1); } }}; return r;   // يهبط بسرعة ويرجع بالتدريج
  }

  // --- لاعبون عشوائيون: كل غرفة فيها مكان تعلن عن نفسها، والقادم يختار. لا قائمة مركزية ولا حد لعدد الغرف ---
  function Finder(o) {   // o: {pub(ad), join(code, g) -> Promise<bool>, open() -> code, leave(), n(), cap(), now, wait}
    const R = new Map(), skip = new Map(), now = o.now || Date.now, wait = o.wait || (ms => new Promise(r => setTimeout(r, ms))), PER = 2000; let mine = "", over = false, lastAd = 0, lastN = -1, opened = 0, busy = false;
    const fresh = () => { const t = now(), l = []; R.forEach((r, c) => { if (t - r.at > Math.max(6500, period() * 2.6)) R.delete(c); else if (c !== mine && r.n < r.m && !(skip.get(c) > t)) l.push(r); }); return l; }, period = () => PER * Math.max(1, R.size / 25);
    const best = l => { l.sort((a, b) => b.n - a.n); const top = l.filter(r => r.n >= l[0].n - 2).slice(0, 12); return top[Math.floor(Math.random() * top.length)]; };
    const api = {
      hear(a) { if (!a || typeof a.c !== "string" || !/^[A-Z2-9]{10}$/.test(a.c)) return; if (!(a.n > 0)) return R.delete(a.c); if (R.size > 600 && !R.has(a.c)) return; R.set(a.c, {c: a.c, g: a.g | 0, n: a.n | 0, m: Math.min(10, a.m | 0), at: now()}); },
      get rooms() { return R.size; }, get mine() { return mine; }, stop() { if (mine) o.pub({c: mine, n: 0}); over = true; mine = ""; },
      async seek() {   // يرجع true إذا دخل غرفة، وإلا فتح واحدة
        busy = true; mine = ""; const t0 = now(); while (!over && now() - t0 < 2300 && !(fresh().some(r => r.n > 1) && now() - t0 > 700)) await wait(120);
        for (let k = 0; k < 5 && !over; k++) { const l = fresh(); if (!l.length) break; const r = best(l); if (await o.join(r.c, r.g)) { busy = false; return true; } skip.set(r.c, now() + 9000); }
        if (over) return false; mine = await o.open(); opened = now(); lastAd = 0; lastN = -1; busy = false; return false;
      },
      adopt(c) { mine = c; opened = 0; lastAd = 0; lastN = -1; },
      get listen() { return busy || !mine || now() - opened < 45000 && o.n() < 2; },
      async tick() {   // كل ربع ثانية
        if (over || busy || !mine) return; const n = o.n(), m = o.cap(), t = now(); if (n !== lastN && t - lastAd > 350 || t - lastAd > period() * (.85 + Math.random() * .3)) { if (n < m || lastN < m) o.pub({c: mine, g: o.g ? o.g() : 0, n, m}); lastN = n; lastAd = t; }
        // فتح غرفة ولم يأتِ أحد، وهناك غرفة أخرى: ينضم إليها حتى لا يبقى كل واحد وحده
        if (n < 2 && opened && t - opened > 900 && t - opened < 45000) { const l = fresh().filter(r => r.n > 1 || r.c < mine); if (l.length && Math.random() < .3) { busy = true; const r = best(l), old = mine; if (await o.join(r.c, r.g, true)) { o.pub({c: old, n: 0}); mine = ""; } else skip.set(r.c, now() + 9000); busy = false; } }
      }
    }; return api;
  }
  return {enc, dec, Interp, Predict, Rate, Finder, NOSEQ};
})();
if (typeof module !== "undefined") module.exports = Net;
