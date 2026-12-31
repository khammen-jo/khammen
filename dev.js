// ====== قوة الجهاز: -1 ضعيف جداً (رسم خفيف 2D)، 0 خفيف، 1 وسط، 2 قوي ======
const Dev = (() => {
  let t = null, gpu = ""; const get = k => { try { return JSON.parse(localStorage.getItem("kh-" + k)); } catch (e) { return null; } }, set = (k, v) => { try { v == null ? localStorage.removeItem("kh-" + k) : localStorage.setItem("kh-" + k, JSON.stringify(v)); } catch (e) {} };
  function tier() {
    if (t != null) return t; t = 2; const m = navigator.deviceMemory || 8, k = navigator.hardwareConcurrency || 8; try { const c = document.createElement("canvas"), g = c.getContext("webgl2"); if (!g) return t = -1; const x = g.getExtension("WEBGL_debug_renderer_info"); gpu = String(g.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : g.RENDERER)).toLowerCase(); const l = g.getExtension("WEBGL_lose_context"); if (l) l.loseContext(); } catch (e) { return t = -1; }
    if (/mali-?(4\d\d|t[67]\d\d)|adreno \(tm\) [1-4]\d\d|adreno [1-4]\d\d|sgx|vivante|videocore|swiftshader|llvmpipe|softpipe/.test(gpu) || m <= 1) return t = -1; if (/mali-(t8|g31|g51|g52)|adreno.* (5[0-3]\d|61[0-2])\b|ge8\d\d\d|powervr rogue g/.test(gpu) || m <= 2) t = 0; else if (m <= 4 || k <= 4) t = 1;
    const a = performance.now(); let s = 0; for (let i = 1; i < 15e5; i++) s += Math.sqrt(i) * (i % 7); const d = performance.now() - a + (s < 0 ? 1 : 0); if (d > 110) t = -1; else if (d > 45) t = Math.min(t, 0); return t;
  }
  // إذا علّق التحميل مرة أو سكّر المتصفح، المرة الجاي نبدأ بالخفيف مباشرة
  return {tier, get gpu() { return gpu; }, begin: k => set("boot-" + k, Date.now()), done: k => set("boot-" + k, null), stuck: k => { const v = get("boot-" + k); return !!v && Date.now() - v < 6048e5; }, weak: k => set("weak-" + k, Date.now()), isWeak: k => { const v = get("weak-" + k); return !!v && Date.now() - v < 2592e5; }, clear: k => { set("weak-" + k, null); set("boot-" + k, null); }};
})();
