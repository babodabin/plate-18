/* Plate 18 — make the target number from a car plate's four digits. */
(function(){
'use strict';
const VERSION = 'v' + self.APP_VERSION;
const { TARGET, SIGN, rng, Q, calc, isTarget, solve, LEVELS, levelOf, rawDigits, makePlate, CARS, RARE, PAINTS, pickCar } = self.P18;
const { COLORS, META, photo, preload } = self.P18ART;
const { STATES, plateOf, plateSvg, digitSvg, zone } = self.P18PLATE;
const SOUND = self.P18SOUND, play = SOUND.play;
let tag = null;                    // 지금 앞차의 번호판 (주, 앞 글자, 스티커)
const SAVE = 'p18-save';
const $ = id => document.getElementById(id);
const less = (a, b) => a.n * b.d < b.n * a.d;
const kind = id => CARS.find(c => c.id === id);

const box = document.createElement('div'); box.id = 'cards';   // 번호판 숫자 칸 (차가 바뀌어도 계속 씀)
let drawn = 0;
async function drawCar(){
  const id = ++drawn, [type, paint] = car, m = META[type], el = $('car');
  let pic; try { pic = await photo(type, paint); } catch (e) { pic = document.createElement('canvas'); }   // 사진을 못 받아도 번호판은 나오게
  if (id !== drawn) return;
  const [x, y, w, h] = m.plate;
  el.style.setProperty('--ar', m.h / m.w); el.style.setProperty('--pb', y + h); el.style.setProperty('--hz', m.hz);
  el.innerHTML = `<div class="bob"><div id="plate">${plateSvg(tag.st, tag.letters, tag.mon, tag.yr)}</div></div>`;
  const bob = el.firstChild, plate = $('plate');
  bob.prepend(pic, brakeLight(pic));
  plate.style.cssText = `left:${x * 100}%;top:${y * 100}%;width:${w * 100}%;height:${h * 100}%`;
  Object.assign(box.style, zone);
  plate.append(box);
  if (m.siren) for (const s of [-1, 1]){
    const i = document.createElement('i'); i.className = 'siren' + (s > 0 ? ' b' : '');
    i.style.cssText = `left:${50 + s * m.siren[0] * 100}%;top:${m.siren[1] * 100}%`; bob.append(i);
  }
}
/* 브레이크등: 사진에서 켜진 뒷램프만 골라 번지는 빨간 빛으로 만듦 (평소에는 안 보임) */
function brakeLight(pic){
  const c = document.createElement('canvas'), w = c.width = 270, h = c.height = Math.max(1, Math.round(w * pic.height / Math.max(1, pic.width)));
  c.className = 'lamps';
  const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(pic, 0, 0, w, h);
  const im = g.getImageData(0, 0, w, h), d = im.data;
  for (let i = 0; i < d.length; i += 4){
    const on = d[i + 3] > 200 && d[i] > 224 && d[i] - d[i + 2] > 80 && d[i + 1] < 205 && d[i] - d[i + 1] > 45;
    d[i] = 255; d[i + 1] = 96; d[i + 2] = 70; d[i + 3] = on ? 255 : 0;
  }
  g.putImageData(im, 0, 0);
  return c;
}
/* 누를 수 있는 숫자 = 번호판 숫자(box) + 아래에 나온 결과(sum) */
const sum = $('sum');
const allCards = () => [...box.querySelectorAll('.card'), ...sum.querySelectorAll('.card')];
const cardEl = id => allCards().find(e => +e.dataset.id === id);
const shake = on => { box.classList.toggle('shake', on); sum.classList.toggle('shake', on); };

/* ---------- 게임 상태 ---------- */
/* ---------- 배경 도시: 자동이면 5대 풀 때마다 다음 도시로 ---------- */
const CITIES = [['ny', 'NEW YORK'], ['mia', 'MIAMI'], ['chi', 'CHICAGO'], ['sf', 'SAN FRANCISCO'], ['lv', 'LAS VEGAS']], CITY_EVERY = 5;
let cityNow = -1;
const cityWanted = () => save.city ? save.city - 1 : Math.floor(save.solved / CITY_EVERY) % CITIES.length;
/* 도시를 바꿈 (서서히). 바뀌었으면 도시 이름을 돌려줌 */
function setCity(){
  const n = cityWanted(), first = cityNow < 0;
  $('city').textContent = 'CITY  ' + (save.city ? CITIES[n][1] : 'AUTO');
  if (n === cityNow) return '';
  cityNow = n;
  const url = `img/bg_${CITIES[n][0]}.webp?v=${self.APP_VERSION}`, im = new Image();
  im.onload = () => {
    if (n !== cityNow) return;
    const d = document.createElement('div'); d.style.backgroundImage = `url(${url})`; $('bg').append(d);
    if (first) d.className = 'show'; else { void d.offsetWidth; d.className = 'show'; }
    setTimeout(() => { while ($('bg').children.length > 1 && $('bg').lastChild.className) $('bg').firstChild.remove(); }, 1400);
  };
  im.src = url;
  return first ? '' : CITIES[n][1];
}
const SAVE_VERSION = 3;            // 2: 차고(garage)와 레벨이 생김, 3: 번호판 모으기(plates)와 소리(mute)
let save = load();
let seed = 1, level = 1, car = ['sedan', 0], shownLevel = 0, digits, answer, cards, history, pair, sel = null, op = null, busy = true, playing = false, nextId = 1;

/* 저장: 깨졌으면 바로 전 저장본으로. 모양이 바뀌면 migrate()에서 옮김 */
function migrate(o){
  if (!o || typeof o !== 'object') return null;
  const num = v => Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
  return { v: SAVE_VERSION, solved: num(o.solved), best: num(o.best), streak: num(o.streak), cur: goodCar(o.cur) ? o.cur : null, garage: goodGarage(o.garage), lesson: [0, 1, 2, 3].includes(o.lesson) ? o.lesson : num(o.solved) || goodCar(o.cur) ? 3 : 0, city: Number.isInteger(o.city) && o.city > 0 && o.city <= CITIES.length ? o.city : 0, plates: goodPlates(o.plates), mute: o.mute ? 1 : 0 };
}
function goodPlates(g){
  const out = {};
  if (g && typeof g === 'object') for (const s of STATES) if (Number.isInteger(g[s.id]) && g[s.id] > 0) out[s.id] = g[s.id];
  return out;
}
function goodGarage(g){
  const out = {};
  if (g && typeof g === 'object' && g.icecream && !g.classic) g.classic = g.icecream;   // v0.2의 아이스크림차는 클래식카로 바뀜
  if (g && typeof g === 'object') for (const c of CARS){
    const x = g[c.id];
    if (x && Number.isInteger(x.n) && x.n > 0) out[c.id] = { n: x.n, c: Number.isInteger(x.c) ? x.c & ((1 << PAINTS) - 1) : 1, ...(x.fresh ? { fresh: 1 } : {}) };
  }
  return out;
}
function goodCar(c){
  const list = l => Array.isArray(l) && l.length > 0 && l.length <= 4 && l.every(q => Array.isArray(q) && Number.isInteger(q[0]) && Number.isInteger(q[1]) && q[1] > 0);
  return !!c && Number.isInteger(c.seed) && list(c.cards) && Array.isArray(c.history) && c.history.length <= 3 && c.history.every(list);
}
function load(){
  for (const k of [SAVE, SAVE + '-old']){
    try { const o = migrate(JSON.parse(localStorage.getItem(k))); if (o) return o; } catch (e) {}
  }
  return migrate({});
}
function store(){
  try {
    const now = localStorage.getItem(SAVE), next = JSON.stringify(save);
    if (now === next) return;
    let ok = false; try { ok = !!JSON.parse(now); } catch (e) {}
    if (ok) localStorage.setItem(SAVE + '-old', now);
    localStorage.setItem(SAVE, next);
  } catch (e) {}
}
const packOne = c => [c.q.n, c.q.d, c.slot, c.made ? 1 : 0, ...(c.from ? [c.from.map(packOne)] : [])];
const pack = l => l.map(packOne);
const unpackOne = ([n, d, slot, made, from], i) => {
  if (!(slot >= 0 && slot < 4)) slot = i;
  const pre = Array.isArray(from) && from.length === 2 ? from.map(unpackOne) : null;          // 이 결과를 만든 두 숫자
  return { id: nextId++, q: Q(n, d), slot, made: made === undefined ? d !== 1 || n !== digits[slot] : !!made, ...(pre ? { from: pre } : {}), fresh: true };
};
const unpack = l => l.map(unpackOne);
function keepCar(){ save.cur = { seed, level, car, digits, ...(hinted ? { hint: 1 } : {}), cards: pack(cards), history: history.map(pack) }; store(); }

/* 배우기 단계(save.lesson): 0 시범 보기 → 1 쉬운 차 직접 풀기 → 2 안 되는 차(1111) → 3 끝 */
const EASY = [[8, 4, 4, 2], [6, 6, 3, 3], [9, 3, 3, 3], [7, 7, 2, 2]];          // 더하기만 해도 18
function newPlate(){
  const c = save.cur;
  seed = c ? c.seed : (Date.now() + nextId * 7919) % 1e9;
  level = levelOf(save.solved);
  // 풀던 차가 있으면 그대로 (v0.1에서 저장한 차는 번호만 있어서 그때 방식으로 만듦)
  digits = !c ? (save.lesson === 1 ? EASY[seed % EASY.length].slice() : save.lesson === 2 ? [1, 1, 1, 1] : makePlate(seed, save.solved)) : Array.isArray(c.digits) && c.digits.length === 4 && c.digits.every(d => Number.isInteger(d) && d >= 0 && d <= 9) ? c.digits : rawDigits(rng(seed));
  car = c && Array.isArray(c.car) && kind(c.car[0]) && COLORS[c.car[1]] ? c.car : pickCar(seed, level, save.streak);
  tag = plateOf(seed, rng); hinted = !!(c && c.hint);
  answer = solve(digits);
  history = c ? c.history.map(unpack) : [];
  cards = c ? unpack(c.cards) : digits.map((d, slot) => ({ id: nextId++, q: Q(d), slot, fresh: true }));
  if (cards.length === 1 && history.length) cards = history.pop();
  clearPick(); hintText = '';
  $('num').textContent = VERSION + ' · #' + seed;
}
async function nextCar(){
  busy = true; newPlate();
  $('car').className = 'wait';
  await drawCar();
  const el = $('car');
  el.className = 'come'; play('come');
  hud();
  const tip = '', city = setCity();
  if (shownLevel && level > shownLevel){
    pop('LEVEL ' + level, city || 'HARDER PLATES');
  } else if (save.lesson === 1) pop('YOUR TURN');
  else if (city) pop(city, 'WELCOME TO');
  else if (kind(car[0]).rare > 1) pop(kind(car[0]).name, RARE[kind(car[0]).rare]);
  render(tip);
  shownLevel = level;
  setTimeout(() => { el.className = ''; busy = false; render(); }, 960);     // 도착하면 버튼과 안내가 나타남
}
/* 틀렸을 때: 앞차 브레이크등 + 화면 가장자리가 붉어짐 */
function brake(on){ $('car').classList.toggle('brake', on); $('scene').classList.toggle('wrong', on); }
/* 맞히면 앞으로 떠나고, 틀리면 그 자리에서 서서히 사라짐 */
function carAway(right){
  busy = true; save.cur = null; store();
  $('car').className = right === false ? 'fade' : 'leave';
  $('scene').classList.remove('wrong');
  setTimeout(nextCar, right === false ? 620 : 960);
}
function pop(text, small){
  const p = $('pop'); p.textContent = text;
  if (small){ const i = document.createElement('small'); i.textContent = small; p.append(i); } p.classList.remove('show'); void p.offsetWidth; p.classList.add('show');
}
function won(text){
  busy = true;
  const isNew = !save.garage[car[0]], g = save.garage[car[0]] || (save.garage[car[0]] = { n: 0, c: 0, fresh: 1 });
  g.n++; g.c |= 1 << car[1];
  const st = tag.st, newPl = !save.plates[st.id]; save.plates[st.id] = (save.plates[st.id] || 0) + 1;
  const record = !hinted && save.best >= 3 && save.streak + 1 > save.best;          // 예전 최고 기록을 넘었을 때만
  if (save.lesson === 1 || save.lesson === 2) save.lesson++;
  save.solved++; if (!hinted) save.streak++; save.best = Math.max(save.best, save.streak); save.cur = null; store();
  $('sign').classList.remove('hit'); void $('sign').offsetWidth; $('sign').classList.add('hit');
  play('win', car[0]); if (isNew || newPl) setTimeout(() => play('fresh'), 260);
  if (isNew) pop(kind(car[0]).name, newPl ? 'NEW CAR  ·  NEW PLATE' : 'NEW IN GARAGE'); else if (newPl) pop(st.name, 'NEW PLATE'); else pop(text, record ? 'BEST STREAK ' + save.streak : hinted ? 'WITH A HINT' : '');
  hud();
  setTimeout(carAway, isNew || newPl ? 1000 : 650);
}

/* ---------- 화면 그리기 ---------- */
const face = q => q.d === 1 ? String(q.n).replace('-', '−') : `<span class="frac"><i>${String(q.n).replace('-', '−')}</i><i>${q.d}</i></span>`;
const flat = q => (q.d === 1 ? String(q.n) : q.n + '/' + q.d).replace('-', '−');
/* 연속으로 맞힌 횟수: 게임 화면 오른쪽 위. 늘면 톡 커지고, 틀리면 붉게 사라짐 */
let streakShown = 0;
function showStreak(){
  const n = save.streak, el = $('streak');
  if (n === streakShown) return;
  const lost = n < streakShown;
  if (!lost) $('streakN').textContent = n;
  el.className = lost ? 'lost' : n >= 3 ? 'on hot' : 'on';
  if (!lost && streakShown){ el.classList.remove('up'); void el.offsetWidth; el.classList.add('up'); }
  streakShown = n;
}
function hud(){
  showStreak();
  const own = Object.keys(save.garage).length;
  $('garage2').textContent = `GARAGE  ${own}/${CARS.length}`;
  $('menu').classList.toggle('fresh', Object.values(save.garage).some(g => g.fresh));
  $('rec').textContent = save.solved ? `LEVEL ${levelOf(save.solved)}  ·  STREAK ${save.streak}  ·  BEST ${save.best}` : '';
}
function render(message){
  const make = c => {
    const el = document.createElement('div');
    el.className = 'card' + (c.fresh ? ' new' : '') + (sel === c.id || (pair && (pair.a === c.id || pair.b === c.id)) ? ' pick' : '');
    if (op && sel === c.id) el.dataset.op = SIGN[op];      // 고른 기호를 숫자 옆에 보여 줌
    el.dataset.id = c.id; el.dataset.v = flat(c.q); el.innerHTML = c.made ? face(c.q) : digitSvg(c.q.n, sel === c.id || (pair && (pair.a === c.id || pair.b === c.id)) ? '#17130a' : tag.st.ink, tag.st.dark && sel !== c.id);
    c.fresh = false;
    return el;
  };
  // 번호판: 숫자 네 자리는 늘 그대로. 계산에 쓴 숫자만 흐려짐
  box.innerHTML = ''; sum.innerHTML = '';
  for (let slot = 0; slot < 4; slot++){
    const c = cards.find(c => c.slot === slot && !c.made);
    if (c){ box.append(make(c)); continue; }
    const u = document.createElement('div'); u.className = 'used'; u.dataset.v = digits[slot]; u.innerHTML = digitSvg(digits[slot], tag.st.ink, tag.st.dark);
    box.append(u);
  }
  // 결과: 아래에 크게 (따로 계산한 것이 있으면 둘까지)
  for (const c of cards) if (c.made) sum.append(make(c));
  // 처음 몇 대까지만 한 줄로 알려 줌
  const tip = busy || demoing || (save.solved > 3 && save.lesson > 2) ? '' : save.lesson === 2 ? `Some plates can't make ${TARGET}.<br>Then press IMPOSSIBLE.`
    : op ? 'Tap another number' : sel || pair ? 'Pick a sign' + (history.length ? '<br>Tap a gray number to take it back' : '') : `Use all 4 numbers to make ${TARGET}`;
  if (!message && hintText && !busy) message = hintText;
  $('line').innerHTML = message || tip;
  for (const b of $('ops').children) b.classList.toggle('on', b.dataset.op === op);
  const near = busy ? null : pair ? pair.at : sel && !op ? sel : null;
  showOps(!!near);
  $('no').classList.toggle('hide', busy); $('hint').classList.toggle('hide', busy || demoing || save.lesson < 3);
  if (playing && !busy && !demoing) keepCar();
  nudge();
}
/* 기호 네 개를 번호판 바로 아래에 작게 띄움 */
function showOps(on){
  const ops = $('ops');
  if (on){
    const s = $('scene').getBoundingClientRect(), r = $('plate').getBoundingClientRect(), z = box.getBoundingClientRect(), w = 208, mid = z.left + z.width / 2 - s.left;
    ops.style.width = w + 'px';
    ops.style.left = Math.max(8, Math.min(s.width - w - 8, mid - w / 2)) + 'px';
    ops.style.top = r.bottom - s.top + 11 + 'px';
  }
  ops.classList.toggle('show', !!on);
}
/* 계산한 두 숫자가 아래 결과 자리로 날아가 합쳐짐 */
function fly(ids){
  const t = sum.getBoundingClientRect();
  for (const id of ids){
    const a = cardEl(id);
    if (!a) continue;
    const r = a.getBoundingClientRect(), g = a.cloneNode(true);
    g.className = 'card ghost' + (a.parentNode === sum ? ' insum' : ''); delete g.dataset.op;
    g.style.cssText = `left:${r.left}px;top:${r.top}px;width:${a.offsetWidth}px;height:${a.offsetHeight}px`;
    document.body.append(g);
    setTimeout(() => g.remove(), 180);
    g.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${t.left + t.width / 2 - r.left - r.width / 2}px,${t.top + t.height / 2 - r.top - r.height / 2}px) scale(.7)`, opacity: .2 }], { duration: 170, easing: 'ease-in', fill: 'forwards' });
  }
}
const find = id => cards.find(c => c.id === id);

/* ---------- 고르기와 계산 ----------
   방법 1: 숫자 톡 → 기호 톡 → 숫자 톡 (바로 계산됨, 결과는 자동으로 골라져서 이어서 계산)
   방법 2: 숫자를 누른 채 기호를 지나 다른 숫자까지 한 번에 긋기
   방법 3: 숫자를 다른 숫자 위로 끌기 → 기호 톡 */
const bigFirst = (moved, target) => less(find(moved).q, find(target).q) ? { a: target, b: moved, at: target } : { a: moved, b: target, at: target };
function clearPick(){ pair = null; sel = null; op = null; }
let mergedAt = 0;
/* 흐려진 숫자를 누르면 그 숫자가 들어간 계산을 취소함. 상관없는 다른 결과는 그대로 둠 */
const leaves = c => c.from ? c.from.flatMap(leaves) : [c];
const uses = (c, slot) => c.made && leaves(c).some(l => !l.made && l.slot === slot);
function takeBack(slot){
  if (busy || Date.now() - mergedAt < 260) return render();
  const top = cards.find(c => uses(c, slot));
  if (top){
    const open = c => c.from.flatMap(k => uses(k, slot) ? open(k) : [{ ...k, fresh: true }]);
    cards = cards.flatMap(c => c === top ? open(c) : [c]);
    rebuild();
  } else if (history.length) cards = history.pop();      // 예전 버전에서 하던 판: 한 단계만 되돌림
  clearPick(); mergedAt = Date.now(); hintText = ''; play('back'); render();
}
/* 남은 결과에 맞게 계산 순서를 다시 만듦 (18이 안 됐을 때 한 단계 되돌리는 데 씀) */
function rebuild(){
  const nodes = [], walk = c => { if (c.from){ c.from.forEach(walk); nodes.push(c); } };
  cards.forEach(walk); nodes.sort((x, y) => x.id - y.id);
  let now = cards.flatMap(leaves).sort((x, y) => x.slot - y.slot);
  history = nodes.map(n => { const was = now; now = now.flatMap(c => c === n.from[1] ? [n] : c === n.from[0] ? [] : [c]); return was; });
}
/* 번호판에서 (x, y)에 있는 흐려진 숫자의 자리. 없으면 -1 */
function usedAt(x, y){
  const p = $('plate').getBoundingClientRect(), z = box.getBoundingClientRect(), i = Math.floor((x - z.left) / z.width * 4);
  if (y <= p.top - 16 || y >= p.bottom + 7 || i < 0 || i > 3) return -1;
  return box.children[i].className === 'used' ? i : -1;
}
function tapCard(id){
  if (Date.now() - mergedAt < 260) return render();   // 합쳐진 바로 뒤의 겹친 손짓은 무시
  if (!(sel && op && sel !== id)) play('tap');
  if (pair){ pair = null; sel = id; }
  else if (sel && op && sel !== id) return compute(sel, op, id, id);
  else if (sel === id && op) op = null;                // 고른 숫자를 다시 누르면 기호부터 다시, 한 번 더 누르면 취소
  else sel = sel === id ? null : id;
  render();
}
function tapOp(o){
  if (busy || !(pair || sel) || Date.now() - mergedAt < 260) return;
  if (pair) return compute(pair.a, o, pair.b, pair.at);
  op = o; play('sign'); render();
}
function dropOn(moved, target){
  if (op) return compute(moved, op, target, target);   // 그은 차례대로
  pair = bigFirst(moved, target); render();
}
function compute(ida, o, idb, at){
  if (busy) return;
  const a = find(ida), b = find(idb), q = calc(a.q, o, b.q);
  hintText = '';
  if (!q){ play('wrong'); pair = null; sel = ida; op = null; render(); shake(true); setTimeout(() => shake(false), 420); return; }
  fly([ida, idb]);
  history.push(cards.map(c => ({ ...c })));
  const made = { id: nextId++, q, slot: find(at).slot, made: true, from: [a, b], fresh: true };
  cards = cards.filter(c => c.id === at || (c.id !== ida && c.id !== idb)).map(c => c.id === at ? made : c);
  clearPick(); mergedAt = Date.now();
  if (cards.length > 1) sel = made.id; else busy = true;
  render();
  if (cards.length > 1) return play('merge');
  if (demoing) return play('win', car[0]);
  if (isTarget(q)) return won('SOLVED');
  // 마지막 숫자가 18이 아님: 흔들고 한 단계 되돌림
  shake(true); brake(true); play('wrong');
  setTimeout(() => { shake(false); brake(false); cards = history.pop(); clearPick(); busy = false; render(); }, 1000);
}
$('ops').addEventListener('click', e => { const b = e.target.closest('[data-op]'); if (b) tapOp(b.dataset.op); });
$('no').addEventListener('click', () => {
  if (busy) return;
  clearPick(); hintText = '';
  if (!answer){ return won('CORRECT'); }
  busy = true; save.streak = 0; save.cur = null; store(); hud();
  render(`<span class="ans">${answer.text} = ${TARGET}</span>`);
  pop('IT WAS POSSIBLE');
  brake(true); play('wrong');
  setTimeout(() => carAway(false), 2600);
});

/* ---------- 힌트: 지금 숫자들로 18이 되는 가장 쉬운 다음 계산 하나를 알려 줌. 대신 이 차는 연속 횟수에 안 들어감 ---------- */
let hinted = false, hintText = '';
const STEP = { '+': 1, '-': 1.6, '*': 2, '/': 2.8 };
function bestStep(l){
  let best = null;
  for (const a of l) for (const b of l) if (a !== b) for (const o of '+-*/'){
    if (l.indexOf(a) > l.indexOf(b) && (o === '+' || o === '*')) continue;
    const q = calc(a.q, o, b.q); if (!q) continue;
    const rest = [...l.filter(c => c !== a && c !== b), { q }], next = rest.length > 1 ? bestStep(rest) : isTarget(q) ? { cost: 0 } : null;
    if (!next) continue;
    const cost = STEP[o] + next.cost + (q.d > 1 ? 5 : 0) + (q.n < 0 ? 3 : 0);
    if (!best || cost < best.cost) best = { a, o, b, cost };
  }
  return best;
}
$('hint').addEventListener('click', () => {
  if (busy || demoing) return;
  const s = bestStep(cards); hinted = true; play('sign'); clearPick();
  hintText = s ? `<span class="tip">${flat(s.a.q)} ${SIGN[s.o]} ${flat(s.b.q)}</span>` : answer ? 'No way from here.<br>Tap a gray number to take it back' : `This plate can't make ${TARGET}`;
  render();
});

/* ---------- 손가락으로 끌기 (카드가 손가락보다 위로 떠서 숫자가 안 가려짐) ---------- */
const LIFT = 46;
let drag = null, back = null;
/* (x, y)에서 가장 가까운 숫자. 번호판 숫자는 칸이 좁으므로 위아래로 넉넉하게, 옆으로는 제일 가까운 것 */
function cardAt(x, y, not){
  const p = $('plate').getBoundingClientRect(), z = box.getBoundingClientRect(), pitch = z.width / 4;
  if (y > p.top - 16 && y < p.bottom + 7 && x > z.left - pitch * .7 && x < z.right + pitch * .8){
    let best = null, gap = pitch * .95;
    for (const el of box.querySelectorAll('.card')){
      if (el === not) continue;
      const r = el.getBoundingClientRect(), d = Math.abs(x - r.left - r.width / 2);
      if (d < gap){ gap = d; best = el; }
    }
    return best;
  }
  return [...sum.querySelectorAll('.card')].find(el => {
    const r = el.getBoundingClientRect();
    return el !== not && x > r.left - 10 && x < r.right + 10 && y > r.top - 6 && y < r.bottom + 6;
  });
}
/* 누른 숫자를 번호판 위에 크게 보여 줌 (손가락에 가려도 보이게) */
function loupe(el){
  const l = $('loupe');
  if (!el || el.parentNode !== box) return l.classList.remove('show');
  const s = $('scene').getBoundingClientRect(), r = el.getBoundingClientRect(), p = $('plate').getBoundingClientRect();
  l.textContent = el.dataset.v; l.style.left = r.left + r.width / 2 - s.left + 'px'; l.style.top = p.top - s.top - 10 + 'px';
  l.classList.add('show');
}
const signAt = (x, y) => $('ops').classList.contains('show') && [...$('ops').children].find(b => {
  const r = b.getBoundingClientRect();
  return x > r.left && x < r.right && y > r.top && y < r.bottom;
}) || null;
$('scene').addEventListener('pointerdown', e => {
  if (busy || drag || !playing || garageOpen || e.target.closest('button')) return;
  const used = usedAt(e.clientX, e.clientY);
  if (used >= 0){ back = { slot: used, pid: e.pointerId }; return; }
  const el = cardAt(e.clientX, e.clientY, null);
  if (!el) return;
  const id = +el.dataset.id, second = sel && op && sel !== id;
  drag = { el, id, pid: e.pointerId, x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, rect: el.getBoundingClientRect(), lift: e.pointerType === 'mouse' ? 0 : LIFT, moved: false, over: null, sign: null, down: !el.closest('#sum'), far: null };   // down: 번호판에서 아래로 내려오는 중
  drag.second = second; loupe(el);
  try { $('scene').setPointerCapture(e.pointerId); } catch (err) {}
  if (!second && !(sel === id && op)) showOps(true);     // 누르자마자 기호가 뜸
});
/* 기호 위를 지나면 그 기호가 골라짐. 한가운데를 지났거나 되돌아 나가기 시작하면 고정 (옆 기호를 스쳐도 안 바뀜) */
function trackSign(x, y){
  const sign = signAt(x, y);
  if (!sign){ drag.far = null; return null; }
  const r = sign.getBoundingClientRect(), go = drag.down ? y - r.top : r.bottom - y;   // 창 안으로 들어온 깊이
  drag.far = drag.far === null ? go : Math.max(drag.far, go);
  const free = go >= drag.far - 3 && go <= r.height / 2 + 11, edge = op ? r.width * .15 : 0;
  if (sign.dataset.op !== op && (!op || free) && x > r.left + edge && x < r.right - edge){
    op = sign.dataset.op; play('sign');
    for (const b of $('ops').children) b.classList.toggle('on', b === sign);
  }
  return sign;
}
addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.pid) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (drag.second){                                    // 두 번째 숫자: 누른 채 옆으로 옮기면 다시 고를 수 있음 (자판처럼)
    const near = cardAt(e.clientX, e.clientY, cardEl(sel)) || null;
    if (near !== drag.over){ if (drag.over) drag.over.classList.remove('over'); if (near) near.classList.add('over'); drag.over = near; loupe(near); }
    drag.moved = true; return;
  }
  if (!drag.moved){
    if (Math.hypot(dx, dy) < 11) return;
    drag.moved = true;
    clearPick();
    for (const c of allCards()){ c.classList.remove('pick', 'new'); delete c.dataset.op; }
    showOps(true);
    drag.el.classList.add('drag'); loupe(null); play('tap');
  }
  // 아주 빠르게 그으면 중간이 비므로 5px 간격으로 채워서 확인
  const n = Math.max(1, Math.ceil(Math.hypot(e.clientX - drag.lx, e.clientY - drag.ly) / 5));
  let sign = null;
  for (let k = 1; k <= n; k++) sign = trackSign(drag.lx + (e.clientX - drag.lx) * k / n, drag.ly + (e.clientY - drag.ly) * k / n);
  drag.lx = e.clientX; drag.ly = e.clientY;
  drag.sign = sign;
  drag.el.style.transform = `translate(${dx}px,${dy - drag.lift}px) scale(.8)`;
  const r = drag.rect, over = sign ? null : cardAt(e.clientX, e.clientY, drag.el)
    || (op ? null : cardAt(r.left + r.width / 2 + dx, r.top + r.height / 2 + dy - drag.lift, drag.el)) || null;
  if (over !== drag.over){
    if (drag.over) drag.over.classList.remove('over');
    if (over) over.classList.add('over');
    drag.over = over; loupe(over);
  }
});
function drop(e){
  if (back && e.pointerId === back.pid){                // 흐려진 숫자에서 누르고 뗌
    const { slot } = back; back = null;
    if (e.type !== 'pointercancel' && usedAt(e.clientX, e.clientY) === slot) takeBack(slot);
    return;
  }
  if (!drag || e.pointerId !== drag.pid) return;
  const { el, id, over, moved, sign, second } = drag; drag = null; loupe(null);
  if (second && e.type !== 'pointercancel'){
    if (over) over.classList.remove('over');
    if (moved && !over) return render();
    return tapCard(moved ? +over.dataset.id : id);
  }
  if (e.type !== 'pointercancel'){
    if (!moved) return tapCard(id);
    if (over) return dropOn(id, +over.dataset.id);
    if (sign){ sel = id; return render(); }            // 기호에서 손을 떼면 그 기호로 정해짐
  }
  // 빈 곳에 놓음: 제자리로
  clearPick(); showOps(false);
  if (over) over.classList.remove('over');
  el.classList.add('back'); el.style.transform = '';
  setTimeout(() => { if (!drag && !busy) render(); }, 200);
}
addEventListener('pointerup', drop);
addEventListener('pointercancel', drop);

