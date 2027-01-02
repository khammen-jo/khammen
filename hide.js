// ====== تمويه: لوّن جسمك مثل الجدار واختفِ ======
// رسم ثنائي الأبعاد فقط، ولا نرسم إلا عند الحاجة، حتى تعمل بخفة على كل الأجهزة
const $ = id => document.getElementById(id), V = $("view");
const esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";");
const msg = t => { $("msg").textContent = t || ""; };
const load = k => { try { return JSON.parse(localStorage.getItem("kh-" + k)); } catch (e) { return null; } };
const keep = (k, v) => { try { localStorage.setItem("kh-" + k, JSON.stringify(v)); } catch (e) {} };
let myId; try { myId = sessionStorage.getItem("id") || Math.random().toString(36).slice(2); sessionStorage.setItem("id", myId); } catch (e) { myId = Math.random().toString(36).slice(2); }
const PRE = "khammen-h-", MAX = 12, COL = ["#ff5a4d", "#2f8df0", "#ffc531", "#35b863", "#a45cf0", "#ff8a2b", "#ff70b5", "#25c6c0", "#9bbf3b", "#8c6a4f", "#27479b", "#b3123c"];
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), rnd = (a, b) => a + Math.random() * (b - a), one = a => a[Math.floor(Math.random() * a.length)], hyp = Math.hypot;
let peer, isHost = false, solo = false, code = "", myName = "", conn = null, retry = null, S = null;
let players = []; const conns = new Map();

// ====== الجسم: خمس وضعيات، ولوحة تلوين صغيرة ======
const BB = 150, TX = 225, K = TX / BB;   // مقاس الجسم في المكان، ومقاس لوحته
const POSE = [
  {n: "واقف", h: [75, 27, 19], l: [[36, 75, 66, 75, 86], [14, 57, 58, 47, 98], [14, 93, 58, 103, 98], [18, 66, 96, 63, 136], [18, 84, 96, 87, 136]]},
  {n: "نجمة", h: [75, 27, 19], l: [[34, 75, 66, 75, 84], [15, 62, 58, 18, 38], [15, 88, 58, 132, 38], [18, 68, 94, 38, 136], [18, 82, 94, 112, 136]]},
  {n: "كرة", h: [75, 56, 21], l: [[58, 70, 96, 82, 96], [18, 50, 118, 100, 118]]},
  {n: "جالس", h: [62, 34, 19], l: [[36, 62, 72, 62, 98], [14, 76, 68, 100, 92], [20, 62, 112, 108, 110], [18, 108, 110, 112, 136]]},
  {n: "راقص", h: [66, 27, 19], l: [[34, 70, 64, 78, 86], [14, 58, 56, 30, 74], [14, 30, 74, 44, 96], [14, 86, 58, 122, 30], [18, 72, 98, 54, 136], [18, 86, 96, 122, 116]]}
];
const EYE = [[-7, 7], [-7, 7], [-8, 8], [-4, 9], [-7, 7]];
const cvs = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h || w; return c; };
function shape(x, p) { const o = POSE[p]; x.beginPath(); x.arc(o.h[0], o.h[1], o.h[2], 0, 7); x.fill(); x.lineCap = "round"; o.l.forEach(l => { x.lineWidth = l[0]; x.beginPath(); x.moveTo(l[1], l[2]); x.lineTo(l[3], l[4]); x.stroke(); }); }
const masks = POSE.map((_, p) => { const c = cvs(TX), x = c.getContext("2d"); x.scale(K, K); x.fillStyle = x.strokeStyle = "#fff"; shape(x, p); return {c, d: x.getImageData(0, 0, TX, TX).data}; });
const inMask = (p, u, v) => { u = Math.round(u * K); v = Math.round(v * K); return u >= 0 && v >= 0 && u < TX && v < TX && masks[p].d[(v * TX + u) * 4 + 3] > 100; };
const blank = () => { const c = cvs(TX), x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, TX, TX); return c; };
const PAD = 12;
function sprite(b) {   // الجسم بلونه وظله، جاهز للرسم
  const c = b.sp || (b.sp = cvs((BB + PAD * 2) * 2)), x = c.getContext("2d"), m = b.tmp || (b.tmp = cvs(TX)), y = m.getContext("2d");
  y.globalCompositeOperation = "copy"; y.drawImage(b.tex, 0, 0); y.globalCompositeOperation = "destination-in"; y.drawImage(masks[b.p].c, 0, 0);
  x.setTransform(2, 0, 0, 2, 0, 0); x.clearRect(0, 0, 200, 200); x.shadowColor = "rgba(15,8,5,.32)"; x.shadowBlur = 9; x.shadowOffsetX = 3; x.shadowOffsetY = 5; x.drawImage(m, PAD, PAD, BB, BB); x.shadowColor = "transparent"; b.dirty = false;
}
function halo(b) { const c = cvs((BB + PAD * 2) * 2), x = c.getContext("2d"); x.scale(2, 2); for (let i = 0; i < 16; i++) x.drawImage(masks[b.p].c, PAD + Math.cos(i * .3927) * 5, PAD + Math.sin(i * .3927) * 5, BB, BB); x.globalCompositeOperation = "source-in"; x.fillStyle = b.col || "#ffd166"; x.fillRect(0, 0, 200, 200); return c; }
function drawBody(x, b, o) {
  if (b.dirty || !b.sp) sprite(b); x.save(); x.translate(b.x, b.y); x.rotate(b.r * Math.PI / 4 + (o.w || 0)); const q = BB / 2 + PAD, s = o.s || 1; x.scale(s, s); if (o.a != null) x.globalAlpha = o.a;
  if (o.h) x.drawImage(b.ha || (b.ha = halo(b)), -q, -q, q * 2, q * 2); x.drawImage(b.sp, -q, -q, q * 2, q * 2);
  if (o.e) { const h = POSE[b.p].h, e = EYE[b.p]; e.forEach(k => { const a = h[0] + k - 75, d = h[1] - 75; x.fillStyle = "#fff"; x.beginPath(); x.ellipse(a, d, 5, 6.5 * o.e, 0, 0, 7); x.fill(); x.fillStyle = "#17202a"; x.beginPath(); x.ellipse(a, d + 1, 2.6, 3.6 * o.e, 0, 0, 7); x.fill(); }); }
  x.restore();
}
const toBody = (b, X, Y) => { const a = -b.r * Math.PI / 4, dx = X - b.x, dy = Y - b.y; return [dx * Math.cos(a) - dy * Math.sin(a) + 75, dx * Math.sin(a) + dy * Math.cos(a) + 75]; };
const fromBody = (b, u, v) => { const a = b.r * Math.PI / 4, dx = u - 75, dy = v - 75; return [b.x + dx * Math.cos(a) - dy * Math.sin(a), b.y + dx * Math.sin(a) + dy * Math.cos(a)]; };
function touches(b, X, Y, t) { const q = toBody(b, X, Y); if (inMask(b.p, q[0], q[1])) return true; for (let i = 0; i < 12; i++) for (const k of [.5, 1]) if (inMask(b.p, q[0] + Math.cos(i * .5236) * t * k, q[1] + Math.sin(i * .5236) * t * k)) return true; return false; }

