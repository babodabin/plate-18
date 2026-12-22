/* Plate 18 — make the target number from a car plate's four digits. */
(function(){
'use strict';
const VERSION = 'v' + self.APP_VERSION;
const { TARGET, SIGN, rng, Q, calc, isTarget, solve, LEVELS, levelOf, rawDigits, makePlate, CARS, RARE, PAINTS, pickCar } = self.P18;
const { COLORS, carSvg } = self.P18ART;
const SAVE = 'p18-save';
const $ = id => document.getElementById(id);
const less = (a, b) => a.n * b.d < b.n * a.d;
const kind = id => CARS.find(c => c.id === id);

function drawCar(){
  $('car').innerHTML = `<div class="bob"><svg viewBox="0 0 220 176">${carSvg(car[0], car[1], digits.join(''))}</svg></div>`;
}

/* ---------- 게임 상태 ---------- */
const SAVE_VERSION = 2;            // 2: 차고(garage)와 레벨이 생김
let save = load();
let seed = 1, level = 1, car = ['sedan', 0], shownLevel = 0, digits, answer, cards, history, pair, sel = null, op = null, busy = true, playing = false, nextId = 1;

/* 저장: 깨졌으면 바로 전 저장본으로. 모양이 바뀌면 migrate()에서 옮김 */
function migrate(o){
  if (!o || typeof o !== 'object') return null;
  const num = v => Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
  return { v: SAVE_VERSION, solved: num(o.solved), best: num(o.best), streak: num(o.streak), cur: goodCar(o.cur) ? o.cur : null, garage: goodGarage(o.garage) };
}
function goodGarage(g){
  const out = {};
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
const pack = l => l.map(c => [c.q.n, c.q.d]);
const unpack = l => l.map(([n, d]) => ({ id: nextId++, q: Q(n, d), fresh: true }));
function keepCar(){ save.cur = { seed, level, car, digits, cards: pack(cards), history: history.map(pack) }; store(); }

function newPlate(){
  const c = save.cur;
  seed = c ? c.seed : (Date.now() + nextId * 7919) % 1e9;
  level = levelOf(save.solved);
  // 풀던 차가 있으면 그대로 (v0.1에서 저장한 차는 번호만 있어서 그때 방식으로 만듦)
  digits = !c ? makePlate(seed, level) : Array.isArray(c.digits) && c.digits.length === 4 && c.digits.every(d => Number.isInteger(d) && d >= 0 && d <= 9) ? c.digits : rawDigits(rng(seed));
  car = c && Array.isArray(c.car) && kind(c.car[0]) && COLORS[c.car[1]] ? c.car : pickCar(seed, level, save.streak);
  answer = solve(digits);
  history = c ? c.history.map(unpack) : [];
  cards = c ? unpack(c.cards) : digits.map(d => ({ id: nextId++, q: Q(d), fresh: true }));
  if (cards.length === 1 && history.length) cards = history.pop();
  clearPick();
  $('num').textContent = VERSION + ' · #' + seed;
}
function nextCar(){
  newPlate();
  drawCar();
  const el = $('car');
  el.className = 'come';
  $('scene').classList.remove('fast');
  hud(); render();
  if (shownLevel && level > shownLevel){
    pop('LEVEL ' + level);
    if (level === 2) $('line').innerHTML = `<span class="hint">Some plates can't make ${TARGET}. Then press IMPOSSIBLE!</span>`;
  } else if (kind(car[0]).rare > 1) pop(kind(car[0]).name + '!', RARE[kind(car[0]).rare]);
  shownLevel = level;
  setTimeout(() => { el.className = ''; busy = false; keepCar(); }, 760);
}
function carAway(){
  busy = true; save.cur = null; store();
  $('scene').classList.add('fast');
  $('car').className = 'pass';
  setTimeout(nextCar, 720);
}
function pop(text, small){
  const p = $('pop'); p.textContent = text;
  if (small){ const i = document.createElement('small'); i.textContent = small; p.append(i); } p.classList.remove('show'); void p.offsetWidth; p.classList.add('show');
}
function won(text){
  busy = true;
  const isNew = !save.garage[car[0]], g = save.garage[car[0]] || (save.garage[car[0]] = { n: 0, c: 0, fresh: 1 });
  g.n++; g.c |= 1 << car[1];
  save.solved++; save.streak++; save.best = Math.max(save.best, save.streak); save.cur = null; store();
  $('sign').classList.remove('hit'); void $('sign').offsetWidth; $('sign').classList.add('hit');
  if (isNew) pop('NEW CAR!', kind(car[0]).name); else pop(text);
  hud();
  setTimeout(carAway, isNew ? 1000 : 650);
}

/* ---------- 화면 그리기 ---------- */
const face = q => q.d === 1 ? String(q.n).replace('-', '−') : `<span class="frac"><i>${String(q.n).replace('-', '−')}</i><i>${q.d}</i></span>`;
const flat = q => (q.d === 1 ? String(q.n) : q.n + '/' + q.d).replace('-', '−');
function hud(){
  $('owned').textContent = Object.keys(save.garage).length + '/' + CARS.length;
  $('garageBtn').classList.toggle('fresh', Object.values(save.garage).some(g => g.fresh));
  $('streak').textContent = save.streak;
  const lv = levelOf(save.solved), from = LEVELS[lv - 1].from, to = LEVELS[lv] ? LEVELS[lv].from : 0;
  $('lv').textContent = 'LEVEL ' + lv;
  $('lvbar').style.width = (to ? (save.solved - from) / (to - from) * 100 : 100) + '%';
}
function render(message){
  const box = $('cards');
  const was = {}; for (const el of box.children) was[el.dataset.id] = el.getBoundingClientRect().left;
  box.innerHTML = '';
  for (const c of cards){
    const el = document.createElement('div');
    const len = flat(c.q).length;
    el.className = 'card' + (c.q.d === 1 && len > 4 ? ' xlong' : c.q.d === 1 && len > 2 ? ' long' : '') + (c.fresh ? ' new' : '')
      + (sel === c.id || (pair && (pair.a === c.id || pair.b === c.id)) ? ' pick' : '');
    el.dataset.id = c.id; el.innerHTML = face(c.q);
    c.fresh = false;
    box.append(el);
  }
  slide(box, was);
  const box2 = '<span class="slot"></span>', a = pair ? find(pair.a) : sel ? find(sel) : null;
  $('line').innerHTML = message ? message
    : pair ? `<span>${flat(a.q)}</span>${box2}<span>${flat(find(pair.b).q)}</span><button id="swap" aria-label="swap">⇄</button>`
    : a || op ? `${a ? `<span>${flat(a.q)}</span>` : box2}${op ? `<span>${SIGN[op]}</span>` : box2}${op ? box2 : ''}`
    : history.length || save.solved > 3 ? '' : '<span class="hint">Tap a number, a sign,<br>then another number</span>';
  for (const b of $('ops').children) b.classList.toggle('on', b.dataset.op === op);
  $('ops').classList.toggle('call', !!pair);
  $('undo').disabled = !history.length && !pair && !op && !sel;
  if (playing && !busy) keepCar();
}
/* 카드 자리가 바뀌면 미끄러지듯 옮겨 감 */
function slide(box, was){
  for (const el of box.children){
    const x = was[el.dataset.id];
    if (x === undefined) continue;
    const dx = x - el.getBoundingClientRect().left;
    if (Math.abs(dx) > 1) el.animate([{ transform: `translateX(${dx}px)` }, { transform: 'none' }], { duration: 170, easing: 'ease-out' });
  }
}
/* 먼저 고른 카드가 두 번째 카드로 날아가 합쳐짐 */
function fly(from, to){
  const a = $('cards').querySelector(`[data-id="${from}"]`), b = $('cards').querySelector(`[data-id="${to}"]`);
  if (!a || !b) return;
  const r = a.getBoundingClientRect(), t = b.getBoundingClientRect(), g = a.cloneNode(true);
  g.className = a.className.replace(/ (drag|new|wait)/g, '') + ' ghost';
  g.style.cssText = `left:${r.left}px;top:${r.top}px;width:${a.offsetWidth}px;height:${a.offsetHeight}px`;
  document.body.append(g);
  setTimeout(() => g.remove(), 170);
  g.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${t.left - r.left}px,${t.top - r.top}px) scale(.7)`, opacity: .2 }], { duration: 160, easing: 'ease-in', fill: 'forwards' });
}
const find = id => cards.find(c => c.id === id);

/* ---------- 고르기와 계산 ----------
   방법 1: 숫자 톡 → 기호 톡 → 숫자 톡 (바로 계산됨, 결과는 자동으로 골라져서 이어서 계산)
   방법 2: 숫자를 다른 숫자 위로 끌기 → 기호 톡 (기호를 먼저 눌러 두면 놓자마자 계산) */
const bigFirst = (moved, target) => less(find(moved).q, find(target).q) ? { a: target, b: moved, at: target } : { a: moved, b: target, at: target };
function clearPick(){ pair = null; sel = null; op = null; }
function tapCard(id){
  if (pair){ pair = null; sel = id; }
  else if (sel && op){ if (sel !== id) return compute(sel, op, id, id); }
  else sel = id;
  render();
}
function tapOp(o){
  if (busy) return;
  if (pair) return compute(pair.a, o, pair.b, pair.at);
  op = o; render();
}
function dropOn(moved, target){
  const p = bigFirst(moved, target), o = op;
  sel = null;
  if (o) return compute(p.a, o, p.b, p.at);
  pair = p; render();
}
function compute(ida, o, idb, at){
  if (busy) return;
  const a = find(ida), b = find(idb), q = calc(a.q, o, b.q);
  if (!q){ pair = null; sel = ida; op = null; return render('<span class="bad tight">Can\'t divide by 0</span>'); }
  fly(at === ida ? idb : ida, at);
  history.push(cards.map(c => ({ ...c })));
  const made = { id: nextId++, q, fresh: true };
  cards = cards.filter(c => c.id === at || (c.id !== ida && c.id !== idb)).map(c => c.id === at ? made : c);
  const text = `${flat(a.q)} ${SIGN[o]} ${flat(b.q)} = ${flat(q)}`;
  clearPick();
  if (cards.length > 1) sel = made.id;
  render(`<span class="${text.length > 12 ? 'tight' : ''}">${text}</span>`);
  if (cards.length > 1) return;
  if (isTarget(q)) return won(['NICE!', 'GREAT!', 'SMOOTH!', 'VROOM!'][save.solved % 4]);
  // 마지막 숫자가 18이 아님: 흔들고 한 단계 되돌림
  busy = true;
  $('line').innerHTML = `<span class="bad tight">${flat(q)} is not ${TARGET}</span>`;
  $('cards').classList.add('shake');
  setTimeout(() => { $('cards').classList.remove('shake'); cards = history.pop(); clearPick(); busy = false; render(); }, 1000);
}
$('ops').addEventListener('click', e => { const b = e.target.closest('[data-op]'); if (b) tapOp(b.dataset.op); });
$('line').addEventListener('click', e => {
  if (busy || !pair || !e.target.closest('#swap')) return;
  pair = { a: pair.b, b: pair.a, at: pair.at }; render();
});
$('undo').addEventListener('click', () => {
  if (busy) return;
  if (pair || op){ pair = op = null; return render(); }
  if (history.length) cards = history.pop();
  sel = null; render();
});
$('no').addEventListener('click', () => {
  if (busy) return;
  clearPick();
  if (!answer){ render(`<span class="tight">${digits.join(' ')} can't make ${TARGET}</span>`); return won('RIGHT!'); }
  busy = true; save.streak = 0; save.cur = null; store(); hud();
  render(`<span class="tight">${answer.text} = ${TARGET}</span>`);
  pop('IT WORKS!');
  setTimeout(carAway, 2600);
});

/* ---------- 손가락으로 끌기 (카드가 손가락보다 위로 떠서 숫자가 안 가려짐) ---------- */
const LIFT = 46;
let drag = null;
const cardAt = (x, y, not) => [...$('cards').children].find(el => {
  if (el === not) return false;
  const r = el.getBoundingClientRect();
  return x > r.left - 6 && x < r.right + 6 && y > r.top - 34 && y < r.bottom + 20;
});
$('cards').addEventListener('pointerdown', e => {
  const el = e.target.closest('.card');
  if (busy || drag || !el) return;
  const r = el.getBoundingClientRect();
  drag = { el, pid: e.pointerId, x: e.clientX, y: e.clientY, cx: r.left + r.width / 2, cy: r.top + r.height / 2, lift: e.pointerType === 'mouse' ? 0 : LIFT, moved: false, over: null };
  try { el.setPointerCapture(e.pointerId); } catch (err) {}
});
addEventListener('pointermove', e => {
  if (!drag || e.pointerId !== drag.pid) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!drag.moved){
    if (Math.hypot(dx, dy) < 7) return;
    drag.moved = true;
    if (pair || sel){
      pair = sel = null;
      $('cards').querySelectorAll('.pick').forEach(c => c.classList.remove('pick'));
      $('ops').classList.remove('call'); $('line').innerHTML = op ? `<span>${SIGN[op]}</span>` : '';
    }
    drag.el.classList.remove('new'); drag.el.classList.add('drag');
  }
  drag.el.style.transform = `translate(${dx}px,${dy - drag.lift}px) scale(1.06)`;
  // 손가락 자리와 카드 가운데, 둘 중 하나라도 다른 카드에 닿으면 됨
  const over = cardAt(e.clientX, e.clientY, drag.el) || cardAt(drag.cx + dx, drag.cy + dy - drag.lift, drag.el) || null;
  if (over !== drag.over){
    if (drag.over) drag.over.classList.remove('over');
    if (over) over.classList.add('over');
    drag.over = over;
  }
});
function drop(e){
  if (!drag || e.pointerId !== drag.pid) return;
  const { el, over, moved } = drag; drag = null;
  const id = +el.dataset.id;
  if (e.type === 'pointercancel' || (moved && !over)){
    if (over) over.classList.remove('over');
    el.classList.add('back'); el.style.transform = '';
    setTimeout(() => { el.classList.remove('back', 'drag'); }, 200);
    return;
  }
  if (moved) return dropOn(id, +over.dataset.id);
  tapCard(id);
}
addEventListener('pointerup', drop);
addEventListener('pointercancel', drop);

