// ====== خروج بسؤال، واهتزاز، وحركة مجسمة ======
const Exit = (() => {
  let active = () => false, note = () => "", armed = false, box = null;
  const T = t => typeof tr === "function" ? tr(t) : t;
  function ask(go) {
    if (box) return; box = document.createElement("div"); box.className = "ask";
    box.innerHTML = `<div class="card center" role="dialog" aria-modal="true" aria-labelledby="askt"><p class="big-ic">🚪</p><h2 id="askt">${T("هل تريد الخروج من اللعبة؟")}</h2><p class="muted">${T(note() || "ستخسر تقدمك في هذه اللعبة")}</p><button id="stay">${T("لا، أكمل اللعب")}</button><button id="leave" class="alt">${T("نعم، اخرج")}</button></div>`;
    document.body.append(box);
    const close = () => { box.remove(); box = null; };
    document.getElementById("stay").onclick = close; document.getElementById("leave").onclick = () => { active = () => false; close(); go(); };
    box.onclick = e => { if (e.target === box) close(); }; document.getElementById("stay").focus();
  }
  // زر الرجوع في الهاتف: نضع خطوة وهمية حتى يعود إلينا أولاً
  setInterval(() => { if (!armed && !box && active()) { history.pushState({k: 1}, ""); armed = true; } }, 400);
  addEventListener("popstate", () => { if (!armed) return; armed = false; if (active()) ask(() => location.replace("./")); else history.back(); });
  document.addEventListener("click", e => { const a = e.target.closest("a[href]"); if (a && !a.target && active()) { e.preventDefault(); ask(() => location.replace(a.href)); } });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && box) document.getElementById("stay").click(); });
  addEventListener("beforeunload", e => { if (active()) { e.preventDefault(); e.returnValue = ""; } });
  return {set: (a, n) => { active = a; note = n || note; }, ask};
})();
const buzz = p => { try { navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive && navigator.vibrate(p); } catch (e) {} };
document.addEventListener("pointerdown", e => { if (e.target.closest("button,.games a")) buzz(12); }, {passive: true});
(() => {
  const bg = document.createElement("div"); bg.id = "bg"; bg.setAttribute("aria-hidden", "true"); bg.innerHTML = "<i></i><i></i><i></i><i></i>"; document.body.prepend(bg);
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  // المشهد يميل مع إصبعك أو مع ميلان الهاتف
  let x = 0, y = 0, q = 0; const R = document.documentElement.style;
  const go = (a, b) => { x = Math.max(-1, Math.min(1, a)); y = Math.max(-1, Math.min(1, b)); if (!q) q = requestAnimationFrame(() => { q = 0; R.setProperty("--rx", x.toFixed(2)); R.setProperty("--ry", y.toFixed(2)); }); };
  addEventListener("pointermove", e => { if (e.pointerType === "mouse") go(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1); }, {passive: true});
  if (typeof DeviceOrientationEvent !== "undefined" && !DeviceOrientationEvent.requestPermission) { let l = 0; addEventListener("deviceorientation", e => { const n = Date.now(); if (e.gamma == null || n - l < 50) return; l = n; go(e.gamma / 28, (e.beta - 45) / 28); }, {passive: true}); }
})();
if ("serviceWorker" in navigator && location.protocol === "https:") addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
