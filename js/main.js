(function (root) {
  'use strict';
  const core = root.core, audio = root.audio, art = root.art;
  if (!core || !audio || !art || !root.music) { if (root.fileLost) root.fileLost(); return; }

  const KEY = 'rt2_progress', SOUND = 'rt_sound';
  const PRAISE = ['Молодець!', 'Супер!', 'Чудово!', 'Так тримати!'];
  const THEMES = {
    meadow: { heap: '#a1887f', heapPic: '🍃', a: '#8fd36a', b: '#7cc65a', decor: ['🌳', '🌻', '🌷', '🐇', '🌲'], pond: '#6ec6f5' },
    autumn: { heap: '#e07b2e', heapPic: '🍁', a: '#e3bd6a', b: '#d6a94f', decor: ['🍁', '🌳', '🍄', '🎃', '🦔'], pond: '#5fb3d9' },
    winter: { heap: '#ffffff', heapPic: '❄️', a: '#e9f4fb', b: '#d5e8f4', decor: ['🌲', '⛄', '🎄', '🌲', '❄️'], pond: '#a9dcf5' },
    beach: { heap: '#e6c36a', heapPic: '🐚', a: '#f7e2a0', b: '#f0d587', decor: ['🌴', '🐚', '⛱️', '🦀', '🌵'], pond: '#3fb8e8' },
    night: { heap: '#8d6e63', heapPic: '🍄', a: '#33467f', b: '#2b3b6e', decor: ['🌲', '🦉', '🍄', '🦔', '🌲'], pond: '#1d2f66', dark: true },
    candy: { heap: '#ff9ec4', heapPic: '🍬', a: '#ffc9de', b: '#ffb8d2', decor: ['🍭', '🧁', '🍩', '🍦', '🍬'], pond: '#c39bf0' },
    jungle: { heap: '#8d6e63', heapPic: '🍌', a: '#63bd63', b: '#53ab55', decor: ['🌴', '🐒', '🦜', '🌺', '🍌'], pond: '#4fc3c7' },
    city: { heap: '#b0a08f', heapPic: '🍃', a: '#cfdccb', b: '#bfcfba', decor: ['🏢', '🏠', '🌳', '🏪', '🚗'], pond: '#6ec6f5' },
    sea: { heap: '#e6c36a', heapPic: '🐚', a: '#4db6e2', b: '#3fa6d4', decor: ['🐠', '🐙', '🐚', '🐡', '🦀'], pond: '#2b86b5', bird: '🐬' },
    space: { heap: '#9e9e9e', heapPic: '⭐', a: '#2c2456', b: '#251d49', decor: ['🪐', '⭐', '👽', '🛸', '🌙'], pond: '#4a4080', dark: true, bird: '👾' }
  };
  // Передня сцена в депо: рослини свого світу, який малюнок на землі й двоє звірків.
  const PET = {
    bunny: { ears: 'long', body: '#b0bec5', belly: '#fce4ec', nose: '#ec407a' }, chick: { ears: 'tuft', body: '#ffd54f', belly: '#fff3c4', beak: '#fb8c00', foot: '#fb8c00' },
    hedgehog: { ears: 'spikes', body: '#e0b58a', belly: '#fbe6cf', nose: '#795548' }, fox: { ears: 'point', tail: true, body: '#f4792b', belly: '#fff3e0', nose: '#263238' },
    penguin: { body: '#37506b', belly: '#ffffff', beak: '#ffa000', foot: '#ffa000' }, bear: { ears: 'round', body: '#f7fbff', belly: '#cfe3f2', nose: '#37474f' },
    crab: { claws: true, legs: true, body: '#ef5350', belly: '#ffab91' }, gull: { body: '#ffffff', belly: '#eceff1', arm: '#90a4ae', beak: '#ffb300', foot: '#ffb300' },
    owl: { ears: 'point', eye: 13, body: '#a1745a', belly: '#f0d9b5', beak: '#ffa726', foot: '#ffa726' }, kitty: { ears: 'point', tail: true, body: '#f48fb1', belly: '#fff0f6', nose: '#ad1457' },
    mint: { ears: 'round', body: '#80cbc4', belly: '#e0f7f4', nose: '#00695c' }, monkey: { ears: 'side', body: '#8d6040', belly: '#f3d0a8', nose: '#5d4037' },
    frog: { ears: 'bulbs', body: '#7ccf3c', belly: '#eaffc9' }, cat: { ears: 'point', tail: true, body: '#ffa94d', belly: '#fff4e0', nose: '#d84315' },
    pup: { ears: 'side', tail: true, body: '#bcaaa4', belly: '#ffffff', nose: '#263238' }, octopus: { legs: true, body: '#ab6fd8', belly: '#e6ccf7' },
    alien: { ears: 'horns', body: '#8bdc65', belly: '#e2ffd2', nose: '#ffeb3b', eye: 12 }, star: { ears: 'horns', body: '#ff9ed2', belly: '#ffe3f3', nose: '#80deea' }
  };
  // Ті, до кого веземо: зустрічають потяг, жують гостинці й дякують.
  const HOST = {
    cow: { looks: 'cow', body: '#ffffff', belly: '#fff3f6', foot: '#4e4a48', mouth: 7 }, sheep: { looks: 'sheep', body: '#ffffff', belly: '#ffffff', foot: '#6d5a52', arm: '#e8e0da', nose: '#8d6e63', mouth: 3 },
    pig: { looks: 'pig', body: '#ffa8c5', belly: '#ffd3e1', foot: '#f06292', mouth: 7 }, chicken: { looks: 'hen', body: '#fffdf6', belly: '#fff0c9', beak: '#fb8c00', foot: '#fb8c00', arm: '#f1e3bd' },
    rabbit: PET.bunny, baba: { looks: 'baba', body: '#ffd9b8', belly: '#ffd9b8', hair: '#cfd8dc', arm: '#7e57c2', foot: '#5d4037', nose: '#f0a985', mouth: 4 }
  };
  const SCENE = {
    meadow: { front: ['🌷', '🌻', '🌼'], floor: 'grass', color: '#5fae45', pets: ['bunny', 'chick'] }, autumn: { front: ['🍄', '🎃', '🍁'], floor: 'grass', color: '#b9852f', pets: ['fox', 'hedgehog'] },
    winter: { front: ['⛄', '🌲', '🎄'], floor: 'snow', color: '#ffffff', pets: ['penguin', 'bear'] }, beach: { front: ['🌴', '🐚', '⛱️'], floor: 'dots', color: '#d9b75f', pets: ['crab', 'gull'] },
    night: { front: ['🌲', '🍄', '🌲'], floor: 'grass', color: '#4d62a3', pets: ['owl', 'hedgehog'] }, candy: { front: ['🍭', '🧁', '🍩'], floor: 'sweets', color: '', pets: ['kitty', 'mint'] },
    jungle: { front: ['🌴', '🌺', '🌿'], floor: 'grass', color: '#378a3c', pets: ['monkey', 'frog'] }, city: { front: ['🌳', '🌷', '🌳'], floor: 'grass', color: '#98b08f', pets: ['cat', 'pup'] },
    sea: { front: ['🐚', '🌿', '🐚'], floor: 'waves', color: 'rgba(255,255,255,.45)', pets: ['octopus', 'crab'] }, space: { front: ['🪐', '⭐', '🌙'], floor: 'holes', color: '#3d3473', pets: ['alien', 'star'] }
  };
  const BLOCK = {
    cow: ['🐄', 'Корівка на рейках! Торкнись її!'], sheep: ['🐑', 'Овечка на рейках! Торкнись її!'], log: ['🪵', 'Колода на рейках! Прибери її!'],
    light: ['', 'Червоне світло! Торкнись, щоб засвітити зелене!'], heap: ['', 'Ой, замело колію! Торкайся й розчищай!'], bridge: ['', 'Міст піднято! Торкнись, щоб опустити!']
  };
  // Кульки на фініші: колір і завдання.
  const BALLOONS = [['#e53935', 'Знайди червону кульку!'], ['#1e88e5', 'Знайди синю кульку!'], ['#43a047', 'Знайди зелену кульку!'], ['#fdd835', 'Знайди жовту кульку!'], ['#ec5fa0', 'Знайди рожеву кульку!'], ['#8e24aa', 'Знайди фіолетову кульку!']];

  const canvas = document.getElementById('game'), ctx = canvas.getContext('2d'), ground = document.createElement('canvas'), scene = document.createElement('canvas');
  const $ = function (id) { return document.getElementById(id); };
  let store = null;
  try { store = window.localStorage; } catch (e) { /* приватний режим */ }
  const read = function (k) { try { return store.getItem(k); } catch (e) { return null; } };
  const write = function (k, v) { try { store.setItem(k, v); } catch (e) { /* без збереження */ } };

  const progress = core.load(read(KEY));
  // Рейс: enter → ask (порахуй або вибери літеру) чи build (збери потяг) → depart → run (мапа) → give (віддай).
  // З пасажирами навпаки: enter → depart → run → give (сідають) → ask. Далі наступний рейс або final, party і gift.
  // Ще: enter → load (навантаж сам) → depart → run → give; з роздачею дорогою: enter → depart → run → give → ask;
  // «додому» — самі поїздки мапою, без інших екранів.
  let state = 'menu';
  let t = 0, stateT = 0, idle = 0, lv = null, run = null, theme = THEMES.meadow, view = null;
  let build = null, ask = null, give = null, fin = null, load = null, bits = [], smoke = [], floats = [], updateReady = false, chug = 0, shownT = 0, petT = [-9, -9], stars = [], misses = 0; // misses — промахи й підказки за рівень

  function resize() {
    const w = window.innerWidth, h = window.innerHeight, dpr = Math.min(window.devicePixelRatio || 1, 2), tall = h > w;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    const bw = tall ? core.W : core.L, bh = tall ? core.L : core.W, s = Math.min(w / bw, h / bh);
    view = { sw: w, sh: h, top: $('safe').offsetHeight / s, right: $('safe').offsetWidth / s, /* смуги з вирізом камери */ tall: tall, s: s, k: s * dpr, w: w / s, h: h / s, ox: (w / s - bw) / 2, oy: (h / s - bh) / 2, bw: bw, bh: bh };
    if (lv) { paintGround(); paintScene(); }
  }
  // Дошка → екран: на вертикальному екрані потяг їде знизу вгору.
  const P = function (u, v) { return view.tall ? [v, core.L - u] : [u, v]; };
  const turn = function () { return view.tall ? -Math.PI / 2 : 0; };
  const toWorld = function (e) { return [e.clientX / view.s - view.ox, e.clientY / view.s - view.oy]; };
  const screenPts = function (pts) { return pts.map(function (p) { return P(p[0], p[1]); }); };
  function setState(s) { state = s; stateT = 0; idle = 0; buttons(); }

  function spark(x, y, n, colors, up) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.28, v = 60 + Math.random() * 220;
      bits.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (up || 0), life: 0.6 + Math.random() * 0.7, c: colors[i % colors.length], r: 4 + Math.random() * 5 });
    }
    if (bits.length > 300) bits.splice(0, bits.length - 300);
  }
  const GOLD = ['#ffd000', '#fff3a0', '#ff9500'], PARTY = ['#ff595e', '#ffca3a', '#8ac926', '#1982c4', '#ff8fab'];

  // --- голос ---
  // Перша з фраз, яку вже начитано: нові записи з'являються згодом.
  function pick() {
    const all = Array.prototype.slice.call(arguments);
    return all.filter(function (k) { return !root.voiceData || root.voiceData[k]; })[0] || all[all.length - 1];
  }
  // Спершу дорога, а лічба вже на станції.
  const later = function (q) { return q.op === 'pick' || q.op === 'drop'; };
  const isMinus = function (q) { return q.op === 'minus' || q.op === 'drop'; };
  const goods = function () { return core.CARGO.filter(function (q) { return q[0] === lv.cargo[0]; })[0]; };
  function sayTask(queue) {
    const q = run.job();
    if (q.type === 'letter') audio.speak([core.wordKey(lv.word), q.at ? pick('Якої літери бракує?', 'Склади слово!') : 'Яка перша літера?'], queue);
    else if (q.op === 'count') audio.speak(goods()[1], queue);
    else if (q.op === 'load') audio.speak(pick('Навантаж, скільки просять!', 'Порахуй вантаж!'), queue);
    else audio.speak(['Скільки буде', q.parts[0] + (isMinus(q) ? ' мінус' : ' плюс'), q.parts[1] + (q.parts[2] ? ' плюс' : '?')].concat(q.parts[2] ? [q.parts[2] + '?'] : []), queue);
  }
  function sayWay(queue) {
    const q = run.job();
    if (q.op === 'pick') audio.speak('Забери пасажирів!', queue);
    else if (q.type === 'num' || q.type === 'home') audio.speak(core.WHO[q.who][1], queue);
    else if (q.type === 'color') audio.speak(q.color[2], queue);
    else audio.speak(['Вези на станцію...', q.answer], queue);
  }

  // --- рівень ---
  function openLevel(first) {
    if (updateReady) { location.reload(); return; }
    core.merge(progress, read(KEY));
    lv = core.makeLevel(progress.level, progress.level - progress.start, progress.loco, progress.ease);
    misses = 0;
    run = core.createRun(lv);
    theme = THEMES[lv.theme];
    build = lv.build ? { items: lv.loose.map(function (w, i) { return { w: w, i: i, on: false, slot: 0, t: 0, shake: 0 }; }) } : null;
    paintGround();
    paintScene();
    audio.playMusic(['rails', 'mountains', 'sea', 'city'][lv.n % 4]);
    audio.sfx('train');
    if (first !== true) audio.speak(pick('Новий рівень!', 'Їдемо далі!'));
    openTrip();
  }
  // Потяг заїжджає в депо з новим завданням.
  function openTrip() {
    const q = run.job();
    bits = []; smoke = []; floats = []; give = null; fin = null; load = null;
    ask = q.options && !later(q) ? newAsk(q) : null;
    if (q.op === 'load') load = { q: q, got: 0, pile: Math.min(9, q.answer + 3), fly: [], tries: 0, countT: -9, doneT: 0 };
    stars = lv.edges.filter(function (e) { return e.i !== lv.start && run.closed().indexOf(e.i) < 0 && !(lv.tunnel && lv.tunnel.edge === e.i); }).map(function (e) {
      const b = lv.blocks.filter(function (x) { return x.trip === run.trip && x.edge === e.i; })[0]; // не ховаємо за пригодою
      const k = [0.62, 0.84, 0.3].filter(function (x) { return !b || Math.abs(e.len * x - b.s) > 72; })[0];
      return k ? { edge: e.i, s: e.len * k, got: false } : null;
    }).filter(Boolean);
    // Подарунок лежить на одній із доріг до станції: коли доріг кілька, цікавіше вибрати ту, що з ним.
    const nice = lv.c > 2 ? stars.filter(function (x) { return run.good(x.edge); }) : [];
    if (nice.length) nice[(lv.n + run.trip) % nice.length].gift = true;
    setState('enter');
    if (ask) sayTask(true);
    else if (load) sayTask(true);
    else if (q.op === 'pick') audio.speak('Забери пасажирів!', true);
    else if (q.op === 'drop') audio.speak(pick('Роздай гостинці дорогою!', 'Тваринки хочуть гостинців!'), true);
    else if (q.type === 'home') audio.speak(pick('Розвези всіх додому!', 'Вези туди, де така сама картинка!'), true);
    else audio.speak({ seq: 'Постав вагончики по порядку!', gap: 'Ой! Цифра загубилась! Яка це цифра?', pattern: 'Збери вагончики за кольорами!' }[lv.build], true);
  }
  function newAsk(q) { return { q: q, wrong: 0, off: [], shake: 0, bad: -1, mark: 0, auto: false, autoT: 0, helped: false, doneT: 0 }; }
  function buttons() {
    $('go').hidden = !(state === 'run' && run.state === 'ready' || state === 'load' && !load.doneT && load.got);
    $('go').classList.toggle('wait', !$('go').hidden && (state === 'load' ? idle < 3 || load.got !== load.q.answer : !wayReady()));
  }
  // Чи дивляться всі стрілки туди, куди треба.
  function wayReady() { return !run.wrongSwitches().length; }

  function startTrip() {
    shownT = 0; setState('run'); sayWay(true);
    const k = 'Будиночок світиться, вези туди!';
    if (lv.c < 2 && root.voiceData && root.voiceData[k]) audio.speak(k, true);
  }
  function go() {
    if (state === 'load') { checkLoad(); return; }
    if (state !== 'run' || !run.go()) return;
    audio.sfx('train');
    audio.speak('Руш!');
    idle = 0;
    buttons();
  }
  function toggle(i) {
    if (!run.toggle(i)) { audio.sfx('cone'); return; }
    audio.sfx('switch');
    const p = button(lv.switches[i]);
    spark(p[0], p[1], 8, GOLD);
    if (run.state === 'ready' && wayReady()) audio.speak(pick('Дорога вільна!', 'Супер!'));
    buttons();
  }
  function clearBlock(b, own) {
    const e = lv.edges[b.edge], q = core.at(e, b.s), p = P(q.u, q.v);
    b.bump = t;
    spark(p[0], p[1], 14, b.type === 'heap' ? [theme.heap || '#fff', '#fff'] : GOLD);
    if (!run.hit(b)) { audio.sfx('pop'); return; }
    audio.sfx({ log: 'pop', heap: 'pop', light: 'ding', bridge: 'clank' }[b.type] || b.type);
    if (own) audio.speak(b.type === 'light' || b.type === 'bridge' ? pick('Дорога вільна!', 'Супер!') : PRAISE[lv.n % 4]);
  }

  // --- лічба в депо ---
  // Предмети у вагончиках: у відніманні останні вже забрали, їх не рахуємо.
  function loads() {
    const q = run.job();
    return isMinus(q) ? [q.answer] : q.parts;
  }
  // Рахуємо дотиками: кожен дотик до вагончика — наступний предмет і його число.
  function countOne() {
    const all = ask.q.answer;
    ask.mark = ask.mark >= all ? 1 : ask.mark + 1;
    ask.markT = t;
    audio.star(1 + (ask.mark - 1) % 6);
    audio.speak(ask.mark + '!');
  }
  function answer(i) {
    const q = ask.q, x = q.options[i], num = q.type === 'num';
    if (ask.doneT || ask.off.indexOf(i) >= 0) return;
    if (x !== q.answer) {
      misses++; ask.wrong++; ask.off.push(i); ask.shake = 0.5; ask.bad = i;
      audio.sfx('wrong');
      audio.speak(pick('Порахуймо разом!', 'Спробуємо ще раз!'));
      if (num) { ask.auto = true; ask.autoT = 1.4; ask.mark = 0; } else sayTask(true);
      return;
    }
    ask.doneT = t; ask.auto = false;
    if (root.stats) {
      const sign = isMinus(q) ? ' − ' : ' + ';
      root.stats.answer(num ? (q.op === 'count' ? 'number' : 'math') : 'letter', q.op === 'count' || !num ? String(x) : q.parts.join(sign), !ask.wrong && !ask.helped);
    }
    progress.stars += ask.wrong ? 1 : 2;
    audio.sfx('ding');
    const p = optionPos(i);
    spark(p[0], p[1], 26, PARTY);
    audio.speak(num ? x + '!' : x);
    audio.speak(PRAISE[(run.trip + lv.n) % 4], true);
  }

  // --- навантаж сам ---
  function pilePos(i) { return [view.bw / 2 + (i % 5 - 2) * 78, (view.tall ? 660 : 412) + Math.floor(i / 5) * (view.tall ? 86 : 74)]; }
  function putOne() {
    if (load.doneT || !load.pile) return;
    const from = pilePos(load.pile - 1);
    load.pile--; load.got++; idle = 0;
    load.fly.push({ from: from, k: load.got - 1, t: 0 });
    audio.star(1 + (load.got - 1) % 6);
    audio.speak(load.got + '!');
    buttons();
  }
  function takeBack() {
    if (load.doneT || !load.got) return;
    load.got--; load.pile++; idle = 0;
    audio.sfx('pop');
    if (load.got) audio.speak(load.got + '!');
    buttons();
  }
  // «Руш!» натиснуто: скільки треба — їдемо, ні — кажемо, забагато чи замало.
  function checkLoad() {
    if (load.doneT || !load.got) return;
    const more = load.q.answer - load.got;
    idle = 0;
    if (more) { misses++; load.tries++; load.badT = t; audio.sfx('wrong'); audio.speak(more > 0 ? pick('Ще трішки!', 'Ще!') : pick('Забагато!', 'Спробуємо ще раз!')); return; }
    load.doneT = t;
    progress.stars += load.tries ? 1 : 2;
    if (root.stats) root.stats.answer('number', String(load.q.answer), !load.tries && !load.helped);
    audio.sfx('ding');
    audio.speak(PRAISE[(run.trip + lv.n) % 4], true);
    buttons();
  }
  function loadStep(dt) {
    load.fly.forEach(function (f) { f.t += dt; });
    load.fly = load.fly.filter(function (f) { return f.t < 0.4; });
    if (load.doneT) { if (t - load.doneT > 1.4) { audio.sfx('train'); setState('depart'); } return; }
    if (audio.isSpeaking() && !load.got) idle = Math.min(idle, 1);
    if (idle > 14) { // допомагаємо по одному кроку
      if (!load.helped) { load.helped = true; misses++; }
      const more = load.q.answer - load.got;
      if (more > 0) putOne(); else if (more < 0) takeBack(); else checkLoad();
      idle = 11.5;
    }
    buttons();
  }

  // --- на станції ---
  function arrived() {
    const q = run.job();
    audio.sfx('ding');
    if (q.type === 'home') { // звірятко вистрибує просто на мапі
      const h = house(lv.stations[run.target()]);
      lv.stations[run.target()].served = true;
      audio.speak(core.WHO[q.who][2]);
      spark(h[0], h[1], 26, PARTY);
      return;
    }
    audio.speak(pick('Потяг прибув!', 'Приїхали!'));
    if (lv.c < 2 && root.voiceData) { const k = q.type === 'letter' ? 'Причепи літеру до потяга!' : 'Торкнись вагончика!'; if (root.voiceData[k]) audio.speak(k, true); }
    give = { q: q, got: 0, t: 0, from: -1, items: [], left: q.type === 'num' ? loads().slice() : lv.wagons.map(function () { return 1; }), endT: 0 };
    if (q.op === 'pick') { give.board = true; give.left = [q.parts[1]]; }
    if (q.op === 'drop') { give.drop = true; give.left = [q.parts[0]]; audio.speak(pick('Дай кожному, скільки просить!', 'Порахуй...'), true); }
    build = q.type === 'letter' ? { items: [{ w: Object.assign({}, lv.wagons[q.at], { hole: false }), i: 0, on: false, slot: q.at, t: 0, shake: 0 }] } : null;
    setState('give');
  }
  // Дотик до вагончика: з нього все по одному вистрибує, а ми рахуємо.
  function openWagon(i) {
    if (give.drop) { if (give.got < give.q.parts[1] && give.t <= 0) dropOne(); return true; }
    if (give.endT || give.from >= 0 || !give.left[i]) return false;
    give.from = i; give.t = 0.05; idle = 0;
    audio.sfx('pop');
    return true;
  }
  function takeLetter() {
    const it = build.items[0];
    if (it.on) return;
    it.on = true; it.t = 0; idle = 0;
    audio.sfx('clank');
    audio.speak(give.q.answer);
    run.lastLetter = run.trip === lv.trips.length - 1;
    if (run.lastLetter) { audio.speak([core.wordKey(lv.word)], true); if (root.stats) root.stats.word(lv.word[0]); }
    audio.speak(run.lastLetter ? pick('Слово готове!', 'Ура!') : PRAISE[run.trip % 4], true);
    give.endT = t;
  }
  function giveStep(dt) {
    give.items.forEach(function (it) { it.t += dt; });
    if (build) build.items[0].t += dt;
    if (give.joyT && !give.honk && t > give.joyT) { give.honk = true; audio.sfx('honk'); } // потяг радіє гудком
    if (stateT < 1) return;
    if (give.endT) {
      const past = t - give.endT;
      if (past > (run.lastLetter ? 3.6 : 2.8) && (!audio.isSpeaking() || past > 7)) nextTrip(); // подяку дослухаємо
      return;
    }
    if (build) { if (idle > 9) takeLetter(); return; }
    if (give.drop) { // кожен дотик — один гостинець; зайвого не візьмуть
      give.t -= dt;
      if (give.got === give.q.parts[1]) { if (give.items[give.items.length - 1].t > 1.3) { ask = newAsk(give.q); setState('ask'); if (root.voiceData && root.voiceData['Скільки лишилося?']) audio.speak('Скільки лишилося?', true); sayTask(true); } }
      else if (idle > 9) { dropOne(); idle = 7.5; }
      return;
    }
    if (give.board && !give.left[0]) { // усі сіли — рахуємо, скільки їде
      if (give.items[give.items.length - 1].t > 1.1) { ask = newAsk(give.q); setState('ask'); sayTask(true); }
      return;
    }
    if (give.from < 0) { // не знає, що робити, — вагончик відкриється сам
      if (idle > 9) openWagon(nextFull());
      return;
    }
    give.t -= dt;
    if (give.t > 0) return;
    if (give.board) { boardOne(); return; }
    const i = give.from, p = itemPos(i, give.left[i] - 1), dog = give.q.type === 'color', slow = lv.c < 2;
    give.left[i]--; give.got++;
    give.items.push({ from: p, t: 0, n: give.got });
    give.t = slow ? 0.88 : give.got < 3 ? 0.4 : 0.18; // далі швидше: дитина вже все порахувала
    audio.star(1 + (give.got - 1) % 6);
    // На перших рівнях рахуємо вголос кожен предмет, далі — швидше й лише скільки вже разом.
    if (slow || !give.left[i] && nextFull() < 0) audio.speak(give.got + '!');
    if (!give.left[i]) { give.from = slow ? -1 : nextFull(); idle = 5; } // після перших рівнів досить одного дотику на весь потяг
    if (nextFull() < 0) {
      give.endT = t + 0.7; give.joyT = t + 0.5;
      const h = basket();
      spark(h[0], h[1], 30, PARTY);
      audio.speak(dog ? 'Приїхали! Хвостики махають на всі боки!' : core.WHO[give.q.who][2], true);
    }
  }
  function dropOne() {
    const from = itemPos(0, give.left[0] - 1);
    give.left[0]--; give.got++; give.t = 0.3; idle = 0;
    give.items.push({ from: from, t: 0, n: give.got });
    audio.star(give.got);
    audio.speak(give.got + '!');
    if (give.got === give.q.parts[1]) { give.joyT = t + 0.5; const h = basket(); spark(h[0], h[1], 26, PARTY); audio.speak(PRAISE[(run.trip + lv.n) % 4], true); }
  }
  // Пасажир перестрибує з перону у вагончик.
  function boardOne() {
    const k = give.got++;
    give.left[0]--;
    give.items.push({ from: waitPos(k), t: 0, n: give.got });
    give.t = 0.8;
    audio.star(1 + k % 6);
    audio.speak(give.got + '!');
  }
  const landed = function () { return give.items.filter(function (it) { return it.t >= 0.5; }).length; };
  const nextFull = function () { for (let i = 0; i < give.left.length; i++) if (give.left[i]) return i; return -1; };
  function nextTrip() {
    const q = run.job();
    if (q.type === 'letter') lv.wagons[q.at].hole = false;
    lv.stations[q.st].served = true;
    build = null;
    run.leave();
    if (run.state === 'done') startFinal(); else { audio.sfx('train'); openTrip(); }
  }
  function finishLevel() {
    core.merge(progress, read(KEY));
    progress.level = Math.max(progress.level, lv.n + 1); // друга вкладка могла пройти цей самий рівень
    core.adapt(progress, misses);
    write(KEY, JSON.stringify(progress));
    if (root.stats) root.stats.level({ steam: 'Паровоз', diesel: 'Тепловоз', fast: 'Швидкий потяг' }[lv.loco.shape]);
    audio.sfx('win');
    audio.speak(lv.kind === 'pick' ? pick('Усі пасажири на місцях! Дякують водію!', 'Усі станції задоволені!') : 'Усі станції задоволені!', true);
    setState('party');
  }

  // --- кінцева станція: коротка гра без лічби-іспиту ---
  function startFinal() {
    const rng = core.rngOf(lv.c * 13 + 5), kind = lv.final;
    fin = { kind: kind, endT: 0, got: 0, foam: [], sponge: null };
    if (kind === 'wash') {
      // Плями по всьому паровозу, у його власних координатах.
      fin.mud = [[-50, -36], [-24, -56], [-14, -32], [14, -48], [34, -82], [54, -60], [44, -32]].map(function (q) { return { x: q[0] + rng() * 8 - 4, y: q[1] + rng() * 6 - 3, r: 8 + rng() * 4, hp: 1 }; });
      audio.speak(pick('Помий потяг!', 'Помий машинку!'), true);
    } else if (kind === 'balloons') {
      const aim = Math.floor(rng() * BALLOONS.length), n = 3 + (lv.c > 5 ? 1 : 0), all = [];
      for (let i = 0; i < 8; i++) all.push({ c: i < n ? aim : (aim + 1 + i % 4) % BALLOONS.length, gone: false, shake: 0 });
      for (let i = 7; i > 0; i--) { const j = Math.floor(rng() * (i + 1)), q = all[i]; all[i] = all[j]; all[j] = q; }
      fin.aim = aim; fin.need = n; fin.balloons = all;
      audio.speak(BALLOONS[aim][1], true);
    } else {
      const who = Object.keys(core.WHO).filter(function (w) { return w !== 'baba'; }), from = Math.floor(rng() * who.length), n = lv.c < 9 ? 2 : 3;
      fin.food = lv.kind === 'word' || lv.build || lv.kind === 'pick' || lv.kind === 'home' ? core.CARGO[lv.c % 4][0] : lv.cargo[0];
      fin.guests = Array.from({ length: n }, function (_, i) { return { pic: core.WHO[who[(from + i) % who.length]][0], want: 1 + Math.floor(rng() * 3), got: 0, hop: 0, no: 0 }; });
      if (fin.guests[0].want === fin.guests[1].want) fin.guests[1].want = fin.guests[1].want % 3 + 1;
      fin.pile = fin.guests.reduce(function (a, g) { return a + g.want; }, 0);
      fin.fly = [];
      audio.speak(pick('Дай кожному, скільки просить!', 'Тваринки хочуть гостинців!'), true);
    }
    setState('final');
  }
  function finalStep(dt) {
    fin.foam.forEach(function (f) { f.life -= dt; f.y -= 24 * dt; });
    fin.foam = fin.foam.filter(function (f) { return f.life > 0; });
    if (fin.balloons) fin.balloons.forEach(function (b) { if (b.shake > 0) b.shake -= dt; });
    if (fin.guests) { fin.guests.forEach(function (g) { g.hop = Math.max(0, g.hop - dt); g.no = Math.max(0, g.no - dt); }); fin.fly.forEach(function (f) { f.t += dt; }); }
    if (audio.isSpeaking() && !fin.got) idle = Math.min(idle, 1);
    if (fin.endT) { if (t - fin.endT > 1.8) finishLevel(); return; }
    if (idle > 10) { // допомагаємо по одному кроку
      idle = 7;
      if (fin.kind === 'wash') scrub(fin.mud.filter(function (m) { return m.hp > 0; })[0], 1);
      else if (fin.kind === 'balloons') pop(fin.balloons.filter(function (b) { return !b.gone && b.c === fin.aim; })[0]);
      else feed(fin.guests.filter(function (g) { return g.got < g.want; })[0]);
    }
  }
  // Після другого промаху поспіль нагадуємо завдання й підсвічуємо, що треба.
  function missed() {
    fin.miss = (fin.miss || 0) + 1;
    if (fin.miss < 2) return;
    fin.miss = 0; fin.glowT = t;
    if (fin.balloons) audio.speak(BALLOONS[fin.aim][1]); else audio.speak(pick('Дай кожному, скільки просить!', 'Тваринки хочуть гостинців!'));
  }
  const glows = function () { return fin.glowT && t - fin.glowT < 3.5; };
  function finalDone() {
    fin.endT = t;
    audio.sfx('gift');
    audio.speak(pick('Готово!', PRAISE[lv.n % 4]), true);
    spark(view.bw / 2, view.bh / 2, 40, PARTY);
  }
  // Де стоїть паровоз на мийці: велика картинка збоку.
  function washAt() { const k = Math.min(view.tall ? 3 : 3.3, (view.w - 40) / 190); return { x: view.bw / 2 - 2 * k, y: view.tall ? 620 : 470, s: k }; }
  function scrub(m, force) {
    if (!m || m.hp <= 0) return;
    const a = washAt(), x = a.x + m.x * a.s, y = a.y + m.y * a.s;
    m.hp -= force;
    for (let i = 0; i < 3; i++) fin.foam.push({ x: x + (Math.random() - 0.5) * 60, y: y + (Math.random() - 0.5) * 50, r: 6 + Math.random() * 14, life: 0.5 + Math.random() * 0.8 });
    if (fin.foam.length > 90) fin.foam.splice(0, fin.foam.length - 90);
    if (m.hp > 0) return;
    fin.got++;
    audio.star(1 + (fin.got - 1) % 6);
    spark(x, y, 8, ['#fff', '#b3e5fc']);
    if (fin.got === fin.mud.length) finalDone();
  }
  function rub(p, force) {
    if (fin.endT) return;
    const a = washAt();
    fin.sponge = p; idle = 0;
    fin.mud.forEach(function (m) { if (Math.hypot(a.x + m.x * a.s - p[0], a.y + m.y * a.s - p[1]) < 62) scrub(m, force); });
  }
  function balloonPos(i) {
    const cols = view.tall ? 3 : 4, row = Math.floor(i / cols), inRow = Math.min(cols, 8 - row * cols), k = fin.balloons[i];
    return [view.bw / 2 + (i % cols - (inRow - 1) / 2) * (view.tall ? 170 : 180) + Math.sin(t * 1.3 + i * 2) * 10 + (k.shake > 0 ? Math.sin(k.shake * 50) * 9 : 0),
      (view.tall ? 330 : 205) + row * (view.tall ? 190 : 205) + Math.sin(t * 1.8 + i) * 9];
  }
  function pop(b) {
    if (!b || b.gone || fin.endT) return;
    if (b.c !== fin.aim) { b.shake = 0.5; audio.sfx('cone'); missed(); return; }
    const p = balloonPos(fin.balloons.indexOf(b));
    b.gone = true; fin.got++; fin.miss = 0; idle = 0;
    audio.sfx('pop');
    audio.speak(fin.got + '!');
    spark(p[0], p[1], 26, [BALLOONS[b.c][0], '#fff']);
    if (fin.got === fin.need) finalDone();
  }
  function guestPos(i) { const n = fin.guests.length; return [view.bw / 2 + (i - (n - 1) / 2) * (view.tall ? 178 : 250), view.tall ? 420 : 210]; }
  function feed(g) {
    if (!g || fin.endT) return;
    if (g.got >= g.want) { g.no = 0.5; audio.sfx('cone'); missed(); return; } // уже наївся
    const p = guestPos(fin.guests.indexOf(g));
    g.got++; g.hop = 0.5; fin.pile--; fin.got++; fin.miss = 0; idle = 0;
    fin.fly.push({ to: p, t: 0 });
    audio.star(fin.got);
    if (g.got === g.want) spark(p[0], p[1], 16, PARTY);
    audio.speak(g.got + '!');
    if (!fin.pile) finalDone();
  }
  function tapFinal(p) {
    if (fin.endT) { spark(p[0], p[1], 12, PARTY); return; }
    if (fin.kind === 'wash') { rub(p, 0.5); return; }
    if (fin.kind === 'balloons') {
      const near = fin.balloons.filter(function (b, i) { const q = balloonPos(i); return !b.gone && Math.hypot(q[0] - p[0], q[1] - p[1]) < 74; })[0];
      if (near) pop(near); else spark(p[0], p[1], 6, GOLD);
      return;
    }
    const g = fin.guests.filter(function (_, i) { const q = guestPos(i); return Math.abs(q[0] - p[0]) < 90 && Math.abs(q[1] - p[1]) < 150; })[0];
    if (g) feed(g); else spark(p[0], p[1], 6, GOLD);
  }

  // --- палець ---
  function down(e) {
    audio.wake();
    if (!lv) return;
    e.preventDefault();
    const p = toWorld(e);
    idle = 0;
    if (state === 'build') { tapWagon(p); return; }
    if (state === 'ask') { tapAsk(p); return; }
    if (state === 'give') { tapGive(p); return; }
    if (state === 'load') { tapLoad(p); return; }
    if (state === 'final') { tapFinal(p); return; }
    if (state === 'gift' && stateT > 0.9) { for (let i = 0; i < 2; i++) { const q = giftPos(i); if (Math.abs(p[0] - q[0]) < 125 * q[2] && Math.abs(p[1] - q[1]) < 90 * q[2]) { takeLoco(i); return; } } }
    if (state === 'party' || state === 'gift') { spark(p[0], p[1], 22, PARTY); audio.star(1 + Math.floor(Math.random() * 6)); if (state === 'party') audio.sfx('pop'); return; }
    if (state !== 'run') { spark(p[0], p[1], 6, GOLD); return; }
    const far = function (q) { return Math.hypot(q[0] - p[0], q[1] - p[1]); }, reach = Math.max(48, 34 / view.s);
    let best = null, bd = reach + 14;
    lv.switches.forEach(function (s) { const d = Math.min(far(button(s)), far(P(s.u, s.v))); if (d < bd) { bd = d; best = s; } });
    // Корівка чи стрілка — що ближче до пальця.
    const b = run.block(), q0 = b && core.at(lv.edges[b.edge], b.s), db = b ? far(P(q0.u, q0.v)) : 1e9;
    if (db < reach + 18 && !(best && bd < Math.max(38, db))) { clearBlock(b, true); return; }
    if (best) { toggle(best.i); return; }
    const st = lv.stations.filter(function (s) { return far(house(s)) < 66; })[0];
    if (st) { st.hop = 0.5; audio.sfx('pop'); if (st.i === run.target()) { sayWay(); shownT = Math.max(shownT, 9); } return; }
    if (far([card().x, card().y]) < 90) { sayWay(); return; }
    // Можна торкнутись і самої колії: стрілка стане в її бік.
    let rail = null, rd = 40;
    lv.edges.forEach(function (e) {
      if (e.i !== lv.start) for (let s = 40; s < e.len; s += 16) { const q = core.at(e, s), d = far(P(q.u, q.v)); if (d < rd) { rd = d; rail = e; } }
    });
    const onTrain = [0, 1, 2, 3, 4, 5].some(function (i) { if (i > run.cars) return false; const q = place(i); return far(P(q.u, q.v)) < 46; });
    if (rail && !onTrain) {
      const s = lv.switches[rail.from.sw];
      if (s.outs[s.state] !== rail.i) toggle(s.i); else spark(p[0], p[1], 6, GOLD);
      return;
    }
    for (let i = 0; i <= run.cars; i++) {
      const q = place(i);
      if (far(P(q.u, q.v)) < 46) { if (run.state === 'ready') go(); else { audio.sfx('train'); puff(4); } return; }
    }
    spark(p[0], p[1], 6, GOLD);
  }
  function tapAsk(p) {
    for (let i = 0; i < 2; i++) { // звірок підстрибує, а завдання чекає
      const a = petPos(i);
      if (Math.abs(p[0] - a[0]) < 62 * a[2] && p[1] < a[1] + 14 && p[1] > a[1] - 118 * a[2]) { if (t - petT[i] > 0.4) { petT[i] = t; audio.sfx('pop'); spark(a[0], a[1] - 80 * a[2], 8, GOLD); } return; }
    }
    if (ask.doneT) { spark(p[0], p[1], 10, PARTY); return; }
    for (let i = 0; i < ask.q.options.length; i++) {
      const o = optionPos(i);
      if (Math.abs(p[0] - o[0]) < o[2] / 2 + 8 && Math.abs(p[1] - o[1]) < o[2] / 2 + 12) { answer(i); return; }
    }
    const y = yard();
    if (p[1] < y.y + 20 && p[1] > panelY() + 60) {
      if (ask.q.type === 'num') { if (!ask.auto) countOne(); return; }
      const w = lv.wagons[wagonAt(p)];
      if (w && !w.hole) { audio.speak(w.text); return; }
    }
    sayTask();
  }
  // Котрий вагончик потяга під пальцем; -1 — жоден.
  function wagonAt(p) {
    const y = yard(), i = Math.round(((p[0] - y.x) / y.s - y.first) / y.pitch);
    return p[1] < y.y + 25 && p[1] > y.y - 210 * y.s && i >= 0 && i < y.n && Math.abs((p[0] - y.x) / y.s - y.first - i * y.pitch) < y.pitch / 2 ? i : -1;
  }
  function tapLoad(p) {
    if (wagonAt(p) === 0 && load.got) { takeBack(); return; }
    const a = pilePos(0);
    if (p[1] > a[1] - 60 && p[1] < a[1] + 150 && Math.abs(p[0] - view.bw / 2) < 230) { putOne(); return; }
    spark(p[0], p[1], 6, GOLD);
    if (p[1] < panelY() + 60) sayTask();
  }
  function tapGive(p) {
    if (stateT < 1) return;
    if (build) { const a = loosePos(build.items[0]); if (Math.hypot(p[0] - a[0], p[1] - a[1] + 40) < 110) takeLetter(); else spark(p[0], p[1], 6, GOLD); return; }
    const i = wagonAt(p);
    if (i >= 0 && !give.board && openWagon(i)) return;
    if (give.board && i === 1 && openWagon(0)) return;
    // Торкнувся того, хто чекає, — теж правильно.
    const h = basket();
    if (Math.abs(p[0] - h[0]) < 280 && Math.abs(p[1] - h[1]) < 110 && openWagon(nextFull())) return;
    spark(p[0], p[1], 6, GOLD);
  }

  // Перше порожнє місце; -1 — потяг зібрано.
  function nextSlot() {
    for (let i = 0; i < lv.wagons.length; i++) if (lv.given.indexOf(i) < 0 && !build.items.some(function (q) { return q.on && q.slot === i; })) return i;
    return -1;
  }
  function tapWagon(p) {
    if (build.doneT) return;
    const it = build.items.filter(function (q) { const a = loosePos(q); return !q.on && Math.abs(a[0] - p[0]) < 58 * a[2] && p[1] > a[1] - 100 * a[2] && p[1] < a[1] + 30 * a[2]; })[0];
    if (!it) { spark(p[0], p[1], 6, GOLD); return; }
    if (!core.same(it.w, lv.wagons[nextSlot()])) { misses++; it.shake = 0.5; audio.sfx('wrong'); return; }
    hitch(it);
  }
  function hitch(it) {
    const slot = nextSlot(), w = it.w;
    it.on = true; it.t = 0; it.slot = slot;
    if (w.text) w.color = lv.wagons[slot].color;
    audio.sfx('clank');
    if (w.num && w.num < 11) audio.speak(w.num + '!'); else audio.star(1 + slot);
    if (nextSlot() < 0) {
      audio.speak(PRAISE[lv.n % 4], true);
      audio.speak('Хаскі їдуть у вагончиках! Чух-чух!', true);
      build.doneT = t;
    }
  }
  // Що чіпляти далі (підказка рукою й самодопомога).
  function helpItem() { const w = lv.wagons[nextSlot()]; return w && build.items.filter(function (q) { return !q.on && core.same(q.w, w); })[0]; }

  // --- час ---
  function update(dt) {
    t += dt; stateT += dt; idle += dt; shownT += dt;
    bits.forEach(function (b) { b.life -= dt; b.vy += 500 * dt; b.x += b.vx * dt; b.y += b.vy * dt; });
    bits = bits.filter(function (b) { return b.life > 0; });
    smoke.forEach(function (b) { b.life -= dt; b.r += 16 * dt; b.y -= 22 * dt; b.x += b.vx * dt; });
    smoke = smoke.filter(function (b) { return b.life > 0; });
    floats.forEach(function (f) { f.t += dt; });
    floats = floats.filter(function (f) { return f.t < 1.2; });
    if (!lv) return;
    lv.stations.forEach(function (s) { if (s.hop > 0) s.hop -= dt; });
    if (state === 'enter' && (later(run.job()) || run.job().type === 'home')) { if (stateT > (lv.fresh ? 2.6 : 1.8)) { audio.sfx('train'); setState('depart'); } } else if (state === 'enter' && stateT > 1.1) setState(ask ? 'ask' : load ? 'load' : 'build');
    if (state === 'build') {
      build.items.forEach(function (it) { it.t += dt; if (it.shake > 0) it.shake -= dt; });
      if (!build.doneT && idle > 18) { const h = helpItem(); idle = 8; if (h) { misses++; hitch(h); } }
      if (build.doneT && t - build.doneT > 2.4) { audio.sfx('train'); setState('depart'); }
    }
    if (state === 'ask') askStep(dt);
    if (state === 'load') loadStep(dt);
    if (state === 'depart' && stateT > 1.2) startTrip();
    if (state === 'run') runStep(dt);
    if (state === 'give') giveStep(dt);
    if (state === 'final') finalStep(dt);
    if (state === 'party') {
      if (Math.floor(stateT * 2.2) !== Math.floor((stateT - dt) * 2.2)) spark(-view.ox + Math.random() * view.w, -view.oy + Math.random() * view.h * 0.5, 18, PARTY);
      if (stateT > 4) { setState('gift'); audio.sfx('gift'); audio.speak('Новий паровоз!', true); audio.speak(pick('Вибери потяг!', 'Вибери, чим поїдеш далі!'), true); spark(view.bw / 2, view.bh / 2, 50, PARTY); }
    }
    if (state === 'gift' && stateT > 14 && idle > 8) takeLoco(0);
  }

  function askStep(dt) {
    if (ask.shake > 0) ask.shake -= dt;
    if (ask.doneT) { if (t - ask.doneT > 1.9) { if (later(ask.q)) nextTrip(); else { audio.sfx('train'); setState('depart'); } } return; }
    if (audio.isSpeaking() && !ask.auto) idle = Math.min(idle, 1); // думати починаємо, коли завдання дослухано
    if (ask.auto) { // рахуємо разом, а відповідь дитина вибирає сама
      ask.autoT -= dt; idle = 0;
      if (ask.autoT <= 0) {
        if (ask.mark >= ask.q.answer) { ask.auto = false; return; }
        countOne();
        ask.autoT = 0.95; // щоб число встигло прозвучати
      }
    } else if (idle > 11 && !ask.helped) {
      ask.helped = true; misses++;
      if (ask.q.type === 'num') { ask.auto = true; ask.mark = 0; ask.autoT = 0.3; audio.speak(pick('Торкайся вагончика й рахуй!', 'Порахуймо разом!', 'Порахуй...')); } else { idle = 6; sayTask(); }
    } else if (idle > 26) answer(ask.q.options.indexOf(ask.q.answer)); // зовсім не знає — покажемо
  }

  // Наступний будиночок без повернення в депо.
  function openNext() {
    stars.forEach(function (q) { if (!q.gift) q.got = false; });
    startTrip();
  }
  function runStep(dt) {
    const was = run.state;
    if (was === 'arrive' && run.job().type === 'home') { if (run.t > 1.5 && (!audio.isSpeaking() || run.t > 5)) run.goHome(); }
    if (was === 'ready') {
      if (audio.isSpeaking()) idle = 0; // думати починаємо, коли завдання дослухано
      // Не знає, що робити: рука покаже (див. hint), а згодом гра допоможе сама.
      if (idle > 16) { const w = run.wrongSwitches()[0]; if (w !== undefined) { toggle(w); idle = 11; } else go(); }
    } else if (was === 'wait' && run.t > 9) toggle(run.need);
    else if (was === 'block' && run.t > 10) { clearBlock(run.block()); run.t = 9; }
    const e = run.update(dt);
    if (Math.abs(run.speed) > 20 && (chug += Math.abs(run.speed) * dt) > 46) { chug = 0; audio.sfx('chug'); puff(1); }
    // Зірочки на рейках збираються самі: кожна дзвенить вище.
    if (run.state === 'go') {
      const on = run.route[run.route.length - 1], head = run.s - run.route.slice(0, -1).reduce(function (a, i) { return a + lv.edges[i].len; }, 0);
      stars.forEach(function (q) {
        if (q.got || q.edge !== on || head < q.s) return;
        q.got = true; progress.stars += q.gift ? 5 : 1;
        const a = core.at(lv.edges[q.edge], q.s), p = P(a.u, a.v);
        spark(p[0], p[1], q.gift ? 40 : 14, q.gift ? PARTY : GOLD);
        if (q.gift) { audio.sfx('gift'); audio.speak(pick('Сюрприз!', 'Супер!'), true); floats.push({ x: p[0], y: p[1] - 30, text: '+5 ⭐', t: 0 }); } else audio.star(stars.filter(function (x) { return x.got; }).length);
      });
    }
    if (!e) return;
    if (e === 'block') { audio.sfx('train'); audio.speak(BLOCK[run.block().type][1]); idle = 0; }
    else if (e === 'wrong') {
      misses++;
      audio.sfx('wrong');
      audio.speak('Ой, не туди! Їдемо назад!');
      const last = lv.edges[run.route[run.route.length - 1]].to.station;
      if (last !== undefined) lv.stations[last].no = t; // а міг упертися в закриту колію
    } else if (e === 'wait') audio.speak('Перемкни стрілку!');
    else if (e === 'resume') {
      audio.sfx('train');
      // Після другої помилки решту стрілок гра ставить сама.
      if (run.wrong > 1) run.wrongSwitches().forEach(function (i) { toggle(i); });
    } else if (e === 'arrive') arrived();
    else if (e === 'home') openNext();
    else if (e === 'done') { lv.wagons.forEach(function (w) { w.gone = true; }); startFinal(); return; }
    buttons();
  }
  function puff(n) {
    if (lv.loco.shape === 'fast') return;
    const q = place(0), a = q.a + turn(), p = P(q.u, q.v);
    for (let i = 0; i < n; i++) smoke.push({ x: p[0] + Math.cos(a) * 12, y: p[1] + Math.sin(a) * 12 - 8, vx: (Math.random() - 0.5) * 20, r: 8, life: 1.1 });
    if (smoke.length > 60) smoke.splice(0, smoke.length - 60);
  }

  // --- де що стоїть ---
  // 0 — локомотив, далі вагончики.
  const BIG = 1.2; // у скільки разів потяг більший за свій малюнок
  function place(i) { return run.at(run.s - (i ? core.LOCO + core.WAGON * (i - 0.5) - 2 : 39 * BIG)); }
  function house(s) { return P(view.tall ? 916 : 908, s.v); }
  // Кнопка стрілки — поруч із колією, щоб потяг її не ховав.
  function button(s) { const b = core.buttonAt(s); return P(b[0], b[1]); }
  // Поруч із кнопкою звуку, а не під нею (на iPhone з вирізом вона зсунута).
  function card() {
    if (view.tall) return { x: 122 - view.ox * 0.5, y: 880 };
    const r = $('sound').getBoundingClientRect();
    return { x: Math.max(128 - view.ox * 0.6, (r.right + 10) / view.s - view.ox + 110), y: 84 };
  }
  // Депо й станція збоку: паровоз ліворуч, вагончики за ним. first — де перший вагончик, pitch — крок між ними.
  function yard() {
    const q = run.job() || lv.trips[lv.trips.length - 1], num = q.type === 'num', n = num ? (isMinus(q) ? 1 : q.parts.length) : lv.wagons.length;
    const cols = view.tall ? (n > 2 || q.op === 'pick' ? 2 : 3) : 5, pitch = num ? cols * 32 + 34 : 112, first = 90 + pitch / 2 + 2, wide = 92 + first - pitch / 2 + n * pitch;
    const s = Math.min(num ? 1.45 : 1.5, (view.w - 36) / wide);
    return { s: s, n: n, num: num, cols: cols, pitch: pitch, first: first, x: view.bw / 2 - wide * s / 2 + 88 * s, y: view.tall ? 480 : 322 };
  }
  const panelY = function () { return view.tall ? Math.max(120, 150 - view.oy * 0.3) : 66; };
  function slotPos(i) { const q = yard(); return [q.x + (q.first + i * q.pitch) * q.s, q.y, q.s]; }
  // Предмет k у вагончику i: рядами знизу вгору.
  function itemPos(i, k) {
    const q = yard(), a = slotPos(i);
    if (!q.num) return [a[0], a[1] - 78 * q.s];
    return [a[0] + (k % q.cols - (q.cols - 1) / 2) * 32 * q.s, a[1] - (72 + Math.floor(k / q.cols) * 32) * q.s];
  }
  function waitPos(k) { const h = basket(), n = give.q.parts[1]; return [h[0] + (k - (n - 1) / 2) * 92, h[1] - 6]; }
  function basket() { return view.tall ? [view.bw / 2, 730] : [view.bw / 2, 462]; }
  // Кнопки відповідей.
  function optionPos(i) {
    const size = view.tall ? 138 : 112, step = view.tall ? 172 : 170;
    return [view.bw / 2 + (i - (ask.q.options.length - 1) / 2) * step, view.tall ? 730 : 458, size];
  }
  // Вагончики, з яких вибираємо: на вертикальному екрані — двома рядами, щоб були великі.
  function loosePos(it) {
    const n = build.items.length, row = view.tall && n > 3 ? Math.ceil(n / 2) : n, r = Math.floor(it.i / row), inRow = r ? n - row : row;
    const s = Math.min(1.5, (view.w - 40) / (row * 122)), a = [view.bw / 2 + (it.i % row - (inRow - 1) / 2) * 124 * s, (view.tall ? 690 : 482) + r * 165, s];
    if (!it.on) return a;
    const b = slotPos(it.slot), k = Math.min(1, it.t / 0.45), e = k * k * (3 - 2 * k);
    return [a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e - Math.sin(k * Math.PI) * 70, a[2] + (b[2] - a[2]) * e];
  }

  // --- малювання ---
  function paintGround() {
    ground.width = canvas.width; ground.height = canvas.height;
    const g = ground.getContext('2d'), rng = core.rngOf(lv.n + 500);
    art.use(g);
    g.setTransform(view.k, 0, 0, view.k, view.ox * view.k, view.oy * view.k);
    const X = -view.ox, Y = -view.oy;
    g.fillStyle = theme.a; g.fillRect(X, Y, view.w, view.h);
    g.fillStyle = theme.b; // смуги килима
    for (let i = -2; i < 26; i++) if (i % 2) { g.save(); g.translate(X, Y); g.transform(1, 0, -0.35, 1, 0, 0); g.fillRect(i * 90, 0, 90, view.h + 10); g.restore(); }
    const rails = [];
    lv.edges.forEach(function (e) { for (let s = 0; s <= e.len; s += 24) { const q = core.at(e, s); rails.push(P(q.u, q.v)); } });
    const busy = lv.stations.map(house).concat(lv.switches.map(button), [[card().x, card().y]]);
    const free = function (x, y, r) {
      return !rails.some(function (q) { return Math.hypot(q[0] - x, q[1] - y) < r; }) && !busy.some(function (q) { return Math.hypot(q[0] - x, q[1] - y) < r + 45; });
    };
    if (lv.river) river(g);
    const dry = function (x, y) { return !lv.river || Math.abs((view.tall ? core.L - y : x) - lv.river) > 85; };
    // Ставок, а далі дерева й квіти там, де немає колій.
    for (let k = 0; k < 60; k++) {
      const x = X + 80 + rng() * (view.w - 160), y = Y + 70 + rng() * (view.h - 140);
      if (!free(x, y, 88) || !dry(x, y)) continue;
      g.beginPath(); g.ellipse(x, y, 74, 46, rng(), 0, 7); g.fillStyle = 'rgba(255,255,255,.35)'; g.fill();
      g.beginPath(); g.ellipse(x, y, 66, 39, 0.2, 0, 7); g.fillStyle = theme.pond; g.fill();
      art.pic(theme.bird || (theme === THEMES.winter ? '🐧' : '🦆'), x, y - 6, 36);
      busy.push([x, y]);
      break;
    }
    const put = [];
    for (let k = 0; k < 400 && put.length < 16; k++) {
      const x = X + 24 + rng() * (view.w - 48), y = Y + 28 + rng() * (view.h - 56), size = 30 + rng() * 34;
      if (dry(x, y) && free(x, y, 62 + size * 0.5) && !put.some(function (q) { return Math.hypot(q[0] - x, q[1] - y) < 56; })) put.push([x, y, size, Math.floor(rng() * theme.decor.length)]);
    }
    put.sort(function (a, b) { return a[1] - b[1]; }).forEach(function (q) {
      g.beginPath(); g.ellipse(q[0], q[1] + q[2] * 0.45, q[2] * 0.42, q[2] * 0.13, 0, 0, 7); g.fillStyle = 'rgba(0,0,0,.13)'; g.fill();
      art.pic(theme.decor[q[3]], q[0], q[1], q[2]);
    });
    const all = lv.edges.map(function (e) { return screenPts(e.pts); });
    all.forEach(art.shadow); all.forEach(art.wood); all.forEach(art.grooves);
    if (lv.river) lv.edges.forEach(function (e) { const s = core.crossing(e, lv.river); if (s) { const q = core.at(e, s), p = P(q.u, q.v); art.bridge(p[0], p[1], q.a + turn()); } });
    if (lv.tunnel) [-52, 52].forEach(function (d) { const q = core.at(lv.edges[lv.tunnel.edge], lv.tunnel.s + d), p = P(q.u, q.v); art.portal(p[0], p[1], q.a + turn()); });
    lv.stations.forEach(function (s) { // перон
      const a = P(836, s.v), b = P(view.tall ? 858 : 862, s.v);
      g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineWidth = 58; g.strokeStyle = '#b0bec5'; g.stroke();
    });
    art.use(ctx);
  }

  function river(g) {
    const from = view.tall ? -view.ox - 40 : -view.oy - 40, to = view.tall ? view.w - view.ox + 40 : view.h - view.oy + 40;
    [[96, 'rgba(255,255,255,.4)'], [80, theme.pond], [30, 'rgba(255,255,255,.16)']].forEach(function (l) {
      g.beginPath();
      for (let v = from; v <= to; v += 20) { const p = P(lv.river + Math.sin(v * 0.017 + lv.n) * 9, v); g.lineTo(p[0], p[1]); }
      g.lineWidth = l[0]; g.strokeStyle = l[1]; g.lineCap = 'butt'; g.lineJoin = 'round'; g.stroke();
    });
  }
  // Сніг, листя чи бульбашки: легенький рух у повітрі.
  function weather() {
    const f = { winter: ['#fff', 0], autumn: ['🍂', 0], sea: ['rgba(255,255,255,.55)', 1], space: ['#fff59d', 0], jungle: ['🦋', 1] }[lv.theme];
    if (!f) return;
    const pic = f[0].length < 4 && f[0][0] !== '#', n = pic ? 4 : 16;
    for (let i = 0; i < n; i++) {
      const go = (t * (22 + i % 5 * 7) + i * 137) % (view.h + 40), x = -view.ox + (i * 211 + Math.sin(t * 0.8 + i) * 40) % view.w, y = -view.oy + (f[1] ? view.h + 20 - go : go - 20);
      if (pic) art.pic(f[0], x, y, 26); else art.dot(x, y, 2.5 + i % 4, f[0]);
    }
  }

  function pen(color, w, dash) { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.setLineDash(dash || []); ctx.stroke(); ctx.setLineDash([]); }

  // Яскрава смуга показує, куди зараз поїде потяг: зелена — саме туди, куди треба, помаранчева — ні.
  function routeLights() {
    if (run.state === 'arrive' || run.state === 'home') return;
    const ok = !run.wrongSwitches().length && run.good(run.route[run.route.length - 1]), way = [];
    let i = run.route[run.route.length - 1], from = run.s;
    for (let k = 0; k < run.route.length - 1; k++) from -= lv.edges[run.route[k]].len;
    for (let guard = 0; guard < 8; guard++) {
      const e = lv.edges[i], shut = run.closed().indexOf(i) >= 0, till = shut ? e.len / 2 - 20 : e.len;
      for (let s = Math.max(0, from); s < till; s += 12) { const q = core.at(e, s); way.push([P(q.u, q.v), q.a]); }
      if (e.to.sw === undefined || shut) break;
      const sw = lv.switches[e.to.sw];
      i = sw.outs[sw.state]; from = 0;
    }
    if (way.length < 2) return;
    ctx.beginPath(); way.forEach(function (w, k) { if (k) ctx.lineTo(w[0][0], w[0][1]); else ctx.moveTo(w[0][0], w[0][1]); });
    pen(ok ? 'rgba(67,190,75,.85)' : 'rgba(255,140,0,.8)', 24);
    const move = Math.floor(t * 9) % 5;
    for (let k = 3 + move; k < way.length; k += 5) {
      ctx.save(); ctx.translate(way[k][0][0], way[k][0][1]); ctx.rotate(way[k][1] + turn());
      ctx.beginPath(); ctx.moveTo(-6, -7); ctx.lineTo(4, 0); ctx.lineTo(-6, 7); pen('#fff', 5);
      ctx.restore();
    }
  }
  function drawStars() {
    stars.forEach(function (q) {
      if (q.got) return;
      const a = core.at(lv.edges[q.edge], q.s), p = P(a.u, a.v);
      if (q.gift) { art.dot(p[0], p[1], 30 + Math.sin(t * 5) * 3, 'rgba(255,255,255,.75)'); art.pic('🎁', p[0], p[1] - 2, 46); return; }
      ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(Math.sin(t * 3 + q.edge) * 0.25);
      art.star(0, 0, 17); ctx.fillStyle = '#ffd000'; ctx.fill(); ctx.strokeStyle = '#c77800'; ctx.lineWidth = 3; ctx.lineJoin = 'round'; ctx.stroke();
      ctx.restore();
    });
  }
  function drawSwitches() {
    lv.switches.forEach(function (s) {
      // Стрілка показує вбік помітніше, ніж насправді гнеться колія.
      const p = button(s), a = P(s.u, s.v), busy = run.busy(s.i), want = s.state ? 0.75 : -0.75;
      s.show = s.show === undefined ? want : s.show + (want - s.show) * 0.25;
      ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(a[0], a[1]); pen('#6d4c41', 7);
      art.dot(p[0], p[1] + 4, 35, 'rgba(0,0,0,.2)');
      art.dot(p[0], p[1], 35, '#fff'); art.dot(p[0], p[1], 30, busy ? '#b0bec5' : '#ffb300');
      ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(s.show + turn());
      ctx.beginPath(); ctx.moveTo(-17, 0); ctx.lineTo(13, 0); ctx.moveTo(3, -11); ctx.lineTo(15, 0); ctx.lineTo(3, 11); pen('#fff', 8);
      ctx.restore();
    });
  }
  function drawTrain() {
    const job = run.job();
    for (let i = run.cars; i >= 0; i--) {
      const q = place(i), p = P(q.u, q.v), shake = Math.abs(run.speed) > 20 ? Math.sin(t * 22 + i * 2) * 0.9 : 0, w = i && job.type !== 'num' ? lv.wagons[i - 1 + (job.type === 'home' ? run.trip : 0)] : null;
      ctx.save(); ctx.translate(p[0], p[1] + shake); ctx.rotate(q.a + turn()); ctx.scale(BIG, BIG);
      if (i) { // зчіпка до сусіда попереду
        ctx.beginPath(); ctx.moveTo(24, 0); ctx.lineTo(42, 0); pen('#455a64', 7);
        art.wagonTop(w ? (w.hole ? '#cfd8dc' : w.color) : partColor(i - 1));
      } else art.locoTop(lv.loco, t, theme.dark);
      ctx.restore();
      if (!i) continue;
      if (!w) { if (job.op !== 'pick' || i === 1) art.pic(lv.cargo[0], p[0], p[1] + shake - 2, 38); }
      else if (job.type === 'home') { if (i > 1 || run.state !== 'arrive' && run.state !== 'home') art.pic(core.WHO[w.who][0], p[0], p[1] + shake - 2, 40); }
      else if (job.type === 'color') art.pic('🐶', p[0], p[1] + shake - 2, 36);
      else art.text(w.hole ? '?' : w.text, p[0], p[1] + shake + 1, 32, '#fff', '#37474f');
    }
  }
  function drawStations() {
    // Коли розвозимо додому не вперше, дитина спершу шукає будиночок сама, а сяйво з'являється згодом.
    const shy = run.job().type === 'home' && !lv.fresh && shownT < 5 && run.state === 'ready', aim = shy || run.state === 'home' ? null : lv.stations[run.target()];
    lv.stations.forEach(function (s) {
      const p = house(s), hop = s.hop > 0 ? Math.sin((0.5 - s.hop) / 0.5 * Math.PI) * 12 : 0, no = s.no && t - s.no < 0.7 ? Math.sin((t - s.no) * 40) * 6 : 0, me = s === aim;
      if (me) { // сюди: сяйво навколо будиночка
        const r = 78 + Math.sin(t * 5) * 7, g = ctx.createRadialGradient(p[0], p[1], 20, p[0], p[1], r + 22);
        g.addColorStop(0, 'rgba(255,240,90,1)'); g.addColorStop(0.7, 'rgba(255,214,0,.75)'); g.addColorStop(1, 'rgba(255,214,0,0)');
        art.dot(p[0], p[1], r + 22, g);
      }
      ctx.save(); ctx.translate(p[0] + no, p[1] - hop);
      if (view.tall && lv.stations.length > 3) ctx.scale(0.92, 0.92);
      if (!me && !shy) ctx.globalAlpha = 0.6;
      art.station(s, me);
      ctx.restore();
    });
    if (run.state === 'arrive' && run.job().type === 'home') { // вистрибнуло з вагончика й уже вдома
      const k = Math.min(1, run.t / 0.6), q = place(1), from = P(q.u, q.v), to = house(aim);
      art.pic(core.WHO[run.job().who][0], from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k - Math.sin(k * Math.PI) * 70 - (k >= 1 ? Math.abs(Math.sin(t * 8)) * 16 : 0), 46 + k * 30);
      return;
    }
    if (!aim) return;
    // Велика стрілка стрибає над потрібним будиночком.
    const a = house(aim), k = Math.abs(Math.sin(t * 4)) * 10;
    ctx.save();
    if (view.tall && a[1] + view.oy > 124) ctx.translate(a[0], a[1] - 92 - k * 0.6);
    else if (view.tall) { ctx.translate(a[0], a[1] + 88 + k * 0.6); ctx.rotate(Math.PI); } // угорі тісно — показуємо знизу
    else { ctx.translate(a[0] - 98 - k, a[1] - 44); ctx.rotate(-Math.PI / 2 + 0.5); }
    ctx.beginPath(); ctx.moveTo(0, -20); ctx.lineTo(0, 14); ctx.moveTo(-15, 2); ctx.lineTo(0, 18); ctx.lineTo(15, 2); pen('#fff', 19); pen('#e53935', 11);
    ctx.restore();
  }
  function drawBlocks(under) {
    lv.blocks.forEach(function (b) {
      if (under !== (b.type === 'bridge')) return;
      if (!b.gone && run.block() !== b) return;
      b.seen = b.seen || t;
      if (b.gone && (b.t += 1 / 60) > 0.8) return;
      const q = core.at(lv.edges[b.edge], b.s), p = P(q.u, q.v), k = b.gone ? b.t / 0.8 : -Math.pow(1 - Math.min(1, (t - b.seen) / 0.6), 2);
      if (b.type === 'light' || b.type === 'heap' || b.type === 'bridge') {
        const a = q.a + turn(), bump = b.bump && t - b.bump < 0.3 ? Math.sin((t - b.bump) * 40) * 5 : 0;
        ctx.save(); ctx.translate(p[0] + bump, p[1]);
        if (b.type === 'light') art.light(b.gone, t);
        else if (b.type === 'heap') { if (!b.gone) { ctx.scale(0.5 + b.hits / 6, 0.5 + b.hits / 6); art.heap(theme.heap || '#fff', theme.heapPic); } }
        else { ctx.rotate(a); art.drawbridge(b.gone ? Math.min(1, b.t / 0.5) : 0); }
        ctx.restore();
        return;
      }
      ctx.globalAlpha = 1 - Math.abs(k);
      art.pic(BLOCK[b.type][0], p[0] + k * 90, p[1] - 8 - Math.abs(Math.sin((b.gone ? b.t * 12 : t * 2.4))) * (b.type === 'log' ? k * 30 : 7), 58);
      ctx.globalAlpha = 1;
    });
  }
  function drawClosed() {
    
    run.closed().forEach(function (i) {
      const e = lv.edges[i], q = core.at(e, e.len / 2), p = P(q.u, q.v), k = Math.min(1, shownT * 3), wob = run.state === 'turn' && run.route[run.route.length - 1] === i ? Math.sin(t * 30) * 5 : 0;
      ctx.save(); ctx.translate(p[0] + wob, p[1]); ctx.scale(k, k);
      art.dot(0, 5, 31, 'rgba(0,0,0,.25)'); art.dot(0, 0, 31, '#fff'); art.dot(0, 0, 27, '#e53935'); art.box(-18, -6, 36, 12, 4, '#fff');
      ctx.restore();
    });
  }
  // Що й кому веземо.
  function drawCard() {
    const q = card(), job = run.job(), k = Math.min(1, shownT * 3), pickUp = job.op === 'pick', wide = job.type === 'num' && !pickUp ? 226 : 176;
    if (run.state === 'home') return;
    ctx.save(); ctx.translate(Math.max(q.x, -view.ox + wide / 2 + 10), q.y); ctx.scale(k, k);
    art.box(-wide / 2, -46, wide, 92, 24, '#fff', '#ffb300', 6);
    if (pickUp) { art.pic(lv.loco.shape === 'steam' ? '🚂' : '🚃', 48, 2, 50); art.text('➜', 0, 2, 34, '#fb8c00'); art.pic(lv.cargo[0], -48, 2, 54); }
    else if (job.type === 'home') { art.pic(core.WHO[job.who][0], -46, 2, 58); art.text('➜', 4, 2, 34, '#fb8c00'); art.pic('🏠', 52, 2, 50); }
    else if (job.type === 'num') { art.text(String(job.op === 'drop' ? job.parts[1] : job.answer), job.answer > 9 ? -80 : -78, 4, job.answer > 9 ? 42 : 54, '#1d3557'); art.pic(lv.cargo[0], -30, 2, 42); art.text('➜', 20, 2, 36, '#fb8c00'); art.pic(core.WHO[job.who][0], 74, 2, 56); }
    else {
      if (job.type === 'color') art.pic('🐶', -48, 2, 52); else art.pic(lv.word[1], -48, 2, 50);
      art.text('➜', 0, 2, 34, '#fb8c00');
      if (job.type === 'color') { art.box(22, -14, 48, 34, 6, job.color[1]); ctx.beginPath(); ctx.moveTo(14, -10); ctx.lineTo(46, -34); ctx.lineTo(78, -10); ctx.closePath(); ctx.fillStyle = job.color[1]; ctx.fill(); }
      else art.text(job.answer, 48, 4, 58, '#1d3557');
    }
    ctx.restore();
  }
  // Скільки рейсів уже зроблено.
  function drawDots() {
    const n = lv.trips.length, low = view.tall && state === 'run'; // на мапі вгорі стоять станції
    const x = low ? 122 - view.ox * 0.5 + (n - 1) * 20 : -view.ox + view.w - 26 - view.right, y = low ? 952 : -view.oy + 30 + view.top;
    if (n > 1) lv.trips.forEach(function (_, i) {
      const done = i < run.trip || run.state === 'done';
      art.star(x - (n - 1 - i) * 40, y, 17); ctx.fillStyle = done ? '#ffd000' : 'rgba(255,255,255,.75)'; ctx.fill(); ctx.strokeStyle = done ? '#c77800' : i === run.trip ? '#fb8c00' : 'rgba(0,0,0,.15)'; ctx.lineWidth = 3; ctx.stroke();
    });
  }

  function hand(x, y) { ctx.font = '62px system-ui'; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillStyle = '#000'; ctx.fillText('👆', x - 22, y + 2 + Math.abs(Math.sin(t * 4)) * 12); }
  function hint() {
    if (state !== 'run') return;
    if (run.state === 'wait') { const p = button(lv.switches[run.need]); halo(p); hand(p[0], p[1]); return; }
    if (run.state === 'block' && run.t > 1.4) { const b = run.block(), q = core.at(lv.edges[b.edge], b.s), p = P(q.u, q.v); hand(p[0], p[1]); return; }
    if (run.state === 'ready' && idle > (lv.c < 2 || lv.fresh && !run.trip ? 2.5 : 7)) {
      const w = run.wrongSwitches()[0];
      if (w === undefined) return;
      const p = button(lv.switches[w]);
      halo(p); hand(p[0], p[1]);
    }
  }
  function halo(p) { ctx.beginPath(); ctx.arc(p[0], p[1], 42 + Math.sin(t * 6) * 4, 0, 7); pen('#ffd000', 7); }

  // Колір вагончика й числа про нього в прикладі — однаковий.
  const PART = ['#e53935', '#1e88e5', '#43a047'];
  const partColor = function (i) { return PART[i % 3]; };

  // Небо й пагорби; low — де стоять рейки.
  function backdrop(low) {
    const X = -view.ox, Y = -view.oy;
    const sky = ctx.createLinearGradient(0, Y, 0, low);
    sky.addColorStop(0, theme.dark ? '#16204a' : '#6cc0f7'); sky.addColorStop(1, theme.dark ? '#46579c' : '#dff4ff');
    ctx.fillStyle = sky; ctx.fillRect(X, Y, view.w, view.h);
    if (theme.dark) for (let i = 0; i < 30; i++) art.dot(X + (i * 137.5) % view.w, Y + (i * 71.3) % (low - Y - 60), 2, 'rgba(255,255,255,' + (0.4 + 0.5 * Math.abs(Math.sin(t + i))) + ')');
    else for (let i = 0; i < 3; i++) { const x = X + ((i * 420 + t * 9) % (view.w + 240)) - 120, y = Y + 50 + i * 46; ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.arc(x, y, 24, 0, 7); ctx.arc(x + 30, y - 11, 30, 0, 7); ctx.arc(x + 62, y, 22, 0, 7); ctx.fill(); }
    [theme.b, theme.a].forEach(function (c, i) {
      ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(X, Y + view.h);
      for (let x = X; x <= X + view.w + 30; x += 30) ctx.lineTo(x, low - 58 + i * 52 + Math.sin(x * 0.008 + i * 2 + lv.n) * (i ? 10 : 34));
      ctx.lineTo(X + view.w + 30, Y + view.h); ctx.fill();
    });
  }
  // --- передня сцена ---
  // Усе нерухоме малюємо раз на рівень; від рейок і до низу екрана.
  function paintScene() {
    const X = -view.ox, W = view.w, low = (view.tall ? 480 : 322) + 14, H = view.h - view.oy - low, q = SCENE[lv.theme], g = scene.getContext('2d');
    scene.width = canvas.width; scene.height = Math.max(1, Math.round(H * view.k));
    g.setTransform(view.k, 0, 0, view.k, view.ox * view.k, -low * view.k);
    const rnd = core.random(lv.n + 77), bank = function (y, wave, color) {
      g.fillStyle = color; g.beginPath(); g.moveTo(X, low + H);
      for (let x = X; x <= X + W + 20; x += 20) g.lineTo(x, y + Math.sin(x * 0.011 + lv.n + wave) * 14 + Math.sin(x * 0.023 + wave) * 6);
      g.lineTo(X + W + 20, low + H); g.fill();
    };
    bank(low + H * 0.36, 1, theme.b);
    bank(low + H * 0.74, 4, theme.dark ? 'rgba(0,0,0,.16)' : 'rgba(255,255,255,.2)');
    g.lineCap = 'round';
    for (let i = 0, n = Math.round(W * H / 9000); i < n; i++) {
      const x = X + rnd() * W, y = low + 16 + rnd() * (H - 20), k = 0.7 + rnd() * 0.6;
      g.strokeStyle = g.fillStyle = q.color; g.lineWidth = 4 * k;
      if (q.floor === 'grass') { g.beginPath(); [-1, 0, 1].forEach(function (d) { g.moveTo(x + d * 4 * k, y); g.quadraticCurveTo(x + d * 5 * k, y - 8 * k, x + d * 10 * k, y - (d ? 12 : 17) * k); }); g.stroke(); }
      else if (q.floor === 'waves') { g.beginPath(); g.arc(x, y, 12 * k, 0.25 * Math.PI, 0.75 * Math.PI); g.arc(x + 17 * k, y, 12 * k, 0.75 * Math.PI, 0.25 * Math.PI, true); g.stroke(); }
      else if (q.floor === 'sweets') { g.strokeStyle = ['#ff6fa5', '#ffffff', '#b388ff', '#ffd54f', '#4dd0e1'][i % 5]; g.lineWidth = 6 * k; const a = rnd() * 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 11 * k, y + Math.sin(a) * 11 * k); g.stroke(); }
      else { const r = { snow: [26, 8], dots: [4, 3], holes: [24, 9] }[q.floor]; g.beginPath(); g.ellipse(x, y, r[0] * k, r[1] * k, 0, 0, 7); g.fill(); }
    }
    // Рослини: дрібніші далі, більші ближче; посередині — кнопки, там порожньо.
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#000';
    (view.tall ? [[0.07, 0.17, 50], [0.93, 0.2, 54], [0.5, 0.86, 58], [0.04, 0.95, 92], [0.95, 0.93, 92]] : [[0.05, 0.24, 48], [0.95, 0.26, 50], [0.03, 0.84, 88], [0.97, 0.82, 88]]).forEach(function (a, i) {
      g.font = a[2] + 'px system-ui'; g.fillText(q.front[(i + (i > 1 ? 1 : 0)) % 3], X + W * a[0], low + H * a[1]);
    });
  }
  function petPos(i) {
    if (view.tall) return [view.bw / 2 + (i ? 1 : -1) * 132, 955 + (i ? 12 : 0) + view.oy * 0.4, 1.15];
    return [view.bw / 2 + (i ? 1 : -1) * Math.min(390, view.w / 2 - 120), 530 + view.oy * 0.4, 1.1];
  }
  function drawPets() {
    SCENE[lv.theme].pets.forEach(function (id, i) {
      const a = petPos(i), won = ask.doneT > 0, mine = t - petT[i], jump = mine < 0.6 ? Math.sin(mine / 0.6 * Math.PI) : 0, grow = later(ask.q) || state === 'enter' ? Math.min(1, stateT * 3) : 1;
      const cheer = won ? Math.abs(Math.sin((t - ask.doneT) * 6 + i)) * 0.8 : 0, up = Math.max(jump, cheer), bob = Math.sin(t * 2.2 + i * 2) * 0.018;
      const o = optionPos(1), dx = o[0] - a[0], turnTo = t % 9 < 5; // поглядає то на потяг, то на відповіді
      ctx.save(); ctx.translate(a[0], a[1] - up * 46); ctx.scale(a[2] * grow * (1 - bob - up * 0.05), a[2] * grow * (1 + bob + up * 0.07));
      art.critter(PET[id], { t: t + i, lift: up * 40, happy: won || mine < 0.9, blink: (t + i * 1.7) % 3.6 < 0.14, arm: up, look: turnTo ? [dx > 0 ? 0.5 : -0.5, -0.9] : [dx > 0 ? 0.9 : -0.9, view.tall ? -0.5 : 0] });
      ctx.restore();
    });
  }
  function yardDraw() {
    const X = -view.ox, Y = -view.oy, q = yard(), k0 = Math.min(1, stateT / 1), slide = state === 'enter' || state === 'give' && stateT < 1 ? Math.pow(1 - k0, 3) * (view.w + 200) : 0;
    const away = state === 'depart' ? Math.pow(stateT / 1.2, 2) * (view.w + 300) : 0, shift = slide - away, spin = -shift / 20;
    backdrop(q.y);
    if (!build || state === 'give') ctx.drawImage(scene, X, q.y + 14, view.w, scene.height / view.k);
    for (let i = 0; i < 9; i++) { // не за потягом: інакше просвічують крізь порожні місця
      const x = X + view.w * (i + 0.5) / 9;
      if (x < q.x - 110 * q.s || x > q.x + (q.first + q.n * q.pitch) * q.s) art.pic(theme.decor[i % theme.decor.length], x, q.y - 34 + Math.sin(i * 9) * 8, 40);
    }
    const loose = build && (state === 'build' || state === 'enter' || state === 'give') ? build.items : [], rows = {};
    loose.forEach(function (it) { const a = loosePos({ i: it.i }); rows[a[1]] = a[2]; });
    [q.y].concat(Object.keys(rows).map(Number)).forEach(function (y) { // рейки
      ctx.fillStyle = '#8d5a2e'; for (let x = X; x < X + view.w + 40; x += 44) ctx.fillRect(x, y + 1, 26, 13);
      ctx.fillStyle = '#90a4ae'; ctx.fillRect(X, y - 3, view.w, 8);
    });
    if (state === 'give') drawWaiting();
    const joy = state === 'give' && give.joyT ? t - give.joyT : -1, sway = joy > 0 && joy < 1.7 ? Math.sin(joy / 1.7 * Math.PI) : 0; // святково погойдується
    ctx.save(); ctx.translate(Math.sin(joy * 11) * 6 * sway, -Math.abs(Math.sin(joy * 11)) * 9 * sway);
    ctx.save(); ctx.translate(q.x + shift, q.y); ctx.scale(q.s, q.s); art.locoSide(lv.loco, spin, t); ctx.restore();
    if (lv.loco.shape === 'steam') for (let i = 0; i < 3; i++) { const k = (t * 0.6 + i / 3) % 1; art.dot(q.x + shift - 42 * q.s + Math.sin(t * 2 + i) * 8, q.y - (106 + k * 70) * q.s, (7 + k * 15) * q.s, 'rgba(255,255,255,' + 0.8 * (1 - k) + ')'); }
    if (q.num) drawLoads(q, shift, spin); else drawCars(q, shift, spin);
    ctx.restore();
    if (build) build.items.forEach(function (it) {
      const p = loosePos(it);
      if (!it.on && state === 'depart') return; // зайві лишаються в депо
      ctx.save(); ctx.translate(p[0] + (it.on ? shift : 0) + (it.shake > 0 ? Math.sin(it.shake * 50) * 8 : 0), p[1] - (it.on ? 0 : Math.abs(Math.sin(t * 2.4 + it.i)) * 4)); ctx.scale(p[2], p[2]);
      art.wagonSide(it.w, it.on ? spin : 0, false, it.w.text && it.w.text.length > 1 ? 28 : 36);
      ctx.restore();
    });
    if (lv.word && view.tall && state !== 'party') drawWord();
    if (lv.word) art.pic(lv.word[1], view.bw / 2, view.tall ? 150 : 92, (view.tall ? 140 : 124) + (run.lastLetter && state === 'give' && give.endT ? Math.sin(t * 8) * 10 : 0));
    if (state === 'enter' && run.trip === 0) art.text('Рівень ' + (lv.n + 1), view.bw / 2, view.tall ? 640 : 440, 62, '#fff', '#1d6fb8');
    if (ask && q.num && (state === 'ask' || state === 'depart' || state === 'enter')) drawSum();
    if (ask && (state === 'enter' || state === 'ask' || state === 'depart')) drawPets();
    if (state === 'ask') drawOptions();
    if (load && (state === 'load' || state === 'enter')) drawPile();
    if (state === 'give') { drawFlying(); drawHearts(); }
    weather();
    drawDots();
    yardHint();
  }
  // Вагончики з предметами: видно, що саме рахувати.
  function drawLoads(q, shift, spin) {
    const job = run.job(), minus = job.op === 'minus', pickUp = job.op === 'pick', at = !pickUp && job.op !== 'drop' && (state === 'give' || state === 'party');
    const inside = function (i) {
      if (load && state !== 'give' && state !== 'party') return load.got - load.fly.length;
      if (job.op === 'drop') return state === 'give' ? give.left[0] : state === 'ask' || state === 'party' ? job.answer : job.parts[0];
      return !pickUp ? (at ? give.left[i] : job.parts[i]) : i === 0 || state === 'ask' || state === 'party' ? job.parts[i] : state === 'give' ? landed() : 0;
    };
    const w = q.cols * 32 + 14;
    for (let i = 0; i < q.n; i++) {
      const p = slotPos(i);
      ctx.save(); ctx.translate(p[0] + shift, p[1]); ctx.scale(q.s, q.s);
      art.wagonOpen(partColor(i), w, q.pitch, spin, at ? (give.left[i] ? String(give.left[i]) : '✓') : job.op === 'count' ? '?' : job.op === 'drop' && (ask ? !ask.doneT : give && give.got === job.parts[1]) ? '?' : load && !load.got ? '' : pickUp && !inside(i) ? '?' : String(inside(i)));
      if (i) { art.dot(-q.pitch / 2, -38, 15, '#fff'); art.text('+', -q.pitch / 2, -37, 30, '#fb8c00'); }
      ctx.restore();
    }
    let num = 0;
    for (let i = 0; i < q.n; i++) {
      const total = inside(i);
      for (let k = 0; k < total; k++) {
        const p = itemPos(i, k), taken = minus && !at && k >= job.answer;
        if (!taken) num++;
        const now = !at && ask && !taken && num <= ask.mark && state === 'ask', last = now && num === ask.mark, up = last ? Math.max(0, 1 - (t - ask.markT) * 2.5) * 16 : 0;
        ctx.globalAlpha = taken ? 0.35 : 1;
        if (now) art.dot(p[0] + shift, p[1] - up, 16 * q.s, last ? '#ffd000' : 'rgba(255,255,255,.9)');
        art.pic(lv.cargo[0], p[0] + shift, p[1] - up, 29 * q.s);
        ctx.globalAlpha = 1;
        if (taken) { const r = 11 * q.s; ctx.beginPath(); ctx.moveTo(p[0] + shift - r, p[1] - r); ctx.lineTo(p[0] + shift + r, p[1] + r); ctx.moveTo(p[0] + shift + r, p[1] - r); ctx.lineTo(p[0] + shift - r, p[1] + r); ctx.globalAlpha = 1; pen('#fff', 9 * q.s); pen('#e53935', 5 * q.s); }
      }
    }
    if (ask && ask.mark && state === 'ask' && t - ask.markT < 1.2) { // число просто над тим, що рахуємо
      let i = 0, k = ask.mark - 1;
      const list = loads();
      while (k >= list[i]) { k -= list[i]; i++; }
      const p = itemPos(i, k);
      art.text(String(ask.mark), p[0], p[1] - 44 * q.s, 58, '#fb8c00', '#fff');
    }
  }
  function drawCars(q, shift, spin) {
    const nx = build && state !== 'give' ? nextSlot() : ask ? ask.q.at : give ? give.q.at : -1;
    lv.wagons.forEach(function (w, i) {
      if (build && state !== 'give' && build.items.some(function (b) { return b.on && b.slot === i; })) return;
      if (state === 'give' && build && build.items[0].on && build.items[0].slot === i) return;
      const p = slotPos(i), empty = lv.build && state !== 'give' && state !== 'party' && lv.given.indexOf(i) < 0 && !(build && nextSlot() < 0) || w.hole;
      if (w.who && !w.gone) art.pic(core.WHO[w.who][0], p[0] + shift, p[1] - 92 * q.s, 58 * q.s);
      if (lv.build && !empty && state === 'give' && give.left[i]) art.pic('🐶', p[0] + shift, p[1] - 84 * q.s, 46 * q.s);
      ctx.save(); ctx.translate(p[0] + shift, p[1]); ctx.scale(p[2], p[2]);
      if (!empty) art.wagonSide(w, spin, false, w.text && w.text.length > 1 ? 28 : 36);
      else {
        const done = ask && ask.doneT && i === nx, g = i === nx ? 1 + Math.sin(t * 6) * 0.05 : 1;
        ctx.translate(0, -40); ctx.scale(g, g); ctx.translate(0, 40);
        art.wagonSide({ text: done ? w.text : i === nx ? '?' : '', ghostColor: i === nx ? '#fb8c00' : null }, 0, true);
      }
      ctx.restore();
    });
  }
  // На вертикальному екрані вагончики дрібні, тож слово ще й великими плитками.
  function drawWord() {
    const n = lv.wagons.length, step = Math.min(128, (view.bw - 30) / n), s = step - 10;
    lv.wagons.forEach(function (w, i) {
      const here = ask ? i === ask.q.at : false, put = here && (state === 'give' ? build.items[0].on : ask.doneT > 0), open = w.hole && !put, x = view.bw / 2 + (i - (n - 1) / 2) * step, k = s * (here && !put ? 1 + Math.sin(t * 6) * 0.04 : 1);
      art.box(x - k / 2, 318 - k / 2, k, k, k * 0.2, open ? 'rgba(255,255,255,.6)' : '#fff', open ? (here ? '#fb8c00' : '#90a4ae') : w.color, k * 0.06);
      if (!open || here) art.text(open ? '?' : w.text, x, 318 + k * 0.04, k * 0.72, open ? '#fb8c00' : '#1d3557');
    });
  }
  // Приклад великими цифрами: кольори чисел — як у вагончиків.
  function drawSum() {
    const q = ask.q, y = panelY(), parts = [], done = ask.doneT > 0;
    if (q.op === 'count') parts.push([lv.cargo[0], null]);
    else q.parts.forEach(function (x, i) { if (i) parts.push([isMinus(q) ? '−' : '+', '#546e7a']); parts.push([String(x), isMinus(q) && i ? '#e53935' : isMinus(q) ? '#1d3557' : partColor(i)]); });
    parts.push(['=', '#546e7a'], [done ? String(q.answer) : '?', done ? '#2e7d32' : '#fb8c00']);
    const size = !view.tall ? 76 : q.parts.length > 2 ? 60 : 84, step = size * 0.86, wide = parts.length * step + 40, x0 = view.bw / 2 - (parts.length - 1) * step / 2;
    art.box(view.bw / 2 - wide / 2, y - size * 0.68, wide, size * 1.36, 28, 'rgba(255,255,255,.96)', done ? '#43a047' : '#ffb300', 6);
    parts.forEach(function (p, i) {
      const big = i === parts.length - 1 ? size * (1 + Math.sin(t * 5) * 0.06) : size;
      if (p[1]) art.text(p[0], x0 + i * step, y + 4, big, p[1]); else art.pic(p[0], x0 + i * step, y + 2, size * 0.8);
    });
  }
  // Замовлення вгорі, гірка гостинців унизу; число на борту росте з кожним дотиком.
  function drawPile() {
    const y = panelY(), q = load.q, ok = load.doneT > 0, bad = load.badT && t - load.badT < 0.5 ? Math.sin((t - load.badT) * 45) * 8 : 0;
    art.box(view.bw / 2 - 170 + bad, y - 54, 340, 108, 28, 'rgba(255,255,255,.96)', ok ? '#43a047' : '#ffb300', 6);
    art.pic(core.WHO[q.who][0], view.bw / 2 - 108 + bad, y + 2, 82);
    art.text(String(q.answer), view.bw / 2 + 8 + bad, y + 5, 84, ok ? '#2e7d32' : '#1d3557');
    art.pic(lv.cargo[0], view.bw / 2 + 104 + bad, y + 2, 66);
    if (ok) return;
    for (let i = 0; i < load.pile; i++) { const p = pilePos(i); art.pic(lv.cargo[0], p[0], p[1] - Math.abs(Math.sin(t * 2.2 + i)) * 5, 60); }
    load.fly.forEach(function (f) { const k = f.t / 0.4, b = itemPos(0, f.k); art.pic(lv.cargo[0], f.from[0] + (b[0] - f.from[0]) * k, f.from[1] + (b[1] - f.from[1]) * k - Math.sin(k * Math.PI) * 60, 60 - k * 18); });
  }
  function drawOptions() {
    const n = ask.q.options.length;
    for (let i = 0; i < n; i++) {
      const p = optionPos(i), off = ask.off.indexOf(i) >= 0, win = ask.doneT && ask.q.options[i] === ask.q.answer, k = Math.min(1, stateT * 4) * (win ? 1.15 + Math.sin(t * 9) * 0.05 : 1), s = p[2];
      if (ask.doneT && !win) continue;
      ctx.save(); ctx.translate(p[0] + (ask.bad === i && ask.shake > 0 ? Math.sin(ask.shake * 50) * 9 : 0), p[1]); ctx.scale(k, k);
      ctx.globalAlpha = off ? 0.35 : 1;
      art.box(-s / 2, -s / 2 + 8, s, s, 30, 'rgba(0,0,0,.18)');
      art.box(-s / 2, -s / 2, s, s, 30, win ? '#43a047' : '#fff', win ? '#2e7d32' : '#ffb300', 7);
      art.text(String(ask.q.options[i]), 0, 5, s * 0.66, win ? '#fff' : '#1d3557');
      ctx.restore();
    }
  }
  // Серця над тим, хто дякує.
  function drawHearts() {
    if (!give.joyT || give.board || build) return;
    const past = t - give.joyT, a = hostPos();
    for (let i = 0; i < 6; i++) {
      const k = (past - i * 0.22) / 1.5;
      if (k <= 0 || k >= 1) continue;
      ctx.globalAlpha = Math.min(1, (1 - k) * 2.5);
      art.pic('❤️', a[0] + Math.sin(i * 2.4) * 46 + Math.sin(past * 4 + i) * 8, a[1] - 105 * a[2] - k * 90, 26 + i % 3 * 9);
      ctx.globalAlpha = 1;
    }
  }
  function hostPos() { const h = basket(), w = matWidth(); return [h[0] - w / 2 + 74, h[1] + 62, view.tall ? 1.55 : 1.35]; }
  function matWidth() { return view.tall ? Math.min(530, view.w - 20) : 500; }
  // Підстрибує назустріч потягу, жує кожен гостинець, наприкінці стрибає від радощів.
  function drawHost(id, happy) {
    const a = hostPos(), meet = stateT < 1.7, last = give.items[give.items.length - 1], eats = !happy && give.items.some(function (it) { return it.t > 0.42 && it.t < 0.95; });
    const up = happy ? Math.abs(Math.sin(t * 7)) * 0.8 : meet ? Math.abs(Math.sin(stateT * 5.5)) * 0.7 : 0, bob = Math.sin(t * (eats ? 13 : 2.4)) * (eats ? 0.03 : 0.018);
    ctx.save(); ctx.translate(a[0], a[1] - up * 40); ctx.scale(a[2] * (1 - bob - up * 0.04), a[2] * (1 + bob + up * 0.06));
    art.critter(HOST[id], { t: t, lift: up * 40 / a[2], happy: happy || meet, chew: eats, blink: t % 3.4 < 0.14, arm: happy || meet ? 0.6 + up * 0.5 : last && last.t < 0.45 ? 0.7 : 0, look: last && last.t < 0.45 ? [0.7, -0.8] : [0.6, -0.5] });
    ctx.restore();
  }
  // Хто чекає на вантаж.
  function drawWaiting() {
    if (build) return;
    const h = basket(), q = give.q, happy = give.endT > 0 || give.drop && give.got === q.parts[1];
    if (give.board) { // пасажири на пероні
      const wide = Math.max(3, q.parts[1]) * 92 + 60;
      art.box(h[0] - wide / 2, h[1] + 26, wide, 40, 16, '#e3b27a', '#a8713c', 5);
      for (let k = give.got; k < q.parts[1]; k++) { const p = waitPos(k); art.pic(lv.cargo[0], p[0], p[1] - Math.abs(Math.sin(t * (stateT < 1.7 ? 7 : 4) + k)) * (stateT < 1.7 ? 26 : 10), 82); }
      return;
    }
    const w = matWidth();
    art.box(h[0] - w / 2, h[1] - 52, w, 118, 26, '#fff6df', '#ff8a65', 6); // покривало для гостинців
    for (let x = h[0] - w / 2 + 26; x < h[0] + w / 2 - 20; x += 24) { ctx.fillStyle = 'rgba(255,138,101,.55)'; ctx.fillRect(x, h[1] + 54, 12, 9); }
    if (q.type === 'color') {
      const c = q.color[1];
      art.box(h[0] - w / 2 + 18, h[1] - 40, 110, 84, 8, '#fff8e7', c, 6);
      ctx.beginPath(); ctx.moveTo(h[0] - w / 2 + 4, h[1] - 36); ctx.lineTo(h[0] - w / 2 + 73, h[1] - 92); ctx.lineTo(h[0] - w / 2 + 142, h[1] - 36); ctx.closePath(); ctx.fillStyle = c; ctx.fill();
      art.box(h[0] - w / 2 + 56, h[1] - 4, 34, 48, 5, c);
    } else drawHost(q.who, happy);
    if (give.drop) for (let n = give.got + 1; n <= q.parts[1]; n++) { const b = landing(n); ctx.globalAlpha = 0.28; art.pic(lv.cargo[0], b[0], b[1], 46); ctx.globalAlpha = 1; } // стільки просить
    art.text(String(give.drop ? q.parts[1] : landed()), h[0] + w / 2 - 48, h[1] + 8, 78 + (happy ? Math.sin(t * 8) * 6 : 0), happy ? '#2e7d32' : '#1d3557', '#fff');
  }
  function landing(n) { // куди сідає n-й предмет на пероні
    const h = basket(), i = n - 1;
    return [h[0] - (view.tall ? 100 : 86) + (i % 5) * 50, h[1] - 20 + Math.floor(i / 5) * 50];
  }
  function drawFlying() {
    give.items.forEach(function (it) {
      const k = Math.min(1, it.t / 0.5), b = give.board ? itemPos(1, it.n - 1) : landing(it.n), dog = give.q.type === 'color', hop = give.endT ? Math.abs(Math.sin(t * 7 + it.n)) * 8 : 0;
      if (give.board && k >= 1) return; // уже сидить у вагончику
      art.pic(dog ? '🐶' : lv.cargo[0], it.from[0] + (b[0] - it.from[0]) * k, it.from[1] + (b[1] - it.from[1]) * k - Math.sin(k * Math.PI) * 70 - hop, 34 + (give.board ? (1 - k) * 40 : k * 12));
    });
  }
  function yardHint() {
    if (state === 'load' && !load.doneT && idle > (lv.fresh && !run.trip ? 1.5 : load.tries ? 3 : 7)) { // уперше рука веде до кінця
      const more = load.q.answer - load.got, r = $('go').getBoundingClientRect(), w = slotPos(0), p = more > 0 ? pilePos(load.pile - 1) : more < 0 ? [w[0], w[1] - 40] : [(r.left + r.width / 2) / view.s - view.ox, r.top / view.s - view.oy - 40];
      if (more) hand(p[0], p[1]); else { ctx.save(); ctx.translate(p[0], p[1] - 10); ctx.rotate(Math.PI); ctx.translate(0, -40); hand(0, 0); ctx.restore(); }
    }
    if (state === 'build' && !build.doneT && idle > 8) { const h = helpItem(), p = h && loosePos(h); if (p) hand(p[0], p[1] - 44 * p[2]); }
    if (state === 'ask' && !ask.doneT && !ask.auto && (idle > 20 || ask.wrong > 1 && idle > 4)) { const p = optionPos(ask.q.options.indexOf(ask.q.answer)); ask.helped = true; hand(p[0], p[1]); }
    if (state === 'give' && !give.endT && stateT > 1.6 && give.from < 0) {
      if (build) { const p = loosePos(build.items[0]); hand(p[0], p[1] - 44 * p[2]); } else if (give.drop) { if (give.got < give.q.parts[1] && idle > (lv.fresh ? 1.2 : 4)) { const p = itemPos(0, give.left[0] - 1); hand(p[0], p[1]); } } else if (give.board) { if (give.left[0] && idle > 2) { const p = waitPos(give.got); hand(p[0], p[1]); } } else if (idle > (lv.c < 2 ? 1 : 3)) { const p = slotPos(nextFull()); hand(p[0], p[1] - 40); }
    }
  }
  // Свято: увесь потяг і всі, до кого він їздив.
  function partyDraw() {
    yardDraw();
    const who = lv.trips.map(function (q) { return q.op === 'pick' ? lv.cargo[0] : q.type === 'num' || q.type === 'home' ? core.WHO[q.who][0] : q.type === 'color' ? '🐶' : lv.word[1]; }), y = view.tall ? 720 : 462;
    if (lv.word) art.text(lv.word[0], view.bw / 2, y, Math.min(150, view.w / lv.word[0].length * 1.1), '#fff', '#1d6fb8');
    else who.concat(lv.build ? who.concat(who) : []).forEach(function (e, i, all) { art.pic(e, view.bw / 2 + (i - (all.length - 1) / 2) * 150, y - Math.abs(Math.sin(t * 6 + i)) * 26, 110); });
    art.text('🏆', view.bw / 2, view.tall ? 180 : 80, lv.word ? 1 : 110 + Math.sin(t * 4) * 6, '#000');
  }
  // --- кінцева станція: малюнки ---
  function finalDraw() {
    const X = -view.ox;
    if (fin.kind === 'wash') {
      const a = washAt();
      backdrop(a.y);
      ctx.fillStyle = '#8d5a2e'; for (let x = X; x < X + view.w + 40; x += 60) ctx.fillRect(x, a.y + 2, 36, 18);
      ctx.fillStyle = '#90a4ae'; ctx.fillRect(X, a.y - 4, view.w, 11);
      ctx.save(); ctx.translate(a.x, a.y - (fin.endT ? Math.abs(Math.sin(t * 7)) * 14 : 0)); ctx.scale(a.s, a.s);
      art.locoSide(lv.loco, 0, t);
      fin.mud.forEach(function (m, i) {
        if (m.hp <= 0) return;
        ctx.globalAlpha = 0.35 + m.hp * 0.6;
        [[0, 0, 1], [0.7, 0.3, 0.6], [-0.7, 0.2, 0.65], [0.1 + i % 3 * 0.2, 0.8, 0.5]].forEach(function (b) { art.dot(m.x + b[0] * m.r, m.y + b[1] * m.r, m.r * b[2], '#6d4c2f'); });
        ctx.globalAlpha = 1;
      });
      ctx.restore();
      fin.foam.forEach(function (f) { ctx.globalAlpha = Math.min(0.9, f.life * 1.5); art.dot(f.x, f.y, f.r, '#fff'); art.dot(f.x - f.r * 0.3, f.y - f.r * 0.3, f.r * 0.35, '#b3e5fc'); });
      ctx.globalAlpha = 1;
      const m = fin.mud.filter(function (q) { return q.hp > 0; })[0], show = !fin.endT && idle > 2.5 && m; // губка сама показує, як терти
      const p = show ? [a.x + m.x * a.s + Math.sin(t * 7) * 34, a.y + m.y * a.s] : fin.sponge;
      if (p && !fin.endT) art.pic('🧽', p[0], p[1], 84);
      return;
    }
    if (fin.kind === 'balloons') {
      backdrop(view.tall ? 860 : 520);
      fin.balloons.forEach(function (b, i) { if (!b.gone) { const q = balloonPos(i); if (glows() && b.c === fin.aim) art.dot(q[0], q[1], 72 + Math.sin(t * 6) * 5, 'rgba(255,255,255,.85)'); art.balloon(q[0], q[1], 56, BALLOONS[b.c][0]); } });
      const n = fin.need, y = -view.oy + view.top + (view.tall ? 96 : 52); // скільки знайдено, нижче вирізу камери
      art.box(view.bw / 2 - n * 34 - 14, y - 40, n * 68 + 28, 80, 26, 'rgba(255,255,255,.95)', '#ffb300', 6);
      for (let i = 0; i < n; i++) { ctx.globalAlpha = i < fin.got ? 1 : 0.28; art.balloon(view.bw / 2 + (i - (n - 1) / 2) * 68, y - 5, 22, BALLOONS[fin.aim][0]); }
      ctx.globalAlpha = 1;
      if (!fin.endT && idle > 6) { const i = fin.balloons.findIndex(function (b) { return !b.gone && b.c === fin.aim; }), q = balloonPos(i); hand(q[0], q[1]); }
      return;
    }
    const low = view.tall ? 520 : 300;
    backdrop(low);
    fin.guests.forEach(function (g, i) {
      const p = guestPos(i), full = g.got >= g.want, hop = g.hop > 0 ? Math.sin(g.hop / 0.5 * Math.PI) * 26 : full ? Math.abs(Math.sin(t * 5 + i)) * 8 : 0, no = g.no > 0 ? Math.sin(g.no * 45) * 8 : 0;
      if (glows() && !full) art.dot(p[0], p[1], 84 + Math.sin(t * 6) * 5, 'rgba(255,255,255,.8)');
      art.pic(g.pic, p[0] + no, p[1] - hop, 130);
      art.box(p[0] - 74, p[1] + 74, 148, 72, 20, full ? '#43a047' : '#fff', full ? '#2e7d32' : '#ffb300', 6);
      for (let k = 0; k < g.want; k++) { ctx.globalAlpha = k < g.got ? 1 : 0.25; art.pic(fin.food, p[0] + (k - (g.want - 1) / 2) * 44, p[1] + 110, 38); }
      ctx.globalAlpha = 1;
    });
    const c = [view.bw / 2, view.tall ? 760 : 470];
    art.box(c[0] - 190, c[1] - 14, 380, 66, 18, '#b9783f', '#7a4a20', 6);
    for (let k = 0; k < fin.pile; k++) art.pic(fin.food, c[0] + (k % 5 - (Math.min(5, fin.pile) - 1) / 2) * 66, c[1] - 34 - Math.floor(k / 5) * 46, 58);
    fin.fly.forEach(function (f) { if (f.t < 0.4) { const k = f.t / 0.4; art.pic(fin.food, c[0] + (f.to[0] - c[0]) * k, c[1] - 30 + (f.to[1] - c[1] + 30) * k - Math.sin(k * Math.PI) * 50, 54); } });
    if (!fin.endT && idle > (fin.got ? 4 : 2)) { const i = fin.guests.findIndex(function (g) { return g.got < g.want; }), p = guestPos(i); hand(p[0], p[1]); }
  }

  // --- новий паровоз на вибір ---
  function choices() { const n = core.LOCOS.length, at = core.LOCOS.indexOf(lv.loco); return [(at + 1) % n, (at + 1 + n / 2) % n]; }
  function giftPos(i) { const s = view.tall ? Math.min(1.95, view.w / 260) : Math.min(1.9, view.w / 500); return view.tall ? [view.bw / 2, 385 + i * 325, s] : [view.bw / 2 + (i ? 1 : -1) * view.w * 0.24, 330, s]; }
  function takeLoco(i) {
    const q = giftPos(i);
    core.merge(progress, read(KEY));
    progress.loco = choices()[i];
    write(KEY, JSON.stringify(progress));
    spark(q[0], q[1], 40, PARTY);
    openLevel();
  }
  function giftDraw() {
    const X = -view.ox, Y = -view.oy, cx = view.bw / 2, cy = view.bh * 0.5;
    ctx.fillStyle = '#62b6f7'; ctx.fillRect(X, Y, view.w, view.h);
    ctx.fillStyle = 'rgba(255,255,255,.22)';
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + t * 0.25; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * 1400, cy + Math.sin(a) * 1400); ctx.lineTo(cx + Math.cos(a + 0.26) * 1400, cy + Math.sin(a + 0.26) * 1400); ctx.fill(); }
    choices().forEach(function (at, i) {
      const q = giftPos(i), k = Math.max(0, Math.min(1, stateT / 0.7 - i * 0.35)), e = 1 - Math.pow(1 - k, 3), s = q[2] * (1 + Math.sin(t * 3 + i * 2) * 0.02);
      art.box(q[0] - 122 * q[2], q[1] - 78 * q[2], 244 * q[2], 150 * q[2], 34, 'rgba(255,255,255,.9)', '#ffb300', 7);
      ctx.save(); ctx.globalAlpha = e; ctx.translate(q[0] + (1 - e) * 300, q[1] + 52 * q[2]); ctx.scale(s, s);
      ctx.fillStyle = '#90a4ae'; ctx.fillRect(-104, -2, 208, 6);
      art.locoSide(core.LOCOS[at], (1 - e) * 20, t);
      ctx.restore();
    });
    art.text('Вибери потяг!', cx, view.tall ? Math.max(Y + 60, 130) : 80, Math.min(62, view.w / 8.5), '#fff', '#1d6fb8');
    if (idle > 5) { const q = giftPos(0); hand(q[0], q[1]); }
  }

  function draw() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (!lv) { ctx.clearRect(0, 0, canvas.width, canvas.height); return; }
    ctx.setTransform(view.k, 0, 0, view.k, view.ox * view.k, view.oy * view.k);
    if (state === 'party') { partyDraw(); sparks(); return; }
    if (state === 'final') { finalDraw(); drawDots(); sparks(); return; }
    if (state !== 'run' && state !== 'gift') { yardDraw(); sparks(); return; }
    if (state === 'gift') { giftDraw(); sparks(); return; }
    ctx.drawImage(ground, -view.ox, -view.oy, view.w, view.h);
    routeLights();
    drawStars();
    drawBlocks(true); // розвідний міст — під потягом
    drawTrain();
    if (lv.tunnel) { const q = core.at(lv.edges[lv.tunnel.edge], lv.tunnel.s), p = P(q.u, q.v); art.hill(p[0], p[1], theme.dark ? '#4b4a7a' : '#8a9a5b', theme.decor[0]); }
    drawStations();
    drawClosed();
    drawBlocks(false);
    drawSwitches();
    smoke.forEach(function (b) { ctx.globalAlpha = Math.min(0.75, b.life); art.dot(b.x, b.y, b.r, '#fff'); });
    ctx.globalAlpha = 1;
    weather();
    drawCard();
    drawDots();
    hint();
    floats.forEach(function (f) { ctx.globalAlpha = Math.min(1, (1.2 - f.t) * 2); art.text(f.text, f.x, f.y - f.t * 40, 64, '#ff8c1a', '#fff'); ctx.globalAlpha = 1; });
    sparks();
  }
  function sparks() {
    bits.forEach(function (b) { ctx.globalAlpha = Math.min(1, b.life * 2); art.dot(b.x, b.y, b.r, b.c); });
    ctx.globalAlpha = 1;
  }

  let last = 0;
  function frame(now) {
    requestAnimationFrame(frame); // першим: один збій кадру не зупиняє гру
    const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    if (view.sw !== window.innerWidth || view.sh !== window.innerHeight) resize(); // iPhone після повороту повідомляє розмір із запізненням
    update(dt);
    draw();
  }

  // --- кнопки ---
  const ICON = ['🔊', '🔉', '🔇']; // усе, без музики, тиша
  let sound = Math.max(0, ICON.indexOf(read(SOUND)));
  function applySound() { audio.setMusic(sound === 0); audio.setMuted(sound === 2); $('sound').textContent = ICON[sound]; }
  $('sound').addEventListener('click', function () { sound = (sound + 1) % 3; write(SOUND, ICON[sound]); applySound(); });
  $('play').addEventListener('click', function () {
    audio.init();
    applySound();
    $('menu').hidden = true;
    document.body.classList.add('playing');
    audio.speak('Веселий потяг!');
    openLevel(true);
  });
  $('go').addEventListener('click', go);
  if (progress.level) $('level').textContent = 'Рівень ' + (progress.level + 1);

  canvas.addEventListener('pointerdown', down);
  canvas.addEventListener('pointermove', function (e) { if (state === 'final' && fin.kind === 'wash' && (e.buttons || e.pointerType === 'touch')) rub(toWorld(e), 0.16); });
  // iPhone зараховує дотик лише тоді, коли палець відпустили: самого pointerdown замало, щоб повернути звук після дзвінка.
  ['pointerdown', 'pointerup', 'touchend'].forEach(function (n) { window.addEventListener(n, function () { audio.wake(); }, true); });
  ['touchstart', 'touchmove'].forEach(function (n) { canvas.addEventListener(n, function (e) { e.preventDefault(); }, { passive: false }); });
  document.addEventListener('gesturestart', function (e) { e.preventDefault(); });
  document.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  window.addEventListener('keydown', function (e) {
    if ((e.code !== 'Space' && e.code !== 'Enter') || (e.target && e.target.tagName === 'BUTTON')) return;
    if (state === 'run' || state === 'load') go(); else if (state === 'gift' && stateT > 1) takeLoco(0);
  });
  window.addEventListener('resize', resize);
  if (window.ResizeObserver) new ResizeObserver(resize).observe($('safe')); // виріз камери міняє місце після повороту
  document.addEventListener('visibilitychange', function () {
    audio.setHidden(document.hidden);
    if (document.hidden || !lv) return;
    if (state === 'ask' && !ask.doneT || state === 'load') sayTask(); else if (state === 'run' && run.state === 'ready') sayWay(); // нагадуємо завдання
  });
  if (root.stats) root.stats.onClose = function () { if (updateReady && state === 'menu') location.reload(); };

  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    const had = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (!had || updateReady) return;
      updateReady = true;
      if (state === 'menu' && !(root.stats && root.stats.isOpen())) location.reload(); // посеред гри чекаємо кінця рівня
    });
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(function () {}); });
  }

  art.use(ctx);
  resize();
  requestAnimationFrame(frame);
  root.main = {
    update: update,
    peek: function () { return { state: state, stateT: stateT, lv: lv, run: run, build: build, ask: ask, give: give, fin: fin, waitPos: waitPos, balloonPos: balloonPos, guestPos: guestPos, giftPos: giftPos, washAt: washAt, view: view, idle: idle, progress: progress, P: P, button: button, house: house, loosePos: loosePos, slotPos: slotPos, itemPos: itemPos, optionPos: optionPos, card: card, place: place, helpItem: build && lv.build && helpItem, load: load, petPos: petPos, pilePos: pilePos }; }
  };
})(window.RG = window.RG || {});
