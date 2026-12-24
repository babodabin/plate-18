/* 게임 규칙만 모은 파일 (화면 없음) — 컴퓨터로 수천 판 시험할 수 있게 따로 둠 */
(function(root){
'use strict';
const TARGET = 18;                 // 목표 숫자 (나중에 10·20도 고를 수 있게 할 수 있음)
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

/* 풀이 찾기: 가장 쉬운 식과 어려운 정도. 안 되면 null
   어려운 정도 = 더하기 < 빼기 < 곱하기 < 나누기, 분수나 음수를 거치면 많이 어려움, 푸는 길이 많으면 쉬움 */
const COST = { '+': 1, '-': 1.6, '*': 2, '/': 2.8 };
function solve(digits){
  let best = null, ways = 0;
  const wrap = (x, op, right) => {
    const low = x.op === '+' || x.op === '-';
    return x.op && ((op === '*' || op === '/') && low || right && (op === '-' && low || op === '/')) ? '(' + x.s + ')' : x.s;
  };
  (function rec(list, cost){
    if (list.length === 1){
      if (!isTarget(list[0].q)) return;
      ways++;
      if (!best || cost < best.cost) best = { cost, s: list[0].s };
      return;
    }
    for (let i = 0; i < list.length; i++) for (let j = 0; j < list.length; j++){
      if (i === j) continue;
      const a = list[i], b = list[j], rest = list.filter((_, k) => k !== i && k !== j);
      for (const op of ['+', '-', '*', '/']){
        if (i > j && (op === '+' || op === '*')) continue;
        const q = calc(a.q, op, b.q);
        if (!q) continue;
        rec([...rest, { q, op, s: wrap(a, op) + ' ' + SIGN[op] + ' ' + wrap(b, op, true) }],
          cost + COST[op] + (q.d > 1 ? 5 : 0) + (q.n < 0 ? 3 : 0) + (rest.length && Math.abs(q.n) > 30 ? 1.5 : 0));
      }
    }
  })(digits.map(d => ({ q: Q(d), s: String(d), op: '' })), 0);
  return best && { text: best.s, ways, hard: best.cost - Math.log2(ways) * .5 };
}

/* ---------- 레벨: 쉬운 번호부터 시작해서 한 대 풀 때마다 조금씩 어려워짐 ----------
   from=필요한 차 수, lo~hi=그때의 어려운 정도(solve의 hard), no=18이 안 되는 번호의 비율 (늘 30% 이하 → 70% 이상은 풀림)
   레벨 사이에서는 다음 레벨 값으로 천천히 옮겨 감 */
const LEVELS = [
  { from: 0,   lo: -1,  hi: .8,  no: .10 },
  { from: 3,   lo: -1,  hi: 1.2, no: .16 },
  { from: 8,   lo: -1,  hi: 1.8, no: .20 },
  { from: 16,  lo: .5,  hi: 2.4, no: .24 },
  { from: 28,  lo: 1.4, hi: 2.9, no: .26 },
  { from: 45,  lo: 2.0, hi: 3.5, no: .28 },
  { from: 70,  lo: 2.5, hi: 4.4, no: .29 },
  { from: 100, lo: 3.0, hi: 6.0, no: .29 },
];
const LAST = 130;                  // 분수를 거쳐야 하는 아주 어려운 번호(3377, 4466 등)는 여기서부터만
function band(solved){
  const i = levelOf(solved) - 1, a = LEVELS[i], b = LEVELS[i + 1] || { from: LAST, lo: 3.4, hi: 7.9, no: .29 };
  const t = Math.min(1, (solved - a.from) / (b.from - a.from)), mix = k => a[k] + (b[k] - a[k]) * t;
  return { lo: mix('lo'), hi: solved >= LAST ? 99 : mix('hi'), no: mix('no') };
}
const levelOf = solved => { let n = 1; LEVELS.forEach((l, i) => { if (solved >= l.from) n = i + 1; }); return n; };
const rawDigits = r => Array.from({ length: 4 }, () => Math.floor(r() * 10));
/* 1000~9999에서 아무 번호나 뽑되, 지금까지 푼 차 수(solved)에 맞는 번호가 나올 때까지 다시 뽑음 */
function makePlate(seed, solved = 0){
  const r = rng(seed), L = band(solved), no = r() < L.no;
  let d;
  for (let i = 0; i < 300; i++){
    d = String(1000 + Math.floor(r() * 9000)).split('').map(Number);
    const a = solve(d);
    if (no ? !a : a && a.hard >= L.lo && a.hard < L.hi) break;
  }
  return d;
}

/* ---------- 차 종류 (전부 가상 자동차) ---------- */
const CARS = [
  { id: 'compact',   name: 'COMPACT',       rare: 0, paint: 1 },
  { id: 'sedan',     name: 'SEDAN',         rare: 0, paint: 1 },
  { id: 'suv',       name: 'SUV',           rare: 0, paint: 1 },
  { id: 'van',       name: 'VAN',           rare: 0, paint: 1 },
  { id: 'minivan',   name: 'MINIVAN',       rare: 0, paint: 1 },
  { id: 'taxi',      name: 'TAXI',          rare: 0 },
  { id: 'pickup',    name: 'PICKUP',        rare: 1, paint: 1 },
  { id: 'offroad',   name: 'OFF-ROADER',    rare: 1, paint: 1 },
  { id: 'truck',     name: 'TRUCK',         rare: 1, paint: 1 },
  { id: 'bus',       name: 'BUS',           rare: 1, paint: 1 },
  { id: 'schoolbus', name: 'SCHOOL BUS',    rare: 1 },
  { id: 'camper',    name: 'CAMPER',        rare: 1 },
  { id: 'semi',      name: 'BIG RIG',       rare: 1 },
  { id: 'mail',      name: 'MAIL TRUCK',    rare: 1 },
  { id: 'garbage',   name: 'GARBAGE TRUCK', rare: 1 },
  { id: 'tow',       name: 'TOW TRUCK',     rare: 1 },
  { id: 'police',    name: 'POLICE CAR',    rare: 2 },
  { id: 'ambulance', name: 'AMBULANCE',     rare: 2 },
  { id: 'fire',      name: 'FIRE ENGINE',   rare: 2 },
  { id: 'classic',   name: 'CLASSIC',       rare: 2 },
  { id: 'muscle',    name: 'MUSCLE CAR',    rare: 2, paint: 1 },
  { id: 'convertible', name: 'CONVERTIBLE', rare: 2, paint: 1 },
  { id: 'food',      name: 'TACO TRUCK',    rare: 2 },
  { id: 'limo',      name: 'LIMOUSINE',     rare: 2 },
  { id: 'sports',    name: 'COUPE GT',      rare: 3, paint: 1 },
  { id: 'gold',      name: 'BLACK GOLD',    rare: 3 },
  { id: 'monster',   name: 'MONSTER TRUCK', rare: 3, paint: 1 },
];
const RARE = ['COMMON', 'SPECIAL', 'RARE', 'LEGEND'];
const PAINTS = 8, PAINT_RATE = [6, 9, 30, 21, 4, 4, 15, 11];   // 빨강 남색 흰색 검정 초록 구리 은색 회색
/* 귀한 차는 연속으로 맞혀야 나옴 (IMPOSSIBLE만 마구 눌러서는 거의 못 만남) */
function pickCar(seed, level, streak){
  const r = rng(seed ^ 0x51ed27), x = r();
  const legend = level >= 4 && streak >= 5 ? Math.min(.02 + .005 * (streak - 5), .06) : 0;
  const rare = level >= 2 && streak >= 3 ? Math.min(.10 + .015 * (streak - 3), .22) : 0;
  const big = level >= 2 ? .28 : 0;
  const k = x < legend ? 3 : x < legend + rare ? 2 : x < legend + rare + big ? 1 : 0;
  const list = CARS.filter(c => c.rare === k), car = list[Math.floor(r() * list.length)];
  let p = r() * 100, i = 0;                              // 도로에 많은 색이 자주: 흰·검·은·회색
  if (car.paint) while (i < PAINTS - 1 && (p -= PAINT_RATE[i]) >= 0) i++;
  return [car.id, i];
}
Object.assign(root, { P18: { TARGET, SIGN, rng, Q, calc, isTarget, solve, LEVELS, LAST, band, levelOf, rawDigits, makePlate, CARS, RARE, PAINTS, pickCar } });
})(typeof self !== 'undefined' ? self : globalThis);
