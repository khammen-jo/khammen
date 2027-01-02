/* توافق مع الهواتف القديمة. مكتوب بأبسط لغة حتى يفهمه أي متصفح، ولا يغيّر شيئاً على الهواتف الحديثة */
(function () {
  var w = window, d = document, h = d.documentElement, ua = navigator.userAgent, modern = false, basic = false;
  try { new Function("async () => { const {a, ...b} = {a: 1}; return `${a}`; }; /\\p{L}/u"); basic = !!(w.Promise && w.fetch && w.Map && w.CSS && CSS.supports && CSS.supports("display", "grid")); } catch (e) {}
  try { new Function("class A { static #b() {} static c() { A.#b(); } } return a?.b ?? 1"); modern = true; } catch (e) {}
  if (!basic) {   // متصفح أقدم من أن يشغّل اللعبة: رسالة واضحة بدل صفحة فارغة
    var show = function () { d.body.innerHTML = '<div dir="rtl" style="max-width:420px;margin:40px auto;padding:22px;background:#fff8e8;color:#17302f;border-radius:18px;font:18px/1.7 sans-serif;text-align:center"><h1 style="font-size:26px;margin:0 0 8px">متصفحك قديم</h1><p>حدّث كروم من متجر Play، أو نزّل فايرفوكس، ثم افتح الرابط من جديد.</p><p dir="ltr" style="font-size:15px">Your browser is too old. Update Chrome or install Firefox, then open this link again.</p></div>'; };
    if (d.addEventListener) d.addEventListener("DOMContentLoaded", show); w.onerror = function () { return true; }; w.TOO_OLD = 1; return;
  }
  var def = function (o, k, f) { if (!o[k]) Object.defineProperty(o, k, {value: f, writable: true, configurable: true}); };
  def(Array.prototype, "flat", function (n) { n = n === undefined ? 1 : n; return this.reduce(function (a, x) { return a.concat(Array.isArray(x) && n > 0 ? (n > 1 ? x.flat(n - 1) : x) : [x]); }, []); });
  def(Array.prototype, "flatMap", function (f, t) { return this.map(f, t).flat(); });
  def(Object, "fromEntries", function (e) { var o = {}; Array.from(e).forEach(function (x) { o[x[0]] = x[1]; }); return o; });
  if (!w.globalThis) w.globalThis = w;
  // مكتبة الغرف بنسخة تفهمها المتصفحات القديمة
  if (!modern && /(play|price|party|laser|hide|camo|team|cara|mb|pr|race|ball|flip|crowd|climb)\.html/.test(location.pathname)) d.write('<script defer src="peer-old.js?v=18"><\/script>');
  // جهاز ضعيف: نوقف الزينة المتحركة. لا يشمل الهواتف العادية
  w.LO = (navigator.deviceMemory || 8) <= 1 || /Android [1-6]\./.test(ua) || !modern; if (w.LO) h.className += " lo";
  d.addEventListener("DOMContentLoaded", function () { var x = d.createElement("div"); x.style.cssText = "display:flex;flex-direction:column;row-gap:1px;position:absolute;visibility:hidden"; x.innerHTML = "<i></i><i></i>"; d.body.appendChild(x); if (x.scrollHeight !== 1) h.className += " ng"; d.body.removeChild(x); });
})();
