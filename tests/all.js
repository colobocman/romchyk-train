const { check, done } = require('./t.js');
const core = require('../js/core.js');
const N = 200;
let near = 1e9, sta = 1e9, turn = 0, bad = [], solved = 0, lazy = [], lost = [], dup = [];
let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const play = (n, think) => { // think(run) викликається щокроку
  const lv = core.makeLevel(n), r = core.createRun(lv);
  let t = 0, wrong = 0;
  while (r.state !== 'done' && t < 900) {
    t += 1 / 30;
    think(r, lv, t);
    const e = r.update(1 / 30);
    if (e === 'wrong') wrong++;
    if (![r.s, r.speed].every(isFinite)) return { t: 1e9, wrong };
  }
  return { t, wrong, r, lv };
};
for (let n = 0; n < N; n++) {
  const lv = core.makeLevel(n);
  lv.switches.forEach((a, i) => lv.switches.forEach((b, j) => { if (j > i) near = Math.min(near, Math.hypot(a.u - b.u, a.v - b.v)); }));
  lv.stations.forEach((a, i) => { if (i) sta = Math.min(sta, a.v - lv.stations[i - 1].v); if (a.v < 55 || a.v > 530) bad.push(n + ' станція ' + a.v); });
  lv.switches.forEach((s) => { if (s.u < 200 || s.u > 760 || s.v < 50 || s.v > 530) bad.push(n + ' стрілка ' + s.u + ',' + s.v); });
  lv.edges.forEach((e) => { for (let i = 2; i < e.pts.length; i++) { const a = core.at(e, e.s[i - 1] - 1).a, b = core.at(e, e.s[i] - 0.1).a; turn = Math.max(turn, Math.abs(a - b)); } });
  if (new Set(lv.stations.map((s) => JSON.stringify(s.sign))).size !== lv.stations.length) dup.push(n);
  if (core.goesTo(lv, lv.closed[0]) === lv.trips[0].st) bad.push(n + ' перший рейс без стрілок');
  lv.trips.forEach(({ st }, t) => { const w = core.wayTo(lv, st, lv.closed[t]); if (lv.edges[w[w.length - 1]].to.station !== st || w.some((e) => lv.closed[t].includes(e))) bad.push(n + ' шлях'); });
  if (lv.grid && !lv.closed.some((c) => c.length)) bad.push(n + ' мережа без закритих колій');
  if (lv.loose) {
    const left = lv.loose.slice();
    lv.wagons.forEach((w, i) => { if (lv.given.includes(i)) return; const at = left.findIndex((q) => core.same(q, w)); if (at < 0) bad.push(n + ' бракує вагончика'); else left.splice(at, 1); });
    if (lv.wagons.some((w) => w.num > 12 || w.num < 1)) bad.push(n + ' число ' + lv.build);
    if (lv.build !== 'pattern' && left.some((q) => lv.wagons.some((w) => core.same(q, w)))) bad.push(n + ' зайвий такий самий');
    if (lv.loose.length > 6 || lv.wagons.length > 6) bad.push(n + ' завузько для вагончиків');
  }
  // дитина ставить стрілки правильно
  const good = play(n, (r) => { if (r.state === 'ready') { r.wrongSwitches().forEach((i) => r.toggle(i)); r.go(); } if (r.state === 'block' && r.t > 0.5) r.clear(r.block()); if (r.state === 'arrive' && r.t > 1) r.leave(); });
  if (good.r.state === 'done' && good.wrong === 0) solved++;
  // нічого не чіпає, доки гра не покаже (тут — через 3 с)
  const idle = play(n, (r) => { if (r.state === 'ready' && r.t > 1) r.go(); if (r.state === 'block' && r.t > 3) r.clear(r.block()); if (r.state === 'wait' && r.t > 3) r.toggle(r.need); if (r.state === 'arrive' && r.t > 1) r.leave(); });
  if (idle.r.state !== 'done') lazy.push(n);
  // тицяє стрілки навмання весь час
  const mad = play(n, (r, l) => { if (rnd() < 0.05) r.toggle(Math.floor(rnd() * l.switches.length)); if (r.state === 'ready') r.go(); if (r.state === 'block' && rnd() < 0.02) r.clear(r.block()); if (r.state === 'arrive' && r.t > 0.5) r.leave(); });
  if (mad.r.state !== 'done') lost.push(n);
}
console.log('між стрілками', Math.round(near), 'між станціями', Math.round(sta), 'найбільший злам колії', turn.toFixed(2));
// --- завдання ---
const words = [];
for (let c = 0; c < N; c++) {
  const lv = core.makeLevel(c);
  if (lv.word) words.push(lv.word[0]);
  check('різні станції рейсів ' + c, new Set(lv.trips.map((q) => q.st)).size === lv.trips.length);
  lv.trips.forEach((q) => {
    const s = lv.stations[q.st].sign, at = c + ' ' + JSON.stringify(q);
    if (q.type === 'num') {
      const sum = q.op === 'minus' ? q.parts[0] - q.parts[1] : q.parts.reduce((a, b) => a + b, 0);
      check('приклад ' + at, sum === q.answer && q.answer >= 1 && q.parts.every((x) => x >= 1 && x <= 10) && q.answer <= 10);
      check('скільки чисел ' + at, q.parts.length === { count: 1, sum: 2, minus: 2, sum3: 3, pick: 2 }[q.op]);
      check('до перших восьми рівнів лише два числа ' + at, c >= 8 || q.parts.length < 3);
      check('станція з відповіддю ' + at, q.op === 'pick' ? s.num === q.parts[1] && s.pic === lv.cargo[0] : s.num === q.answer && s.who === q.who && core.WHO[q.who]);
      check('бабусі — лише яблука ' + at, q.who !== 'baba' || lv.cargo[0] === '🍎');
    }
    if (q.type === 'letter') check('літера ' + at, lv.word[0][q.at] === q.answer && s.text === q.answer && lv.wagons[q.at].hole);
    if (q.type === 'color') check('колір ' + at, s.color === q.color);
    if (q.options) check('відповіді ' + at, q.options.length === 3 && new Set(q.options).size === 3 && q.options.filter((x) => x === q.answer).length === 1);
  });
  if (lv.word) check('літер бракує ' + c, lv.trips.length > 1 && lv.wagons.filter((w) => w.hole).length === lv.trips.length);
}
check('спершу найрідніші слова: ' + words.slice(0, 4), words.slice(0, 4).join() === 'ТАТО,МАМА,БАБА,РОМЧИК');
check('слова на 3–4 літери', core.WORDS.every((w) => w[0] === 'РОМЧИК' || (w[0].length > 2 && w[0].length < 5)));
for (let c = 0; c < N; c++) { // потяг із пасажирами наповнюється від станції до станції
  const lv = core.makeLevel(c);
  if (lv.kind === 'pick') lv.trips.forEach((q, i) => check('пасажири ' + c, !i || q.parts[0] === lv.trips[i - 1].answer));
  check('кінцева станція ' + c, ['wash', 'balloons', 'share'].includes(lv.final));
  if (lv.river) check('міст не під стрілкою ' + c, lv.switches.every((s) => Math.abs(s.u - lv.river) > 60));
  lv.blocks.forEach((b) => {
    check('на рейс одна пригода ' + c, lv.blocks.filter((x) => x.trip === b.trip).length === 1);
    if (b.type === 'bridge') check('міст над річкою ' + c, Math.abs(core.at(lv.edges[b.edge], b.s).u - lv.river) < 8);
    check('не в тунелі ' + c, !lv.tunnel || lv.tunnel.edge !== b.edge);
  });
}
check('вибраний паровоз', core.makeLevel(3, 3, 9).loco === core.LOCOS[9] && core.load('{"loco":99}').loco === 99 && core.load('{}').loco === -1);
{ // числа понад десять — зрідка
  let big = 0;
  for (let c = 0; c < N; c++) if ((core.makeLevel(c).wagons || []).some((w) => w.num > 10)) big++;
  check('понад десять зрідка: ' + big, big > 0 && big < N * 0.08);
}
{ // перешкоди: є, але не біля кнопок і не раніше, ніж потяг на тій колії
  let some = 0, close = 1e9, early = 0;
  for (let n = 0; n < N; n++) { const lv = core.makeLevel(n), r = core.createRun(lv); some += lv.blocks.length; if (r.block()) early++; lv.blocks.forEach((b) => { const q = core.at(lv.edges[b.edge], b.s); lv.switches.forEach((s) => { const w = core.buttonAt(s); close = Math.min(close, Math.hypot(w[0] - q.u, w[1] - q.v)); }); }); }
  console.log('перешкод', some, 'до кнопок', Math.round(close));
  check('перешкоди є', some > N / 4);
  check('перешкоди далеко від кнопок', close > 110);
  check('перешкода не підказує дорогу', !early);
}
check('стрілки не зливаються', near >= 95);
check('станції не зливаються', sta >= 95);
check('колії плавні', turn < 0.35);
check('рівні правильні: ' + bad.slice(0, 5).join('; '), !bad.length);
check('таблички станцій різні: ' + dup.slice(0, 5), !dup.length);
check('правильні стрілки — жодної помилки', solved === N);
check('хибний шлях завжди виправний: ' + lazy.slice(0, 5), !lazy.length);
check('перемикання навмання не ламає: ' + lost.slice(0, 5), !lost.length);
check('той самий рівень — ті самі колії', JSON.stringify(core.makeLevel(33)) === JSON.stringify(core.makeLevel(33)));
check('збереження: зіпсоване', core.load('{oops').level === 0 && core.load(null).level === 0 && core.load('{"level":-3}').level === 0);
check('збереження: дві вкладки', core.merge(core.load('{"level":3,"stars":50}'), '{"level":9,"stars":2}').level === 9);
{ // гравець попередньої версії: номер рівня той самий, а завдання — з початку
  const p = core.load('{"level":7,"stars":3}');
  check('перехід з попередньої версії', p.level === 7 && p.start === 7 && core.load(JSON.stringify({ level: 9, stars: 3, start: 7 })).start === 7);
}
{ // під колесами стрілка не перемикається
  const lv = core.makeLevel(0), r = core.createRun(lv);
  r.go(); while (r.route.length < 2) r.update(1 / 60);
  check('зайнята стрілка не перемикається', r.toggle(0) === false);
}

