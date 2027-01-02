// ====== «إيد وحدة»: فيزياء الفناجين والمراحل. لا يلمس الصفحة، فيعمل كما هو في المتصفح وفي الاختبارات ======
// y للأعلى. اللاعب مستطيل موقعه (x وسط، y أسفل). كل خطوة 1/60 ثانية، والحساب نفسه عند الكل
const TS = (() => {
  const {abs, min, max, sign, sqrt, round} = Math, W = .8, H = .9, HW = W / 2, DT = 1 / 60, GR = 40, JV = 13.4, SP = 6, E = .001, ROPE = 3.1, FALL = -5;
  const cl = (v, a, b) => v < a ? a : v > b ? b : v;

  // ====== بناء المراحل: كل مرحلة قطع متتابعة، وتتغير مع عدد اللاعبين n. وحدك = فنجانين تبدّل بينهم ======
  function B(n, solo) {
    const L = {n, solo, S: [], O: [], F: [], C: [], Z: [], ice: [], x: 0, y: 0, pot: null, tb: null, rope: 0}; const need = k => solo ? 1 : min(n, k);
    const api = {L,
      ground(w, y = api.y) { api.y = y; L.S.push([L.x, y - 9, w, 9]); L.x += w; return api; }, y: 0, gap(w) { L.x += w; return api; },
      block(dx, y, w, h) { L.S.push([L.x + dx, api.y + y, w, h]); return api; }, flag(dx = 1.5) { L.F.push([L.x + dx, api.y]); return api; },
      pot(dx, y = 0) { L.pot = [L.x + dx, api.y + y]; return api; }, table() { const w = max(4.5, n * .9 + 1.2); L.tb = [L.x + 2, api.y, w]; api.ground(w + 5); L.S.push([L.x, api.y - 9, 1, 30]); return api; },
      obj(o) { L.O.push(o); return L.O.length - 1; }, bean(dx, y = 1.6) { L.C.push([L.x + dx, api.y + y]); return api; }, z(k, x0, o = {}) { L.Z.push({k, x0, x1: L.x, y: api.y, ...o}); return api; }, use(o) { Object.assign(L, o); return api; },
      // جدار أعلى من قفزة واحد: لازم تطلعوا على بعض، واللي فوق يفتح النفق للباقين
      stack(pot) { const k = min(n, 3), h = .9 * (k - 1) + 1.7, z0 = L.x; api.flag(1); api.ground(9); const x = L.x; api.ground(5); L.C.push([x + 1.2, api.y + h + .6]); api.z("stack", z0, {wx: x, h, K: k}); L.S.push([x, api.y + 1.35, 5, h - 1.35]); const b = api.obj({t: "btn", x: x + 2.6, y: api.y + h, w: 1.1, c: -1, latch: 1}); api.obj({t: "door", x: x + .1, y: api.y, w: .45, h: 1.35, b: [b], any: 1}); if (pot) L.pot = [x + 4.2, api.y + h]; return api.ground(3); },
      // الباب مفتوح ما دام واحد واقف على الزر
      hold(pot) { api.flag(1); const x = L.x; api.ground(13); L.C.push([x + 7.1, api.y + 2.3]); api.z("hold", x, {a: x + 5.5, b: x + 11, d: x + 8}); const a = api.obj({t: "btn", x: x + 5, y: api.y, w: 1.1, c: -1}), b = api.obj({t: "btn", x: x + 10.5, y: api.y, w: 1.1, c: -1}); api.obj({t: "door", x: x + 8, y: api.y, w: .5, h: 13, b: [a, b], any: 1}); if (pot) L.pot = [x + 12.3, api.y]; return api; },
      push() { api.flag(1); const x = L.x; api.ground(13); L.O.push({t: "box", x: x + 6, y: api.y, w: 1.7, h: 1.7, need: need(3), mx: x + 13}); const k = L.x; api.ground(5); const b = api.obj({t: "btn", x: k + 2.6, y: api.y, w: 1.1, c: -1, latch: 1}); api.obj({t: "door", x: k, y: api.y, w: 1, h: 3.6, b: [b], any: 1}); L.C.push([x + 9.4, api.y + 2.5]); return api.z("push", x); },
      lift(h = 5) { api.flag(1); api.ground(5); const w = max(3, n * .92 + .7), y = api.y; L.O.push({t: "lift", x: L.x, y0: y, y1: y + h, w, need: n}); const z0 = L.x - 5; L.C.push([L.x + w / 2, y + h + 1.9]); L.x += w; api.y = y + h; api.z("lift", z0, {s: z0 + 5 + w - .5}); api.ground(3); return api.flag(-2); },
      colors() { api.flag(1); const x = L.x; api.ground(3 + n * 2.7); const ids = []; for (let i = 0; i < n; i++) { const X = x + 3 + i * 2.7, up = i % 2 ? 1.5 : 0; if (up) L.S.push([X, api.y, 1.7, up]); ids.push(api.obj({t: "btn", x: X + .3, y: api.y + up, w: 1.1, c: i})); } L.C.push([x + 5.2, api.y + 2.7]); const a = api.obj({t: "all", b: ids}); api.z("colors", x, {bx: ids.map(i => L.O[i].x + .55)}); api.obj({t: "brg", x: L.x, y: api.y, w: 9, b: [a], any: 1}); return api.gap(9).ground(2); },
      crumble(k = 6, g = 1.6) { api.flag(1); api.ground(5); const z0 = L.x - 5; L.C.push([L.x + (k >> 1) * (g + 2.1) + g + 1, api.y + 2.3]); for (let i = 0; i < k; i++) { L.x += g; L.O.push({t: "crm", x: L.x, y: api.y + (i % 3 === 1 ? .7 : 0), w: 2.1}); L.x += 2.1; } L.x += g; api.z("crumble", z0); return api.ground(3); },
      tray(d = 15, pot) { api.flag(1); api.ground(5); const w = max(6, n * .92 + 2); L.O.push({t: "tray", x: L.x, y: api.y, w, x0: L.x, x1: L.x + d}); if (pot) L.pot = [L.x + d * .6 + w / 2, api.y + 1.9]; L.C.push([L.x + w / 2 + d * .35, api.y + 2.4]); L.x += w + d; api.z("tray", L.x - w - d - 5, {w}); return api.ground(3); },
      steps(k, h = 1.4) { for (let i = 1; i <= k; i++) { api.y += h; api.ground(2.6); } return api; }, down(d) { api.y -= d; return api; },
      // ====== قطع الفصول الجديدة ======
      spring(h = 4) { api.flag(1); const z0 = L.x; api.ground(6); L.O.push({t: "spr", x: L.x - 1.9, y: api.y, w: 1.5, pw: sqrt(80 * (h + .9))}); api.bean(-1.15, h + .6); api.z("spring", z0, {s: L.x - 1.15}); api.y += h; return api.ground(max(3.5, n * .95 + .6)); },
      springs(k = 3) { api.flag(1); const z0 = L.x; api.ground(4); const P = []; for (let i = 0; i < k; i++) { L.x += 2.2; const y = api.y; L.S.push([L.x, y - 9, 2.9, 9]); L.O.push({t: "spr", x: L.x, y, w: 2.9, pw: 17}); P.push(L.x + 1.45); if (i === k >> 1) api.bean(1.45, 3.6); L.x += 2.9; } L.x += 2.3; api.z("springs", z0, {P}); return api.ground(max(3.5, n * .95 + .6)); },
      movers(k = 2, dx = 3) { api.flag(1); const z0 = L.x; api.ground(4); const M = []; for (let i = 0; i < k; i++) { L.x += 1; M.push(api.obj({t: "mov", x0: L.x, y0: api.y, dx, dy: 0, w: 2.7, per: 4, ph: i % 2 ? .5 : 0})); if (i === k >> 1) api.bean(dx / 2 + 1.3, 2.5); L.x += dx + 3.7; } api.z("movers", z0, {M}); return api.ground(max(3.5, n * .95 + .6)); },
      riser(h = 3.6) { api.flag(1); const z0 = L.x; api.ground(4); const m = api.obj({t: "mov", x0: L.x + .1, y0: api.y, dx: 0, dy: h, w: 2.8, per: 5, ph: 0}); api.bean(1.5, h + 2); L.x += 3; api.z("riser", z0, {M: [m], h}); api.y += h; return api.ground(max(3.5, n * .95 + .6)); },
      // الهوا بيدفش لورا كل شوي. اللي ورا صاحبه أو ورا حيط محمي
      wind(f = 4.4) { api.flag(1); const z0 = L.x; api.ground(4.5); const x = L.x; api.ground(1).gap(2).ground(4.5); L.S.push([L.x - 2.6, api.y, .9, 1.3]); api.bean(-2.1, 2.9).gap(2).ground(4); L.S.push([L.x - 2, api.y, .9, 1.3]); api.gap(1.9).ground(3); L.O.push({t: "wind", x, y: api.y - 1, w: L.x - x, h: 9, f, per: 4.6}); return api.z("wind", z0); },
      // الباب بيضل مفتوح ثواني بس بعد ما تترك الزر
      timer(tm = 2.5) { api.flag(1); const x = L.x; api.ground(16); L.S.push([x + 3.5, api.y, 1.9, 1.8]); const b = api.obj({t: "btn", x: x + 3.9, y: api.y + 1.8, w: 1.1, c: -1, tm}); api.obj({t: "door", x: x + 12.5, y: api.y, w: .5, h: 13, b: [b], any: 1}); L.C.push([x + 9.4, api.y + 2.2]); return api.z("timer", x, {a: x + 4.4, d: x + 12.5}); },
      // ميزان: اللي على الكفة الأولى بيرفعوا اللي على الثانية
      scale(pot) { api.flag(1); const z0 = L.x, h = 3.5; api.ground(5); const w = max(2.2, min(n, 7) * .85 + .5), a = api.obj({t: "pan", x: L.x + .1, y0: api.y, w}), b = api.obj({t: "pan", x: L.x + w + .3, y0: api.y, w, up: h, m: a}); const A = L.x + w / 2, B = L.x + w * 1.5 + .3; L.x += w * 2 + .4; const x = L.x; api.ground(5.5); L.S.push([x, api.y + 1.35, 5.5, h - 1.35]); const k = api.obj({t: "btn", x: x + 2.4, y: api.y + h, w: 1.1, c: -1, latch: 1}); L.O[b].lk = k; api.obj({t: "door", x, y: api.y, w: .45, h: 1.35, b: [k], any: 1}); L.C.push([x + 4.4, api.y + h + .7]); if (pot) L.pot = [x + 4.5, api.y + h]; api.z("scale", z0, {A, B, w, K: k, h}); return api.ground(3); },
      jets(k = 3) { api.flag(1); const z0 = L.x; api.ground(3); const J = []; for (let i = 0; i < k; i++) { J.push(api.obj({t: "jet", x: L.x + 1.2, y: api.y, w: .9, per: 2.6, ph: (i * .37) % 1})); if (i === 1) api.bean(-.6, 1.9); api.ground(3.1); } return api.ground(1.5).z("jets", z0, {J}); },
      rolls(k = 2, r = 0) { api.flag(1); const z0 = L.x; api.ground(3); const J = []; for (let i = 0; i < k; i++) { J.push(api.obj({t: "roll", x0: L.x + (r ? 3.5 - r : .6), x1: L.x + (r ? 3.5 + r : 6.4), y: api.y, w: .9, per: r ? 3 : 4.2, ph: i * .3})); if (!i) api.bean(3.5, 2.4); api.ground(7); } return api.ground(1.5).z("rolls", z0, {J}); },
      icy() { api.flag(1); const z0 = L.x; api.ground(2.5); const x = L.x; api.ground(6).gap(2).ground(4.5).bean(1, 2).gap(2).ground(4); L.ice.push([x, L.x - x]); return api.ground(2.5).z("icy", z0); },
      cicles(k = 4) { api.flag(1); const z0 = L.x; api.ground(3); for (let i = 0; i < k; i++) { L.O.push({t: "ici", x: L.x + 1.3, w: .8, y0: api.y + 6 + i % 2 * .8, yg: api.y}); if (i === 1) api.bean(2.4, 1.9); api.ground(2.7); } return api.ground(2).z("cicles", z0); },
      // طريقين: كل طريق بيفتح باب الثاني
      split() { api.ground(max(1.5, n * .7)); api.flag(1); const x = L.x, y = api.y, u = y + 3.7; api.ground(20); L.O.push({t: "spr", x: x + 2.4, y, w: 1.4, pw: sqrt(80 * 4.7)}); L.S.push([x + 4.6, y + 3.2, 12.4, .5]); const d = (X, Y, h, b) => api.obj({t: "door", x: x + X, y: Y, w: .5, h, b: [b], any: 1}), b = (X, Y) => api.obj({t: "btn", x: x + X, y: Y, w: 1.1, c: -1, latch: 1}); d(7.6, y, 3.2, b(5.8, u)); d(9.2, u, 13, b(9, y)); d(12, y, 3.2, b(10.8, u)); d(14.4, u, 13, b(13.3, y)); L.C.push([x + 16, u + .7], [x + 10.9, y + .8]); return api.z("split", x, {s: x + 3.1, u}); },
      flo(w, y = api.y) { api.y = y; L.S.push([L.x, y - .8, w, .8]); L.x += w; return api; },
      clouds(k = 5) { api.flag(1); const z0 = L.x; api.ground(4); const y = api.y; for (let i = 0; i < k; i++) { L.x += 4.4; api.flo(2.6, y + [1.6, 3, 1.4, 2.8, .8, 2.2][i % 6]); if (i === k >> 1) api.bean(-1.3, 3.2); } L.x += 4; api.y = y; api.z("clouds", z0); return api.ground(max(3.5, n * .95 + .6)); },
      // مطاردة: لازم تضلوا ماشيين
      chase(v = 3.7, long) { api.flag(1); const x0 = L.x; api.ground(7).gap(2).ground(5); L.S.push([L.x - 2.5, api.y, 1, 1.2]); api.gap(2.1).ground(4).bean(-1, 2).steps(1); api.flag(-1.5).ground(4); for (let i = 0; i < 3; i++) { L.x += 1.5; L.O.push({t: "crm", x: L.x, y: api.y, w: 2.1}); L.x += 2.1; } L.x += 1.5; api.ground(5); if (long) { api.flag(-3); api.steps(2).gap(2).ground(4); L.S.push([L.x - 1.6, api.y, 1, 1.4]); api.bean(-1.1, 3).gap(1.8).ground(3).down(2.8).ground(5).gap(2.1).ground(5); } const x1 = L.x; L.fd = {x0, x1, v: solo ? 1.5 : v}; api.ground(3).flag(-2.5); return api.z("chase", x0); }
    }; return api;
  }
  const START = n => max(5, n * .9 + 2);
  const LV = [
    {n: "أول دلّة", h: "خذوا الدلّة ☕ ووصلوا كلكم للصينية", f: b => b.gap(2.4).ground(5).steps(2).pot(1).ground(4).gap(2.6).down(1.4).ground(3).down(1.4).table()},
    {n: "على كتافي", h: "اطلعوا فوق بعض، واللي فوق يدعس الزر", f: b => b.stack(1).table()},
    {n: "امسك الباب", h: "الباب بيضل مفتوح ما دام حدا على الزر", f: b => b.hold().hold(1).table()},
    {n: "زقّوا سوا", h: "الصندوق ثقيل، زقّوه مع بعض", f: b => b.push().pot(1).table()},
    {n: "المصعد", h: "ما بيطلع إلا إذا كنتوا كلكم عليه", f: b => b.lift(5).pot(1, 0).ground(3).gap(2.6).ground(3).down(2).table()},
    {n: "بتختفي من تحتك", h: "لا توقف! الأرض بتختفي", f: b => b.crumble(6).pot(1).table()},
    {n: "لكل واحد لونه", h: "كل فنجان على الزر اللي بلونه، بنفس الوقت", f: b => b.colors().pot(1).table()},
    {n: "مربوطين", h: "الحبل بيجمعكم، نطّوا واحد ورا الثاني", r: 1, f: b => b.ground(3).gap(1.9).ground(5).steps(1).ground(3).gap(2).ground(5).flag(-3).steps(1).pot(-1).down(1.4).ground(4).gap(2).ground(4).table()},
    {n: "صينية الميزان", h: "اركبوا كلكم، والصينية بتمشي لوين ما تميلوا", f: b => b.tray(15, 1).table()},
    {n: "طابقين", h: "مصعد، وبعده أكتاف بعض", f: b => b.lift(4).stack(1).down(2).table()},
    {n: "الجسر الملوّن", h: "ألوان، وبعدها بسرعة قبل ما تختفي", f: b => b.colors().crumble(5).pot(1).table()},
    {n: "إيد وحدة", h: "كل اللي تعلمتوه، بمرحلة وحدة", f: b => b.hold().push().crumble(4).tray(10).stack(1).lift(4).table()},
    // ---- 3: وادي الرمل ----
    {n: "نطّة الكثبان", h: "المخدّة النطّاطة بتطيّركم لفوق", f: b => b.spring(4).ground(2).down(4).ground(2).springs(3).pot(1).table()},
    {n: "الهوا معاكس", h: "الهوا بيدفش لورا، احتموا ورا بعض", f: b => b.wind(4.4).pot(1).ground(2).wind(5).table()},
    {n: "سباق الباب", h: "الباب بيسكّر بعد ثواني، اركضوا!", f: b => b.timer(2.6).pot(1).ground(3).timer(2.1).table()},
    {n: "ميزان الذهب", h: "ناس على الكفة الأولى بيرفعوا اللي على الثانية", f: b => b.scale(1).ground(1).spring(3.6).down(2).table()},
    {n: "براميل هاربة", h: "نطّوا فوق البراميل، وانتبهوا من الهوا", f: b => b.rolls(2).wind(4.2).pot(1).rolls(2).table()},
    {n: "الرمل وراكم!", h: "عاصفة رمل بتلحقكم، لا توقفوا!", f: b => b.spring(3.6).chase(3.5, 1).pot(.5).table()},
    // ---- 4: ليل السوق ----
    {n: "طفى الضو", h: "بتشوفوا بس حواليكم، خليكم قراب", d: 1, f: b => b.ground(3).gap(2).ground(4).steps(1).ground(2).gap(2.2).ground(5).hold(1).down(1.4).table()},
    {n: "بخار الأباريق", h: "استنّوا البخار يوقف، وامرقوا", d: 1, f: b => b.jets(3).pot(1).ground(3).jets(4).table()},
    {n: "رفوف بتمشي", h: "الرفوف بتتحرك، نطّوا بالوقت الصح", d: 1, f: b => b.movers(2).riser(3.6).pot(.5).movers(2, 3.4).down(2).table()},
    {n: "طريقين", h: "ناس فوق وناس تحت، كل طريق بيفتح للثاني", d: 1, f: b => b.split().pot(1).ground(3).jets(2).table()},
    {n: "مربوطين بالعتمة", h: "حبل وعتمة وبراميل، احكوا مع بعض", d: 1, r: 1, f: b => { const x = () => b.L.solo ? b.jets(1) : b.rolls(1, .65); b.ground(3).gap(1.6).ground(4); x().steps(1).ground(3).gap(1.6).pot(2).ground(5); x().down(1.4).table(); }},
    {n: "حارس السوق", h: "كل حيل السوق بمرحلة وحدة", d: 1, f: b => b.timer(2.5).split().movers(1).jets(2).pot(1).rolls(1).table()},
    // ---- 5: مغارة الثلج ----
    {n: "زحليقة", h: "الثلج بيزحلق، وقّفوا بدري", f: b => b.icy().pot(1).ground(2).icy().table()},
    {n: "السقف بيوقّع", h: "امرقوا بسرعة من تحت الجليد", f: b => b.cicles(4).pot(1).ground(2).cicles(5).table()},
    {n: "مصعد الجليد", h: "اطلعوا درجة درجة، وكلكم سوا", f: b => b.riser(3.6).lift(4).pot(1).icy().down(3).table()},
    {n: "زقّة عالجليد", h: "صندوق ثقيل، وبعده نطّات بالهوا", f: b => b.push().springs(3).pot(1).icy().table()},
    {n: "ميزان متجمّد", h: "وازنوا الكفّات، وانتبهوا من السقف", f: b => b.cicles(3).scale(1).movers(2).table()},
    {n: "انهيار!", h: "الثلج كله نازل وراكم، اركضوا!", f: b => b.icy().chase(3.7, 1).pot(.5).cicles(3).table()},
    // ---- 6: قلعة الغيوم ----
    {n: "خفاف مثل الريش", h: "فوق الغيوم النطّة بتطير", g: .5, f: b => b.clouds(5).pot(1).ground(2).clouds(4).table()},
    {n: "غيوم بتذوب", h: "الغيمة بتذوب من تحتك، كمّل!", g: .5, f: b => b.crumble(5, 4).pot(1).clouds(3).table()},
    {n: "لفوق لفوق", h: "مخدّات ورفوف، لحد سطح القلعة", f: b => b.spring(4).riser(3.6).springs(3).spring(4).pot(1).down(3).movers(2).table()},
    {n: "مهب الريح", h: "ريح قوية وبراميل، امشوا ورا بعض", f: b => b.wind(5).movers(1).wind(5.2).pot(1).rolls(2).table()},
    {n: "مفاتيح القلعة", h: "ألوان وطريقين وميزان، وزّعوا الشغل", f: b => b.colors().split().pot(1).scale().table()},
    {n: "فارت القهوة!", h: "القهوة فايضة وراكم! آخر ركضة للجدّة", f: b => b.timer(2.5).spring(4).chase(3.9, 1).pot(.5).lift(4).springs(2).table()}
  ];
  const PER = 6, CH = [
    {n: "الحارة القديمة", i: "🏘️", s: "الجدّة عازمة الحارة كلها، والدلّة ضايعة!", k: "old"},
    {n: "سطوح المدينة", i: "🌇", s: "وصلنا السطوح، والطريق صار أصعب", k: "roof"},
    {n: "وادي الرمل", i: "🏜️", s: "الدلّة طارت مع الهوا عالصحرا", k: "sand"},
    {n: "ليل السوق", i: "🏮", s: "السوق مسكّر والضو طافي، وطّوا صوتكم", k: "night"},
    {n: "مغارة الثلج", i: "🧊", s: "القهوة رح تبرد! لازم نطلع من هون", k: "ice"},
    {n: "قلعة الغيوم", i: "🏰", s: "الجدّة ناطرتكم فوق، آخر مشوار", k: "sky"}
  ];

  // ثلاث حبات قهوة لكل مرحلة، موزعة من أولها لآخرها
  function beans(L) { const C = L.C.slice().sort((a, b) => a[0] - b[0]), a = L.F[1] ? 4 : 3, z = L.tb[0] - 2; for (let g = 1; C.length < 3 && g < 12; g++) { const X = a + (z - a) * (g * .37 % 1), q = L.S.filter(r => r[3] < 29 && X > r[0] + .5 && X < r[0] + r[2] - .5); if (!q.length || C.some(c => abs(c[0] - X) < 5)) continue; C.push([X, max(...q.map(r => r[1] + r[3])) + 1.9]); } C.sort((a, b) => a[0] - b[0]); const m = C.length - 1; return C.length <= 3 ? C : [C[0], C[round(m / 2)], C[m]]; }
  function make(lv, n, solo, fl = 0, bn = 0) {
    const D = typeof lv === "number" ? LV[lv] : lv, b = B(n, solo); b.ground(START(n)); D.f(b); const L = b.L; if (D.r) L.rope = ROPE; L.g = D.g || 1; L.dark = D.d || 0; L.S.push([-1, -9, 1, 40]); L.F = [[1, 0], ...L.F].sort((p, q) => p[0] - q[0]); L.lv = lv; L.C = beans(L);
    L.O.forEach(o => { if (o.t === "btn") { o.on = 0; o.tl = 0; } if (o.t === "mov") { o.x = o.x0; o.y = o.y0; o.s = 0; } if (o.t === "pan") { o.y = o.y0; o.f = 0; o.c = 0; } if (o.t === "ici") { o.s = 0; o.y = o.y0; } if (o.t === "roll") o.x = o.x0; if (o.t === "all") o.on = 0; if (o.t === "door" || o.t === "brg") o.o = 0; if (o.t === "box") { o.x0 = o.x; o.pu = 0; } if (o.t === "lift") { o.y = o.y0; o.c = 0; o.wt = 0; } if (o.t === "crm") { o.s = 0; } if (o.t === "tray") { o.v = 0; o.mi = 0; o.ti = 0; o.c = 0; o.need = n; } });
    const w = {L, t: 0, fl: cl(fl | 0, 0, L.F.length - 1), win: 0, pot: -1, at: 0, bn, fx: L.fd ? L.fd.x0 - 9 : 0, fs: 0, ev: [], P: Array.from({length: n}, (_, i) => mkp(i, 1 + i * .95, 0))};
    if (w.fl) { if (L.pot && L.pot[0] < L.F[w.fl][0]) w.pot = 0; w.P.forEach(p => { p.d = 1; }); w.P.forEach(p => spawn(w, p)); w.ev = []; } return w;
  }
  const mkp = (i, x, y) => ({i, x, y, vx: 0, vy: 0, on: -1, k: 0, j: 0, jl: 0, jb: 0, cy: 0, f: 1, d: 0, sb: 0});

  // مستطيل الجسم المتحرك الآن، أو null إذا ليس صلباً
  function rect(o) {
    if (o.t === "door") return o.o > .97 ? null : [o.x, o.y + o.h * o.o, o.w, o.h * (1 - o.o)]; if (o.t === "box") return [o.x, o.y, o.w, o.h]; if (o.t === "lift") return [o.x, o.y - .45, o.w, .45]; if (o.t === "brg") return o.o > .5 ? [o.x, o.y - .4, o.w * o.o, .4] : null; if (o.t === "crm") return o.s < .75 ? [o.x, o.y - .45, o.w, .45] : null; if (o.t === "tray") return [o.x, o.y - .4, o.w, .4]; if (o.t === "spr") return [o.x, o.y, o.w, .3]; if (o.t === "mov") return [o.x, o.y - .45, o.w, .45]; if (o.t === "pan") return [o.x, o.y - .35, o.w, .35]; return null;
  }
  const hit = (x, y, r) => x + HW > r[0] + E && x - HW < r[0] + r[2] - E && y + H > r[1] + E && y < r[1] + r[3] - E;
  function near(w, x0, x1) { const A = []; w.L.S.forEach((r, i) => { if (r[0] < x1 && r[0] + r[2] > x0) A.push([r, 100 + i]); }); w.L.O.forEach((o, i) => { const r = rect(o); if (r && r[0] < x1 && r[0] + r[2] > x0) A.push([r, 1000 + i]); }); return A; }

  function moveX(w, p, d, dep = 0) {
    if (abs(d) < 1e-6) return 0; let x = p.x + d; const R = near(w, min(p.x, x) - 1, max(p.x, x) + 1);
    for (const [r] of R) if (!hit(p.x, p.y, r) && hit(x, p.y, r)) x = d > 0 ? min(x, r[0] - HW) : max(x, r[0] + r[2] + HW);
    for (const q of w.P) if (q !== p && !q.d && abs(q.y - p.y) < H - .02 && !(abs(q.x - p.x) < W - .01) && abs(q.x - x) < W) x = d > 0 ? min(x, q.x - W) : max(x, q.x + W);
    if (d > 0 ? x < p.x : x > p.x) x = p.x; const m = x - p.x; p.x = x; if (m && dep < 8) for (const q of w.P) if (q.on === p.i && !q.d) moveX(w, q, m, dep + 1); return m;
  }
  function moveY(w, p, d) {
    let y = p.y + d, on = -1; for (const [r, id] of near(w, p.x - 1, p.x + 1)) if (!hit(p.x, p.y, r) && p.x + HW > r[0] + E && p.x - HW < r[0] + r[2] - E) { const top = r[1] + r[3]; if (d <= 0 && p.y >= top - .02 && y <= top) { if (top > y || on < 0) { y = top; on = id; } } else if (d > 0 && p.y + H <= r[1] + .02 && y + H > r[1]) { y = r[1] - H; p.vy = 0; } }
    for (const q of w.P) if (q !== p && !q.d && abs(q.x - p.x) < W - .01) { if (d <= 0 && p.y >= q.y + H - .03 && y <= q.y + H) { if (q.y + H >= y) { y = q.y + H; on = q.i; } } else if (d > 0 && q.y >= p.y + H - .03 && y + H > q.y) { y = min(y, q.y - H); p.vy = min(p.vy, 0); } }
    p.y = y; return on;
  }
  // الواقفون على جسم، ومن فوقهم
  function riders(w, id) { const R = new Set(); let more = true; while (more) { more = false; for (const p of w.P) if (!p.d && !R.has(p) && (p.on === id || p.on >= 0 && p.on < 100 && R.has(w.P[p.on]))) { R.add(p); more = true; } } return R; }
  const active = (w, o) => { const f = i => w.L.O[i].on; return o.any ? o.b.some(f) : o.b.every(f); };

  function objects(w) {
    const O = w.L.O, n = w.P.length;
    O.forEach((o, i) => {
      if (o.t === "btn") { const was = o.on, d = w.P.some(p => !p.d && (o.c < 0 || p.i === o.c) && p.x + HW * .6 > o.x && p.x - HW * .6 < o.x + o.w && p.y > o.y - .05 && p.y < o.y + .12); if (o.tm) { o.tl = d ? o.tm : max(0, o.tl - DT); o.on = o.tl > 0 ? 1 : 0; } else if (!(o.latch && was)) o.on = d ? 1 : 0; if (o.on !== was) w.ev.push([o.on ? "on" : "off", o.x, o.y]); }
      else if (o.t === "all") { if (!o.on && o.b.every(k => O[k].on)) { o.on = 1; w.ev.push(["yes", 0, 0]); } }
      else if (o.t === "door") { const a = active(w, o), v = cl(o.o + (a ? 1 : -1) * DT * (o.h > 5 ? 2.6 : 2), 0, 1); if (v < o.o) { const r = [o.x, o.y + o.h * v, o.w, o.h * (1 - v)]; if (w.P.some(p => !p.d && hit(p.x, p.y, r))) return; } o.o = v; }
      else if (o.t === "brg") { if (active(w, o)) o.o = min(1, o.o + DT * .9); }
      else if (o.t === "box") {
        // كل من يدفع باتجاه الصندوق، ومن يدفع خلفه
        const C = []; let edge = o.x, more = true; while (more) { more = false; for (const p of w.P) if (!p.d && !C.includes(p) && p.k & 2 && p.on >= 0 && abs(p.x + HW - edge) < .06 && p.y > o.y - .1 && p.y < o.y + .5) { C.push(p); edge = p.x - HW; more = true; break; } }
        o.pu = C.length; if (C.length >= o.need && o.x + o.w < o.mx - E) { const d = min(2.2 * DT, o.mx - o.x - o.w); if (!w.P.some(p => !p.d && !C.includes(p) && p.x > o.x + o.w && p.x - HW < o.x + o.w + d && p.y < o.y + o.h - .02 && p.y + H > o.y + .02)) { const R = riders(w, 1000 + i); o.x += d; R.forEach(p => { if (p.on === 1000 + i) moveX(w, p, d); }); if (w.t % 14 === 0) w.ev.push(["drag", o.x, o.y]); } }
      }
      else if (o.t === "lift") { const R = riders(w, 1000 + i); const left = w.P.filter(p => p.d || p.x < o.x + o.w + .3 && !(p.y > o.y1 - .3 && !R.has(p) && p.x > o.x + o.w - .3)).length, top = o.y >= o.y1 - E; o.c = R.size; o.need = left; if (!left) return; const up = R.size >= left, d = up ? min(2.1 * DT, o.y1 - o.y) : top && o.wt < 1 ? 0 : max(-2.6 * DT, o.y0 - o.y); o.wt = top && !up ? o.wt + DT : 0; if (!d) return; if (up && o.y + d >= o.y1 - E) w.ev.push(["yes", 0, 0]); o.y += d; R.forEach(p => { p.y += d; }); }
      else if (o.t === "mov") { const c = .5 - .5 * Math.cos(6.283185 * (w.t * DT / o.per + o.ph)), X = o.x0 + o.dx * c, Y = o.y0 + o.dy * c, dx = X - o.x, dy = Y - o.y, R = riders(w, 1000 + i); o.x = X; o.y = Y; if (w.t < 2) return; R.forEach(p => { p.y += dy; }); R.forEach(p => { if (p.on === 1000 + i) moveX(w, p, dx); }); }
      else if (o.t === "pan") { if (!o.up) return; const A = O[o.m], ra = riders(w, 1000 + o.m), rb = riders(w, 1000 + i), go = !O[o.lk].on && rb.size > 0 && ra.size >= rb.size, f = cl(o.f + (go ? .55 : -.8) * DT, 0, 1), y = o.y0 + o.up * f, a = A.y0 - 1.2 * f; o.c = rb.size; A.c = ra.size; if (f === o.f) return; rb.forEach(p => { p.y += y - o.y; }); ra.forEach(p => { p.y += a - A.y; }); o.y = y; A.y = a; if (f === 1) w.ev.push(["yes", 0, 0]); o.f = f; }
      else if (o.t === "jet") { const f = jetAt(o, w.t); if (f === 2) w.P.forEach(p => { if (!p.d && abs(p.x - o.x) < .62 && p.y < o.y + 3.6 && p.y > o.y - .5) die(w, p); }); }
      else if (o.t === "roll") { const c = (w.t * DT / o.per + o.ph) % 1, u = c < .5 ? c * 2 : 2 - c * 2; o.x = o.x0 + (o.x1 - o.x0) * u; w.P.forEach(p => { if (!p.d && abs(p.x - o.x) < .68 && p.y < o.y + .72 && p.y > o.y - .5) die(w, p); }); }
      else if (o.t === "ici") { if (!o.s) { if (w.P.some(p => !p.d && abs(p.x - o.x) < 1 && p.y < o.y0 && p.y > o.yg - .5)) { o.s = DT; w.ev.push(["crk", o.x, o.y0]); } return; } o.s += DT; if (o.s > 4.6) { o.s = 0; o.y = o.y0; return; } if (o.s < .45 || o.s >= 2) return; o.y = o.y0 - 20 * (o.s - .45) ** 2; w.P.forEach(p => { if (!p.d && abs(p.x - o.x) < .62 && p.y + H > o.y && p.y < o.y + 1.1) die(w, p); }); if (o.y <= o.yg) { o.s = 2; w.ev.push(["ice", o.x, o.yg]); } }
      else if (o.t === "crm") { if (o.s > 0) { o.s += DT; if (o.s > 3.2 && !w.P.some(p => !p.d && hit(p.x, p.y, [o.x, o.y - .45, o.w, .45]))) o.s = 0; } else if (w.P.some(p => p.on === 1000 + i)) { o.s = DT; w.ev.push(["crk", o.x, o.y]); } }
      else if (o.t === "tray") {
        const R = riders(w, 1000 + i), end = o.x1 + o.w, left = w.P.filter(p => p.d || p.x < end - .1 || R.has(p)).length; let a = 0; R.forEach(p => { a += cl((p.x - o.x - o.w / 2) / (o.w / 2), -1, 1); }); a /= max(1, R.size); o.ti += (a - o.ti) * .12; let v = abs(a) < .08 ? 0 : sign(a) * min(3.4, 1 + abs(a) * 5); o.c = R.size; o.need = left;
        o.mi = R.size < left ? o.mi + DT : 0; if (o.mi > 0) v = o.mi > 1.6 ? -3.6 : 0; if (!left) v = 0; o.v += (v - o.v) * .08; const x = cl(o.x + o.v * DT, o.x0, o.x1), d = x - o.x; o.x = x; if (abs(d) < 1e-7) o.v = 0; else R.forEach(p => { if (p.on === 1000 + i) moveX(w, p, d); });
      }
    });
  }

  // 0 مطفي، 1 تحذير، 2 شغّال
  const jetAt = (o, t) => { const u = (t * DT / o.per + o.ph) % 1; return u < .4 ? 2 : u > .86 ? 1 : 0; }, windAt = (o, t) => { const u = (t * DT / o.per) % 1; return u < .5 ? min(1, u * 9, (.5 - u) * 9) : 0; };
  function forces(w) {
    for (const o of w.L.O) { if (o.t !== "wind") continue; const v = windAt(o, w.t); if (v <= .05) continue; for (const p of w.P) { if (p.d || p.x < o.x || p.x > o.x + o.w || p.y < o.y || p.y > o.y + o.h) continue; const c = [p.x + HW, p.x + HW + 1.3]; if (w.P.some(q => q !== p && !q.d && abs(q.y - p.y) < .6 && q.x > p.x && q.x - p.x < 1.9) || w.L.S.some(r => r[0] < c[1] && r[0] + r[2] > c[0] + .01 && r[1] + r[3] > p.y + .4 && r[1] < p.y + .6)) continue; moveX(w, p, -o.f * v * DT * (p.on >= 0 ? .8 : 1)); } }
    const f = w.L.fd; if (!f || w.fs === 2) return; const A = w.P.filter(p => !p.d); if (!w.fs) { if (A.length && (A.some(p => p.x > f.x0 + 8) || A.every(p => p.x > f.x0 + 1))) { w.fs = 1; w.ev.push(["run", f.x0, 0]); } return; } w.fx += f.v * DT; for (const p of A) if (p.x < w.fx) die(w, p); if (w.fx > f.x1 || w.P.every(p => !p.d && p.x > f.x1)) { w.fs = 2; w.ev.push(["yes", 0, 0]); }
  }
  function spawn(w, p) { const f = w.L.F[w.fl] || w.L.F[0]; let x = f[0] + (p.i % 3) * .95, y = f[1] + .02; for (let g = 0; g < 40; g++) { if (w.P.some(q => q !== p && !q.d && abs(q.x - x) < W && abs(q.y - y) < H)) y += .91; else break; } Object.assign(p, {x, y, vx: 0, vy: 0, on: -1, d: 0}); if (w.fs === 1 && w.fx > f[0] - 7) w.fx = f[0] - 7; w.ev.push(["pop", x, y]); }
  function die(w, p) { if (p.d) return; w.ev.push(["die", p.x, p.y, p.i]); w.falls = (w.falls || 0) + 1; const back = w.L.pot && w.L.F[w.fl][0] >= w.L.pot[0] - 1.5; if (w.pot === p.i && !back) w.pot = -1; if (w.L.rope) w.P.forEach(q => { q.d = 45; if (w.pot === q.i && !back) w.pot = -1; }); else p.d = 45; }

  function step(w) {
    w.t++; if (w.win) { w.win++; }
    objects(w);
    for (const p of w.P) {
      if (p.d) { if (--p.d <= 0) spawn(w, p); continue; } if (p.j !== p.jl) { p.jl = p.j; p.jb = 9; } else if (p.jb) p.jb--;
      const ic = p.on >= 100 && w.L.ice.some(z => p.x > z[0] && p.x < z[0] + z[1]); const t = ((p.k & 2 ? 1 : 0) - (p.k & 1 ? 1 : 0)) * SP; if (t) p.f = sign(t); p.vx += cl(t - p.vx, -(ic ? .14 : p.on >= 0 ? 1.1 : .75), ic ? .14 : p.on >= 0 ? 1.1 : .75); if (p.vy <= 0) p.sb = 0;
      p.cy = p.on >= 0 ? 6 : max(0, p.cy - 1); const cap = w.P.some(q => q.on === p.i && !q.d);
      if (w.L.rope && p.jb && p.on < 0 && p.vy < 2 && w.P.some(q => abs(q.i - p.i) === 1 && !q.d && q.on >= 0 && q.y - p.y > 1.3)) { p.jb = 0; p.vy = 16.5; p.sb = 1; w.ev.push(["jump", p.x, p.y, p.i]); }   /* معلّق بالحبل: نط بيسحبك لفوق */
      if (p.jb && p.cy) { p.jb = 0; p.cy = 0; if (cap) w.ev.push(["no", p.x, p.y]); else { p.vy = JV; p.on = -1; w.ev.push(["jump", p.x, p.y, p.i]); } } if (!(p.k & 4) && p.vy > 6 && !p.sb) p.vy *= .86;
    }
    // من الأسفل إلى الأعلى حتى يمشي البرج مع بعضه
    for (const p of w.P.slice().sort((a, b) => a.y - b.y || a.i - b.i)) {
      if (p.d) continue; const m = moveX(w, p, p.vx * DT); if (abs(m) < abs(p.vx * DT) * .5) p.vx *= .3; p.vy = max(-22, p.vy - GR * w.L.g * DT); const was = p.on, v = p.vy, on = moveY(w, p, v * DT); if (on >= 0) { if (was < 0 && v < -7) w.ev.push(["land", p.x, p.y, p.i]); p.vy = 0; } p.on = on; if (on >= 1000 && w.L.O[on - 1000].t === "spr") { let q = p, c, g = 0; while (g++ < 8 && (c = w.P.find(k => k.on === q.i && !k.d))) q = c; q.vy = w.L.O[on - 1000].pw; q.on = -1; q.cy = 0; q.jb = 0; q.sb = 1; w.ev.push(["spr", q.x, q.y, q.i]); } /* برج فوق المخدّة: بيطير اللي فوق أول */ if (p.y < FALL) die(w, p);
    }
    forces(w); w.L.C.forEach((c, i) => { if (!(w.bn & 1 << i) && w.P.some(p => !p.d && abs(p.x - c[0]) < .75 && abs(p.y + .45 - c[1]) < .85)) { w.bn |= 1 << i; w.ev.push(["bean", c[0], c[1]]); } });
    if (w.L.rope) for (let it = 0; it < 3; it++) for (let i = 1; i < w.P.length; i++) { const a = w.P[i - 1], b = w.P[i]; if (a.d || b.d) continue; const dx = b.x - a.x, dy = b.y - a.y, l = sqrt(dx * dx + dy * dy); if (l <= ROPE) continue; const c = (l - ROPE) / l, wa = a.on >= 0 ? .12 : 1, wb = b.on >= 0 ? .12 : 1, s = wa + wb, f = (p, k) => { const X = dx * c * k, Y = dy * c * k; moveX(w, p, X); if (abs(Y) > .0005 && p.on < 0) { moveY(w, p, Y); if (sign(Y) !== sign(p.vy)) p.vy *= .8; if (Y > 0) p.vy = max(p.vy, -2); } }; f(a, wa / s); f(b, -wb / s); }
    // الدلّة، نقاط الرجوع، والصينية
    if (w.pot < 0) { const c = w.L.pot; if (c) for (const p of w.P) if (!p.d && abs(p.x - c[0]) < .75 && p.y < c[1] + .9 && p.y + H > c[1] - .1) { w.pot = p.i; w.ev.push(["pot", c[0], c[1]]); break; } }
    for (let i = w.fl + 1; i < w.L.F.length; i++) if (w.P.some(p => !p.d && p.on >= 0 && p.x > w.L.F[i][0] && p.x < w.L.F[i][0] + 4 && abs(p.y - w.L.F[i][1]) < 2.5)) { w.fl = i; w.ev.push(["flag", ...w.L.F[i]]); }
    const t = w.L.tb; w.at = 0; for (const p of w.P) if (!p.d && p.x > t[0] - .3 && p.x < t[0] + t[2] + .3 && p.y > t[1] - .1) w.at++; if (!w.win && w.pot >= 0 && w.at === w.P.length) { w.win = 1; w.ev.push(["win", t[0] + t[2] / 2, t[1]]); }
    return w;
  }

  // ====== لقطة صغيرة للشبكة ======
  const r2 = v => round(v * 1e4) / 1e4, KV = {spr: [], wind: [], jet: [], roll: ["x"], mov: ["x", "y"], pan: ["y", "f", "c"], ici: ["s", "y"], btn: ["on", "tl"], all: ["on"], door: ["o"], brg: ["o"], box: ["x", "pu"], lift: ["y", "c", "need", "wt"], crm: ["s"], tray: ["x", "v", "mi", "ti", "c", "need"]};
  const save = w => ({t: w.t, fl: w.fl, w: w.win, pt: w.pot, fa: w.falls || 0, bn: w.bn, fx: r2(w.fx), fs: w.fs, P: w.P.map(p => [r2(p.x), r2(p.y), r2(p.vx), r2(p.vy), p.on, p.k, p.j, p.jl, p.jb, p.cy, p.f, p.d, p.sb]), O: w.L.O.map(o => KV[o.t].map(k => r2(o[k])))});
  function restore(w, s) { w.t = s.t; w.fl = s.fl; w.win = s.w; w.pot = s.pt; w.falls = s.fa; w.bn = s.bn; w.fx = s.fx; w.fs = s.fs; s.P.forEach((a, i) => { const p = w.P[i]; if (p) [p.x, p.y, p.vx, p.vy, p.on, p.k, p.j, p.jl, p.jb, p.cy, p.f, p.d, p.sb] = a; }); s.O.forEach((a, i) => { const o = w.L.O[i]; if (o) KV[o.t].forEach((k, j) => { o[k] = a[j]; }); }); return w; }
  return {LV, CH, PER, jetAt, windAt, make, step, save, restore, rect, W, H, ROPE, DT};
})();
if (typeof module !== "undefined") module.exports = TS;
