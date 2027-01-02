// ====== غرفة وحدة لكل الألعاب: صاحب الغرفة يبدّل اللعبة، والكل ينتقل معه وحده. والرابط الأول يبقى شغالاً ======
// كل لعبة صفحة لحالها، فالمتصفحات تنتقل معاً: صاحب الغرفة يرسل العنوان الجديد (net.js يلتقطه)، ومن يتأخر يدلّه الرابط القديم
const Hop = (() => {
  // المفتاح، الصفحة، الإعداد، الرمز، أكثر عدد، أقل عدد، الأسماء (بدون ترجمة = للعربية فقط)
  const L = [
    ["flip","flip.html","","🥤",10,2,["نطنط","Flip Hop","Saute-Bouteille","Salta Botella","Şişe Zıpla"]],
    ["pigeon","crowd.html","g=pigeon","🕊️",10,2,["حمام السطح","Rooftop Pigeons","Pigeons du toit","Palomas del tejado","Çatı Güvercinleri"]],
    ["cop","crowd.html","g=cop","🕵️",10,2,["الحرامي بالزحمة","Thief in the Crowd","Voleur dans la foule","Ladrón en la multitud","Kalabalıktaki Hırsız"]],
    ["climb","climb.html","","🧗",10,2,["تسلّقها","Climb It","Grimpe !","¡Escálalo!","Tırman"]],
    ["haysa","party.html","","🎉",12,2,["هيصة","Haysa","Haysa","Haysa","Haysa"]],
    ["lap","race.html","g=lap","🤪",12,2,["سباق المجانين","Crazy Race","Course de fous","Carrera Loquísima","Çılgın Yarış"]],
    ["ball","ball.html","","⚽",12,2,["كورة السيارات","Car Football","Foot en voiture","Fútbol de autos","Araba Futbolu"]],
    ["high","race.html","g=high","🚓",12,2,["الخط السريع","Highway Rush","Autoroute Folle","Autopista Veloz","Otoban Koşusu"]],
    ["mb","mb.html","","🏁",16,2,["مطبّات","Bump Run","Course folle","Carrera Loca","Engelli Koşu"]],
    ["pr","pr.html","","🪑",12,2,["تخفّى","Blend In","Fondu Décor","Camuflados","Kılık Değiştir"]],
    ["cara","cara.html","","🐫",10,2,["القافلة","Caravan Clash","La Caravane","La Caravana","Kervan Savaşı"]],
    ["team","team.html","","☕",8,2,["إيد وحدة","All Together","Tous ensemble","Todos juntos","Hep Birlikte"]],
    ["rail","rail.html","","🚂",10,2,["سكة النغم","Rail Melody","Rail Mélodie","Tren Melodía","Ray Melodisi"]],
    ["pool","pool.html","","🎱",6,2,["بلياردو","Billiards","Billard","Billar","Bilardo"]],
    ["brawl","brawl.html","","👊",10,2,["هوشة","Animal Brawl","Bagarre","Pelea animal","Hayvan Kavgası"]],
    ["surv","party.html","m=surv","👑",12,2,["البقاء","Last Standing","Dernier debout","El último en pie","Son Kalan"]],
    ["camo","camo.html","","🎨",12,2,["Hide & Paint 3D","Hide & Paint 3D","Hide & Paint 3D","Hide & Paint 3D","Hide & Paint 3D"]],
    ["price","price.html","","🏷️",20,2,["خمّن السعر","Guess the Price","Devine le prix","Adivina el precio","Fiyatı Tahmin Et"]],
    ["laser","laser.html","","🔫",12,2,["طاخ طيخ","Laser Tag","Laser Tag","Laser Tag","Laser Tag"]],
    ["mind","play.html","g=mind","🧩",10,2,["حرب العقول"]],
    ["letter","play.html","g=letter","🔠",20,2,["آخر حرف"]],
    ["ludo","play.html","g=ludo","🎲",20,2,["لودو","Ludo","Ludo","Ludo","Ludo"]],
    ["last","play.html","g=last","🃏",20,2,["آخر ورقة","Last Card","Dernière carte","Última carta","Son Kart"]],
    ["code","play.html","g=code","🎩",20,4,["كلمة السر"]],
    ["fast","play.html","g=fast","⚡",20,2,["أسرع واحد","Fastest Wins","Le plus rapide","El más rápido","En hızlı kazanır"]],
    ["cats","play.html","g=cats","🗂️",20,2,["لمّة الفئات"]],
    ["bomb","play.html","g=bomb","💣",20,2,["قنبلة الفريقين"]],
    ["ten","play.html","g=ten","🔟",20,2,["العشرة"]],
    ["mafia","play.html","g=mafia","😈",20,5,["المافيا"]],
    ["phone","play.html","g=phone","☎️",20,3,["تلفون الرسم"]],
    ["lie","play.html","g=lie","🤥",20,2,["كذبة"]],
    ["odd","play.html","g=odd","🕵️",20,3,["مين الغريب؟","Who's the Odd One?","Qui est l'intrus ?","¿Quién es el intruso?","Yabancı Kim?"]],
    ["fam","play.html","g=fam","💬",20,2,["جواب الناس","Popular Answer","Réponse populaire","Respuesta popular","Popüler Cevap"]],
    ["word","play.html","g=word","🔤",20,2,["حروف مبعثرة","Word Scramble","Lettres mêlées","Letras revueltas","Karışık Harfler"]],
    ["rather","play.html","g=rather","🤔",20,2,["لو خيّروك","Would You Rather","Tu préfères ?","¿Qué prefieres?","Hangisini Seçersin?"]],
    ["stop","play.html","g=stop","✍️",20,2,["إنسان حيوان جماد","Name, Animal, Thing","Le petit bac","Tutti frutti","İsim Şehir Hayvan"]],
    ["where","play.html","g=where","🌍",20,2,["أين هذا المكان؟","Where Is This?","C'est où ?","¿Dónde es esto?","Burası Neresi?"]],
    ["draw","play.html","g=draw","🎨",20,2,["ارسم وخمّن","Draw & Guess","Dessine et devine","Dibuja y adivina","Çiz ve Tahmin Et"]],
    ["trivia","play.html","g=trivia","🧠",20,2,["تحدي المعلومات","Trivia Challenge","Défi culture","Reto de trivia","Bilgi Yarışması"]],
    ["who","play.html","g=who","👉",20,3,["مين فينا؟","Which One of Us?","Qui de nous ?","¿Quién de nosotros?","Hangimiz?"]],
    ["hilo","play.html","g=hilo","⚖️",20,2,["أعلى ولا أقل؟","Higher or Lower?","Plus ou moins ?","¿Mayor o menor?","Yüksek mi Düşük mü?"]]
  ];
  const ABC = "ABCDEFGHJKMNPQRSTUVWXYZ23456789", $ = id => document.getElementById(id), esc = s => String(s).replace(/[&<>"']/g, c => "&#" + c.charCodeAt(0) + ";"), rnd = (a, n) => Array.from({length: n}, () => a[Math.floor(Math.random() * a.length)]).join("");
  const lib = () => !!window.Peer && (!!window.KhNet || document.readyState === "complete");   // ننتظر net.js أيضاً: اتصال بدونه لا يعرف الطريق الاحتياطي ولا الانتقال التالي
  const P = {"play.html": [/^[A-Z2-9]{4}$/, () => rnd(ABC, 4), "khammen-g-"], "price.html": [/^[A-Z2-9]{5}$/, () => rnd(ABC, 5), "khammen-jo-"], "laser.html": [/^[A-Z2-9]{6}$/, () => rnd(ABC, 6), "khammen-l-"], "party.html": [/^[A-Z2-9]{7}$/, () => rnd(ABC, 7), "khammen-b-"], "hide.html": [/^[A-Z2-9]{8}$/, () => rnd(ABC, 8), "khammen-h-"], "camo.html": [/^[A-Z2-9]{9}$/, () => rnd(ABC, 9), "khammen-c-"], "brawl.html": [/^[A-Z2-9]{10}$/, () => rnd(ABC, 10), "khammen-z2-"], "pool.html": [/^0[A-Z2-9]{5}$/, () => "0" + rnd(ABC, 5), "khammen-p9-"], "rail.html": [/^1[A-Z2-9]{5}$/, () => "1" + rnd(ABC, 5), "khammen-r1-"], "mb.html": [/^L1[A-Z2-9]{4}$/, () => "L1" + rnd(ABC, 4), "khammen-m1-"], "pr.html": [/^L0[A-Z2-9]{4}$/, () => "L0" + rnd(ABC, 4), "khammen-q1-"], "ball.html": [/^10[A-Z2-9]{4}$/, () => "10" + rnd(ABC, 4), "khammen-k2-"], "race.html": [/^11[A-Z2-9]{4}$/, () => "11" + rnd(ABC, 4), "khammen-k1-"], "team.html": [/^L[2-9][A-Z2-9]{4}$/, () => "L" + rnd("23456789", 1) + rnd(ABC, 4), "khammen-t1-"], "flip.html": [/^01[A-Z2-9]{4}$/, () => "01" + rnd(ABC, 4), "khammen-f1-"], "crowd.html": [/^00[A-Z2-9]{4}$/, () => "00" + rnd(ABC, 4), "khammen-w1-"], "climb.html": [/^20[A-Z2-9]{4}$/, () => "20" + rnd(ABC, 4), "khammen-h1-"], "cara.html": [/^L[A-Z][A-Z2-9]{4}$/, () => "L" + rnd("ABCDEFGHJKMNPQRSTUVWXYZ", 1) + rnd(ABC, 4), "khammen-c1-"]};
  const page = location.pathname.split("/").pop() || "index.html", get = f => { try { return f(); } catch (e) { return undefined; } };
  let G0 = "ar"; try { G0 = JSON.parse(localStorage.getItem("kh-lang")) || (navigator.language || "ar").slice(0, 2); } catch (e) {} const li = Math.max(0, ["ar", "en", "fr", "es", "tr"].indexOf(G0)), lang = ["ar", "en", "fr", "es", "tr"].includes(G0) ? li : 1;
  const W = {btn: ["🎮 بدّل اللعبة، نفس الغرفة", "🎮 Change game, same room", "🎮 Changer de jeu, même salle", "🎮 Cambiar juego, misma sala", "🎮 Oyunu değiştir, aynı oda"], t: ["اختر أي لعبة", "Pick any game", "Choisis un jeu", "Elige un juego", "Bir oyun seç"], s: ["كل اللي بالغرفة بينتقلوا معك لحالهم", "Everyone in the room moves with you", "Toute la salle te suit", "Toda la sala va contigo", "Odadaki herkes seninle gelir"], x: ["إغلاق", "Close", "Fermer", "Cerrar", "Kapat"], go: ["ننتقل إلى", "Moving to", "On passe à", "Vamos a", "Geçiliyor:"], w: ["ننتظر صاحب الغرفة...", "Waiting for the host...", "On attend l'hôte...", "Esperando al anfitrión...", "Oda sahibi bekleniyor..."], f: ["ما قدرنا ننقلك لحالك. اكبس «ادخل»، أو اطلب الرابط من صاحب الغرفة", "Couldn't move you automatically. Tap Join, or ask the host for the link", "Transfert impossible. Touche Entrer ou demande le lien", "No pudimos moverte. Toca Entrar o pide el enlace", "Otomatik geçilemedi. Gir'e dokun ya da bağlantıyı iste"], ask: ["اقترح لعبة على صاحب الغرفة","Suggest a game to the host","Proposer un jeu à l'hôte","Sugerir un juego al anfitrión","Oda sahibine oyun öner"], sent: ["وصل اقتراحك لصاحب الغرفة","Sent to the host","Envoyé à l'hôte","Enviado al anfitrión","Oda sahibine iletildi"], want: ["بدّه يلعب","wants to play","veut jouer à","quiere jugar a","şunu oynamak istiyor:"], yes: ["يلا نلعبها","Let's play it","On y va","¡Vamos!","Oynayalım"], later: ["بعدين","Later","Plus tard","Luego","Sonra"], gb: ["🎮 اقترح لعبة ثانية","🎮 Suggest another game","🎮 Proposer un autre jeu","🎮 Sugerir otro juego","🎮 Başka oyun öner"], m: ["لحد", "up to", "max", "máx.", "en çok"]}, w = k => W[k][lang];
  const name = g => g[6][lang] || g[6][0], ss = (k, v) => { try { if (v === undefined) return JSON.parse(sessionStorage.getItem(k)); v === null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) {} return null; };
  const host1 = () => get(() => isHost) === true && !get(() => solo) && !get(() => pub) && !!get(() => peer && peer.id && !peer.destroyed), nowS = () => get(() => S) || null, count = () => get(() => players.filter(p => p.on && !p.bot).length) || 1, micOn = () => { const b = $("mic"); return !!b && b.getAttribute("aria-pressed") === "true"; };
  const ids = a => Array.isArray(a) ? a.filter(x => typeof x === "string" && /^khammen-[a-z0-9]{1,3}-[A-Z0-9]{4,10}(-\d{1,3})?$/.test(x)).slice(0, 6) : [], valid = h => !!h && !!P[h.p] && typeof h.c === "string" && P[h.p][0].test(h.c) && ids([h.id]).length === 1;
  let old = [], leaving = false, tries = 0, pend = ss("kh-hop"); ss("kh-hop", null); if (pend && (!valid(pend) || pend.p !== page || Date.now() - pend.at > 120000)) pend = null; if (pend) old = ids(pend.old);
  // كود الغرفة الجديدة معروف قبل أن تُفتح، حتى يعرفه الكل
  window.HopCode = () => pend && pend.role === "h" && tries++ < 4 ? pend.c : "";
  const free = () => { leaving = true; try { Exit.set(() => false); } catch (e) {} }, jump = (h, q) => location.replace(h.p + "?" + (q ? q + "&" : "") + "r=" + Date.now().toString(36) + (h.role === "g" ? "#" + h.c : ""));
  const cover = (k, t) => { let d = $("hopc"); if (!d) { d = document.createElement("div"); d.id = "hopc"; document.body.appendChild(d); } const g = L.find(g => g[0] === k); d.innerHTML = `<div><b>${g ? g[3] : "🎮"}</b><p>${w("go")} ${g ? esc(name(g)) : ""}</p><small>${t || ""}</small></div>`; }, uncover = () => { const d = $("hopc"); if (d) d.remove(); };

  // ====== صاحب الغرفة: التبديل ======
  function to(k) {
    const g = L.find(g => g[0] === k), sh = $("hops"); if (!g || leaving || !host1()) return; if (sh) sh.remove();
    const mid = (q => q && q.phase !== "lobby" && q.phase !== "end")(nowS()); if (!mid && g[1] === "play.html" && page === "play.html") { const s = nowS(); if (s && s.phase === "end" && $("lob")) $("lob").click(); gid = k; push(); return; }   // نفس الصفحة: تبديل فوري
    if (!mid && g[1] === page && (page === "race.html" || page === "crowd.html")) { const s = nowS(); G.mode = k; if (s && s.phase === "end" && $("lob")) $("lob").click(); else push(); return; }
    const me = peer.id, h = {p: g[1], c: P[g[1]][1](), k}; h.id = P[g[1]][2] + h.c; h.old = [...new Set([...old, me])]; if (h.old.length > 6) h.old.splice(1, h.old.length - 6);
    const bad = get(() => [...Kick.bad]) || []; conns.forEach((_, c) => { try { if (c.open) c.send({hop: h}); } catch (e) {} });
    ss("kh-hop", {...h, role: "h", name: get(() => myName) || "", mic: micOn(), n: count(), bad, at: Date.now()}); cover(k); free();
    // لحظة حتى تصل الرسالة للكل، ثم نقفل الغرفة القديمة بهدوء
    setTimeout(() => { try { conns.clear(); } catch (e) {} F.forEach(f => f.end()); try { peer.destroy(); } catch (e) {} jump({...h, role: "h"}, g[2]); }, 450);
  }
  // ====== الضيف: وصلته رسالة الانتقال ======
  function go(h) { if (leaving || !valid(h) || get(() => isHost)) return; const k = String(h.k || "").slice(0, 12); ss("kh-hop", {p: h.p, c: h.c, id: h.id, k, old: ids(h.old), role: "g", name: get(() => myName) || "", mic: micOn(), at: Date.now()}); cover(k); free(); jump({...h, role: "g"}); }

  // ====== الروابط القديمة تدلّ على مكان الغرفة الآن ======
  const F = [];
  function forward(list) {
    list.filter(id => id !== peer.id).forEach((id, i, a) => { let p = null, n = 0, dead = false; const f = {id, end() { dead = true; if (p) try { p.destroy(); } catch (e) {} }}; F.push(f);
      const open = () => { if (dead) return; const K = (i === 0 || i === a.length - 1) ? window.Peer : window.RealPeer || window.Peer, q = p = new K(id); if (K !== window.Peer && window.KhHub) KhHub.keep(q);   // الأول والأخير بالطريقين، والباقي مباشر فقط
        q.on("connection", c => { c.on("data", m => { if (!m || m.t !== "join" && m.t !== "p" && m.t !== "ping") return; if (m.t === "join" && get(() => Kick.bad.has(String(m.id)) || m.dev && Kick.bad.has(String(m.dev)))) return c.send({kick: 1}); c.send({hop: here()}); setTimeout(() => c.close(), 2500); }); });
        q.on("disconnected", () => setTimeout(() => { if (!dead && !q.destroyed && q.disconnected) q.reconnect(); }, 1500)); q.on("error", e => { if (q === p && e.type === "unavailable-id" && !dead) { q.destroy(); if (++n < 12) setTimeout(open, 2500); } }); }; open(); });
  }
  const here = () => ({p: page, c: get(() => code), id: peer.id, k: kNow(), old}), kNow = () => page === "play.html" ? get(() => gid) : page === "party.html" ? get(() => G.mode === "surv") ? "surv" : "haysa" : page === "race.html" || page === "crowd.html" ? get(() => G.mode) : (L.find(g => g[1] === page) || [""])[0];

  // ====== الوصول إلى اللعبة الجديدة ======
  function fill(nm) { const e = $("name"); if (e) e.value = nm || e.value || "؟"; }
  function arrive() {
    const t0 = Date.now(), until = (f, ms, no) => { const t = setInterval(() => { if (f()) clearInterval(t); else if (Date.now() - t0 > ms) { clearInterval(t); no(); } }, 120); };
    const inside = () => { if (!nowS()) return false; uncover(); if (pend.mic && $("mic") && !$("mic").hidden) setTimeout(() => { if (!micOn()) $("mic").click(); }, 500); return true; }, fail = () => { uncover(); const m = $("msg"); if (m && !nowS()) m.textContent = w("f"); };
    if (page === "laser.html") setTimeout(uncover, 1800);   // هنا يطلب الهاتف إذن الكاميرا
    if (pend.role === "h") return until(() => { if (!lib() || !$("make")) return false; (pend.bad || []).forEach(b => get(() => Kick.bad.add(b))); if (page === "pool.html") get(() => { G.mode = pend.n > 4 ? "3v3" : pend.n > 3 ? "2v2" : pend.n > 2 ? "1v2" : "1v1"; }); fill(pend.name); $("make").click(); until(inside, 25000, fail); return true; }, 20000, fail);
    cover(pend.k, w("w")); until(() => { if (!lib()) return false; knock(Date.now(), () => { if (!$("join")) return fail(); fill(pend.name); $("join").click(); until(inside, 75000, fail); }, fail); return true; }, 20000, fail);
  }
  // نطرق باب الغرفة الجديدة حتى تفتح، ثم ندخل مرة واحدة
  function knock(t0, ok, no) {
    const p = new window.Peer(); let c = null, done = false, t = 0; const end = f => { if (done) return; done = true; clearTimeout(t); try { p.destroy(); } catch (e) {} f(); }, again = ms => { if (done) return; clearTimeout(t); t = setTimeout(dial, ms); };
    function dial() { if (done) return; if (Date.now() - t0 > 45000) return end(no); if (c) { const o = c; c = null; try { o.close(); } catch (e) {} } const q = c = p.connect(pend.id, {reliable: true}); if (!q) return again(900); q.on("open", () => { if (q === c) end(ok); }); again(7000); }
    p.on("open", dial); p.on("error", e => { if (e.type === "peer-unavailable") return again(800); if (!done && !p.open) { end(() => Date.now() - t0 > 45000 ? no() : setTimeout(() => knock(t0, ok, no), 1200)); } }); t = setTimeout(() => end(() => knock(t0, ok, no)), 12000);
    if (Date.now() - t0 > 45000) end(no);
  }

  // ====== الزر والقائمة ======
  const st = document.createElement("style"); st.textContent = "#hopc{position:fixed;top:0;right:0;bottom:0;left:0;z-index:60;background:#0f3d3e;color:#fff;display:flex;align-items:center;justify-content:center;text-align:center}#hopc b{display:block;font-size:76px;line-height:1.2;font-weight:400;animation:hopj .55s infinite alternate}#hopc p{font:400 30px/1.3 Lalezar,system-ui;color:#ffd166;margin:8px 16px}#hopc small{font-size:15px;color:#cfe3de}@keyframes hopj{to{transform:translateY(-12px)}}@media(prefers-reduced-motion:reduce){#hopc b{animation:none}}button.hopb,#arena #ovl button.hopb{display:block;position:static;width:100%;height:auto;min-height:50px;padding:12px;margin:0 0 14px;font-size:18px;background:#ffd166;color:#17302f;--d:#c9973a}#arena #ovl button.hopb{margin:8px 0 0}#hops{position:fixed;top:0;right:0;bottom:0;left:0;z-index:50;background:rgba(5,24,25,.78);display:flex;align-items:flex-end;justify-content:center}#hops>div{width:100%;max-width:470px;max-height:88%;overflow:auto;-webkit-overflow-scrolling:touch;background:#fffaf0;color:#17302f;border-radius:22px 22px 0 0;padding:16px 14px calc(18px + env(safe-area-inset-bottom))}#hops h2{font:400 27px/1.2 Lalezar,system-ui;text-align:center;margin:0}#hops p{text-align:center;font-size:14px;color:#4d615e;margin:3px 0 12px}#hops .g{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;grid-gap:8px}#hops .g button{margin:0;padding:9px 3px;min-height:86px;width:100%;position:static;height:auto;background:#efe8d8;color:#17302f;--d:#cbbf9f;font:700 13.5px/1.25 system-ui;border:3px solid transparent}#hops .g button[aria-current=true]{background:#ffd166;border-color:#e4572e}#hops .g button:disabled{opacity:.42}#hops i{display:block;font:normal 30px/1.2 system-ui}#hops .g small{display:block;font-size:11px;font-weight:400;color:#4d615e}#hops .x{margin:12px 0 0;width:100%;position:static;padding:13px;height:auto;font-size:17px;background:#17706e;color:#fff;--d:#0c4746}.ng #hops .g button{margin:3px}"; document.head.appendChild(st);
  const guest1 = () => !get(() => isHost) && !get(() => solo) && !get(() => pub) && !!get(() => conn && conn.open) && !!nowS();
  const say1 = t => { const e = document.createElement("div"); e.textContent = t; e.setAttribute("role", "status"); e.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);bottom:90px;z-index:55;background:#17302f;color:#fff;border-radius:14px;padding:11px 18px;font-weight:700;max-width:86vw;text-align:center"; document.body.append(e); setTimeout(() => e.remove(), 2400); };
  // اقتراح من ضيف: صاحب الغرفة يوافق بكبسة
  let hooked = null, askAt = new Map(); function hear(c, m) { if (!m || m.t !== "hopr" || !host1() || leaving || $("hopq")) return; const id = get(() => conns.get(c)), g = L.find(g => g[0] === m.k), p = get(() => players.find(p => p.id === id)); if (!g || !p || g[0] === kNow() || Date.now() - (askAt.get(id) || 0) < 8000) return; askAt.set(id, Date.now()); const d = document.createElement("div"); d.id = "hopq"; d.style.cssText = "position:fixed;left:50%;transform:translateX(-50%);top:calc(64px + env(safe-area-inset-top));z-index:56;width:min(340px,92vw);background:#fffaf0;color:#17302f;border-radius:18px;padding:12px 14px;box-shadow:0 10px 30px rgba(0,0,0,.45);text-align:center;font-weight:700"; d.innerHTML = `<div style="font-size:30px;line-height:1.2">${g[3]}</div><div><bdi data-raw>${esc(p.name)}</bdi> ${w("want")} ${esc(name(g))}</div><div style="display:flex;gap:8px;margin-top:9px"><button type="button" data-y style="margin:0;padding:10px;font-size:16px;position:static;flex:1;height:auto">${w("yes")}</button><button type="button" class="alt" style="margin:0;padding:10px;font-size:16px;position:static;flex:1;height:auto">${w("later")}</button></div>`; document.body.append(d); d.onclick = e => { const b = e.target.closest("button"); if (!b) return; d.remove(); if (b.hasAttribute("data-y")) to(g[0]); }; setTimeout(() => d.remove(), 14000); }
  const hook = () => { const p = get(() => peer); if (!p || p === hooked || !host1()) return; hooked = p; const on = c => c.on("data", m => hear(c, m)); get(() => conns.forEach((_, c) => on(c))); p.on("connection", on); };
  function sheet() {
    const gs = guest1(); if ($("hops") || !host1() && !gs) return; const n = count(), cur = kNow(), d = document.createElement("div"); d.id = "hops"; d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true");
    d.innerHTML = `<div><h2>${w("t")}</h2><p>${w(gs ? "ask" : "s")}</p><div class="g">${L.filter(g => lang === 0 || g[6].length > 1).map(g => `<button type="button" data-hop="${g[0]}"${g[0] === cur ? ' aria-current="true"' : ""}${n > g[4] ? " disabled" : ""}><i>${g[3]}</i>${esc(name(g))}${n > g[4] ? `<small>${w("m")} ${g[4]}</small>` : g[5] > 2 ? `<small>${g[5]}+</small>` : ""}</button>`).join("")}</div><button type="button" class="x">${w("x")}</button></div>`; document.body.appendChild(d);
    d.onclick = e => { const b = e.target.closest("[data-hop]"); if (b) { if (b.dataset.hop === cur) return d.remove(); if (gs) { d.remove(); get(() => conn.send({t: "hopr", k: b.dataset.hop})); return say1(w("sent")); } return to(b.dataset.hop); } if (e.target === d || e.target.closest(".x")) d.remove(); };
  }
  function place() {
    hook(); if (window.Scan && Scan.can() && $("make") && !$("scb")) { const b = document.createElement("button"); b.type = "button"; b.id = "scb"; b.className = "alt"; b.textContent = Scan.label(); b.onclick = Scan.open; $("make").insertAdjacentElement("afterend", b); } const s = nowS(), gs = guest1(), ok = !leaving && (host1() || gs) && s && (s.phase === "lobby" || s.phase === "end"), o = $("ovl"), v = $("view"), A = $("arena"), inA = A && !A.hidden && o && !o.hidden && o.querySelector(".card"), box = !ok ? null : inA ? o.querySelector(".card") : v; document.querySelectorAll("button.hopb").forEach(b => { if (!box || b.parentNode !== box) b.remove(); });
    if (!box || !box.firstChild || box.querySelector(":scope > .hopb")) return; const b = document.createElement("button"); b.type = "button"; b.className = "hopb"; b.textContent = w(gs ? "gb" : "btn"); b.onclick = e => { e.stopPropagation(); sheet(); }; if (inA) box.appendChild(b); else box.insertBefore(b, box.firstChild); const q = $("gs"); if (!gs && q && q.closest("label")) q.closest("label").style.display = "none";
  }
  let on = false; function watch() { place(); if (!on && !leaving && host1()) { on = true; if (old.length) setTimeout(() => { if (host1()) forward(old); }, 600); } const d = $("hops"); if (d && !host1() && !guest1()) d.remove(); }
  const mo = new MutationObserver(place); ["view", "ovl"].forEach(i => { if ($(i)) mo.observe($(i), {childList: true}); }); setInterval(watch, 400); addEventListener("pagehide", () => F.forEach(f => f.end()));
  if (pend) { cover(pend.k); setTimeout(arrive, 30); }
  return {go, to, sheet, can: () => !leaving && (host1() || guest1()), word: () => w(guest1() ? "gb" : "btn"), L, get leaving() { return leaving; }};
})();
