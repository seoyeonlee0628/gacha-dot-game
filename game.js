const $ = s => document.querySelector(s);
const IDS = Object.keys(BOYS);
const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
const face = (id, n) => `img/${id}${n}.webp`;
const DATE_CG = id => `img/cg_${id}.webp`;
const SAVE = 'typing5-story';
let book = { cg: [], end: [], save: null };
try { book = { ...book, ...JSON.parse(localStorage.getItem(SAVE)) }; } catch (e) {}
const store = () => { try { localStorage.setItem(SAVE, JSON.stringify(book)); } catch (e) {} };
const keep = (k, v) => { if (!book[k].includes(v)) book[k].push(v); store(); };
EPISODES.forEach(e => e.s.forEach(s => { if (s.bg) new Image().src = `img/bg_${s.bg}.webp`; }));
let G = null, muted = false, AC = null;
IDS.forEach(id => { for (let i = 0; i < 5; i++) new Image().src = face(id, i); });
const fill = t => { const c = G.name.charCodeAt(G.name.length - 1) - 0xac00, v = c >= 0 && c < 11172 && c % 28 ? '아' : '야'; return t.replaceAll('{n}아', G.name + v).replaceAll('{n}', G.name); };
class Stop extends Error {}

function ping(f = 880) {
  if (muted) return;
  try { AC = AC || new AudioContext(); const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime;
    o.type = 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.setValueAtTime(f * 1.33, t + .07);
    g.gain.setValueAtTime(.05, t); g.gain.exponentialRampToValueAtTime(.0005, t + .22); o.connect(g).connect(AC.destination); o.start(); o.stop(t + .24); } catch (e) {}
}

/* ── 기다리기 ── */
const wait = (g, ms) => new Promise((ok, no) => { // 톡: 시간이 지나거나 화면을 누르면 다음
  const done = () => { clearTimeout(t); g.go = null; g === G ? ok() : no(new Stop()); }; const t = setTimeout(done, ms); g.go = done; });
const press = g => new Promise((ok, no) => { g.go = () => { g.go = null; g === G ? ok() : no(new Stop()); }; }); // 만남: 눌러야 다음