// ====== المكان والكاميرا ======
const LOW = !!window.LO || (navigator.deviceMemory || 8) <= 2; let avg = 16, DPR = LOW ? 1 : Math.min(2, devicePixelRatio || 1);
let bg = null, bgSc = 1, px = null, bgKey = "", cam = {x: SW / 2, y: SH / 2, z: 1}, to = null, fit = 1, vw = 1, vh = 1, need = true, cx = null;
function scene(k, seed) {
  if (bgKey === k + seed) return; bgKey = k + seed; bgSc = LOW ? 1 : 2; bg = Scenes.build(k, seed, bgSc);
  const c = cvs(SW, SH), x = c.getContext("2d", {willReadFrequently: true}); x.drawImage(bg, 0, 0, SW, SH); px = x.getImageData(0, 0, SW, SH).data; need = true;
}
const pix = (X, Y) => { const i = (cl(Math.round(Y), 0, SH - 1) * SW + cl(Math.round(X), 0, SW - 1)) * 4; return [px[i], px[i + 1], px[i + 2]]; };
function soft(X, Y, r) { let a = 0, b = 0, c = 0, n = 0; for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const q = pix(X + i, Y + j); a += q[0]; b += q[1]; c += q[2]; n++; } return [Math.round(a / n), Math.round(b / n), Math.round(c / n)]; }
const css = c => `rgb(${c[0]},${c[1]},${c[2]})`, far = (a, b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]);
function size() { const b = $("box"); vw = b.clientWidth || 1; vh = b.clientHeight || 1; const c = $("cv"), w = Math.round(vw * DPR), h = Math.round(vh * DPR); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } const was = fit; fit = Math.min(vw / SW, vh / SH); if (cam.z < fit || Math.abs(cam.z - was) < .001) cam.z = fit; clamp(cam); need = true; }
function clamp(c) { c.z = cl(c.z, fit, fit * 9); const w = vw / c.z / 2, h = vh / c.z / 2; c.x = w * 2 >= SW ? SW / 2 : cl(c.x, w, SW - w); c.y = h * 2 >= SH ? SH / 2 : cl(c.y, h, SH - h); }
const fly = (x, y, z) => { to = {x, y, z}; clamp(to); need = true; }, whole = () => fly(SW / 2, SH / 2, fit);
const near = b => fly(b.x, b.y, Math.min(vw / 215, vh / 215));
const at = e => { const r = $("cv").getBoundingClientRect(); return [(e.clientX - r.left - vw / 2) / cam.z + cam.x, (e.clientY - r.top - vh / 2) / cam.z + cam.y]; };
function zoom(k) { const c = to || cam; fly(c.x, c.y, c.z * k); }

// ====== الشاشة ======
let mode = "", me = null, bodies = [], marks = [], loupe = null, K0 = "", endAt = 0, huntAt = 0, HT = 60, reveal = false, lock = 0, lastDraw = 0, gap = 0, slow = LOW;
const live = b => b && !b.by;
function draw(now) {
  requestAnimationFrame(draw); if ($("arena").hidden || !bg) { gap = 0; return; } if (gap && now - gap < 400 && !slow) { avg += (now - gap - avg) * .05; if (avg > 34) { slow = true; DPR = Math.min(DPR, 1.25); size(); } } gap = now;
  const hunt = S && S.phase === "hunt"; if (hunt || marks.length || reveal) { if (now - lastDraw > (slow ? 90 : 33)) need = true; }
  if (to) { const k = LOW ? 1 : .22; cam.x += (to.x - cam.x) * k; cam.y += (to.y - cam.y) * k; cam.z += (to.z - cam.z) * k; if (Math.abs(to.z - cam.z) < .002 && hyp(to.x - cam.x, to.y - cam.y) < .5) { cam = to; to = null; } need = true; }
  if (!need) return; need = false; lastDraw = now; const x = cx || (cx = $("cv").getContext("2d")), z = cam.z * DPR;
  x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = "#0b2324"; x.fillRect(0, 0, $("cv").width, $("cv").height); x.setTransform(z, 0, 0, z, vw * DPR / 2 - cam.x * z, vh * DPR / 2 - cam.y * z);
  const L = Math.max(0, cam.x - vw / cam.z / 2), T = Math.max(0, cam.y - vh / cam.z / 2), W = Math.min(SW - L, vw / cam.z), Q = Math.min(SH - T, vh / cam.z); x.drawImage(bg, L * bgSc, T * bgSc, W * bgSc, Q * bgSc, L, T, W, Q);
  if (hunt || reveal) { const t = hunt ? HT - Math.max(0, endAt - Date.now()) / 1000 : 0, left = HT - t;
    bodies.forEach((b, i) => { if (b.by && !reveal) { const d = (Date.now() - b.fx) / 1000; drawBody(x, b, {h: 1, e: 1, a: b.fx ? 1 : .9, s: d < .35 ? 1 + Math.sin(d / .35 * Math.PI) * .35 : 1}); return tag(x, b); }
      if (reveal) { drawBody(x, b, {h: Math.floor(Date.now() / 700) % 2, e: 1}); return tag(x, b); }
      // علامات صغيرة تكشف المختبئ: يرمش، ثم يتحرك قليلاً في آخر الوقت
      const q = (t + i * 1.7) % 5.5, e = t > 4 && q < .5 ? Math.sin(q / .5 * Math.PI) : 0, w = left < 15 ? Math.sin(t * 7 + i) * .05 * (1 - left / 20) : 0; drawBody(x, b, {e, w}); if (b.id === myId && t < 4) ring(x, b, t); }); }
  else if (me && (mode === "place" || mode === "paint" || mode === "wait")) drawBody(x, me, {e: mode === "place" ? 1 : 0, h: mode === "place" ? 1 : 0});
  marks = marks.filter(m => Date.now() - m.t < 900); marks.forEach(m => { const d = (Date.now() - m.t) / 900, r = 20 + d * 16; x.globalAlpha = 1 - d; x.strokeStyle = "#fff"; x.lineCap = "round"; x.lineWidth = 11; for (let k = 0; k < 2; k++) { x.beginPath(); x.moveTo(m.x - r / 2, m.y - r / 2); x.lineTo(m.x + r / 2, m.y + r / 2); x.moveTo(m.x + r / 2, m.y - r / 2); x.lineTo(m.x - r / 2, m.y + r / 2); x.stroke(); x.strokeStyle = "#d8361a"; x.lineWidth = 6; } x.globalAlpha = 1; });
  if (loupe) { const k = 1 / cam.z, X = loupe.x, Y = loupe.y - 62 * k; x.lineWidth = 5 * k; x.fillStyle = css(loupe.c); x.strokeStyle = "#fff"; x.beginPath(); x.arc(X, Y, 28 * k, 0, 7); x.fill(); x.stroke(); x.strokeStyle = "#17302f"; x.lineWidth = 2 * k; x.beginPath(); x.arc(X, Y, 31 * k, 0, 7); x.stroke(); x.beginPath(); x.arc(loupe.x, loupe.y, 5 * k, 0, 7); x.stroke(); }
}
function ring(x, b, t) { x.strokeStyle = "#ffd166"; x.lineWidth = 6; x.globalAlpha = Math.min(1, 4 - t); x.beginPath(); x.arc(b.x, b.y, 86 + Math.sin(t * 6) * 6, 0, 7); x.stroke(); x.globalAlpha = 1; }
function tag(x, b) { const k = Math.min(1.6, 1 / cam.z), t = (b.by ? "" : reveal && !solo ? "👑 " : "") + (b.id === myId ? tr("أنت") : b.name || ""); if (!t) return; x.font = `800 ${15 * k}px system-ui,sans-serif`; x.textAlign = "center"; x.textBaseline = "middle"; const w = x.measureText(t).width + 16 * k, Y = cl(b.y - 88, 16 * k, SH), X = cl(b.x, w / 2, SW - w / 2); x.fillStyle = b.col || "#17302f"; x.fillRect(X - w / 2, Y - 12 * k, w, 24 * k); x.fillStyle = "#fff"; x.strokeStyle = "rgba(0,0,0,.55)"; x.lineWidth = 3 * k; x.lineJoin = "round"; x.strokeText(t, X, Y + k); x.fillText(t, X, Y + k); }
let tt = 0; function toast(t, k, ms) { const e = $("tst"); e.textContent = tr(t); e.className = k || ""; e.hidden = false; clearTimeout(tt); tt = setTimeout(() => { e.hidden = true; }, ms || 1800); }
function arena(on) { if ($("arena").hidden !== on) return; $("arena").hidden = !on; $("mute").hidden = on; document.body.style.overflow = on ? "hidden" : ""; if (on) size(); }
addEventListener("resize", () => { if (!$("arena").hidden) { size(); if (mode === "paint" && me) near(me); } });

