(function (root) {
  'use strict';
  const core = root.core, audio = root.audio, art = root.art;
  if (!core || !audio || !art || !root.music) { if (root.fileLost) root.fileLost(); return; }

  const KEY = 'rt_progress', SOUND = 'rt_sound';
  const PRAISE = ['Молодець!', 'Супер!', 'Чудово!', 'Так тримати!'];
  const THEMES = {
    meadow: { a: '#8fd36a', b: '#7cc65a', decor: ['🌳', '🌻', '🌷', '🐇', '🌲'], pond: '#6ec6f5' },
    autumn: { a: '#e3bd6a', b: '#d6a94f', decor: ['🍁', '🌳', '🍄', '🎃', '🦔'], pond: '#5fb3d9' },
    winter: { a: '#e9f4fb', b: '#d5e8f4', decor: ['🌲', '⛄', '🎄', '🌲', '❄️'], pond: '#a9dcf5' },
    beach: { a: '#f7e2a0', b: '#f0d587', decor: ['🌴', '🐚', '⛱️', '🦀', '🌵'], pond: '#3fb8e8' },
    night: { a: '#33467f', b: '#2b3b6e', decor: ['🌲', '🦉', '🍄', '🦔', '🌲'], pond: '#1d2f66', dark: true },
    candy: { a: '#ffc9de', b: '#ffb8d2', decor: ['🍭', '🧁', '🍩', '🍦', '🍬'], pond: '#c39bf0' }
  };
  const COLOR_SAY = { red: 'Вези на червону станцію!', blue: 'Вези на синю станцію!', green: 'Вези на зелену станцію!', yellow: 'Вези на жовту станцію!', violet: 'Вези на фіолетову станцію!' };
  const ANIMAL_SAY = { cow: 'Вези до корівки!', sheep: 'Вези до овечки!', pig: 'Вези до поросятка!', chicken: 'Вези до курочки!', rabbit: 'Вези до зайчика!' };
  const BLOCK = { cow: ['🐄', 'Корівка на рейках! Торкнись її!'], sheep: ['🐑', 'Овечка на рейках! Торкнись її!'], log: ['🪵', 'Колода на рейках! Прибери її!'] };

  const canvas = document.getElementById('game'), ctx = canvas.getContext('2d'), ground = document.createElement('canvas');
  const $ = function (id) { return document.getElementById(id); };
  let store = null;
  try { store = window.localStorage; } catch (e) { /* приватний режим */ }
  const read = function (k) { try { return store.getItem(k); } catch (e) { return null; } };
  const write = function (k, v) { try { store.setItem(k, v); } catch (e) { /* без збереження */ } };

  const progress = core.load(read(KEY));
  let state = 'menu'; // menu, enter, build, depart, run, unload, party, gift
  let t = 0, stateT = 0, idle = 0, lv = null, run = null, theme = THEMES.meadow, view = null;
  let build = null, unload = null, bits = [], smoke = [], floats = [], updateReady = false, chug = 0, helped = false, shownT = 0, said = '', autoT = 0;

  function resize() {
    const w = window.innerWidth, h = window.innerHeight, dpr = Math.min(window.devicePixelRatio || 1, 2), tall = h > w;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    const bw = tall ? core.W : core.L, bh = tall ? core.L : core.W, s = Math.min(w / bw, h / bh);
    view = { tall: tall, s: s, k: s * dpr, w: w / s, h: h / s, ox: (w / s - bw) / 2, oy: (h / s - bh) / 2, bw: bw, bh: bh };
    if (lv) paintGround();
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

  // --- рівень ---
  function openLevel(first) {
    if (updateReady) { location.reload(); return; }
    core.merge(progress, read(KEY));
    lv = core.makeLevel(progress.level);
    run = core.createRun(lv);
    theme = THEMES[lv.theme];
    bits = []; smoke = []; floats = []; unload = null; helped = false;
    build = { next: 0, items: lv.loose.map(function (w, i) { return { w: w, i: i, on: false, t: 0, shake: 0 }; }) };
    paintGround();
    audio.playMusic(['rails', 'mountains', 'sea', 'city'][lv.n % 4]);
    setState('enter');
    audio.sfx('train');
    audio.speak(['Збери потяг!'], first === true);
    audio.speak({ count: 'Постав вагончики по порядку!', word: 'Склади слово!', color: 'Збери вагончики за кольорами!' }[lv.build], true);
  }
  function buttons() {
    $('go').hidden = !(state === 'run' && run.state === 'ready');
    $('next').hidden = !(state === 'gift' && stateT > 1.2);
  }

  function clue() { return lv.stations[run.target()].sign; }
  function sayClue(queue) {
    const g = clue(), k = lv.kind;
    if (k === 'color') audio.speak(COLOR_SAY[g.key], queue);
    else if (k === 'animal') audio.speak(ANIMAL_SAY[g.key], queue);
    else if (k === 'letter') audio.speak(['Вези на станцію...', g.key, g.key], queue);
    else if (k === 'number') audio.speak(['Вези на станцію...', g.num + '!', g.num + '!'], queue);
    else if (k === 'count') audio.speak('Порахуй і вези на цю станцію!', queue);
    else if (k === 'first') audio.speak([wordKey(g.word), 'Яка перша літера?'], queue);
    else audio.speak(['Скільки буде', g.a + ' плюс', g.b + '?'], queue);
  }
  const wordKey = function (w) { return w[0] + w.slice(1).toLowerCase() + '!'; };
  // Нову станцію називаємо, щойно стало тихо, а не поверх похвали.
  function startTrip() { helped = false; shownT = 0; setState('run'); sayClue(true); }

  function go() {
    if (state !== 'run' || !run.go()) return;
    audio.sfx('train');
    audio.speak('Руш!');
    idle = 0;
    buttons();
  }
  function toggle(i, own) {
    if (!run.toggle(i)) { audio.sfx('cone'); return; }
    audio.sfx('switch');
    const s = lv.switches[i], p = button(s);
    spark(p[0], p[1], 8, GOLD);
    if (!own) helped = true;
  }
  function clearBlock(b, own) {
    const e = lv.edges[b.edge], q = core.at(e, b.s), p = P(q.u, q.v);
    run.clear(b);
    audio.sfx(b.type === 'log' ? 'pop' : b.type);
    spark(p[0], p[1], 14, GOLD);
    if (own) audio.speak(PRAISE[lv.n % 4]);
  }

  function arrived() {
    const g = clue(), ok = !run.wrong && !helped;
    if (root.stats) {
      const kind = { letter: 'letter', first: 'letter', number: 'number', count: 'number', sum: 'math', color: 'color' }[lv.kind];
      const name = { red: 'червоний', blue: 'синій', green: 'зелений', yellow: 'жовтий', violet: 'фіолетовий' }[g.key];
      if (kind && !(helped && !run.wrong)) root.stats.answer(kind, kind === 'math' ? g.a + ' + ' + g.b : name || g.key, ok);
    }
    progress.stars += run.wrong ? 1 : 2;
    audio.sfx('ding');
    audio.speak('Приїхали!');
    unload = { n: 0, t: 1.1, st: lv.stations[run.target()], items: [] };
    setState('unload');
  }
  function finishLevel() {
    core.merge(progress, read(KEY));
    progress.level = Math.max(progress.level, lv.n + 1); // друга вкладка могла пройти цей самий рівень
    write(KEY, JSON.stringify(progress));
    if (root.stats) root.stats.level({ steam: 'Паровоз', diesel: 'Тепловоз', fast: 'Швидкий потяг' }[lv.loco.shape]);
    audio.sfx('win');
    audio.speak('Усі станції задоволені!', true);
    setState('party');
  }

  // --- палець ---
  function down(e) {
    audio.wake();
    if (!lv) return;
    e.preventDefault();
    const p = toWorld(e);
    idle = 0;
    if (state === 'build') { tapWagon(p); return; }
    if (state === 'party' || state === 'gift') { spark(p[0], p[1], 22, PARTY); audio.star(1 + Math.floor(Math.random() * 6)); if (state === 'party' && stateT > 1) audio.sfx('pop'); return; }
    if (state !== 'run' && state !== 'unload') { spark(p[0], p[1], 6, GOLD); return; }
    const far = function (q) { return Math.hypot(q[0] - p[0], q[1] - p[1]); }, reach = Math.max(48, 34 / view.s);
    let best = null, bd = reach + 14;
    lv.switches.forEach(function (s) { const d = Math.min(far(button(s)), far(P(s.u, s.v))); if (d < bd) { bd = d; best = s; } });
    // Корівка чи стрілка — що ближче до пальця.
    const b = state === 'run' && run.block(), q0 = b && core.at(lv.edges[b.edge], b.s), db = b ? far(P(q0.u, q0.v)) : 1e9;
    if (db < reach + 18 && !(best && bd < Math.max(38, db))) { clearBlock(b, true); return; }
    if (best) { toggle(best.i, true); return; }
    const st = lv.stations.filter(function (s) { return far(house(s)) < 62; })[0];
    if (st) { sayStation(st); st.hop = 0.5; return; }
    if (state === 'run' && run.state !== 'home' && far([card().x, card().y]) < 90) { sayClue(); return; }
    for (let i = 0; i <= lv.wagons.length; i++) {
      const q = place(i);
      if (far(P(q.u, q.v)) < 46) { if (run.state === 'ready') go(); else { audio.sfx('train'); puff(4); } return; }
    }
    spark(p[0], p[1], 6, GOLD);
  }
  function sayStation(s) {
    const g = s.sign;
    if (g.num) audio.speak(g.num + '!'); else if (g.text) audio.speak(g.key); else if (g.key === 'cow') audio.sfx('cow'); else if (g.key === 'sheep') audio.sfx('sheep'); else audio.sfx('pop');
  }
  function tapWagon(p) {
    const it = build.items.filter(function (q) { const a = loosePos(q); return !q.on && Math.abs(a[0] - p[0]) < 58 * a[2] && p[1] > a[1] - 100 * a[2] && p[1] < a[1] + 30 * a[2]; })[0];
    if (!it) { spark(p[0], p[1], 6, GOLD); return; }
    // Дві однакові літери (МАМА) взаємозамінні: міняємо вагончики місцями разом із кольорами.
    const want = lv.wagons[build.next], mine = lv.wagons[it.w];
    if (it.w !== build.next && mine.text && mine.text === want.text) {
      const other = build.items.filter(function (q) { return q.w === build.next; })[0], col = mine.color;
      mine.color = want.color; want.color = col;
      other.w = it.w; it.w = build.next;
    }
    if (it.w !== build.next) { it.shake = 0.5; audio.sfx('wrong'); return; }
    hitch(it);
  }
  function hitch(it) {
    it.on = true; it.t = 0;
    const w = lv.wagons[it.w];
    build.next++;
    audio.sfx('clank');
    if (w.num) audio.speak(w.num + '!'); else if (w.text) audio.speak(w.text); else audio.star(build.next);
    if (build.next === lv.wagons.length) {
      if (lv.word) audio.speak(wordKey(lv.word[0]), true);
      audio.speak(PRAISE[lv.n % 4], true);
      build.doneT = t;
    }
  }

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
    if (state === 'enter' && stateT > 1.6) setState('build');
    if (state === 'build') {
      build.items.forEach(function (it) { it.t += dt; if (it.shake > 0) it.shake -= dt; });
      if (build.next < lv.wagons.length && idle > 13) { idle = 5; hitch(build.items.filter(function (q) { return q.w === build.next; })[0]); }
      if (build.doneT && t - build.doneT > (lv.word ? 2.4 : 1.5)) { audio.sfx('train'); setState('depart'); }
    }
    if (state === 'depart' && stateT > 1.5) startTrip();
    if (state === 'run') runStep(dt);
    if (state === 'unload') unloadStep(dt);
    if (state === 'party') {
      if (Math.floor(stateT * 2.2) !== Math.floor((stateT - dt) * 2.2)) spark(-view.ox + Math.random() * view.w, -view.oy + Math.random() * view.h * 0.5, 18, PARTY);
      if (stateT > 4.6) { setState('gift'); audio.sfx('gift'); audio.speak('Новий паровоз!', true); spark(view.bw / 2, view.bh / 2, 50, PARTY); }
    }
    if (state === 'gift') { buttons(); if (stateT > 14 && idle > 8) openLevel(); }
  }

  function runStep(dt) {
    const was = run.state;
    if (was === 'ready') {
      if (audio.isSpeaking()) idle = 0; // думати починаємо, коли завдання дослухано
      // Не знає, що робити: рука покаже (див. hint), а згодом гра допоможе сама.
      if (idle > 16) { const w = run.wrongSwitches()[0]; if (w !== undefined) { toggle(w); idle = 11; } else go(); }
    } else if (was === 'wait' && run.t > 9) toggle(run.need);
    else if (was === 'block' && run.t > 10) clearBlock(run.block());
    const e = run.update(dt);
    if (Math.abs(run.speed) > 20 && (chug += Math.abs(run.speed) * dt) > 46) { chug = 0; audio.sfx('chug'); puff(1); }
    if (!e) return;
    if (e === 'block') { audio.sfx('train'); audio.speak(BLOCK[run.block().type][1]); }
    else if (e === 'wrong') {
      audio.sfx('wrong');
      audio.speak('Ой, не туди! Їдемо назад!');
      const last = lv.edges[run.route[run.route.length - 1]].to.station;
      lv.stations[last].no = t;
    } else if (e === 'wait') audio.speak('Перемкни стрілку!');
    else if (e === 'resume') {
      audio.sfx('train');
      // Після другої помилки решту стрілок гра ставить сама.
      if (run.wrong > 1) run.wrongSwitches().forEach(function (i) { toggle(i); });
    } else if (e === 'arrive') arrived();
    if (e === 'home') startTrip();
    else if (e === 'done') finishLevel();
    buttons();
  }
  function unloadStep(dt) {
    run.update(dt);
    unload.items.forEach(function (it) { it.t += dt; });
    if (run.state !== 'arrive') return;
    unload.t -= dt;
    if (unload.t > 0) return;
    if (unload.n < lv.wagons.length) {
      const q = place(unload.n + 1), a = P(q.u, q.v);
      unload.n++;
      unload.items.push({ from: a, t: 0, i: unload.n });
      unload.t = 0.72;
      audio.star(unload.n);
      audio.speak(unload.n + '!');
      floats.push({ x: a[0], y: a[1] - 40, text: String(unload.n), t: 0 });
      unload.st.hop = 0.5;
    } else if (!unload.end) {
      unload.end = true;
      unload.t = 1.3;
      const h = house(unload.st);
      spark(h[0], h[1], 26, PARTY);
      audio.speak(PRAISE[(run.trip + lv.n) % 4], true);
    } else { run.leave(); setState('run'); }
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
  function house(s) { return P(view.tall ? 918 : 912, s.v); }
  // Кнопка стрілки — поруч із колією, щоб потяг її не ховав.
  function button(s) { const b = core.buttonAt(s); return P(b[0], b[1]); }
  // Поруч із кнопкою звуку, а не під нею (на iPhone з вирізом вона зсунута).
  function card() {
    if (view.tall) return { x: 100 - view.ox * 0.5, y: 872 };
    const r = $('sound').getBoundingClientRect();
    return { x: Math.max(128 - view.ox * 0.6, (r.right + 10) / view.s - view.ox + 92), y: 92 };
  }
  // Збирання: паровоз ліворуч, вагончики за ним.
  function yard() {
    const n = lv.wagons.length, wide = 200 + n * 112, s = Math.min(1.5, (view.w - 50) / wide), y = view.tall ? 430 : 262;
    return { s: s, x: view.bw / 2 - wide * s / 2 + 92 * s, y: y };
  }
  function slotPos(i) { const q = yard(); return [q.x + (142 + i * 112) * q.s, q.y, q.s]; }
  function loosePos(it) {
    const n = build.items.length, s = Math.min(1.5, (view.w - 60) / (n * 122)), a = [view.bw / 2 + (it.i - (n - 1) / 2) * 124 * s, view.tall ? 690 : 468, s];
    if (!it.on) return a;
    const b = slotPos(it.w), k = Math.min(1, it.t / 0.45), e = k * k * (3 - 2 * k);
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
    // Ставок, а далі дерева й квіти там, де немає колій.
    for (let k = 0; k < 60; k++) {
      const x = X + 80 + rng() * (view.w - 160), y = Y + 70 + rng() * (view.h - 140);
      if (!free(x, y, 88)) continue;
      g.beginPath(); g.ellipse(x, y, 74, 46, rng(), 0, 7); g.fillStyle = 'rgba(255,255,255,.35)'; g.fill();
      g.beginPath(); g.ellipse(x, y, 66, 39, 0.2, 0, 7); g.fillStyle = theme.pond; g.fill();
      art.pic(theme === THEMES.winter ? '🐧' : '🦆', x, y - 6, 36);
      busy.push([x, y]);
      break;
    }
    const put = [];
    for (let k = 0; k < 500 && put.length < 34; k++) {
      const x = X + 24 + rng() * (view.w - 48), y = Y + 28 + rng() * (view.h - 56), size = 30 + rng() * 34;
      if (free(x, y, 40 + size * 0.4) && !put.some(function (q) { return Math.hypot(q[0] - x, q[1] - y) < 56; })) put.push([x, y, size, Math.floor(rng() * theme.decor.length)]);
    }
    put.sort(function (a, b) { return a[1] - b[1]; }).forEach(function (q) {
      g.beginPath(); g.ellipse(q[0], q[1] + q[2] * 0.45, q[2] * 0.42, q[2] * 0.13, 0, 0, 7); g.fillStyle = 'rgba(0,0,0,.13)'; g.fill();
      art.pic(theme.decor[q[3]], q[0], q[1], q[2]);
    });
    const all = lv.edges.map(function (e) { return screenPts(e.pts); });
    all.forEach(art.shadow); all.forEach(art.wood); all.forEach(art.grooves);
    lv.stations.forEach(function (s) { // перон
      const a = P(836, s.v), b = P(view.tall ? 858 : 862, s.v);
      g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0], b[1]); g.lineWidth = 58; g.strokeStyle = '#b0bec5'; g.stroke();
    });
    art.use(ctx);
  }

  function pen(color, w, dash) { ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.setLineDash(dash || []); ctx.stroke(); ctx.setLineDash([]); }

  // Стрілочки біжать туди, куди зараз поїде потяг.
  function routeLights() {
    if (run.state === 'home' || run.state === 'arrive') return;
    let i = run.route[run.route.length - 1], from = run.s;
    for (let k = 0; k < run.route.length - 1; k++) from -= lv.edges[run.route[k]].len;
    const step = 46, move = (t * 60) % step;
    for (let guard = 0; guard < 8; guard++) {
      const e = lv.edges[i];
      for (let s = Math.ceil((from + 30) / step) * step + move; s < e.len - 6; s += step) {
        const q = core.at(e, s), p = P(q.u, q.v);
        ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(q.a + turn());
        ctx.beginPath(); ctx.moveTo(-7, -8); ctx.lineTo(5, 0); ctx.lineTo(-7, 8); pen('rgba(255,255,255,.92)', 5);
        ctx.restore();
      }
      if (e.to.sw === undefined) break;
      const sw = lv.switches[e.to.sw];
      i = sw.outs[sw.state]; from = -30;
    }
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
  // Там, де рахують речі на табличці, потяг везе інші: щоб не рахувати не те.
  function cargoNow() { return lv.cargo[(run.trip + (lv.kind === 'count' ? 5 : 0)) % lv.cargo.length]; }
  function drawTrain() {
    const cargo = cargoNow(), gone = state === 'unload' ? unload.n : run.state === 'home' ? 99 : 0;
    for (let i = lv.wagons.length; i >= 0; i--) {
      const q = place(i), p = P(q.u, q.v), shake = Math.abs(run.speed) > 20 ? Math.sin(t * 22 + i * 2) * 0.9 : 0;
      ctx.save(); ctx.translate(p[0], p[1] + shake); ctx.rotate(q.a + turn()); ctx.scale(BIG, BIG);
      if (i) { // зчіпка до сусіда попереду
        ctx.beginPath(); ctx.moveTo(24, 0); ctx.lineTo(42, 0); pen('#455a64', 7);
        art.wagonTop(lv.wagons[i - 1].color);
      } else art.locoTop(lv.loco, t, theme.dark);
      ctx.restore();
      if (i && i > gone) art.pic(cargo, p[0], p[1] + shake - 2, 38);
    }
  }
  function drawStations() {
    lv.stations.forEach(function (s) {
      const p = house(s), hop = s.hop > 0 ? Math.sin((0.5 - s.hop) / 0.5 * Math.PI) * 12 : state === 'party' ? Math.abs(Math.sin(t * 6 + s.i)) * 12 : 0, no = s.no && t - s.no < 0.7 ? Math.sin((t - s.no) * 40) * 6 : 0;
      ctx.save(); ctx.translate(p[0] + no, p[1] - hop);
      art.station(s, t, s.served && !(state === 'unload' && unload.st === s && !unload.end), view.tall);
      ctx.restore();
      if (s.served && (state === 'party' || !(state === 'unload' && unload.st === s))) art.pic('😊', p[0] - 40, p[1] + 26 - hop, 26);
    });
  }
  function drawBlocks() {
    lv.blocks.forEach(function (b) {
      if (!b.gone && run.block() !== b) return;
      b.seen = b.seen || t;
      if (b.gone && (b.t += 1 / 60) > 0.8) return;
      const q = core.at(lv.edges[b.edge], b.s), p = P(q.u, q.v), k = b.gone ? b.t / 0.8 : -Math.pow(1 - Math.min(1, (t - b.seen) / 0.6), 2);
      ctx.globalAlpha = 1 - Math.abs(k);
      art.pic(BLOCK[b.type][0], p[0] + k * 90, p[1] - 8 - Math.abs(Math.sin((b.gone ? b.t * 12 : t * 2.4))) * (b.type === 'log' ? k * 30 : 7), 58);
      ctx.globalAlpha = 1;
    });
  }
  // Куди веземо: табличка, як на станції, або завдання, яке до неї веде.
  function drawCard() {
    if (run.trip >= lv.trips.length || run.state === 'home') return;
    const q = card(), g = clue(), k = Math.min(1, shownT * 3), wide = lv.kind === 'count' ? 176 : lv.kind === 'sum' ? 170 : lv.kind === 'first' ? 130 + g.word.length * 24 : 150;
    ctx.save(); ctx.translate(q.x, q.y); ctx.scale(k * (1 + Math.max(0, 0.5 - shownT) * 0.3), k);
    art.box(-wide / 2, -52, wide, 104, 24, '#fff', '#ffb300', 6);
    if (lv.kind === 'count') {
      const n = g.num, cols = n > 4 ? 3 : 2, size = n > 6 ? 27 : 36, rows = Math.ceil(n / cols), c = lv.cargo[run.trip % lv.cargo.length];
      if (n < 4) for (let i = 0; i < n; i++) art.pic(c, (i - (n - 1) / 2) * 50, 2, 44);
      else for (let i = 0; i < n; i++) art.pic(c, (i % cols - (cols - 1) / 2) * 50, (Math.floor(i / cols) - (rows - 1) / 2) * (size + 5) + 2, size);
    } else if (lv.kind === 'sum') art.text(g.a + ' + ' + g.b, 0, 3, 48, '#1d3557');
    else if (lv.kind === 'first') { art.pic(g.pic, -wide / 2 + 42, 3, 58); art.text('?', -wide / 2 + 92, 3, 48, '#fb8c00'); art.text(g.word.slice(1), -wide / 2 + 110 + (g.word.length - 1) * 12, 4, 32, '#78909c'); }
    else {
      ctx.beginPath(); ctx.moveTo(-58, 0); ctx.lineTo(-30, 0); ctx.moveTo(-40, -11); ctx.lineTo(-28, 0); ctx.lineTo(-40, 11); pen('#90a4ae', 7);
      ctx.save(); ctx.translate(26, 8); ctx.scale(0.86, 0.86); art.station({ sign: g }, t, false, true); ctx.restore();
    }
    ctx.restore();
    // скільки станцій лишилось
    lv.trips.forEach(function (_, i) { art.dot(q.x + (i - (lv.trips.length - 1) / 2) * 20, q.y + 68, 7, i < run.trip ? '#43a047' : i === run.trip ? '#ffb300' : 'rgba(255,255,255,.75)'); });
  }

  function hand(x, y) { ctx.font = '62px system-ui'; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillStyle = '#000'; ctx.fillText('👆', x - 22, y + 2 + Math.abs(Math.sin(t * 4)) * 12); }
  function hint() {
    if (state !== 'run') return;
    if (run.state === 'wait') { const p = button(lv.switches[run.need]); halo(p); hand(p[0], p[1]); return; }
    if (run.state === 'block' && run.t > 1.4) { const b = run.block(), q = core.at(lv.edges[b.edge], b.s), p = P(q.u, q.v); hand(p[0], p[1]); return; }
    if (run.state === 'ready' && idle > (lv.n < 3 ? 5 : 8)) {
      const w = run.wrongSwitches()[0];
      if (w === undefined) return;
      helped = true; // рука показала — у «вивчене» не пишемо
      const p = button(lv.switches[w]);
      halo(p); hand(p[0], p[1]);
    }
  }
  function halo(p) { ctx.beginPath(); ctx.arc(p[0], p[1], 42 + Math.sin(t * 6) * 4, 0, 7); pen('#ffd000', 7); }

  function yardDraw() {
    const X = -view.ox, Y = -view.oy, q = yard(), away = state === 'depart' ? Math.pow(stateT / 1.5, 2) * (view.w + 300) : 0;
    const sky = ctx.createLinearGradient(0, Y, 0, q.y);
    sky.addColorStop(0, theme.dark ? '#16204a' : '#6cc0f7'); sky.addColorStop(1, theme.dark ? '#46579c' : '#dff4ff');
    ctx.fillStyle = sky; ctx.fillRect(X, Y, view.w, view.h);
    if (theme.dark) for (let i = 0; i < 30; i++) art.dot(X + (i * 137.5) % view.w, Y + (i * 71.3) % (q.y - Y - 60), 2, 'rgba(255,255,255,' + (0.4 + 0.5 * Math.abs(Math.sin(t + i))) + ')');
    else for (let i = 0; i < 3; i++) { const x = X + ((i * 420 + t * 9) % (view.w + 240)) - 120, y = Y + 50 + i * 46; ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.beginPath(); ctx.arc(x, y, 24, 0, 7); ctx.arc(x + 30, y - 11, 30, 0, 7); ctx.arc(x + 62, y, 22, 0, 7); ctx.fill(); }
    [theme.b, theme.a].forEach(function (c, i) {
      ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(X, Y + view.h);
      for (let x = X; x <= X + view.w + 30; x += 30) ctx.lineTo(x, q.y - 58 + i * 52 + Math.sin(x * 0.008 + i * 2 + lv.n) * (i ? 10 : 34));
      ctx.lineTo(X + view.w + 30, Y + view.h); ctx.fill();
    });
    for (let i = 0; i < 9; i++) { // не за потягом: інакше просвічують крізь порожні місця
      const x = X + view.w * (i + 0.5) / 9;
      if (x < q.x - 110 * q.s || x > q.x + (90 + lv.wagons.length * 112) * q.s) art.pic(theme.decor[i % theme.decor.length], x, q.y - 34 + Math.sin(i * 9) * 8, 40);
    }
    [[q.y, q.s]].concat(state === 'build' || state === 'enter' ? [[loosePos({ i: 0 })[1], loosePos({ i: 0 })[2]]] : []).forEach(function (r) { // рейки
      ctx.fillStyle = '#8d5a2e'; for (let x = X; x < X + view.w + 40; x += 44) ctx.fillRect(x, r[0] + 1, 26, 13);
      ctx.fillStyle = '#90a4ae'; ctx.fillRect(X, r[0] - 3, view.w, 8);
    });
    lv.wagons.forEach(function (w, i) { // куди чіпляти
      const p = slotPos(i);
      if (i < build.next) return;
      const easy = lv.build !== 'count' || lv.n < 6;
      ctx.save(); ctx.translate(p[0], p[1]); ctx.scale(p[2], p[2]);
      if (i === build.next) { const g = 1 + Math.sin(t * 6) * 0.04; ctx.translate(0, -40); ctx.scale(g, g); ctx.translate(0, 40); }
      art.wagonSide({ text: w.text && (easy ? w.text : i ? '?' : w.text), ghostColor: lv.build === 'color' ? w.color : i === build.next ? '#fb8c00' : null }, 0, true);
      ctx.restore();
    });
    const spin = state === 'depart' ? away / 20 : 0;
    ctx.save(); ctx.translate(q.x - away, q.y); ctx.scale(q.s, q.s); art.locoSide(lv.loco, spin, t); ctx.restore();
    if (lv.loco.shape === 'steam') for (let i = 0; i < 3; i++) { const k = (t * 0.6 + i / 3) % 1; art.dot(q.x - away - 42 * q.s + Math.sin(t * 2 + i) * 8, q.y - (106 + k * 70) * q.s, (7 + k * 15) * q.s, 'rgba(255,255,255,' + 0.8 * (1 - k) + ')'); }
    build.items.forEach(function (it) {
      const p = loosePos(it);
      ctx.save(); ctx.translate(p[0] - (it.on ? away : 0) + (it.shake > 0 ? Math.sin(it.shake * 50) * 8 : 0), p[1] - (it.on ? 0 : Math.abs(Math.sin(t * 2.4 + it.i)) * 4)); ctx.scale(p[2], p[2]);
      art.wagonSide(lv.wagons[it.w], spin, false, lv.wagons[it.w].text && lv.wagons[it.w].text.length > 1 ? 28 : 36);
      ctx.restore();
    });
    if (lv.word) art.pic(lv.word[1], view.bw / 2, view.tall ? 190 : 74, view.tall ? 120 : 92);
    if (state === 'enter') {
      const a = view.tall ? 120 : 60;
      if (!lv.word) art.text('Рівень ' + (lv.n + 1), view.bw / 2, a, 62, '#fff', '#1d6fb8');
      else art.text('Рівень ' + (lv.n + 1), view.bw / 2, view.tall ? 80 : 322, 46, '#fff', '#1d6fb8');
    } else if (state === 'build' && build.next < lv.wagons.length && idle > (lv.n < 4 ? 2.5 : 6)) {
      const p = loosePos(build.items.filter(function (z) { return z.w === build.next; })[0]);
      hand(p[0], p[1] - 44 * p[2]);
    }
  }
  function giftDraw() {
    const X = -view.ox, Y = -view.oy, cx = view.bw / 2, cy = view.bh * 0.5, next = core.LOCOS[(lv.n + 1) % core.LOCOS.length], k = Math.min(1, stateT / 0.7), e = 1 - Math.pow(1 - k, 3), s = Math.min(2.3, view.w / 230) * e;
    ctx.fillStyle = '#62b6f7'; ctx.fillRect(X, Y, view.w, view.h);
    ctx.fillStyle = 'rgba(255,255,255,.22)';
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6 + t * 0.25; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * 1400, cy + Math.sin(a) * 1400); ctx.lineTo(cx + Math.cos(a + 0.26) * 1400, cy + Math.sin(a + 0.26) * 1400); ctx.fill(); }
    ctx.fillStyle = '#90a4ae'; ctx.fillRect(X, cy + 68, view.w, 9);
    ctx.fillStyle = '#8d5a2e'; for (let x = X; x < X + view.w; x += 50) ctx.fillRect(x, cy + 76, 30, 13);
    ctx.save(); ctx.translate(cx + (1 - e) * 500, cy + 70); ctx.scale(s, s); art.locoSide(next, (1 - e) * 20, t); ctx.restore();
    art.text('Новий паровоз!', cx, Math.max(Y + 46, cy - 205), Math.min(58, view.w / 10), '#fff', '#1d6fb8');
  }

  function draw() {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (!lv) { ctx.clearRect(0, 0, canvas.width, canvas.height); return; }
    ctx.setTransform(view.k, 0, 0, view.k, view.ox * view.k, view.oy * view.k);
    if (state === 'enter' || state === 'build' || state === 'depart') { yardDraw(); sparks(); return; }
    if (state === 'gift') { giftDraw(); sparks(); return; }
    ctx.drawImage(ground, -view.ox, -view.oy, view.w, view.h);
    if (state !== 'party') routeLights();
    drawStations();
    drawTrain();
    drawBlocks();
    drawSwitches();
    smoke.forEach(function (b) { ctx.globalAlpha = Math.min(0.75, b.life); art.dot(b.x, b.y, b.r, '#fff'); });
    ctx.globalAlpha = 1;
    if (unload) unload.items.forEach(function (it) { // вантаж стрибає на станцію
      const k = Math.min(1, it.t / 0.6), h = house(unload.st);
      if (k < 1) art.pic(cargoNow(), it.from[0] + (h[0] - it.from[0]) * k, it.from[1] + (h[1] - it.from[1]) * k - Math.sin(k * Math.PI) * 80, 36);
    });
    if (state === 'run') drawCard();
    hint();
    floats.forEach(function (f) { ctx.globalAlpha = Math.min(1, (1.2 - f.t) * 2); art.text(f.text, f.x, f.y - f.t * 40, 64, '#ff8c1a', '#fff'); ctx.globalAlpha = 1; });
    if (state === 'party') art.text('🏆', view.bw / 2, view.bh / 2 - 20, 110 + Math.sin(t * 4) * 6, '#000');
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
  $('next').addEventListener('click', function () { audio.sfx('click'); openLevel(); });
  if (progress.level) $('level').textContent = 'Рівень ' + (progress.level + 1);

  canvas.addEventListener('pointerdown', down);
  ['pointerdown', 'pointerup', 'touchend'].forEach(function (n) { window.addEventListener(n, function () { audio.wake(); }, true); }); // iPhone зараховує дотик, коли палець відпустили
  ['touchstart', 'touchmove'].forEach(function (n) { canvas.addEventListener(n, function (e) { e.preventDefault(); }, { passive: false }); });
  document.addEventListener('gesturestart', function (e) { e.preventDefault(); });
  document.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  window.addEventListener('keydown', function (e) {
    if ((e.code !== 'Space' && e.code !== 'Enter') || (e.target && e.target.tagName === 'BUTTON')) return;
    if (state === 'run') go(); else if (state === 'gift' && !$('next').hidden) openLevel();
  });
  window.addEventListener('resize', resize);
  document.addEventListener('visibilitychange', function () {
    audio.setHidden(document.hidden);
    if (!document.hidden && state === 'run' && run.state === 'ready') sayClue(); // нагадуємо завдання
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
    peek: function () { return { state: state, lv: lv, run: run, build: build, view: view, idle: idle, helped: helped, progress: progress, P: P, button: button, house: house, loosePos: loosePos, card: card, place: place }; }
  };
})(window.RG = window.RG || {});
