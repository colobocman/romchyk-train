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
  if (core.goesTo(lv) === lv.trips[0]) bad.push(n + ' перший рейс без стрілок');
  lv.stations.forEach((s) => { const w = core.wayTo(lv, s.i); if (lv.edges[w[w.length - 1]].to.station !== s.i) bad.push(n + ' шлях'); });
  if (lv.wagons.length < 2 || lv.wagons.length > 4 || lv.loose.every((x, i) => x === i)) bad.push(n + ' вагончики');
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
  check('перешкоди є', some > N);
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
for (let n = 0; n < 120; n++) core.makeLevel(n).stations.forEach((s) => { if (s.sign.a) check('сума ' + n, s.sign.a > 0 && s.sign.b > 0 && s.sign.a + s.sign.b === s.sign.num && s.sign.num <= 10); });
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
core.WORDS.forEach((w) => { check('слово ' + w[0], voice[w[0][0] + w[0].slice(1).toLowerCase() + '!']); [...w[0]].forEach((l) => check('літера слова ' + l, voice[l])); });
for (let i = 1; i < 10; i++) check('сума ' + i, voice[i + ' плюс'] && voice[i + '?'] && voice[i + '!']);
[...html.matchAll(/<script src="([^"]+)"/g)].forEach((m) => check('у кеші: ' + m[1], sw.includes("'./" + m[1] + "'")));
[...sw.matchAll(/'\.\/([^']+)'/g)].forEach((m) => check('файл є: ' + m[1], fs.existsSync(path.join(__dirname, '..', m[1]))));
check('чужих кешів не чіпає', /indexOf\('rt-'\)/.test(sw));
check('системного голосу немає', !/speechSynthesis|SpeechSynthesis/.test(main + html + read('js/audio.js')));
const other = path.join(__dirname, '../../romchyk-road/js/stats.js');
if (fs.existsSync(other)) check('журнал однаковий', fs.readFileSync(other, 'utf8') === read('js/stats.js'));
done();
