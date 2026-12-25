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
  if (new Set(lv.stations.map((s) => s.sign.key)).size !== lv.stations.length) dup.push(n);
  if (core.goesTo(lv, lv.closed[0]) === lv.trips[0]) bad.push(n + ' перший рейс без стрілок');
  lv.trips.forEach((st, t) => { const w = core.wayTo(lv, st, lv.closed[t]); if (lv.edges[w[w.length - 1]].to.station !== st || w.some((e) => lv.closed[t].includes(e))) bad.push(n + ' шлях'); });
  if (lv.grid && !lv.closed.some((c) => c.length)) bad.push(n + ' мережа без закритих колій');
  const same = (a, b) => (a.text ? a.text === b.text : a.key === b.key);
  if (lv.total) { // вагу можна набрати
    if (lv.answer.reduce((a, b) => a + b, 0) !== lv.total || !lv.answer.every((x) => lv.loose.some((w) => w.num === x))) bad.push(n + ' вага');
  } else {
    const left = lv.loose.slice();
    lv.wagons.forEach((w, i) => { if (lv.given.includes(i)) return; const at = left.findIndex((q) => same(q, w)); if (at < 0) bad.push(n + ' бракує вагончика'); else left.splice(at, 1); });
    if (lv.wagons.some((w) => w.num > 100 || w.num < 0)) bad.push(n + ' число ' + lv.build);
    if (lv.build !== 'pattern' && left.some((q) => lv.wagons.some((w) => same(q, w)))) bad.push(n + ' зайвий такий самий');
  }
  if (lv.loose.length > 8) bad.push(n + ' завузько для вагончиків');
  lv.orders.forEach((o) => { let l = o, k = 0; while (l && k++ < 20) l -= core.bestPack(l); if (l || o < 6 || o > 50) bad.push(n + ' замовлення ' + o); });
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
{ // перешкоди: є, але не біля кнопок і не раніше, ніж потяг на тій колії
  let some = 0, close = 1e9, early = 0;
  for (let n = 0; n < N; n++) { const lv = core.makeLevel(n), r = core.createRun(lv); some += lv.blocks.length; if (r.block()) early++; lv.blocks.forEach((b) => { const q = core.at(lv.edges[b.edge], b.s); lv.switches.forEach((s) => { const w = core.buttonAt(s); close = Math.min(close, Math.hypot(w[0] - q.u, w[1] - q.v)); }); }); }
  console.log('перешкод', some, 'до кнопок', Math.round(close));
  check('перешкоди є', some > N / 2);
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
check('перші сім видів станцій різні', new Set([0, 1, 2, 3, 4, 5, 6].map(core.kindAt)).size === 7);
for (let n = 0; n < 120; n++) core.makeLevel(n).stations.forEach((s) => {
  const g = s.sign, k = core.kindAt(n);
  if (k === 'sum' || k === 'sum3') check('сума ' + n, g.a > 0 && g.b > 0 && g.a + g.b + (g.c || 0) === g.num && g.num <= 20 && !(g.c < 1));
  if (k === 'minus') check('різниця ' + n, g.a <= 20 && g.a - g.b === g.num && g.num > 0);
  if (k === 'next') { const r = g.row.concat(g.num), d = r[1] - r[0]; check('ряд ' + n, r.length > 2 && r.every((x, i) => !i || x - r[i - 1] === d)); }
  if (g.word) check('літера слова ' + n, g.word[0][g.at] === g.text);
});
check('той самий рівень — ті самі колії', JSON.stringify(core.makeLevel(33)) === JSON.stringify(core.makeLevel(33)));
check('збереження: зіпсоване', core.load('{oops').level === 0 && core.load(null).level === 0 && core.load('{"level":-3}').level === 0);
check('збереження: дві вкладки', core.merge(core.load('{"level":3,"stars":50}'), '{"level":9,"stars":2}').level === 9);
{ // під колесами стрілка не перемикається
  const lv = core.makeLevel(0), r = core.createRun(lv);
  r.go(); while (r.route.length < 2) r.update(1 / 60);
  check('зайнята стрілка не перемикається', r.toggle(0) === false);
}

// --- голос, кеш, правила ---
const fs = require('fs'), path = require('path');
const read = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const voice = require('../js/voice-data.js'), main = read('js/main.js'), html = read('index.html'), sw = read('sw.js');
[...main.matchAll(/'([А-ЯІЇЄҐ][^']*(?:!|\?|\.\.\.))'/g)].forEach((m) => check('запис: ' + m[1], voice[m[1]]));
core.LETTERS.concat(core.WORDS.map((w) => w[0][0])).forEach((l) => check('літера ' + l, voice[l]));
core.WORDS.forEach((w) => { check('слово ' + w[0], voice[core.wordKey(w)]); [...w[0]].forEach((l) => check('літера слова ' + l, voice[l])); });
for (let i = 1; i < 10; i++) check('сума ' + i, voice[i + ' плюс'] && (i < 2 || voice[i + ' мінус']) && voice[i + '?'] && voice[i + '!']);
[...html.matchAll(/<script src="([^"]+)"/g)].forEach((m) => check('у кеші: ' + m[1], sw.includes("'./" + m[1] + "'")));
[...sw.matchAll(/'\.\/([^']+)'/g)].forEach((m) => check('файл є: ' + m[1], fs.existsSync(path.join(__dirname, '..', m[1]))));
check('чужих кешів не чіпає', /indexOf\('rt-'\)/.test(sw));
check('системного голосу немає', !/speechSynthesis|SpeechSynthesis/.test(main + html + read('js/audio.js')));
const other = path.join(__dirname, '../../romchyk-road/js/stats.js');
if (fs.existsSync(other)) check('журнал однаковий', fs.readFileSync(other, 'utf8') === read('js/stats.js'));
done();