/* ── 진행 ── */
function begin(name, save) {
  if (G) { const old = G; G = null; old.go && old.go(); }
  G = { name, ep: 0, aff: Object.fromEntries(IDS.map(i => [i, 0])), peek: 5, left: [], mode: '', room: '', who: null, go: null, ...(save ? JSON.parse(JSON.stringify(save)) : {}) };
  const g = G; g.go = null; side();
  play(g).catch(e => { if (!(e instanceof Stop)) throw e; });
}
async function play(g) {
  for (; g.ep < EPISODES.length; g.ep++) {
    const e = EPISODES[g.ep];
    book.save = { name: g.name, ep: g.ep, aff: { ...g.aff }, peek: g.peek, left: g.left }; store();
    show('card'); $('#cNo').textContent = `${g.ep + 1}화`; $('#cT').textContent = e.t; $('#cGo').focus(); await press(g);
    $('#epName').textContent = `${g.ep + 1}화 ${e.t}`; g.mode = ''; $('#log').innerHTML = ''; choices(null);
    await steps(g, e.s);
    if (g !== G) throw new Stop();
    if (g.mode === 'chat') await more(g, g.ep < EPISODES.length - 1 ? '다음 화로' : '계속');
  }
}
async function steps(g, list) { for (const s of list) await step(g, s); }
async function step(g, s) {
  if (typeof s === 'string') return line(g, null, 0, s);
  if (Array.isArray(s)) return line(g, ...s);
  if (s.chat || s.meet) return scene(g, s);
  if (s.ask) return ask(g, s);
  if (s.cut) return cut(g, s);
  if (s.home) return home(g, s);
  if (s.left) return g.left.includes(s.left) ? steps(g, s.s) : null;
  if (s.pick) return pick(g);
}
async function scene(g, s) {
  if (g.mode === 'chat') await more(g, s.chat ? '다음 톡 보기' : '계속');
  g.mode = s.chat ? 'chat' : 'meet'; g.room = s.chat || s.meet; g.who = s.chat && s.chat !== 'group' ? s.chat : null;
  show('play'); $('#play').className = g.mode; $('#log').innerHTML = ''; choices(null); $('#thought').textContent = ''; $('#peek').hidden = true;
  $('#roomName').textContent = s.chat === 'group' ? '수행평가 3조 6' : s.chat ? BOYS[s.chat].name : '';
  $('#where').textContent = s.meet || ''; $('#where').hidden = !s.meet; $('#me').hidden = true; $('#sp').textContent = ''; $('#tx').textContent = '';
  $('#play').style.backgroundImage = s.bg ? `url(img/bg_${s.bg}.webp)` : '';
  stage(g.who, 0); side();
}
async function home(g, s) { // 집: 온 톡 중에 골라서 답장
  const rest = [...IDS];
  for (let k = s.n; k > 0; k--) {
    if (g.mode === 'chat') await more(g, k === s.n ? '채팅 목록 보기' : '채팅 목록으로');
    g.mode = 'chat'; g.room = 'list'; g.who = null; show('play'); $('#play').className = 'chat inbox'; $('#play').style.backgroundImage = 'url(img/bg_room.webp)';
    const log = $('#log'); log.innerHTML = ''; choices(null); stage(null); $('#where').hidden = false; $('#where').textContent = s.home; $('#roomName').textContent = '채팅';
    log.append(el('div', 'm note', s.n < IDS.length ? `자기 전에 ${k}명한테 더 답장할 수 있어요` : '전부 토요일 6시래요'));
    const id = await new Promise((ok, no) => rest.forEach(i => { const f = s.dm[i].filter(x => typeof x === 'string' || Array.isArray(x)), z = f[f.length - 1], b = el('button', 'dm'), im = el('img'), d = el('span'); b.type = 'button'; im.src = face(i, 0); im.alt = ''; im.style.background = BOYS[i].bg;
      d.append(el('b', '', BOYS[i].name), el('span', '', fill(typeof z === 'string' ? z : z[2]))); b.append(im, d, el('i', 'cnt', f.length)); b.onclick = () => g === G ? ok(i) : no(new Stop()); log.append(b); }));
    rest.splice(rest.indexOf(id), 1); g.mode = ''; await scene(g, { chat: id }); await steps(g, s.dm[id]);
  }
  g.left = rest; const d = {};
  rest.forEach(i => { d[i] = -1; g.aff[i] = Math.max(0, g.aff[i] - 1); });
  if (rest.length) { side(d); await line(g, null, 0, `${rest.map(i => BOYS[i].name).join(', ')}한테는 답장을 못 하고 잠들었다.`); }
  await more(g, '다음 날로'); g.mode = '';
}
async function line(g, who, f, x) {
  x = fill(x);
  if (g.mode === 'chat') {
    const log = $('#log');
    if (who === null) { log.append(el('div', 'm note new', x)); down(); return wait(g, 700 + x.length * 45); }
    if (who === 'me') { bubble(null, x); return wait(g, 1100); }
    const t = el('div', 'm in ty'), b = el('span', 'bub'); b.append(el('i'), el('i'), el('i')); b.setAttribute('aria-label', '입력 중'); t.append(b);
    if (g.room === 'group') { t.prepend(el('b', 'nm', BOYS[who].name)); t.classList.add('named'); }
    log.append(t); down(); try { await wait(g, 420 + Math.min(1100, x.length * 45)); } finally { t.remove(); }
    stage(who, f); bubble(who, x); ping({ hajun: 660, jihun: 990 }[who]); return wait(g, 420);
  }
  if (who && who !== 'me') stage(who, f);
  $('#me').hidden = who !== 'me'; $('#sp').textContent = who === 'me' ? g.name : who ? BOYS[who].name : ''; $('#tx').textContent = x; $('#box').classList.toggle('na', !who); $('#box').focus({ preventScroll: true });
  return press(g);
}
function bubble(who, x) {
  const log = $('#log'), last = log.lastElementChild, d = el('div', `m ${who ? 'in' : 'out'} new`); d.dataset.who = who || 'me';
  if (who && G.room === 'group' && (!last || last.dataset.who !== who)) { d.append(el('b', 'nm', BOYS[who].name)); d.classList.add('named'); }
  if (!who) { const i = el('img', 'pf'); i.src = 'img/me.webp'; i.alt = ''; d.append(i); }
  d.append(el('span', 'bub', x)); log.append(d); down();
}
const down = () => { const l = $('#log'); l.scrollTop = l.scrollHeight; };
function choices(list, on) {
  const box = $(G && G.mode === 'meet' ? '#mCh' : '#choices'); $('#mCh').innerHTML = ''; $('#mCh').className = ''; $('#choices').innerHTML = '';
  (list || []).forEach((t, i) => { const b = el('button', 'ch', t); b.type = 'button'; b.onclick = () => { choices(null); on(i); }; box.append(b); }); down();
}
const choose = (g, list) => new Promise((ok, no) => { g.go = null; choices(list, i => g === G ? ok(i) : no(new Stop())); });
const more = async (g, t) => { await choose(g, [t]); };