/* ---------- 시범: 게임이 스스로 5 + 5 + 4 + 4 = 18을 만들어 보임 (기록에는 안 들어감) ---------- */
let demoing = false;
async function demo(){
  let stop = false, wake = null;
  const wait = ms => stop ? Promise.resolve() : new Promise(r => { const t = setTimeout(r, ms); wake = () => { clearTimeout(t); r(); }; });
  const hand = $('hand'), say = (big, small = '') => { $('cap').innerHTML = big + (small ? `<small>${small}</small>` : ''); };
  const tap = async (el, act, text) => {                 // 손가락이 가서 누름
    if (stop) return;
    const s = $('scene').getBoundingClientRect(), r = el().getBoundingClientRect();
    hand.style.transform = `translate(${r.left + r.width / 2 - s.left}px,${r.top + r.height * (r.height > 60 || el().className.includes('card') ? .98 : .7) - s.top}px)`; hand.classList.add('on');
    await wait(620); if (stop) return;
    hand.classList.remove('tap'); void hand.offsetWidth; hand.classList.add('tap');
    act(); if (text) say(text);
    await wait(text ? 900 : 480);
  };
  const num = i => [() => box.children[i], () => tapCard(+box.children[i].dataset.id)], plus = [() => $('ops').querySelector('[data-op="+"]'), () => tapOp('+')];
  demoing = busy = true; $('scene').classList.add('demo'); say(''); hand.className = '';
  $('skip').onclick = () => { stop = true; if (wake) wake(); };
  digits = [5, 5, 4, 4]; car = ['sedan', 6]; tag = { st: STATES[0], letters: 'BKR', mon: 0, yr: 27 }; answer = solve(digits); history = [];
  cards = digits.map((d, slot) => ({ id: nextId++, q: Q(d), slot, fresh: true })); clearPick(); $('num').textContent = '';
  $('car').className = 'wait'; await drawCar();
  $('demo').classList.remove('hidden'); render(); $('car').className = 'come';
  await wait(1000); $('car').className = ''; busy = false; render();
  say('Use all 4 numbers', `to make ${TARGET}`);
  for (let i = 0; i < 4 && !stop; i++){ box.children[i].classList.add('glow'); await wait(330); }
  await wait(900); for (const c of box.children) c.classList.remove('glow');
  await tap(...num(0)); await tap(...plus); await tap(...num(1), '5 + 5 = 10');
  await tap(...plus); await tap(...num(2), '10 + 4 = 14');
  await tap(...plus); await tap(...num(3), `14 + 4 = ${TARGET}`);
  hand.classList.remove('on');
  if (!stop){
    $('sign').classList.remove('hit'); void $('sign').offsetWidth; $('sign').classList.add('hit');
    say(`${TARGET}!`, 'You collect the car'); await wait(1300); say('');
    $('car').className = 'leave'; await wait(960);
  }
  hand.className = ''; $('demo').classList.add('hidden'); clearPick(); demoing = false; busy = true; $('scene').classList.remove('demo');
  if (save.lesson === 0) save.lesson = 1;
  store();
}
/* 배우는 동안 잠깐 멈춰 있으면 다음에 누를 곳이 은은하게 빛남 */
let nudgeTimer = 0;
function nudge(){
  clearTimeout(nudgeTimer); $('no').classList.remove('glow');
  for (const b of $('ops').children) b.classList.remove('glow');
  if (save.lesson !== 1 && save.lesson !== 2 || demoing) return;
  nudgeTimer = setTimeout(() => {
    if (busy || !playing || drag) return;
    const el = save.lesson === 2 ? $('no') : nextTap(); if (el) el.classList.add('glow');
  }, save.lesson === 2 ? 1400 : 2600);
}
function nextTap(){
  const plan = (l, first) => {                           // 18이 되는 첫 계산 하나
    for (const a of l) if (!first || a.id === first) for (const b of l) if (a !== b) for (const o of '+-*/'){
      const q = calc(a.q, o, b.q); if (!q) continue;
      const rest = [...l.filter(c => c !== a && c !== b), { id: 0, q }];
      if (rest.length === 1 ? isTarget(q) : plan(rest)) return { a: a.id, o, b: b.id };
    }
    return null;
  };
  const sign = o => $('ops').querySelector(`[data-op="${o}"]`), p = plan(cards, sel || (pair && pair.a)) || plan(cards);
  if (!p) return null;
  if (pair || (sel && p.a === sel && !op)) return sign(p.o);
  return cardEl(sel === p.a ? p.b : p.a);
}

