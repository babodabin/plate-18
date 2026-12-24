/* 자동차 사진 (직접 만든 입체 모형을 빛 계산으로 찍은 것. 가상 자동차, 회사 이름·로고 없음)
   색이 여러 가지인 차는 사진 두 장(a: 유리·램프·비친 빛, b: 칠한 부분)을 받아 여기서 색을 입힘 */
(function(){
'use strict';
const META = self.P18META;
const COLORS = ['#8c1219','#1c3158','#eceff2','#15171b','#1d4a38','#8a4a22','#9aa1a9','#4a5058'];
const EXP = 1.25, SCALE = 8, V = self.APP_VERSION;
const DEC = Float32Array.from({ length: 256 }, (_, i) => SCALE * EXP * Math.pow(i / 255, 2.2));
const OUT = Uint8ClampedArray.from({ length: 4097 }, (_, i) => {           // 밝기 → 사진 색
  const x = i / 4096 * 12, y = Math.min(1, x * (2.51 * x + .03) / (x * (2.43 * x + .59) + .14));
  return Math.round(255 * (y <= .0031308 ? y * 12.92 : 1.055 * Math.pow(y, 1 / 2.4) - .055));
});
const lin = h => [1, 3, 5].map(i => { const c = parseInt(h.slice(i, i + 2), 16) / 255; return c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4); });
const files = {};
const get = name => files[name] || (files[name] = new Promise((ok, no) => {
  const i = new Image(); i.onload = () => i.decode().then(() => ok(i), () => ok(i)); i.onerror = () => { delete files[name]; no(new Error(name)); }; i.src = `img/${name}.webp?v=${V}`;
}));
/* 원하는 폭(px)으로 차 사진 한 장을 만들어 줌 */
async function photo(type, paint, width){
  const m = META[type], w = Math.min(width || m.w, m.w), h = Math.round(w * m.h / m.w), c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: !m.fixed });
  if (m.fixed){ g.drawImage(await get(type), 0, 0, w, h); return c; }
  const [ia, ib] = await Promise.all([get(type + '_a'), get(type + '_b')]);
  g.drawImage(ib, 0, 0, w, h); const b = g.getImageData(0, 0, w, h).data;
  g.clearRect(0, 0, w, h); g.drawImage(ia, 0, 0, w, h);
  const A = g.getImageData(0, 0, w, h), a = A.data, col = lin(COLORS[paint] || COLORS[2]), k = 4096 / 12;
  for (let i = 0; i < a.length; i += 4) if (a[i + 3])
    for (let j = 0; j < 3; j++) a[i + j] = OUT[Math.min(4096, (DEC[a[i + j]] + DEC[b[i + j]] * col[j]) * k) | 0];
  g.putImageData(A, 0, 0);
  return c;
}
const names = Object.keys(META).flatMap(t => META[t].fixed ? [t] : [t + '_a', t + '_b']);
const preload = async () => { for (const n of names) try { await get(n); } catch (e) {} };
self.P18ART = { COLORS, META, photo, preload };
})();
