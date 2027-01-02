// ====== أسئلة لا تتكرر ======
// ذاكرة اللاعب: بصمة قصيرة لكل سؤال شاهده على هذا الهاتف
const Seen = (() => {
  let a = []; try { a = JSON.parse(localStorage.getItem("kh-seen")) || []; } catch (e) {} let set = new Set(a), dirty = 0; const room = new Set();
  const h = s => { let x = 2166136261, y = 5381; for (const c of s) { const n = c.charCodeAt(0); x = Math.imul(x ^ n, 16777619); y = Math.imul(y, 33) ^ n; } return (x >>> 0).toString(36) + (y >>> 0 & 1023).toString(36); };
  const save = () => { clearTimeout(dirty); dirty = setTimeout(() => { if (a.length > 14000) a = a.slice(-10000); set = new Set(a); try { localStorage.setItem("kh-seen", JSON.stringify(a)); } catch (e) {} }, 400); };
  return {
    has: id => { const k = h(id); return set.has(k) || room.has(k); },
    add: id => { const k = h(id); if (!set.has(k)) { set.add(k); a.push(k); save(); } },
    forget: ids => { const k = new Set(ids.map(h)); a = a.filter(x => !k.has(x)); set = new Set(a); k.forEach(x => room.delete(x)); save(); },
    recent: () => a.slice(-700), join: l => { if (Array.isArray(l)) l.slice(0, 700).forEach(x => room.size < 9000 && typeof x === "string" && x.length < 12 && room.add(x)); }
  };
})();
// اختيار من قائمة: ما لم يُشاهد أولاً، وعندما تنتهي القائمة تبدأ من جديد
function pickNew(kind, list, text) {
  const id = x => kind + ":" + text(x), left = list.filter(x => !Seen.has(id(x)) && !Seen.has("q:" + text(x))); if (!left.length) { Seen.forget(list.flatMap(x => [id(x), "q:" + text(x)])); return list[Math.floor(Math.random() * list.length)]; }
  return left[Math.floor(Math.random() * left.length)];
}
// أندرويد 4 لا يرسم الأعلام، فنتجاوز أسئلتها
const NOFLAG = /Android 4\./.test(navigator.userAgent);
// ====== بنك المعلومات: من ويكي بيانات (CC0) ======
const Bank = (() => {
  let d = null, w = null, p = null; const r = n => Math.floor(Math.random() * n), sh = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = r(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const load = () => p || (p = Promise.all([fetch("bank.json?v=10").then(x => x.json()), fetch("world.json?v=8").then(x => x.json()).catch(() => null)]).then(async ([b, wl]) => { await Dict.load(); d = b; w = wl; d.cn = {}; d.c.forEach(c => { d.cn[c[0]] = c; }); }).catch(() => { p = null; }));
  const flag = i => String.fromCodePoint(...[...i].map(c => 127397 + c.charCodeAt(0))), cn = i => d.cn[i] ? d.cn[i][1] : "";
  // المشهور أكثر من النادر
  const at = l => { const t = Math.random(), n = l.length; return r(Math.max(1, Math.min(n, Math.ceil(n * (t < .5 ? .18 : t < .85 ? .5 : 1))))); };
  // ثلاثة أجوبة خاطئة قريبة من الصحيح
  function wrong(good, vals, i) { const o = new Set(), n = vals.length; for (let t = 0; t < 400 && o.size < 3; t++) { const v = vals[t < 200 && i != null ? Math.max(0, Math.min(n - 1, i + r(161) - 80)) : r(n)]; if (v && v !== good && !(good.length > 3 && v.length > 3 && (v.includes(good) || good.includes(v)))) o.add(v); } return [...o]; }
  const years = y => { const top = new Date().getFullYear(), g = y > 1950 ? 4 : y > 1700 ? 25 : 90, o = new Set(); while (o.size < 3) { const v = y + (1 + r(3)) * (g + r(3)) * (r(2) ? 1 : -1); if (v !== y && v <= top && v > 0) o.add(String(v)); } return [...o]; };
  const attr = (key, q, f = 1, get = x => x[f]) => () => { const l = d[key], i = at(l), x = l[i], a = get(x); return a && [x[0], q(x), a, wrong(a, l.map(get), i)]; };
  const back = (key, q, get = x => x[1]) => () => { const l = d[key], i = at(l), x = l[i], a = get(x), o = l.filter(y => get(y) !== a).map(y => y[0]); return a && !q(a).includes(x[0]) && [a + ">" + x[0], q(a), x[0], wrong(x[0], o, Math.min(i, o.length - 1))]; };
  const near = c => d.c.filter(y => y !== c && (!c[4] || y[4] === c[4]));
  // المهنة في ويكي بيانات ليست دائماً سبب الشهرة (داروين «فيلسوف» وهوديني «فيلسوف»)، فنسأل عن هؤلاء فقط
  const FAMED = new Set("كارل ماركس|لودفيج فان بيتهوفن|فولفغانغ أماديوس موزارت|فنسنت فان خوخ|بابلـو بيكـاسو|يوهان سباستيان باخ|فولتير|سلفادور دالي|نيكولو مكيافيلي|نيل آرمسترونغ|جون لوك|توما الأكويني|رامبرانت|ريخارد فاغنر|يوري جاجارين|جان بول سارتر|فريدا كاهلو|فريدريك شوبان|رفائيل|جورج فيلهلم فريدريش هيغل|بيتر إليتش تشايكوفسكي|فرانثيسكو غويا|يوهان غوتنبرغ|هنري ماتيس|آندي وارهول|جوزيبي فيردي|باروخ سبينوزا|هوكوساي|أرتور شوبنهاور|بيتر بول روبنس|فرانز شوبرت|سورين كيركغور|دييغو بيلاثكيث|إيغور سترافينسكي|أنطونيو فيفالدي|جورج فريدريك هاندل|مونتسكيو|يوهانس برامس|جوزيف هايدن|كلود مونيه|ديفيد هيوم|فيلهلم كونراد رونتغن|غوستاف مالر|أنتونين دفورجاك|جون ستيوارت مل|دنيس ديدرو|مارتن هايدغر|جاكومو بوتشيني|كارل ساغان|بول سيزان|هنري برجسون|بول غوغان|جيمس بريسكوت جول|جان أوغست دومينيك آنغر|هكتور بيرليوز|جوزيف فورييه|كلود ديبوسي|روبرت شومان|ج. روبرت أوبنهايمر|ميشال فوكو|فرانز ليست|ليوناردو فيبوناتشي|ديلاكروا|تيخو براهي|إدفارت مونك|إدغار ديغا|جاكسون بولوك|إدوارد مانيه|إبكتيتوس|إل غريكو|تشاندراشيكارا رامان|يوهانس فيرمير|كارافاجيو|أوغوست رينوار|ساندرو بوتيتشيلي|جورج كانتور|أندريه ساخاروف|بيير دي فيرما|جورج بيركلي|كارل بنز|إيدفارد جريج|سرينفاسا أينجار رامانجن|تيتيان|غوستاف كليمت|جيرمي بنثام|جواكينو روسيني|موريس رافيل|إدوين هابل|ألبرت ميكلسون|روبرت ميليكان|جون فوربس ناش|دميتري شوستاكوفيتش|خوان ميرو|جورج بيزيه|جاك أوفنباخ|بيلا بارتوك|جان سيبيليوس|فاسيلي كاندينسكي|مارك شاغال|يورغن هابرماس|أفلوطين|بيتر زيمن|جاك دريدا|شارل أوغستان دي كولوم|لويس دي بروي|نيكولاي لوباتشيفسكي|جوتو دي بوندوني|جيمس تشادويك|إيفاريست غالوا|بول كلي|نيلز هنريك أبيل|أنري تولوز لوترك|رينيه ماغريت|جورجيا أوكيف|فلهلم فيين|ستيفن واينبرج|بيتر هيغز|جاك لوي دافيد".split("|"));
  const JOBS = ["فيزيائي", "كيميائي", "عالم رياضيات", "مخترع", "عالم فلك", "رائد فضاء", "رسام", "مؤلف موسيقي", "فيلسوف"], land = l => x => cn(x[l]);
  const T = {
    cap: [5, () => { const i = at(d.c), c = d.c[i]; return c[2] && c[2] !== c[1] && [c[1], `ما عاصمة ${c[1]}؟`, c[2], wrong(c[2], near(c).map(y => y[2]))]; }],
    capr: [4, () => { const i = at(d.c), c = d.c[i]; return c[2] && c[2] !== c[1] && !c[2].includes(c[1]) && [c[1], `«${c[2]}» عاصمة أي بلد؟`, c[1], wrong(c[1], near(c).map(y => y[1]))]; }],
    flag: [6, () => { const i = at(d.c), c = d.c[i]; return [c[1], "علم أي بلد هذا؟", c[1], wrong(c[1], d.c.map(y => y[1]), i), flag(c[0])]; }],
    flagr: [4, () => { const i = at(d.c), c = d.c[i]; return [c[1], `أي علم هو علم ${c[1]}؟`, flag(c[0]), wrong(flag(c[0]), d.c.map(y => flag(y[0])), i)]; }],
    cont: [2, () => { const c = d.c[r(d.c.length)]; return ["آسيا", "أفريقيا", "أوروبا", "أمريكا الشمالية", "أمريكا الجنوبية"].includes(c[4]) && [c[1], `في أي قارة تقع ${c[1]}؟`, c[4], sh(["آسيا", "أفريقيا", "أوروبا", "أمريكا الشمالية", "أمريكا الجنوبية"].filter(x => x !== c[4])).slice(0, 3)]; }],
    city: [7, attr("city", x => `في أي بلد تقع مدينة ${x[0]}؟`, 1, land(1))], cityr: [4, back("city", a => `أي مدينة من هذه تقع في ${a}؟`, land(1))],
    film: [4, attr("film", x => `من أخرج فيلم «${x[0]}»؟`)], filmr: [4, back("film", a => `أي فيلم من إخراج ${a}؟`)], filmy: [5, () => { const x = d.film[at(d.film)]; return [x[0], `في أي سنة صدر فيلم «${x[0]}»؟`, String(x[2]), years(x[2])]; }],
    book: [4, attr("book", x => `من مؤلف «${x[0]}»؟`)], bookr: [3, back("book", a => `أي عمل كتبه ${a}؟`)], paint: [2, attr("paint", x => `من رسم لوحة «${x[0]}»؟`)], paintr: [2, back("paint", a => `أي لوحة رسمها ${a}؟`)],
    pl: [7, attr("pl", x => `لأي منتخب لعب ${x[0]}؟`)], plr: [4, back("pl", a => `أي لاعب مثّل منتخب ${a}؟`)], club: [6, attr("club", x => `في أي بلد يلعب ${/^نادي/.test(x[0]) ? "" : "نادي "}${x[0]}؟`, 1, land(1))], clubr: [3, back("club", a => `أي نادٍ من هذه من ${a}؟`, land(1))],
    co: [5, attr("company", x => `من أي بلد شركة ${x[0]}؟`, 1, land(1))], coy: [2, () => { const x = d.company[at(d.company)]; return x[2] > 1700 && [x[0], `في أي سنة تأسست ${x[0]}؟`, String(x[2]), years(x[2])]; }],
    inst: [5, attr("inst", x => `من يُنسب إليه اكتشاف أو اختراع «${x[0]}»؟`)], instr: [3, back("inst", a => `أي من هذه يُنسب اكتشافه أو اختراعه إلى ${a}؟`)],
    game: [4, attr("game", x => `أي شركة طوّرت لعبة «${x[0]}»؟`)], gamey: [3, () => { const x = d.game[at(d.game)]; return x[2] < new Date().getFullYear() && [x[0], `في أي سنة صدرت لعبة «${x[0]}»؟`, String(x[2]), years(x[2])]; }],
    ser: [2, () => { const x = d.series[at(d.series)]; return x[2] && [x[0], `في أي سنة بدأ مسلسل «${x[0]}»؟`, String(x[2]), years(x[2])]; }],
    sym: [2, attr("elem", x => `ما الرمز الكيميائي لعنصر ${x[0]}؟`)], symr: [2, () => { const i = at(d.elem), x = d.elem[i]; return [x[0], `أي عنصر رمزه ${x[1]}؟`, x[0], wrong(x[0], d.elem.map(y => y[0]), i)]; }], num: [1, () => { const x = d.elem[at(d.elem)]; return [x[0], `ما العدد الذري لعنصر ${x[0]}؟`, String(x[2]), wrong(String(x[2]), d.elem.slice(Math.max(0, x[2] - 8), x[2] + 8).map(y => String(y[2])))]; }],
    job: [3, () => { const x = d.per[at(d.per)]; return FAMED.has(x[0]) && x[1].length === 1 && x[2] < 1940 && [x[0], `بماذا اشتهر ${x[0]}؟`, x[1][0], sh(JOBS.filter(j => j !== x[1][0])).slice(0, 3)]; }],
    nob: [2, () => { const x = d.nobel[at(d.nobel)]; return [x[0], `في أي مجال فاز ${x[0]} بجائزة نوبل؟`, x[1], sh(["الفيزياء", "الكيمياء", "الطب", "الأدب", "السلام"].filter(j => j !== x[1])).slice(0, 3)]; }],
    vol: [1, attr("volcano", x => `في أي بلد يقع بركان ${x[0].replace(/^بركان /, "")}؟`, 1, land(1))], war: [2, () => { const x = d.war[at(d.war)]; return [x[0], `في أي سنة كانت ${x[0]}؟`, String(x[1]), years(x[1])]; }]
  };
  const bag = Object.entries(T).flatMap(([k, t]) => Array(t[0]).fill(k)); let lastK = "";
  // الجواب مكتوب في السؤال نفسه: «أي عمل كتبه أبقراط؟» قسم أبقراط
  const given = (q, a) => { const t = flat(q); return flat(a).split(" ").map(w => w.replace(/^(ال|لل)/, "")).some(w => w.length > 3 && !/^(نادي|مدينه|جمهوريه|فيلم|لوحه|شركه|الولايات|جنوب|شمال)$/.test(w) && t.includes(w)); };
  function trivia() {
    for (let t = 0; t < 300; t++) { const k = bag[r(bag.length)]; if (k === lastK && t < 60) continue; if (NOFLAG && k.startsWith("flag")) continue; const x = T[k][1](); if (!x || !x[2] || x[3].length < 3 || !x[4] && given(x[1], x[2])) continue; const id = k + ":" + x[0]; if (Seen.has(id) || !x[4] && !String(x[0]).includes(">") && Seen.has("q:" + x[1])) continue; lastK = k; const o = sh([x[2], ...x[3].slice(0, 3)]); return {id, q: x[1], o, c: o.indexOf(x[2]), e: x[4]}; }
    return null;
  }
  // أعلى ولا أقل: كل زوجين سؤال جديد، والمجموع بالملايين
  const n = v => v.toLocaleString("en"), H = {
    pop: ["أيهما أكثر سكاناً؟", () => d.c.filter(x => x[5]).slice(0, 150).map(x => [x[1], x[5]]), 1.35, v => "حوالي " + n(+v.toPrecision(3))], city: ["أي مدينة أكثر سكاناً؟", () => d.city.filter(x => x[2] > 1e5).slice(0, 420).map(x => [x[0], x[2]]), 1.8, v => "حوالي " + n(+v.toPrecision(2))],
    film: ["أي فيلم أحدث؟", () => d.film.slice(0, 700).map(x => [x[0], x[2]]), 3, String, 1], game: ["أي لعبة أحدث؟", () => d.game.filter(x => x[2] < new Date().getFullYear()).map(x => [x[0], x[2]]), 3, String, 1], co: ["أي شركة أحدث تأسيساً؟", () => d.company.filter(x => x[2] > 1500).map(x => [x[0], x[2]]), 8, String, 1],
    per: ["من وُلد بعد الآخر؟", () => d.per.slice(0, 380).map(x => [x[0], x[2]]), 12, v => "سنة " + v, 1], mount: ["أيهما أعلى؟", () => d.mount.map(x => [x[0], x[1]]), 1.12, v => n(v) + " متر"], river: ["أي نهر أطول؟", () => d.river.map(x => [x[0], x[1]]), 1.3, v => "حوالي " + n(v) + " كم"],
    tower: ["أيهما أطول ارتفاعاً؟", () => d.tower.map(x => [x[0], x[1]]), 1.25, v => n(v) + " متر"], war: ["أيهما حدث لاحقاً؟", () => d.war.map(x => [x[0], x[1]]), 6, v => "سنة " + v, 1]
  }, hk = Object.keys(H);
  function hilo() { for (let t = 0; t < 300; t++) { const k = hk[r(hk.length)], [q, get, gap, f, add] = H[k], l = get(), a = l[at(l)], b = l[at(l)]; if (a[0] === b[0]) continue; const M = Math.max(a[1], b[1]), m = Math.min(a[1], b[1]); if (add ? M - m < gap : M / m < gap) continue; const id = "h" + k + ":" + [a[0], b[0]].sort().join("/"); if (Seen.has(id)) continue; return {id, q, o: [a[0], b[0]], c: a[1] > b[1] ? 0 : 1, x: [f(a[1]), f(b[1])]}; } return null; }
  function where() {
    if (!w) return null; const f = w.filter(x => !Seen.has("w:" + x[0])); if (!f.length) return null; const x = f[r(f.length)], c = d.cn[x[1]], nm = y => y[0] + "، " + cn(y[1]), o = sh([nm(x), ...sh(w.filter(y => y[1] !== x[1] && d.cn[y[1]] && (!c || d.cn[y[1]][4] === c[4] || Math.random() < .25))).slice(0, 3).map(nm)]);
    return {id: "w:" + x[0], q: "أين هذا المكان؟", img: "img/w/" + x[2] + ".webp", o, c: o.indexOf(nm(x)), by: x[3] + "، " + x[4]};
  }
  const plain = s => s.replace(/[\u064B-\u0652]/g, ""), fit = s => /^[\u0621-\u064A]{3,9}$/.test(s);
  let words = null;
  function word() {
    if (!words) words = [...d.c.map(c => [`عاصمة ${c[1]}`, c[2]]), ...d.c.filter(c => c[2]).map(c => [`بلد عاصمته ${c[2]}`, c[1]]), ...d.city.slice(0, 700).map(x => [`مدينة في ${cn(x[1])}`, x[0]]), ...d.elem.slice(0, 60).map(x => [`عنصر كيميائي رمزه ${x[1]}`, x[0]]), ...d.pl.slice(0, 500).map(x => [`لاعب كرة قدم من ${x[1]}`, x[0].split(" ").length === 1 ? x[0] : ""]), ...d.company.slice(0, 250).map(x => [`شركة من ${cn(x[1])}`, x[0]])].map(x => [x[0], plain(x[1] || "")]).filter(x => fit(x[1]) && !x[0].includes(x[1]) && (LN < 0 || /^[\p{L} ]{3,11}$/u.test(Dict.word({q: x[0], w: x[1]})) && !C(x[0]).toUpperCase().includes(Dict.word({q: x[0], w: x[1]})) && !/[\u0621-\u064a]/.test(Dict.word({q: x[0], w: x[1]}))));
    const f = words.filter(x => !Seen.has("word:" + x[1])); return f.length ? f[r(f.length)] : null;
  }
  const packs = () => ({"مدن العالم": d.city.slice(0, 90).map(x => x[0]), "نجوم كرة القدم": d.pl.slice(0, 60).map(x => x[0]), "أفلام مشهورة": d.film.slice(0, 70).map(x => x[0]), "شركات وماركات": d.company.slice(0, 60).map(x => x[0]), "عواصم": d.c.slice(0, 80).map(x => x[2]).filter(Boolean)});
  return {load, trivia, hilo, where, word, packs, ready: () => !!d, get d() { return d; }, T, H};
})();