// ====== الاختباء والتلوين ======
let ink = [255, 255, 255], sizeI = 1, undo = [], hues = [], stroke = null; const SZ = [5, 11, 21];
const swatch = () => { if ($("now")) $("now").style.background = css(ink); document.querySelectorAll("[data-c]").forEach(b => b.classList.toggle("on", far(hues[+b.dataset.c], ink) < 6)); };
function setInk(c) { ink = c.map(v => cl(Math.round(v), 0, 255)); swatch(); }
function palette() {   // أبرز ألوان المكان حول الجسم
  const m = new Map(); for (let r = 8; r < 105; r += 6) for (let a = 0; a < 6.28; a += 9 / (r + 8)) { const c = soft(me.x + Math.cos(a) * r, me.y + Math.sin(a) * r, 1), k = c.map(v => v >> 5).join(), o = m.get(k) || [0, 0, 0, 0]; o[0] += c[0]; o[1] += c[1]; o[2] += c[2]; o[3]++; m.set(k, o); }
  hues = []; [...m.values()].sort((a, b) => b[3] - a[3]).forEach(o => { const c = [o[0] / o[3], o[1] / o[3], o[2] / o[3]].map(Math.round); if (hues.length < 7 && hues.every(h => far(h, c) > 58)) hues.push(c); }); while (hues.length < 5) hues.push(hues[0].map((v, i) => cl(v + (hues.length - 2) * 22, 0, 255)));
}
function match() {   // نسبة التشابه مع الخلفية
  const d = me.tex.getContext("2d").getImageData(0, 0, TX, TX).data; let s = 0, n = 0; for (let v = 6; v < BB; v += 5) for (let u = 6; u < BB; u += 5) { if (!inMask(me.p, u, v)) continue; const q = fromBody(me, u, v), c = soft(q[0], q[1], 1), i = (Math.round(v * K) * TX + Math.round(u * K)) * 4; s += Math.max(0, 1 - far(c, [d[i], d[i + 1], d[i + 2]]) / 170); n++; } return Math.round(Math.pow(s / n, 1.4) * 100);
}
let mt = 0; const meter = () => { clearTimeout(mt); mt = setTimeout(() => { if (mode === "paint" && me) $("inf").textContent = tr("نسبة التمويه: " + match() + "%"); }, 60); };
function snap() { const c = cvs(TX); c.getContext("2d").drawImage(me.tex, 0, 0); undo.push(c); if (undo.length > (LOW ? 8 : 20)) undo.shift(); }
function back1() { const c = undo.pop(); if (!c) return; me.tex.getContext("2d").drawImage(c, 0, 0); me.dirty = need = true; meter(); }
function paintTo(X, Y, first) { const q = toBody(me, X, Y), x = me.tex.getContext("2d"), a = first ? q : stroke.q; x.strokeStyle = css(ink); x.lineCap = "round"; x.lineWidth = SZ[sizeI] * 2 * K; x.beginPath(); x.moveTo(a[0] * K, a[1] * K); x.lineTo(q[0] * K + .01, q[1] * K); x.stroke(); stroke.q = q; me.dirty = need = true; }
const btn = (id, t, c = "dk", a = "") => `<button type="button" id="${id}" class="${c}" ${a}>${t}</button>`;
function tools() {
  const T = $("tls"); if (mode === "place") {
    T.innerHTML = `<div class="r p">${POSE.map((p, i) => `<button type="button" class="dk" data-p="${i}" aria-label="${p.n}" aria-pressed="${i === me.p}"><canvas width="80" height="80"></canvas></button>`).join("")}</div><div class="r">${btn("rot", "↻ لفّ")}${btn("nxt", "لوّن جسمك", "")}</div>`;
    T.querySelectorAll("[data-p]").forEach(b => { const x = b.firstChild.getContext("2d"), i = +b.dataset.p; x.scale(80 / BB, 80 / BB); x.fillStyle = x.strokeStyle = i === me.p ? "#17302f" : "#fff"; shape(x, i); b.onclick = () => { me.p = i; me.ha = null; me.dirty = need = true; tools(); }; });
    $("rot").onclick = () => { me.r = (me.r + 1) % 8; need = true; }; $("nxt").onclick = () => go("paint");
  } else if (mode === "paint") {
    T.innerHTML = `<div class="r c"><span id="now"></span>${hues.map((h, i) => `<button type="button" data-c="${i}" style="background:${css(h)}" aria-label="لون"></button>`).join("")}</div><div class="r">${btn("sz", "")}${btn("fil", "املأ")}${btn("lig", "أفتح")}${btn("drk", "أغمق")}${btn("und", "تراجع")}</div><div class="r">${btn("mov", "غيّر مكانك", "alt")}${btn("rdy", "جاهز ✓", "")}</div>`;
    T.querySelectorAll("[data-c]").forEach(b => b.onclick = () => setInk(hues[+b.dataset.c])); swatch();
    const sz = () => { const r = [5, 9, 14][sizeI]; $("sz").innerHTML = `<i style="display:inline-block;width:${r * 2}px;height:${r * 2}px;border-radius:50%;background:#fff;vertical-align:middle"></i>`; $("sz").setAttribute("aria-label", "حجم الفرشاة"); }; sz();
    $("sz").onclick = () => { sizeI = (sizeI + 1) % 3; sz(); }; $("fil").onclick = () => { snap(); const x = me.tex.getContext("2d"); x.fillStyle = css(ink); x.fillRect(0, 0, TX, TX); me.dirty = need = true; meter(); };
    $("lig").onclick = () => setInk(ink.map(v => v + (255 - v) * .14)); $("drk").onclick = () => setInk(ink.map(v => v * .87)); $("und").onclick = back1; $("mov").onclick = () => go("place"); $("rdy").onclick = () => go("wait");
  } else if (mode === "wait" && S.phase === "hide" && me) { T.innerHTML = `<div class="r">${btn("edt", "أكمل التلوين", "alt")}</div>`; $("edt").onclick = () => go("paint"); }
  else T.innerHTML = "";
  size();
}
function go(m) {
  const was = mode; mode = m; stroke = loupe = null; tools();
  if (m === "place") { whole(); $("inf").textContent = tr("اسحب جسمك إلى المكان الذي تريده"); }
  if (m === "paint") { palette(); if (!undo.length) setInk(hues[0]); tools(); near(me); $("inf").textContent = tr("المس الجدار لتأخذ لونه، والمس جسمك لتلوّن"); if (undo.length) meter(); }
  if (m === "wait") { whole(); $("inf").textContent = tr("أنت جاهز، ننتظر الباقين"); ready(true); } else if (was === "wait" && S && S.phase === "hide") ready(false);
  need = true;
}

