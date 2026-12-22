// 호감도 점검: 한 명만 노릴 때 / 아무렇게나 고를 때 점수와, 그림이 뜨는 시점의 점수
const fs = require('fs'), path = require('path');
const { BOYS, EPISODES, GOOD, OKAY } = new Function(fs.readFileSync(path.join(__dirname, '../story.js'), 'utf8') + ';return {BOYS,EPISODES,GOOD,OKAY}')();
const ids = Object.keys(BOYS), rnd = a => a[Math.floor(Math.random() * a.length)];
function play(focus) {
  const v = Object.fromEntries(ids.map(i => [i, 0])), cuts = {}, add = d => { for (const i in d) v[i] = Math.max(0, v[i] + d[i]); };
  const run = l => l.forEach(s => {
    if (s.ask) add((focus ? [...s.ask].sort((a, b) => (b[1][focus] || 0) - (a[1][focus] || 0))[0] : rnd(s.ask))[1]);
    if (s.cut) cuts[s.cut] = v[s.cut] >= s.need;
    if (s.home) { const o = [...ids].sort((a, b) => (b === focus) - (a === focus) || Math.random() - .5); o.slice(0, s.n).forEach(i => run(s.dm[i])); o.slice(s.n).forEach(i => add({ [i]: -1 })); } });
  EPISODES.forEach(e => run(e.s)); return { v, cuts };
}
for (const f of ids) { const r = play(f); console.log(f, '집중', r.v[f], '그림', r.cuts[f], '나머지', ids.filter(i => i !== f).map(i => r.v[i]).join()); }
const N = 20000, c = { 0: 0 }, one = {}; for (let k = 0; k < N; k++) { const { v } = play(); const g = ids.filter(i => v[i] >= GOOD); c[g.length] = (c[g.length] || 0) + 1; ids.forEach(i => { const t = one[i] ||= [0, 0, 0]; t[v[i] >= GOOD ? 2 : v[i] >= OKAY ? 1 : 0]++; }); }
console.log('막 고를 때 해피 가능 인원', c); for (const i in one) console.log(i, '배드/보통/해피 %', one[i].map(x => Math.round(x / N * 100)).join(' / '));
