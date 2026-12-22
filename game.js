/* Plate 18 — make the target number from a car plate's four digits. */
(function(){
'use strict';
const VERSION = 'v' + self.APP_VERSION;
const TARGET = 18;                 // 목표 숫자 (나중에 10·20도 고를 수 있게 할 수 있음)
const SAVE = 'p18-save';
const $ = id => document.getElementById(id);
const SIGN = { '+':'+', '-':'−', '*':'×', '/':'÷' };

/* 차 번호(판 번호)로 정해지는 난수: 같은 번호면 같은 번호판·같은 차 */
function rng(seed){ return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0;
  let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
  return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ---------- 분수까지 정확한 계산 ---------- */
const gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a || 1; };
const Q = (n, d = 1) => { const g = gcd(n, d) * (d < 0 ? -1 : 1); return { n: n / g, d: d / g }; };
function calc(a, op, b){
  if (op === '+') return Q(a.n * b.d + b.n * a.d, a.d * b.d);
  if (op === '-') return Q(a.n * b.d - b.n * a.d, a.d * b.d);
  if (op === '*') return Q(a.n * b.n, a.d * b.d);
  return b.n === 0 ? null : Q(a.n * b.d, a.d * b.n);
}
const isTarget = q => q.d === 1 && q.n === TARGET;
const less = (a, b) => a.n * b.d < b.n * a.d;

/* 풀이 찾기: 되면 식(문자), 안 되면 null */
function solve(digits){
  const seen = new Set();
  function rec(list){
    if (list.length === 1) return isTarget(list[0].q) ? list[0].s : null;
    const key = list.map(x => x.q.n + '/' + x.q.d).sort().join(',');
    if (seen.has(key)) return null;
    seen.add(key);
    for (let i = 0; i < list.length; i++) for (let j = 0; j < list.length; j++){
      if (i === j) continue;
      const rest = list.filter((_, k) => k !== i && k !== j);
      for (const op of ['+', '*', '-', '/']){
        if (i > j && (op === '+' || op === '*')) continue;
        const a = list[i], b = list[j], q = calc(a.q, op, b.q);
        if (!q) continue;
        const wrap = (x, right) => {
          if (!x.op) return x.s;
          const low = x.op === '+' || x.op === '-';
          if ((op === '*' || op === '/') && low) return '(' + x.s + ')';
          if (right && (op === '-' && low || op === '/')) return '(' + x.s + ')';
          return x.s;
        };
        const r = rec([...rest, { q, op, s: wrap(a) + ' ' + SIGN[op] + ' ' + wrap(b, true) }]);
        if (r) return r;
      }
    }
    return null;
  }
  return rec(digits.map(d => ({ q: Q(d), s: String(d), op: '' })));
}

/* ---------- 자동차 그림 (가상 자동차, 회사 이름·로고 없음) ---------- */
const COLORS = [['#e5484d','#b32d33'],['#3a7bea','#265bb5'],['#f3f5f8','#c5ccd6'],['#2b3442','#151b25'],['#2fa66a','#1f7c4d'],['#f08a2c','#c0661a'],['#8a63d2','#6645a8'],['#5cc3d6','#3a97a9']];
const wheels = (y = 146) => `<ellipse cx="110" cy="${y + 20}" rx="98" ry="8" fill="rgba(0,0,0,.28)"/><rect x="24" y="${y - 12}" width="28" height="32" rx="7" fill="#20252d"/><rect x="168" y="${y - 12}" width="28" height="32" rx="7" fill="#20252d"/>`;
const plate = (y = 112) => `<rect x="60" y="${y}" width="100" height="32" rx="5" fill="#fff" stroke="#1d2a3a" stroke-width="2.5"/><text class="plate" x="110" y="${y + 25}" text-anchor="middle" font-size="27" font-weight="800" letter-spacing="3" fill="#1d2a3a" font-family="-apple-system,system-ui,sans-serif"></text>`;
const lamp = (x, y, w = 26, h = 14) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="#ff4646" stroke="#a81f25" stroke-width="2"/>`;
const CARS = {
  sedan: (c, d) => `${wheels()}<path d="M56 62Q60 26 78 24H142Q160 26 164 62Z" fill="${d}"/><path d="M66 60Q69 34 82 32H138Q151 34 154 60Z" fill="#bfe3f5"/><path d="M20 78Q22 60 44 58H176Q198 60 200 78V138Q200 150 188 150H32Q20 150 20 138Z" fill="${c}"/><path d="M20 126H200V138Q200 150 188 150H32Q20 150 20 138Z" fill="${d}"/>${lamp(26, 82)}${lamp(168, 82)}${plate()}`,
  taxi: () => `<rect x="86" y="8" width="48" height="17" rx="5" fill="#fff" stroke="#1d2a3a" stroke-width="2"/><text x="110" y="21" text-anchor="middle" font-size="12" font-weight="800" fill="#1d2a3a" font-family="system-ui,sans-serif">TAXI</text>${CARS.sedan('#ffcf33', '#d8a400')}`,
  suv: (c, d) => `${wheels()}<path d="M36 14H184Q192 14 193 24L200 72V138Q200 150 188 150H32Q20 150 20 138V72L27 24Q28 14 36 14Z" fill="${c}"/><path d="M44 24H176L183 66H37Z" fill="#bfe3f5"/><rect x="48" y="6" width="8" height="10" fill="${d}"/><rect x="164" y="6" width="8" height="10" fill="${d}"/><rect x="40" y="4" width="140" height="5" rx="2" fill="${d}"/><path d="M20 128H200V138Q200 150 188 150H32Q20 150 20 138Z" fill="${d}"/>${lamp(24, 76, 16, 34)}${lamp(180, 76, 16, 34)}<rect x="88" y="94" width="44" height="6" rx="3" fill="${d}"/>${plate()}`,
  van: (c, d) => `${wheels()}<path d="M34 -14H186Q198 -14 198 0V138Q198 150 186 150H34Q22 150 22 138V0Q22 -14 34 -14Z" fill="${c}"/><path d="M36 0H105V56H36ZM115 0H184V56H115Z" fill="#bfe3f5"/><path d="M110 -12V150" stroke="${d}" stroke-width="3"/><path d="M22 128H198V138Q198 150 186 150H34Q22 150 22 138Z" fill="${d}"/>${lamp(26, 68, 14, 36)}${lamp(180, 68, 14, 36)}${plate()}`,
  bus: (c, d) => `${wheels()}<path d="M28 -44H192Q204 -44 204 -30V138Q204 150 192 150H28Q16 150 16 138V-30Q16 -44 28 -44Z" fill="${c}"/><rect x="30" y="-20" width="160" height="62" rx="8" fill="#bfe3f5"/><rect x="70" y="-38" width="80" height="13" rx="3" fill="#20252d"/><text x="110" y="-28" text-anchor="middle" font-size="10" font-weight="700" fill="#ffcf33" font-family="system-ui,sans-serif">EXPRESS</text><rect x="16" y="56" width="188" height="10" fill="${d}"/><path d="M16 128H204V138Q204 150 192 150H28Q16 150 16 138Z" fill="${d}"/>${lamp(24, 78, 18, 24)}${lamp(178, 78, 18, 24)}${plate()}`,
  truck: (c, d) => `${wheels()}<rect x="18" y="-40" width="184" height="150" rx="5" fill="#eef2f7" stroke="#b9c4d2" stroke-width="3"/><path d="M110 -38V108M30 -20V92M190 -20V92" stroke="#b9c4d2" stroke-width="3"/><rect x="18" y="104" width="184" height="46" rx="6" fill="${c}"/><rect x="18" y="136" width="184" height="14" rx="5" fill="${d}"/>${lamp(24, 114)}${lamp(170, 114)}${plate(108)}`,
};
// 흔한 차는 자주, 큰 차는 가끔
const BAG = ['sedan','sedan','sedan','suv','suv','suv','van','van','taxi','taxi','truck','bus'];

function drawCar(digits, want){
  const rand = rng(seed ^ 0x51ed27);
  const type = want || BAG[Math.floor(rand() * BAG.length)];
  const [c, d] = COLORS[Math.floor(rand() * COLORS.length)];
  $('car').innerHTML = `<div class="bob"><svg viewBox="0 0 220 176">${CARS[type](c, d)}</svg></div>`;
  $('car').querySelector('.plate').textContent = digits.join('');
}

/* ---------- 게임 상태 ---------- */
const SAVE_VERSION = 1;
let save = load();
let seed = 1, digits, answer, cards, history, pair, picked, busy = true, playing = false, nextId = 1;

/* 저장: 깨졌으면 바로 전 저장본으로. 모양이 바뀌면 migrate()에서 옮김 */
function migrate(o){
  if (!o || typeof o !== 'object') return null;
  const num = v => Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
  return { v: SAVE_VERSION, solved: num(o.solved), best: num(o.best), streak: num(o.streak), cur: goodCar(o.cur) ? o.cur : null };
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
function keepCar(){ save.cur = { seed, cards: pack(cards), history: history.map(pack) }; store(); }

const digitsOf = sd => { const r = rng(sd); return Array.from({ length: 4 }, () => Math.floor(r() * 10)); };
function newPlate(){
  const c = save.cur;
  seed = c ? c.seed : (Date.now() + nextId) % 1e9;
  digits = digitsOf(seed);
  answer = solve(digits);
  history = c ? c.history.map(unpack) : [];
  cards = c ? unpack(c.cards) : digits.map(d => ({ id: nextId++, q: Q(d), fresh: true }));
  if (cards.length === 1 && history.length) cards = history.pop();
  pair = null; picked = null;
  $('num').textContent = VERSION + ' · #' + seed;
}
function nextCar(){
  newPlate();
  drawCar(digits);
  const car = $('car');
  car.className = 'come';
  $('scene').classList.remove('fast');
  render();
  setTimeout(() => { car.className = ''; busy = false; keepCar(); }, 760);
}
function carAway(){
  busy = true; save.cur = null; store();
  $('scene').classList.add('fast');
  $('car').className = 'pass';
  setTimeout(nextCar, 720);
}
function pop(text){
  const p = $('pop'); p.textContent = text; p.classList.remove('show'); void p.offsetWidth; p.classList.add('show');
}
function won(text){
  busy = true;
  save.solved++; save.streak++; save.best = Math.max(save.best, save.streak); save.cur = null; store();
  $('sign').classList.remove('hit'); void $('sign').offsetWidth; $('sign').classList.add('hit');
  pop(text);
  hud();
  setTimeout(carAway, 650);
}

/* ---------- 화면 그리기 ---------- */
const face = q => q.d === 1 ? String(q.n).replace('-', '−') : `<span class="frac"><i>${String(q.n).replace('-', '−')}</i><i>${q.d}</i></span>`;
const flat = q => (q.d === 1 ? String(q.n) : q.n + '/' + q.d).replace('-', '−');
function hud(){ $('solved').textContent = save.solved; $('streak').textContent = save.streak; }
function render(message){
  const box = $('cards'); box.innerHTML = '';
  for (const c of cards){
    const el = document.createElement('div');
    const len = flat(c.q).length;
    el.className = 'card' + (c.q.d === 1 && len > 4 ? ' xlong' : c.q.d === 1 && len > 2 ? ' long' : '') + (c.fresh ? ' new' : '')
      + (picked === c.id || (pair && (pair.a === c.id || pair.b === c.id)) ? ' pick' : '');
    el.dataset.id = c.id; el.innerHTML = face(c.q);
    c.fresh = false;
    box.append(el);
  }
  const line = $('line'), ops = $('ops');
  if (pair){
    const a = find(pair.a), b = find(pair.b);
    line.innerHTML = `<span>${flat(a.q)}</span><span class="slot"></span><span>${flat(b.q)}</span><button id="swap" aria-label="swap">⇄</button>`;
    ops.classList.add('on');
    ops.querySelector('[data-op="/"]').disabled = b.q.n === 0;
  } else {
    ops.classList.remove('on');
    ops.querySelector('[data-op="/"]').disabled = false;
    line.innerHTML = message || (history.length || save.solved > 2 ? '' : '<span class="hint">Drag a number onto another number</span>');
  }
  $('undo').disabled = $('reset').disabled = !history.length && !pair && !picked;
  if (playing && !busy) keepCar();
}
const find = id => cards.find(c => c.id === id);

/* ---------- 고르기와 계산 ---------- */
function makePair(moved, target){
  // 큰 수가 앞에 오게 (빼기·나누기가 자연스럽게), ⇄ 로 바꿀 수 있음
  const m = find(moved), t = find(target);
  pair = less(m.q, t.q) ? { a: target, b: moved, at: target } : { a: moved, b: target, at: target };
  picked = null;
  render();
}
function apply(op){
  if (busy || !pair) return;
  const a = find(pair.a), b = find(pair.b), q = calc(a.q, op, b.q);
  if (!q) return;
  history.push(cards.map(c => ({ ...c })));
  const made = { id: nextId++, q, fresh: true };
  cards = cards.filter(c => c.id === pair.at || (c.id !== pair.a && c.id !== pair.b)).map(c => c.id === pair.at ? made : c);
  const text = `<span>${flat(a.q)} ${SIGN[op]} ${flat(b.q)} = ${flat(q)}</span>`;
  pair = null; picked = null;
  render(text);
  if (cards.length > 1) return;
  if (isTarget(q)) return won(['NICE!', 'GREAT!', 'SMOOTH!', 'VROOM!'][save.solved % 4]);
  // 마지막 숫자가 18이 아님: 흔들고 한 단계 되돌림
  busy = true;
  $('line').innerHTML = `<span class="bad">${flat(q)} is not ${TARGET}</span>`;
  $('cards').classList.add('shake');
  setTimeout(() => { $('cards').classList.remove('shake'); cards = history.pop(); busy = false; render(); }, 1000);
}
$('ops').addEventListener('click', e => { const b = e.target.closest('[data-op]'); if (b) apply(b.dataset.op); });
$('line').addEventListener('click', e => {
  if (busy || !pair || !e.target.closest('#swap')) return;
  pair = { a: pair.b, b: pair.a, at: pair.at }; render();
});
$('undo').addEventListener('click', () => {
  if (busy) return;
  if (pair || picked){ pair = picked = null; return render(); }
  if (history.length){ cards = history.pop(); render(); }
});
$('reset').addEventListener('click', () => {
  if (busy) return;
  if (history.length) cards = history[0];
  history = []; pair = picked = null; render();
});
$('no').addEventListener('click', () => {
  if (busy) return;
  pair = picked = null;
  if (!answer){ render(`<span>${digits.join(' ')} can't make ${TARGET}</span>`); return won('RIGHT!'); }
  busy = true; save.streak = 0; save.cur = null; store(); hud();
  render(`<span>${answer} = ${TARGET}</span>`);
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
    if (pair || picked){
      pair = picked = null;
      $('cards').querySelectorAll('.pick').forEach(c => c.classList.remove('pick'));
      $('ops').classList.remove('on'); $('line').innerHTML = '';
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
  if (moved) return makePair(id, +over.dataset.id);
  // 끌지 않고 톡톡 눌러도 됨
  if (pair){ pair = null; picked = id; }
  else if (picked === id) picked = null;
  else if (picked) return makePair(picked, id);
  else picked = id;
  render();
}
addEventListener('pointerup', drop);
addEventListener('pointercancel', drop);

/* ---------- 시작 ---------- */
/* 안 보일 때·첫 화면·30초 동안 손 안 댈 때는 움직임을 멈춤 (발열·배터리) */
let idle = false, idleTimer = 0;
const rest = () => $('scene').classList.toggle('stop', document.hidden || !playing || idle);
function awake(){ clearTimeout(idleTimer); idle = false; rest(); if (playing && !document.hidden) idleTimer = setTimeout(() => { idle = true; rest(); }, 30000); }
document.addEventListener('visibilitychange', awake);
addEventListener('pointerdown', awake);

$('sign').textContent = TARGET;
$('ver').textContent = VERSION + (save.best ? ' · best streak ' + save.best : '');
$('log').textContent = self.APP_LOG.map(l => l[0] + '  v' + l[1] + '\n' + l[2]).join('\n\n');
$('ver').addEventListener('click', () => $('log').classList.toggle('hidden'));
const resumed = !!save.cur;
hud(); newPlate(); drawCar(digits); render(); rest();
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
if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) window.__p18 = { solve, digitsOf, set(d, car){ digits = d; answer = solve(d); cards = d.map(x => ({ id: nextId++, q: Q(x) })); history = []; pair = picked = null; drawCar(d, car); render(); }, get state(){ return { seed, digits, answer, busy, streak: save.streak, solved: save.solved, cards: cards.map(c => flat(c.q)), steps: history.length }; } };
})();