// ====== اللمس: إصبع للعب، وإصبعان للتكبير ======
const pts = new Map(); let pin = null, tap = null;
const cv = $("cv");
cv.addEventListener("pointerdown", e => {
  e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} pts.set(e.pointerId, e); to = null;
  if (pts.size === 2) { if (stroke) { if (!stroke.pick) back1(); stroke = loupe = null; } tap = null; const [a, b] = [...pts.values()]; pin = {d: hyp(a.clientX - b.clientX, a.clientY - b.clientY) || 1, z: cam.z, p: at({clientX: (a.clientX + b.clientX) / 2, clientY: (a.clientY + b.clientY) / 2})}; return; }
  if (pts.size > 2) return; const [X, Y] = at(e); tap = {x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y, mv: false};
  if (mode === "place") { const on = hyp(X - me.x, Y - me.y) < 95; if (!on) { me.x = cl(X, 45, SW - 45); me.y = cl(Y, 45, SH - 45); need = true; } stroke = {dx: me.x - X, dy: me.y - Y}; }
  else if (mode === "paint") { if (touches(me, X, Y, 6)) { snap(); stroke = {q: null}; paintTo(X, Y, true); } else { stroke = {pick: true}; loupe = {x: X, y: Y, c: soft(X, Y, 2)}; need = true; } }
});
cv.addEventListener("pointermove", e => {
  if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, e);
  if (pin && pts.size >= 2) { const [a, b] = [...pts.values()], r = cv.getBoundingClientRect(), mx = (a.clientX + b.clientX) / 2 - r.left - vw / 2, my = (a.clientY + b.clientY) / 2 - r.top - vh / 2; cam.z = cl(pin.z * hyp(a.clientX - b.clientX, a.clientY - b.clientY) / pin.d, fit, fit * 9); cam.x = pin.p[0] - mx / cam.z; cam.y = pin.p[1] - my / cam.z; clamp(cam); need = true; return; }
  if (pin) return; const [X, Y] = at(e);
  if (mode === "place" && stroke) { me.x = cl(X + stroke.dx, 45, SW - 45); me.y = cl(Y + stroke.dy, 45, SH - 45); need = true; }
  else if (mode === "paint" && stroke) { if (stroke.pick) { loupe = {x: X, y: Y, c: soft(X, Y, 2)}; need = true; } else (l => l && l.length ? l : [e])(e.getCoalescedEvents && !LOW ? e.getCoalescedEvents() : null).forEach(q => { const p = at(q); paintTo(p[0], p[1]); }); }
  else if (tap) { if (hyp(e.clientX - tap.x, e.clientY - tap.y) > 9) tap.mv = true; if (tap.mv) { cam.x = tap.cx - (e.clientX - tap.x) / cam.z; cam.y = tap.cy - (e.clientY - tap.y) / cam.z; clamp(cam); need = true; } }
});
const up = e => {
  if (!pts.has(e.pointerId)) return; pts.delete(e.pointerId); if (pin) { if (!pts.size) pin = null; return; }
  if (stroke && mode === "paint") { if (stroke.pick) { if (loupe) { setInk(loupe.c); Snd.play("key"); } loupe = null; need = true; } else meter(); } stroke = null;
  if (tap && !tap.mv && e.type === "pointerup" && mode === "hunt") { const [X, Y] = at(e); shoot(X, Y); } tap = null;
};
cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up); cv.addEventListener("contextmenu", e => e.preventDefault());
cv.addEventListener("wheel", e => { e.preventDefault(); const [X, Y] = at(e), z = cl(cam.z * (e.deltaY < 0 ? 1.18 : .85), fit, fit * 9), k = cam.z / z; to = null; cam.x = X + (cam.x - X) * k; cam.y = Y + (cam.y - Y) * k; cam.z = z; clamp(cam); need = true; }, {passive: false});
$("zi").onclick = () => zoom(1.7); $("zo").onclick = () => zoom(1 / 1.7);
$("qt").onclick = () => S && S.phase === "end" ? location.replace("./") : Exit.ask(() => location.replace("./"));

// ====== البحث ======
function shoot(X, Y) {
  if (X < 0 || Y < 0 || X > SW || Y > SH || S.phase !== "hunt") return; const now = Date.now(); if (now < lock) return toast("لحظة... ركّز أولاً", "bad", 600);
  const mine = bodies.find(b => b.id === myId); if (mine && live(mine) && touches(mine, X, Y, 8) && !bodies.some(b => b !== mine && live(b) && touches(b, X, Y, 10))) return toast("هذا أنت 😅");
  lock = now + 1100; if (isHost) fire(myId, X, Y); else if (conn && conn.open) conn.send({t: "tap", x: Math.round(X), y: Math.round(Y)});
}
function shown(e) {   // نتيجة لمسة، تصل إلى الجميع
  const b = e.id && bodies.find(b => b.id === e.id), who = S.players.find(p => p.id === e.by);
  if (b) { b.by = e.by; b.fx = Date.now(); need = true; Snd.play(e.by === myId ? "zaghrouta" : "boing"); if (b.id === myId) { buzz([60, 40, 60]); toast(who ? tr("كشفك") + " " + who.name : "انكشفت!", "bad", 2400); } else if (solo || e.by === myId) toast("كشفته!", "ok"); else if (who) toast(who.name + " " + tr("كشف") + " " + (b.name || ""), "ok"); return; }
  marks.push({x: e.x, y: e.y, t: Date.now()}); need = true; if (e.by === myId) { Snd.play("key"); buzz(40); if (solo) toast("غلط! خسرت 3 ثوانٍ", "bad", 900); } else { const m = bodies.find(b => b.id === myId); if (m && live(m) && hyp(m.x - e.x, m.y - e.y) < 130) { buzz(80); toast("قريبون منك! لا تتنفس 🤫", "bad", 1500); } }
}

