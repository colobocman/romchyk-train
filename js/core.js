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
  // Слово, картинка й ключ запису, якщо це не «Слово!».
  core.WORDS = [['СОВА', '🦉'], ['ВОДА', '💧'], ['ВОВК', '🐺'], ['СЛОН', '🐘'], ['ЛІТАК', '✈️'], ['КАВУН', '🍉'], ['ЛИМОН', '🍋'], ['АКУЛА', '🦈'],
    ['ПЕСИК', '🐶', 'Песик'], ['КОТИК', '🐱', 'Котик'], ['МІСТО', '🏙️', 'Місто'], ['РАКЕТА', '🚀'], ['КОРОВА', '🐮'], ['ДЕРЕВО', '🌳'], ['ДЕЛЬФІН', '🐬', 'Дельфін'], ['ТРАКТОР', '🚜', 'Трактор'], ['АВТОБУС', '🚌', 'Автобус'], ['ЗАЙЧИК', '🐰', 'Зайчик']];
  core.wordKey = function (w) { return w[2] || w[0][0] + w[0].slice(1).toLowerCase() + '!'; };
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

  // Завдання рейсу. На станціях відповіді, на картці — приклад, ряд, купа ящиків або слово.
  const KINDS = ['tens', 'sum', 'next', 'missing', 'minus', 'first', 'sum3'];
  core.kindAt = function (n) { return n < KINDS.length ? KINDS[n] : KINDS[(n * 3 + 1) % KINDS.length]; };
  const between = function (rng, a, b) { return a + Math.floor(rng() * (b - a + 1)); };

  function signs(kind, k, rng, n) {
    if (kind === 'first' || kind === 'missing') {
      const used = {}, out = [];
      shuffled(core.WORDS, rng).forEach(function (w) {
        if (out.length >= k) return;
        const at = kind === 'first' ? 0 : between(rng, 1, w[0].length - 1), l = w[0][at];
        if (used[l] || l === 'Ь') return;
        used[l] = 1;
        out.push({ key: l, text: l, word: w, at: at, pic: w[1] });
      });
      return out;
    }
    // Відповіді близькі одна до одної: навмання не вгадаєш.
    const lo = kind === 'tens' ? 11 : kind === 'next' ? 12 : kind === 'minus' ? 2 : kind === 'sum3' ? 6 : 7;
    const hi = kind === 'tens' || kind === 'next' ? Math.min(50, 26 + n) : kind === 'minus' ? Math.min(15, 8 + Math.floor(n / 4)) : Math.min(20, 12 + Math.floor(n / 4));
    const x0 = between(rng, lo, hi), near = shuffled([1, -1, 2, -2, 10, -10, 3, -3, 4, -4, 5, -5], rng).map(function (d) { return x0 + d; }).filter(function (x) { return x >= lo && x <= hi; });
    return shuffled([x0].concat(near.slice(0, k - 1)), rng).map(function (x) {
      const o = { key: String(x), text: String(x), num: x };
      if (kind === 'sum') { o.a = between(rng, Math.max(1, x - 9), Math.min(9, x - 1)); if (x > 18) o.a = 10; o.b = x - o.a; }
      if (kind === 'sum3') { o.a = between(rng, 1, Math.min(9, x - 2)); o.b = between(rng, Math.max(1, x - o.a - 9), Math.min(9, x - o.a - 1)); o.c = x - o.a - o.b; }
      if (kind === 'minus') { o.b = between(rng, 1, Math.min(9, 20 - x)); o.a = x + o.b; }
      if (kind === 'next') { const st = x % 10 === 0 && x > 20 ? 10 : x % 5 === 0 && x > 14 ? 5 : between(rng, 1, 2); o.row = [x - st * 3, x - st * 2, x - st].filter(function (q) { return q >= 0; }); }
      return o;
    });
  }

  // Збирання потяга: ряд чисел, слово, вага (сума), візерунок, пропущені числа.
  const BUILDS = core.BUILDS = ['seq', 'word', 'weight', 'pattern', 'gap'];
  function buildPlan(lv, n, rng) {
    const bk = lv.build = BUILDS[n % BUILDS.length], round = Math.floor(n / BUILDS.length), W5 = core.COLORS.map(function (c) { return { key: c[0], color: c[1] }; });
    const paint = function (w, i) { w.color = w.color || core.COLORS[(i + n) % core.COLORS.length][1]; return w; };
    const numb = function (x) { return { text: String(x), num: x }; };
    let extra = [];
    lv.given = [];
    if (bk === 'word') {
      lv.word = core.WORDS[(round * 5 + 1) % core.WORDS.length];
      lv.wagons = lv.word[0].split('').map(function (c) { return { text: c }; });
      extra = shuffled(core.LETTERS.filter(function (c) { return lv.word[0].indexOf(c) < 0; }), rng).slice(0, lv.wagons.length > 5 ? 1 : 2).map(function (c) { return { text: c }; });
    } else if (bk === 'pattern') {
      const c = shuffled(W5, rng), unit = [[0, 1], [0, 1, 1], [0, 1, 2], [0, 0, 1], [0, 1, 0, 2]][round % 5], many = Math.min(7, unit.length * 2 + 1 + (round > 4 ? 1 : 0));
      lv.wagons = Array.from({ length: Math.max(6, many) }, function (_, i) { return Object.assign({}, c[unit[i % unit.length]]); });
      const show = Math.max(unit.length + 1, lv.wagons.length - 3);
      lv.given = lv.wagons.map(function (_, i) { return i; }).slice(0, show);
      extra = [Object.assign({}, c[3])];
      if (unit.length > 2) extra.push(Object.assign({}, c[4]));
    } else if (bk === 'weight') {
      // Паровоз чекає рівно таку вагу. Підходить будь-який правильний набір.
      const picks = round < 2 ? 2 : 3, own = [];
      while (own.length < picks) { const x = between(rng, 2, round < 2 ? 7 : 9); if (own.indexOf(x) < 0) own.push(x); }
      lv.total = own.reduce(function (a, b) { return a + b; }, 0);
      const rest = shuffled([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter(function (x) { return own.indexOf(x) < 0 && x !== lv.total; }), rng);
      lv.answer = own.slice();
      lv.wagons = [];
      extra = own.concat(rest.slice(0, 2)).map(numb);
    } else {
      const step = [1, 2, 10, 5, 1, 2][(round + (bk === 'gap' ? 1 : 0)) % 6], back = round % 3 === 2, many = bk === 'gap' ? 6 : 5;
      const top = Math.floor((50 - step * (many - 1)) / (step > 2 ? step : 1)), first = step > 2 ? step * between(rng, 0, Math.min(top, 3)) + (step === 5 || step === 10 ? step : 0) : between(rng, 8, Math.min(top, 14 + n * 2));
      let row = Array.from({ length: many }, function (_, i) { return first + i * step; });
      row = row.filter(function (x) { return x <= 100; });
      if (back) row.reverse();
      lv.wagons = row.map(numb);
      lv.given = bk === 'gap' ? [0, 2, 4] : step === 1 && !back ? [0] : [0, 1];
      extra = [row[2] + (step > 2 ? 1 : step * many), row[3] - step * many - 1].filter(function (x) { return x > 0 && row.indexOf(x) < 0; }).slice(0, 2).map(numb);
    }
    lv.wagons.forEach(paint);
    const need = lv.wagons.filter(function (_, i) { return lv.given.indexOf(i) < 0; });
    lv.loose = shuffled(need.concat(extra).map(function (w, i) { return paint(Object.assign({}, w), i + 2); }), rng);
    const same = function (a, b) { return a.text ? a.text === b.text : a.key === b.key; };
    if (need.length > 1 && need.every(function (w, i) { return same(w, lv.loose[i]); })) lv.loose.reverse();
  }

  // Скільки ящиків просить станція і якими пачками їх можна брати.
  core.PACKS = [10, 5, 2, 1];
  core.orderAt = function (n, trip) { const rng = rngOf(n * 11 + trip); return between(rng, 6 + Math.min(10, n), Math.min(50, 14 + n * 2)); };
  core.bestPack = function (left) { return core.PACKS.filter(function (p) { return p <= left; })[0]; };

  core.makeLevel = function (n) {
    const rng = rngOf(n), grid = n % 2 === 1, k = grid ? (n < 4 ? 3 : 4) : n < 2 ? 3 : 4 + (n % 6 === 4 ? 1 : 0);
    const lv = { n: n, kind: core.kindAt(n), theme: core.THEMES[n % core.THEMES.length], loco: core.LOCOS[n % core.LOCOS.length], edges: [], switches: [], stations: [], grid: grid };
    const gap = Math.min(grid ? 140 : 190, 400 / (k - 1)), top = W / 2 - gap * (k - 1) / 2 + 12;
    const sg = signs(lv.kind, k, rng, n);
    for (let i = 0; i < k; i++) lv.stations.push({ i: i, u: 836, v: top + gap * i, sign: sg[i], served: false });
    const add = function (e, from, to) { e.i = lv.edges.length; e.from = from; e.to = to; lv.edges.push(e); return e.i; };
    if (grid) web(lv, k, top, gap, add); else tree(lv, k, n, add);
    lv.switches.forEach(function (s) { s.state = rng() < 0.5 ? 0 : 1; });

    lv.trips = shuffled(lv.stations.map(function (s) { return s.i; }), rng).slice(0, 3);
    // Закриті колії: щорейсу інші. До станції завжди лишається хоч одна дорога.
    lv.closed = lv.trips.map(function (st) {
      if (!grid) return [];
      let way = [];
      (function walk(to) { // випадкова дорога, яка лишиться відкритою
        if (to.station !== undefined) return to.station === st;
        const s = lv.switches[to.sw];
        return shuffled([0, 1], rng).some(function (o) { way.push(s.outs[o]); if (walk(lv.edges[s.outs[o]].to)) return true; way.pop(); return false; });
      })(lv.edges[lv.start].to);
      const useful = lv.edges.filter(function (e) { return e.i !== lv.start && way.indexOf(e.i) < 0 && core.leads(lv, e.to, st, []); }).map(function (e) { return e.i; });
      return shuffled(useful, rng).slice(0, n < 4 ? 1 : n < 12 ? 2 : 3);
    });
    if (core.goesTo(lv, lv.closed[0]) === lv.trips[0]) { // перший рейс завжди потребує хоч однієї стрілки
      const s = lv.switches[lv.edges[lv.start].to.sw], other = lv.edges[s.outs[1 - s.state]];
      if (!core.leads(lv, other.to, lv.trips[0], lv.closed[0]) || lv.closed[0].indexOf(other.i) >= 0) s.state = 1 - s.state;
      else { const e = core.wayTo(lv, lv.trips[0], lv.closed[0]), q = lv.switches[lv.edges[e[e.length - 1]].from.sw]; q.state = 1 - q.state; }
    }
    lv.cargo = shuffled(core.CARGO, rng);
    lv.orders = lv.trips.map(function (_, t) { return core.orderAt(n, t); });
    buildPlan(lv, n, rng);

    // Перешкоди: одна на рейс, лише там, де немає закритих колій.
    lv.blocks = [];
    if (!grid) lv.trips.forEach(function (st, t) {
      if (rng() > 0.6) return;
      const way = core.wayTo(lv, st, []), e = lv.edges[way[1 + Math.floor(rng() * (way.length - 1))]];
      // Подалі від кнопок стрілок, щоб палець не плутав корівку зі стрілкою.
      const spot = [0.5, 0.6, 0.42, 0.7, 0.78].map(function (k) { return e.len * k; }).filter(function (s) {
        const q = core.at(e, s);
        return s > 95 && lv.switches.every(function (w) { const b = core.buttonAt(w); return Math.hypot(b[0] - q.u, b[1] - q.v) > 112; });
      })[0];
      if (spot) lv.blocks.push({ trip: t, edge: e.i, s: spot, type: ['cow', 'log', 'sheep'][Math.floor(rng() * 3)], gone: false, t: 0 });
    });
    return lv;
  };

  // Дерево стрілок: кожна ділить станції на верхні й нижні.
  function tree(lv, k, n, add) {
    let depth = 0;
    const split = function (a, b) { const m = Math.floor((a + b) / 2) - ((n + a) % 3 === 0 && b - a > 1 ? 1 : 0); return Math.max(a, m); };
    (function look(a, b, d) { depth = Math.max(depth, d); if (a === b) return; const m = split(a, b); look(a, m, d + 1); look(m + 1, b, d + 1); })(0, k - 1, 0);
    const step = Math.min(210, (836 - 130 - 285) / Math.max(1, depth - 1)), u0 = 285;
    function node(a, b, d) { // повертає точку й куди вона веде
      if (a === b) return { p: [lv.stations[a].u, lv.stations[a].v], to: { station: a } };
      const m = split(a, b), sw = { i: lv.switches.length, u: u0 + d * step, v: (lv.stations[a].v + lv.stations[b].v) / 2, outs: [], state: 0 };
      lv.switches.push(sw);
      [[a, m], [m + 1, b]].forEach(function (r) {
        const c = node(r[0], r[1], d + 1);
        sw.outs.push(add(curve([sw.u, sw.v], c.p), { sw: sw.i }, c.to));
      });
      return { p: [sw.u, sw.v], to: { sw: sw.i } };
    }
    const first = node(0, k - 1, 0);
    lv.start = add(measure([[-700, first.p[1]], [0, first.p[1]], first.p]), null, first.to);
  }

  // Мережа: колії розходяться й знову сходяться, тож до станції кілька доріг.
  function web(lv, k, top, gap, add) {
    const cols = k - 1, us = cols === 2 ? [285, 560] : [250, 445, 640], id = [];
    for (let c = 0; c < cols; c++) {
      id.push([]);
      for (let r = 0; r <= c; r++) {
        const sw = { i: lv.switches.length, u: us[c], v: top + gap * (k - 1) / 2 + gap * (r - c / 2), outs: [], state: 0 };
        lv.switches.push(sw); id[c].push(sw);
      }
    }
    id.forEach(function (col, c) {
      col.forEach(function (sw, r) {
        [r, r + 1].forEach(function (q) {
          const end = c + 1 < cols ? id[c + 1][q] : lv.stations[q];
          sw.outs.push(add(curve([sw.u, sw.v], [end.u, end.v]), { sw: sw.i }, c + 1 < cols ? { sw: end.i } : { station: q }));
        });
      });
    });
    const f = id[0][0];
    lv.start = add(measure([[-700, f.v], [0, f.v], [f.u, f.v]]), null, { sw: f.i });
  }

  // Чи можна звідси дістатись станції, не заїжджаючи на закриті колії.
  core.leads = function (lv, to, st, closed) {
    if (to.station !== undefined) return to.station === st;
    return lv.switches[to.sw].outs.some(function (e) { return closed.indexOf(e) < 0 && core.leads(lv, lv.edges[e].to, st, closed); });
  };
  // Перелік ділянок від депо до станції; де стрілка вже веде правильно, лишаємо її.
  core.wayTo = function (lv, st, closed) {
    const way = [lv.start];
    let to = lv.edges[lv.start].to;
    while (to.sw !== undefined) {
      const s = lv.switches[to.sw], good = function (o) { return closed.indexOf(s.outs[o]) < 0 && core.leads(lv, lv.edges[s.outs[o]].to, st, closed); };
      const e = s.outs[good(s.state) ? s.state : 1 - s.state];
      way.push(e);
      to = lv.edges[e].to;
    }
    return way;
  };
  // Куди потяг приїде, якщо стрілок більше не чіпати; -1 — упреться в закриту колію.
  core.goesTo = function (lv, closed) {
    let to = lv.edges[lv.start].to;
    while (to.sw !== undefined) { const s = lv.switches[to.sw], e = s.outs[s.state]; if (closed.indexOf(e) >= 0) return -1; to = lv.edges[e].to; }
    return to.station;
  };

  // --- рух ---
  // Стани: ready (у депо), go, block (чекає, доки приберуть перешкоду), arrive, back (здає до хибної
  // стрілки), wait (стоїть перед нею), home (повертається в депо), done.
  core.createRun = function (lv) {
    const r = { lv: lv, trip: 0, state: 'ready', route: [lv.start], s: 0, speed: 0, wrong: 0, t: 0, need: null };
    const base = core.HEAD + 700; // нуль — початок першої ділянки, вона починається за краєм
    r.s = base;
    r.cars = 4; // скільки вагончиків їде мапою
    r.length = core.LOCO + core.WAGON * r.cars;
    r.closed = function () { return lv.closed[r.trip] || []; };
    // Чи веде ця ділянка до потрібної станції.
    r.good = function (e) { return r.closed().indexOf(e) < 0 && core.leads(lv, lv.edges[e].to, r.target(), r.closed()); };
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
      const out = [];
      let to = lv.edges[r.route[r.route.length - 1]].to;
      while (to.sw !== undefined) {
        const s = lv.switches[to.sw], ok = r.good(s.outs[s.state]);
        if (!ok) out.push(s.i);
        if (!ok && !r.good(s.outs[1 - s.state])) break; // уже на хибній колії
        to = lv.edges[s.outs[ok ? s.state : 1 - s.state]].to;
      }
      return out;
    };

    // Повертає подію: null, 'block', 'arrive', 'wrong', 'wait', 'resume', 'home', 'done'.
    r.update = function (dt) {
      r.t += dt;
      const slow = lv.n < 3 ? 0.8 : 1, want = r.state === 'go' ? SPEED * slow : r.state === 'back' ? -SPEED * 1.7 : r.state === 'home' ? -SPEED * 3 : 0;
      r.speed += Math.max(-420 * dt, Math.min(420 * dt, want - r.speed));
      if (r.state === 'wait') {
        r.speed = 0;
        const s = lv.switches[r.need];
        if (r.good(s.outs[s.state])) { r.state = 'go'; r.t = 0; return 'resume'; }
        return null;
      }
      if (r.state === 'go') {
        const b = r.block(), last = lv.edges[r.route[r.route.length - 1]];
        if (b && last.i === b.edge) {
          const stop = startOf(r.route.length - 1) + b.s - 70;
          if (r.s + r.speed * dt >= stop) { r.s = stop; r.speed = 0; r.state = 'block'; r.t = 0; return 'block'; }
        }
        // Закрита колія: стаємо перед знаком і здаємо назад.
        if (r.closed().indexOf(last.i) >= 0) {
          const stop = startOf(r.route.length - 1) + last.len / 2 - 44;
          if (r.s + r.speed * dt >= stop) { r.s = stop; return astray(); }
        }
        r.s += r.speed * dt;
        const end = total();
        if (r.s >= end) {
          if (last.to.sw !== undefined) { r.route.push(lv.switches[last.to.sw].outs[lv.switches[last.to.sw].state]); return null; }
          r.s = end; r.speed = 0; r.t = 0;
          if (last.to.station === r.target()) { r.state = 'arrive'; lv.stations[last.to.station].served = true; return 'arrive'; }
          return astray();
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
    // Перша стрілка, що завела не туди.
    function astray() {
      let k = 1;
      while (r.good(r.route[k])) k++;
      r.speed = 0; r.t = 0;
      r.need = lv.edges[r.route[k]].from.sw;
      r.backTo = startOf(k) - 46;
      r.wrong++;
      r.state = 'turn';
      return 'wrong';
    }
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
