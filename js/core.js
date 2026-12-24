// Правила гри без малювання: рівні, колії зі стрілками, рух потяга. Перевіряється в Node.
// Дошка — смуга 1000 × 560: u — уздовж ходу потяга, v — упоперек. На вертикальному екрані
// її просто повернуто, тож правила однакові.
(function (root) {
  'use strict';
  const core = {};
  const L = core.L = 1000, W = core.W = 560;
  core.THEMES = ['meadow', 'autumn', 'winter', 'beach', 'night', 'candy'];
  core.LOCOS = [
    { id: 'steam', shape: 'steam', body: '#e63946', cab: '#c1121f', trim: '#ffd000' },
    { id: 'green', shape: 'steam', body: '#43a047', cab: '#2e7d32', trim: '#ffd000' },
    { id: 'diesel', shape: 'diesel', body: '#fb8c00', cab: '#e65100', trim: '#fff3e0' },
    { id: 'blue', shape: 'steam', body: '#1e88e5', cab: '#1565c0', trim: '#ff5a5f' },
    { id: 'fast', shape: 'fast', body: '#eceff1', cab: '#e53935', trim: '#1e88e5' },
    { id: 'violet', shape: 'steam', body: '#8e24aa', cab: '#6a1b9a', trim: '#ffb300' },
    { id: 'metro', shape: 'diesel', body: '#26a69a', cab: '#00796b', trim: '#ffeb3b' },
    { id: 'gold', shape: 'fast', body: '#ffd54f', cab: '#ef6c00', trim: '#c62828' }
  ];
  core.COLORS = [['red', '#e53935'], ['blue', '#1e88e5'], ['green', '#43a047'], ['yellow', '#fbc02d'], ['violet', '#8e24aa']];
  core.ANIMALS = [['cow', '🐮'], ['sheep', '🐑'], ['pig', '🐷'], ['chicken', '🐔'], ['rabbit', '🐰']];
  core.LETTERS = 'ОАМТНРСІКЛПЕВИДУ'.split('');
  // Слово, картинка: перша літера — підказка до станції, усе слово — вагончики.
  core.WORDS = [['КІТ', '🐱'], ['ДІМ', '🏠'], ['СИР', '🧀'], ['ЛЕВ', '🦁'], ['ПЕС', '🐶'], ['НІС', '👃'], ['МАМА', '👩'], ['ТАТО', '👨'], ['СОВА', '🦉'], ['ВОДА', '💧'], ['ВОВК', '🐺'], ['СЛОН', '🐘']];
  core.CARGO = ['🍎', '🎁', '🧸', '🥕', '⚽', '🍉', '📦', '🌻'];
  const HEAD = core.HEAD = 190;           // де стоїть носом потяг у депо
  core.LOCO = 100; core.WAGON = 79;        // довжина локомотива й вагончика разом зі зчіпкою
  const SPEED = 125;

  function rngOf(seed) { let s = (seed + 1) * 48271 % 2147483647; return function () { s = s * 16807 % 2147483647; return s / 2147483647; }; }
  core.rngOf = rngOf;
  function shuffled(list, rng) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  // Плавна колія між двома точками: виходить і приходить уздовж ходу.
  function curve(a, b) {
    const pts = [], n = 28, d = (b[0] - a[0]) * 0.5;
    for (let i = 0; i <= n; i++) {
      const t = i / n, k = 1 - t;
      pts.push([k * k * k * a[0] + 3 * k * k * t * (a[0] + d) + 3 * k * t * t * (b[0] - d) + t * t * t * b[0],
        k * k * k * a[1] + 3 * k * k * t * a[1] + 3 * k * t * t * b[1] + t * t * t * b[1]]);
    }
    return measure(pts);
  }
  function measure(pts) {
    const s = [0];
    for (let i = 1; i < pts.length; i++) s.push(s[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    return { pts: pts, s: s, len: s[s.length - 1] };
  }
  // Точка й кут на відстані s від початку ділянки.
  core.at = function (e, s) {
    let i = 1;
    s = Math.max(0, Math.min(e.len, s));
    while (i < e.s.length - 1 && e.s[i] < s) i++;
    const a = e.pts[i - 1], b = e.pts[i], k = (s - e.s[i - 1]) / (e.s[i] - e.s[i - 1] || 1);
    return { u: a[0] + (b[0] - a[0]) * k, v: a[1] + (b[1] - a[1]) * k, a: Math.atan2(b[1] - a[1], b[0] - a[0]) };
  };

  // Кнопка стрілки стоїть поруч із колією, щоб потяг її не ховав.
  core.buttonAt = function (s) { return [s.u - 30, s.v - 62]; };

  // Що написано на станціях. З рівнями видів більшає, далі вони чергуються.
  const KINDS = ['color', 'animal', 'number', 'letter', 'count', 'first', 'sum'];
  core.kindAt = function (n) { return n < KINDS.length ? KINDS[n] : KINDS[(n * 3 + 1) % KINDS.length]; };

  function signs(kind, k, rng, n) {
    if (kind === 'color') return shuffled(core.COLORS, rng).slice(0, k).map(function (c) { return { key: c[0], color: c[1] }; });
    if (kind === 'animal') return shuffled(core.ANIMALS, rng).slice(0, k).map(function (a) { return { key: a[0], pic: a[1] }; });
    if (kind === 'letter') return shuffled(core.LETTERS.slice(0, Math.min(16, 6 + n)), rng).slice(0, k).map(function (l) { return { key: l, text: l }; });
    if (kind === 'first') {
      const used = {}, out = [];
      shuffled(core.WORDS, rng).forEach(function (w) {
        if (out.length < k && !used[w[0][0]]) { used[w[0][0]] = 1; out.push({ key: w[0][0], text: w[0][0], word: w[0], pic: w[1] }); }
      });
      return out;
    }
    const max = kind === 'sum' ? Math.min(10, 5 + Math.floor(n / 7)) : Math.min(kind === 'count' ? 6 : 10, 4 + Math.floor(n / 3));
    const from = kind === 'sum' ? 2 : 1, all = [];
    for (let i = from; i <= Math.max(max, from + k - 1); i++) all.push(i);
    return shuffled(all, rng).slice(0, k).map(function (x) {
      const o = { key: String(x), text: String(x), num: x };
      if (kind === 'sum') { o.a = 1 + Math.floor(rng() * (x - 1)); o.b = x - o.a; }
      return o;
    });
  }

  core.makeLevel = function (n) {
    const rng = rngOf(n), k = n < 2 ? 2 : n < 7 ? 3 : n < 16 ? 4 : 3 + n % 3;
    const lv = { n: n, kind: core.kindAt(n), theme: core.THEMES[n % core.THEMES.length], loco: core.LOCOS[n % core.LOCOS.length], edges: [], switches: [], stations: [] };
    const gap = Math.min(190, 400 / (k - 1)), top = W / 2 - gap * (k - 1) / 2 + 12;
    const sg = signs(lv.kind, k, rng, n);
    for (let i = 0; i < k; i++) lv.stations.push({ i: i, u: 836, v: top + gap * i, sign: sg[i], served: false });

    // Дерево стрілок: кожна ділить станції на верхні й нижні.
    let depth = 0;
    (function look(a, b, d) { depth = Math.max(depth, d); if (a === b) return; const m = split(a, b); look(a, m, d + 1); look(m + 1, b, d + 1); })(0, k - 1, 0);
    function split(a, b) { return n < 4 ? a : Math.floor((a + b) / 2) - ((n + a) % 3 === 0 && b - a > 1 ? 1 : 0) < a ? a : Math.floor((a + b) / 2) - ((n + a) % 3 === 0 && b - a > 1 ? 1 : 0); }
    const step = Math.min(210, (836 - 130 - 285) / Math.max(1, depth - 1));
    const midV = function (a, b) { return (lv.stations[a].v + lv.stations[b].v) / 2; };
    const add = function (e, from, to) { e.i = lv.edges.length; e.from = from; e.to = to; lv.edges.push(e); return e.i; };
    const u0 = 285;
    function node(a, b, d) { // повертає точку й куди вона веде
      if (a === b) return { p: [lv.stations[a].u, lv.stations[a].v], to: { station: a } };
      const m = split(a, b), sw = { i: lv.switches.length, u: u0 + d * step, v: midV(a, b), outs: [], state: 0, range: [a, b], mid: m };
      lv.switches.push(sw);
      [[a, m], [m + 1, b]].forEach(function (r) {
        const c = node(r[0], r[1], d + 1);
        sw.outs.push(add(curve([sw.u, sw.v], c.p), { sw: sw.i }, c.to));
      });
      return { p: [sw.u, sw.v], to: { sw: sw.i } };
    }
    const first = node(0, k - 1, 0);
    lv.start = add(measure([[-700, first.p[1]], [0, first.p[1]], first.p]), null, first.to);
    lv.switches.forEach(function (s) { s.state = rng() < 0.5 ? 0 : 1; });

    // Рейси: кожна станція по разу. Перший завжди потребує хоч однієї перемкнутої стрілки.
    lv.trips = shuffled(lv.stations.map(function (s) { return s.i; }), rng);
    if (core.goesTo(lv) === lv.trips[0]) lv.switches[0].state = 1 - lv.switches[0].state;
    lv.cargo = shuffled(core.CARGO, rng);

    // Вагончики: по порядку, словом або за зразком кольорів.
    const bk = lv.build = n === 0 ? 'count' : ['count', 'word', 'color'][n % 3], many = Math.min(4, 2 + Math.floor(n / 4));
    if (bk === 'word') {
      const w = core.WORDS[Math.floor(n / 3) % core.WORDS.length];
      lv.word = w;
      lv.wagons = w[0].split('').map(function (c) { return { text: c }; });
    } else if (bk === 'count') {
      const from = n < 6 ? 1 : 1 + Math.floor(rng() * (11 - many));
      lv.wagons = Array.from({ length: many }, function (_, i) { return { text: String(from + i), num: from + i }; });
    } else lv.wagons = shuffled(core.COLORS, rng).slice(0, many).map(function (c) { return { key: c[0], color: c[1] }; });
    lv.wagons.forEach(function (w, i) { w.color = w.color || core.COLORS[(i + n) % core.COLORS.length][1]; });
    lv.loose = shuffled(lv.wagons.map(function (_, i) { return i; }), rng);
    if (lv.loose.every(function (x, i) { return x === i; })) lv.loose.reverse();

    // Перешкоди: одна на рейс, з п'ятого рівня.
    lv.blocks = [];
    if (n >= 4) lv.trips.forEach(function (st, t) {
      if (rng() > 0.35 + Math.min(0.4, n / 60)) return;
      const way = core.wayTo(lv, st), e = lv.edges[way[1 + Math.floor(rng() * (way.length - 1))]];
      // Подалі від кнопок стрілок, щоб палець не плутав корівку зі стрілкою.
      const spot = [0.5, 0.6, 0.42, 0.7, 0.78].map(function (k) { return e.len * k; }).filter(function (s) {
        const q = core.at(e, s);
        return s > 95 && lv.switches.every(function (w) { const b = core.buttonAt(w); return Math.hypot(b[0] - q.u, b[1] - q.v) > 112; });
      })[0];
      if (spot) lv.blocks.push({ trip: t, edge: e.i, s: spot, type: ['cow', 'log', 'sheep'][Math.floor(rng() * 3)], gone: false, t: 0 });
    });
    return lv;
  };

  // Перелік ділянок від депо до станції.
  core.wayTo = function (lv, st) {
    const way = [lv.start];
    let to = lv.edges[lv.start].to;
    while (to.sw !== undefined) {
      const s = lv.switches[to.sw], e = s.outs[st <= s.mid ? 0 : 1];
      way.push(e);
      to = lv.edges[e].to;
    }
    return way;
  };
  // Куди потяг приїде, якщо стрілок більше не чіпати.
  core.goesTo = function (lv) {
    let to = lv.edges[lv.start].to;
    while (to.sw !== undefined) { const s = lv.switches[to.sw]; to = lv.edges[s.outs[s.state]].to; }
    return to.station;
  };

  // --- рух ---
  // Стани: ready (у депо), go, block (чекає, доки приберуть перешкоду), arrive, back (здає до хибної
  // стрілки), wait (стоїть перед нею), home (повертається в депо), done.
  core.createRun = function (lv) {
    const r = { lv: lv, trip: 0, state: 'ready', route: [lv.start], s: 0, speed: 0, wrong: 0, t: 0, need: null };
    const base = core.HEAD + 700; // нуль — початок першої ділянки, вона починається за краєм
    r.s = base;
    r.length = core.LOCO + core.WAGON * lv.wagons.length;
    r.target = function () { return lv.trips[r.trip]; };
    const total = function () { return r.route.reduce(function (a, i) { return a + lv.edges[i].len; }, 0); };
    // Точка на пройденому шляху: s від початку першої ділянки.
    r.at = function (s) {
      let i = 0;
      while (i < r.route.length - 1 && s > lv.edges[r.route[i]].len) { s -= lv.edges[r.route[i]].len; i++; }
      return core.at(lv.edges[r.route[i]], s);
    };
    function startOf(k) { let a = 0; for (let i = 0; i < k; i++) a += lv.edges[r.route[i]].len; return a; }
    // Стрілка зайнята, поки по ній їде потяг: перемикати під колесами не можна.
    r.busy = function (sw) {
      for (let i = 1; i < r.route.length; i++) {
        if (lv.edges[r.route[i]].from.sw === sw) { const at = startOf(i); return r.s > at - 6 && r.s - r.length < at + 26; }
      }
      return false;
    };
    r.toggle = function (sw) {
      if (r.busy(sw)) return false;
      lv.switches[sw].state = 1 - lv.switches[sw].state;
      return true;
    };
    r.go = function () { if (r.state !== 'ready') return false; r.state = 'go'; r.t = 0; return true; };
    // Перешкода з'являється, коли потяг уже на тій колії: інакше вона підказувала б дорогу.
    r.block = function () { return r.route.length < 2 ? null : lv.blocks.filter(function (b) { return b.trip === r.trip && !b.gone && r.route[r.route.length - 1] === b.edge; })[0] || null; };
    r.clear = function (b) { b.gone = true; b.t = 0; if (r.state === 'block') { r.state = 'go'; r.t = 0; } };
    // Стрілки на правильному шляху, які зараз дивляться не туди (попереду потяга).
    r.wrongSwitches = function () {
      if (r.trip >= lv.trips.length) return [];
      return core.wayTo(lv, r.target()).slice(1).map(function (e) { return lv.edges[e].from.sw; }).filter(function (i) {
        const s = lv.switches[i];
        return s.state !== (r.target() <= s.mid ? 0 : 1) && !r.busy(i);
      });
    };

    // Повертає подію: null, 'block', 'arrive', 'wrong', 'wait', 'resume', 'home', 'done'.
    r.update = function (dt) {
      r.t += dt;
      const slow = lv.n < 3 ? 0.8 : 1, want = r.state === 'go' ? SPEED * slow : r.state === 'back' ? -SPEED * 1.7 : r.state === 'home' ? -SPEED * 3 : 0;
      r.speed += Math.max(-420 * dt, Math.min(420 * dt, want - r.speed));
      if (r.state === 'wait') {
        r.speed = 0;
        const s = lv.switches[r.need];
        if (s.state === (r.target() <= s.mid ? 0 : 1)) { r.state = 'go'; r.t = 0; return 'resume'; }
        return null;
      }
      if (r.state === 'go') {
        const b = r.block(), last = lv.edges[r.route[r.route.length - 1]];
        if (b && last.i === b.edge) {
          const stop = startOf(r.route.length - 1) + b.s - 70;
          if (r.s + r.speed * dt >= stop) { r.s = stop; r.speed = 0; r.state = 'block'; r.t = 0; return 'block'; }
        }
        r.s += r.speed * dt;
        const end = total();
        if (r.s >= end) {
          if (last.to.sw !== undefined) { r.route.push(lv.switches[last.to.sw].outs[lv.switches[last.to.sw].state]); return null; }
          r.s = end; r.speed = 0; r.t = 0;
          if (last.to.station === r.target()) { r.state = 'arrive'; lv.stations[last.to.station].served = true; return 'arrive'; }
          // Перша стрілка, що завела не туди.
          const way = core.wayTo(lv, r.target());
          let k = 1;
          while (r.route[k] === way[k]) k++;
          r.need = lv.edges[r.route[k]].from.sw;
          r.backTo = startOf(k) - 46;
          r.wrong++;
          r.state = 'turn';
          return 'wrong';
        }
        return null;
      }
      if (r.state === 'turn') { if (r.t > 1.6) { r.state = 'back'; r.t = 0; } return null; }
      if (r.state === 'back') {
        r.s += r.speed * dt;
        trim();
        if (r.s <= r.backTo) { r.s = r.backTo; r.speed = 0; trim(); r.state = 'wait'; r.t = 0; return 'wait'; }
        return null;
      }
      if (r.state === 'home') {
        r.s += r.speed * dt;
        trim();
        if (r.s <= base) {
          r.s = base; r.speed = 0; r.route = [lv.start]; r.trip++; r.wrong = 0; r.t = 0;
          if (r.trip >= lv.trips.length) { r.state = 'done'; return 'done'; }
          r.state = 'ready';
          return 'home';
        }
      }
      return null;
    };
    function trim() { while (r.route.length > 1 && r.s < startOf(r.route.length - 1)) r.route.pop(); }
    r.leave = function () { if (r.state === 'arrive') { r.state = 'home'; r.t = 0; } };
    return r;
  };

  // --- прогрес ---
  core.load = function (str) {
    const p = { level: 0, stars: 0 };
    try {
      const d = JSON.parse(str) || {};
      Object.keys(p).forEach(function (k) { if (typeof d[k] === 'number' && d[k] >= 0 && d[k] < 1e6) p[k] = Math.floor(d[k]); });
    } catch (e) { /* зіпсоване збереження — починаємо спочатку */ }
    return p;
  };
  // Дві вкладки: беремо більше з обох.
  core.merge = function (p, str) {
    const q = core.load(str);
    Object.keys(p).forEach(function (k) { p[k] = Math.max(p[k], q[k]); });
    return p;
  };

  root.core = core;
  if (typeof module !== 'undefined' && module.exports) module.exports = core;
})(typeof window !== 'undefined' ? (window.RG = window.RG || {}) : {});
