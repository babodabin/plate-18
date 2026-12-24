/* 소리: 파일 없이 그때그때 만들어 냄 (용량 0, 인터넷 없이도 됨). 아이폰 무음 스위치를 켜면 안 들림 */
(function(){
'use strict';
let on = true, ctx = null, out = null, hush = null, resting = true;
/* 엔진 높낮이: 작은 차는 높게, 큰 차는 낮게 */
const ENGINE = { sports: 98, gold: 98, muscle: 62, classic: 66, convertible: 88, compact: 92, truck: 46, bus: 44, schoolbus: 44, semi: 38, fire: 42, camper: 52, monster: 36, offroad: 60, pickup: 60, garbage: 40, tow: 48, food: 52, mail: 70, limo: 74 };
function noise(c){                     // 쉬익 하는 소리의 재료 (1초)
  if (c.p18n) return c.p18n;
  const b = c.createBuffer(1, c.sampleRate, c.sampleRate), d = b.getChannelData(0); let s = 7;
  for (let i = 0; i < d.length; i++){ s = s * 16807 % 2147483647; d[i] = s / 1073741823.5 - 1; }
  return c.p18n = b;
}
/* 음 하나: 높이 f0→f1, 길이 len, 크기 v */
function tone(c, to, t, type, f0, f1, len, v, rise = .004){
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len);
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + rise); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  o.connect(g).connect(to); o.start(t); o.stop(t + len + .02);
}
function hiss(c, to, t, kind, f0, f1, q, len, v, rise = .003, hold = 0){
  const n = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
  n.buffer = noise(c); n.loop = true; f.type = kind; f.Q.value = q;
  f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + len);
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + rise); if (hold) g.gain.setValueAtTime(v, t + hold); g.gain.exponentialRampToValueAtTime(.0001, t + len);
  n.connect(f).connect(g).connect(to); n.start(t); n.stop(t + len + .02);
}
const MAKE = {
  tap(c, o, t){ hiss(c, o, t, 'bandpass', 2600, 1500, 1.2, .035, .30); tone(c, o, t, 'sine', 520, 300, .05, .16); },
  sign(c, o, t){ hiss(c, o, t, 'bandpass', 3400, 2200, 1.4, .03, .26); tone(c, o, t, 'sine', 780, 560, .05, .13); },
  merge(c, o, t){ tone(c, o, t, 'triangle', 262, 392, .13, .26); tone(c, o, t, 'sine', 131, 98, .12, .30); },
  back(c, o, t){ tone(c, o, t, 'triangle', 392, 262, .12, .18); },
  come(c, o, t){ hiss(c, o, t, 'lowpass', 260, 900, .6, .95, .34, .6); },
  /* 정답: 짧은 두 음 + 앞차가 엔진 소리를 내며 멀어짐 */
  win(c, o, t, type){
    tone(c, o, t, 'triangle', 659, 659, .30, .20); tone(c, o, t + .10, 'triangle', 988, 988, .55, .20);
    const f = ENGINE[type] || 80, a = t + .5, g = c.createGain(), l = c.createBiquadFilter();
    l.type = 'lowpass'; l.Q.value = 2; l.frequency.setValueAtTime(260, a); l.frequency.linearRampToValueAtTime(1100, a + .45); l.frequency.exponentialRampToValueAtTime(220, a + 1.35);
    g.gain.setValueAtTime(.0001, a); g.gain.linearRampToValueAtTime(.34, a + .12); g.gain.setValueAtTime(.34, a + .45); g.gain.exponentialRampToValueAtTime(.0001, a + 1.4);
    for (const [k, ty] of [[1, 'sawtooth'], [1.007, 'sawtooth'], [.5, 'square']]){
      const s = c.createOscillator(); s.type = ty; s.frequency.setValueAtTime(f * k, a); s.frequency.linearRampToValueAtTime(f * k * 2.1, a + .55); s.frequency.linearRampToValueAtTime(f * k * 1.7, a + 1.4);
      s.connect(l); s.start(a); s.stop(a + 1.45);
    }
    l.connect(g).connect(o); hiss(c, o, a, 'lowpass', 500, 1500, .5, 1.3, .12, .3);
  },
  /* 틀림: 짧은 브레이크 소리 + 낮은 쿵 */
  wrong(c, o, t){ hiss(c, o, t, 'bandpass', 2500, 1900, 14, .62, .95, .03, .34); tone(c, o, t, 'triangle', 1240, 1130, .55, .07, .04); tone(c, o, t, 'sine', 120, 58, .28, .42); },
  fresh(c, o, t){ [523, 659, 784, 1047].forEach((f, i) => tone(c, o, t + i * .085, 'triangle', f, f, .42, .17)); },
};
function ready(){                       // 소리 장치 준비 (꺼진 채로). 처음 누를 때 화면이 굳지 않게 미리 해 둠
  const A = self.AudioContext || self.webkitAudioContext; if (ctx || !on || !A) return;
  try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch (e) {}      // 듣던 음악을 끊지 않고, 무음 스위치를 따름
  ctx = new A(); const k = ctx.createDynamicsCompressor(); out = ctx.createGain(); out.gain.value = .7; out.connect(k).connect(ctx.destination); noise(ctx);
  if (ctx.state === 'running') ctx.suspend().catch(() => {});
}
setTimeout(ready, 900);
function wake(){                        // 손을 댔을 때만 켤 수 있음 (전화 온 뒤에도 여기서 다시 켜짐)
  if (!on) return;
  ready(); if (!ctx) return;
  clearTimeout(hush); if (ctx.state !== 'running') ctx.resume().catch(() => {});
  if (resting) sleep(1800);
}
const sleep = ms => { clearTimeout(hush); hush = setTimeout(() => ctx && ctx.suspend().catch(() => {}), ms); };
addEventListener('pointerup', wake, true); addEventListener('click', wake, true);
self.P18SOUND = {
  MAKE,
  play(name, type){ if (on && ctx && ctx.state !== 'closed' && !document.hidden) try { MAKE[name](ctx, out, ctx.currentTime + .005, type); } catch (e) {} },
  set(v, now){ on = v; if (!v && ctx) ctx.suspend().catch(() => {}); if (v && now) wake(); },
  /* 쉬는 화면이면 소리 장치도 끔 (발열). 나던 소리는 마저 나게 잠깐 뒤에 */
  rest(v){ resting = v; clearTimeout(hush); if (v) sleep(document.hidden ? 0 : 1800); },
  get state(){ return on ? ctx ? ctx.state : 'waiting' : 'off'; },
};
})();