async function ask(g, s) {
  g.th = s.th; stage(s.who, null); peek();
  if (g.mode === 'meet') $('#box').classList.add('asking');
  const c = s.ask[await choose(g, s.ask.map(a => fill(a[0])))];
  g.th = ''; $('#peek').hidden = true; $('#thought').textContent = ''; $('#box').classList.remove('asking');
  for (const id in c[1]) g.aff[id] = Math.max(0, g.aff[id] + c[1][id]);
  side(c[1]);
  if (g.mode === 'chat') { bubble(null, fill(c[0])); await wait(g, 700); }
  else await (c[0][0] === '(' ? line(g, null, 0, c[0].slice(1, -1)) : line(g, 'me', 0, c[0]));
  await steps(g, c[2]);
}
function peek() { const k = $('#peek'); k.hidden = !G.th; k.disabled = !G.peek; k.textContent = G.peek ? `속마음 보기 (${G.peek}번 남음)` : '속마음을 다 썼어요'; }

async function cut(g, s) {
  if (g.aff[s.cut] < s.need) return steps(g, s.off);
  if (!s.img) return steps(g, s.on);
  keep('cg', s.img); await still(g, `img/${s.img}.webp`, s.cut, $('#where').textContent, s.on);
  show('play');
}
async function still(g, img, id, place, lines) { // 큰 그림 + 대사
  show('date'); const im = $('#cg'); $('#date').style.background = BOYS[id].bg; im.src = img; im.alt = BOYS[id].name; $('#place').textContent = place;
  for (const l of lines) { const na = typeof l === 'string'; $('#speaker').textContent = na ? '' : BOYS[l[0]].name; $('#line').textContent = fill(na ? l : l[2]); $('#next').focus(); await press(g); }
}

async function pick(g) {
  $('#me').hidden = false; $('#sp').textContent = g.name; $('#tx').textContent = '좋아해. 토요일 6시에 만나자. 받는 사람:'; $('#box').classList.add('asking'); $('#bust').hidden = true;
  const sent = choose(g, IDS.map(i => BOYS[i].name));
  document.querySelectorAll('#mCh .ch').forEach((b, i) => { const im = el('img'); im.src = face(IDS[i], { yuhyeon: 4, yeonu: 1 }[IDS[i]] || 2); im.alt = ''; b.style.background = BOYS[IDS[i]].bg; b.style.color = BOYS[IDS[i]].fg; b.prepend(im); });
  $('#mCh').className = 'faces'; const id = IDS[await sent], a = g.aff[id], E = ENDING[id]; $('#box').classList.remove('asking');
  const lv = a >= GOOD ? 'good' : a >= OKAY ? 'okay' : 'bad';
  if (lv === 'good') { keep('cg', 'cg_' + id); await still(g, DATE_CG(id), id, E.good[0], E.good[1].map(x => [id, 0, x])); }
  keep('end', id + lv); book.save = null; store();
  show('result'); $('#rTitle').textContent = lv === 'good' ? `받는 사람: ${BOYS[id].name}` : E[lv][0];
  $('#rText').textContent = lv === 'good' ? '잘못 보낸 고백에 드디어 받는 사람이 생겼다.' : E[lv][1];
  const ul = $('#rList'); ul.innerHTML = '';
  IDS.forEach(i => { const v = g.aff[i], li = el('li'), im = el('img'), d = el('div'); li.style.background = BOYS[i].bg; im.src = face(i, v >= GOOD ? { yuhyeon: 4, yeonu: 1 }[i] || 2 : v >= OKAY ? 0 : 3); im.alt = '';
    d.append(el('b', '', BOYS[i].name), el('p', '', v >= GOOD ? '너였으면 했다' : v >= OKAY ? '아직 기다리는 중' : '단톡방 알림을 껐다'), el('small', '', `호감도 ${v}`)); li.append(im, d); ul.append(li); });
  G = null; throw new Stop();
}

