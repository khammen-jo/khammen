// ====== المخرج: حماس الجولة يحرك الجمهور والصوت والكاميرا معاً، ولكل جولة جوّ وأغراض مختلفة ======
const Live = (() => {
  let hype = 0, air = null, uT = {value: 0}, uK = {value: 0}, props = [], kinds = [], mood = "gold", fw = 0, sprites = [];
  const EMO = ["😂", "😡", "👏", "😱", "😎", "❤️"], hash = t => { let h = 7; for (let i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) | 0; return Math.abs(h); }, seed = () => hash((S.players[0] ? S.players[0].id : "") + S.r + S.k);
  // لون السماء، الشمس، شدتها، السماء المنتشرة، الانعكاس، الضباب، تعتيم الرمل، بلل الأرض، الجسيمات
  const MOOD = {
    gold: {d: [1, 1, 1], s: null, k: 1, h: 1, e: 1, f: null, sea: 1, wet: 1, a: 0},
    dusk: {d: [.95, .62, .78], s: "#ffab7a", k: .92, h: .9, e: .8, f: ["#d98a86", 60, 200], sea: .8, wet: 1, a: 3},
    night: {d: [.1, .13, .3], s: "#e9e2ff", k: .66, h: .5, e: .26, f: ["#10162c", 34, 120], sea: .2, wet: .9, a: 3},
    rain: {d: [.42, .5, .6], s: "#dfe8f2", k: .62, h: 1.1, e: .85, f: ["#6f7f8c", 30, 130], sea: .55, wet: .42, a: 1},
    storm: {d: [.95, .72, .48], s: "#ffc98c", k: .8, h: .95, e: .7, f: ["#cf9a62", 26, 95], sea: .95, wet: 1.1, a: 2}
  };
  const BY = {desert: ["gold", "night", "storm", "dusk"], tent: ["night", "gold", "dusk"], petra: ["dusk", "gold", "night", "storm"], village: ["gold", "rain", "night", "dusk"], souq: ["dusk", "rain", "gold", "night"]};
  function sky2() {   // تُستدعى بعد كل ضبط للسماء
    if (!S || !T3) return; const th = S.phase === "end" ? "tent" : MG[S.k] ? MG[S.k].th : "tent"; mood = S.phase === "end" ? "night" : BY[th][seed() % BY[th].length]; const m = MOOD[mood];
    dome.material.color.setRGB(...m.d); glow.visible = mood === "gold" || mood === "dusk"; if (m.s) sun.color.set(m.s); hemi.intensity = (Q > 1 ? .55 : 2.1) * m.h; sun.intensity = (Q > 1 ? 3.5 : 2.6) * m.k; if (m.f) { scene.background.set(m.f[0]); scene.fog.color.set(m.f[0]); scene.fog.near = m.f[1]; scene.fog.far = m.f[2]; } scene.environmentIntensity = m.e; sea.material.color.set(THEME[th][1]).multiplyScalar(m.sea);
    if (Q && !air) { air = mkAir(Q > 1 ? 140 : 60); scene.add(air); } if (air) { air.visible = Q > 0 && m.a > 0; uK.value = m.a; air.material.color.set(m.a === 1 ? "#cfe0ee" : m.a === 2 ? "#e8bd83" : "#ffd98a"); air.material.opacity = m.a === 1 ? .6 : m.a === 2 ? .4 : .75; }
  }
  // مطر أو رمل أو يراعات: رسمة واحدة، والحركة كلها على معالج الرسوم
  function mkAir(n) {
    const g = new T3.PlaneGeometry(1, 1), a = new Float32Array(n * 3); for (let i = 0; i < a.length; i++) a[i] = Math.random(); g.setAttribute("sd", new T3.InstancedBufferAttribute(a, 3)); const m = new T3.MeshBasicMaterial({transparent: true, depthWrite: false, fog: false});
    m.onBeforeCompile = q => { q.uniforms.uT = uT; q.uniforms.uK = uK; q.vertexShader = "attribute vec3 sd; uniform float uT; uniform float uK; varying vec2 vQ;\n" + q.vertexShader.replace("#include <project_vertex>", `vec3 c = vec3(cameraPosition.x, 0., cameraPosition.z - cameraPosition.y * .75); vec3 w; vec2 z;
if (uK < 1.5) { w = vec3((sd.x - .5) * 34., 18. * fract(sd.y - uT * (1.1 + sd.z * .3)), (sd.z - .5) * 40.); w.x += w.y * .12; z = vec2(.05, 1.5); }
else if (uK < 2.5) { w = vec3((fract(sd.x + uT * (.22 + sd.z * .16)) - .5) * 44., .3 + sd.y * sd.y * 8. + sin(uT * 2. + sd.x * 20.) * .4, (sd.z - .5) * 40.); z = vec2(.55 + sd.y * .8, .035); }
else { w = vec3((sd.x - .5) * 32. + sin(uT * .5 + sd.y * 40.) * 1.6, .8 + sd.y * 6. + sin(uT * .8 + sd.x * 30.) * .7, (sd.z - .5) * 34.); z = vec2(.09) * (.5 + .5 * sin(uT * 2.2 + sd.x * 60.)); }
vQ = position.xy * 2.; vec4 mvPosition = viewMatrix * vec4(w + c, 1.); mvPosition.xy += position.xy * z; gl_Position = projectionMatrix * mvPosition;`); q.fragmentShader = "varying vec2 vQ;\n" + q.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\ndiffuseColor.a *= max(0., 1. - dot(vQ, vQ));"); };
    m.customProgramCacheKey = () => "air"; const o = new T3.InstancedMesh(g, m, n), I = new T3.Matrix4(); for (let i = 0; i < n; i++) o.setMatrixAt(i, I); o.frustumCulled = false; o.renderOrder = 4; return o;
  }
  // ====== أغراض حول الساحة: تتدحرج وترتدّ حين يصدمها أحد. شكلية فقط، فلا تغيّر نتيجة اللعبة ======
  const KIND = {
    ball: [.42, .72, () => [[G3.low(), "#f5f5f0", 0, 0, 0, .42], ...[[0, 1, 0], [0, -1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]].map(q => [G3.low(), "#22262b", q[0] * .3, q[1] * .3, q[2] * .3, .16])]],
    melon: [.5, .3, () => [[G3.low(), "#2f8f46", 0, 0, 0, .5, .46, .46], ...Array.from({length: 5}, (_, i) => [G3.tor(), "#1c5f2d", 0, 0, 0, .455, .455, .3, i * .63, Math.PI / 2])]],
    pot: [.42, .22, () => [[G3.low(), "#b5623b", 0, -.06, 0, .42, .38, .42], [G3.cyl(), "#c9764c", 0, .32, 0, .2, .2, .2], [G3.cyl(), "#d98a5e", 0, .43, 0, .27, .06, .27]]],
    tyre: [.45, .5, () => [[G3.tor(), "#26282c", 0, 0, 0, .38, .38, .75], [G3.cyl(), "#c9d1d6", 0, 0, 0, .17, .1, .17, Math.PI / 2]]]
  }, NO = new Set(["goal", "tomato", "coins", "dig", "tug", "wall", "bull", "chairs", "rain", "color"]);
  function build(s) {
    props = []; kinds = []; sprites = chars.map(() => null); hype = .15; const m = MG[s.k]; [TXC["f" + s.k]].forEach(() => { ["fm" + s.k + true, ...Object.keys(FL).map(d => "sm" + s.k + d + true)].forEach(k => { const q = gc[k]; if (!q || !q.isMaterial) return; if (q.r0 == null) q.r0 = q.roughness; q.roughness = q.r0 * MOOD[mood].wet; }); });
    if (s.phase === "end" || !m || m.f !== "w" || NO.has(s.k) || !Q) return; const h = seed(), K = Object.keys(KIND), a = K[h % 4], b = K[(h >> 3) % 4 === h % 4 ? (h + 1) % 4 : (h >> 3) % 4]; [a, b].forEach((k, j) => { const n = Q > 1 ? 4 : 2, o = inst(memo("pr" + k, () => fuse(KIND[k][2]())), vmat(), n); o.castShadow = true; root.add(o); kinds.push(o); for (let i = 0; i < n; i++) { const sd = (h >> (i + j)) % 97 / 97, q = i % 2 ? 1 : -1; props.push({o, i, k, r: KIND[k][0], b: KIND[k][1], x: q * (HX - 1), y: KIND[k][0], z: (sd * 1.6 - .8) * HZ * (j ? 1 : -1) + i * .9 - 1.5, vx: 0, vy: 0, vz: 0, q: new T3.Quaternion(), aw: 1, at: 0}); } });
  }
  function shove2(p, x, z, up) { p.vx += x; p.vz += z; p.vy += up; const v = hyp(p.vx, p.vz); if (v > 13) { p.vx *= 13 / v; p.vz *= 13 / v; } p.aw = 1.2; }
  function roll(dt, now) {
    if (!props.length) return; const d = Math.min(dt, .033), M = dm(), ch = new Set();
    props.forEach((p, n) => {
      chars.forEach((c, i) => { if (!c.g.visible || c.y > 1.3) return; const x = p.x - c.x, z = p.z - c.z, q = hyp(x, z), R = p.r + .5; if (q >= R || q < .001) return; const u = c.uv || [0, 0], k = Math.max(0, (u[0] * x + u[1] * z) / q); p.x = c.x + x / q * R; p.z = c.z + z / q * R; const need = k * 1.25 - (p.vx * x + p.vz * z) / q; if (k > .8 && need > .3) { shove2(p, x / q * need + rnd(-.3, .3), z / q * need + rnd(-.3, .3), Math.min(3, need * .35)); if (now - p.at > 220) { p.at = now; const s = Math.min(.5, k / 14); Snd.play("hit", s, p.k === "pot" ? "stone" : "wood", p.k === "tyre"); if (c.me) Hit.shake(s * .7); hype += .02; } } else p.aw = 1; });
      if (p.aw <= 0) return; for (let j = n + 1; j < props.length; j++) { const o = props[j], x = o.x - p.x, z = o.z - p.z, q = hyp(x, z), R = p.r + o.r; if (q < R && q > .001) { const v = ((p.vx - o.vx) * x + (p.vz - o.vz) * z) / q, w = (R - q) / 2; p.x -= x / q * w; p.z -= z / q * w; o.x += x / q * w; o.z += z / q * w; o.aw = 1; if (v > 0) { p.vx -= x / q * v * .8; p.vz -= z / q * v * .8; o.vx += x / q * v * .8; o.vz += z / q * v * .8; } } }
      p.vy -= 20 * d; p.x += p.vx * d; p.y += p.vy * d; p.z += p.vz * d; if (p.y < p.r) { p.y = p.r; if (p.vy < -2.2) { if (dustM && p.vy < -4) dustM.puff(p.x, .06, p.z, 2, .8, .3, DUSTC[soil()], .4); p.vy *= -p.b; } else p.vy = 0; }
      const X = HX - p.r, Z = HZ - p.r; if (Math.abs(p.x) > X) { p.x = Math.sign(p.x) * X; p.vx *= -.6; } if (Math.abs(p.z) > Z) { p.z = Math.sign(p.z) * Z; p.vz *= -.6; } const f = Math.exp(-d * (p.y > p.r + .02 ? .2 : p.k === "pot" ? 2.6 : 1.1)); p.vx *= f; p.vz *= f; const v = hyp(p.vx, p.vz); if (v > .02) p.q.premultiply(IK.q.setFromAxisAngle(IK.p.set(p.vz / v, 0, -p.vx / v), v * d / p.r)); p.aw = v > .12 || p.y > p.r + .01 ? 1 : p.aw - d * 3;
      M.position.set(p.x, p.y, p.z); M.quaternion.copy(p.q); M.scale.set(1, 1, 1); M.updateMatrix(); p.o.setMatrixAt(p.i, M.matrix); ch.add(p.o);
    }); if (ch.size) { M.rotation.set(0, 0, 0); ch.forEach(o => { o.instanceMatrix.needsUpdate = true; }); }
  }
  function blast(x, z, s) { hype += s * .3; props.forEach(p => { const a = p.x - x, b = p.z - z, q = hyp(a, b) || 1; if (q < 3.2) shove2(p, a / q * s * 7 * (1 - q / 4), b / q * s * 7 * (1 - q / 4), s * 3.4); }); }
  // ====== تعابير فوق الرأس ======
  function emote(i, n) { const c = chars[i]; if (FLAT || !c || !EMO[n]) return; if (sprites[i]) root.remove(sprites[i].o); const o = new T3.Sprite(memo("em" + n, () => { const v = document.createElement("canvas"); v.width = v.height = 96; const x = v.getContext("2d"); x.font = "70px system-ui"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(EMO[n], 48, 52); const t = new T3.CanvasTexture(v); t.colorSpace = T3.SRGBColorSpace; return {mat: new T3.SpriteMaterial({map: t, depthTest: false, transparent: true, toneMapped: false, fog: false})}; }).mat); o.renderOrder = 6; o.keep = 1; root.add(o); sprites[i] = {o, t: 0}; Snd.play("pop"); if (n === 2) cheer = Math.max(cheer, .8); }
  function step(dt, now) {
    uT.value += dt; if (S.phase === "play" && F.T <= 10) hype = Math.max(hype, .5 + (10 - F.T) * .04); hype = Math.min(1, hype) * Math.exp(-dt * .5); hype = Math.max(hype, .12); if (hype > .72) cheer = Math.max(cheer, .3);
    Snd.play("bed", S.phase === "play" || S.phase === "res" || S.phase === "end" ? (crowd && crowd.length || !Q ? .2 + hype * .8 : .1) : .16, MOOD[mood].a === 1 ? 1 : 0, MOOD[mood].a === 2 ? 1 : 0); roll(dt, now);
    sprites.forEach((s, i) => { if (!s) return; s.t += dt; const c = chars[i]; if (s.t > 1.9 || !c) { root.remove(s.o); sprites[i] = null; return; } const k = s.t < .18 ? s.t / .18 * 1.25 : s.t < .28 ? 1.25 - (s.t - .18) * 2.5 : s.t > 1.6 ? (1.9 - s.t) / .3 : 1, z = 1.75 * k * (1 - chase.on * .3); s.o.scale.set(z, z, 1); s.o.position.set(c.x, c.y + 4.5 + Math.sin(s.t * 7) * .08, c.z); });
    if (S.phase === "end" && Q && now - fw > 750) { fw = now; const e = ["", rnd(-6, 6), rnd(6, 9.5), rnd(-9, -4)]; burst(e, one([0xffd166, 0xff5a7a, 0x5dd6ff, 0x9dff7a, 0xd59bff]), 16, 5); }
  }
  // ====== الفائز على الكاميرا بعد كل جولة ======
  let wk = 0; const wins = () => { if (!S || S.phase !== "res") return S && S.wc || []; if (S.wc) return S.wc; const m = Math.max(...S.players.map(p => p.add)); return S.wc = m > 0 && F ? S.players.map((p, i) => i).filter(i => S.players[i].add === m && F.p[i] && !(F.p[i][4] & 1)) : []; };
  function shot(dt, now) {
    const l = S.phase === "res" ? wins() : [], c = l.length ? chars[l[0]] : null; if (!c) { wk = 0; return; } wk = Math.min(1, wk + dt * 1.3); const k = wk * wk * (3 - 2 * wk), a = Math.sin(now / 2600) * .5, D = cam.aspect < 1 ? 13 : 9, q = IK.cq || (IK.cq = new T3.Quaternion()), p = IK.cp || (IK.cp = new T3.Vector3()); q.copy(cam.quaternion); p.copy(cam.position); cam.position.set(c.x + Math.sin(a) * D, c.y + 3.4, c.z + Math.cos(a) * D); cam.lookAt(c.x, c.y + (cam.aspect < 1 ? -.9 : .6), c.z); q.slerp(cam.quaternion, k); p.lerp(cam.position, k); cam.quaternion.copy(q); cam.position.copy(p);
    if (now - fw > 520 && Q) { fw = now; burst(["", c.x + rnd(-2, 2), 4.2, c.z + rnd(-1, 1)], one([0xffd166, 0xff5a7a, 0x5dd6ff]), 7, 3); }
  }
  // ====== عقل البوت: لكل واحد طبع ومهارة، يخطئ ويتردد وينتقم ممن دفشه ======
  const SPITE = new Set(["sumo", "hill", "mansaf", "balloon", "chicken", "cars", "spin"]), rate = () => { const v = load("skl"); return typeof v === "number" ? cl(v, .2, .95) : .5; };
  function brain(p, m, dt) {
    const b = p.br || (p.br = {s: cl(rate() + rnd(-.22, .22), .12, 1), a: Math.random(), hz: 0, x: 0, z: 0}), g = p.gr; if (g && !g.dead && W.t < p.gt && b.a > .4 && SPITE.has(W.k) && !p.ca && (m.f !== "c" || hyp(p.x, p.z) < W.R - 1.4 && hyp(g.x, g.z) < W.R)) { const d = go(p, g.x, g.z, .2); if (d < 1.6 && Math.random() < .05 + b.s * .1) p.b = 1; }
    if (b.hz > W.t) { p.ix *= .15; p.iz *= .15; } else if (m.f !== "t" && !m.edge && Math.random() < dt * (1 - b.s) * .28) b.hz = W.t + rnd(.15, .45);
    const k = Math.min(1, dt * (9 + b.s * 13)); b.x += (p.ix - b.x) * k; b.z += (p.iz - b.z) * k; if (m.f === "w" || m.f === "c") { p.ix = b.x; p.iz = b.z; }
    if (m.live && m.f === "c" && !m.car && b.s > .3) { const r = hyp(p.x + p.vx * .22, p.z + p.vz * .22); if (r > W.R - .55 && hyp(p.x, p.z) > .5) { const q = hyp(p.x, p.z); p.ix = -p.x / q; p.iz = -p.z / q; } }
  }
  const pace2 = p => 5.55 + (p.br ? p.br.s : .5) * 1.1;
  function learned(place, n) { if (!solo) return; keep("skl", +cl(rate() + (place <= 1 ? .07 : place >= n - 2 ? -.07 : 0), .2, .95).toFixed(2)); }
  // ====== ألقاب آخر اللعبة ======
  const AW = [["push", "💪", "ملك الدفش"], ["jump", "🦘", "نطّاط الحارة"], ["dist", "🏃", "ما بيوقف مكانه"], ["fall", "🙃", "أكثر واحد طلع"], ["hurt", "🎯", "الكل مستلمه"]];
  const stat = (p, k, v = 1) => { const q = p && p.q; if (!q) return; const s = q.sx || (q.sx = {}); s[k] = (s[k] || 0) + v; };
  function awards(l) { const used = new Set(), o = []; AW.forEach(([k, i, t]) => { const b = l.filter(p => p.sx && p.sx[k] > (k === "dist" ? 60 : 1) && !used.has(p.id)).sort((a, c) => c.sx[k] - a.sx[k])[0]; if (b && o.length < 3) { used.add(b.id); o.push([b.name, i, t]); } }); return o; }
  return {sky: sky2, build, step, shot, wins, blast, emote, brain, pace: pace2, learned, stat, awards, EMO, hype: v => { hype += v; }, get mood() { return mood; }, set mood(v) { mood = v; }, props: () => props, MOOD, BY};
})();