/* 화면이 바뀐 바로 뒤(0.35초)의 겹친 누르기는 무시: 뒤에 있는 버튼까지 눌리지 않게 */
let calmUntil = 0;
const calm = () => { calmUntil = performance.now() + 350; };
addEventListener('click', e => { if (performance.now() < calmUntil){ e.stopPropagation(); e.preventDefault(); } }, true);

/* ---------- 차고 ---------- */
/* 차고 칸에 사진 넣기: 이름표가 붙은 자리(data-pic)를 찾아 채움 */
async function fillPics(root, width){
  for (const el of root.querySelectorAll('[data-pic]')){       // 한 장 그리고 한 번 쉼 (한꺼번에 그리면 화면이 굳음)
    if (!el.isConnected) return;
    const [type, paint] = el.dataset.pic.split(':');
    await photo(type, +paint, width).then(c => {
      const m = META[type], n = CARS.findIndex(k => k.id === type), d = document.createElement('div'), p = document.createElement('div'), [x, y, w, h] = m.plate;
      d.style.cssText = `aspect-ratio:${m.w}/${m.h};${m.h / m.w > .943 ? 'height' : 'width'}:100%`; d.className = 'shot'; p.className = 'mini';
      p.style.cssText = `left:${x * 100}%;top:${y * 100}%;width:${w * 100}%;height:${h * 100}%`; p.innerHTML = plateSvg(STATES[n % STATES.length], '', n % 12, 27, 'PL8 18');
      d.append(c, p); el.replaceChildren(d);
    }).catch(() => {});
    await new Promise(r => setTimeout(r));
  }
}
let garageOpen = false;
function openGarage(){
  if (garageOpen || drag) return;
  garageOpen = true; calm();
  $('garage').classList.remove('hidden'); rest(); showTab('cars');
}
let tab = 'cars';
function showTab(t){
  tab = t; const own = save.garage, cars = t === 'cars';
  for (const b of $('tabs').children) b.classList.toggle('on', b.dataset.tab === t);
  $('gsum').textContent = cars ? `${Object.keys(own).length} of ${CARS.length} cars · ${save.solved} solved` : `${Object.keys(save.plates).length} of ${STATES.length} states`;
  $('grid').className = cars ? '' : 'plates';
  $('grid').innerHTML = cars ? CARS.map(c => {
    const g = own[c.id], paint = g ? Math.max(0, [...Array(PAINTS).keys()].find(i => g.c >> i & 1) || 0) : 0;
    return `<button class="cell r${c.rare}${g ? '' : ' none'}" data-car="${c.id}"><i class="pic" data-pic="${c.id}:${paint}"></i><b>${c.name}</b><span>${g ? '×' + g.n : RARE[c.rare]}</span>${g && g.fresh ? '<em>NEW</em>' : ''}</button>`;
  }).join('') : STATES.map((st, i) => { const n = save.plates[st.id]; return `<div class="st${n ? '' : ' none'}">${plateSvg(st, '', i % 12, 27, 'PL8 18')}<b>${st.name}</b><span>${n ? '×' + n : 'Not found yet'}</span></div>`; }).join('');
  $('grid').scrollTop = 0; if (cars) fillPics($('grid'), 300);
}
$('tabs').addEventListener('click', e => { const b = e.target.closest('[data-tab]'); if (b && b.dataset.tab !== tab) showTab(b.dataset.tab); });

