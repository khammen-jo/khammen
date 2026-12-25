// ====== الكلام الصوتي داخل الغرفة ======
// كل من يفتح المايك يتصل مباشرة ببقية الهواتف. لا يُسجَّل شيء.
const Voice = (() => {
  const b = document.createElement("button"); b.id = "mic"; b.type = "button"; b.hidden = true; document.body.append(b);
  let mic = null, busy = false, ros = [], wait = [];
  const spk = new Set(), out = new Map(), inn = new Map();
  const label = () => { b.textContent = mic ? "🎙️ أغلق المايك" : "🎙️ تكلّم"; b.setAttribute("aria-pressed", !!mic); };
  label();
  const has = id => ros.some(r => r[0] === id && r[2]);
  function play(a) { const p = a.play(); if (p) p.catch(() => { if (a.srcObject) msg("اضغط على الشاشة لتسمع أصحابك"); }); }
  function drop(m, pid) { const x = m.get(pid); if (!x) return; m.delete(pid); if (x.a) { x.a.srcObject = null; x.a.remove(); } try { x.c.close(); } catch (e) {} }
  function take(c) {
    drop(inn, c.peer); const x = {c, a: null}; inn.set(c.peer, x);
    c.on("stream", s => { if (inn.get(c.peer) !== x || x.a) return; const a = x.a = document.createElement("audio"); a.autoplay = true; a.setAttribute("playsinline", ""); a.srcObject = s; document.body.append(a); play(a); });
    const end = () => { if (inn.get(c.peer) === x) drop(inn, c.peer); }; c.on("close", end); c.on("error", end);
    c.answer();
  }
  // القائمة: [رقم اللاعب، عنوان هاتفه، هل المايك مفتوح]
  function got(r) {
    ros = r; b.hidden = false; const me = peer && peer.id, on = new Map(r.map(x => [x[1], x[2]]));
    wait = wait.filter(c => { if (!c.open && Date.now() - c.at > 15000) return false; if (on.get(c.peer)) { take(c); return false; } return true; });
    [...inn.keys()].forEach(p => { if (!on.get(p)) drop(inn, p); });
    [...out.keys()].forEach(p => { if (!mic || !on.has(p)) drop(out, p); });
    if (mic && peer && !peer.disconnected && !peer.destroyed) for (const p of on.keys()) {
      if (p === me) continue; const o = out.get(p);
      if (o) { const k = o.c.peerConnection, st = k && k.connectionState; if (st === "failed" || st === "closed" || (st !== "connected" && Date.now() - o.at > 20000)) drop(out, p); else continue; }
      const c = peer.call(p, mic); if (!c) continue; const x = {c, at: Date.now()}; out.set(p, x);
      const end = () => { if (out.get(p) === x) out.delete(p); }; c.on("close", end); c.on("error", end);
    }
    Snd.play("talk", r.some(x => x[2])); if (S && $("list")) $("list").innerHTML = list(S);
  }
  function sync() {   // صاحب الغرفة يوزع القائمة
    if (!isHost || !peer || (typeof pub !== 'undefined' && pub)) return; const seen = new Map([[myId, peer.id]]); conns.forEach((id, c) => { if (c.open) seen.set(id, c.peer); });
    [...spk].forEach(id => { if (!seen.has(id)) spk.delete(id); });
    const r = [...seen].map(([id, p]) => [id, p, spk.has(id)]);
    conns.forEach((id, c) => { if (c.open) c.send({vo: r}); }); got(r);
  }
  function set(id, on) { if (typeof pub !== 'undefined' && pub) return; on ? spk.add(id) : spk.delete(id); sync(); }
  function tell() { if (isHost) set(myId, !!mic); else if (conn && conn.open) conn.send({t: "vo", on: !!mic}); }
  function off() { if (mic) mic.getTracks().forEach(t => t.stop()); mic = null; [...out.keys()].forEach(p => drop(out, p)); label(); tell(); }
  b.onclick = async () => {
    if (busy) return; if (mic) { off(); return msg("أغلقت المايك"); }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return msg("المتصفح لا يسمح بالمايك. افتح الرابط من كروم أو سفاري");
    busy = true;
    try {
      mic = await navigator.mediaDevices.getUserMedia({audio: {echoCancellation: true, noiseSuppression: true, autoGainControl: true}});
      mic.getTracks()[0].onended = off; label(); tell(); msg("المايك مفتوح، أصحابك يسمعونك");
    } catch (e) { msg(e.name === "NotAllowedError" ? "اسمح للموقع باستخدام المايك ثم جرّب مرة أخرى" : "لم نجد مايكاً يعمل على هذا الجهاز"); }
    busy = false;
  };
  document.addEventListener("click", () => inn.forEach(x => { if (x.a && x.a.paused) x.a.play().then(() => msg("")).catch(() => {}); }));
  setInterval(() => { if (ros.length) got(ros); }, 5000);
  return {has, got, sync, set, tell: () => { if (mic) tell(); }, hook: p => p.on("call", c => { c.at = Date.now(); if (ros.some(r => r[1] === c.peer && r[2])) take(c); else wait.push(c); })};
})();