/* ---------- 차고 ---------- */
const view = 'viewBox="-4 -83 228 257"';
let garageOpen = false;
function openGarage(){
  if (garageOpen || drag) return;
  garageOpen = true;
  const own = save.garage;
  $('gsum').textContent = `${Object.keys(own).length} of ${CARS.length} cars · ${save.solved} passed`;
  $('grid').innerHTML = CARS.map(c => {
    const g = own[c.id], paint = g ? Math.max(0, [...Array(PAINTS).keys()].find(i => g.c >> i & 1) || 0) : 0;
    return `<button class="cell r${c.rare}${g ? '' : ' none'}" data-car="${c.id}"><svg ${view}>${carSvg(c.id, paint, g ? '18' : '')}</svg><b>${c.name}</b><span>${g ? '×' + g.n : RARE[c.rare]}</span>${g && g.fresh ? '<em>NEW</em>' : ''}</button>`;
  }).join('');
  $('garage').classList.remove('hidden'); $('grid').scrollTop = 0; rest();
}
function closeGarage(){
  if (!garageOpen) return;
  garageOpen = false;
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
  $('dbox').innerHTML = `<i>${RARE[c.rare]}</i><svg ${view}>${carSvg(id, paint, g ? '18' : '')}</svg><h2>${c.name}</h2>`
    + (g ? `<p>Passed ${g.n} ${g.n === 1 ? 'time' : 'times'}${c.paint ? ` · ${found} of ${PAINTS} colors` : ''}</p>` : `<p>${how || 'Keep driving. You will meet it soon.'}</p>`)
    + (g && c.paint ? `<div class="dots">${COLORS.map((k, i) => g.c >> i & 1 ? `<button data-paint="${i}" aria-label="color ${i + 1}" class="${i === paint ? 'on' : ''}"><s style="background:${k}"></s></button>` : '<button disabled aria-label="not found"><s>?</s></button>').join('')}</div>` : '')
    + '<button id="dclose">OK</button>';
  $('dbox').dataset.car = id;
  $('detail').classList.remove('hidden');
}
function closeDetail(){ $('detail').classList.add('hidden'); $('dbox').innerHTML = ''; }
$('garageBtn').addEventListener('click', openGarage);
$('garage2').addEventListener('click', openGarage);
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
const rest = () => $('scene').classList.toggle('stop', document.hidden || !playing || idle || garageOpen);
function awake(){ clearTimeout(idleTimer); idle = false; rest(); if (playing && !document.hidden) idleTimer = setTimeout(() => { idle = true; rest(); }, 30000); }
document.addEventListener('visibilitychange', awake);
addEventListener('pointerdown', awake);

$('sign').textContent = TARGET;
$('ver').textContent = VERSION + (save.best ? ' · best streak ' + save.best : '');
$('log').textContent = self.APP_LOG.map(l => l[0] + '  v' + l[1] + '\n' + l[2]).join('\n\n');
$('ver').addEventListener('click', () => $('log').classList.toggle('hidden'));
const resumed = !!save.cur;
hud(); newPlate(); drawCar(); render(); rest();
if (resumed) $('play').textContent = 'KEEP DRIVING';
$('play').addEventListener('click', () => {
  if (playing) return;
  playing = true; $('start').classList.add('hidden'); awake(); nextCar();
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

if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => {});
if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) window.__p18 = { set(d, type, paint = 0){ digits = d; if (type) car = [type, paint]; answer = solve(d); cards = d.map(x => ({ id: nextId++, q: Q(x) })); history = []; clearPick(); drawCar(); render(); }, get state(){ return { seed, level, car, digits, answer: answer && answer.text, busy, streak: save.streak, solved: save.solved, garage: save.garage, cards: cards.map(c => flat(c.q)), steps: history.length }; } };
})();
