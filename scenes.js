// ====== تمويه: الأماكن. كلها مرسومة هنا بالكود، ونفس الرقم يعطي نفس المكان على كل الأجهزة ======
const SW = 900, SH = 1300;
const Scenes = (() => {
  let g, R;
  const seedR = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const H = (h, s, l, a) => `hsla(${(h % 360 + 360) % 360},${s}%,${l}%,${a == null ? 1 : a})`, rr = (a, b) => a + R() * (b - a), ri = (a, b) => Math.floor(rr(a, b + 1)), pick = a => a[Math.floor(R() * a.length)];
  const rect = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  function box(x, y, w, h, r, c) { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); if (c) { g.fillStyle = c; g.fill(); } }
  const circ = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const oval = (x, y, a, b, c, t) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, a, b, t || 0, 0, 7); g.fill(); };
  const poly = (p, c) => { g.fillStyle = c; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.closePath(); g.fill(); };
  const line = (p, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = "round"; g.beginPath(); p.forEach((q, i) => i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1])); g.stroke(); };
  const shade = (x, y, w, h, a) => rect(x, y, w, h, `rgba(20,10,5,${a})`);
  const lg = (x0, y0, x1, y1, a, b) => { const q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, a); q.addColorStop(1, b); return q; };
  const clip = f => { g.save(); g.clip(); f(); g.restore(); };
  function star(x, y, r, c, k = .55, n = 8) { const p = []; for (let i = 0; i < n * 2; i++) { const a = i * Math.PI / n, q = i % 2 ? r * k : r; p.push([x + Math.sin(a) * q, y - Math.cos(a) * q]); } poly(p, c); }
  // شريط سدو
  function sadu(x, y, w, h, hue) {
    rect(x, y, w, h, H(hue, 62, 34)); const n = Math.max(3, Math.round(w / (h * .8))), s = w / n, C = [H(38, 80, 62), H(20, 20, 14), H(40, 45, 88)];
    for (let i = 0; i < n; i++) { const a = x + i * s, m = y + h / 2; poly([[a, m], [a + s / 2, y + h * .14], [a + s, m], [a + s / 2, y + h * .86]], C[i % 3]); poly([[a + s * .28, m], [a + s / 2, y + h * .33], [a + s * .72, m], [a + s / 2, y + h * .67]], H(hue, 62, 30)); }
    rect(x, y, w, h * .07, C[1]); rect(x, y + h * .93, w, h * .07, C[1]);
  }
  function rug(x, y, w, h, hue) {
    g.save(); box(x, y, w, h, 6); g.clip(); rect(x, y, w, h, H(hue, 58, 32)); sadu(x, y, w, h * .16, hue + 12); sadu(x, y + h * .84, w, h * .16, hue + 12);
    const n = Math.round(w / 90), s = w / n; for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const a = x + (i + .5) * s, b = y + h * (.34 + j * .32); star(a, b, s * .42, H(38, 65, 60)); star(a, b, s * .27, H(hue + 190, 40, 30)); circ(a, b, s * .09, H(38, 70, 78)); } g.restore();
  }
  function cushion(x, y, w, h, hue, t) {
    g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(t || 0); g.translate(-w / 2, -h / 2); box(4, 7, w, h, 18, "rgba(20,10,5,.28)"); box(0, 0, w, h, 18); g.clip(); rect(0, 0, w, h, H(hue, 55, 46));
    const m = ri(0, 2); if (m === 0) { sadu(0, h * .3, w, h * .4, hue + 20); } else if (m === 1) { for (let i = -h; i < w; i += 26) poly([[i, 0], [i + 12, 0], [i + 12 + h, h], [i + h, h]], H(hue + 30, 60, 66)); } else { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) star(w * (i + .5) / 4, h * (j + .5) / 4, w / 11, H(hue + 40, 60, 74)); }
    rect(0, h * .82, w, h * .18, "rgba(20,10,5,.16)"); g.restore();
  }
  function art(x, y, w, h) {
    box(x + 5, y + 9, w, h, 4, "rgba(20,10,5,.3)"); rect(x, y, w, h, pick([H(32, 45, 26), H(42, 62, 48), H(20, 12, 18)])); const b = w * .08; rect(x + b * .5, y + b * .5, w - b, h - b, "rgba(255,240,210,.16)"); rect(x + b, y + b, w - b * 2, h - b * 2, H(40, 35, 90));
    g.save(); g.beginPath(); g.rect(x + b * 1.7, y + b * 1.7, w - b * 3.4, h - b * 3.4); g.clip(); const X = x + b * 1.7, Y = y + b * 1.7, W = w - b * 3.4, Q = h - b * 3.4, m = ri(0, 3), u = rr(0, 360);
    if (m === 0) { rect(X, Y, W, Q, lg(0, Y, 0, Y + Q, H(24, 85, 70), H(350, 60, 66))); circ(X + W * .68, Y + Q * .38, W * .13, H(46, 95, 76)); poly([[X, Y + Q * .72], [X + W * .35, Y + Q * .48], [X + W * .7, Y + Q * .74], [X + W, Y + Q * .56], [X + W, Y + Q], [X, Y + Q]], H(26, 55, 48)); poly([[X, Y + Q * .88], [X + W * .5, Y + Q * .7], [X + W, Y + Q * .86], [X + W, Y + Q], [X, Y + Q]], H(20, 50, 34)); }
    else if (m === 1) { rect(X, Y, W, Q, H(u, 40, 80)); for (let i = 0; i < 9; i++) circ(X + rr(0, W), Y + rr(0, Q), rr(W * .06, W * .24), H(u + ri(0, 4) * 55, 60, rr(35, 65))); }
    else if (m === 2) { const n = 5; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { rect(X + W * i / n, Y + Q * j / n, W / n + 1, Q / n + 1, H(u + ((i * j + i) % 4) * 40, 50, 40 + (i + j) % 3 * 14)); if ((i + j) % 2) circ(X + W * (i + .5) / n, Y + Q * (j + .5) / n, W / n * .3, H(u + 180, 55, 72)); } }
    else { rect(X, Y, W, Q, H(200, 50, 78)); for (let i = 0; i < 6; i++) { const a = X + W * (i / 6), k = rr(.3, .7); rect(a, Y + Q * k, W / 6 + 1, Q, H(34, 40, 50 + (i % 3) * 10)); if (i % 2) circ(a + W / 12, Y + Q * k, W / 12, H(168, 40, 42)); } }
    g.restore();
  }
  function plant(x, y, s, hue) {
    const G = [H(130, 38, 26), H(118, 40, 34), H(105, 42, 43)]; for (let i = 0; i < 13; i++) { const a = -Math.PI / 2 + (i - 6) * .23 + rr(-.08, .08), l = s * rr(.75, 1.15), ex = x + Math.cos(a) * l, ey = y - s * .5 + Math.sin(a) * l; line([[x, y - s * .4], [ex, ey]], s * .025, G[0]); oval((x + ex * 2) / 3, (y - s * .4 + ey * 2) / 3, l * .36, l * .1, G[i % 3], a); }
    poly([[x - s * .32, y - s * .42], [x + s * .32, y - s * .42], [x + s * .23, y + s * .2], [x - s * .23, y + s * .2]], H(hue, 48, 46)); rect(x - s * .36, y - s * .48, s * .72, s * .13, H(hue, 48, 54)); poly([[x + s * .08, y - s * .35], [x + s * .31, y - s * .35], [x + s * .23, y + s * .2], [x + s * .06, y + s * .2]], "rgba(20,10,5,.16)");
  }
  function lantern(x, y, s, hue, len) {
    line([[x, y - (len || 60)], [x, y]], 3, H(30, 20, 20)); poly([[x - s * .3, y + s * .3], [x, y], [x + s * .3, y + s * .3]], H(38, 60, 36)); poly([[x - s * .3, y + s * .3], [x + s * .3, y + s * .3], [x + s * .42, y + s * .75], [x + s * .22, y + s * 1.2], [x - s * .22, y + s * 1.2], [x - s * .42, y + s * .75]], H(hue, 75, 58));
    [-.42, -.14, .14, .42].forEach(k => line([[x + k * s * .7, y + s * .3], [x + k * s, y + s * .75], [x + k * s * .5, y + s * 1.2]], 3, H(38, 60, 30))); oval(x, y + s * .75, s * .16, s * .24, "rgba(255,248,200,.65)"); rect(x - s * .25, y + s * 1.2, s * .5, s * .1, H(38, 60, 36));
  }
  function pot(x, y, s, hue, m) {   // جرة أو دلة، القاعدة عند y
    if (m) { g.fillStyle = H(42, 62, 48); g.beginPath(); g.moveTo(x - s * .3, y); g.quadraticCurveTo(x - s * .42, y - s * .5, x - s * .12, y - s * .72); g.lineTo(x + s * .12, y - s * .72); g.quadraticCurveTo(x + s * .42, y - s * .5, x + s * .3, y); g.fill(); poly([[x - s * .14, y - s * .72], [x, y - s * 1.15], [x + s * .14, y - s * .72]], H(42, 62, 40)); circ(x, y - s * 1.15, s * .05, H(42, 70, 62)); poly([[x - s * .3, y - s * .42], [x - s * .66, y - s * .74], [x - s * .54, y - s * .5], [x - s * .32, y - s * .2]], H(42, 62, 42)); g.strokeStyle = H(42, 62, 36); g.lineWidth = s * .07; g.beginPath(); g.arc(x + s * .3, y - s * .4, s * .22, -1.4, 1.5); g.stroke(); oval(x - s * .12, y - s * .38, s * .05, s * .18, "rgba(255,255,230,.5)"); return; }
    g.fillStyle = H(hue, 45, 45); g.beginPath(); g.moveTo(x - s * .18, y); g.bezierCurveTo(x - s * .62, y - s * .4, x - s * .4, y - s * .8, x - s * .15, y - s * .85); g.lineTo(x - s * .2, y - s); g.lineTo(x + s * .2, y - s); g.lineTo(x + s * .15, y - s * .85); g.bezierCurveTo(x + s * .4, y - s * .8, x + s * .62, y - s * .4, x + s * .18, y); g.fill(); clip(() => { rect(x - s, y - s * .55, s * 2, s * .1, H(hue + 20, 50, 70)); rect(x - s, y - s * .4, s * 2, s * .05, H(hue + 20, 50, 70)); rect(x + s * .12, y - s, s, s, "rgba(20,10,5,.18)"); });
  }
  function boards(y, h, hue, l) { for (let i = 0, x = -rr(0, 60); x < SW; i++) { const w = rr(95, 150); rect(x, y, w, h, H(hue + rr(-3, 3), 36, l + rr(-5, 5))); for (let k = 0; k < 3; k++) line([[x + rr(8, w - 8), y + 4], [x + rr(8, w - 8), y + h - 4]], 1.5, "rgba(40,20,5,.16)"); rect(x + w - 3, y, 3, h, "rgba(30,15,5,.4)"); x += w; } }
  function floorTiles(y, s, a, b) { for (let j = 0, q = y, k = s * .55; q < SH; j++, q += k, k *= 1.16) for (let i = -1; i < SW / s + 1; i++) rect(i * s, q, s, k + 1, (i + j) % 2 ? a : b); rect(0, y, SW, 16, "rgba(20,10,5,.22)"); }
  function books(x, y, w, h) { let q = x + 4; while (q < x + w - 12) { const t = rr(12, 28), k = h * rr(.68, .95); if (q + t > x + w - 4) break; if (R() < .08) { q += rr(20, 34); continue; } const u = rr(0, 360), c = H(u, rr(30, 62), rr(28, 60)); rect(q, y + h - k, t, k, c); rect(q + t - 3, y + h - k, 3, k, "rgba(20,10,5,.25)"); rect(q + 2, y + h - k * .86, t - 5, 4, H(44, 70, 72)); rect(q + 2, y + h - k * .2, t - 5, 7, H(44, 70, 72, .8)); q += t + 1; } }

  const L = {
    // صالون عربي
    salon() {
      const u = pick([165, 205, 20, 340, 145]); rect(0, 0, SW, 900, H(u, 30, 50)); for (let j = 0, k = 0; j < 910; j += 75, k++) for (let i = k % 2 ? 0 : 37; i < SW + 40; i += 75) { star(i, j, 28, H(u, 32, 43)); star(i, j, 17, H(u + 25, 38, 62)); circ(i, j, 5, H(u, 32, 38)); }
      rect(0, 830, SW, 170, H(28, 40, 32)); for (let i = 10; i < SW; i += 112) { rect(i, 850, 92, 122, H(28, 40, 27)); rect(i + 7, 858, 80, 108, H(28, 40, 37)); } rect(0, 822, SW, 14, H(30, 42, 44)); boards(1000, 300, 26, 42); shade(0, 1000, SW, 18, .28);
      const n = 3; for (let i = 0; i < n; i++) art(50 + i * 290 + rr(-14, 14), rr(90, 210), rr(170, 230), rr(170, 270)); lantern(rr(260, 330), 60, 90, 36, 80); lantern(rr(570, 640), 40, 76, 12, 60);
      rug(rr(60, 140), 1120, 660, 150, pick([355, 10, 215]));
      const s = pick([8, 215, 280, 150]), x = rr(90, 200); box(x - 8, 640, 580, 380, 40, "rgba(20,10,5,.22)"); box(x, 630, 560, 300, 44, H(s, 45, 38)); box(x + 20, 650, 520, 180, 30, H(s, 45, 44)); for (let i = 0; i < 7; i++) circ(x + 60 + i * 74, 725, 6, H(s, 45, 30)); box(x - 36, 740, 90, 270, 34, H(s, 45, 34)); box(x + 506, 740, 90, 270, 34, H(s, 45, 34)); box(x + 40, 850, 480, 130, 22, H(s, 45, 50)); rect(x + 278, 856, 4, 118, H(s, 45, 34)); rect(x - 10, 990, 24, 50, H(28, 40, 20)); rect(x + 546, 990, 24, 50, H(28, 40, 20));
      cushion(x + 56, 735, 130, 126, ri(0, 360), -.12); cushion(x + 210, 742, 130, 122, ri(0, 360), .06); cushion(x + 372, 735, 130, 126, ri(0, 360), .14); plant(x > 145 ? 62 : 838, 1010, 150, 18); pot(rr(700, 820), 1190, 110, 200, 1);
    },
    // حارة قديمة
    hara() {
      for (let j = 0, y = 0; y < 1080; j++) { const h = 58; for (let x = -rr(0, 70); x < SW;) { const w = rr(80, 150); rect(x, y, w, h, H(34 + rr(-7, 7), rr(24, 38), rr(60, 74))); for (let k = 0; k < 5; k++) circ(x + rr(6, w - 6), y + rr(6, h - 6), rr(1.5, 5), H(32, 25, rr(48, 62), .6)); rect(x, y + h - 5, w, 5, "rgba(60,35,10,.3)"); rect(x + w - 4, y, 4, h, "rgba(60,35,10,.26)"); rect(x, y, w, 3, "rgba(255,245,220,.3)"); x += w; } y += h; }
      const d = pick([205, 172, 140, 12]), x = rr(70, 180); box(x - 22, 540, 304, 560, 8, H(34, 26, 52)); g.beginPath(); g.moveTo(x, 1100); g.lineTo(x, 700); g.arc(x + 130, 700, 130, Math.PI, 0); g.lineTo(x + 260, 1100); g.closePath(); g.fillStyle = H(d, 52, 38); g.fill(); clip(() => { for (let i = 0; i < 6; i++) rect(x + i * 44, 560, 4, 540, "rgba(10,20,30,.28)"); for (let i = 0; i < 9; i++) line([[x + 130, 700], [x + 130 + Math.cos(Math.PI + i * Math.PI / 8) * 130, 700 + Math.sin(Math.PI + i * Math.PI / 8) * 130]], 7, H(d, 48, 28)); rect(x, 694, 260, 12, H(d, 48, 28)); for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) circ(x + 34 + i * 64, 745 + j * 52, 6, H(40, 45, 58)); }); circ(x + 152, 900, 15, H(42, 60, 44)); circ(x + 152, 900, 8, H(42, 60, 26));
      const wx = rr(500, 580), s = pick([28, 160, 210]); rect(wx - 16, 344, 292, 306, H(34, 26, 50)); rect(wx, 360, 260, 270, H(28, 45, 22)); for (let i = 0; i < 9; i++) for (let j = 0; j < 9; j++) { star(wx + 15 + i * 29, 376 + j * 30, 13, H(s, 42, 44)); circ(wx + 15 + i * 29, 376 + j * 30, 4, H(28, 45, 18)); } rect(wx + 127, 360, 7, 270, H(s, 40, 32)); rect(wx - 26, 640, 312, 22, H(34, 24, 62)); for (let i = 0; i < 4; i++) { plant(wx + 30 + i * 68, 632, 58, 16); }
      const C = () => H(rr(0, 360), rr(35, 65), rr(45, 72)); g.strokeStyle = H(30, 20, 25); g.lineWidth = 4; g.beginPath(); g.moveTo(0, 120); g.quadraticCurveTo(450, 220, 900, 100); g.stroke();
      for (let i = 0; i < 7; i++) { const a = 60 + i * 122, b = 120 + Math.sin((a) / 900 * Math.PI) * 45 + 4, c = C(), w = rr(74, 98), h = rr(100, 170); g.save(); g.translate(a, b); if (i % 3 === 1) { poly([[-w * .3, 0], [w * .3, 0], [w * .62, h * .28], [w * .4, h * .4], [w * .34, h * .33], [w * .34, h * .9], [-w * .34, h * .9], [-w * .34, h * .33], [-w * .4, h * .4], [-w * .62, h * .28]], c); rect(-w * .34, h * .5, w * .68, 14, C()); } else { rect(-w / 2, 0, w, h, c); const q = C(); if (i % 2) for (let k = 10; k < h; k += 26) rect(-w / 2, k, w, 11, q); else for (let k = 0; k < 9; k++) circ(-w / 2 + 14 + k % 3 * (w - 28) / 2, 20 + Math.floor(k / 3) * (h - 40) / 2, 9, q); } rect(-w * .3, -8, 6, 18, H(36, 50, 60)); rect(w * .24, -8, 6, 18, H(36, 50, 60)); g.restore(); }
      for (let j = 0; j < 5; j++) for (let i = -1; i < 9; i++) { const y = 1092 + j * 44, w = 112; box(i * w + (j % 2 ? 56 : 0) + 3, y + 3, w - 6, 38, 9, H(30 + rr(-6, 6), 14, rr(38, 52))); } shade(0, 1080, SW, 14, .35);
      const f = pick([325, 285, 5]); for (let i = 0; i < 130; i++) { const a = rr(0, 1), q = 900 - Math.pow(a, 1.6) * 230 + rr(-10, 60), y = 250 + rr(0, 1) * 640 * (1 - a * .5); circ(Math.min(q, 905), y * .55 + 560, rr(9, 20), i % 3 ? H(f, 62, rr(42, 66)) : H(120, 38, rr(26, 38))); }
      pot(rr(430, 480), 1130, 120, 16); pot(rr(560, 610), 1150, 150, 22); plant(rr(700, 740), 1130, 110, 14);
    },
    // سوق البهارات
    souq() {
      rect(0, 0, SW, 1000, H(26, 32, 34)); for (let j = 0; j < 18; j++) for (let i = -1; i < 11; i++) rect(i * 92 + (j % 2 ? 46 : 0) + 3, j * 56 + 3, 86, 50, H(18 + rr(-5, 5), rr(30, 44), rr(34, 46)));
      const a = pick([2, 150, 210, 38]); for (let i = 0; i < 12; i++) { const x = i * 75; g.fillStyle = i % 2 ? H(42, 50, 88) : H(a, 60, 42); g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 75, 0); g.lineTo(x + 75, 165); g.arc(x + 37.5, 165, 37.5, 0, Math.PI); g.closePath(); g.fill(); } shade(0, 0, SW, 26, .25);
      for (let i = 0; i < 5; i++) lantern(95 + i * 178 + rr(-16, 16), 250 + (i % 2) * 40, rr(62, 82), pick([36, 350, 190, 130, 275]), 90);
      for (let r = 0; r < 2; r++) { const y = 540 + r * 190; rect(20, y, 860, 20, H(28, 45, 30)); shade(20, y + 20, 860, 14, .3); for (let i = 0; i < 9; i++) { const x = 70 + i * 95, u = rr(0, 360); if (R() < .5) pot(x, y, rr(80, 112), u, R() < .3); else { box(x - 32, y - 92, 64, 92, 9, H(u, 30, 72)); rect(x - 32, y - 60, 64, 60, H(rr(5, 60), 65, rr(38, 56))); rect(x - 27, y - 104, 54, 15, H(28, 45, 34)); box(x - 22, y - 48, 44, 26, 3, H(42, 40, 88)); rect(x - 24, y - 88, 6, 80, "rgba(255,255,255,.3)"); } } }
      rect(0, 960, SW, 340, H(28, 30, 40)); for (let j = 0; j < 7; j++) for (let i = 0; i < 9; i++) rect(i * 104 + (j % 2 ? -52 : 0) + 2, 962 + j * 50, 100, 46, H(30, 20, rr(38, 48)));
      for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) { const x = 95 + i * 178 + (r ? -40 : 0), y = 985 + r * 150, u = pick([4, 14, 28, 44, 52, 78, 100, 340]); if (R() < .62) { oval(x, y + 96, 84, 20, "rgba(20,10,5,.3)"); poly([[x - 78, y + 10], [x + 78, y + 10], [x + 68, y + 98], [x - 68, y + 98]], H(36, 35, 58)); for (let k = -3; k < 4; k++) line([[x + k * 21, y + 18], [x + k * 19, y + 94]], 2, H(36, 35, 44)); poly([[x - 66, y + 6], [x, y - 74], [x + 66, y + 6]], H(u, 72, 46)); poly([[x, y - 74], [x + 66, y + 6], [x + 14, y + 6]], H(u, 72, 38)); oval(x, y + 8, 80, 17, H(36, 35, 66)); oval(x, y + 5, 66, 12, H(u, 72, 44)); } else { rect(x - 82, y + 8, 164, 88, H(30, 45, 42)); for (let k = 0; k < 14; k++) { const cx = x - 66 + k % 7 * 22, cy = y + 4 - Math.floor(k / 7) * 20; circ(cx, cy, 15, H(u, 70, 46 + k % 3 * 5)); circ(cx - 4, cy - 5, 4, H(u, 80, 74)); } for (let k = 0; k < 3; k++) { rect(x - 82, y + 14 + k * 29, 164, 21, H(30, 45, 50)); rect(x - 82, y + 32 + k * 29, 164, 3, H(30, 45, 32)); } } }
    },
    // مطبخ بلاط
    kitchen() {
      const u = pick([200, 170, 30, 225]), v = u + pick([160, 200, 30]); for (let j = 0; j < 15; j++) for (let i = 0; i < 12; i++) { const x = i * 75, y = j * 75, k = (i + j) % 2; rect(x, y, 75, 75, H(42, 32, 88 + rr(-2, 2))); if (k) { star(x + 37, y + 37, 34, H(u, 50, 42)); star(x + 37, y + 37, 20, H(v, 55, 58)); circ(x + 37, y + 37, 6, H(42, 30, 90)); } else { poly([[x + 37, y + 6], [x + 69, y + 37], [x + 37, y + 69], [x + 6, y + 37]], H(u, 38, 66)); poly([[x + 37, y + 22], [x + 53, y + 37], [x + 37, y + 53], [x + 22, y + 37]], H(v, 50, 50)); } rect(x + 73, y, 2, 75, "rgba(60,50,40,.3)"); rect(x, y + 73, 75, 2, "rgba(60,50,40,.3)"); }
      floorTiles(1080, 90, H(u, 18, 34), H(42, 26, 80));
      const c = pick([28, 160, 210, 350]); for (let r = 0; r < 2; r++) { const y = 260 + r * 180; rect(40, y, 500, 18, H(28, 42, 38)); shade(40, y + 18, 500, 12, .22); for (let i = 0; i < 6; i++) { const x = 85 + i * 82; if (i % 3 === 2) { circ(x, y - 44, 42, H(u + 20, 40, 84)); circ(x, y - 44, 30, H(v, 50, 54)); star(x, y - 44, 22, H(42, 40, 88)); } else if (i % 3) pot(x, y, rr(70, 98), rr(0, 360), R() < .4); else { box(x - 28, y - 82, 56, 82, 8, H(rr(0, 360), 45, 56)); rect(x - 22, y - 93, 44, 13, H(28, 42, 30)); box(x - 19, y - 56, 38, 24, 3, H(42, 40, 90)); } } }
      const f = pick([10, 185, 48]); box(610, 270, 250, 820, 26, "rgba(20,10,5,.25)"); box(600, 260, 250, 820, 26, H(f, 42, 62)); rect(600, 560, 250, 7, H(f, 42, 40)); box(622, 440, 15, 96, 7, H(f, 10, 86)); box(622, 590, 15, 150, 7, H(f, 10, 86)); rect(806, 276, 18, 780, "rgba(255,255,255,.18)"); for (let i = 0; i < 7; i++) { const x = rr(660, 780), y = rr(300, 960); g.save(); g.translate(x, y); g.rotate(rr(-.2, .2)); if (i % 2) rect(-24, -28, 48, 56, H(rr(0, 360), 60, 74)); else star(0, 0, 24, H(rr(0, 360), 65, 52), .6, 6); g.restore(); }
      rect(0, 780, 560, 34, H(30, 14, 72)); shade(0, 814, 560, 12, .28); rect(0, 826, 560, 264, H(c, 40, 40)); for (let i = 0; i < 4; i++) { box(12 + i * 137, 842, 124, 226, 8, H(c, 40, 34)); box(24 + i * 137, 856, 100, 198, 5, H(c, 40, 46)); circ(112 + i * 137, 950, 7, H(42, 55, 60)); } pot(rr(70, 110), 780, 130, 200, 1); for (let i = 0; i < 9; i++) circ(250 + i % 5 * 30 + (i > 4 ? 15 : 0), 762 - Math.floor(i / 5) * 26, 17, H(pick([4, 30, 50, 90]), 72, 50)); poly([[225, 768], [410, 768], [385, 782], [250, 782]], H(28, 45, 30)); plant(490, 768, 84, 16); rug(120, 1160, 560, 100, pick([355, 215, 150]));
    },
    // مكتبة وألعاب
    library() {
      const w = pick([26, 18, 34]); rect(0, 0, SW, 1080, H(w, 40, 24)); for (let r = 0; r < 6; r++) for (let k = 0; k < 3; k++) { const x = 18 + k * 294, y = 18 + r * 174, q = R(); rect(x, y, 276, 156, H(w, 38, 15)); if (q < .62) books(x, y, 276, 156); else if (q < .8) { pot(x + 60, y + 156, 110, rr(0, 360)); pot(x + 140, y + 156, 90, rr(0, 360), 1); circ(x + 220, y + 96, 44, H(205, 50, 48)); poly([[x + 195, y + 70], [x + 222, y + 66], [x + 232, y + 92], [x + 206, y + 112]], H(110, 40, 45)); rect(x + 200, y + 140, 40, 16, H(42, 50, 40)); } else { books(x, y, 150, 156); for (let i = 0; i < 6; i++) { const b = 44; rect(x + 160 + i % 2 * 50, y + 112 - Math.floor(i / 2) * 46, b, b, H(i * 62 + 10, 62, 54)); star(x + 182 + i % 2 * 50, y + 134 - Math.floor(i / 2) * 46, 14, H(44, 60, 88), .5, 5); } } shade(x, y, 276, 14, .4); rect(x - 4, y + 156, 284, 12, H(w, 40, 32)); }
      boards(1080, 220, 24, 48); shade(0, 1080, SW, 16, .3); rug(70, 1170, 480, 110, pick([215, 350, 160])); const c = pick([355, 45, 190]); box(610, 900, 240, 300, 60, "rgba(20,10,5,.3)"); box(600, 890, 240, 230, 62, H(c, 52, 46)); box(624, 912, 192, 150, 42, H(c, 52, 52)); box(580, 1040, 280, 120, 34, H(c, 52, 40)); cushion(655, 960, 124, 110, ri(0, 360), .1);
      line([[90, 1210], [250, 700]], 11, H(30, 45, 52)); line([[160, 1210], [320, 700]], 11, H(30, 45, 52)); for (let i = 0; i < 7; i++) line([[102 + i * 22, 1170 - i * 70], [172 + i * 22, 1170 - i * 70]], 10, H(30, 45, 46));
    },
    // بيت شعر
    tent() {
      const u = pick([0, 215, 150]); for (let i = 0; i < 20; i++) rect(i * 45, 0, 46, 1000, [H(u, 58, 36), H(25, 15, 15), H(40, 42, 82), H(25, 15, 15), H(u + 30, 58, 46)][i % 5]); for (let k = 0; k < 3; k++) sadu(0, 190 + k * 260, SW, 78, u + k * 14);
      for (let i = 0; i < 4; i++) { const x = i * 300 - 150; g.fillStyle = H(25, 15, 13); g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + 150, 210, x + 300, 0); g.fill(); g.strokeStyle = H(40, 60, 56); g.lineWidth = 8; g.beginPath(); g.moveTo(x, 0); g.quadraticCurveTo(x + 150, 210, x + 300, 0); g.stroke(); for (let k = 1; k < 10; k++) { const t = k / 10, a = x + 300 * t, b = 2 * t * (1 - t) * 210; line([[a, b], [a, b + 22]], 5, H(u, 58, 50)); } }
      rect(rr(180, 230), 0, 28, 1010, H(30, 42, 40)); rect(rr(670, 720), 0, 28, 1010, H(30, 42, 40)); lantern(450, 250, 110, 38, 160); rect(0, 1000, SW, 300, H(34, 42, 58)); for (let i = 0; i < 260; i++) circ(rr(0, SW), rr(1004, SH), rr(1, 4), H(34, 40, rr(44, 70), .7)); shade(0, 1000, SW, 14, .3); rug(20, 1060, 410, 200, u + 355); rug(470, 1070, 410, 190, u + 200);
      for (let i = 0; i < 6; i++) { const x = 10 + i * 148; box(x, 850, 142, 170, 22, H(u + (i % 2 ? 0 : 25), 50, 34)); sadu(x + 6, 900, 130, 60, u + i * 25); } for (let i = 0; i < 5; i++) cushion(30 + i * 172 + rr(-14, 14), 760 + rr(0, 26), 124, 112, ri(0, 360), rr(-.2, .2)); rect(300, 1130, 300, 20, H(30, 45, 32)); rect(320, 1150, 18, 60, H(30, 45, 26)); rect(560, 1150, 18, 60, H(30, 45, 26)); pot(380, 1130, 110, 0, 1); pot(480, 1130, 84, 0, 1); for (let i = 0; i < 3; i++) box(520 + i * 24, 1112, 18, 18, 5, H(42, 40, 90));
    }
  };
  const KEYS = Object.keys(L), NAME = {salon: "الصالون", hara: "الحارة", souq: "السوق", kitchen: "المطبخ", library: "المكتبة", tent: "بيت الشعر"};
  function build(k, seed, sc) {
    const v = document.createElement("canvas"); v.width = SW * sc; v.height = SH * sc; g = v.getContext("2d"); g.scale(sc, sc); R = seedR(seed); L[k]();
    // ضوء ناعم وحبيبات: حتى لا يكفي لون واحد للاختباء
    const q = g.createRadialGradient(SW * rr(.25, .75), 300, 80, SW / 2, 620, 980); q.addColorStop(0, "rgba(255,236,190,.2)"); q.addColorStop(.5, "rgba(255,236,190,0)"); q.addColorStop(1, "rgba(15,8,25,.4)"); rect(0, 0, SW, SH, q);
    const n = document.createElement("canvas"); n.width = n.height = 128; const x = n.getContext("2d"), d = x.createImageData(128, 128); for (let i = 0; i < d.data.length; i += 4) { const a = R(); d.data[i] = d.data[i + 1] = d.data[i + 2] = a > .5 ? 255 : 0; d.data[i + 3] = Math.abs(a - .5) * 34; } x.putImageData(d, 0, 0); g.fillStyle = g.createPattern(n, "repeat"); g.fillRect(0, 0, SW, SH);
    return v;
  }
  return {build, KEYS, NAME, seedR};
})();
