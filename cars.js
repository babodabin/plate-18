/* 자동차 그림 (가상 자동차, 회사 이름·로고 없음). 모든 차는 뒷모습, 폭 220, 바닥 y=168 */
(function(){
'use strict';
const COLORS = ['#e2343c','#2f74e6','#f1f4f8','#3b4557','#249a63','#f5892a','#8a5ad8','#3fb6d2'];
const FONT = 'font-family="ui-rounded,-apple-system,system-ui,sans-serif"';
let uid = 0;

/* t > 0 이면 흰색 쪽, t < 0 이면 검은색 쪽으로 섞기 */
function tone(hex, t){
  const n = parseInt(hex.slice(1), 16), to = t > 0 ? 255 : 0, k = Math.abs(t);
  return '#' + [n >> 16, n >> 8 & 255, n & 255].map(v => Math.round(v + (to - v) * k).toString(16).padStart(2, '0')).join('');
}
const stops = l => l.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a === undefined ? '' : ` stop-opacity="${a}"`}/>`).join('');
const mirror = s => s + `<g transform="matrix(-1 0 0 1 220 0)">${s}</g>`;

/* 한 대를 그리는 붓 모음: k = 이 그림만의 이름표, c = 차 색 */
function brush(k, c){
  const u = n => `url(#${k}${n})`;
  const v = (id, l) => `<linearGradient id="${k}${id}" x1="0" y1="0" x2="0" y2="1">${stops(l)}</linearGradient>`;
  return {
    c,
    defs: '<defs>' + v('b', [[0, tone(c, .42)], [.3, c], [.72, tone(c, -.12)], [1, tone(c, -.34)]])
      + v('t', [[0, tone(c, .5)], [.5, tone(c, .08)], [1, tone(c, -.22)]])
      + `<linearGradient id="${k}e">${stops([[0, '#0a1020', .42], [.07, '#0a1020', .14], [.24, '#0a1020', 0], [.76, '#0a1020', 0], [.93, '#0a1020', .14], [1, '#0a1020', .42]])}</linearGradient>`
      + v('g', [[0, '#1b2836'], [.55, '#3d5a70'], [1, '#8db3c8']])
      + v('r', [[0, '#ff8d7c'], [.45, '#f3262c'], [1, '#a30d19']])
      + v('p', [[0, '#4a5564'], [1, '#191f28']])
      + v('m', [[0, '#ffffff'], [.5, '#c3ccd7'], [1, '#808b9a']])
      + v('w', [[0, '#ffffff'], [1, '#dfe5ec']])
      + `<radialGradient id="${k}s">${stops([[0, '#0a1020', .55], [.6, '#0a1020', .34], [1, '#0a1020', 0]])}</radialGradient></defs>`,
    fill: u,
    /* 칠한 철판: 위는 밝고 아래는 어둡게 + 양옆이 둥글게 보이는 그늘 */
    body: (d, id = 'b') => `<path d="${d}" fill="${u(id)}"/><path d="${d}" fill="${u('e')}"/>`,
    shine: (d, w = 2.2, a = .6) => `<path d="${d}" fill="none" stroke="#fff" stroke-opacity="${a}" stroke-width="${w}" stroke-linecap="round"/>`,
    seam: (d, w = 1.6) => `<path d="${d}" fill="none" stroke="#0a1020" stroke-opacity=".34" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`,
    /* 유리: 어두운 유리 + 의자 그림자 + 비스듬한 빛 */
    glass(d, y1, y2, seats = 1){
      const id = k + 'c' + (++uid), h = y2 - y1, n = (h * .1).toFixed(1);
      const seat = x => `<path d="M${x - 17} ${y2 + 6}V${y2 - h * .34}q0 -7 8 -7h1v-${n}q0 -5 5 -5h6q5 0 5 5v${n}h1q8 0 8 7V${y2 + 6}Z" fill="#0d1520" opacity=".62"/>`;
      return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${u('g')}"/><g clip-path="url(#${id})">${seats ? seat(82) + seat(138) : ''}`
        + `<path d="M${92 - h * .3} ${y2 + 4}L116 ${y1 - 4}H142L${118 - h * .3} ${y2 + 4}Z" fill="#fff" opacity=".17"/><path d="M${126 - h * .3} ${y2 + 4}L150 ${y1 - 4}H158L${134 - h * .3} ${y2 + 4}Z" fill="#fff" opacity=".13"/></g>`
        + `<path d="${d}" fill="none" stroke="#0b121b" stroke-opacity=".75" stroke-width="2.4"/>`;
    },
    /* 뒷램프: 테두리 + 빨간 유리 + 밝은 줄 */
    lamp: (d, led) => `<path d="${d}" fill="${u('r')}" stroke="#5d0a12" stroke-width="1.8" stroke-linejoin="round"/>${led ? `<path d="${led}" fill="none" stroke="#ffd9cf" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>` : ''}`,
    trim: d => `<path d="${d}" fill="${u('p')}"/>`,
    chrome: (x, y, w, h, r = h / 2) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${u('m')}" stroke="#59636f" stroke-width=".8"/>`,
    pipe: x => `<rect x="${x}" y="141" width="20" height="8" rx="4" fill="${u('m')}"/><rect x="${x + 3}" y="143" width="14" height="4.5" rx="2.2" fill="#10151c"/>`,
    reflector: (x, y = 131) => `<rect x="${x}" y="${y}" width="16" height="4.5" rx="2" fill="#d8262c"/>`,
    shadow: (r = 112) => `<ellipse cx="110" cy="165" rx="${r}" ry="12" fill="${u('s')}"/>`,
    wheels: (x = 26, w = 31, y = 124) => mirror(`<rect x="${x}" y="${y}" width="${w}" height="${168 - y}" rx="8" fill="#171c24"/><rect x="${x + 4}" y="${y}" width="${w - 8}" height="${166 - y}" rx="5" fill="#2c343f"/><path d="M${x + w / 2} ${y}V166M${x + 9} ${y}V166M${x + w - 9} ${y}V166" stroke="#12161d" stroke-width="1.6"/>`),
    mirrors: (x, y) => mirror(`<path d="M${x + 13} ${y + 5}h9" stroke="#1b222c" stroke-width="4"/><rect x="${x}" y="${y - 6}" width="18" height="14" rx="6" fill="${u('t')}"/><rect x="${x}" y="${y + 1}" width="18" height="7" rx="3.5" fill="#1b222c" opacity=".55"/>`),
    plate: (y = 106) => `<rect x="57" y="${y - 3}" width="106" height="38" rx="7" fill="#0a1020" opacity=".4"/><rect x="60" y="${y}" width="100" height="32" rx="5" fill="${u('w')}" stroke="#20293a" stroke-width="2"/><rect x="63" y="${y + 3}" width="94" height="26" rx="3" fill="none" stroke="#20293a" stroke-opacity=".3" stroke-width="1"/><text class="plate" x="111" y="${y + 25}" text-anchor="middle" font-size="27" font-weight="800" letter-spacing="3" fill="#18202d" ${FONT}></text>`,
    text: (x, y, size, color, t, gap = .6) => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="800" letter-spacing="${gap}" fill="${color}" ${FONT}>${t}</text>`,
    siren: y => `<rect x="62" y="${y + 9}" width="96" height="6" rx="3" fill="#1b222c"/><rect x="66" y="${y}" width="42" height="12" rx="5" fill="#8f1720"/><rect class="siren" x="66" y="${y}" width="42" height="12" rx="5" fill="#ff4a4a"/><rect x="112" y="${y}" width="42" height="12" rx="5" fill="#1d3f94"/><rect class="siren b" x="112" y="${y}" width="42" height="12" rx="5" fill="#4f93ff"/><path d="M71 ${y + 3.5}H100M117 ${y + 3.5}H146" stroke="#fff" stroke-opacity=".6" stroke-width="2.2" stroke-linecap="round"/>`,
  };
}
/* 번호판을 붙이기 바로 전에 무늬·글자를 끼워 넣기 */
const before = (svg, extra) => svg.replace('<rect x="57"', extra + '<rect x="57"');

const ART = {
  compact: B => B.shadow(92) + B.wheels(40, 28) + B.mirrors(27, 62)
    + B.body('M38 100C38 62 46 26 72 19C96 14 124 14 148 19C174 26 182 62 182 100V134C182 146 176 151 166 151H54C44 151 38 146 38 134Z')
    + B.shine('M60 30C78 20 142 20 160 30')
    + B.glass('M57 68C59 46 65 34 78 31C98 28 122 28 142 31C155 34 161 46 163 68C130 73 90 73 57 68Z', 29, 71)
    + B.seam('M52 72C50 90 52 104 56 118M168 72C170 90 168 104 164 118')
    + mirror(`<circle cx="57" cy="90" r="12.5" fill="#20262f"/><circle cx="57" cy="90" r="10.5" fill="${B.fill('r')}"/><circle cx="57" cy="90" r="6" fill="none" stroke="#ffd9cf" stroke-width="2.4"/>`)
    + B.chrome(90, 83, 40, 6) + B.trim('M38 126H182V134C182 146 176 151 166 151H54C44 151 38 146 38 134Z') + mirror(B.reflector(44, 134)) + B.plate(104),

  sedan: B => B.shadow() + B.wheels() + B.mirrors(29, 54)
    + B.body('M48 66C54 42 61 24 80 20C98 17 122 17 140 20C159 24 166 42 172 66Z', 't')
    + B.glass('M60 62C64 44 70 31 84 28.5C100 26.5 120 26.5 136 28.5C150 31 156 44 160 62C130 67 90 67 60 62Z', 27, 64)
    + B.body('M18 94C18 76 26 66 46 63C80 60 140 60 174 63C194 66 202 76 202 94V134C202 146 196 151 186 151H34C24 151 18 146 18 134Z')
    + B.shine('M28 80C34 70 44 67.5 58 66.5C90 64.5 130 64.5 162 66.5C176 67.5 186 70 192 80')
    + B.seam('M62 66C64 80 63 96 58 104M158 66C156 80 157 96 162 104')
    + '<rect x="58" y="88" width="104" height="5" rx="2.5" fill="#a30d19"/><rect x="60" y="89.5" width="100" height="1.8" rx="1" fill="#ff8d7c"/>'
    + mirror(B.lamp('M20 88C32 81 48 80 61 83L58 100C44 104 30 103 20 101Z', 'M27 93C36 89 45 88 54 89'))
    + B.trim('M18 124C50 129 170 129 202 124V134C202 146 196 151 186 151H34C24 151 18 146 18 134Z') + mirror(B.reflector(28, 133)) + B.pipe(36) + B.pipe(164) + B.plate(103),

  taxi: B => '<path d="M80 18L84 3Q85 0 89 0H131Q135 0 136 3L140 18Z" fill="#fffbe6" stroke="#6b5200" stroke-width="1.6"/>' + B.text(110, 14, 12, '#3a2d00', 'TAXI', 1)
    + before(ART.sedan(B), '<path d="M20 108h12v7h-12zM32 115h12v7h-12zM44 108h12v7h-12zM164 108h12v7h-12zM176 115h12v7h-12zM188 108h12v7h-12z" fill="#1b222c"/>'),

  suv: B => B.shadow() + B.wheels(24, 34) + B.mirrors(12, 60)
    + '<path d="M46 12V4H174V12" fill="none" stroke="#2a323e" stroke-width="5" stroke-linejoin="round"/>'
    + B.body('M18 86C20 60 27 30 36 17C40 11 46 10 54 9C90 6 130 6 166 9C174 10 180 11 184 17C193 30 200 60 202 86V134C202 146 196 151 186 151H34C24 151 18 146 18 134Z')
    + B.trim('M52 12C90 8 130 8 168 12L171 20C130 16 90 16 49 20Z')
    + B.glass('M39 62C42 44 47 31 53 25C90 20 130 20 167 25C173 31 178 44 181 62C140 67 80 67 39 62Z', 22, 65)
    + '<path d="M110 63L142 56" stroke="#0b121b" stroke-width="3" stroke-linecap="round"/>'
    + B.shine('M26 72C70 77 150 77 194 72') + B.seam('M36 68C34 90 36 108 42 120M184 68C186 90 184 108 178 120')
    + mirror(B.lamp('M20 76L34 75C37 88 38 100 36 112L20 114C19 100 19 88 20 76Z', 'M27 82V107'))
    + B.chrome(78, 86, 64, 7) + B.trim('M18 122C50 127 170 127 202 122V134C202 146 196 151 186 151H34C24 151 18 146 18 134Z')
    + `<path d="M66 142H154L148 151H72Z" fill="${B.fill('m')}"/>` + mirror(B.reflector(26, 131)) + B.plate(103),

  van: B => B.shadow() + B.wheels(26, 32) + B.mirrors(9, 44)
    + B.body('M20 20C20 -4 26 -16 44 -18C90 -21 130 -21 176 -18C194 -16 200 -4 200 20V134C200 146 194 151 184 151H36C26 151 20 146 20 134Z')
    + B.shine('M36 -10C80 -15 140 -15 184 -10')
    + B.glass('M35 6C35 0 38 -3 44 -3H103V52H42C37 52 35 50 35 45Z', -3, 52, 0) + B.glass('M185 6C185 0 182 -3 176 -3H117V52H178C183 52 185 50 185 45Z', -3, 52, 0)
    + B.seam('M110 -18V122M30 -10V120M190 -10V120', 2) + B.shine('M34 64H104M116 64H186', 1.8, .45)
    + B.chrome(94, 74, 10, 20, 4) + B.chrome(116, 74, 10, 20, 4)
    + mirror(B.lamp('M22 66H34C36 82 36 98 34 114H22Z', 'M28 73V107'))
    + B.trim('M20 124H200V134C200 146 194 151 184 151H36C26 151 20 146 20 134Z') + mirror(B.reflector(28, 133)) + B.plate(103),

  pickup: B => B.shadow() + B.wheels(22, 36) + B.mirrors(20, 46)
    + B.body('M46 68C48 44 52 20 66 14C90 9 130 9 154 14C168 20 172 44 174 68Z', 't')
    + B.glass('M57 62C59 44 62 28 71 24C95 20 125 20 149 24C158 28 161 44 163 62Z', 21, 64)
    + B.body('M16 74C16 66 20 62 28 62H192C200 62 204 66 204 74V136H16Z')
    + `<rect x="16" y="60" width="188" height="7" rx="3.5" fill="${B.fill('p')}"/>` + B.shine('M24 71H196')
    + '<rect x="46" y="75" width="128" height="26" rx="5" fill="#0a1020" opacity=".13"/>' + B.shine('M50 100H170', 1.6, .4) + B.chrome(88, 80, 44, 8)
    + mirror(B.lamp('M18 70H36V108H18Z', 'M27 76V102')) + B.seam('M41 68V124M179 68V124')
    + `<rect x="10" y="124" width="200" height="27" rx="8" fill="${B.fill('m')}"/>` + B.shine('M18 129H202', 2, .8) + mirror(B.reflector(20, 136)) + B.plate(105),

  truck: B => B.shadow(116) + B.wheels(20, 42)
    + `<rect x="14" y="-48" width="192" height="162" rx="7" fill="${B.fill('w')}"/><rect x="14" y="-48" width="192" height="162" rx="7" fill="${B.fill('e')}" opacity=".7"/><rect x="14" y="-48" width="192" height="13" rx="6" fill="${B.fill('b')}"/>`
    + '<rect x="23" y="-29" width="83" height="136" rx="3" fill="none" stroke="#97a3b2" stroke-width="2.4"/><rect x="114" y="-29" width="83" height="136" rx="3" fill="none" stroke="#97a3b2" stroke-width="2.4"/>'
    + '<path d="M94 -29V107M126 -29V107" stroke="#7d8998" stroke-width="4"/><path d="M94 60H82M126 60H138" stroke="#5c6776" stroke-width="5" stroke-linecap="round"/>'
    + mirror(`<path d="M23 2L90 -20V6L23 28Z" fill="${B.c}"/><path d="M23 36L90 14V24L23 46Z" fill="${B.c}" opacity=".5"/>`)
    + mirror('<path d="M18 -20h5v7h-5zM18 10h5v7h-5zM18 60h5v7h-5zM18 90h5v7h-5z" fill="#68737f"/>')
    + B.body('M14 112H206V142Q206 151 196 151H24Q14 151 14 142Z') + B.shine('M22 116H198')
    + mirror(B.lamp('M20 120H52V136H20Z', 'M26 128H46') + '<path d="M24 141H54V148H24Z" fill="#ffb63d"/>') + B.plate(113),

  bus: B => B.shadow(116) + B.wheels(20, 36)
    + B.body('M12 -26C12 -44 20 -52 38 -53C90 -56 130 -56 182 -53C200 -52 208 -44 208 -26V136C208 146 202 151 192 151H28C18 151 12 146 12 136Z')
    + B.shine('M30 -45C80 -50 140 -50 190 -45')
    + '<rect x="58" y="-42" width="104" height="17" rx="5" fill="#10151c"/>' + B.text(110, -29.5, 12, '#ffc83a', 'EXPRESS', 1.5)
    + B.glass('M28 -13C28 -18 31 -20 36 -20H184C189 -20 192 -18 192 -13V34C192 39 189 42 184 42H36C31 42 28 39 28 34Z', -20, 42)
    + `<path d="M12 54H208V66H12Z" fill="#fff" opacity=".88"/><path d="M12 54H208V66H12Z" fill="${B.fill('e')}"/>`
    + '<rect x="62" y="74" width="96" height="22" rx="4" fill="#0a1020" opacity=".22"/><path d="M68 79H152M68 85H152M68 91H152" stroke="#0a1020" stroke-opacity=".42" stroke-width="2"/>'
    + mirror(`<circle cx="33" cy="81" r="10" fill="#20262f"/><circle cx="33" cy="81" r="8" fill="${B.fill('r')}"/><circle cx="33" cy="104" r="10" fill="#20262f"/><circle cx="33" cy="104" r="8" fill="#ffb02e"/><circle cx="31" cy="78" r="2.5" fill="#fff" opacity=".7"/><circle cx="31" cy="101" r="2.5" fill="#fff" opacity=".7"/>`)
    + B.trim('M12 126H208V136C208 146 202 151 192 151H28C18 151 12 146 12 136Z') + mirror(B.reflector(22, 135)) + B.plate(104),

  camper: B => B.shadow(114) + B.wheels(24, 34)
    + `<rect x="66" y="-54" width="54" height="14" rx="5" fill="${B.fill('m')}"/>`
    + B.body('M14 -18C14 -36 22 -44 40 -45H180C198 -44 206 -36 206 -18V134C206 146 200 151 190 151H30C20 151 14 146 14 134Z')
    + `<path d="M14 58C70 44 150 74 206 56V70C150 88 70 58 14 72Z" fill="#f07f2c"/><path d="M14 77C70 63 150 93 206 75V81C150 99 70 69 14 83Z" fill="#1fa39b"/><path d="M14 50H206V94H14Z" fill="${B.fill('e')}" opacity=".6"/>`
    + B.shine('M32 -37H188')
    + B.glass('M36 -14C36 -20 39 -23 45 -23H135C141 -23 144 -20 144 -14V28C144 34 141 37 135 37H45C39 37 36 34 36 28Z', -23, 37, 0)
    + '<path d="M39 -20H74C70 4 58 18 39 24ZM141 -20H106C110 4 122 18 141 24Z" fill="#ffd9a8"/><path d="M50 -20C50 0 46 14 40 22M62 -20C60 -2 54 10 46 19M130 -20C130 0 134 14 140 22M118 -20C120 -2 126 10 134 19" fill="none" stroke="#e2a765" stroke-width="1.6"/>'
    + '<path d="M164 -40V110M190 -40V110M164 -24H190M164 -4H190M164 16H190M164 36H190M164 56H190M164 76H190M164 96H190" stroke="#8b97a6" stroke-width="4.5" stroke-linecap="round"/><path d="M163 -40V110M189 -40V110" stroke="#fff" stroke-width="1.3" stroke-opacity=".8"/>'
    + B.trim('M14 124H206V134C206 146 200 151 190 151H30C20 151 14 146 14 134Z') + mirror(B.lamp('M18 98H44V116H18Z', 'M24 107H38')) + B.plate(104),

  police: B => B.siren(-9) + before(ART.suv(B), '<path d="M42 76H178V100H42Z" fill="#1d2f63"/><path d="M42 76H178V79H42Z" fill="#fff" opacity=".25"/>' + B.text(110, 95, 18, '#fff', 'POLICE', 3)),

  ambulance: B => B.siren(-33) + before(ART.van(B), '<path d="M37 84H183V99H37Z" fill="#ff7417"/><path d="M37 84h8l-8 15zM55 84h12l-9 15h-12zM75 84h12l-9 15h-12zM95 84h12l-9 15h-12zM115 84h12l-9 15h-12zM135 84h12l-9 15h-12zM155 84h12l-9 15h-12zM175 84h8l-5 15h-12z" fill="#ffd23c"/><rect x="38" y="60" width="144" height="21" rx="4" fill="#fff"/>' + B.text(110, 76.5, 17, '#d9480f', 'AMBULANCE', 1.2)),

  fire: B => B.shadow(116) + B.wheels(20, 38)
    + '<path d="M26 -66H194M26 -55H194M38 -66V-55M58 -66V-55M78 -66V-55M98 -66V-55M118 -66V-55M138 -66V-55M158 -66V-55M178 -66V-55" stroke="#a5b0bd" stroke-width="4" stroke-linecap="round"/><path d="M26 -67H194" stroke="#fff" stroke-width="1.3"/>'
    + B.body('M12 -36C12 -44 17 -48 24 -48H196C203 -48 208 -44 208 -36V136C208 146 202 151 192 151H28C18 151 12 146 12 136Z')
    + B.shine('M24 -42H196')
    + `<rect x="46" y="-26" width="128" height="86" rx="6" fill="#6d0f14"/><rect x="50" y="-22" width="120" height="78" rx="3" fill="${B.fill('m')}"/><path d="M50 -12H170M50 -2H170M50 8H170M50 18H170M50 28H170M50 38H170M50 48H170" stroke="#5f6a78" stroke-opacity=".7" stroke-width="1.6"/><rect x="94" y="46" width="32" height="6" rx="3" fill="#39424e"/>`
    + mirror('<rect x="19" y="-38" width="20" height="14" rx="6" fill="#8a5a00"/><rect class="siren" x="19" y="-38" width="20" height="14" rx="6" fill="#ffc22e"/><circle cx="29" cy="6" r="8" fill="none" stroke="#2a323e" stroke-width="5"/><circle cx="29" cy="6" r="3" fill="#d4a017"/>')
    + '<path d="M12 68H208V80H12Z" fill="#ffe04a"/><path d="M12 68H208V71H12Z" fill="#fff" opacity=".5"/>' + B.text(110, 99, 18, '#fff', 'FIRE', 5)
    + mirror(B.lamp('M18 86H46V100H18Z', 'M24 93H40') + '<rect x="18" y="104" width="28" height="13" rx="3" fill="#ffb02e" stroke="#7a4b00" stroke-width="1.5"/>')
    + `<path d="M12 126H208V136C208 146 202 151 192 151H28C18 151 12 146 12 136Z" fill="${B.fill('m')}"/>` + mirror('<path d="M16 128h11l-8 21h-3zM36 128h11l-10 23h-11z" fill="#d92127"/>') + B.plate(105),

  icecream: B => '<path d="M91 -44L110 -12L129 -44Z" fill="#dd9a4a"/><path d="M98 -44L116 -22M108 -44L121 -30M122 -44L104 -22M112 -44L99 -30" stroke="#b06f25" stroke-width="1.6"/><circle cx="110" cy="-52" r="21" fill="#fff4e0"/><path d="M89 -52C89 -80 131 -80 131 -52C126 -44 121 -52 116 -47C111 -42 106 -52 100 -46C96 -43 91 -46 89 -52Z" fill="#ff6fa3"/><ellipse cx="102" cy="-63" rx="6" ry="3.5" fill="#fff" opacity=".6" transform="rotate(-30 102 -63)"/><circle cx="112" cy="-75" r="6" fill="#e2283a"/><circle cx="110" cy="-77" r="1.8" fill="#fff" opacity=".8"/>'
    + before(ART.van(B), '<rect x="40" y="62" width="140" height="32" rx="16" fill="#fff"/><rect x="43" y="65" width="134" height="26" rx="13" fill="none" stroke="#ff8fb8" stroke-width="2"/>' + B.text(110, 84, 17, '#d23c78', 'ICE CREAM', 1))
    + '<path d="M22 -10C22 0 45 0 45 -8C45 2 67 2 67 -8C67 2 89 2 89 -8C89 2 110 2 110 -8C110 2 131 2 131 -8C131 2 153 2 153 -8C153 2 175 2 175 -8C175 0 198 0 198 -10C194 -17 186 -18 176 -19C130 -22 90 -22 44 -19C34 -18 26 -17 22 -10Z" fill="#fff"/>',

  sports: B => B.shadow(118) + B.wheels(12, 42, 118) + B.mirrors(28, 70)
    + B.body('M52 80C60 58 70 44 86 41C100 39 120 39 134 41C150 44 160 58 168 80Z', 't')
    + B.glass('M65 77C71 60 78 50 90 48C102 46.5 118 46.5 130 48C142 50 149 60 155 77C130 80 90 80 65 77Z', 47, 79)
    + B.body('M6 106C6 88 14 79 34 77C80 73 140 73 186 77C206 79 214 88 214 106V134C214 146 208 151 198 151H22C12 151 6 146 6 134Z')
    + B.shine('M16 92C24 83 34 81 52 80C90 77 130 77 168 80C186 81 196 83 204 92')
    + `<path d="M44 40V80M176 40V80" stroke="#1b222c" stroke-width="6"/><path d="M14 32C60 24 160 24 206 32L203 42C160 34 60 34 17 42Z" fill="${B.fill('t')}"/>` + B.shine('M17 32.5C60 25.5 160 25.5 203 32.5', 2)
    + B.trim('M22 88C60 84 160 84 198 88L194 102C160 99 60 99 26 102Z')
    + '<path d="M29 94C64 89.5 156 89.5 191 94" fill="none" stroke="#ff2b31" stroke-width="5" stroke-linecap="round"/><path d="M30 93.5C64 89 156 89 190 93.5" fill="none" stroke="#ffc9bf" stroke-width="1.6" stroke-linecap="round"/>'
    + B.trim('M6 122C34 124 44 130 52 138H168C176 130 186 124 214 122V134C214 146 208 151 198 151H22C12 151 6 146 6 134Z')
    + '<path d="M78 142V151M94 142V151M110 142V151M126 142V151M142 142V151" stroke="#0b0f15" stroke-width="3"/>'
    + mirror(`<circle cx="33" cy="139" r="8" fill="${B.fill('m')}"/><circle cx="33" cy="139" r="5.2" fill="#0d1117"/><circle cx="50" cy="141" r="7" fill="${B.fill('m')}"/><circle cx="50" cy="141" r="4.4" fill="#0d1117"/>`) + B.plate(105),

  gold: B => ART.sports(B) + [[196, 26, 15], [26, 24, 11], [168, 84, 8], [70, 58, 7]].map(([x, y, r]) =>
    `<path d="M${x} ${y - r}Q${x + r * .12} ${y - r * .12} ${x + r} ${y}Q${x + r * .12} ${y + r * .12} ${x} ${y + r}Q${x - r * .12} ${y + r * .12} ${x - r} ${y}Q${x - r * .12} ${y - r * .12} ${x} ${y - r}Z" fill="#fff" stroke="#e0a800" stroke-width=".8"/>`).join(''),
};
/* 색이 정해진 차 */
const FIXED = { taxi: '#ffc61a', camper: '#fbf3e2', police: '#f4f7fb', ambulance: '#fafcfe', fire: '#dc2227', icecream: '#ff9cc2', gold: '#f2b91c' };

function carSvg(type, paint, text = ''){
  const k = 'p' + (++uid) + '_', B = brush(k, FIXED[type] || COLORS[paint] || COLORS[0]);
  return B.defs + ART[type](B).replace('></text>', '>' + text + '</text>');
}
self.P18ART = { COLORS, carSvg };
})();
