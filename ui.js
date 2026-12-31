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
const buzz = p => { try { localStorage.getItem("kh-o-hap") !== "0" && navigator.vibrate && navigator.userActivation && navigator.userActivation.hasBeenActive && navigator.vibrate(p); } catch (e) {} };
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
// ====== زر الطرد لصاحب الغرفة ======
const Kick = (() => {
  const bad = new Set(), devs = new Map(); let ask = "", dev = "";
  try { dev = localStorage.getItem("kh-dev"); if (!dev) localStorage.setItem("kh-dev", dev = Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2)); } catch (e) {}
  const api = {dev, after: () => {},
    btn: id => typeof isHost !== "undefined" && isHost && id !== myId && !(typeof pub !== "undefined" && pub) && players.some(p => p.id === id && p.on) ? `<button type="button" class="kick${ask === id ? " sure" : ""}" data-kick="${esc(id)}" aria-label="${ask === id ? "تأكيد الطرد" : "طرد"}">${ask === id ? "طرد؟" : "✕"}</button>` : "",
    refuse: (m, c) => { const id = String(m.id).slice(0, 30), d = String(m.dev || "").slice(0, 60); if (bad.has(id) || d && bad.has(d)) { c.send({kick: 1}); return true; } if (d) devs.set(id, d); return false; },
    got: m => {
      if (!m || !m.kick) return false; clearInterval(retry); S = null; const p = peer; conn = null; if (p) p.destroy();
      $("view").innerHTML = '<div class="card center"><p class="big-ic">🚪</p><h2>أخرجك صاحب الغرفة</h2><button id="kh" type="button">الصفحة الرئيسية</button></div>'; $("kh").onclick = () => location.replace("./"); msg(""); return true;
    }};
  document.addEventListener("click", e => {
    const b = e.target.closest("[data-kick]"); if (!b) { if (ask) { ask = ""; show(); } return; } const id = b.dataset.kick;
    if (ask !== id) { ask = id; return show(); } ask = ""; const p = players.find(p => p.id === id); if (!p) return;
    bad.add(id); if (devs.get(id)) bad.add(devs.get(id)); p.on = false; p.kicked = true;
    [...conns].forEach(([c, i]) => { if (i === id) { try { c.send({kick: 1}); } catch (x) {} conns.delete(c); setTimeout(() => c.close(), 600); } }); api.after(id);
  });
  const show = () => { if (S && $("list")) $("list").innerHTML = list(S); };
  return api;
})();