/* ---------- 백업: 기록을 파일 하나로 저장하고, 그 파일을 골라 되돌림 ---------- */
const sizeOf = s => `${Object.keys(s.garage).length} cars · ${Object.keys(s.plates).length} plates · ${s.solved} solved`;
function ask(title, text, yes, no, go){
  $('dbox').className = 'none'; $('dbox').dataset.car = '';
  $('dbox').innerHTML = `<h2>${title}</h2><p>${text}</p>` + (yes ? `<div class="two"><button id="dclose">${no}</button><button class="go" id="dgo">${yes}</button></div>` : '<button id="dclose">OK</button>');
  if (yes) $('dgo').onclick = go;
  calm(); $('detail').classList.remove('hidden');
}
async function backUp(){
  const day = new Date(), d = [day.getFullYear(), day.getMonth() + 1, day.getDate()].map(n => String(n).padStart(2, '0')).join('-');
  const f = new File([JSON.stringify({ app: 'plate18', made: d, save })], `plate18-garage-${d}.txt`, { type: 'text/plain' });
  if (matchMedia('(pointer:coarse)').matches && navigator.canShare && navigator.canShare({ files: [f] })){       // 아이폰: 공유 창에서 '파일에 저장'
    try { await navigator.share({ files: [f] }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 60000);
}
async function readBackup(f){
  let next = null;
  try { const o = f.size < 200000 && JSON.parse(await f.text()); if (o && o.app === 'plate18' && o.save && typeof o.save === 'object') next = migrate(o.save); } catch (e) {}
  if (!next) return ask('NOT A BACKUP', 'This file is not a Plate 18 backup. Nothing was changed.');
  ask('RESTORE?', `Now: ${sizeOf(save)}<br>Backup: ${sizeOf(next)}<br><br>The backup replaces what you have now.`, 'RESTORE', 'CANCEL', () => { save = next; store(); location.reload(); });
}
$('bsave').addEventListener('click', backUp);
$('bload').addEventListener('click', () => $('bfile').click());
$('bfile').addEventListener('change', e => { const f = e.target.files[0]; e.target.value = ''; if (f) readBackup(f); });

function closeGarage(){
  if (!garageOpen) return;
  garageOpen = false; calm();
  for (const g of Object.values(save.garage)) delete g.fresh;
  store(); hud(); closeDetail();
  $('garage').classList.add('hidden'); $('grid').innerHTML = ''; awake();
}
function openDetail(id, paint){
  const c = kind(id), g = save.garage[id];
  const how = ['', 'Reach LEVEL 2 to meet this one.', 'Get a STREAK of 3 or more to meet this one.', 'LEVEL 4 and a STREAK of 5 or more to meet this one.'][c.rare];
  if (paint === undefined) paint = g ? Math.max(0, [...Array(PAINTS).keys()].find(i => g.c >> i & 1) || 0) : 0;
  const found = g && c.paint ? COLORS.filter((_, i) => g.c >> i & 1).length : 0;
  $('dbox').className = g ? '' : 'none';
  $('dbox').innerHTML = `<i>${RARE[c.rare]}</i><i class="pic" data-pic="${id}:${paint}"></i><h2>${c.name}</h2>`
    + (g ? `<p>Solved ${g.n} ${g.n === 1 ? 'time' : 'times'}${c.paint ? ` · ${found} of ${PAINTS} colors` : ''}</p>` : `<p>${how || 'Keep driving. You will meet it soon.'}</p>`)
    + (g && c.paint ? `<div class="dots">${COLORS.map((k, i) => g.c >> i & 1 ? `<button data-paint="${i}" aria-label="color ${i + 1}" class="${i === paint ? 'on' : ''}"><s style="background:${k}"></s></button>` : '<button disabled aria-label="not found"><s>?</s></button>').join('')}</div>` : '')
    + '<button id="dclose">OK</button>';
  $('dbox').dataset.car = id; fillPics($('dbox'), 720);
  if ($('detail').classList.contains('hidden')) calm();
  $('detail').classList.remove('hidden');
}
function closeDetail(){ if (!$('detail').classList.contains('hidden')) calm(); $('detail').classList.add('hidden'); $('dbox').innerHTML = ''; }
$('garage2').addEventListener('click', openGarage);
$('city').addEventListener('click', () => { save.city = (save.city + 1) % (CITIES.length + 1); store(); setCity(); });
$('gback').addEventListener('click', closeGarage);
$('grid').addEventListener('click', e => { const b = e.target.closest('[data-car]'); if (b) openDetail(b.dataset.car); });
$('detail').addEventListener('click', e => {
  const p = e.target.closest('[data-paint]');
  if (p) return openDetail($('dbox').dataset.car, +p.dataset.paint);
  if (e.target.id === 'detail' || e.target.id === 'dclose') closeDetail();
});

/* ---------- 시작 ---------- */
/* 안 보일 때·첫 화면·30초 동안 손 안 댈 때는 움직임을 멈춤 (발열·배터리) */
let idle = false, idleTimer = 0;
const rest = () => SOUND.rest($('scene').classList.toggle('stop', document.hidden || !playing || idle || garageOpen));
function awake(){ clearTimeout(idleTimer); idle = false; rest(); if (playing && !document.hidden) idleTimer = setTimeout(() => { idle = true; rest(); }, 30000); }
document.addEventListener('visibilitychange', awake);
addEventListener('pointerdown', awake);

$('sign').innerHTML = '<small>MAKE</small>' + TARGET;
$('ver').textContent = VERSION;
const showSound = now => { SOUND.set(!save.mute, now); $('snd').textContent = 'SOUND ' + (save.mute ? 'OFF' : 'ON'); };
showSound(); $('snd').addEventListener('click', () => { save.mute = save.mute ? 0 : 1; store(); showSound(true); });
addEventListener('click', e => { if (e.target.closest('#start button,#garage button,#menu')) play('tap'); });
$('log').textContent = self.APP_LOG.map(l => l[0] + '  v' + l[1] + '\n' + l[2]).join('\n\n');
$('ver').addEventListener('click', () => $('log').classList.toggle('hidden'));
const resumed = !!save.cur;
let started = false;
hud(); setCity(); newPlate(); drawCar().then(preload); render(); rest();
if (resumed) $('play').textContent = 'KEEP DRIVING';
$('play').addEventListener('click', () => {
  if (playing) return;
  playing = true; calm(); $('start').classList.add('hidden'); awake();
  if (started) return render();
  started = true;
  if (save.lesson === 0) demo().then(nextCar); else nextCar();
});
$('how').addEventListener('click', () => {
  if (playing) return;
  playing = started = true; calm(); $('start').classList.add('hidden'); awake();
  demo().then(nextCar);
});
$('menu').addEventListener('click', () => {
  if (!playing || busy || drag) return;
  clearPick(); render();
  playing = false; calm(); hud(); rest();
  $('play').textContent = 'KEEP DRIVING';
  $('start').classList.remove('hidden');
});

/* 화면 여백 확인용: 주소 끝에 ?diag=1 */
if (/[?&]diag=1/.test(location.search)) setTimeout(() => {
  const p = document.createElement('div');
  p.style.cssText = 'position:fixed;visibility:hidden;padding-top:env(safe-area-inset-top);padding-bottom:env(safe-area-inset-bottom)';
  document.body.appendChild(p);
  const c = getComputedStyle(p), b = document.createElement('pre');
  b.textContent = `screen ${screen.height}  inner ${innerHeight}\nenvTop ${c.paddingTop}  envBot ${c.paddingBottom}\nstandalone ${!!navigator.standalone}`;
  b.style.cssText = 'position:fixed;top:120px;left:16px;right:16px;z-index:999;background:#ffe14d;color:#000;font:13px monospace;padding:10px';
  b.onclick = () => b.remove(); p.remove(); document.body.appendChild(b);
}, 600);

if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) window.__p18 = { set(d, type, paint = 0){ digits = d; if (type) car = [type, paint]; answer = solve(d); cards = d.map((x, slot) => ({ id: nextId++, q: Q(x), slot })); history = []; clearPick(); if (type) drawCar(); render(); }, photo, get state(){ return { seed, city: CITIES[cityNow][0], tag: tag.st.id + ' ' + tag.letters, level, car, digits, answer: answer && answer.text, busy, streak: save.streak, solved: save.solved, garage: save.garage, cards: cards.map(c => flat(c.q)), steps: history.length }; } };
})();
