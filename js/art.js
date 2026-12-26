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
    if (g.who) { art.pic(root.core.WHO[g.who][0], g.num > 9 ? -33 : -27, 7, g.num > 9 ? 42 : 48); art.text(String(g.num), 29, 8, g.num > 9 ? 36 : 48, '#1d3557'); }
    else if (g.text) art.text(g.text, 0, 8, 56, '#1d3557');
    else { box(-15, 2, 30, 33, 5, roof); box(-w / 2 + 9, 6, 20, 20, 4, '#90caf9'); box(w / 2 - 29, 6, 20, 20, 4, '#90caf9'); }
    if (s.served) { dot(w / 2 - 2, -h / 2 + 2, 15, '#43a047'); c.beginPath(); c.moveTo(w / 2 - 9, -h / 2 + 2); c.lineTo(w / 2 - 4, -h / 2 + 8); c.lineTo(w / 2 + 6, -h / 2 - 5); c.strokeStyle = '#fff'; c.lineWidth = 5; c.lineCap = 'round'; c.stroke(); }
  };
  root.art = art;
})(window.RG = window.RG || {});
