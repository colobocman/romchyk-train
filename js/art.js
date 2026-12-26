// Малюнки: дерев'яна іграшкова залізниця згори й паровози збоку.
(function (root) {
  'use strict';
  const art = {};
  let c = null;
  art.use = function (ctx) { c = ctx; };
  function rr(x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  }
  art.rr = rr;
  const box = art.box = function (x, y, w, h, r, fill, edge, lw) { rr(x, y, w, h, r); c.fillStyle = fill; c.fill(); if (edge) { c.strokeStyle = edge; c.lineWidth = lw || 4; c.stroke(); } };
  const dot = art.dot = function (x, y, r, fill) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = fill; c.fill(); };
  art.text = function (str, x, y, size, fill, edge) {
    c.font = '900 ' + size + 'px ui-rounded, "Arial Rounded MT Bold", system-ui, sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    if (edge) { c.lineJoin = 'round'; c.lineWidth = size * 0.2; c.strokeStyle = edge; c.strokeText(str, x, y); }
    c.fillStyle = fill; c.fillText(str, x, y);
  };
  art.pic = function (str, x, y, size) { c.font = size + 'px system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#000'; c.fillText(str, x, y); };
  art.star = function (x, y, r) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.48 : r; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.closePath(); };

  // Звірок спереду: стоїть у (0, 0), заввишки близько 100. Тіло, вуха й очі свої в кожного.
  // o: blink — очі заплющені, happy — радіє, arm 0…1 — лапки вгору, look — куди дивиться.
  const oval = function (x, y, rx, ry, color, rot) { c.beginPath(); c.ellipse(x, y, rx, ry, rot || 0, 0, 7); c.fillStyle = color; c.fill(); };
  const spike = function (x, y, w, h, color) { c.beginPath(); c.moveTo(x - w, y); c.lineTo(x, y - h); c.lineTo(x + w, y); c.closePath(); c.fillStyle = color; c.fill(); };
  const arc = function (x, y, r, from, to, w, color) { c.beginPath(); c.arc(x, y, r, from, to); c.strokeStyle = color; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); };
  const EARS = {
    long: function (k) { [-1, 1].forEach(function (d) { oval(d * 15, -106, 9, 28, k.body, d * 0.14); oval(d * 15, -104, 4.5, 19, k.belly, d * 0.14); }); },
    round: function (k) { [-1, 1].forEach(function (d) { oval(d * 27, -84, 13, 13, k.body); oval(d * 27, -84, 7, 7, k.belly); }); },
    point: function (k) { [-1, 1].forEach(function (d) { c.save(); c.translate(d * 22, -76); c.rotate(d * 0.25); spike(0, 0, 13, 30, k.body); spike(0, -3, 7, 17, k.belly); c.restore(); }); },
    side: function (k) { [-1, 1].forEach(function (d) { oval(d * 38, -60, 12, 13, k.body); oval(d * 38, -60, 6, 7, k.belly); }); },
    horns: function (k) { [-1, 1].forEach(function (d) { c.beginPath(); c.moveTo(d * 12, -84); c.lineTo(d * 20, -108); c.strokeStyle = k.body; c.lineWidth = 5; c.lineCap = 'round'; c.stroke(); art.dot(d * 20, -110, 7, k.nose); }); },
    tuft: function (k) { [-0.5, 0, 0.5].forEach(function (a) { oval(a * 18, -94, 4, 11, k.body, a); }); },
    bulbs: function (k) { [-1, 1].forEach(function (d) { oval(d * 17, -84, 15, 15, k.body); }); },
    spikes: function (k) { c.beginPath(); for (let i = 0; i <= 18; i++) { const a = Math.PI * (1 + i / 18), r = i % 2 ? 58 : 44; c.lineTo(Math.cos(a) * r * 0.95, -44 + Math.sin(a) * r); } c.lineTo(42, -14); c.lineTo(-42, -14); c.closePath(); c.fillStyle = k.nose; c.fill(); }
  };
  // Те, за чим упізнаємо корівку, овечку, поросятко, курочку й бабусю: back — за тілом, face — на ньому.
  const LOOKS = {
    cow: { back: function () { [-1, 1].forEach(function (d) { oval(d * 17, -92, 5, 13, '#e8d5a3', d * 0.5); oval(d * 38, -74, 13, 8, '#4e4a48', d * 0.3); }); }, face: function () { oval(-24, -66, 12, 16, '#4e4a48', 0.5); oval(27, -24, 9, 14, '#4e4a48', -0.3); oval(0, -43, 20, 12, '#f8bbd0'); oval(-7, -46, 2, 3, '#ad6a80'); oval(7, -46, 2, 3, '#ad6a80'); } },
    sheep: { back: function (k) { for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; art.dot(Math.cos(a) * 36, -46 + Math.sin(a) * 38, 13, k.body); } [-1, 1].forEach(function (d) { oval(d * 40, -62, 13, 7, '#6d5a52', d * 0.4); }); }, face: function (k) { oval(0, -54, 27, 24, '#f3dfcf'); [-16, 0, 16].forEach(function (x) { art.dot(x, -80 - (x ? 0 : 4), 12, k.body); }); } },
    pig: { back: function (k) { [-1, 1].forEach(function (d) { c.save(); c.translate(d * 24, -76); c.rotate(d * 0.5); spike(0, 0, 13, 22, k.body); spike(0, -3, 7, 12, '#f06292'); c.restore(); }); }, face: function () { oval(0, -48, 13, 9, '#f06292'); oval(-4.5, -48, 2.4, 4, '#ad1457'); oval(4.5, -48, 2.4, 4, '#ad1457'); } },
    hen: { back: function () { [-11, 0, 11].forEach(function (x) { art.dot(x, -90 - (x ? 0 : 5), 9, '#e53935'); }); }, face: function () { oval(0, -33, 5, 8, '#e53935'); } },
    baba: { back: function (k) { art.dot(0, -98, 15, k.hair); oval(0, -62, 42, 36, k.hair); }, face: function (k) { oval(0, -88, 25, 9, k.hair); c.beginPath(); c.ellipse(0, -46, 38, 43, 0, 0.14 * Math.PI, 0.86 * Math.PI); c.closePath(); c.fillStyle = '#7e57c2'; c.fill(); [-14, 14].forEach(function (x) { arc(x, -58, 12.5, 0, 7, 2.5, '#6d4c41'); }); } }
  };
  art.critter = function (k, o) {
    const up = k.ears === 'bulbs' ? 26 : 0, eye = k.eye || 9.5;
    oval(0, o.lift || 0, 40 - (o.lift || 0) * 0.3, 8, 'rgba(0,0,0,.16)'); // тінь лишається на землі
    if (k.ears) EARS[k.ears](k);
    if (k.looks) LOOKS[k.looks].back(k);
    if (k.legs) [-27, -9, 9, 27].forEach(function (x, i) { oval(x, -8 + Math.sin(o.t * 3 + i) * 1.5, 10, 13, k.body); });
    else [-1, 1].forEach(function (d) { oval(d * 17, -4, 13, 7, k.foot || k.body); });
    if (k.tail) { c.save(); c.translate(32, -18); c.rotate(-0.5 + Math.sin(o.t * (o.happy ? 14 : 3)) * 0.18); oval(16, -10, 11, 24, k.body, 0.7); oval(26, -22, 7, 9, k.belly, 0.7); c.restore(); }
    oval(0, -46, 38, 43, k.body);
    oval(0, -30, 25, 25, k.belly);
    if (k.looks) LOOKS[k.looks].face(k);
    [-1, 1].forEach(function (d) { // лапки, а в краба — клешні
      c.save(); c.translate(d * 33, -46); c.rotate(-d * (0.35 + o.arm * 1.9 + (o.happy ? Math.sin(o.t * 16) * 0.25 : 0)));
      oval(d * 2, 13, 8, 17, k.arm || k.body);
      if (k.claws) { art.dot(d * 2, 32, 13, k.body); spike(d * 2, 48, 5, 14, k.belly); }
      c.restore();
    });
    [-1, 1].forEach(function (d) {
      const x = d * (up ? 17 : 14), y = -58 - up;
      if (o.happy) arc(x, y + 3, 7, Math.PI * 1.1, Math.PI * 1.9, 4, '#263238');
      else if (o.blink) arc(x, y - 3, 7, Math.PI * 0.15, Math.PI * 0.85, 4, '#263238');
      else { art.dot(x, y, eye, '#fff'); art.dot(x + o.look[0] * 3, y + o.look[1] * 3, eye * 0.58, '#263238'); art.dot(x + o.look[0] * 3 - 2, y + o.look[1] * 3 - 2, eye * 0.2, '#fff'); }
      oval(d * 25, -44, o.chew ? 8 : 6, o.chew ? 6 : 4, 'rgba(255,110,130,.5)');
    });
    const bite = o.chew ? Math.abs(Math.sin(o.t * 13)) : 0, low = k.mouth || 0; // жує
    if (k.beak) {
      if (bite) { c.beginPath(); c.moveTo(-7, -47); c.lineTo(7, -47); c.lineTo(0, -37 + bite * 8); c.closePath(); c.fillStyle = '#c62828'; c.fill(); }
      c.beginPath(); c.moveTo(-9, -50 - bite * 2); c.lineTo(9, -50 - bite * 2); c.lineTo(0, -38 - bite * 3); c.closePath(); c.fillStyle = k.beak; c.fill();
    }
    else {
      if (k.nose && !k.legs) oval(0, -49, 5, 3.6, k.ears === 'spikes' || k.ears === 'horns' ? '#263238' : k.nose);
      if (o.chew) oval(0, -39 + low, 9 - bite * 2, 2.5 + bite * 6, '#8e2430');
      else if (o.happy) { c.beginPath(); c.arc(0, -43 + low, 9, 0, Math.PI); c.closePath(); c.fillStyle = '#8e2430'; c.fill(); } else arc(0, -47 + low, 8, Math.PI * 0.2, Math.PI * 0.8, 3, '#263238');
    }
  };

  // Колія: дошка з двома жолобками, як у дерев'яної залізниці.
  function path(pts, off) {
    c.beginPath();
    pts.forEach(function (p, i) {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const x = p[0] - (b[1] - a[1]) / d * off, y = p[1] + (b[0] - a[0]) / d * off;
      if (i) c.lineTo(x, y); else c.moveTo(x, y);
    });
  }
  function line(pts, off, color, w) { path(pts, off); c.strokeStyle = color; c.lineWidth = w; c.lineCap = 'butt'; c.lineJoin = 'round'; c.stroke(); }
  art.shadow = function (pts) { c.save(); c.translate(0, 6); line(pts, 0, 'rgba(0,0,0,.18)', 58); c.restore(); };
  art.wood = function (pts) { line(pts, 0, '#9a6430', 58); line(pts, 0, '#dcab6b', 50); };
  art.grooves = function (pts) {
    line(pts, 0, 'rgba(255,240,205,.35)', 9);
    [-14, 14].forEach(function (o) { line(pts, o, '#a8743d', 6); line(pts, o + 1.4, '#7d5226', 2.4); });
  };

  // Потяг згори: носом уздовж +x, центр у (0, 0).
  art.locoTop = function (k, t, glow) {
    const len = 78, w = 42;
    if (glow) { // фари вночі
      const g = c.createRadialGradient(len / 2, 0, 5, len / 2 + 70, 0, 120);
      g.addColorStop(0, 'rgba(255,240,150,.75)'); g.addColorStop(1, 'rgba(255,240,150,0)');
      c.fillStyle = g; c.beginPath(); c.moveTo(len / 2 - 4, 0); c.lineTo(len / 2 + 180, -72); c.lineTo(len / 2 + 180, 72); c.closePath(); c.fill();
    }
    box(-len / 2 + 2, -w / 2 + 5, len, w, 12, 'rgba(0,0,0,.2)');
    [-20, 14].forEach(function (x) { box(x - 9, -w / 2 - 4, 18, w + 8, 4, '#37474f'); });
    if (k.shape === 'fast') {
      c.beginPath(); c.moveTo(-len / 2, -w / 2); c.lineTo(8, -w / 2); c.quadraticCurveTo(len / 2 + 8, -w / 2 + 4, len / 2 + 8, 0); c.quadraticCurveTo(len / 2 + 8, w / 2 - 4, 8, w / 2); c.lineTo(-len / 2, w / 2); c.closePath();
      c.fillStyle = k.body; c.fill(); c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = 3; c.stroke();
      box(-len / 2 + 4, -5, 48, 10, 5, k.trim);
      box(-len / 2, -w / 2, 13, w, 5, k.cab);
    } else {
      box(-len / 2, -w / 2, len, w, k.shape === 'diesel' ? 10 : 14, k.body, 'rgba(0,0,0,.25)', 3);
      box(-len / 2, -w / 2 - 2, 30, w + 4, 8, k.cab);
      box(-len / 2 + 5, -w / 2 + 5, 20, w - 10, 5, 'rgba(255,255,255,.22)');
      if (k.shape === 'steam') { dot(14, 0, 11, '#37474f'); dot(14, 0, 6.5, '#11181c'); box(-5, -w / 2, 5, w, 0, k.trim); } // труба
      else { box(-4, -11, 32, 22, 6, k.trim); [2, 10, 18].forEach(function (x) { box(x, -8, 4, 16, 2, 'rgba(0,0,0,.25)'); }); }
    }
    if (k.extra === 'ears') { tri([-30, -23, -22, -36, -12, -23], k.cab); tri([-30, 23, -22, 36, -12, 23], k.cab); }
    if (k.extra === 'spikes') [-30, -14, 2, 18].forEach(function (x) { tri([x - 7, -5, x + 9, 0, x - 7, 5], '#2e7d32'); });
    if (k.extra === 'fins') { tri([-38, -20, -46, -38, -12, -20], k.trim); tri([-38, 20, -46, 38, -12, 20], k.trim); }
    if (k.extra === 'wings') [-1, 1].forEach(function (d) { c.beginPath(); c.ellipse(-4, d * 26, 17, 10, d * -0.4, 0, 7); c.fillStyle = 'rgba(225,245,254,.92)'; c.fill(); });
    if (k.extra === 'lamp') { const on = Math.sin(t * 8) > 0; dot(-2, -7, 6, on ? '#ff1744' : '#7f1d1d'); dot(-2, 7, 6, on ? '#0d47a1' : '#448aff'); }
    if (k.extra === 'horn') tri([22, -5, 44, 0, 22, 5], '#ffd54f');
    [-10, 10].forEach(function (y) { dot(len / 2 - 9, y, 8, '#fff'); dot(len / 2 - 6, y, 4, '#1d3557'); }); // очі дивляться вперед
    dot(len / 2 + 2, 0, 5, '#ffe066');
  };
  art.wagonTop = function (color) {
    box(-29, -14, 60, 40, 9, 'rgba(0,0,0,.2)');
    [-16, 16].forEach(function (x) { box(x - 7, -23, 14, 46, 3, '#37474f'); });
    box(-29, -19, 58, 38, 9, color, 'rgba(0,0,0,.25)', 3);
    box(-22, -13, 44, 26, 6, 'rgba(255,255,255,.35)');
  };

  // Збоку: низ коліс на y = 0, ніс ліворуч (щоб слово на вагончиках читалось зліва направо).
  function wheel(x, y, r, spin) {
    dot(x, y, r, '#263238'); dot(x, y, r * 0.55, '#b0bec5');
    c.strokeStyle = '#546e7a'; c.lineWidth = 3;
    for (let i = 0; i < 3; i++) { const a = spin + i * 2.094; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.5); c.stroke(); }
  }
  function tri(a, fill) { c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(a[2], a[3]); c.lineTo(a[4], a[5]); c.closePath(); c.fillStyle = fill; c.fill(); }
  // Вуха, гребінь, крила: кожен новий паровоз має характер.
  function extraSide(k, t) {
    if (k.extra === 'ears') { tri([18, -102, 26, -128, 40, -102], k.cab); tri([48, -102, 62, -128, 70, -102], k.cab); tri([24, -104, 28, -118, 35, -104], '#ffccbc'); tri([54, -104, 61, -118, 65, -104], '#ffccbc'); c.strokeStyle = '#5d4037'; c.lineWidth = 2; [-3, 3].forEach(function (d) { c.beginPath(); c.moveTo(-58, -44 + d); c.lineTo(-80, -46 + d * 2.4); c.stroke(); }); }
    if (k.extra === 'spikes') { [-34, -12, 10, 32, 54].forEach(function (x) { tri([x - 12, -84, x, -106, x + 12, -84], k.trim); }); tri([68, -60, 94, -78, 70, -34], k.body); }
    if (k.extra === 'fins') { tri([30, -86, 66, -116, 68, -86], k.trim); tri([44, -34, 74, -8, 72, -40], k.trim); const f = 14 + Math.sin(t * 20) * 6; tri([70, -72, 82 + f, -56, 70, -40], '#ff9800'); tri([70, -64, 74 + f * 0.6, -56, 70, -48], '#ffeb3b'); }
    if (k.extra === 'wings') { const w = Math.sin(t * 18) * 0.25; [0, 1].forEach(function (i) { c.save(); c.translate(-14 + i * 14, -72); c.rotate(-0.5 + i * 0.7 + w); c.beginPath(); c.ellipse(0, -20, 11, 23, 0, 0, 7); c.fillStyle = 'rgba(225,245,254,.92)'; c.fill(); c.strokeStyle = '#90a4ae'; c.lineWidth = 2; c.stroke(); c.restore(); }); }
    if (k.extra === 'lamp') { box(-32, -98, 30, 14, 5, '#cfd8dc'); const on = Math.sin(t * 8) > 0; dot(-25, -100, 7, on ? '#ff1744' : '#7f1d1d'); dot(-10, -100, 7, on ? '#0d47a1' : '#448aff'); }
    if (k.extra === 'horn') { tri([-26, -66, -20, -100, -12, -66], '#ffd54f'); ['#ef5350', '#ffca28', '#66bb6a', '#42a5f5'].forEach(function (q, i) { c.beginPath(); c.arc(76, -62 + i * 9, 13, -1.6, 1.2); c.strokeStyle = q; c.lineWidth = 6; c.stroke(); }); }
  }
  art.locoSide = function (k, spin, t) {
    if (k.shape === 'steam') {
      box(20, -96, 48, 60, 9, k.cab); box(28, -88, 32, 26, 6, '#bde0fe');
      [37, 51].forEach(function (x) { dot(x, -75, 7, '#fff'); dot(x - 2, -75, 3.6, '#1d3557'); });
      box(-62, -66, 100, 46, 14, k.body); box(-30, -66, 7, 46, 0, k.trim); box(2, -66, 7, 46, 0, k.trim);
      box(14, -102, 60, 10, 5, k.trim);
      box(-52, -96, 19, 34, 5, '#37474f'); box(-58, -102, 31, 11, 5, k.trim);
      c.beginPath(); c.arc(-6, -66, 13, Math.PI, 0); c.fillStyle = k.cab; c.fill();
    } else if (k.shape === 'diesel') {
      box(-66, -84, 136, 64, 14, k.body); box(-66, -44, 136, 12, 0, k.trim);
      box(-58, -78, 44, 28, 8, '#bde0fe');
      [-46, -28].forEach(function (x) { dot(x, -64, 8, '#fff'); dot(x - 2, -64, 4, '#1d3557'); });
      [10, 34].forEach(function (x) { box(x, -76, 18, 22, 5, '#bde0fe'); });
      box(20, -94, 34, 11, 4, k.cab);
    } else {
      c.beginPath(); c.moveTo(70, -86); c.lineTo(-10, -86); c.quadraticCurveTo(-60, -82, -84, -30); c.quadraticCurveTo(-86, -20, -76, -20); c.lineTo(70, -20); c.closePath(); c.fillStyle = k.body; c.fill(); c.strokeStyle = 'rgba(0,0,0,.18)'; c.lineWidth = 3; c.stroke();
      c.beginPath(); c.moveTo(70, -46); c.lineTo(-76, -46); c.lineTo(-83, -34); c.lineTo(70, -34); c.closePath(); c.fillStyle = k.cab; c.fill();
      c.beginPath(); c.moveTo(-8, -78); c.lineTo(20, -78); c.lineTo(20, -52); c.lineTo(-52, -52); c.quadraticCurveTo(-36, -74, -8, -78); c.fillStyle = '#bde0fe'; c.fill();
      [-26, -6].forEach(function (x) { dot(x, -62, 7, '#fff'); dot(x - 2, -62, 3.6, '#1d3557'); });
      [34, 52].forEach(function (x) { box(x, -76, 13, 20, 4, '#bde0fe'); });
    }
    if (k.extra) extraSide(k, t);
    c.beginPath(); c.arc(-56, -34, 9, 1.4, 2.9); c.strokeStyle = 'rgba(60,0,0,.55)'; c.lineWidth = 4; c.lineCap = 'round'; c.stroke();
    dot(k.shape === 'fast' ? -76 : -64, k.shape === 'fast' ? -28 : -48, 7, '#ffe066');
    if (k.shape !== 'fast') { c.beginPath(); c.moveTo(-62, -20); c.lineTo(-82, -2); c.lineTo(-58, -2); c.closePath(); c.fillStyle = '#90a4ae'; c.fill(); }
    c.strokeStyle = '#455a64'; c.lineWidth = 6; c.beginPath(); c.moveTo(68, -20); c.lineTo(90, -20); c.stroke();
    wheel(-40, -13, 13, -spin); wheel(-10, -13, 13, -spin); wheel(38, -19, 19, -spin * 0.7);
  };
  art.wagonSide = function (w, spin, ghost, size) {
    if (ghost) { rr(-46, -68, 92, 50, 10); c.fillStyle = 'rgba(255,255,255,.72)'; c.fill(); c.setLineDash([9, 8]); c.strokeStyle = w && w.ghostColor || '#78909c'; c.lineWidth = 5; c.stroke(); c.setLineDash([]); if (w && w.text) art.text(w.text, 0, -42, 38, 'rgba(55,71,79,.62)'); return; }
    c.strokeStyle = '#455a64'; c.lineWidth = 6; c.beginPath(); c.moveTo(-58, -20); c.lineTo(58, -20); c.stroke();
    box(-46, -70, 92, 52, 10, w.color, 'rgba(0,0,0,.22)', 3);
    if (w.text) { dot(0, -44, 23, '#fff'); art.text(w.text, 0, -42, size || 36, '#263238'); }
    else { art.star(0, -44, 17); c.fillStyle = 'rgba(255,255,255,.85)'; c.fill(); }
    wheel(-25, -11, 11, -spin); wheel(25, -11, 11, -spin);
  };

  // Відкритий вагончик під вантаж: предмети лежать згори, на борту — скільки їх.
  art.wagonOpen = function (color, w, pitch, spin, label) {
    c.strokeStyle = '#455a64'; c.lineWidth = 6; c.beginPath(); c.moveTo(-pitch / 2, -20); c.lineTo(pitch / 2, -20); c.stroke();
    box(-w / 2, -58, w, 40, 9, color, 'rgba(0,0,0,.22)', 3);
    box(-w / 2 - 5, -63, w + 10, 10, 5, color, 'rgba(0,0,0,.22)', 3);
    dot(0, -37, 19, '#fff'); art.text(label, 0, -35, 32, '#263238');
    wheel(-w / 2 + 20, -11, 11, -spin); wheel(w / 2 - 20, -11, 11, -spin);
  };

  // Станція: будиночок. Для вантажу — хто живе і скільки замовив, інакше літера чи колір.
  art.station = function (s, aim) {
    const w = 116, h = 62, g = s.sign, roof = g.color ? g.color[1] : '#e57373';
    box(-w / 2 - 4, h / 2 + 2, w + 8, 12, 5, '#b0bec5');
    box(-w / 2, -h / 2 + 4, w, h, 6, '#fff8e7', aim ? '#fb8c00' : 'rgba(0,0,0,.18)', aim ? 5 : 3);
    c.beginPath(); c.moveTo(-w / 2 - 8, -h / 2 + 7); c.lineTo(0, -h / 2 - 27); c.lineTo(w / 2 + 8, -h / 2 + 7); c.closePath(); c.fillStyle = roof; c.fill(); c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 3; c.stroke();
    if (g.who && !g.num) art.pic(root.core.WHO[g.who][0], 0, 7, 56); // тут хтось живе
    else if (g.who) { art.pic(root.core.WHO[g.who][0], g.num > 9 ? -33 : -27, 7, g.num > 9 ? 42 : 48); art.text(String(g.num), 29, 8, g.num > 9 ? 36 : 48, '#1d3557'); }
    else if (g.pic) { art.pic(g.pic, -27, 7, 48); art.text(String(g.num), 29, 8, 48, '#1d3557'); } // скільки пасажирів чекає
    else if (g.text) art.text(g.text, 0, 8, 56, '#1d3557');
    else { box(-15, 2, 30, 33, 5, roof); box(-w / 2 + 9, 6, 20, 20, 4, '#90caf9'); box(w / 2 - 29, 6, 20, 20, 4, '#90caf9'); }
    if (s.served) { dot(w / 2 - 2, -h / 2 + 2, 15, '#43a047'); c.beginPath(); c.moveTo(w / 2 - 9, -h / 2 + 2); c.lineTo(w / 2 - 4, -h / 2 + 8); c.lineTo(w / 2 + 6, -h / 2 - 5); c.strokeStyle = '#fff'; c.lineWidth = 5; c.lineCap = 'round'; c.stroke(); }
  };
  // --- дорогою ---
  art.bridge = function (x, y, a) { // поруччя над річкою, уздовж колії
    c.save(); c.translate(x, y); c.rotate(a);
    [-31, 31].forEach(function (o) { box(-58, o - 5, 116, 10, 5, '#c1440e', '#7f2a06', 2); [-46, 0, 46].forEach(function (q) { dot(q, o, 7, '#ffd54f'); }); });
    c.restore();
  };
  art.portal = function (x, y, a) { // вхід у тунель
    c.save(); c.translate(x, y); c.rotate(a);
    box(-13, -38, 26, 76, 10, '#78909c', '#455a64', 4); box(-8, -27, 16, 54, 8, '#263238');
    c.restore();
  };
  art.hill = function (x, y, color, pic) {
    c.beginPath(); c.ellipse(x, y + 6, 60, 58, 0, 0, 7); c.fillStyle = 'rgba(0,0,0,.2)'; c.fill();
    c.beginPath(); c.ellipse(x, y, 56, 54, 0, 0, 7); c.fillStyle = color; c.fill(); c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 4; c.stroke();
    c.beginPath(); c.ellipse(x - 8, y - 12, 32, 26, 0, 0, 7); c.fillStyle = 'rgba(255,255,255,.22)'; c.fill();
    art.pic(pic, x - 16, y - 14, 34); art.pic(pic, x + 20, y + 12, 28);
  };
  art.drawbridge = function (k) { // k: 0 — розведено, 1 — опущено
    if (k >= 1) return;
    box(-34, -27, 68, 54, 0, '#4aa3d8');
    [-1, 1].forEach(function (d) {
      c.save(); c.translate(d * 38, 0); c.scale(0.35 + 0.65 * k, 1);
      box(d < 0 ? 0 : -38, -28, 38, 56, 4, '#dcab6b', '#9a6430', 4); c.restore();
      box(d * 40 - 5, -36, 10, 72, 4, '#e53935', '#fff', 3);
    });
  };
  art.light = function (green, t) { // світлофор поруч із колією
    dot(0, 4, 46, 'rgba(0,0,0,.18)'); box(-26, -46, 52, 92, 20, '#37474f', '#fff', 5);
    const on = 0.75 + Math.sin(t * 7) * 0.25;
    c.globalAlpha = green ? 0.25 : on; dot(0, -20, 17, '#ff1744'); c.globalAlpha = green ? 1 : 0.25; dot(0, 20, 17, '#00e676'); c.globalAlpha = 1;
  };
  art.heap = function (color, pic) {
    dot(0, 8, 50, 'rgba(0,0,0,.15)');
    [[-24, 10, 26], [24, 10, 26], [0, 16, 28], [-10, -10, 28], [14, -8, 24]].forEach(function (q) { dot(q[0], q[1], q[2], color); });
    [[-20, 0], [18, 8], [2, -16]].forEach(function (q) { art.pic(pic, q[0], q[1], 24); });
  };
  art.balloon = function (x, y, r, color) {
    c.beginPath(); c.moveTo(x, y + r); c.quadraticCurveTo(x + r * 0.3, y + r * 1.5, x, y + r * 1.9); c.strokeStyle = 'rgba(80,80,80,.6)'; c.lineWidth = Math.max(2, r * 0.06); c.stroke();
    c.beginPath(); c.moveTo(x, y + r * 0.98); c.lineTo(x - r * 0.16, y + r * 1.2); c.lineTo(x + r * 0.16, y + r * 1.2); c.closePath(); c.fillStyle = color; c.fill();
    c.beginPath(); c.ellipse(x, y, r * 0.86, r, 0, 0, 7); c.fillStyle = color; c.fill(); c.strokeStyle = 'rgba(0,0,0,.15)'; c.lineWidth = Math.max(2, r * 0.06); c.stroke();
    c.beginPath(); c.ellipse(x - r * 0.3, y - r * 0.4, r * 0.16, r * 0.28, 0.5, 0, 7); c.fillStyle = 'rgba(255,255,255,.65)'; c.fill();
  };
  root.art = art;
})(window.RG = window.RG || {});