/* ── 화면 ── */
function show(id) { document.querySelectorAll('main > section').forEach(s => s.hidden = s.id !== id); if (id === 'title') title(); }
function stage(who, f) {
  const p = $('#play'), im = $('#bust');
  if (!who) { im.hidden = true; $('#who').textContent = ''; p.style.setProperty('--bg', '#c8432f'); p.style.setProperty('--fg', '#fff'); return; }
  G.who = who; p.style.setProperty('--bg', BOYS[who].bg); p.style.setProperty('--fg', BOYS[who].fg); $('#who').textContent = BOYS[who].name;
  if (f === null) { if (im.dataset.who === who) return; f = 0; }
  const src = face(who, f); im.hidden = false; im.alt = BOYS[who].name; im.dataset.who = who;
  if (im.getAttribute('src') !== src) { im.src = src; im.classList.remove('pop'); void im.offsetWidth; im.classList.add('pop'); }
}
function side(diff = {}) {
  const box = $('#list');
  if (!box.children.length) IDS.forEach(id => { const r = el('div', 'row'); r.id = 'row-' + id; const av = el('span', 'av'), i = el('img'); av.style.background = BOYS[id].bg; i.src = face(id, 0); i.alt = ''; av.append(i);
    const tx = el('span', 'tx'); tx.append(el('b', '', BOYS[id].name), el('span', 'num')); r.append(av, tx, el('span', 'dl'), el('i', 'bar')); box.append(r); });
  IDS.forEach(id => { const r = $('#row-' + id), v = G.aff[id], d = diff[id]; r.querySelector('.num').textContent = `호감도 ${v}`; r.style.setProperty('--p', Math.min(1, v / GOOD));
    const e = r.querySelector('.dl'); e.className = 'dl'; e.textContent = ''; if (d) { void e.offsetWidth; e.textContent = (d > 0 ? '+' : '') + d; e.className = 'dl ' + (d > 0 ? 'up' : 'dn'); } });
}
const PICS = [...IDS.map(i => ['cg_' + i, i, '토요일']), ['cut_hajun', 'hajun', '복도'], ['cut_chaeun', 'chaeun', '테라스']];
function title() {
  const g = $('#gal'); g.innerHTML = '';
  PICS.forEach(([k, id, n]) => { const ok = book.cg.includes(k), b = el(ok ? 'button' : 'div', 'cg'); b.style.background = BOYS[id].bg; b.style.color = BOYS[id].fg;
    if (ok) { const i = el('img'); i.src = `img/${k}.webp`; i.alt = `${BOYS[id].name} ${n} 그림 크게 보기`; b.append(i); b.onclick = () => { $('#zoom img').src = i.src; $('#zoom img').alt = i.alt; $('#zoom').showModal(); }; }
    else b.append(el('span', '', `${BOYS[id].name}, ${n}`)); g.append(b); });
  $('#ends').textContent = `본 엔딩 ${book.end.length}/15`;
  $('#cont').hidden = !book.save; if (book.save) $('#cont').textContent = `${book.save.ep + 1}화부터 이어하기`;
}
const tap = () => { if (G && G.go) G.go(); };
$('#go').onsubmit = e => { e.preventDefault(); begin($('#name').value.trim() || '유나'); };
$('#cont').onclick = () => begin(book.save.name, book.save);
$('#cGo').onclick = $('#box').onclick = $('#next').onclick = $('#log').onclick = tap;
$('#quit').onclick = () => { const o = G; G = null; if (o && o.go) o.go(); show('title'); };
$('#mute').onclick = e => { muted = !muted; e.target.textContent = muted ? '소리 켜기' : '소리 끄기'; };
$('#peek').onclick = () => { if (!G.peek || !G.th) return; G.peek--; $('#thought').textContent = G.th; G.th = ''; $('#peek').hidden = true; };
$('#again').onclick = () => show('title');
$('#zoom').onclick = () => $('#zoom').close();
document.addEventListener('keydown', e => { if (!G || $('#play').hidden || !/^[1-5]$/.test(e.key)) return; const b = document.querySelectorAll('#choices .ch, #mCh .ch')[e.key - 1]; if (b) b.click(); });
IDS.forEach((id, i) => { const s = el('div'); s.style.background = BOYS[id].bg; const im = el('img'); im.src = face(id, [0, 1, 0, 0, 0][i]); im.alt = BOYS[id].name; s.append(im); $('#five').append(s); });
show('title');