// ====== حكم اللعبة، عند صاحب الغرفة ======
const G = {phase: "lobby", r: 0, n: 4, sec: 75, role: "all", end: 0}; { const g = load("hide"); if (g) { if ([2, 3, 4, 6, 8].includes(g.n)) G.n = g.n; if ([45, 60, 75, 100, 150].includes(g.sec)) G.sec = g.sec; if (["all", "one"].includes(g.role)) G.role = g.role; } }
const saveSet = () => keep("hide", {n: G.n, sec: G.sec, role: G.role});
let HB = [], got = new Set(), rdy = new Set(), order = [], lvl = 1, pts0 = 0; const last = new Map();
const on = () => players.filter(p => p.on), hiders = () => on().filter(p => p.id !== G.seek);
Heir.take = s => { Object.assign(G, {n: s.n, sec: s.sec, role: s.role, seek: null}); order = players.map(p => p.id); };
function view() { return {phase: G.phase, h: myId, g: Heir.g, r: G.r, n: G.n, sec: G.sec, role: G.role, sc: G.sc, seed: G.seed, seek: G.seek, ht: G.ht, left: G.end ? Math.max(0, G.end - Date.now()) : 0, rdy: rdy.size, found: HB.filter(b => b.by).map(b => [b.id, b.by]), players: players.filter(p => !p.kicked).map(p => ({id: p.id, name: p.name, on: p.on, c: p.c, pts: p.pts || 0, add: p.add || 0}))}; }
function push() { const v = view(); conns.forEach((id, c) => { if (c.open) c.send({s: v}); }); render(v); }
function all(m) { conns.forEach((id, c) => { if (c.open) c.send(m); }); }
function phase(f, sec) { G.phase = f; G.end = sec ? Date.now() + sec * 1000 : 0; push(); }
let sc = []; function newScene() { if (!sc.length) { sc = Scenes.KEYS.slice(); for (let i = sc.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [sc[i], sc[j]] = [sc[j], sc[i]]; } if (sc[sc.length - 1] === G.sc) sc.reverse(); } G.sc = sc.pop(); G.seed = Math.floor(Math.random() * 1e9); }
function begin() { Back.fresh(); players = players.filter(p => p.on); if (players.length < 2) return msg("تحتاج إلى لاعبَين على الأقل"); players.forEach(p => { p.pts = 0; p.add = 0; }); order = players.map(p => p.id); G.r = 0; round(); }
function round() {
  if (on().length < 2 || G.r >= G.n) { players.sort((a, b) => (b.pts || 0) - (a.pts || 0)); return phase("end"); }
  G.r++; players.forEach(p => { p.add = 0; }); HB = []; got.clear(); rdy.clear(); last.clear(); newScene(); G.seek = null; if (G.role === "one") { on().forEach(p => { if (!order.includes(p.id)) order.push(p.id); }); const l = order.filter(id => players.some(p => p.id === id && p.on)); G.seek = l[(G.r - 1) % l.length]; } phase("hide", G.sec);
}
function setReady(id, v) { if (G.phase !== "hide") return; if (v) rdy.add(id); else rdy.delete(id); push(); if (hiders().length && hiders().every(p => rdy.has(p.id))) collect(); }
function collect() { if (G.phase === "hide") phase("col", 5); }
function takeBody(id, b) {
  if (G.phase !== "col" || got.has(id) || id === G.seek || !b || typeof b.t !== "string" || b.t.length > 220000 || !/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(b.t)) return; got.add(id);
  HB.push({id, x: cl(+b.x || 450, 45, SW - 45), y: cl(+b.y || 650, 45, SH - 45), r: cl(Math.round(+b.r) || 0, 0, 7), p: cl(Math.round(+b.p) || 0, 0, 4), t: b.t}); if (hiders().every(p => got.has(p.id))) hunt();
}
function hunt() { if (G.phase !== "col") return; if (!HB.length) return round(); HB.sort(() => Math.random() - .5); G.ht = Math.min(100, 45 + HB.length * 8); all({b: HB.map(b => ({id: b.id, x: b.x, y: b.y, r: b.r, p: b.p, t: b.t}))}); setBodies(HB); phase("hunt", G.ht); }
function fire(id, X, Y) {
  if (G.phase !== "hunt" || G.seek && G.seek !== id && !solo) return; const now = Date.now(); if (now - (last.get(id) || 0) < 900) return; last.set(id, now);
  const t = HB.filter(b => !b.by && b.id !== id && touches(b, X, Y, 12)).sort((a, b) => hyp(a.x - X, a.y - Y) - hyp(b.x - X, b.y - Y))[0], e = {x: X, y: Y, by: id};
  if (t) { t.by = id; e.id = t.id; const k = cl((G.end - now) / (G.ht * 1000), 0, 1), f = players.find(p => p.id === id), h = players.find(p => p.id === t.id), a = 100 + Math.round(k * 50), b = Math.round((1 - k) * 100); if (f) { f.add += a; f.pts = (f.pts || 0) + a; } if (h) { h.add += b; h.pts = (h.pts || 0) + b; } } else if (solo) G.end -= 3000;
  all({e}); shown(e); push(); if (HB.every(b => b.by)) setTimeout(() => { if (G.phase === "hunt") results(); }, 1300);
}
function results() { if (solo) return soloEnd(); HB.forEach(b => { if (!b.by) { const p = players.find(p => p.id === b.id); if (p) { p.add += 200; p.pts = (p.pts || 0) + 200; } } }); phase("res", 14); }
setInterval(() => { if (!isHost && !solo || !G.end || Date.now() < G.end) return; if (G.phase === "hide") collect(); else if (G.phase === "col") hunt(); else if (G.phase === "hunt") results(); else if (G.phase === "res") round(); }, 200);
function ready(v) { if (!S || S.phase !== "hide") return; if (isHost) setReady(myId, v); else if (conn && conn.open) conn.send({t: "rdy", on: v}); }
function sendBody() { if (!me) return; const c = cvs(TX), x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, TX, TX); x.drawImage(me.tex, 0, 0); let t = c.toDataURL("image/png"); if (t.length > 150000) t = c.toDataURL("image/jpeg", .92); const b = {x: Math.round(me.x), y: Math.round(me.y), r: me.r, p: me.p, t}; if (isHost) takeBody(myId, b); else if (conn && conn.open) conn.send({t: "body", b}); }
function setBodies(l) {
  bodies = l.map(b => { const p = (S ? S.players : players).find(p => p.id === b.id), o = {id: b.id, x: b.x, y: b.y, r: b.r, p: b.p, by: b.by || null, fx: 0, tex: blank(), dirty: true, name: p ? p.name : "", col: p ? COL[p.c % 12] : ""}; const i = new Image(); i.onload = () => { o.tex.getContext("2d").drawImage(i, 0, 0, TX, TX); o.dirty = need = true; }; if (/^data:image\/(png|jpeg);base64,/.test(b.t)) i.src = b.t; return o; });
  need = true;
}

