// ====== حَكَم «تخفّى» وذكاء البوتات. لا يلمس الصفحة، فيُفحص لحاله بسرعة ======
// الحالة st[id] = [دور h مختبئ|s باحث|x طلع, الغرض, الحياة, النقاط, المخبأ+1]
const RF = (C => {   // C: {PX, PR}
  const {PX, PR} = C, {hypot, atan2, sin, cos, min, max, abs, random, floor} = Math, one = a => a[floor(random() * a.length)];
  // X: {G, W, pos, t(), now(), say(ev), push(), give(id, n), fin(), moved(id, x, z)}
  function make(X) {
    const wh = {}, at = {}, G = X.G, P3 = id => { const v = X.pos[id]; return v ? {x: v[0], y: v[1], z: v[2], a: v[3], f: v[4]} : null; }, D = (a, b) => hypot(a.x - b.x, a.z - b.z);
    function found(id, by) { const t = G.st[id], k = t[1], s = t[4]; t[0] = "s"; t[1] = ""; t[2] = 100; t[4] = 0; X.give(by, 2); X.say(["f", id, by, k, s]); if (s) { const o = X.W.spots[s - 1].o; X.moved(id, o[0], o[1]); } else X.moved(id); X.push(); X.fin(); }
    function rule(id, k, v) {
      const s = G.st[id], n = X.now(), hide = G.m && G.m.md === "hide", p = P3(id); if (G.phase !== "run" || !s || s[0] === "x") return false;
      if (k === "k") { if (s[0] !== "h" || hide || !PR.P[v] || v === "bush" || n - (at["k" + id] || -1e9) < 450) return false; at["k" + id] = n; const q = s[2] / PR.HP(s[1]); s[1] = v; s[2] = max(1, Math.round(PR.HP(v) * q)); X.say(["k", id, v]); X.push(); return true; }
      if (k === "w") { if (s[0] !== "h" || X.t() <= 0 || n - (wh[id] || -1e9) < 9000) return false; wh[id] = n; X.give(id, 1); X.say(["w", id, 1]); X.push(); return true; }
      if (k === "d") { const d = X.W.doors[v]; if (!d || !p || hypot(p.x - d.x, p.z - d.z) > 3.4 || s[4] || n - (at["d" + v] || -1e9) < 350 || s[0] === "s" && X.t() <= 0) return false; if (X.W.op[v]) for (const i in G.st) { const q = P3(i); if (q && !G.st[i][4] && PR.inDoor(X.W, v, q)) return false; } at["d" + v] = n; X.W.op[v] = X.W.op[v] ? 0 : 1; G.dr = X.W.op.slice(); X.say(["d", id, v, X.W.op[v]]); X.push(); return true; }
      if (k === "i") { if (s[0] !== "h" || !hide) return false; if (!v) { if (!s[4]) return false; const o = s[4]; s[4] = 0; X.say(["i", id, 0, o]); X.push(); return true; } const q = X.W.spots[v - 1]; if (!q || q.k !== "in" || s[4] || !p || hypot(p.x - q.x, p.z - q.z) > q.r + 2.2 || Object.values(G.st).some(t => t[4] === v)) return false; s[4] = v; X.say(["i", id, v]); X.push(); return true; }
      if (k === "o") { if (s[0] !== "s" || !hide || X.t() <= 0 || n - (at["o" + id] || -1e9) < 500) return false; const q = X.W.spots[v - 1]; if (!q || q.k !== "in" || !p || hypot(p.x - q.x, p.z - q.z) > q.r + 2.2) return false; at["o" + id] = n; const h = Object.keys(G.st).find(i => G.st[i][4] === v); X.say(["o", id, v, h ? 1 : 0]); if (h) found(h, id); return true; }
      if (k === "c") { if (s[0] !== "s" || !hide || X.t() <= 0 || n - (at["c" + id] || -1e9) < 350) return false; at["c" + id] = n; const t = G.st[v], q = P3(v), ok = t && t[0] === "h" && !t[4] && q && p && D(p, q) < 3 && abs(p.y - q.y) < 2; X.say(["c", id, ok ? 1 : 0]); if (ok) found(v, id); return ok; }
      if (k === "s") { if (s[0] !== "s" || hide || !Array.isArray(v) || X.t() <= 0 || n - (at["s" + id] || -1e9) < 200) return false; at["s" + id] = n; const t = v[3] ? G.st[v[3]] : null, h = t && t[0] === "h"; X.say(["s", id, +v[0] || 0, +v[1] || 0, +v[2] || 0, h ? 1 : 0]); if (h) { t[2] -= 24; if (t[2] <= 0) found(v[3], id); else X.say(["h", v[3], t[2]]); } return true; }
      return false;
    }

    // ====== البوتات ======
    const LV = [{f: .4, s: .8, o: .12, h: .6}, {f: .68, s: .92, o: .26, h: 1}, {f: 1.3, s: 1.03, o: .55, h: 1.4}];
    const body = (p, s) => { if (s[0] === "h" && s[1]) { p.r = min(.55, PR.P[s[1]][1] * .9); p.hh = min(1.6, PR.P[s[1]][2]); } else { p.r = .4; p.hh = PR.TALL[p.cr || 0]; } };
    function goTo(b, x, z) { b.pa = PR.path(X.W, b.x, b.z, x, z) || []; b.lx = null; }
    function walk(b, I, t, m) {   // يمشي على الطريق ويفتح الأبواب
      const W = X.W; while (b.pa && b.pa.length && hypot(b.pa[0][0] - b.x, b.pa[0][1] - b.z) < .42) b.pa.shift(); if (!b.pa || !b.pa.length) return true; const q = b.pa[0], dx = q[0] - b.x, dz = q[1] - b.z, l = hypot(dx, dz) || 1; I.x = dx / l * m; I.z = dz / l * m;
      const i = PR.door(W, b, 1.7); if (i >= 0 && !W.op[i]) { const d = W.doors[i], n = b.pa[min(2, b.pa.length - 1)], cross = d.v ? (b.x - d.x) * (n[0] - d.x) < .4 : (b.z - d.z) * (n[1] - d.z) < .4; if (cross) { if (t - (b.dt || -9) > .5) { b.dt = t; rule(b.id, "d", i); } I.x *= .2; I.z *= .2; } }
      if (b.lx != null && t - b.lt > 1.1) { if (hypot(b.x - b.lx, b.z - b.lz) < .3) { b.stk = (b.stk || 0) + 1; const g = b.pa[b.pa.length - 1]; if (b.stk > 2) { b.pa = null; b.stk = 0; b.x += (q[0] - b.x) * .6; b.z += (q[1] - b.z) * .6; } else goTo(b, g[0], g[1]); } else b.stk = 0; b.lx = b.x; b.lz = b.z; b.lt = t; } if (b.lx == null) { b.lx = b.x; b.lz = b.z; b.lt = t; } return false;
    }
    function hider(b, s, I, t) {
      const W = X.W, hide = W.hide; if (s[4]) return I; if (!b.sp) {
        if (hide) { const L = W.spots.filter(q => !Object.values(G.st).some(o => o[4] === q.i + 1) && !(b.no || []).includes(q.i) && hypot(q.x - b.x, q.z - b.z) < (t < 0 ? 40 : 14)); const K = random(), kk = K < .55 ? "in" : K < .8 ? "un" : "bu", M = L.filter(q => q.k === kk), q = M.length ? one(M) : L.length ? one(L) : null; if (q) { b.sp = {q, x: q.o[0], z: q.o[1], a: 0}; goTo(b, q.o[0], q.o[1]); } else { const o = PR.open(W); b.sp = {x: o[0], z: o[1], a: 0}; goTo(b, ...o); } }
        else { const p = one(W.props.filter(p => PR.P[p.t][1] < 1 && p.t !== "bush")), rm = PR.room(W, p.x, p.z); let c = null, m = 9; for (let g = 0; g < 40; g++) { const a = PR.open(W, rm), d = hypot(a[0] - p.x, a[1] - p.z); if (d < m && d > p.r + .5 && W.drs.every(q => hypot(q[0] - a[0], q[1] - a[1]) > 1.8)) { m = d; c = a; } } if (!c) return I; b.sp = {t: p.t, x: c[0], z: c[1], a: p.a}; goTo(b, c[0], c[1]); }
      }
      if (!b.lk) {
        b.cr = 0; if (!walk(b, I, t, 1)) { b.rn = hide; return I; } const q = b.sp.q; b.rn = 0; if (!hide) { b.lk = 1; b.a = b.sp.a + (random() - .5) * .4; if (s[1] !== b.sp.t) { rule(b.id, "k", b.sp.t); body(b, s); } return I; }
        if (q && q.k === "in") { if (!rule(b.id, "i", q.i + 1)) { b.no = [...(b.no || []), q.i]; b.sp = null; } else b.lk = 1; return I; }
        if (q) { b.cr = q.k === "bu" ? 1 : 2; body(b, s); const dx = q.x - b.x, dz = q.z - b.z, l = hypot(dx, dz); b.tw = (b.tw || 0) + PX.DT; if (l > .3 && b.tw < 5) { I.x = dx / l; I.z = dz / l; return I; } b.tw = 0; } else b.cr = 1; b.lk = 1; return I;
      }
      // انضرب أو انكشف: يهرب لمكان ثاني
      if (!hide) { if (b.hp0 && s[2] < b.hp0 && random() < .5) { b.lk = 0; b.sp = null; } b.hp0 = s[2]; } else if (t > 0 && (b.fl = (b.fl || 0) - PX.DT) <= 0) { b.fl = .4; for (const i in G.st) { const q = P3(i); if (G.st[i][0] !== "s" || !q) continue; if (D(q, b) < 3.6 && PR.see(W, q, b, .4) && !(b.sp && b.sp.q && b.sp.q.k === "bu") && random() < .4) { b.no = b.sp && b.sp.q ? [b.sp.q.i] : []; b.sp = null; b.lk = 0; b.cr = PR.head(W, b) < 1.5 ? b.cr : 0; b.rn = 1; break; } } }
      return I;
    }
    function seeker(b, s, I, t) {
      const W = X.W, hide = W.hide, L = LV[G.lv == null ? 1 : G.lv] || LV[1]; b.rn = 0; if (t < 0) return I; b.sus = b.sus || {}; b.vis = b.vis || {};
      if ((b.th = (b.th || 0) - PX.DT) <= 0) { b.th = .25; b.tg = null; let bs = 0; for (const i in G.st) { const q = G.st[i], v = P3(i); if (q[0] !== "h" || !v || q[4]) continue; const d = D(v, b), an = abs(atan2(sin(atan2(v.x - b.x, v.z - b.z) - b.a), cos(atan2(v.x - b.x, v.z - b.z) - b.a))), cr = v.f & 8 ? 2 : v.f & 4 ? 1 : 0, h = hide ? [1.1, .6, .28][cr] : .5, mv = v.f & 2; let z = b.sus[i] || 0;
        const bu = hide && cr && PR.bush(W, v), ok = d < (hide ? 15 : 11) && an < (d < 2 ? 2.4 : 1.15) && !(bu && d > 1.9) && PR.see(W, b, v, h, b.pk ? .45 : 1.35); if (ok) z += L.f * (hide ? (mv ? .55 : .3) * [1, .4, .24][cr] * (d < 5 ? 1.5 : 7.5 / d) : mv ? .7 : d < 4.5 ? .085 : .022); else z *= hide ? .965 : .99; if (hide && mv && v.f & 16 && d < 9 * L.h) { b.hear = [v.x, v.z]; z += .05; } b.sus[i] = min(1.6, z); if (ok && z > 1 && z > bs) { bs = z; b.tg = i; b.seen = [v.x, v.z, t]; } } }
      if (b.tg && G.st[b.tg][0] === "h" && !G.st[b.tg][4]) { const v = P3(b.tg); b.a = atan2(v.x - b.x, v.z - b.z); const d = D(v, b); if (hide) { if (d < 1.9) { if (t - (b.sh || 0) > .5) { b.sh = t; rule(b.id, "c", b.tg); } return I; } if (t - (b.rp || -9) > .5) { b.rp = t; goTo(b, v.x, v.z); } b.rn = 1; if (walk(b, I, t, L.s) && d < 4) { I.x = sin(b.a) * L.s; I.z = cos(b.a) * L.s; } return I; } if (d > 5) { I.x = sin(b.a) * .8; I.z = cos(b.a) * .8; } if (t - (b.sh || 0) > .55 / L.s) { b.sh = t; const ok = random() < .4 + L.f * .16; rule(b.id, "s", [v.x + (ok ? 0 : random() - .5), .5, v.z + (ok ? 0 : random() - .5), ok ? b.tg : 0]); } return I; }
      if (b.seen && t - b.seen[2] < 6) { const q = b.seen; b.seen = null; b.hear = null; b.job = {k: "look", x: q[0], z: q[1]}; goTo(b, q[0], q[1]); b.rn = 1; const n = W.spots.filter(s => s.k === "in" && hypot(s.x - q[0], s.z - q[1]) < 5); if (n.length) b.q = n.map(s => s.i); }
      if (b.hear) { const h = PR.near(W, b.hear[0] + random() * 3 - 1.5, b.hear[1] + random() * 3 - 1.5); b.hear = null; if (!b.job || b.job.k !== "look") { b.job = {k: "look", x: h[0], z: h[1]}; goTo(b, h[0], h[1]); } }
      // دورية: يزور الغرف اللي من زمان ما زارها، ويفتش المخابئ فيها
      if (!b.job) { if (b.q && b.q.length) { const i = b.q.shift(), q = W.spots[i]; b.job = {k: "spot", q}; goTo(b, q.o[0], q.o[1]); } else { const l = W.rooms.map((_, i) => [(b.vis[i] || -50) + random() * 18, i]).sort((a, c) => a[0] - c[0]), rm = l[0][1], o = PR.open(W, rm); b.vis[rm] = t; b.job = {k: "room", x: o[0], z: o[1]}; b.q = hide ? W.spots.filter(s => s.rm === rm && s.k !== "bu" && random() < L.o * (s.k === "in" ? 1 : .8)).map(s => s.i) : []; goTo(b, o[0], o[1]); } }
      if (walk(b, I, t, b.rn ? L.s : L.s * .8)) { const j = b.job; b.wt = (b.wt || 0) + PX.DT; if (j.k === "spot") { const q = j.q; b.a = atan2(q.x - b.x, q.z - b.z); b.pk = q.k === "un" ? 1 : 0; if (b.wt > (q.k === "in" ? .5 : .9)) { if (q.k === "in") rule(b.id, "o", q.i + 1); b.pk = 0; b.wt = 0; b.job = null; } } else { b.a += PX.DT * 2.6; if (b.wt > (j.k === "look" ? 1.3 : .8)) { b.wt = 0; b.job = null; if (!hide && random() < .3) { const p = W.props.filter(p => hypot(p.x - b.x, p.z - b.z) < 4.5 && p.t !== "bush"); if (p.length) { const q = one(p); b.a = atan2(q.x - b.x, q.z - b.z); rule(b.id, "s", [q.x, .5, q.z, 0]); } } } } } return I;
    }
    function step(b, t) { const s = G.st[b.id]; if (!s || s[0] === "x") return; if (b.rl !== s[0]) { b.rl = s[0]; b.pa = b.sp = b.job = b.q = null; b.lk = b.cr = 0; body(b, s); } const I = {x: 0, z: 0, j: 0}, a0 = b.a; (s[0] === "h" ? hider : seeker)(b, s, I, t); const a1 = b.a; if (s[4]) return; body(b, s); const sp = s[0] === "h" && s[1] ? 4.9 : (b.rn ? 5.9 : 4.3) * PR.SPD[b.cr || 0]; PX.step(b, I, X.W.S, t, {sp, off: X.W.off}); if (!I.x && !I.z) b.a = s[0] === "s" ? a1 : b.lk ? a1 : a0; if (b.y < -3) { const o = PR.open(X.W); b.x = o[0]; b.z = o[1]; b.y = .1; } }
    return {rule, step, body, whistle: (id, bots) => { const p = P3(id); if (p) bots.forEach(b => { if (G.st[b.id] && G.st[b.id][0] === "s" && D(p, b) < 17 && random() < .6) { b.hear = [p.x, p.z]; b.sus = b.sus || {}; b.sus[id] = min(.98, (b.sus[id] || 0) + .4); } }); }};
  }
  const pack = (p, mv, rn) => [Math.round(p.x * 100) / 100, Math.round(p.y * 100) / 100, Math.round(p.z * 100) / 100, Math.round(atan2(sin(p.a), cos(p.a)) * 50) / 50, (p.on < 0 ? 1 : 0) | (mv ? 2 : 0) | (p.cr === 1 ? 4 : 0) | (p.cr === 2 ? 8 : 0) | (rn ? 16 : 0)];
  return {make, pack};
})(typeof module !== "undefined" ? {PX: require("./g3-sim.js"), PR: require("./pr-sim.js")} : {PX, PR});
if (typeof module !== "undefined") module.exports = RF;
