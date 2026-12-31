// ====== خامات وصدمات مشتركة بين هيصة والاختباء ======
// Surf: خرائط بروز وخشونة تُحسب من رسم الخامة نفسها، وإضاءة محسوبة مسبقاً مع لمعان وانعكاس الغرفة. Hit: صوت واهتزاز حسب قوة الضربة
const Surf = (() => {
  // لكل خامة: خشونة، ثم عمق البروز
  const KIND = {wood: [.5, 1.1], boards: [.3, 1.3], cloth: [.95, 1.2], sadu: [.96, 1], rug: [.97, .8], carpet: [.97, .8], damask: [.62, .5], plaster: [.88, 1], paint: [.45, .5], stripe: [.7, .5], tent: [.95, 1], subway: [.1, 1], zel: [.12, .7], mosaic: [.14, .9], slab: [.15, .5], check: [.13, .4], vinyl: [.2, .35], brick: [.92, 2.2], stone: [.68, 1.9], hedge: [.8, 2], grass: [.92, 1.7], leaf: [.42, .9], spice: [.95, 1.6], books: [.6, 1], goods: [.34, .4], art: [.22, .15], board: [.6, .3], plain: [.3, .4], wp: [.8, .6], sand: [.98, 1.3], asphalt: [.82, 1.6], glass: [.05, .2]};
  // خريطة واحدة: الاتجاه في الأحمر والأخضر، والخشونة في الأزرق. mode "n" اتجاه كامل، و"r" خشونة لمادة ستاندرد
  function pack(src, deep, half = 2, mode = "p") {
    const w = Math.max(32, src.width / half | 0), h = Math.max(32, src.height / half | 0), v = document.createElement("canvas"); v.width = w; v.height = h; const x = v.getContext("2d", {willReadFrequently: true}); x.drawImage(src, 0, 0, w, h); const d = x.getImageData(0, 0, w, h), p = d.data, L = new Float32Array(w * h); let m = 0; for (let i = 0; i < L.length; i++) m += L[i] = (p[i * 4] * .3 + p[i * 4 + 1] * .59 + p[i * 4 + 2] * .11) / 255; m /= L.length;
    for (let j = 0, i = 0; j < h; j++) { const a = (j + h - 1) % h * w, b = (j + 1) % h * w, c = j * w; for (let k = 0; k < w; k++, i++) { const l = (k + w - 1) % w, r = (k + 1) % w, X = cap((L[c + l] - L[c + r]) * deep * 2.2), Y = cap((L[b + k] - L[a + k]) * deep * 2.2), R = Math.max(.35, Math.min(1.65, 1 + (m - L[i]) * 1.1)), n = 1 / Math.sqrt(X * X + Y * Y + 1), o = i * 4; if (mode === "r") p[o] = p[o + 1] = p[o + 2] = Math.min(255, R * 155); else { p[o] = 128 + X * n * 127; p[o + 1] = 128 + Y * n * 127; p[o + 2] = mode === "n" ? 128 + n * 127 : R * 155; } p[o + 3] = 255; } }
    x.putImageData(d, 0, 0); return v;
  }
  const cap = v => v < -1.4 ? -1.4 : v > 1.4 ? 1.4 : v;
  // بيئة الغرفة: صورة مكعبة صغيرة تُلتقط مرة عند دخول الغرفة، لا كل لقطة
  const U = {eMap: {value: null}, ePos: {value: null}, eMin: {value: null}, eMax: {value: null}, eK: {value: 0}, grade: {value: 1}, who: {value: null}};
  function lit(m, o) {   // o: gr حبيبات، gk تكرارها، nm خريطة، nk عمق، rough، tier
    m.onBeforeCompile = q => {
      Object.assign(q.uniforms, U, {gr: {value: o.gr}, gk: {value: o.gk}, gl: m.gl = m.gl || {value: 0}, nmp: {value: o.nm || null}, rgh: {value: o.rough}, rk: {value: o.refl == null ? 1 : o.refl}});
      const T = o.tier, NM = T > 1 && o.nm;
      if (T) q.vertexShader = "attribute vec3 ld;\n" + (o.sway ? "uniform vec3 who;\n" : "") + (o.mr ? "attribute vec2 mr;\n" : "") + "varying vec3 vN2; varying vec3 vP2; varying vec3 vL2; varying vec2 vM2;\n" + q.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>\n${o.sway ? "{ vec3 dv = transformed - who; float dq = length(dv.xz), dk = max(0., 1. - dq / 1.5) * smoothstep(-.2, .5, transformed.y) * step(abs(dv.y), 2.6); transformed.xz += dv.xz / max(dq, .05) * dk * .42; transformed.y -= dk * .14; }" : ""}\nvN2 = mat3(modelMatrix) * normal; vP2 = (modelMatrix * vec4(position, 1.)).xyz; vL2 = ld; vM2 = ${o.mr ? "mr" : "vec2(-1., 0.)"};`);
      q.fragmentShader = q.fragmentShader.replace("#include <common>", `#include <common>
uniform sampler2D gr; uniform float gk; uniform float gl; uniform float grade;
${T ? "uniform float rgh; uniform float rk; uniform samplerCube eMap; uniform vec3 ePos; uniform vec3 eMin; uniform vec3 eMax; uniform float eK; varying vec3 vN2; varying vec3 vP2; varying vec3 vL2; varying vec2 vM2;" : ""}
${NM ? "uniform sampler2D nmp;" : ""}`).replace("#include <map_fragment>", "#include <map_fragment>\nvec3 tint = diffuseColor.rgb; diffuseColor.rgb *= .5 + texture2D(gr, vMapUv * gk).r;").replace("#include <opaque_fragment>", (T ? `{
  vec3 V = cameraPosition - vP2; float far = length(V); V /= far; vec3 N = normalize(vN2); if (dot(N, V) < 0.) N = -N; vec3 M = N; float rf = vM2.x < 0. ? rgh : vM2.x, mt = vM2.y;
  ${NM ? `float fd = 1. - smoothstep(7., 15., far);
  if (fd > 0.) { vec3 t = texture2D(nmp, vMapUv).xyz; vec2 b = t.xy * 2. - 1.; vec3 a1 = dFdx(vP2), a2 = dFdy(vP2); vec2 u1 = dFdx(vMapUv), u2 = dFdy(vMapUv); vec3 c1 = cross(a2, N), c2 = cross(N, a1), Tn = c1 * u1.x + c2 * u2.x, Bn = c1 * u1.y + c2 * u2.y; float k = max(dot(Tn, Tn), dot(Bn, Bn)); if (k > 0.) { k = inversesqrt(k); M = normalize(N + (Tn * b.x + Bn * b.y) * k * fd); } rf = clamp(rf * mix(1., t.z * 1.645, fd), .05, 1.); }` : ""}
  vec3 irr = vColor.rgb; float dl = length(vL2); vec3 L = dl > .001 ? vL2 / dl : N; float w0 = max(dot(N, L), 0.) * .8 + .28, w1 = max(dot(M, L), 0.) * .8 + .28;
  outgoingLight *= mix(1., clamp(w1 / w0, .5, 1.45), min(1., dl * 1.4));
  float gls = 1. - smoothstep(.12, .5, rf); vec3 F0 = mix(vec3(.04 + .05 * gls), tint * irr / max(max(irr.r, max(irr.g, irr.b)), .02) * .95, mt); float nv = max(dot(M, V), .001), fr = pow(1. - nv, 5.); vec3 F = F0 + (max(vec3(1. - rf), F0) - F0) * fr; vec3 H = normalize(L + V); float nh = max(dot(M, H), 0.), al = max(rf * rf, .03), a2 = al * al, dn = nh * nh * (a2 - 1.) + 1.;
  vec3 sp = F * min(a2 / (dn * dn) * .22, 2.6) * irr * max(dot(M, L), 0.) * dl;
  vec3 R = reflect(-V, M), iv = 1. / (R + sign(R) * 1e-4 + step(abs(R), vec3(0.)) * 1e-4), q1 = (eMax - vP2) * iv, q2 = (eMin - vP2) * iv, qm = max(q1, q2); float qd = max(0., min(min(qm.x, qm.y), qm.z)); vec3 D = vP2 + R * qd - ePos; vec3 io = step(eMin - .3, vP2) * step(vP2, eMax + .3); float in1 = io.x * io.y * io.z;
  vec3 ev = textureLod(eMap, D, rf * 5.6).rgb * eK * mix(.35, 1., in1); float oc = clamp(dot(irr, vec3(.4)) * 1.5, .15, 1.);
  outgoingLight = outgoingLight * (1. - mt * .5) + (sp + ev * F * oc * (1. + gls * .9 + mt * .7)) * rk;
}
` : "") + "outgoingLight = mix(outgoingLight, vec3(1.25, .5, .0) * .8, gl);\n#include <opaque_fragment>").replace("#include <colorspace_fragment>", "#include <colorspace_fragment>\nif (grade > 0.) { vec3 g = clamp(gl_FragColor.rgb, 0., 1.); g = mix(vec3(dot(g, vec3(.3, .59, .11))), g, 1.1); gl_FragColor.rgb = mix(g, g * g * (3. - 2. * g), .2); }");
    };
    m.customProgramCacheKey = () => "surf" + o.tier + (o.nm ? 1 : 0) + (o.mr ? 1 : 0) + (o.sway ? 1 : 0); return m;
  }
  // غبار ناعم: رسمة واحدة لكل الجزيئات
  function dust(T, n) {
    const v = document.createElement("canvas"); v.width = v.height = 64; const x = v.getContext("2d"); for (let i = 0; i < 9; i++) { const a = i * .7, X = 32 + Math.cos(a) * 9 * (i > 0), Y = 32 + Math.sin(a) * 9 * (i > 0), g = x.createRadialGradient(X, Y, 0, X, Y, 21); g.addColorStop(0, "rgba(255,255,255,.3)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, 0, 64, 64); }
    const g = new T.PlaneGeometry(1, 1), al = new T.InstancedBufferAttribute(new Float32Array(n), 1), m = new T.MeshBasicMaterial({map: new T.CanvasTexture(v), transparent: true, depthWrite: false}); g.setAttribute("ia", al);
    m.onBeforeCompile = q => { q.vertexShader = "attribute float ia; varying float vIa;\n" + q.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvIa = ia;"); q.fragmentShader = "varying float vIa;\n" + q.fragmentShader.replace("#include <map_fragment>", "#include <map_fragment>\ndiffuseColor.a *= vIa;"); }; m.customProgramCacheKey = () => "dust";
    const o = new T.InstancedMesh(g, m, n), P = Array.from({length: n}, () => ({l: 0, d: 1, x: 0, y: 0, z: 0, u: 0, v: 0, w: 0, s: 1, r: 0})), M = new T.Matrix4(), q = new T.Quaternion(), p = new T.Vector3(), s = new T.Vector3(), c = new T.Color(), Z = new T.Vector3(0, 0, 1), rq = new T.Quaternion(); let at = 0, live = 0; o.frustumCulled = false; o.visible = false; o.renderOrder = 4; for (let i = 0; i < n; i++) o.setColorAt(i, c);
    return {mesh: o, on: () => live > 0,
      puff(x, y, z, k, spread, size, col = 0xd9c7a8, life = .7) { for (let i = 0; i < k; i++) { const e = P[at], j = at; at = (at + 1) % n; const a = Math.random() * 6.283, f = spread * (.4 + Math.random() * .6); Object.assign(e, {l: life * (.7 + Math.random() * .5), x: x + Math.cos(a) * size * .4, y: y + Math.random() * size * .3, z: z + Math.sin(a) * size * .4, u: Math.cos(a) * f, v: .25 + Math.random() * f * .45, w: Math.sin(a) * f, s: size * (.6 + Math.random() * .7), r: a}); e.d = e.l; o.setColorAt(j, c.set(col)); } o.instanceColor.needsUpdate = true; live = 1; },
      step(dt, cam) { if (!live) { o.visible = false; return false; } live = 0; q.copy(cam.quaternion); P.forEach((e, i) => { if (e.l > 0) { e.l -= dt; live++; const f = Math.exp(-dt * 3.4); e.u *= f; e.w *= f; e.v *= f; e.x += e.u * dt; e.y += e.v * dt; e.z += e.w * dt; } const k = Math.max(0, e.l / e.d), z = e.l > 0 ? e.s * (1.7 - k) : 0; al.array[i] = k * k * .62; M.compose(p.set(e.x, e.y, e.z), rq.setFromAxisAngle(Z, e.r).premultiply(q), s.set(z, z, z)); o.setMatrixAt(i, M); }); al.needsUpdate = true; o.instanceMatrix.needsUpdate = true; o.visible = true; return true; }};
  }
  // متابعة السرعة: تنزل الجودة خطوة خطوة إن بطّأ الهاتف، وشاشة 30 (توفير الطاقة) لا تُحسب بطئاً
  function pacer(steps, limit = 20.5) {
    let sum = 0, n = 0, skip = 20, base = 0, last = null, i = 0, stop = false;
    return {tick(ms) { if (stop || ms > 220 || skip-- > 0) return; sum += ms; if (++n < 55) return; const a = sum / n; sum = n = 0; if (a <= limit) { last = null; return; } if (last && a > base * .93 && a > 30 && a < 36.5) { last.undo && last.undo(); stop = true; return; } if (i >= steps.length) { stop = true; return; } base = a; last = steps[i++]; last.go(); skip = 30; }, done: () => stop};
  }
  // إعدادات اللاعب: الجودة والاهتزاز، نفسها في اللعبتين
  const opt = k => { try { return localStorage.getItem("kh-o-" + k) || ""; } catch (e) { return ""; } };
  const optHtml = () => { const g = opt("gfx") || "auto", v = opt("hap") !== "0"; return `<div class="opt"><div role="group" aria-label="جودة الصورة">${[["auto", "تلقائي"], ["hi", "عالية"], ["lo", "خفيفة"]].map(q => `<button type="button" data-og="${q[0]}" aria-pressed="${g === q[0]}">${q[1]}</button>`).join("")}</div><button type="button" data-oh="1" aria-pressed="${v}">📳 اهتزاز</button></div>`; };
  document.addEventListener("click", e => { const g = e.target.closest("[data-og]"), h = e.target.closest("[data-oh]"); try { if (g) { localStorage.setItem("kh-o-gfx", g.dataset.og); ["kh-gq3", "kh-cq"].forEach(k => localStorage.removeItem(k)); document.querySelectorAll("[data-og]").forEach(b => b.setAttribute("aria-pressed", b === g)); document.dispatchEvent(new Event("gfx")); } if (h) { const on = opt("hap") === "0"; localStorage.setItem("kh-o-hap", on ? "1" : "0"); h.setAttribute("aria-pressed", on); Hit.set(!on); if (on) Hit.shake(.8); } } catch (x) {} });
  return {opt, optHtml, KIND, U, pack, lit, dust, pacer};
})();
const Hit = (() => {
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent); let lab = null, last = 0, off = false; try { off = localStorage.getItem("kh-o-hap") === "0"; } catch (e) {}
  // الآيفون بلا رقم للقوة: نقرة واحدة للخفيف وأكثر للقوي. لا يعمل على الإصدارات التي أوقفته
  const tap = () => { if (!lab) { lab = document.createElement("label"); lab.setAttribute("aria-hidden", "true"); lab.style.cssText = "position:fixed;left:-99px;top:0;width:1px;height:1px;overflow:hidden;opacity:0;pointer-events:none"; const i = document.createElement("input"); i.type = "checkbox"; i.tabIndex = -1; i.setAttribute("switch", ""); lab.append(i); lab.addEventListener("click", e => e.stopPropagation()); document.body.append(lab); } const f = document.activeElement; lab.click(); if (f && f !== document.activeElement && f.focus) f.focus({preventScroll: true}); };
  function shake(s) {   // s من 0 إلى 1
    const n = performance.now(); if (off || n - last < 70 || s < .06) return; last = n; s = Math.min(1, s);
    if (navigator.vibrate) return buzz(s < .35 ? Math.round(8 + s * 40) : s < .7 ? Math.round(12 + s * 50) : [Math.round(20 + s * 45), 25, Math.round(s * 30)]);
    if (ios) { const k = s < .4 ? 1 : s < .75 ? 2 : 3; for (let i = 0; i < k; i++) setTimeout(() => { try { tap(); } catch (e) {} }, i * 55); }
  }
  return {shake, set: v => { off = v; }};
})();
