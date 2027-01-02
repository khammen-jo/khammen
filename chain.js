// ====== «تلفون الرسم»: جملة ← رسمة ← وصف ← رسمة... ثم نكشف كيف خربت. و«كذبة»: اخترع جواباً يصدّقه أصحابك ======
const SEEDS = "قطة بتسوق باص|جدّي بيرقص دبكة على القمر|جمل راكب بسكليت|منسف طاير بالسما|ديك لابس بدلة عريس|سمكة بتشرب شاي|حرامي بيسرق ثلاجة|معلم نايم فوق السبورة|فيل عند الحلاق|عريس هربان من العرس|بطة بتلعب كرة سلة|شاورما بتركض من زبون|قرش بمسبح أطفال|دب بيطبخ مقلوبة|رجل ثلج بالصحراء|روبوت بيغسل صحون|خروف خايف من العيد|زرافة بتاكسي صغير|ملك جالس على كرتونة|فأر بيلحق قط|عنكبوت بيلبس ثمان كنادر|طفل بيسوق طيارة|تمساح عند دكتور الأسنان|بندورة زعلانة من الخيار|نمر بيحضر كرتون|بطريق ببيع بوظة|حصان بيلعب شطرنج|صاروخ شكله فلافل|مهرج بجنازة|قرد بيصور سيلفي|غيمة بتبكي على شمسية|ولد بيخبي الشهادة عن أبوه|كلب بيمشّي صاحبه|ساحر طلع من الطاقية أرنب عملاق|شبح خايف من طفل|دجاجة قاعدة على كرة قدم|عجوز بترفع أثقال|موزة بتهرب من قرد|تلفون بياكل صاحبه|جمل بالثلج لابس لفحة|نحلة مدير شركة|سلحفاة بسباق سيارات|رجل نايم على إشارة مرور|قطة مدمنة قهوة|ديناصور بمول|بيضة بتقلي بيضة|حوت بحوض استحمام|عصفور بيغني بحفلة|بقرة بتلعب بلايستيشن|شيف حرق المطبخ|ضفدع عريس|أسد خايف من صرصور|رجل فضاء ضيّع مفتاحه|كنافة لابسة تاج|ولد عالق بغسالة|حمار بيقرأ كتاب|بومة نايمة بالليل|جندي سلاحه ملعقة|جبل عنده عيون|سيارة إلها رجلين".split("|");
const LIES = `
أي حيوان عنده ثلاثة قلوب؟|الأخطبوط|أخطبوط|الحصان،الزرافة،الحوت
ما الحيوان الذي برازه على شكل مكعبات؟|الومبت|ومبت/الوومبات|الباندا،القنفذ،الأرنب
ما الطعام الذي لا يفسد تقريباً وُجد في مقابر الفراعنة؟|العسل|عسل|التمر،الملح،القمح
ما لون دم الأخطبوط؟|أزرق|ازرق|أخضر،أسود،شفاف
ما لون جلد الدب القطبي تحت فروه؟|أسود|اسود|وردي،أبيض،رمادي
ما الفاكهة الممنوعة في كثير من فنادق ومواصلات سنغافورة بسبب رائحتها؟|الدوريان|دوريان|المانجا،الجوافة،الأناناس
ما الحيوان الوطني لاسكتلندا؟|وحيد القرن الخرافي|يونيكورن/وحيد القرن/الحصان وحيد القرن|الخروف،النسر،التنين
كم دقيقة استمرت أقصر حرب في التاريخ تقريباً؟|38 دقيقة|38|ساعتين،12 دقيقة،90 دقيقة
ما الذي كان سعره ألماً: ما كان الاستعمال الأول لنبات الجزر قبل أكل جذره؟|أوراقه وبذوره|الاوراق والبذور/أوراقه/بذوره|صبغة للملابس،علف للخيل،زينة
ما الحيوان الذي ينام واقفاً ويستطيع قفل ركبه؟|الحصان|حصان|الجمل،الكلب،الدب
ما الثمرة التي تُعتبر علمياً من التوتيات بعكس الفراولة؟|الموز|موز/الموزة|التفاح،الكرز،الخوخ
كم أنفاً للبزاقة؟|4|أربعة/اربع|واحد،2،ما إلها أنف
أي كوكب يومه أطول من سنته؟|الزهرة|زهرة|المريخ،نبتون،عطارد
ما الدولة التي فيها أكبر عدد من الأهرامات في العالم؟|السودان|سودان|مصر،المكسيك،العراق
ما الحيوان الذي بصمات أصابعه تشبه بصمات الإنسان؟|الكوالا|كوالا|القرد،الراكون،السنجاب
ما الحيوان الذي لا يستطيع القفز؟|الفيل|فيل|الأرنب،القط،الكنغر
ممّ صُنعت كرات الغولف الأولى الفاخرة من الداخل؟|ريش|الريش/ريش الطيور|صوف،رمل،خشب
ما الاسم الأصلي لمحرك البحث غوغل؟|باك رب|باكراب/backrub/باك روب|سيرش بوي،نت فايندر،ويب كينغ
ما أول شيء بيع في موقع eBay؟|مؤشر ليزر مكسور|مؤشر ليزر/ليزر مكسور/قلم ليزر|كتاب مستعمل،ساعة قديمة,كاميرا
ما المنتج الذي بدأت به شركة نينتندو؟|ورق اللعب|كوتشينة/ورق لعب/شدة|ألعاب خشبية،راديو،دراجات
ما أول منتج باعته شركة سامسونج؟|سمك مجفف وبقالة|سمك مجفف/بقالة/نودلز/سمك/مواد غذائية|تلفزيونات،ساعات،سيارات
بماذا بدأت شركة لامبورغيني قبل السيارات الرياضية؟|جرارات زراعية|جرارات/تراكتورات/تركتر|دراجات نارية،ثلاجات،قوارب
ما الشيء الذي يستطيع الصرصور العيش بدونه أسبوعاً كاملاً؟|رأسه|راسه/الراس/الرأس|أرجله،بطنه،قلبه
ما لون الصندوق الأسود في الطائرات؟|برتقالي|البرتقالي|أسود،أصفر،أحمر
كم معدة للبقرة حسب المشهور (حجرات)؟|4|أربعة/اربع|2،6،واحدة
ما المدينة الواقعة في قارتين؟|إسطنبول|اسطنبول/استنبول|القاهرة،موسكو،أثينا
ما الحيوان الذي يغير جنسه من ذكر إلى أنثى وهو نجم فيلم كرتون؟|سمكة المهرج|سمك المهرج/نيمو|الأسد،البطريق،السلحفاة
ماذا يحدث لماء البحر الميت بخصوص السباحة؟|الجسم يطفو وحده|بتطفو/نطفو/يطفو|الماء يغلي،الجسم يغرق بسرعة،الماء متجمد
ما الحيوان الأكثر قتلاً للبشر في العالم؟|البعوض|بعوضة/ناموس/ناموسة|القرش،الأسد،الأفعى
كم عيناً لأغلب العناكب؟|8|ثمانية/ثمان|2،6،12
في أي بلد نشأت البطاطا؟|البيرو|بيرو|ألمانيا،أيرلندا،فرنسا
ما العظمة الوحيدة في جسمك غير المتصلة بعظمة أخرى؟|العظم اللامي|اللامي|الركبة،الترقوة،عظمة الأنف
ما الحيوان الذي ينام حوالي 20 ساعة في اليوم؟|الكوالا|كوالا|الزرافة،النحلة،الحصان
ما الحيوان البري الذي ينام أقل من ساعتين تقريباً؟|الفيل|فيل|الأسد،الدب،القط
ما الذي يستعمله النمل لمعرفة طريقه؟|الرائحة|ريحة/الريحة/الروائح|النجوم،الصوت،الضوء
كم مرة في السنة تشرق الشمس على القطب الشمالي؟|مرة واحدة|مرة/1/واحدة|ولا مرة،365،12
ما البلد الذي ليس له ملعب علم مستطيل، وعلمه مثلثان؟|نيبال|النيبال|سويسرا،بوتان،اليابان
ما أكثر شيء مسروق من الطعام في العالم حسب دراسات المتاجر؟|الجبنة|جبنة/الجبن/جبن|الشوكولاتة،اللحم،الحليب
ما النبات الذي يستطيع أن ينمو حوالي 90 سنتيمتراً في اليوم؟|الخيزران|بامبو/البامبو/خيزران|النخيل،الذرة،العنب
من أي حيوان كان يُصنع أول واقٍ معروف لصدأ السيوف: زيت أي حيوان؟|الحوت|حوت/زيت الحوت|الجمل،الدجاج،التمساح
ما الكائن الذي يمكن أن يعيش في الفضاء المكشوف أياماً؟|دب الماء|بطيء المشية/خنزير الطحلب|الصرصور،العقرب،النملة
ما الرياضة التي لُعبت على سطح القمر؟|الغولف|غولف/جولف|كرة القدم،التنس،كرة السلة
كم قميصاً أصفر... ما اللون الأصلي لفستان تمثال الحرية قبل أن يخضر؟|نحاسي|بني/نحاسي بني/لون النحاس|أبيض،ذهبي،أزرق
ما الحيوان الذي لسانه أطول من جسمه؟|الحرباء|حرباية/الحرباية/حرباء|الضفدع،الزرافة,البقرة
ما الحيوان الذي يضحك صوته ويعيش في أفريقيا بقطعان تقودها الإناث؟|الضبع|ضبع/الضبع المرقط|الأسد،القرد،الذئب
في أي بلد اختُرع الآيس كريم حسب أشهر الروايات القديمة؟|الصين|صين|إيطاليا،أمريكا،تركيا
ماذا كان الرومان يستعملون لتبييض الأسنان؟|البول|بول|الليمون،الرماد،الحليب
كم حرفاً في أقصر آية عادة يسأل عنها الناس... ما أطول سورة في القرآن؟|البقرة|سورة البقرة|آل عمران،النساء،الأعراف
ما الطائر الذي بيضته أكبر بيضة في العالم؟|النعامة|نعامة|النسر،البطريق،الإيمو
ما الحيوان الذي يعيش بقلب بحجم سيارة صغيرة تقريباً؟|الحوت الأزرق|الحوت/حوت|الفيل،القرش,الزرافة
`.trim().split("\n").filter(l => !/ألماً|لصدأ|كم قميصاً|كم حرفاً|ليس له ملعب|بخصوص السباحة/.test(l)).map(l => { const [q, a, alt, f] = l.split("|"); return [q, a, alt.split("/"), f.split(/[،,]/)]; });
const Mod = (() => {
  const send = (t, v) => { if (isHost) return Mod.get(gid).act(myId, t, v, G.round); if (!(conn && conn.open)) return msg("لم يعد الاتصال بعد، جرّب بعد قليل"); conn.send({t: "bm", k: t, v, r: S.round}); };
  const clock = s => { fastNx = Date.now() + (s.nx || 0); };
  const ppl = s => solo ? "" : `<div class="card" id="list">${s.players.slice().sort((a, b) => b.score - a.score).map(p => `<div class="row"><b>${esc(p.name)}${Voice.has(p.id) ? " 🎙️" : ""}${Kick.btn(p.id)}</b><span>${!p.on ? "غادر" : s.wt ? s.wt.includes(p.id) ? "✓" : "..." : p.score}</span></div>`).join("")}</div>`;
  const shell = (s, k, h) => { V.innerHTML = `<div class="card center md">${h}</div>${ppl(s)}<p class="links"><a href="./">خروج</a></p>`; const p1 = s.phase + k + (s.phase === "show" ? "" : s.round); if (p1 !== shell.p) { shell.p = p1; scrollTo(0, 0); } title(k); msg(""); document.body.classList.remove("fst", "tnb", "kb", "kb2"); };
  return {send, clock, ppl, shell, get: k => k === "bomb" ? Bomb : k === "ten" ? Ten : k === "phone" ? Phone : k === "lie" ? Lie : k === "mafia" ? Mafia : k === "ludo" ? Ludo : k === "last" ? Last : k === "code" ? Code : k === "letter" ? Letter : k === "mind" ? Mind : null};
})();
// رسم خطوط محفوظة على لوحة
const INK2 = ["#17302f", "#e4572e", "#f2b705", "#2b9348", "#1f6fd1", "#7a4fc4", "#8a5a34", "#ff8fb8"];
function sketch(cv, L) { const x = cv.getContext("2d"), k = cv.width / 400; x.fillStyle = "#fff"; x.fillRect(0, 0, cv.width, cv.height); x.lineCap = x.lineJoin = "round"; L.forEach(s => { x.strokeStyle = s[0] < 0 ? "#fff" : INK2[s[0]] || INK2[0]; x.lineWidth = s[1] * k; x.beginPath(); x.moveTo(s[2] * k, s[3] * k); if (s.length < 6) x.lineTo(s[2] * k + .1, s[3] * k); for (let i = 4; i < s.length; i += 2) x.lineTo(s[i] * k, s[i + 1] * k); x.stroke(); }); }
const cleanArt = v => { if (!Array.isArray(v)) return []; let n = 0; const o = []; for (const s of v.slice(0, 600)) { if (!Array.isArray(s) || s.length < 4 || s.length > 800) continue; n += s.length; if (n > 9000) break; const q = s.map(z => Math.round(Number(z))); if (q.every(Number.isFinite)) o.push(q); } return o; };
const Phone = (() => {
  let key = "", art = [], pen = 0, wide = 5, sentArt = false, got = {};
  const kind = s => s % 2 ? "d" : "w", on = id => players.some(p => p.id === id && p.on);
  function begin() { players.forEach(p => { p.a = null; p.pts = 0; }); const o = mix(players.map(p => p.id)); G.steps = Math.min(o.length, 7); if (G.steps % 2 === 0) G.steps = Math.max(3, G.steps - 1); G.total = G.steps; R = {ids: players.map(p => p.id), order: o, books: o.map(id => ({o: id, p: []})), step: -1, id: ""}; next(); }
  // الدفتر رقم b عند من في هذه الخطوة
  const holder = (b, s) => R.order[(b + s) % R.order.length], bookOf = (id, s) => { const i = R.order.indexOf(id); return i < 0 ? -1 : ((i - s) % R.order.length + R.order.length) % R.order.length; };
  function next() { R.step++; G.round = R.step + 1; if (R.step >= G.steps) return show(); R.got = new Set(); G.phase = "work"; G.nx = Date.now() + (kind(R.step) === "d" ? 80 : R.step ? 40 : 45) * 1000; push(); }
  function put(id, v) {
    const b = bookOf(id, R.step); if (b < 0 || R.got.has(id)) return; const k = kind(R.step); if (k === "w") { v = String(v == null ? "" : v).trim().slice(0, 70); if (!v) v = R.step ? "🤷 ما فهمت شي" : one(SEEDS); } else v = cleanArt(v);
    R.got.add(id); R.books[b].p[R.step] = {k, v, by: id, n: (players.find(p => p.id === id) || {name: "؟"}).name, l: []}; ready();
  }
  function ready() { if (G.phase !== "work") return; if (R.order.every(id => R.got.has(id) || !on(id))) { R.order.forEach(id => { if (!R.got.has(id)) put2(id); }); return next(); } push(); }
  function put2(id) { const b = bookOf(id, R.step), k = kind(R.step); R.got.add(id); R.books[b].p[R.step] = {k, v: k === "w" ? R.step ? "🤷 ما فهمت شي" : one(SEEDS) : [], by: id, n: (players.find(p => p.id === id) || {name: "؟"}).name, l: []}; }
  function show() { G.phase = "show"; R.bk = 0; R.pg = 0; R.wait = R.books.length * G.steps; hold(); push(); }
  const hold = () => { const p = R.books[R.bk].p[R.pg]; G.nx = Date.now() + (p.k === "d" ? 7000 : 4500) + (R.pg === G.steps - 1 ? 3000 : 0); };
  function flip() { if (++R.pg >= G.steps) { R.pg = 0; if (++R.bk >= R.books.length) { G.phase = "end"; G.nx = 0; players.forEach(p => { p.score = 0; }); R.books.forEach(b => b.p.forEach(x => { const p = players.find(p => p.id === x.by); if (p) p.score += x.l.length * 10; })); R = null; return push(); } } hold(); push(); }
  function act(id, t, v, r) { if (!R || !players.some(p => p.id === id)) return; if (t === "a" && G.phase === "work" && r === G.round) return put(id, v); if (t === "lk" && G.phase === "show") { const x = R.books[R.bk].p[R.pg]; if (x && x.by !== id && !x.l.includes(id)) { x.l.push(id); push(); } } if (t === "nx" && id === myId && G.phase === "show") flip(); }
  function tick() { if (!R || G.phase !== "work" && G.phase !== "show") return; if (players.filter(p => p.on).length < 2) { G.phase = "end"; R = null; push(); return msg("خرج بعض اللاعبين، فانتهت اللعبة"); } if (Date.now() < G.nx) { if (G.phase === "work") { const l = R.order.filter(id => !R.got.has(id)); if (l.length && !l.some(on)) ready(); } return; } if (G.phase === "work") { R.order.forEach(id => { if (!R.got.has(id)) put2(id); }); next(); } else flip(); }
  function view(s, id) {
    if (!R || G.phase === "lobby" || G.phase === "end") return; const c = s.ch = {steps: G.steps};
    if (G.phase === "work") { const b = bookOf(id, R.step); s.wt = [...R.got]; Object.assign(c, {k: kind(R.step), step: R.step, in: b >= 0, done: R.got.has(id)}); if (b >= 0 && R.step) { const p = R.books[b].p[R.step - 1]; c.prev = {k: p.k, v: p.v}; } }
    else { const p = R.books[R.bk].p[R.pg]; Object.assign(c, {bk: R.bk, bks: R.books.length, pg: R.pg, o: (R.books[R.bk].p[0] || {}).n, x: {k: p.k, v: p.v, n: p.n, l: p.l.length, by: p.by}}); }
  }
  function screen(s) {
    const c = s.ch, k = s.phase + s.round + (c.done ? 1 : 0) + "phone"; lastKey = ""; lastPh = k; Mod.clock(s);
    if (s.phase === "work") {
      if (k === key && $("list")) { $("list").outerHTML = Mod.ppl(s); return; } const nw = k !== key; key = k; got = {}; sentArt = !!c.done;
      const top = `<div class="top"><span>${c.step + 1} من ${c.steps}</span><span id="clock2"></span></div>`; let h = top;
      if (!c.in) h += `<p class="q">دخلت بنص اللعبة</p><p class="muted">بتتفرج عالنتيجة وبتلعب الجاي</p>`;
      else if (c.done) h += `<div class="big-ic">✅</div><p class="q">وصل!</p><p class="muted">ننتظر الباقين</p>`;
      else if (c.k === "w") h += (c.prev ? `<p class="q">شو هاد؟ اوصف الرسمة</p><canvas id="pv" class="art" width="600" height="600"></canvas>` : `<p class="q">اكتب جملة مضحكة، وغيرك رح يرسمها</p>`) + `<form id="pf"><input id="g" maxlength="70" autocomplete="off" aria-label="جوابك" placeholder="${c.prev ? "شو شايف؟" : "مثلاً: " + esc(one(SEEDS))}"><button>أرسل</button></form>${c.prev ? "" : `<button type="button" class="alt" id="rd">🎲 اقترح علي</button>`}`;
      else h += `<p class="muted" style="margin:0">ارسم:</p><p class="q" style="margin:2px 0 8px">${esc(c.prev.v)}</p><canvas id="dr" class="art" width="600" height="600"></canvas><div class="inks">${INK2.map((q, i) => `<button type="button" data-ink="${i}" style="background:${q}" aria-label="لون ${i + 1}" aria-pressed="${i === 0}"></button>`).join("")}</div><div class="tools"><button type="button" class="alt" id="t1">✏️ رفيع</button><button type="button" class="alt" id="t2">🖍️ عريض</button><button type="button" class="alt" id="t3">🧽 ممحاة</button><button type="button" class="alt" id="t4">↩️ تراجع</button></div><button id="dn">خلصت!</button><p class="muted">بدون كتابة حروف!</p>`;
      Mod.shell(s, "phone", h); if (nw) Snd.play("pop"); if ($("pv")) sketch($("pv"), c.prev.v);
      if ($("pf")) { $("pf").onsubmit = e => { e.preventDefault(); const v = $("g").value.trim(); if (v) Mod.send("a", v); }; if ($("rd")) $("rd").onclick = () => { $("g").value = one(SEEDS); }; }
      if ($("dr")) draw(s); return;
    }
    const x = c.x, pk = c.bk + "-" + c.pg; got[pk] = x; const k2 = "show" + pk; if (k2 === key && $("lk")) { $("lkn").textContent = x.l || ""; return; } key = k2;
    const pages = []; for (let i = 0; i <= c.pg; i++) if (got[c.bk + "-" + i]) pages.push(got[c.bk + "-" + i]);
    Mod.shell(s, "phone", `<div class="top"><span>دفتر ${esc(c.o)} (${c.bk + 1} من ${c.bks})</span><span id="clock2"></span></div><div id="alb">${pages.map((p, i) => `<div class="pgx${i === pages.length - 1 ? " new" : ""}"><small>${esc(p.n)} ${p.k === "d" ? "رسم" : i || c.pg && !got[c.bk + "-0"] ? "وصف" : "كتب"}</small>${p.k === "d" ? `<canvas class="art" data-i="${i}" width="480" height="480"></canvas>` : `<p>${esc(p.v)}</p>`}</div>`).join("")}</div><div class="tools two"><button type="button" id="lk"${x.by === myId ? " disabled" : ""}>😂 <span id="lkn">${x.l || ""}</span></button>${isHost ? `<button type="button" id="nx" class="alt">التالي</button>` : ""}</div>`);
    V.querySelectorAll("[data-i]").forEach(v => sketch(v, pages[+v.dataset.i].v)); Snd.play(c.pg === c.steps - 1 ? "claps" : "reveal", 0, 10); $("lk").onclick = () => { $("lk").disabled = true; Mod.send("lk"); }; if ($("nx")) $("nx").onclick = () => Mod.send("nx");
    const l = V.querySelector(".pgx.new"); if (l && c.pg) l.scrollIntoView({block: "center", behavior: "smooth"});
  }
  function draw() {
    const v = $("dr"); art = []; pen = 0; wide = 5; let cur = null, id = null; sketch(v, art); const at = e => { const b = v.getBoundingClientRect(); return [Math.round((e.clientX - b.left) / b.width * 400), Math.round((e.clientY - b.top) / b.height * 400)]; };
    v.onpointerdown = e => { if (id != null) return; e.preventDefault(); id = e.pointerId; try { v.setPointerCapture(id); } catch (x) {} cur = [pen, wide, ...at(e)]; art.push(cur); sketch(v, art); };
    v.onpointermove = e => { if (e.pointerId !== id || !cur) return; const p = at(e), n = cur.length; if (Math.abs(p[0] - cur[n - 2]) + Math.abs(p[1] - cur[n - 1]) < 3) return; cur.push(...p); if (cur.length > 700) { cur = [pen, wide, ...p]; art.push(cur); } sketch(v, art.slice(-1).length ? art : []); };
    v.onpointerup = v.onpointercancel = e => { if (e.pointerId === id) { id = null; cur = null; } };
    V.querySelectorAll("[data-ink]").forEach(b => b.onclick = () => { pen = +b.dataset.ink; if (wide > 20) wide = 5; V.querySelectorAll("[data-ink]").forEach(x => x.setAttribute("aria-pressed", x === b)); });
    $("t1").onclick = () => { wide = 5; if (pen < 0) pen = 0; }; $("t2").onclick = () => { wide = 16; if (pen < 0) pen = 0; }; $("t3").onclick = () => { pen = -1; wide = 28; }; $("t4").onclick = () => { art.pop(); sketch(v, art); }; $("dn").onclick = () => { if (!art.length) return msg("ارسم شي أولاً 😄"); done(); };
  }
  function done() { if (sentArt) return; sentArt = true; Mod.send("a", art); }
  // انتهى الوقت والرسمة غير مرسلة: نرسل ما رُسم
  setInterval(() => { if (typeof S === "undefined" || !S || S.game !== "phone" || S.phase !== "work" || !S.ch || S.ch.done || fastNx - Date.now() > 1500) return; if ($("dr")) done(); else if ($("pf") && $("g").value.trim() && !sentArt) { sentArt = true; Mod.send("a", $("g").value); } }, 300);
  return {begin, act, tick, view, screen};
})();
const Lie = (() => {
  const same = (a, b) => { const x = Fast.key(a), y = Fast.key(b); return x === y || x.length > 4 && y.length > 4 && Judge.near(x, y); }; let key = "";
  function begin() { players.forEach(p => { p.a = null; p.pts = 0; }); next(); }
  function next() { if (G.round >= G.total) { G.phase = "end"; R = null; return push(); } const x = pickNew("lie", LIES, y => y[0]); G.round++; R = {ids: players.map(p => p.id), id: "lie:" + x[0], x, f: new Map(), v: new Map()}; Seen.add(R.id); players.forEach(p => { p.pts = 0; }); if (solo) return choose(); G.phase = "write"; G.nx = Date.now() + 45000; push(); }
  function choose() {
    const l = [{t: R.x[1], by: []}]; R.f.forEach((v, id) => { const e = l.find(o => same(o.t, v)); if (e) e.by.push(id); else l.push({t: v, by: [id]}); }); for (const f of mix(R.x[3])) if (l.length < 4 && !l.some(o => same(o.t, f))) l.push({t: f.trim(), by: []});
    R.o = mix(l); R.c = R.o.indexOf(l[0]); G.phase = "choose"; G.nx = Date.now() + (18 + R.o.length) * 1000; push();
  }
  function reveal() { G.phase = "show"; G.nx = Date.now() + 9000 + R.o.length * 400; const by = id => players.find(p => p.id === id); R.v.forEach((i, id) => { const p = by(id); if (!p) return; if (i === R.c) p.pts += 100; else R.o[i].by.forEach(a => { const q = by(a); if (q) q.pts += 50; }); }); players.forEach(p => { p.score += p.pts; }); push(); }
  const all = m => players.filter(p => p.on && R.ids.includes(p.id)).every(p => m.has(p.id));
  function act(id, t, v, r) {
    const p = players.find(p => p.id === id); if (!p || !R || r !== G.round) return; if (!R.ids.includes(id)) R.ids.push(id);
    if (t === "a" && G.phase === "write" && !R.f.has(id)) { v = String(v).trim().slice(0, 40); if (!v) return; if ([R.x[1], ...R.x[2]].some(a => same(a, v))) return tellNo(id, 4); R.f.set(id, v); if (all(R.f)) return choose(); return push(); }
    if (t === "c" && G.phase === "choose" && !R.v.has(id)) { v = Number(v); if (!(v >= 0 && v < R.o.length)) return; if (v !== R.c && R.o[v].by.includes(id)) return; R.v.set(id, v); if (all(R.v)) return reveal(); return push(); }
    if (t === "nx" && id === myId && G.phase === "show") next();
  }
  function tick() { if (!R || G.phase === "lobby" || G.phase === "end") return; if (!solo && players.filter(p => p.on).length < 2) { G.phase = "end"; R = null; push(); return msg("خرج بعض اللاعبين، فانتهت اللعبة"); } const d = Date.now() >= G.nx; if (G.phase === "write" && (d || all(R.f))) choose(); else if (G.phase === "choose" && (d || all(R.v))) reveal(); else if (G.phase === "show" && d) next(); }
  function view(s, id) { if (!R || !["write", "choose", "show"].includes(G.phase)) return; const c = s.ch = {q: R.x[0]}; if (G.phase === "write") { s.wt = [...R.f.keys()]; c.me = R.f.get(id) || ""; } else { const sh = G.phase === "show"; if (!sh) s.wt = [...R.v.keys()]; c.mine = R.v.has(id) ? R.v.get(id) : -1; c.o = R.o.map(o => ({t: o.t, my: o.by.includes(id) && o !== R.o[R.c] ? 1 : 0, by: sh ? o.by.map(nm) : null, v: sh ? [...R.v].filter(e => R.o[e[1]] === o).map(e => nm(e[0])) : null})); if (sh) { c.c = R.c; s.players.forEach(p => { const q = players.find(q => q.id === p.id); p.pts = q ? q.pts : 0; }); } } }
  const nm = id => (players.find(p => p.id === id) || {name: "؟"}).name;
  function no() { const f = $("lf"); if (f) { f.className = "bad"; $("lw").textContent = "هاد الجواب الصح! 😳 اكتب كذبة ثانية"; $("g").select(); buzz(40); } }
  function screen(s) {
    const c = s.ch, k = s.phase + s.round + (c.me ? 1 : 0) + c.mine + "lie", nw = !key.startsWith(s.phase + s.round); lastKey = ""; lastPh = k; Mod.clock(s); if (k === key && $(solo ? "lq" : "list")) { if (!solo) $("list").outerHTML = Mod.ppl(s); return; } key = k;
    let h = `<div class="top"><span>سؤال ${s.round} من ${s.total}</span><span id="clock2"></span></div><p class="q" id="lq">${esc(c.q)}</p>`;
    if (s.phase === "write") h += c.me ? `<div class="big-ic">🤥</div><p class="q">«${esc(c.me)}»</p><p class="muted">ننتظر كذبات الباقين</p>` : `<p class="muted">اكتب جواباً كذب بس مقنع، عشان يصدقوك</p><form id="lf"><input id="g" maxlength="40" autocomplete="off" aria-label="جوابك" placeholder="كذبتك"><button>أرسل</button></form><div id="lw" role="status"></div>`;
    else h += `<p class="muted">${s.phase === "show" ? "" : c.mine >= 0 ? "وصل اختيارك، ننتظر الباقين" : "وين الجواب الصح؟"}</p><div class="opts">${c.o.map((o, i) => `<button type="button" data-c="${i}" class="${s.phase === "show" && i === c.c ? "ok" : i === c.mine ? s.phase === "show" ? "no me" : "me" : ""}"${s.phase === "show" || c.mine >= 0 || o.my ? " disabled" : ""}>${esc(o.t)}${o.my && s.phase !== "show" ? "<small>كذبتك</small>" : ""}${s.phase === "show" ? `<small>${i === c.c ? "✅ الحقيقة" : o.by.length ? "🤥 " + o.by.map(esc).join("، ") : ""}${o.v.length && !solo ? ` 👈 ${o.v.map(esc).join("، ")}` : ""}</small>` : ""}</button>`).join("")}</div>`;
    if (s.phase === "show") { const me = s.players.find(p => p.id === myId) || {}; h += `<p class="say">${c.mine === c.c ? "ما انضحك عليك! 👏" : c.mine < 0 ? "انتهى الوقت ⏰" : "صدّقت الكذبة 😂"}${me.pts ? " +" + me.pts : ""}</p>${isHost ? `<button type="button" id="nx">التالي</button>` : ""}`; }
    Mod.shell(s, "lie", h); if (nw && s.phase === "show") { const me = s.players.find(p => p.id === myId) || {}; Snd.play(me.pts > 0 ? "claps" : "lose", 0, 14); buzz(me.pts > 0 ? [30, 40, 60] : 100); } else if (nw) Snd.play("pop");
    if ($("lf")) $("lf").onsubmit = e => { e.preventDefault(); const v = $("g").value.trim(); if (v) Mod.send("a", v); }; V.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { V.querySelectorAll("[data-c]").forEach(x => { x.disabled = true; }); Mod.send("c", +b.dataset.c); }); if ($("nx")) $("nx").onclick = () => Mod.send("nx");
  }
  return {begin, act, tick, view, screen, no};
})();
// ====== ردود فعل سريعة أثناء اللعب، يراها كل من في الغرفة ======
const Rx = (() => {
  const E = ["😂", "🔥", "👏", "😱", "💀", "❤️"], b = document.createElement("div"); b.id = "rx"; b.hidden = true; b.innerHTML = E.map((e, i) => `<button type="button" data-rx="${i}" aria-label="${e}">${e}</button>`).join(""); document.getElementById("app").append(b); let at = 0; const lim = new Map();
  b.onclick = e => { const x = e.target.closest("[data-rx]"); if (!x || Date.now() - at < 500) return; at = Date.now(); const i = +x.dataset.rx; if (isHost) hit(myId, i); else if (conn && conn.open) conn.send({t: "rx", v: i}); };
  function hit(id, i) { if (!(i >= 0 && i < E.length)) return; const n = Date.now(); if (n - (lim.get(id) || 0) < 400) return; lim.set(id, n); const p = players.find(p => p.id === id); if (!p) return; conns.forEach((_, c) => { if (c.open) c.send({rx: [p.name, i]}); }); pop(p.name, i); }
  function pop(n, i) { if (!E[i] || document.querySelectorAll(".rxp").length > 14) return; const d = document.createElement("div"); d.className = "rxp"; d.style.left = 12 + Math.random() * 70 + "%"; d.innerHTML = `${E[i]}<small>${esc(n)}</small>`; document.body.append(d); setTimeout(() => d.remove(), 2300); Snd.play("key"); }
  setInterval(() => { b.hidden = typeof S === "undefined" || !S || solo || S.pub || S.phase === "lobby"; }, 300);
  return {hit, pop};
})();
// ====== نجوم السهرة: تتجمع مع كل لعبة في نفس الغرفة ======
const Night = (() => {
  const m = new Map(); function add() { if (solo || pub || G.nt || G.phase !== "end") return; G.nt = 1; const give = (id, n) => m.set(id, (m.get(id) || 0) + n); if (TM(gid) && G.sc) { const [a, b] = G.sc; if (a !== b) players.forEach(p => { if (p.on && p.tm === (a > b ? 0 : 1)) give(p.id, 2); }); return; } const v = [...new Set(players.filter(p => p.score > 0).map(p => p.score))].sort((a, b) => b - a).slice(0, 3); players.forEach(p => { const i = v.indexOf(p.score); if (i >= 0) give(p.id, 3 - i); }); }
  return {add, of: id => m.get(id) || 0, html: s => { const l = s.players.filter(p => p.nt).sort((a, b) => b.nt - a.nt).slice(0, 5); return l.length ? `<div class="ngt"><b>⭐ نجوم السهرة</b>${l.map(p => `<span>${["🥇", "🥈", "🥉"][l.findIndex(q => q.nt === p.nt)] || ""} ${esc(p.name)} <em>${p.nt}</em></span>`).join("")}</div>` : ""; }};
})();