// ====== اللعب وحدك: ابحث عن المختبئين، وكل مستوى أصعب ======
function bots(n, L) {
  const l = []; for (let t = 0; l.length < n && t < 900; t++) { const b = {id: "b" + l.length, x: rnd(80, SW - 80), y: rnd(90, SH - 90), r: one([0, 0, 0, 1, 2, 4, 6, 7]), p: Math.floor(rnd(0, 5)), by: null, fx: 0, name: "", col: "#ffd166", tex: blank(), dirty: true}; if (l.some(o => hyp(o.x - b.x, o.y - b.y) < 165)) continue; l.push(b); }
  const s = Math.max(3, 17 - L * 1.5), off = Math.max(5, 42 - L * 4); l.forEach(b => { const x = b.tex.getContext("2d"), d = [rnd(-1, 1), rnd(-1, 1), rnd(-1, 1)].map(v => v * off), sh = Math.max(0, 7 - L * .6), jx = rnd(-sh, sh), jy = rnd(-sh, sh); for (let v = 0; v < BB; v += s) for (let u = 0; u < BB; u += s) { const q = fromBody(b, u + s / 2 + jx, v + s / 2 + jy), c = soft(q[0], q[1], Math.min(3, Math.floor(s / 3))); x.fillStyle = css(c.map((k, i) => cl(Math.round(k + d[i]), 0, 255))); x.fillRect(Math.floor(u * K), Math.floor(v * K), Math.ceil(s * K) + 1, Math.ceil(s * K) + 1); } });
  return l;
}
function soloGo() {
  solo = isHost = true; players = [{id: myId, name: tr("أنت"), on: true, c: 0, pts: 0, add: 0}]; $("arena").classList.add("solo"); arena(true); newScene(); scene(G.sc, G.seed); HB = bodies = bots(Math.min(8, 2 + Math.ceil(lvl / 2)), lvl); last.clear(); G.r = lvl; G.seek = myId; G.ht = 50; phase("hunt", 50);
}
function soloEnd() {
  const n = HB.filter(b => b.by).length, win = n === HB.length, left = Math.max(0, Math.round((G.end - Date.now()) / 1000)), add = n * 100 + (win ? left * 5 : 0); pts0 += add; const best = Math.max(load("hide-best") || 0, pts0); keep("hide-best", best); phase("sres");
  Snd.mood("end"); if (win) { Snd.play("champion"); confetti(); } else Snd.play("lose"); const o = $("ovl"); o.className = "low"; o.hidden = false;
  o.innerHTML = `<div class="card"><h2>${win ? "كشفتهم كلهم!" : "انتهى الوقت"}</h2><p><span>${"المستوى " + lvl}</span> · <span class="st">${pts0 + " نقطة"}</span></p><p class="muted">${"أفضل نتيجة لك: " + best}</p><button id="ag">${win ? "المستوى التالي" : "العب مرة ثانية"}</button></div>`;
  $("ag").onclick = () => { if (win) lvl++; else { lvl = 1; pts0 = 0; } soloGo(); };
}

// ====== الغرفة ======
function host() {
  msg("لحظة من فضلك..."); const abc = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"; code = window.HopCode && HopCode() || Array.from({length: 8}, () => one([...abc])).join("");
  peer = new Peer(PRE + code); Voice.hook(peer);
  peer.on("open", () => { msg(""); if (isHost) return; isHost = true; players = [{id: myId, name: myName, on: true, c: 0}]; push(); Voice.sync(); });
  serve(); peer.on("error", hostErr);
}
function serve() {
  const me0 = peer; Heir.up(); peer.on("connection", c => {
    c.on("data", m => fromGuest(c, m));
    c.on("close", () => { const id = conns.get(c); conns.delete(c); if (!id || [...conns.values()].includes(id)) return; gone(id); });
  });
  peer.on("disconnected", () => setTimeout(() => { if (peer === me0 && !peer.destroyed && peer.disconnected) peer.reconnect(); }, 1000));
}
function hostErr(e) { if (e.type === "unavailable-id" && !isHost) { peer.destroy(); return host(); } if (e.type === "peer-unavailable") return; msg("مشكلة في الاتصال: " + e.type); if (!isHost) V.querySelectorAll("button").forEach(b => b.disabled = false); }
let aloneT = 0; function gone(id) {   // خرج لاعب: لا نترك الباقين ينتظرونه
  const p = players.find(p => p.id === id); if (p) p.on = false; rdy.delete(id); push(); Voice.sync(); if (G.phase === "lobby" || G.phase === "end") return; if (on().length < 2) { clearTimeout(aloneT); aloneT = setTimeout(() => { if (isHost && on().length < 2 && !["lobby", "end"].includes(G.phase)) { G.r = G.n; round(); } }, 12000); return; }   // النت فصل لحظة؟ نستنّاهم قبل ما ننهي
  if (G.seek === id && G.phase !== "res") { const r0 = G.r + "|" + G.seed; setTimeout(() => { if (isHost && r0 === G.r + "|" + G.seed && ["hide", "col", "hunt"].includes(G.phase) && on().length > 1 && !on().some(p => p.id === id)) { G.r--; G.n = Math.max(G.n, G.r + 1); round(); } }, 7000); } if (G.phase === "hide" && hiders().every(p => rdy.has(p.id))) collect(); if (G.phase === "col" && hiders().every(p => got.has(p.id))) hunt();
}
Kick.after = id => { conns.forEach((i, c) => { if (i === id) conns.delete(c); }); gone(id); };
function fromGuest(c, m) {
  if (!m || typeof m !== "object") return;
  if (m.t === "join") {
    if (Kick.refuse(m, c)) return; const id = String(m.id).slice(0, 30), p = players.find(p => p.id === id);
    if (p) p.on = true; else { if (on().length >= MAX) return c.send({full: 1}); players = players.filter(p => p.on || G.phase !== "lobby"); const used = new Set(players.map(p => p.c)); let k = 0; while (k < 12 && used.has(k)) k++; players.push({id, name: String(m.name).slice(0, 15), on: true, c: k % 12, add: 0, pts: 0, ...Back.had(id, "pts")}); }
    conns.set(c, id); if (G.phase === "hunt" || G.phase === "res") c.send({b: HB.map(b => ({id: b.id, x: b.x, y: b.y, r: b.r, p: b.p, t: b.t, by: b.by}))}); push(); return Voice.sync();
  }
  const id = conns.get(c); if (!id) return; if (m.t === "vo") return Voice.set(id, m.on === true);
  if (m.t === "rdy") return setReady(id, m.on === true); if (m.t === "body") return takeBody(id, m.b); if (m.t === "tap") return fire(id, +m.x || 0, +m.y || 0);
}
function guest() {
  msg("جارٍ دخول الغرفة..."); peer = new Peer(); Voice.hook(peer); peer.on("open", connect);
  peer.on("disconnected", () => setTimeout(() => { if (!peer.destroyed && peer.disconnected) peer.reconnect(); }, 1000));
  peer.on("error", e => { if (e.type === "peer-unavailable" && !S && Date.now() - peer.born < 20000) { setTimeout(connect, 300); return msg("صاحب الغرفة مش متصل هلأ، بننتظره..."); }
    if (e.type === "peer-unavailable" && !S) { peer.destroy(); clearInterval(retry); home(); return msg("لم نجد الغرفة، تأكد أن صاحبها ما زال فاتحاً الصفحة"); } if (e.type !== "peer-unavailable") msg("مشكلة في الاتصال، نحاول مرة أخرى..."); });
  retry = setInterval(() => { if ((!conn || !conn.open) && !peer.disconnected && !peer.destroyed) connect(); }, 6000);
}
function connect() {
  if (conn && conn.open || isHost || Heir.busy || !peer || peer.destroyed) return; if (conn) { const o = conn; conn = null; o.close(); } const c = conn = peer.connect(Heir.next(), {reliable: true}); if (!c) return;
  c.on("open", () => { msg(""); c.send({t: "join", id: myId, name: myName, dev: Kick.dev}); Voice.tell(); if (mode === "wait") { if (S && S.phase === "col") sendBody(); else c.send({t: "rdy", on: true}); } });
  c.on("data", m => { if (c !== conn || !m) return; if (m.bye) { conn = null; c.close(); Heir.lose(true); if (!$("arena").hidden) toast("انقطع الاتصال، نحاول العودة...", "bad", 9000); return; } if (Kick.got(m)) { arena(false); return; } if (m.full) { clearInterval(retry); peer.destroy(); home(); return msg("الغرفة ممتلئة، الحد 12 لاعباً"); } if (m.vo) return Voice.got(m.vo); if (m.b) return setBodies(m.b); if (m.e) return shown(m.e); if (m.s) { Heir.ok(); render(m.s); } });
  c.on("close", () => { if (c === conn) { conn = null; Heir.lose(); msg("انقطع الاتصال، نحاول العودة..."); if (!$("arena").hidden) toast("انقطع الاتصال، نحاول العودة...", "bad", 9000); } });
}