// --- голос, кеш, правила ---
const fs = require('fs'), path = require('path');
const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const voice = require('../js/voice-data.js'), main = read('js/main.js'), html = read('index.html'), sw = read('sw.js');
// Записи, що вже лежать у сусідньому репозиторії: до гри вони потрапляють із tools/build.py.
const libFile = path.join(__dirname, '../../romchyk-racing/tools/voice/extra.json');
const lib = fs.existsSync(libFile) ? JSON.parse(fs.readFileSync(libFile, 'utf8')) : {};
const src = main + read('js/core.js');
// Ще не начитане гра обходить через pick(нове, начитане); решта записів мусить бути.
const soon = new Set([...main.matchAll(/pick\('([^']+)', /g)].map((m) => m[1]).concat('Баба!', 'Ромчик!', read('voice-wants.md').trim().split('\n')));
[...src.matchAll(/'([А-ЯІЇЄҐ][^']*(?:!|\?|\.\.\.))'/g)].forEach((m) => check('запис: ' + m[1], voice[m[1]] || soon.has(m[1]) || lib[m[1]]));
core.LETTERS.forEach((l) => check('літера ' + l, voice[l]));
core.WORDS.forEach((w) => check('слово ' + w[0], voice[core.wordKey(w)] || soon.has(core.wordKey(w))));
for (let i = 1; i < 10; i++) check('сума ' + i, voice[i + ' плюс'] && (i < 2 || voice[i + ' мінус']) && voice[i + '?'] && voice[i + '!']);
[...html.matchAll(/<script src="([^"]+)"/g)].forEach((m) => check('у кеші: ' + m[1], sw.includes("'./" + m[1] + "'")));
[...sw.matchAll(/'\.\/([^']+)'/g)].forEach((m) => check('файл є: ' + m[1], fs.existsSync(path.join(__dirname, '..', m[1]))));
check('чужих кешів не чіпає', /indexOf\('rt-'\)/.test(sw));
check('системного голосу немає', !/speechSynthesis|SpeechSynthesis/.test(main + html + read('js/audio.js')));
const other = path.join(__dirname, '../../romchyk-road/js/stats.js');
if (fs.existsSync(other)) check('журнал однаковий', fs.readFileSync(other, 'utf8') === read('js/stats.js'));
done();
