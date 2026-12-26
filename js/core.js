// Правила гри без малювання: рівні, колії зі стрілками, рух потяга. Перевіряється в Node.
// Дошка — смуга 1000 × 560: u — уздовж ходу потяга, v — упоперек. На вертикальному екрані
// її просто повернуто, тож правила однакові.
(function (root) {
  'use strict';
  const core = {};
  const L = core.L = 1000, W = core.W = 560;
  core.THEMES = ['meadow', 'autumn', 'winter', 'beach', 'night', 'candy', 'jungle', 'city', 'sea', 'space'];
  core.LOCOS = [
    { id: 'steam', shape: 'steam', body: '#e63946', cab: '#c1121f', trim: '#ffd000' },
    { id: 'green', shape: 'steam', body: '#43a047', cab: '#2e7d32', trim: '#ffd000' },
    { id: 'diesel', shape: 'diesel', body: '#fb8c00', cab: '#e65100', trim: '#fff3e0' },
    { id: 'blue', shape: 'steam', body: '#1e88e5', cab: '#1565c0', trim: '#ff5a5f' },
    { id: 'fast', shape: 'fast', body: '#eceff1', cab: '#e53935', trim: '#1e88e5' },
    { id: 'violet', shape: 'steam', body: '#8e24aa', cab: '#6a1b9a', trim: '#ffb300' },
    { id: 'metro', shape: 'diesel', body: '#26a69a', cab: '#00796b', trim: '#ffeb3b' },
    { id: 'gold', shape: 'fast', body: '#ffd54f', cab: '#ef6c00', trim: '#c62828' },
    { id: 'cat', shape: 'steam', body: '#ff8a65', cab: '#f4511e', trim: '#fff3e0', extra: 'ears' },
    { id: 'dino', shape: 'diesel', body: '#66bb6a', cab: '#2e7d32', trim: '#ffee58', extra: 'spikes' },
    { id: 'rocket', shape: 'fast', body: '#ffffff', cab: '#1e88e5', trim: '#e53935', extra: 'fins' },
    { id: 'bee', shape: 'steam', body: '#fdd835', cab: '#424242', trim: '#212121', extra: 'wings' },
    { id: 'police', shape: 'diesel', body: '#3949ab', cab: '#1a237e', trim: '#ffffff', extra: 'lamp' },
    { id: 'unicorn', shape: 'steam', body: '#f48fb1', cab: '#ab47bc', trim: '#fff59d', extra: 'horn' }
  ];
  // Колір, відтінок і куди везти (ключ запису).
  core.COLORS = [['red', '#e53935', 'Вези на червону станцію!'], ['blue', '#1e88e5', 'Вези на синю станцію!'], ['green', '#43a047', 'Вези на зелену станцію!'],
    ['yellow', '#fbc02d', 'Вези на жовту станцію!'], ['violet', '#8e24aa', 'Вези на фіолетову станцію!']];
  // Хто чекає на вантаж: малюнок, куди везти, подяка.
  core.WHO = {
    cow: ['🐮', 'Вези до корівки!', 'Корівка задоволена! Каже: му-у, дякую!'],
    sheep: ['🐑', 'Вези до овечки!', 'Овечки ситі та задоволені: бе-е!'],
    pig: ['🐷', 'Вези до поросятка!', 'Поросятко каже: хрю-хрю!'],
    chicken: ['🐔', 'Вези до курочки!', 'Курочка каже: ко-ко-ко!'],
    rabbit: ['🐰', 'Вези до зайчика!', 'Зайчик стрибає: стриб-стриб!'],
    baba: ['👵', 'Поїзд везе яблука для бабусі!', 'Яблука на місці! Буде яблучний пиріг!']
  };
  core.CARGO = [['🍎', 'Скільки тут яблучок?'], ['🥕', 'Скільки тут морквинок?'], ['🌽', 'Скільки тут качанів кукурудзи?'], ['🥬', 'Скільки тут капуст?']];
  core.RIDERS = ['🐱', '🐻', '🐵', '🐼', '🐸'];   // пасажири
  core.LETTERS = 'ОАМТНРСІКЛПЕВИДУБ'.split('');
  // Від найрідніших до знайомих, по 3–4 літери; «Ромчик» довший, зате свій.
  core.WORDS = [['ТАТО', '👨'], ['МАМА', '👩'], ['БАБА', '👵'], ['РОМЧИК', '👦'], ['КІТ', '🐱'], ['ДІМ', '🏠'], ['ПЕС', '🐶'], ['СИР', '🧀'], ['ЛЕВ', '🦁'], ['НІС', '👃'],
    ['СОВА', '🦉'], ['ВОДА', '💧'], ['КИТ', '🐳'], ['СЛОН', '🐘'], ['ЛИС', '🦊'], ['ВОВК', '🐺']];
  core.wordKey = function (w) { return w[0][0] + w[0].slice(1).toLowerCase() + '!'; };
  const HEAD = core.HEAD = 190;           // де стоїть носом потяг у депо
  core.LOCO = 100; core.WAGON = 79;        // довжина локомотива й вагончика разом зі зчіпкою
  const SPEED = 165;

  function rngOf(seed) { let s = (seed + 1) * 48271 % 2147483647; return function () { s = s * 16807 % 2147483647; return s / 2147483647; }; }
  core.random = rngOf;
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

  // Що робимо на рівні. Приклади до десяти: спершу з двох чисел, далі з трьох.
  const PLAN = ['count', 'word', 'sum', 'seq', 'pick', 'word', 'minus', 'home', 'sum', 'word', 'load', 'pattern'];
  const LATE = ['drop', 'word', 'mix', 'gap', 'pick', 'word', 'sum3', 'home', 'load', 'word', 'minus', 'pattern', 'drop', 'word', 'sum', 'seq', 'mix', 'word', 'home', 'sum3'];
  core.kindAt = function (c) { return c < PLAN.length ? PLAN[c] : LATE[(c - PLAN.length) % LATE.length]; };
  const seen = function (c, kinds) { let k = 0; for (let i = 0; i < c; i++) if (kinds.indexOf(core.kindAt(i)) >= 0) k++; return k; };
  const between = function (rng, a, b) { return a + Math.floor(rng() * (b - a + 1)); };
  const range = function (a, b) { return Array.from({ length: b - a + 1 }, function (_, i) { return a + i; }); };

  // Приклад із відповіддю x; parts — скільки чого лежить у вагончиках (у відніманні: було й забрали).
  function task(op, x, c, rng, ease) {
    let parts = [x];
    if (op === 'sum') { const a = between(rng, 1, x - 1); parts = [a, x - a]; }
    if (op === 'sum3') { const a = between(rng, 1, Math.min(5, x - 2)), b = between(rng, 1, Math.min(5, x - a - 1)); parts = [a, b, x - a - b]; }
    if (op === 'minus') { const b = between(rng, 1, Math.min(4, (c < 7 || ease ? 6 : 10) - x)); parts = [x + b, b]; }
    return { type: 'num', op: op, parts: parts, answer: x, options: options(x, rng, ease) };
  }
  // Три відповіді поруч одна з одною; коли важко — дві.
  function options(x, rng, ease) {
    const near = shuffled([x - 1, x + 1, x - 2, x + 2].filter(function (q) { return q > 0 && q <= 10; }), rng);
    return shuffled([x].concat(near.slice(0, ease ? 1 : 2)), rng);
  }
  const SPAN = { load: [3, 7], count: [4, 8], sum: [3, 6], minus: [1, 5], sum3: [4, 8] };
  function numbers(lv, k, c, rng) {
    const ease = lv.ease, used = [];
    const ops = (lv.kind === 'mix' ? ['sum', 'minus', 'sum3'] : [lv.kind, lv.kind, lv.kind]).map(function (op) { return ease && op === 'sum3' ? 'sum' : op; });
    lv.cargo = core.CARGO[seen(c, ['count', 'sum', 'sum3', 'minus', 'mix', 'load', 'drop']) % core.CARGO.length];
    const many = Math.min(3, k), who = shuffled(Object.keys(core.WHO).filter(function (w) { return w !== 'baba'; }), rng);
    if (lv.cargo[0] === '🍎') who.splice(between(rng, 0, many - 1), 0, 'baba');
    lv.trips = ops.slice(0, many).map(function (op, i) {
      const lo = op === 'sum' && c > 5 && !ease ? 5 : ease && op === 'sum' ? 2 : SPAN[op][0], hi = ease ? { count: 7, minus: 4, load: 5 }[op] || (ease > 1 ? 5 : 6) : op === 'count' ? 8 : op === 'load' ? 7 : op === 'minus' ? (c < 7 ? 5 : 8) : c < 6 ? 6 : c < 12 && op === 'sum3' ? 8 : 10;
      const x = shuffled(range(lo, hi).filter(function (q) { return used.indexOf(q) < 0; }), rng)[0];
      used.push(x);
      const q = Object.assign(task(op, x, c, rng, ease), { who: who[i] });
      if (op === 'load') delete q.options; // відлічує сам, вибирати нема з чого
      return q;
    });
    const rest = shuffled(range(1, 10).filter(function (q) { return used.indexOf(q) < 0; }), rng);
    return lv.trips.map(function (q) { return { num: q.answer, who: q.who }; })
      .concat(rest.slice(0, k - many).map(function (x, i) { return { num: x, who: who[many + i] }; }));
  }
  // Забираємо пасажирів: на кожній станції сідає ще кілька, і потяг наповнюється від рейсу до рейсу.
  function riders(lv, k, c, rng) {
    const pic = core.RIDERS[seen(c, ['pick']) % core.RIDERS.length], more = shuffled(c < 12 || lv.ease ? [1, 2, 3] : [2, 3, 4], rng).slice(0, k);
    let on = lv.ease ? 1 : c < 12 ? between(rng, 1, 2) : 1;
    lv.cargo = [pic, 'Забери пасажирів!'];
    lv.trips = more.map(function (b) {
      const q = { type: 'num', op: 'pick', parts: [on, b], answer: on + b, options: options(on + b, rng, lv.ease) };
      on += b;
      return q;
    });
    return more.concat(5).slice(0, k).map(function (b) { return { num: b, pic: pic }; });
  }
  // Роздаємо дорогою: повний вагончик меншає від станції до станції, і щоразу питаємо, скільки лишилося.
  function drops(lv, k, c, rng) {
    lv.cargo = core.CARGO[seen(c, ['count', 'sum', 'sum3', 'minus', 'mix', 'load', 'drop']) % core.CARGO.length];
    const give = shuffled([1, 2, 3], rng).slice(0, k), who = shuffled(Object.keys(core.WHO).filter(function (w) { return w !== 'baba'; }), rng);
    let on = give.reduce(function (a, b) { return a + b; }, 0) + between(rng, 1, lv.ease ? 1 : 3);
    lv.trips = give.map(function (b, i) {
      const q = { type: 'num', op: 'drop', parts: [on, b], answer: on - b, options: options(on - b, rng, lv.ease), who: who[i] };
      on -= b;
      return q;
    });
    return give.concat(4).slice(0, k).map(function (b, i) { return { num: b, who: who[i] }; });
  }
  // Розвозимо звірят додому: у кожного свій будиночок, рахувати не треба, лише дивитись і вести.
  function homes(lv, k, c, rng) {
    const who = shuffled(Object.keys(core.WHO).filter(function (w) { return w !== 'baba'; }), rng).slice(0, k);
    lv.trips = who.map(function (w) { return { type: 'home', who: w }; });
    lv.wagons = who.map(function (w, i) { return { who: w, color: core.COLORS[(i + lv.n) % core.COLORS.length][1] }; });
    return who.map(function (w) { return { who: w }; });
  }
  // Слово з порожніми вагончиками: по кожну літеру їдемо на її станцію.
  function letters(lv, k, c, rng) {
    const no = seen(c, ['word']);
    lv.word = core.WORDS[no % core.WORDS.length];
    const w = lv.word[0].split(''), fit = shuffled(range(0, w.length - 1), rng), holes = [];
    if (no < 3) fit.sort(function (a, b) { return (b % 3 === 0) - (a % 3 === 0) || a - b; }); // спершу перша й остання
    fit.forEach(function (i) {
      if (holes.length < (no < 8 || lv.ease ? 2 : Math.min(3, k)) && core.LETTERS.indexOf(w[i]) >= 0 && !holes.some(function (q) { return w[q] === w[i]; })) holes.push(i);
    });
    holes.sort(function (a, b) { return a - b; });
    const twin = { 'І': 'И', 'И': 'І' }; // «кіт» і «кит» не плутаємо
    lv.trips = holes.map(function (at) {
      const l = w[at], other = shuffled(core.LETTERS.filter(function (q) { return q !== l && q !== twin[l]; }), rng);
      return { type: 'letter', at: at, answer: l, options: shuffled([l].concat(other.slice(0, lv.ease ? 1 : 2)), rng) };
    });
    lv.wagons = w.map(function (l, i) { return { text: l, hole: holes.indexOf(i) >= 0, color: core.COLORS[(i + lv.n) % core.COLORS.length][1] }; });
    const free = shuffled(core.LETTERS.filter(function (q) { return w.indexOf(q) < 0; }), rng);
    return lv.trips.map(function (q) { return { text: q.answer }; }).concat(free.slice(0, k - holes.length).map(function (l) { return { text: l }; }));
  }

  // Збирання потяга: ряд чисел, візерунок, пропущені числа. Далі песики їдуть на кольорову станцію.
  function buildPlan(lv, k, c, rng) {
    const bk = lv.build = lv.kind, round = seen(c, [bk]), W5 = core.COLORS.map(function (q) { return { key: q[0], color: q[1] }; });
    const paint = function (w, i) { w.color = w.color || core.COLORS[(i + lv.n) % core.COLORS.length][1]; return w; };
    const numb = function (x) { return { text: String(x), num: x }; };
    let extra = [];
    lv.given = [];
    if (bk === 'pattern') {
      const q = shuffled(W5, rng), unit = [[0, 1], [0, 1, 1], [0, 1, 2], [0, 0, 1]][round % 4], many = unit.length > 2 ? 6 : 5;
      lv.wagons = Array.from({ length: many }, function (_, i) { return Object.assign({}, q[unit[i % unit.length]]); });
      lv.given = range(0, Math.max(unit.length, many - 3 + (round ? 0 : 1)));
      if (lv.given.length > many - 2) lv.given.length = many - 2;
      extra = [Object.assign({}, q[3])];
    } else {
      // Понад десять — зрідка й лише поруч із десяткою: 8, 9, 10, 11, 12.
      const late = c > 11 && !lv.ease, teens = late && round % 3 === 2, two = late && round % 3 === 1, back = bk === 'seq' && late && round % 2 === 1;
      const first = teens ? 8 : two ? 2 : between(rng, 1, 6);
      const row = Array.from({ length: 5 }, function (_, i) { return first + i * (two ? 2 : 1); });
      if (back) row.reverse();
      lv.wagons = row.map(numb);
      lv.given = bk === 'gap' ? [0, 2, 4] : [0, 1];
      extra = shuffled(range(1, 10).filter(function (x) { return row.indexOf(x) < 0; }), rng).slice(0, bk === 'gap' && !lv.ease ? 2 : 1).map(numb);
    }
    lv.wagons.forEach(paint);
    const need = lv.wagons.filter(function (_, i) { return lv.given.indexOf(i) < 0; });
    lv.loose = shuffled(need.concat(extra).map(function (w, i) { return paint(Object.assign({}, w), i + 2); }), rng);
    if (need.every(function (w, i) { return core.same(w, lv.loose[i]); })) lv.loose.reverse();
    const col = shuffled(core.COLORS, rng).slice(0, k);
    lv.trips = [{ type: 'color', color: col[0], who: 'dog' }];
    return col.map(function (q) { return { color: q }; });
  }
  core.same = function (a, b) { return a.text ? a.text === b.text : a.key === b.key; };

  // n — номер рівня для дитини (світ, паровоз), c — котрий він за складністю.
  // ease — 0, 1 або 2: наскільки полегшити. Вид завдання той самий, а чисел, станцій і відповідей менше.
  core.makeLevel = function (n, c, loco, ease) {
    if (c === undefined) c = n;
    ease = ease || 0;
    const rng = rngOf(c * 7 + 3), grid = c > 4 && c % 2 === 1 && !ease, k = c < 2 || ease > 1 ? 2 : grid || c < 12 || ease ? 3 : 4; // мережа на чотири станції вже заплутана
    const lv = { n: n, c: c, ease: ease, kind: core.kindAt(c), theme: core.THEMES[n % core.THEMES.length], loco: core.LOCOS[(loco >= 0 ? loco : n) % core.LOCOS.length], final: c < 2 ? 'balloons' : ['share', 'wash', 'balloons'][c % 3], edges: [], switches: [], stations: [], grid: grid };
    const gap = Math.min(grid ? 140 : 190, 400 / (k - 1)), top = W / 2 - gap * (k - 1) / 2 + 12;
    lv.fresh = !seen(c, [lv.kind]); // уперше: веде рука
    const make = lv.kind === 'word' ? letters : lv.kind === 'pick' ? riders : lv.kind === 'drop' ? drops : lv.kind === 'home' ? homes : ['seq', 'gap', 'pattern'].indexOf(lv.kind) >= 0 ? buildPlan : numbers;
    const sg = make(lv, k, c, rng), order = shuffled(range(0, k - 1), rng);
    // У мережі до середньої станції кілька доріг, тож перший рейс туди: там є що об'їжджати.
    if (grid) { const at = order.indexOf(0), t = order[1]; order[1] = 0; order[at] = t; }
    order.forEach(function (from, i) {
      lv.stations.push({ i: i, u: 836, v: top + gap * i, sign: sg[from], served: false });
      if (lv.trips[from]) lv.trips[from].st = i;
    });
    const add = function (e, from, to) { e.i = lv.edges.length; e.from = from; e.to = to; lv.edges.push(e); return e.i; };
    if (grid) web(lv, k, top, gap, add); else tree(lv, k, c, add);
    lv.switches.forEach(function (s) { s.state = rng() < 0.5 ? 0 : 1; });

    // Закриті колії: щорейсу інші. До станції завжди лишається хоч одна дорога.
    lv.closed = lv.trips.map(function (q) {
      const st = q.st;
      if (!grid) return [];
      let way = [];
      (function walk(to) { // випадкова дорога, яка лишиться відкритою
        if (to.station !== undefined) return to.station === st;
        const s = lv.switches[to.sw];
        return shuffled([0, 1], rng).some(function (o) { way.push(s.outs[o]); if (walk(lv.edges[s.outs[o]].to)) return true; way.pop(); return false; });
      })(lv.edges[lv.start].to);
      const useful = lv.edges.filter(function (e) { return e.i !== lv.start && way.indexOf(e.i) < 0 && core.leads(lv, e.to, st, []); }).map(function (e) { return e.i; });
      return shuffled(useful, rng).slice(0, c < 10 ? 1 : 2);
    });
    // Перший рейс завжди потребує хоч однієї стрілки. Далі це виходить саме: станції різні.
    if (core.goesTo(lv, lv.closed[0]) === lv.trips[0].st) {
      const way = core.wayTo(lv, lv.trips[0].st, lv.closed[0]), q = lv.switches[lv.edges[way[way.length - 1]].from.sw];
      q.state = 1 - q.state;
    }

    scenery(lv, c, rng);
    // Пригоди дорогою: не більш як одна на рейс. Видно, лише коли потяг уже на тій колії.
    lv.blocks = [];
    const kinds = ['cow', 'log', 'sheep'].concat(c > 3 ? ['light', 'heap', 'light', 'heap'] : []);
    if (c > 1) lv.trips.forEach(function (q, t) {
      const way = core.wayTo(lv, q.st, lv.closed[t]).slice(1);
      const wet = lv.river && way.map(function (i) { return { e: lv.edges[i], s: crossing(lv.edges[i], lv.river) }; }).filter(function (x) { return x.s && roomy(lv, x.e, x.s); })[0];
      if (wet && rng() < 0.75) { lv.blocks.push({ trip: t, edge: wet.e.i, s: wet.s, type: 'bridge', hits: 1, gone: false, t: 0 }); return; }
      if (rng() > 0.6) return;
      const e = lv.edges[way[Math.floor(rng() * way.length)]];
      const spot = [0.5, 0.6, 0.42, 0.7, 0.78].map(function (k) { return e.len * k; }).filter(function (s) { return roomy(lv, e, s) && !(lv.tunnel && lv.tunnel.edge === e.i); })[0];
      const type = kinds[Math.floor(rng() * kinds.length)];
      if (spot) lv.blocks.push({ trip: t, edge: e.i, s: spot, type: type, hits: type === 'heap' ? 3 : 1, gone: false, t: 0 });
    });
    return lv;
  };

  // Подалі від кнопок стрілок, щоб палець не плутав корівку зі стрілкою.
  function roomy(lv, e, s) {
    const q = core.at(e, s);
    return s > 95 && s < e.len - 40 && lv.switches.every(function (w) { const b = core.buttonAt(w); return Math.hypot(b[0] - q.u, b[1] - q.v) > 112; });
  }
  // Де ділянка перетинає річку; 0 — ніде.
  function crossing(e, u) {
    if (e.pts[0][0] >= u || e.pts[e.pts.length - 1][0] <= u) return 0;
    let s = 0;
    while (s < e.len && core.at(e, s).u < u) s += 4;
    return s;
  }
  core.crossing = crossing;
  // Річка впоперек колій або гора з тунелем: на рівні щось одне або нічого.
  function scenery(lv, c, rng) {
    lv.river = 0; lv.tunnel = null;
    if (c > 2 && c % 3 === 1) {
      lv.river = shuffled(Array.from({ length: 20 }, function (_, i) { return 380 + i * 20; }), rng).filter(function (u) {
        return lv.switches.every(function (s) { return Math.abs(s.u - u) > 62 && Math.abs(s.u - 30 - u) > 74; });
      })[0] || 0;
    } else if (c > 2 && c % 3 === 2) {
      shuffled(lv.edges, rng).some(function (e) {
        if (e.i === lv.start) return false;
        return [0.5, 0.58, 0.42, 0.66].some(function (k) {
          const s = e.len * k, q = core.at(e, s);
          if (!roomy(lv, e, s) || lv.closed.some(function (x) { return x.indexOf(e.i) >= 0; })) return false;
          const free = lv.edges.every(function (o) { return o === e || o.pts.every(function (p) { return Math.hypot(p[0] - q.u, p[1] - q.v) > 88; }); });
          if (free) lv.tunnel = { edge: e.i, s: s };
          return free;
        });
      });
    }
  }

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
  // стрілки), wait (стоїть перед нею), home (вертається в депо мапою), done.
  core.createRun = function (lv) {
    const r = { lv: lv, trip: 0, state: 'ready', route: [lv.start], s: 0, speed: 0, wrong: 0, t: 0, need: null };
    const base = core.HEAD + 700; // нуль — початок першої ділянки, вона починається за краєм
    r.s = base;
    // Скільки вагончиків їде мапою: стільки ж, скільки дитина бачила в депо.
    function couple() {
      const q = lv.trips[r.trip];
      r.cars = q.type === 'home' ? lv.trips.length - r.trip : q.type !== 'num' ? Math.min(5, lv.wagons.length) : q.op === 'minus' || q.op === 'drop' ? 1 : q.parts.length;
      r.length = core.LOCO + core.WAGON * r.cars;
    }
    couple();
    r.closed = function () { return lv.closed[r.trip] || []; };
    // Чи веде ця ділянка до потрібної станції.
    r.good = function (e) { return r.closed().indexOf(e) < 0 && core.leads(lv, lv.edges[e].to, r.target(), r.closed()); };
    r.job = function () { return lv.trips[Math.min(r.trip, lv.trips.length - 1)]; };
    r.target = function () { return r.job().st; };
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
    // Замет розчищають кількома дотиками; true — дорога вільна.
    r.hit = function (b) { b.hits--; if (b.hits > 0) return false; r.clear(b); return true; };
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

    // Повертає подію: null, 'block', 'arrive', 'wrong', 'wait', 'resume'.
    r.update = function (dt) {
      r.t += dt;
      const want = r.state === 'go' ? SPEED : r.state === 'back' ? -SPEED * 1.7 : r.state === 'home' ? -SPEED * 3.4 : 0;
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
      if (r.state === 'home') { // мапою назад у депо, без зайвих екранів
        r.s += r.speed * dt;
        trim();
        if (r.s <= base) { r.state = 'arrive'; r.leave(); return r.state === 'done' ? 'done' : 'home'; }
      }
      return null;
    };
    r.goHome = function () { if (r.state === 'arrive') { r.state = 'home'; r.t = 0; } };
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
    // Вантаж віддано: наступний рейс знову з депо.
    r.leave = function () {
      if (r.state !== 'arrive') return;
      r.trip++; r.s = base; r.speed = 0; r.route = [lv.start]; r.wrong = 0; r.t = 0;
      r.state = r.trip >= lv.trips.length ? 'done' : 'ready';
      if (r.state === 'ready') couple();
    };
    return r;
  };

  // --- прогрес ---
  // start — з якого рівня почалася ця версія гри: номер рівня росте далі, а завдання йдуть від найпростіших.
  core.load = function (str) {
    const p = { level: 0, stars: 0, start: 0, loco: -1, ease: 0, calm: 0 }, fine = function (x) { return typeof x === 'number' && x >= 0 && x < 1e6; };
    try {
      const d = JSON.parse(str) || {};
      Object.keys(p).forEach(function (k) { if (fine(d[k])) p[k] = Math.floor(d[k]); });
      p.ease = Math.min(2, p.ease);
      if (!fine(d.start) || p.start > p.level) p.start = p.level;
    } catch (e) { /* зіпсоване збереження — починаємо спочатку */ }
    return p;
  };
  // Рівень пройдено: misses — скільки було промахів і підказок. Важко — наступні легші, два легкі поспіль — вертаємось.
  core.adapt = function (p, misses) {
    if (misses > 2) { p.ease = Math.min(2, p.ease + 1); p.calm = 0; }
    else if (misses > 1) p.calm = 0;
    else if (p.ease && ++p.calm > 1) { p.ease--; p.calm = 0; }
    return p;
  };
  // Дві вкладки: беремо більше з обох.
  core.merge = function (p, str) {
    const q = core.load(str);
    ['level', 'stars', 'start'].forEach(function (k) { p[k] = Math.max(p[k], q[k]); });
    return p;
  };

  root.core = core;
  if (typeof module !== 'undefined' && module.exports) module.exports = core;
})(typeof window !== 'undefined' ? (window.RG = window.RG || {}) : {});