// ====== الشاشات ======
const HOW = `<ol class="how"><li>اختر مكانك على الجدار ووضعية جسمك.</li><li>خذ ألوان الجدار ولوّن جسمك حتى تختفي.</li><li>ابحث عن أصحابك والمسهم قبل أن ينتهي الوقت.</li></ol>`;
const sets = () => { const o = (l, v, f) => l.map(x => `<option value="${x}"${x === v ? " selected" : ""}>${f(x)}</option>`).join(""); return `<div class="cfg"><label>عدد الجولات<select id="rn">${o([2, 3, 4, 6, 8], G.n, x => x)}</select></label><label>وقت التلوين<select id="sn">${o([45, 60, 75, 100, 150], G.sec, x => x + " ث")}</select></label></div><div class="mk"><button type="button" data-r="all" aria-pressed="${G.role === "all"}">الكل يختبئ ويبحث</button><button type="button" data-r="one" aria-pressed="${G.role === "one"}">باحث واحد بالدور</button></div>`; };
function setBind() { $("rn").onchange = () => { G.n = +$("rn").value; saveSet(); push(); }; $("sn").onchange = () => { G.sec = +$("sn").value; saveSet(); push(); }; V.querySelectorAll("[data-r]").forEach(b => b.onclick = () => { G.role = b.dataset.r; V.querySelectorAll("[data-r]").forEach(x => x.setAttribute("aria-pressed", x === b)); saveSet(); push(); }); }
const setTxt = s => `<span>${"الجولات: " + s.n}</span> · <span>${"الوقت: " + s.sec}</span> · <span>${s.role === "one" ? "باحث واحد بالدور" : "الكل يختبئ ويبحث"}</span>`;
function home() {
  const c = location.hash.slice(1).toUpperCase(), inv = /^\w{8}$/.test(c);
  V.innerHTML = `<div class="card"><img class="hero" src="hide.jpg?v=20" alt="" width="780" height="360"><p class="sec">لوّن حالك مثل الجدار واختفِ</p>${HOW}${inv ? "" : '<button id="solo" class="alt">العب وحدك</button>'}</div><div class="card"><p class="sec">${inv ? "أصحابك ينتظرونك" : "مع أصحابك"}</p><input id="name" maxlength="15" placeholder="اسمك" aria-label="اسمك" value="${esc(load("name") || "")}">${inv ? `<button id="join">ادخل الغرفة ${esc(c)}</button>` : '<button id="make">أنشئ غرفة</button>'}</div><p class="links"><a href="./">كل الألعاب</a></p>`;
  const go = f => () => { myName = $("name").value.trim(); if (!myName) return msg("اكتب اسمك أولاً"); if (!window.Peer) return msg("لم يتم تحميل مكتبة الاتصال، تأكد من الإنترنت وحدّث الصفحة"); keep("name", myName); V.querySelectorAll("button").forEach(b => b.disabled = true); f(); };
  if ($("make")) $("make").onclick = go(host); if ($("join")) $("join").onclick = go(() => { code = c; guest(); }); if ($("solo")) $("solo").onclick = () => { lvl = 1; pts0 = 0; soloGo(); };
}
function list(s) { return s.players.map(p => `<div class="row"><b><i class="sw" style="background:${COL[p.c % 12]}"></i>${esc(p.name)}${Voice.has(p.id) ? " 🎙️" : ""}${Kick.btn(p.id)}</b><span>${p.on ? "جاهز" : "غادر"}</span></div>`).join(""); }
const row = (p, r, n = "") => `<div class="row"><b>${n} <i class="sw" style="background:${COL[p.c % 12]}"></i>${esc(p.name)}</b><span>${r}</span></div>`;
const link = () => location.origin + location.pathname + "#" + code;
async function tell(t, u) { try { if (navigator.share) return await navigator.share({text: tr(t), url: u}); await navigator.clipboard.writeText(tr(t) + "\n" + u); msg("تم النسخ، الصقه في أي تطبيق"); } catch (e) { if (e.name !== "AbortError") msg(u); } }
function qrCard(q, full) {
  const n = q.getModuleCount(), z = full ? Math.floor(800 / n) : 8, w = n * z, c = cvs(full ? 1080 : w, full ? 1350 : w), g = c.getContext("2d"), x0 = full ? (1080 - w) / 2 | 0 : 0, y0 = full ? 330 : 0;
  g.fillStyle = "#fff"; if (full) { g.fillStyle = "#0b2f30"; g.fillRect(0, 0, 1080, 1350); g.fillStyle = "#fff"; g.fillRect(x0 - 50, y0 - 50, w + 100, w + 100); } else g.fillRect(0, 0, w, w);
  g.fillStyle = "#17302f"; for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) if (q.isDark(r, k)) g.fillRect(x0 + k * z, y0 + r * z, z, z);
  if (full) { g.textAlign = "center"; g.fillStyle = "#ffd166"; g.font = "150px Lalezar, system-ui"; g.fillText(tr("تمويه"), 540, 190); g.fillStyle = "#fff"; g.font = "800 92px system-ui, sans-serif"; g.fillText(code.split("").join(" "), 540, 1290); } return c;
}
function roomQr() {
  if (!window.qrcode || !$("qr")) return; let file = null, c; try { const q = qrcode(0, "M"); q.addData(link()); q.make(); $("qr").firstChild.src = qrCard(q).toDataURL(); c = qrCard(q, true); } catch (e) { return; }
  $("qr").hidden = $("qrt").hidden = $("qrs").hidden = false; const name = "tamweeh-" + code + ".png"; if (c.toBlob && window.File) c.toBlob(b => { try { file = new File([b], name, {type: "image/png"}); } catch (e) {} });
  $("qrs").onclick = async () => { if (file && navigator.canShare && navigator.canShare({files: [file]})) try { return await navigator.share({files: [file]}); } catch (e) { if (e.name === "AbortError") return; } const a = document.createElement("a"); a.href = file && window.URL ? URL.createObjectURL(file) : c.toDataURL("image/png"); a.download = name; a.click(); };
}
function render(s) {
  const was = K0; S = s; endAt = Date.now() + s.left; K0 = s.phase + s.r; if (s.ht) HT = s.ht;
  if (s.phase === "lobby") {
    arena(false); if (was === K0 && $("list")) { $("list").innerHTML = list(s); if ($("cfv")) $("cfv").innerHTML = setTxt(s); return; } Snd.mood("lobby"); mode = "";
    V.innerHTML = `<div class="card center"><p>كود الغرفة</p><div class="code">${esc(code)}</div><div id="qr" hidden><img alt="باركود الغرفة"></div><p class="muted" id="qrt" hidden>امسح الباركود وادخل الغرفة</p><button id="qrs" class="alt" hidden>احفظ الباركود في الصور</button><button id="share">أرسل الرابط عبر واتساب</button><button id="more" class="alt">تطبيقات أخرى أو نسخ الرابط</button>${isHost ? `<button id="go">ابدأ اللعب</button>${sets()}<p class="muted">أبقِ صفحتك مفتوحة طوال اللعبة، لأن الغرفة تعمل من هاتفك</p>` : `<p class="muted" id="cfv">${setTxt(s)}</p><p class="muted">ننتظر صاحب الغرفة ليبدأ</p>`}</div><div class="card" id="list">${list(s)}</div><div class="card">${HOW}</div><p class="links"><a href="./">خروج</a></p>`;
    const f = (i, h) => { if ($(i)) $(i).onclick = h; }, t = `تعال العب معنا «تمويه»! الكود ${code}`; f("share", () => window.open("https://wa.me/?text=" + encodeURIComponent(tr(t) + "\n" + link()), "_blank")); f("more", () => tell(t, link())); f("go", begin); if ($("rn")) setBind(); roomQr(); scrollTo(0, 0); return;
  }
  s.found.forEach(([id, by]) => { const b = bodies.find(b => b.id === id); if (b && !b.by) { b.by = by; need = true; } });
  arena(true); if (s.sc) scene(s.sc, s.seed); if (was !== K0) enter(s); hud();
}
function enter(s) {
  const o = $("ovl"); o.hidden = true; $("tst").hidden = true; reveal = false; loupe = stroke = null; const seek = s.seek === myId, who = s.players.find(p => p.id === s.seek);
  if (s.phase === "hide") {
    bodies = []; undo = []; Snd.mood("lobby"); Snd.play("boing");
    if (seek) { me = null; mode = "look"; tools(); whole(); $("inf").textContent = tr("أنت الباحث! احفظ المكان قبل أن يختبئوا"); } else { me = {id: myId, x: SW / 2, y: SH / 2, r: 0, p: 0, tex: blank(), dirty: true, col: "#ffd166"}; cam = {x: SW / 2, y: SH / 2, z: fit}; go("place"); if (who) toast(tr("الباحث") + ": " + who.name, "", 2600); }
  }
  if (s.phase === "col") { mode = me ? "wait" : "look"; tools(); whole(); $("inf").textContent = tr("يلا نبدأ البحث..."); sendBody(); }
  if (s.phase === "hunt") { me = null; const can = !s.seek || seek; mode = can ? "hunt" : "look"; tools(); whole(); lock = Date.now() + 700; Snd.mood("guess", 60); if (!solo) toast(can ? "ابحث عنهم والمسهم!" : "لا تتنفس، الباحث وصل!", "ok", 2200); else toast("المستوى " + s.r, "ok", 1500); }
  if (s.phase === "res") {
    reveal = true; mode = "look"; tools(); whole(); const safe = bodies.filter(b => !b.by), mine = safe.some(b => b.id === myId); Snd.mood("end"); Snd.play(mine ? "zaghrouta" : "claps", 0, 8); if (mine) confetti(); $("inf").textContent = tr(safe.length ? "هؤلاء لم يكشفهم أحد 👑" : "انكشف الجميع!");
    o.className = "low"; o.innerHTML = `<div class="card">${s.players.filter(p => p.on).sort((a, b) => b.pts - a.pts).slice(0, 4).map(p => row(p, `<span class="st">+${p.add}</span> ${p.pts}`)).join("")}${isHost ? '<button id="nr">التالي</button>' : ""}</div>`; setTimeout(() => { if (S && S.phase === "res" && S.r === s.r) { o.hidden = false; } }, 3500); if ($("nr")) $("nr").onclick = round;
  }
  if (s.phase === "sres") { reveal = true; mode = "look"; tools(); whole(); $("inf").textContent = ""; }
  if (s.phase === "end") {
    mode = "look"; tools(); const l = s.players.slice().sort((a, b) => b.pts - a.pts); Snd.mood("end"); if (l[0].id === myId) { Snd.play("champion"); confetti(); } else Snd.play("reveal"); $("inf").textContent = "";
    o.className = ""; o.innerHTML = `<div class="card"><p class="big-ic">🏆</p><h2>${esc(l[0].name)}</h2>${l.map((p, i) => row(p, p.pts, ["🥇", "🥈", "🥉"][i] || i + 1)).join("")}${isHost ? '<button id="ag">العب مرة ثانية</button><button id="lob" class="alt">رجوع للغرفة</button>' : '<p class="muted">ننتظر صاحب الغرفة ليكمل</p>'}</div>`; o.hidden = false;
    if ($("ag")) $("ag").onclick = () => { if (on().length < 2) { players = on(); return phase("lobby"); } begin(); }; if ($("lob")) $("lob").onclick = () => { players = on(); phase("lobby"); };
  }
}
let hk = ""; function hud() {
  if (!S || $("arena").hidden) return; const t = Math.max(0, Math.ceil((endAt - Date.now()) / 1000)), T = S.phase === "hide" || S.phase === "hunt"; const k = S.phase + t + S.found.length + bodies.length + S.rdy; if (k === hk) return; hk = k;
  $("tm").textContent = T ? t : S.phase === "res" || S.phase === "end" ? S.r + " / " + S.n : ""; $("tm").classList.toggle("hot", T && t <= 10); if (T && t <= 5 && t > 0) Snd.play("tick", t); if (S.phase === "hunt") { Snd.left(t); $("inf").textContent = tr("باقي مختبئين: " + bodies.filter(live).length); }
}
setInterval(hud, 200);
Exit.set(() => !!S && !["end", "sres"].includes(S.phase), () => solo ? "" : isHost ? "إذا خرجت، بيستلم الغرفة واحد من أصحابك وبيكمّلوا" : "ستخرج من الغرفة، ويمكنك العودة بنفس الرابط");
home(); requestAnimationFrame(draw);
