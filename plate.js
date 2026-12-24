/* 미국 번호판 그림. 크기 1200x600 (= 12 x 6 인치), 글자 높이 2.75인치, 위 구멍 간격 7인치.
   주 이름과 번호 형식(글자 3 + 숫자 4)만 실제를 따르고, 그림·색 배치·글자 모양은 직접 만든 것 (주 문장·슬로건은 안 씀) */
(function(root){
'use strict';
/* ---------- 눌러 찍은 글자: 가운데 선 (폭 1, 높이 2) ---------- */
const O = 'M0 .42A.42 .42 0 0 1 .42 0H.58A.42 .42 0 0 1 1 .42V1.58A.42 .42 0 0 1 .58 2H.42A.42 .42 0 0 1 0 1.58Z';
const GLYPH = {
  0: O,
  1: 'M.16 .42L.56 0V2',
  2: 'M0 .54V.42A.42 .42 0 0 1 .42 0H.58A.42 .42 0 0 1 1 .42V.60A.60 .60 0 0 1 .84 1.0L.02 2H1',
  3: 'M0 .48V.42A.42 .42 0 0 1 .42 0H.57A.42 .42 0 0 1 .99 .42V.54A.4 .4 0 0 1 .59 .94H.34M.59 .94A.41 .41 0 0 1 1 1.35V1.58A.42 .42 0 0 1 .58 2H.42A.42 .42 0 0 1 0 1.58V1.50',
  4: 'M.74 2V0L0 1.40H1.04',
  5: 'M.96 0H.10L.05 .95M.05 .95A.55 .40 0 0 1 .45 .77H.57A.43 .43 0 0 1 1 1.20V1.58A.42 .42 0 0 1 .58 2H.42A.42 .42 0 0 1 0 1.58V1.50',
  6: 'M1 .48V.42A.42 .42 0 0 0 .58 0H.42A.42 .42 0 0 0 0 .42V1.58A.42 .42 0 0 0 .42 2H.58A.42 .42 0 0 0 1 1.58V1.28A.42 .42 0 0 0 .58 .86H.42A.42 .42 0 0 0 0 1.28',
  7: 'M0 0H1L.36 2',
  8: 'M.42 .95A.38 .38 0 0 1 .04 .57V.38A.38 .38 0 0 1 .42 0H.58A.38 .38 0 0 1 .96 .38V.57A.38 .38 0 0 1 .58 .95H.42A.42 .42 0 0 0 0 1.37V1.58A.42 .42 0 0 0 .42 2H.58A.42 .42 0 0 0 1 1.58V1.37A.42 .42 0 0 0 .58 .95',
  9: 'M0 1.52V1.58A.42 .42 0 0 0 .42 2H.58A.42 .42 0 0 0 1 1.58V.42A.42 .42 0 0 0 .58 0H.42A.42 .42 0 0 0 0 .42V.72A.42 .42 0 0 0 .42 1.14H.58A.42 .42 0 0 0 1 .72',
  B: 'M0 0H.56A.42 .42 0 0 1 .98 .42V.54A.4 .4 0 0 1 .58 .94H0M.58 .94A.42 .42 0 0 1 1 1.36V1.58A.42 .42 0 0 1 .58 2H0V0',
  C: 'M1 .52V.42A.42 .42 0 0 0 .58 0H.42A.42 .42 0 0 0 0 .42V1.58A.42 .42 0 0 0 .42 2H.58A.42 .42 0 0 0 1 1.58V1.48',
  D: 'M0 0H.5A.5 .5 0 0 1 1 .5V1.5A.5 .5 0 0 1 .5 2H0V0',
  F: 'M1 0H0V2M0 .96H.84',
  G: 'M1 .50V.42A.42 .42 0 0 0 .58 0H.42A.42 .42 0 0 0 0 .42V1.58A.42 .42 0 0 0 .42 2H.58A.42 .42 0 0 0 1 1.58V1.08H.56',
  H: 'M0 0V2M1 0V2M0 .98H1',
  J: 'M1 0V1.58A.42 .42 0 0 1 .58 2H.42A.42 .42 0 0 1 0 1.58V1.40',
  K: 'M0 0V2M1 0L0 1.20M.34 .80L1 2',
  L: 'M0 0V2H1',
  M: 'M0 2V0L.5 1.0L1 0V2',
  N: 'M0 2V0L1 2V0',
  P: 'M0 2V0H.58A.42 .42 0 0 1 1 .42V.68A.42 .42 0 0 1 .58 1.10H0',
  R: 'M0 2V0H.58A.42 .42 0 0 1 1 .42V.66A.42 .42 0 0 1 .58 1.08H0M.52 1.08L1 2',
  S: 'M1 .48V.42A.42 .42 0 0 0 .58 0H.42A.42 .42 0 0 0 0 .42V.52A.42 .42 0 0 0 .25 .90L.75 1.10A.42 .42 0 0 1 1 1.48V1.58A.42 .42 0 0 1 .58 2H.42A.42 .42 0 0 1 0 1.58V1.52',
  T: 'M0 0H1M.5 0V2',
  V: 'M0 0L.5 2L1 0',
  W: 'M0 0L.22 2L.5 .75L.78 2L1 0',
  X: 'M0 0L1 2M1 0L0 2',
  Y: 'M0 0L.5 1.02L1 0M.5 1.02V2',
  Z: 'M0 0H1L0 2H1',
};
/* 가운데 선을 실제 폭·높이로 늘림 (선 굵기는 그대로) */
function place(d, x, y, w, h){
  const sx = w, sy = h / 2, r = v => Math.round(v * 10) / 10;
  return d.replace(/([MLHVAZ])([^MLHVAZ]*)/g, (_, c, a) => {
    const n = (a.match(/-?\d*\.?\d+/g) || []).map(Number);
    if (c === 'H') return 'H' + r(x + n[0] * sx);
    if (c === 'V') return 'V' + r(y + n[0] * sy);
    if (c === 'A') return `A${r(n[0] * sx)} ${r(n[1] * sy)} 0 ${n[3]} ${n[4]} ${r(x + n[5] * sx)} ${r(y + n[6] * sy)}`;
    if (c === 'Z') return 'Z';
    return c + r(x + n[0] * sx) + ' ' + r(y + n[1] * sy);
  });
}
const PITCH = 146, GW = 97, GH = 244, SW = 31, TOP = 196;      // 글자 한 칸, 글자 폭·높이, 선 굵기, 글자 위 끝
/* 튀어나온 글자: 왼쪽 위는 빛, 오른쪽 아래는 그늘 */
function emboss(d, ink, dark){
  const p = (c, w, x, y, o) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" transform="translate(${x} ${y})" opacity="${o}"/>`;
  return p('#fff', SW + 9, -3.5, -4, dark ? .22 : .9) + p('#000', SW + 9, 4, 5.5, dark ? .5 : .34) + p(ink, SW + 1, 0, 0, 1) + p('#fff', SW * .3, -SW * .2, -SW * .24, dark ? .2 : .10);
}
/* 버튼으로 쓰는 숫자 하나 */
const digitSvg = (n, ink, dark) => `<svg viewBox="0 0 ${PITCH} 318" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${emboss(place(GLYPH[n], (PITCH - GW) / 2, 36, GW, GH), ink, dark)}</svg>`;

/* ---------- 주 12곳 (모두 ABC-1234 형식) ---------- */
const hills = (c1, c2) => `<path d="M0 470Q170 392 350 448T720 430T1010 446T1200 408V600H0Z" fill="${c1}"/><path d="M0 520Q240 462 520 510T1200 482V600H0Z" fill="${c2}"/>`;
const STATES = [
  { id: 'TX', name: 'TEXAS', ink: '#17191d', head: '#17191d', bg: ['#fbfbf8', '#efefec'], sep: 1, font: 'serif', size: 118, art: '<path d="M600 0" /><path transform="translate(1062 92) scale(1.02)" d="M0 -46L11 -15H44L17 5L27 37L0 18L-27 37L-17 5L-44 -15H-11Z" fill="#17191d"/>' },
  { id: 'NY', name: 'NEW YORK', ink: '#14264f', head: '#14264f', bg: ['#f3b53a', '#eba426'], sep: 1, font: 'sans', size: 92 },
  { id: 'PA', name: 'PENNSYLVANIA', ink: '#1b2f5e', head: '#ffffff', bg: ['#fdfdfb', '#f5f4ee'], sep: 1, font: 'sans', size: 82, art: '<path d="M0 0H1200V128Q600 176 0 128Z" fill="#234a8c"/><path d="M0 600H1200V508Q600 470 0 508Z" fill="#efc22f"/>' },
  { id: 'OH', name: 'OHIO', ink: '#1a2440', head: '#a3202c', bg: ['#dcebf5', '#fdf3dd'], sep: 0, font: 'serif', size: 106, art: '<circle cx="600" cy="470" r="250" fill="#fbd98a" opacity=".55"/><circle cx="600" cy="470" r="150" fill="#fbcf6c" opacity=".55"/>' + hills('#a9c79a', '#86ad7c') },
  { id: 'GA', name: 'GEORGIA', ink: '#23262b', head: '#1f5b3a', bg: ['#fdf4e6', '#fbe4c4'], sep: 2, font: 'serif', size: 104, art: '<path d="M0 520Q300 440 640 500T1200 470V600H0Z" fill="#f2a765" opacity=".6"/><path d="M0 556Q360 500 760 548T1200 530V600H0Z" fill="#3f7d52" opacity=".75"/>' },
  { id: 'NC', name: 'NORTH CAROLINA', ink: '#1d3f94', head: '#b3232b', bg: ['#cfe3f4', '#fbfbf9'], sep: 1, font: 'sans', size: 76, art: '<path d="M0 540Q150 518 300 540T600 540T900 540T1200 540V600H0Z" fill="#7db0d6"/><path d="M0 566Q150 548 300 566T600 566T900 566T1200 566V600H0Z" fill="#e9d3a2"/>' },
  { id: 'VA', name: 'VIRGINIA', ink: '#1a2a5c', head: '#1a2a5c', bg: ['#fdfdfc', '#f1f2f4'], sep: 1, font: 'sans', size: 96 },
  { id: 'WA', name: 'WASHINGTON', ink: '#1c2b57', head: '#b02a30', bg: ['#f4f8fb', '#e3edf5'], sep: 2, font: 'sans', size: 86, art: '<path d="M80 560L420 262Q470 226 520 258L596 206Q628 188 664 214L780 300L1140 560Z" fill="#a9c6df" opacity=".75"/><path d="M420 262Q470 226 520 258L596 206Q628 188 664 214L780 300L716 296L668 344L612 290L556 350L500 300L452 330Z" fill="#fff" opacity=".9"/>' },
  { id: 'WI', name: 'WISCONSIN', ink: '#1b1d22', head: '#b0242b', bg: ['#eaf4f8', '#fbfaf3'], sep: 1, font: 'serif', size: 90, art: '<path d="M0 512Q320 470 640 506T1200 492V600H0Z" fill="#8fb977"/><path d="M930 500V452L966 424L1002 452V500Z" fill="#b4383a"/><path d="M1010 500V430Q1024 414 1038 430V500Z" fill="#cfd4d8"/>' },
  { id: 'TN', name: 'TENNESSEE', ink: '#f4f4ef', head: '#f4f4ef', bg: ['#1d3a6e', '#14294f'], sep: 0, font: 'serif', size: 92, dark: 1 },
  { id: 'MI', name: 'MICHIGAN', ink: '#1c3d7c', head: '#ffffff', bg: ['#fdfdfc', '#f3f5f7'], sep: 0, font: 'sans', size: 88, art: '<path d="M0 0H1200V112Q620 188 0 128Z" fill="#2a63a8"/>' },
  { id: 'MS', name: 'MISSISSIPPI', ink: '#22355f', head: '#22355f', bg: ['#f7efdc', '#eedfbd'], sep: 0, font: 'serif', size: 88, art: '<path d="M0 520C260 470 420 560 660 520S1000 480 1200 520V600H0Z" fill="#c9b27c" opacity=".55"/>' },
];
const FONTS = { sans: 'font-family="Arial Narrow,HelveticaNeue-CondensedBold,Helvetica Neue,Arial,sans-serif" font-weight="800"', serif: 'font-family="Rockwell,American Typewriter,Georgia,serif" font-weight="700"' };
const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];

const X0 = (1200 - PITCH * 7 - 62) / 2, DIGITS = { left: X0 + PITCH * 3 + 62, top: TOP - 36, w: PITCH * 4, h: 318 };
/* 번호판 바탕 + 앞 글자. 뒤 숫자 네 개는 버튼이라 따로 얹음 (text를 주면 전부 그림으로) */
function plateSvg(st, letters, mon, yr, text){
  const k = 'us' + st.id, ch = (c, x) => emboss(place(GLYPH[c], x + (PITCH - GW) / 2, TOP, GW, GH), st.ink, st.dark);
  const bolt = (x, y) => `<g transform="translate(${x} ${y})"><circle r="25" cx="2" cy="4" fill="#000" opacity=".35"/><circle r="22" fill="url(#${k}m)"/><circle r="22" fill="none" stroke="#3c4148" stroke-width="2"/><path d="M-13 -5L13 7M-13 7" stroke="#3a3f46" stroke-width="5" stroke-linecap="round"/></g>`;
  const slot = x => `<rect x="${x - 40}" y="552" width="80" height="20" rx="10" fill="#0c0d10" opacity=".75"/><rect x="${x - 40}" y="554" width="80" height="20" rx="10" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2"/>`;
  const tag = (x, t, c, f) => `<g transform="translate(${x} 38)"><rect x="2" y="3" width="118" height="78" rx="7" fill="#000" opacity=".22"/><rect width="118" height="78" rx="7" fill="${c}"/><text x="59" y="56" text-anchor="middle" font-size="${t.length > 2 ? 42 : 54}" ${FONTS.sans} fill="${f}">${t}</text></g>`;
  let body = '';
  if (text){ const w = [...text].reduce((a, c) => a + (c === ' ' ? 62 : PITCH), 0); let x = 600 - w / 2; for (const c of text){ if (c !== ' ') body += ch(c, x); x += c === ' ' ? 62 : PITCH; } }
  else {
    [...letters].forEach((c, i) => { body += ch(c, X0 + PITCH * i); });
    if (st.sep === 1) body += emboss(`M${X0 + PITCH * 3 + 14} ${TOP + GH / 2}h34`, st.ink, st.dark);
  }
  const nameW = Math.min(620, st.name.length * st.size * .74);
  return `<svg viewBox="0 0 1200 600" aria-hidden="true"><defs><linearGradient id="${k}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${st.bg[0]}"/><stop offset="1" stop-color="${st.bg[1]}"/></linearGradient>`
    + `<linearGradient id="${k}m" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eef0f2"/><stop offset=".5" stop-color="#9aa1a9"/><stop offset="1" stop-color="#5a6068"/></linearGradient>`
    + `<linearGradient id="${k}l" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#141828" stop-opacity=".30"/><stop offset=".35" stop-color="#141828" stop-opacity=".08"/><stop offset=".8" stop-color="#fff" stop-opacity=".05"/><stop offset="1" stop-color="#141828" stop-opacity=".16"/></linearGradient><clipPath id="${k}c"><rect width="1200" height="600" rx="42"/></clipPath></defs>`
    + `<g clip-path="url(#${k}c)"><rect width="1200" height="600" fill="url(#${k}b)"/>${st.art || ''}`
    + `<text x="600" y="${98 + (st.size - 88) * .28}" text-anchor="middle" font-size="${st.size}" textLength="${Math.round(nameW)}" lengthAdjust="spacingAndGlyphs" ${FONTS[st.font]} fill="${st.head}">${st.name}</text>`
    + tag(52, MONTHS[mon], '#f7f7f4', '#1b1d22') + (st.id === 'TX' ? '' : tag(1030, yr, ['#d5382f', '#2f7d4f', '#2c5fa8', '#e08a1e'][yr % 4], '#fff')) + body
    + `<rect x="13" y="13" width="1174" height="574" rx="32" fill="none" stroke="#000" stroke-opacity=".22" stroke-width="7"/><rect x="10" y="10" width="1174" height="574" rx="32" fill="none" stroke="#fff" stroke-opacity="${st.dark ? .25 : .75}" stroke-width="5"/>`
    + `<rect width="1200" height="600" fill="url(#${k}l)"/></g>${bolt(250, 62)}${bolt(950, 62)}${slot(250)}${slot(950)}</svg>`;
}
/* 앞 글자: 모음과 헷갈리는 글자를 빼서 이상한 낱말이 안 생기게 */
const LET = 'BCDFGHJKLMNPRSTVWXYZ', BAD = /^(.)\1\1$|FCK|FKN|FKR|KKK|SXX|XXX|PSS|WTF|LSD|KGB|NZS|NGR|NGG|DCK|CNT|SHT|BTC|TTS|PNS|VGN|STD|CCK|JZZ|DMN|SLT|WHR|PRN|KLL|RPD|DTH|THC|CLT|FGT|GTS/;
function plateOf(seed, rng){
  const r = rng(seed ^ 0x2f6e2b1), st = STATES[Math.floor(r() * STATES.length)];
  let l; do l = [0, 0, 0].map(() => LET[Math.floor(r() * LET.length)]).join(''); while (BAD.test(l));
  return { st, letters: l, mon: Math.floor(r() * 12), yr: 26 + Math.floor(r() * 2) };
}
const pct = (v, t) => +(v / t * 100).toFixed(2) + '%';
root.P18PLATE = { STATES, plateOf, plateSvg, digitSvg, zone: { left: pct(DIGITS.left, 1200), top: pct(DIGITS.top, 600), width: pct(DIGITS.w, 1200), height: pct(DIGITS.h, 600) } };
})(typeof self !== 'undefined' ? self : globalThis);
