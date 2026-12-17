/* Bharat Tycoon - SVG art library. Classic script, no modules. Pure functions returning SVG strings. */
(function () {
'use strict';
const root = typeof window !== 'undefined' ? window : globalThis;
const BT = (root.BT = root.BT || {});

const O = '#3a1910', IV = '#fbf1dc', MG = '#ffbe0b', OR = '#fb5607', GD = '#d4af37',
  CR = '#7f1118', IN = '#172554', TL = '#0d9488';
const NS = 'xmlns="http://www.w3.org/2000/svg"';
const SW = ' stroke="#3a1910" stroke-width="1.2" stroke-linejoin="round" stroke-linecap="round"';
const SWT = ' stroke="#3a1910" stroke-width=".7" stroke-linejoin="round" stroke-linecap="round"';
const stk = o => o === 0 ? ' stroke="none"' : (o === undefined || o === 1) ? SW : o === 2 ? SWT : o;
const sx = (o, x) => (o === 0 && x && x.indexOf('stroke=') >= 0 ? '' : stk(o)) + (x ? ' ' + x : '');
const n2 = v => Math.round(v * 100) / 100;

/* ---------- element helpers ---------- */
const p = (d, f, o, x) => `<path d="${d}" fill="${f}"${sx(o, x)}/>`;
const r = (x, y, w, h, f, o, x2) => `<rect x="${n2(x)}" y="${n2(y)}" width="${n2(w)}" height="${n2(h)}" fill="${f}"${sx(o, x2)}/>`;
const c = (cx, cy, rr, f, o, x) => `<circle cx="${n2(cx)}" cy="${n2(cy)}" r="${n2(rr)}" fill="${f}"${sx(o, x)}/>`;
const e = (cx, cy, rx, ry, f, o, x) => `<ellipse cx="${n2(cx)}" cy="${n2(cy)}" rx="${n2(rx)}" ry="${n2(ry)}" fill="${f}"${sx(o, x)}/>`;
const poly = (pts, f, o, x) => `<polygon points="${Array.isArray(pts) ? pts.map(q => n2(q[0]) + ',' + n2(q[1])).join(' ') : pts}" fill="${f}"${sx(o, x)}/>`;
const ln = (x1, y1, x2, y2, col, w, x) => `<line x1="${n2(x1)}" y1="${n2(y1)}" x2="${n2(x2)}" y2="${n2(y2)}" stroke="${col}" stroke-width="${w == null ? 1 : w}" stroke-linecap="round"${x ? ' ' + x : ''}/>`;
const pl = (d, col, w, x) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w == null ? 1 : w}" stroke-linecap="round" stroke-linejoin="round"${x ? ' ' + x : ''}/>`;
const g = (inner, tf, x) => `<g${tf ? ` transform="${tf}"` : ''}${x ? ' ' + x : ''}>${inner}</g>`;
const stops = s => s.map(a => `<stop offset="${a[0]}" stop-color="${a[1]}"${a[2] !== undefined ? ` stop-opacity="${a[2]}"` : ''}/>`).join('');
const lg = (id, s, x1, y1, x2, y2) => `<linearGradient id="${id}" x1="${x1 == null ? 0 : x1}" y1="${y1 == null ? 0 : y1}" x2="${x2 == null ? 0 : x2}" y2="${y2 == null ? 1 : y2}">${stops(s)}</linearGradient>`;
const rg = (id, s, cx, cy, rr) => `<radialGradient id="${id}" cx="${cx == null ? .5 : cx}" cy="${cy == null ? .5 : cy}" r="${rr == null ? .5 : rr}">${stops(s)}</radialGradient>`;
const U = id => `url(#${id})`;

/* mix two hex colours */
function hx(h) { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(z => z + z).join(''); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); }
function mix(a, b, t) {
  const A = hx(a), B = hx(b);
  return '#' + [0, 1, 2].map(i => Math.round(A[i] + (B[i] - A[i]) * t).toString(16).padStart(2, '0')).join('');
}
const shade = (h, t) => t < 0 ? mix(h, '#000000', -t) : mix(h, '#ffffff', t);

/* ---------- shared bits ---------- */
const GOLDG = [[0, '#fbe9a0'], [.45, '#d4af37'], [1, '#8f6a12']];
const gold = k => U(k + 'gold');

const star4 = (x, y, rr, f, x2) => `<path d="M${x} ${y - rr}Q${x} ${y} ${x + rr} ${y}Q${x} ${y} ${x} ${y + rr}Q${x} ${y} ${x - rr} ${y}Q${x} ${y} ${x} ${y - rr}Z" fill="${f}"${x2 ? ' ' + x2 : ''}/>`;
const cloud = (x, y, s, col, op) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${col || '#fff'}" opacity="${op == null ? .9 : op}"><ellipse cx="0" cy="0" rx="9" ry="3"/><circle cx="-3.5" cy="-2" r="3.6"/><circle cx="2" cy="-3.2" r="4.6"/><circle cx="6" cy="-1" r="3"/></g>`;
const bird = (x, y, s, col) => `<path d="M${x} ${y}q${1.6 * s} ${-2 * s} ${3 * s} 0q${1.6 * s} ${-2 * s} ${3 * s} 0" fill="none" stroke="${col || O}" stroke-width=".9" stroke-linecap="round"/>`;
const flame = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s || 1})"><circle cx="0" cy="-4" r="6" fill="#ffbe0b" opacity=".28"/><path d="M0 -9C3 -5 4 -2 0 1C-4 -2 -3 -5 0 -9Z" fill="#ffbe0b" stroke="#fb5607" stroke-width=".6"/><path d="M0 -5C1.5 -3 1.5 -1.5 0 0C-1.5 -1.5 -1.5 -3 0 -5Z" fill="#fff6cc"/></g>`;
const diyaM = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s || 1})"><path d="M-6 -2H6C5.5 2 3 4 0 4C-3 4 -5.5 2 -6 -2Z" fill="#d4af37" stroke="#3a1910" stroke-width="1" stroke-linejoin="round"/><path d="M5.6 -2L9.2 -3.6L6.6 0.4Z" fill="#d4af37" stroke="#3a1910" stroke-width=".8" stroke-linejoin="round"/><path d="M-4 -1.2H3" stroke="#fbe9a0" stroke-width=".8" stroke-linecap="round"/>${flame(0, -2, .9)}</g>`;
const kalashM = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s || 1})"><path d="M-7 -8C-11 -14 -2 -17 0 -17C2 -17 11 -14 7 -8Z" fill="#2f9e44" stroke="#3a1910" stroke-width=".9" stroke-linejoin="round"/><path d="M-3 -9C-8 -15 -6 -20 -2 -21C-4 -17 -2 -13 0 -10ZM3 -9C8 -15 6 -20 2 -21C4 -17 2 -13 0 -10Z" fill="#37b24d" stroke="#3a1910" stroke-width=".7" stroke-linejoin="round"/><circle cx="0" cy="-13" r="4.6" fill="#8d5524" stroke="#3a1910" stroke-width=".9"/><path d="M-2.5 -15C-1 -16.5 1 -16.5 2 -15" stroke="#d9a066" stroke-width=".9" fill="none" stroke-linecap="round"/><path d="M-5 -7H5L6.5 -4C9.5 0 8 7 0 7C-8 7 -9.5 0 -6.5 -4Z" fill="#d4af37" stroke="#3a1910" stroke-width="1" stroke-linejoin="round"/><path d="M-5.5 -4.5H5.5" stroke="#c1121f" stroke-width="2.2"/><path d="M-4 -1C-6 2 -4.5 5 -3 5.5" stroke="#fbe9a0" stroke-width="1" fill="none" stroke-linecap="round"/></g>`;
function palm(x, y, h, lean, s, col) {
  s = s || 1; col = col || '#2f7d3a';
  const tx = x + lean, ty = y - h, d = `M${x} ${y}Q${x + lean * .15} ${y - h * .6} ${tx} ${ty}`;
  let o = pl(d, O, 3.2 * s) + pl(d, '#9a6a35', 1.9 * s);
  [[-10, 3], [-8, -3], [-3, -7], [3, -7], [8, -3], [10, 3], [-5, 6], [5, 6]].forEach(q => {
    const ex = tx + q[0] * s, ey = ty + q[1] * s;
    o += `<path d="M${tx} ${ty}Q${n2(tx + q[0] * .5 * s)} ${n2(ty + q[1] * .5 * s - 4 * s)} ${n2(ex)} ${n2(ey + 2 * s)}Q${n2(tx + q[0] * .5 * s)} ${n2(ty + q[1] * .5 * s - 1 * s)} ${tx} ${ty}Z" fill="${col}" stroke="${O}" stroke-width=".7" stroke-linejoin="round"/>`;
  });
  return o + c(tx, ty + 1, 1.3 * s, '#6b3f1d', 2);
}
const cypress = (x, y, w, h, col) => `<path d="M${x} ${y - h}C${x + w} ${y - h * .6} ${x + w} ${y - h * .1} ${x + w * .4} ${y}H${x - w * .4}C${x - w} ${y - h * .1} ${x - w} ${y - h * .6} ${x} ${y - h}Z" fill="${col || '#1f5f3a'}"${SWT}/>`;
const archWin = (x, y, w, h, f, o) => `<path d="M${x} ${y + h}V${y + w / 2}A${w / 2} ${w / 2} 0 0 1 ${x + w} ${y + w / 2}V${y + h}Z" fill="${f}"${stk(o === undefined ? 0 : o)}/>`;
const winGrid = (x, y, w, h, cols, rows, f, gap, lit) => {
  let o = ''; const cw = (w - gap * (cols - 1)) / cols, ch = (h - gap * (rows - 1)) / rows;
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const ff = lit && ((i * 7 + j * 3) % lit === 0) ? '#ffd166' : f;
    o += `<rect x="${n2(x + i * (cw + gap))}" y="${n2(y + j * (ch + gap))}" width="${n2(cw)}" height="${n2(ch)}" fill="${ff}"/>`;
  }
  return o;
};
/* onion dome with finial */
function onion(cx, by, rr, h, f, o) {
  return p(`M${cx - rr} ${by}C${cx - rr * 1.25} ${by - h * .45} ${cx - rr * .35} ${by - h * .62} ${cx} ${by - h}C${cx + rr * .35} ${by - h * .62} ${cx + rr * 1.25} ${by - h * .45} ${cx + rr} ${by}Z`, f, o);
}
const finial = (cx, y, hh, col) => ln(cx, y, cx, y - hh, col || GD, 1) + c(cx, y - hh, .9, col || GD, 0);
/* rounded dome (semicircle-ish) */
const domeR = (cx, by, rr, h, f, o) => p(`M${cx - rr} ${by}C${cx - rr} ${by - h * 1.33} ${cx + rr} ${by - h * 1.33} ${cx + rr} ${by}Z`, f, o);
/* profile of beehive / curvilinear shapes: returns path and halfwidth fn */
function profile(cx, by, h, hw, pw, n) {
  n = n || 18; const L = [], R = [];
  for (let i = 0; i <= n; i++) { const t = i / n, w = hw * Math.pow(1 - Math.pow(t, pw), .5); L.push([cx - w, by - h * t]); R.push([cx + w, by - h * t]); }
  const pts = L.concat(R.reverse());
  return { d: 'M' + pts.map(q => n2(q[0]) + ' ' + n2(q[1])).join('L') + 'Z', w: t => hw * Math.pow(1 - Math.pow(t, pw), .5) };
}
const rupee = (x, y, s, col, w) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 0H12M0 5H12M2 0H5C11 0 11 10 5 10H2L10 20" fill="none" stroke="${col}" stroke-width="${w == null ? 2 : w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const hill = (y, h, col, o) => `<path d="M-2 70V${y}C20 ${y - h} 35 ${y - h * .2} 52 ${y - h * .6}S85 ${y - h} 102 ${y - h * .3}V70Z" fill="${col}"${stk(o === undefined ? 0 : o)}/>`;

/* ---------- tile wrapper ---------- */
const T = {};
function tileWrap(key, sc) {
  const k = key + '_';
  const defs = lg(k + 'bg', [[0, sc.top], [1, sc.bot]]) + lg(k + 'gold', GOLDG, 0, 0, 1, 1) + (sc.defs || '')
    + `<clipPath id="${k}clip"><rect x="1" y="1" width="98" height="68" rx="6"/></clipPath>`;
  return `<svg ${NS} viewBox="0 0 100 70" class="art" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${key}"><defs>${defs}</defs>`
    + `<g clip-path="url(#${k}clip)"><rect x="0" y="0" width="100" height="70" fill="${U(k + 'bg')}"/>${sc.body}</g>`
    + `<rect x="3.2" y="3.2" width="93.6" height="63.6" rx="4.4" fill="none" stroke="#f3d77a" stroke-width=".55" opacity=".6"/>`
    + `<rect x="1" y="1" width="98" height="68" rx="6" fill="none" stroke="${O}" stroke-width="1.5"/></svg>`;
}

/* ====================== TILES A ====================== */
const pet = (x, y, rot, s, f) => `<path transform="translate(${x} ${y}) rotate(${rot}) scale(${s})" d="M0 0C-5 -3 -5 -9 0 -13C5 -9 5 -3 0 0Z" fill="${f}" stroke="${O}" stroke-width="${n2(1 / s)}" stroke-linejoin="round"/>`;

T.ganesha = k => {
  let b = '';
  b += c(50, 34, 33, U(k + 'halo'), 0);
  b += c(50, 34, 27, 'none', 0, 'stroke="#f3d77a" stroke-width=".7" stroke-dasharray="1 2.4" stroke-linecap="round"');
  b += '<g transform="translate(3.5 0.5) scale(.93)">';
  // lotus
  for (let a = -64; a <= 64; a += 16) b += pet(50 + a * .2, 67, a, 1.45, '#ff8fab');
  for (let a = -56; a <= 56; a += 16) b += pet(50 + a * .2, 68, a, 1.2, '#ffc2d1');
  // legs
  b += e(38.5, 55, 11, 4.6, '#b3131b') + e(61.5, 55, 11, 4.6, '#b3131b');
  b += e(30, 55.5, 3, 2.3, '#ffbe0b', 2) + e(70, 55.5, 3, 2.3, '#ffbe0b', 2);
  // body
  b += p('M37 37C34 46 36 55 50 55C64 55 66 46 63 37C60 32 40 32 37 37Z', U(k + 'body'));
  b += pl('M40 34C46 42 54 48 62 52', GD, 2.4) + pl('M40 34C46 42 54 48 62 52', '#fbe9a0', .7);
  b += p('M37.5 49.5C44 53 56 53 62.5 49.5L63 52.5C56 56 44 56 37 52.5Z', gold(k), 2);
  b += c(50, 49, 1.7, '#e63946', 2);
  // arms
  b += p('M38 36C32 38 30 44 33 50C36 49 38 46 39 42Z', U(k + 'skin')) + p('M62 36C68 38 70 44 67 50C64 49 62 46 61 42Z', U(k + 'skin'));
  b += c(33, 50.5, 2.6, '#ffd166', 2) + c(67, 50.5, 2.6, '#ffd166', 2);
  b += c(33, 48.4, 2.3, IV, 2) + path4modak(33, 46.2);
  b += p('M66 33L72 30L73 36L67 38Z', '#ffd166', 2) + pl('M70 29.5L70 24', GD, 1.2) + e(70, 23.5, 2, 1, '#ffbe0b', 2);
  // ears
  b += p('M42 20C32 14 27 24 30 33C33 38 40 36 43 31Z', U(k + 'skin')) + p('M58 20C68 14 73 24 70 33C67 38 60 36 57 31Z', U(k + 'skin'));
  b += p('M41 22C35 19 32 25 34 31C36 33 39 32 41 29Z', '#ff9aa2', 0) + p('M59 22C65 19 68 25 66 31C64 33 61 32 59 29Z', '#ff9aa2', 0);
  // head
  b += c(50, 27, 10.5, U(k + 'skin'));
  // trunk
  const tr = 'M50 28C51 36 44 36 44.5 42C44.7 45 48 45.5 48.6 43';
  b += pl(tr, O, 6.4) + pl(tr, '#ffb703', 4.4) + pl(tr, '#ffe08a', 1, 'transform="translate(-.8 -.4)"');
  b += p('M54 33C58 33 58.6 37 56.4 38.4C55.4 36.8 54.6 35 54 33Z', IV, 2);
  b += c(45.2, 25, 1.7, IV, 2) + c(54.8, 25, 1.7, IV, 2) + c(45.4, 25.2, .9, O, 0) + c(54.6, 25.2, .9, O, 0);
  b += pl('M43.3 22.3Q45.2 21 47 22.2M53 22.2Q54.8 21 56.7 22.3', O, .8);
  b += pl('M47.5 19.5Q50 18 52.5 19.5', '#c1121f', 1.2) + c(50, 21.2, 1, '#c1121f', 0);
  // crown
  b += p('M41.5 19.5L43 11L46.6 14.6L50 5L53.4 14.6L57 11L58.5 19.5Q50 17 41.5 19.5Z', gold(k));
  b += c(50, 10.5, 1.6, '#e63946', 2) + c(45, 15.4, 1, '#0d9488', 0) + c(55, 15.4, 1, '#0d9488', 0);
  b += c(50, 5, 1.2, '#e63946', 2);
  // side items
  b += kalashM(15, 55, 1.15) + kalashM(85, 55, 1.15);
  b += diyaM(24, 63, .8) + diyaM(76, 63, .8);
  b += '</g>';
  b += star4(18, 20, 3, '#fff3b0') + star4(84, 16, 2.4, '#fff3b0') + star4(10, 36, 1.8, '#fff3b0') + star4(90, 36, 2, '#fff3b0');
  return {
    top: '#6a0d16', bot: '#c8321c',
    defs: rg(k + 'halo', [[0, '#fff3b0'], [.5, '#ffbe0b', .8], [1, '#fb5607', 0]]) + lg(k + 'skin', [[0, '#ffd166'], [1, '#f08a00']], 0, 0, 1, 1) + lg(k + 'body', [[0, '#e5383b'], [1, '#8e0b14']], 0, 0, 1, 1),
    body: b
  };
};
function path4modak(x, y) { return `<path d="M${x - 2.4} ${y + 1.4}C${x - 2.4} ${y - 2} ${x + 2.4} ${y - 2} ${x + 2.4} ${y + 1.4}Z" fill="#fff0c2" stroke="${O}" stroke-width=".7"/><path d="M${x} ${y - 1.4}V${y - 2.6}" stroke="${O}" stroke-width=".8" stroke-linecap="round"/>`; }

T.lingaraj = k => {
  let b = '';
  b += c(80, 17, 12, '#fff3b0', 0, 'opacity=".5"') + c(80, 17, 7, '#ffd166', 0) + c(80, 17, 5, '#fff6cc', 0);
  b += cloud(20, 14, .9, '#fff', .8) + cloud(60, 9, .6, '#fff', .7) + bird(32, 22, 1) + bird(40, 17, .8);
  b += hill(48, 8, '#9bbf7a') + hill(53, 5, '#6fa04f');
  // small shrines left
  b += r(5, 46, 13, 11, '#c98a4b') + p('M4 46L11.5 34L19 46Z', '#e3aa6a') + c(11.5, 33, 1.3, GD, 0) + archWin(9, 49, 5, 8, '#4a2410');
  // jagamohana right
  b += r(52, 44, 31, 14, '#c98a4b');
  b += poly([[50, 44], [85, 44], [80, 38.5], [55, 38.5]], '#e3aa6a') + poly([[55, 38.5], [80, 38.5], [76, 33.5], [59, 33.5]], '#d79a58') + poly([[59, 33.5], [76, 33.5], [72.5, 29.5], [62.5, 29.5]], '#e3aa6a');
  b += pl('M52 41.2H83M56 36H79M60 31.4H75', O, .6, 'opacity=".5"');
  b += e(67.5, 28.6, 5.2, 2, '#e3aa6a', 1) + c(67.5, 25.6, 1.8, gold(k), 2) + pl('M67.5 24V20', O, .9) + poly([[67.5, 20], [72, 21.5], [67.5, 23]], OR, 2);
  b += archWin(63.5, 48, 8, 10, '#3a1a0c') + r(53.5, 47, 4, 11, '#b97a3d', 0) + r(77.5, 47, 4, 11, '#b97a3d', 0);
  // main deul
  const deul = 'M26 58V47C26 36 34 28 36.4 15H43.6C46 28 54 36 54 47V58Z';
  b += p(deul, U(k + 'stone'));
  b += p('M40 15H43.6C46 28 54 36 54 47V58H40Z', '#6b3a18', 0, 'opacity=".28"');
  [['M31 57V47C31 38 36 31 38 16', .5], ['M35.5 57V47C35.5 37 38 31 39 16', .5], ['M44.5 57V47C44.5 37 42 31 41.2 16', .5], ['M49 57V47C49 38 44 31 42.4 16', .5]].forEach(q => b += pl(q[0], O, .6, 'opacity=".55"'));
  [[47, 26, 54], [39.5, 28.5, 51.5], [32, 31, 49], [25.5, 33.5, 46.5], [19, 35.3, 44.7]].forEach(q => b += ln(q[1], q[0], q[2], q[0], O, .9, 'opacity=".7"'));
  b += archWin(36.5, 49, 7, 9, '#3a1a0c') + c(40, 41, 2.2, '#3a1a0c', 0) + c(40, 41, 1.2, GD, 0);
  b += pl(deul, O, 1.2);
  // crown
  b += e(40, 14.4, 7.2, 2.7, '#e3aa6a') + pl('M34.4 14.6V13.4M37 15.2V13.4M40 15.5V13.4M43 15.2V13.4M45.6 14.6V13.4', O, .6);
  b += e(40, 10.6, 3.6, 1.9, '#d79a58') + c(40, 7.6, 2, gold(k), 2) + pl('M40 5.6V2', O, 1) + poly([[40, 2], [44, 3.2], [40, 4.4]], '#e63946', 2);
  // trees front
  b += palm(90, 62, 22, -3, .9) + palm(95, 64, 16, 2, .7) + palm(30, 66, 8, 2, .5, '#2a6a30');
  b += p('M0 62C20 59 40 63 60 61S90 62 100 60V70H0Z', '#4f8a3a', 0) + pl('M18 70C28 63 36 61 44 59', '#e8c98a', 3);
  return { top: '#ffa45c', bot: '#ffeabf', defs: lg(k + 'stone', [[0, '#e3aa6a'], [1, '#b9763a']], 0, 0, 1, 0), body: b };
};

T.ashoka = k => {
  let b = '';
  for (let i = 0; i < 14; i++) b += star4((i * 37 + 9) % 94 + 3, (i * 23 + 6) % 40 + 4, 1 + (i % 3) * .5, '#f3d77a', 'opacity=".75"');
  b += `<g transform="translate(6 4) scale(.88)">`;
  b += c(50, 25, 27, U(k + 'glow'), 0);
  b += c(50, 25, 18.5, 'none', 0, 'stroke="#8f6a12" stroke-width="3.6"') + c(50, 25, 18.5, 'none', 0, 'stroke="#d4af37" stroke-width="2.6"') + c(50, 25, 17.6, 'none', 0, 'stroke="#fbe9a0" stroke-width=".6"');
  for (let i = 0; i < 24; i++) {
    const a = i * Math.PI / 12, cs = Math.cos(a), sn = Math.sin(a);
    b += ln(50 + cs * 4, 25 + sn * 4, 50 + cs * 17, 25 + sn * 17, '#d4af37', 1);
    b += c(50 + cs * 15.4 + Math.cos(a + .13) * 1.6, 25 + sn * 15.4 + Math.sin(a + .13) * 1.6, .01, 'none', 0);
  }
  b += c(50, 25, 3.6, gold(k), 1) + c(50, 25, 1.2, IN, 0);
  for (let i = 0; i < 24; i++) { const a = (i + .5) * Math.PI / 12; b += c(50 + Math.cos(a) * 20.5, 25 + Math.sin(a) * 20.5, .6, '#fbe9a0', 0); }
  b += `</g>`;
  b += `<g transform="translate(10 14) scale(.8)">`;
  // capital
  b += p('M42 54C44 50 46 49 50 49C54 49 56 50 58 54Z', gold(k)) + r(46.4, 53, 7.2, 9, gold(k));
  b += r(36, 43.5, 28, 5.5, gold(k)) + c(40, 46.2, 1.6, IN, 0) + c(50, 46.2, 1.6, IN, 0) + c(60, 46.2, 1.6, IN, 0) + pl('M44 46.2H46.4M53.6 46.2H56', IN, .8);
  const lion = (x, fl) => {
    let o = p(`M${x - 5} 43.5C${x - 6} 35 ${x - 3} 32 ${x} 32C${x + 3} 32 ${x + 6} 35 ${x + 5} 43.5Z`, gold(k));
    o += poly([[x, 25.2], [x + 2, 26.7], [x + 4.2, 26.2], [x + 4.6, 28.4], [x + 6.4, 29.8], [x + 5, 31.6], [x + 5.4, 33.6], [x + 3, 34], [x + 1.6, 35.8], [x, 34.8], [x - 1.6, 35.8], [x - 3, 34], [x - 5.4, 33.6], [x - 5, 31.6], [x - 6.4, 29.8], [x - 4.6, 28.4], [x - 4.2, 26.2], [x - 2, 26.7]], '#e6c25a', 2);
    o += c(x, 30.4, 3.4, gold(k), 2) + c(x - 1.2, 29.6, .6, O, 0) + c(x + 1.2, 29.6, .6, O, 0) + p(`M${x - .8} 31.4H${x + .8}L${x} 32.6Z`, O, 0);
    return o;
  };
  b += lion(38, 0) + lion(62, 0) + lion(50, 1);
  b += r(41, 62, 18, 3.4, '#b8941f') + r(37, 64.8, 26, 4, '#8f6a12');
  b += `</g>`;
  return { top: '#0b1642', bot: '#2c4a9a', defs: rg(k + 'glow', [[0, '#ffe89a', .55], [.7, '#ffbe0b', .15], [1, '#ffbe0b', 0]]), body: b };
};

T.kamakhya = k => {
  let b = '';
  b += c(78, 15, 8, '#fff3b0', 0, 'opacity=".6"') + c(78, 15, 4.5, '#fffbe0', 0);
  b += hill(42, 10, '#6bb7a5', 0) + hill(50, 8, '#4a9a85', 0);
  // bamboo
  const bam = (x, h, lean) => {
    let o = '';
    o += pl(`M${x} 66Q${x + lean * .3} ${66 - h / 2} ${x + lean} ${66 - h}`, O, 3.6) + pl(`M${x} 66Q${x + lean * .3} ${66 - h / 2} ${x + lean} ${66 - h}`, '#7cb342', 2.2);
    for (let i = 1; i < 6; i++) { const t = i / 6; o += ln(x + lean * t * t - 1.8, 66 - h * t, x + lean * t * t + 1.8, 66 - h * t, '#33691e', .9); }
    [[-8, -2], [8, -3], [-6, -7], [7, -8]].forEach(q => { o += `<path d="M${x + lean} ${66 - h + 1}q${q[0] * .6} ${q[1] - 4} ${q[0]} ${q[1]}q${-q[0] * .3} 4 ${-q[0]} ${-q[1] + 1}z" fill="#8bc34a" stroke="${O}" stroke-width=".6"/>`; });
    return o;
  };
  b += bam(7, 52, 3) + bam(13, 44, -2) + bam(93, 54, -3) + bam(87, 44, 2);
  // platform & wall
  b += r(20, 55, 60, 4, '#b57a45') + r(24, 51.5, 52, 4, '#d29559');
  b += r(26, 42, 48, 10, '#f7e1b0') + r(26, 42, 48, 2.2, '#e0b158', 0);
  [[30, 5], [66, 5]].forEach(q => b += archWin(q[0], 45, q[1], 7, '#6b3a18'));
  // side domes
  const sd = (cx) => { const pr = profile(cx, 42, 17, 8, 2.3); return p(pr.d, U(k + 'dome')) + finial(cx, 25, 4); };
  b += sd(33) + sd(67);
  // main dome
  const pr = profile(50, 43, 33, 14.5, 2.2, 26);
  b += p(pr.d, U(k + 'dome'));
  for (let i = 1; i < 8; i++) { const t = i / 8.6, w = pr.w(t); b += pl(`M${n2(50 - w)} ${n2(43 - 33 * t)}Q50 ${n2(43 - 33 * t + 4)} ${n2(50 + w)} ${n2(43 - 33 * t)}`, '#ffc27a', .9, 'opacity=".75"'); }
  b += p(pr.d, '#000', 0, 'opacity="0" fill-opacity="0"') + pl(pr.d, O, 1.2);
  b += pl('M45 40C44 28 46 18 49 12', '#ffd9a8', 1, 'opacity=".6"');
  b += e(50, 11, 4, 1.8, gold(k), 1) + c(50, 8.6, 2, gold(k), 2) + pl('M50 6.6V3', GD, 1.2) + poly([[50, 3], [54, 4.2], [50, 5.4]], '#e63946', 2);
  b += archWin(44.5, 44, 11, 8, '#4a2410');
  b += palm(95, 66, 28, -4, .9) + p('M0 64C25 61 50 65 75 62S95 63 100 62V70H0Z', '#5a9a3a', 0);
  return { top: '#8ed8c8', bot: '#fff1c4', defs: lg(k + 'dome', [[0, '#f26b3a'], [.55, '#d94a22'], [1, '#9c2a18']], 0, 0, 1, 0), body: b };
};

T.gst = k => {
  let b = '';
  b += c(50, 36, 30, '#5eead4', 0, 'opacity=".22"');
  // paper
  b += `<g transform="rotate(-5 50 36)">`;
  b += r(26, 11, 48, 50, U(k + 'paper'));
  for (let i = 0; i < 6; i++) b += ln(31, 40 + i * 3.6, 69, 40 + i * 3.6, '#b9a27a', .6);
  b += ln(40, 38, 40, 58, '#c1121f', .6) + ln(41.6, 38, 41.6, 58, '#c1121f', .5) + ln(60, 38, 60, 58, '#c1121f', .5);
  b += r(25, 7, 50, 8, U(k + 'roll')) + e(25, 11, 2.4, 4, '#c7a56b', 1) + e(75, 11, 2.4, 4, '#c7a56b', 1) + e(25, 11, 1, 2, '#7a5230', 0) + e(75, 11, 2.4 * .4, 2, '#7a5230', 0);
  b += r(25, 56, 50, 7, U(k + 'roll')) + e(25, 59.5, 2.4, 4, '#c7a56b', 1) + e(75, 59.5, 2.4, 4, '#c7a56b', 1);
  b += c(50, 27, 11.5, '#fff7de', 2) + c(50, 27, 11.5, 'none', 0, 'stroke="#d4af37" stroke-width="1.2"') + rupee(44, 19, .62, '#7f1118', 2.6);
  b += pl('M31 18H39M31 21H37M61 18H69M63 21H69', '#b9a27a', .8);
  b += `</g>`;
  // stamp
  b += `<g transform="translate(72 52) rotate(-14)">${c(0, 0, 10, '#d62828', 0, 'opacity=".9"')}${c(0, 0, 10, 'none', 0, 'stroke="#fbf1dc" stroke-width=".8" stroke-dasharray="1.6 1.2"')}${c(0, 0, 7, 'none', 0, 'stroke="#fbf1dc" stroke-width=".9"')}${p('M-3.4 .2L-1 3L4 -3.2', 'none', 0, 'stroke="#fbf1dc" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"')}</g>`;
  // coins
  for (let i = 0; i < 4; i++) b += e(16, 61 - i * 3.2, 7.5, 2.8, gold(k), 1) + e(16, 59.6 - i * 3.2, 7.5, 2.8, '#f2d570', 1);
  b += e(16, 46.6, 7.5, 2.8, gold(k), 1) + pl('M12.5 46.4H19.5', '#8f6a12', .8);
  // percent badge
  b += c(86, 22, 7.5, '#ffbe0b', 1) + c(83.6, 19.8, 1.5, O, 0) + c(88.4, 24.2, 1.5, O, 0) + ln(83, 25, 89, 19, O, 1.2);
  b += star4(10, 14, 3, '#fff3b0') + star4(90, 46, 2.2, '#fff3b0');
  return { top: '#12a79a', bot: '#0a5a58', defs: lg(k + 'paper', [[0, '#fff8e5'], [1, '#f1e0b5']], 0, 0, 1, 1) + lg(k + 'roll', [[0, '#f4e3b5'], [.5, '#fff6dc'], [1, '#c7a56b']]), body: b };
};

T.howrah = k => {
  let b = '';
  b += c(24, 40, 14, '#fff0b8', 0, 'opacity=".5"') + c(24, 40, 8, '#ffe28a', 0);
  b += cloud(70, 10, .9, '#ffd2c2', .7) + cloud(30, 17, .7, '#ffb9a0', .7) + bird(80, 20, 1) + bird(86, 16, .8);
  // skyline far shore
  b += `<path d="M0 46V43H6V40H11V44H18V42H26V45H100V46Z" fill="#6a4a78" opacity=".6"/>`;
  // water
  b += r(0, 46, 100, 24, U(k + 'water'), 0);
  for (let i = 0; i < 8; i++) b += pl(`M${6 + i * 12} ${50 + (i % 3) * 5}h${7 + (i % 2) * 4}`, '#ffd29a', .8, 'opacity=".6"');
  b += e(24, 56, 10, 1.4, '#fff0b8', 0, 'opacity=".5"');
  // bridge truss
  const prof = [[7, 44], [31, 14], [50, 27], [69, 14], [93, 44]];
  const yAt = x => { for (let i = 0; i < prof.length - 1; i++) { const a = prof[i], bb = prof[i + 1]; if (x >= a[0] && x <= bb[0]) return a[1] + (bb[1] - a[1]) * (x - a[0]) / (bb[0] - a[0]); } return 44; };
  const top = prof.map(q => q.join(',')).join(' ');
  b += `<polygon points="${top} 93,44 7,44" fill="#4d4678"${SW}/>`;
  b += `<polygon points="${top} 93,44 7,44" fill="url(#${k}lat)" opacity=".5"/>`;
  let tl = '';
  for (let x = 7; x < 93; x += 3.6) {
    tl += ln(x, 44, x, yAt(x), '#201838', .7);
    const x2 = Math.min(93, x + 3.6); tl += ln(x, 44, x2, yAt(x2), '#201838', .55);
  }
  b += tl;
  b += pl(`M${prof.map(q => q.join(' ')).join('L')}`, '#2a2145', 2) + pl(`M${prof.map(q => q.join(' ')).join('L')}`, '#8c80b8', .7, 'transform="translate(0 -.6)"');
  b += r(5, 43.5, 90, 2.8, '#2a2145') + pl('M5 43.6H95', '#8c80b8', .5);
  b += c(31, 14, 1.4, '#ffd166', 0) + c(69, 14, 1.4, '#ffd166', 0) + pl('M31 12V8M69 12V8', O, .9) + poly([[31, 8], [35, 9.2], [31, 10.4]], OR, 2) + poly([[69, 8], [73, 9.2], [69, 10.4]], OR, 2);
  // piers
  b += r(30, 46, 3, 8, '#2a2145', 0) + r(67.5, 46, 3, 8, '#2a2145', 0);
  // train
  const cols = ['#c1121f', '#f1e4c3', '#c1121f', '#f1e4c3'];
  for (let i = 0; i < 4; i++) { b += r(16 + i * 15.6, 38, 15, 6.4, cols[i], 2) + r(18 + i * 15.6, 39.6, 3, 2.4, '#7ec8e3', 0) + r(23 + i * 15.6, 39.6, 3, 2.4, '#7ec8e3', 0) + r(28 + i * 15.6, 39.6, 3, 2.4, '#7ec8e3', 0); }
  b += poly([[78.4, 38], [84, 38], [85.5, 44.4], [78.4, 44.4]], '#1b3b8a', 2) + r(80, 39.4, 3, 2.4, '#ffd166', 0);
  b += ln(16, 38, 78, 38, '#2a2145', .6);
  return { top: '#5a3b8a', bot: '#ffb36b', defs: lg(k + 'water', [[0, '#e8825f'], [1, '#4a2f6e']]) + lg(k + 'lat', [[0, '#ffd29a', .0], [1, '#ffd29a', .6]]), body: b };
};

T.hawamahal = k => {
  let b = '';
  b += cloud(18, 14, 1, '#fff', .85) + cloud(78, 10, .8, '#fff', .8) + bird(60, 10, 1) + bird(68, 14, .8);
  b += r(0, 61, 100, 9, '#d8b27a', 0) + p('M0 62H100', 'none', 0, 'stroke="#b88a4c" stroke-width=".8"');
  const tiers = [[10, 52, 62, 60], [14, 42, 56, 52], [20, 33, 46, 42], [27, 25, 34, 33], [35, 18, 22, 25]];
  // tiers: [xLeftOffset(y-lvl), yTop, width, yBottom] using width explicit
  const rows = [{ y: 51, h: 10, x: 14, w: 72, n: 9 }, { y: 41.5, h: 9.5, x: 19, w: 62, n: 8 }, { y: 32.5, h: 9, x: 25, w: 50, n: 6 }, { y: 24.5, h: 8, x: 31, w: 38, n: 5 }, { y: 17.5, h: 7, x: 38, w: 24, n: 3 }];
  rows.forEach((rw, i) => {
    b += r(rw.x, rw.y, rw.w, rw.h, U(k + 'pink'));
    b += r(rw.x - 1.4, rw.y - 1.6, rw.w + 2.8, 2.4, '#fbe1d0', 1);
    const cw = rw.w / rw.n;
    for (let j = 0; j < rw.n; j++) {
      const wx = rw.x + j * cw + cw * .22, ww = cw * .56, wy = rw.y + 1.8, wh = rw.h - 3.2;
      b += p(`M${n2(wx)} ${n2(wy + wh)}V${n2(wy + ww / 2)}A${n2(ww / 2)} ${n2(ww / 2)} 0 0 1 ${n2(wx + ww)} ${n2(wy + ww / 2)}V${n2(wy + wh)}Z`, '#6d1f2a', 2);
      b += p(`M${n2(wx + ww * .2)} ${n2(wy + wh)}V${n2(wy + ww / 2)}A${n2(ww * .3)} ${n2(ww * .3)} 0 0 1 ${n2(wx + ww * .8)} ${n2(wy + ww / 2)}V${n2(wy + wh)}Z`, '#ffcf5c', 0, 'opacity=".55"');
    }
    if (i < 4) { const nx = [rw.x, rw.x + rw.w]; nx.forEach(xx => { b += r(xx - 1.8, rw.y - 4.6, 3.6, 4.6, '#e07a73', 2) + domeR(xx, rw.y - 4.6, 2.4, 3, '#fbe1d0', 2); }); }
  });
  // top cupolas
  b += r(40, 12, 20, 6, U(k + 'pink')) + domeR(50, 12, 6, 6, '#fbe1d0', 1) + finial(50, 9.4, 4);
  b += domeR(41, 17.5, 3, 4, '#fbe1d0', 2) + domeR(59, 17.5, 3, 4, '#fbe1d0', 2);
  // centre bay
  b += r(44, 43, 12, 18, '#f6b2a3', 1) + archWin(46.5, 50, 7, 11, '#6d1f2a', 2) + r(44, 41, 12, 2, '#fbe1d0', 1);
  b += pl('M14 61H86', O, 1.2);
  b += poly([[50, 3.4], [54, 4.6], [50, 5.8]], OR, 2);
  b += p('M0 63H100V70H0Z', '#c9a06a', 0, 'opacity=".6"');
  return { top: '#4eb1d8', bot: '#d9f2f4', defs: lg(k + 'pink', [[0, '#f3a496'], [1, '#d9625e']]), body: b };
};

/* --- the golden bull silhouette (shared with tokens) --- */
function bullShape(k, tf) {
  const limb = (pts, w) => { const d = 'M' + pts.map(q => q.join(' ')).join('L'); return pl(d, O, w + 2.2) + pl(d, '#c9992a', w); };
  let o = `<g transform="${tf}">`;
  o += pl('M5 15C-3 13 -3 5 3 2', O, 3) + pl('M5 15C-3 13 -3 5 3 2', '#d4af37', 1.2) + c(3, 2, 2.2, '#8f6a12', 2);
  o += limb([[12, 27], [7, 35], [1, 39.5]], 4.2) + limb([[17, 28], [20, 36], [22, 43.5]], 4.2);
  o += limb([[36, 29], [45, 35], [52, 39]], 4.2) + limb([[32, 30], [34, 37.5], [30, 44]], 4.2);
  o += p('M5 17C8 10 18 9 25 8C30 3 38 3 42 9C46 10 51 12 54 16L58.5 19.5C60.5 22 59.5 26.5 55 27L50.5 26.2C47.5 29.5 44.5 29.8 42 27.4C40.5 31 38.5 32.6 34 32.5L18 30.5C10 28 5 24 5 17Z', U(k + 'bull'));
  o += p('M42 9C46 10 51 12 54 16L58.5 19.5C60.5 22 59.5 26.5 55 27L50.5 26.2C47.5 29.5 44.5 29.8 42 27.4C45 23 44 14 42 9Z', '#8f6a12', 0, 'opacity=".28"');
  o += pl('M9 15C14 10 24 10 30 6', '#fff3b0', 1.1, 'opacity=".9"') + pl('M30 6C34 3.6 38 4.2 40.4 7', '#fff3b0', 1, 'opacity=".8"');
  o += p('M53 14.5C50.5 8 55.5 4 61 5.5C57.5 6.5 56.5 10.5 56.8 15Z', IV, 1) + p('M47 12.5C44 7 46 3.5 50 3C48.5 5 48.6 9 49.5 13Z', '#f2e4c0', 2);
  o += p('M45 11L40.5 8.5L43.2 14.5Z', '#d4af37', 2) + c(52.4, 18.6, 1.2, '#c1121f', 0) + c(52.7, 18.4, .45, '#fff', 0);
  o += c(59.4, 22.2, 1.7, '#8f6a12', 2) + pl('M54.4 25.6Q57 26.4 59 24.8', '#8f6a12', .8);
  o += pl('M17 31.5C12 28 9 22 9.6 17.6', '#fff3b0', .8, 'opacity=".6"');
  o += '</g>';
  return o;
}
const bullGrad = k => lg(k + 'bull', [[0, '#ffe98a'], [.45, '#e8bd3a'], [1, '#a47a14']], 0, 0, .4, 1);

T.bull = k => {
  let b = '';
  for (let i = 0; i < 9; i++) { const h = 8 + (i * 5) % 16 + i * 2, x = 7 + i * 10; b += r(x, 66 - h, 5, h, i % 3 === 2 ? '#e63946' : '#ffd166', 0, 'opacity=".16"') + ln(x + 2.5, 66 - h - 3, x + 2.5, 66, '#ffd166', .6, 'opacity=".2"'); }
  b += pl('M8 60L22 49L30 53L44 38L53 43L72 24L88 11', '#ffe98a', 4.4, 'opacity=".25"') + pl('M8 60L22 49L30 53L44 38L53 43L72 24L88 11', '#ffbe0b', 2.2) + pl('M8 60L22 49L30 53L44 38L53 43L72 24L88 11', '#fff3b0', .6);
  b += poly([[93, 8.4], [82, 9.4], [89.6, 18]], '#ffbe0b', 1);
  [[22, 49], [30, 53], [44, 38], [53, 43], [72, 24]].forEach(q => b += c(q[0], q[1], 1.5, IV, 2));
  b += p('M0 70V66Q50 61 100 66V70Z', '#4a0710', 0) + pl('M0 66Q50 61 100 66', GD, .8);
  b += e(44, 61, 28, 3, '#000', 0, 'opacity=".3"');
  b += bullShape(k, 'translate(16 18) scale(1.02)');
  b += star4(14, 14, 3, '#fff3b0') + star4(34, 8, 2, '#fff3b0') + star4(92, 36, 2.4, '#fff3b0');
  return { top: '#4a0710', bot: '#b01a24', defs: bullGrad(k), body: b };
};

T.goldentemple = k => {
  const structure = () => {
    let o = '';
    o += r(30, 34, 40, 8, '#f6ecd4', 1) + archWin(34, 36, 4, 6, '#6b4a2a') + archWin(42, 36, 4, 6, '#6b4a2a') + archWin(54, 36, 4, 6, '#6b4a2a') + archWin(62, 36, 4, 6, '#6b4a2a');
    o += r(33, 24.5, 34, 9.5, gold(k), 1) + winGrid(36, 27, 28, 4.2, 7, 1, '#7a5214', 1.2);
    [34.5, 65.5].forEach(x => { o += r(x - 2, 20, 4, 4.8, gold(k), 2) + domeR(x, 20, 2.6, 3.4, gold(k), 2) + finial(x, 16, 2.2); });
    [41, 59].forEach(x => { o += domeR(x, 24.5, 2.2, 2.8, gold(k), 2); });
    o += pl('M40 24.5C40 12 60 12 60 24.5', O, 0);
    o += p('M39.5 24.5C39 16 44 11 50 11C56 11 61 16 60.5 24.5Z', U(k + 'dome'));
    o += pl('M45 24C44 17 46 13 48.6 11.5M50 24V11M55 24C56 17 54 13 51.4 11.5', '#8f6a12', .6, 'opacity=".8"');
    o += pl('M43 15C44.5 13 46.5 12 48 11.8', '#fff3b0', 1, 'opacity=".9"');
    o += p('M39.5 24.5H60.5L61 22.5Q50 20 39 22.5Z', gold(k), 2);
    o += finial(50, 11, 5.5) + p('M47.5 9.5L50 7.4L52.5 9.5L50 11.5Z', '#fbe9a0', 0);
    return o;
  };
  let b = '';
  b += c(18, 15, 10, '#fff3b0', 0, 'opacity=".4"') + c(18, 15, 5, '#fffbe0', 0);
  b += cloud(66, 12, .9, '#ffe3b0', .8) + cloud(40, 8, .6, '#ffd7a0', .7) + bird(80, 18, 1);
  b += `<path d="M0 42C12 36 20 40 30 38V43H0Z M70 38C80 40 88 36 100 41V43H70Z" fill="#2c6a58" stroke="none"/>`;
  b += r(0, 42, 100, 28, U(k + 'water'), 0);
  b += `<g transform="translate(0 84) scale(1 -1)" opacity=".38">${structure()}</g>`;
  b += r(0, 42, 100, 28, U(k + 'wfade'), 0);
  for (let i = 0; i < 9; i++) b += pl(`M${6 + i * 11} ${48 + (i * 5) % 14}h${6 + (i % 3) * 3}`, '#cfe9f5', .7, 'opacity=".55"');
  b += structure();
  b += r(0, 40, 31, 3.2, '#f6ecd4', 1) + pl('M0 41.4H30', '#d9c9a0', .6);
  b += c(10, 40, 1, GD, 0) + c(20, 40, 1, GD, 0);
  b += pl('M0 43.4H100', '#1c4a6a', .8, 'opacity=".5"');
  return { top: '#10316b', bot: '#f4b068', defs: lg(k + 'water', [[0, '#e49a62'], [.3, '#2b6c92'], [1, '#0c2f56']]) + lg(k + 'wfade', [[0, '#0c2f56', 0], [1, '#0c2f56', .5]]) + lg(k + 'dome', [[0, '#ffe98a'], [.5, '#d4af37'], [1, '#9a7414']], 0, 0, 1, 1), body: b };
};

T.tajmahal = k => {
  const taj = () => {
    let o = '';
    // platform
    o += r(8, 38, 84, 5, '#f1e7cf', 1);
    // minarets
    [[14, 1], [24, 1], [76, 1], [86, 1]].forEach(q => {
      const x = q[0]; o += r(x - 1.6, 17, 3.2, 21, '#fffaf0', 1) + r(x - 1.9, 24, 3.8, .9, '#d9ccaa', 0) + r(x - 1.9, 31, 3.8, .9, '#d9ccaa', 0)
        + r(x - 2.3, 15, 4.6, 2.2, '#fffaf0', 1) + domeR(x, 15, 2.1, 3.3, '#fffaf0', 1) + ln(x, 11.7, x, 9.6, GD, .8);
    });
    // main block
    o += r(35, 25, 30, 13, '#fffaf0', 1) + r(35, 25, 30, 13, '#cdbf9c', 0, 'opacity=".0"');
    o += r(55, 25, 10, 13, '#d9ccaa', 0, 'opacity=".5"');
    o += p('M43.4 38V30C43.4 26 46 24 50 21.4C54 24 56.6 26 56.6 30V38Z', '#c9bc9a', 1);
    o += p('M45.4 38V31C45.4 28 47.4 26.6 50 25C52.6 26.6 54.6 28 54.6 31V38Z', '#2a6f78', 0);
    [37.5, 60].forEach(x => o += p(`M${x} 38V31C${x} 28 ${x + 2.5} 28 ${x + 2.5} 31V38Z`, '#bdb08c', 2));
    // chhatris
    [[38.5], [61.5]].forEach(q => { o += r(q[0] - 2.6, 20.5, 5.2, 4.6, '#fffaf0', 2) + domeR(q[0], 20.5, 3, 4, '#fffaf0', 1) + ln(q[0], 16.6, q[0], 14.4, GD, .8); });
    // main dome
    o += r(43.6, 19.6, 12.8, 5, '#fffaf0', 1);
    o += onion(50, 20, 8.6, 16, U(k + 'dome'), 1);
    o += pl('M45 16C46 13 48 11 49.4 9.6', '#fff', 1, 'opacity=".9"');
    o += p('M50 20C55 19 59 16 58 20Z', '#cdbf9c', 0, 'opacity="0"');
    o += ln(50, 5, 50, 1.6, GD, 1) + c(50, 3.4, 1, GD, 0) + c(50, 6.2, 1.1, GD, 0);
    return o;
  };
  let b = '';
  b += c(80, 14, 11, '#fff', 0, 'opacity=".4"') + cloud(20, 14, 1, '#fff', .9) + cloud(70, 8, .7, '#fff', .9) + bird(56, 12, 1) + bird(10, 28, .8);
  b += r(0, 43, 100, 27, '#6fae52', 0);
  b += poly([[34, 44], [66, 44], [80, 70], [20, 70]], U(k + 'pool'), 1);
  b += `<g transform="translate(0 86) scale(1 -1)" opacity=".28" clip-path="url(#${k}pclip)">${taj()}</g>`;
  b += pl('M50 44L50 70', '#fff', .5, 'opacity=".5"') + pl('M44 48H56M41 55H59M37 64H63', '#fff', .6, 'opacity=".45"');
  b += taj();
  b += cypress(26, 66, 4, 18) + cypress(74, 66, 4, 18) + cypress(10, 58, 3, 12, '#2a7a45') + cypress(90, 58, 3, 12, '#2a7a45');
  b += pl('M20 70L34 44M80 70L66 44', '#f6ecd4', 1.4, 'opacity=".9"');
  return { top: '#7cc5ea', bot: '#ffe2c4', defs: lg(k + 'pool', [[0, '#cfeef7'], [1, '#6cb7d6']]) + lg(k + 'dome', [[0, '#ffffff'], [.6, '#fff6e0'], [1, '#d6c8a4']], 0, 0, 1, 1) + `<clipPath id="${k}pclip"><polygon points="34,44 66,44 80,70 20,70"/></clipPath>`, body: b };
};

/* ====================== TILES B ====================== */
const bolt = (x, y, s, f) => `<path transform="translate(${x} ${y}) scale(${s})" d="M6 0L-6 14H-1L-5 26L8 10H3Z" fill="${f || '#ffe14d'}" stroke="${O}" stroke-width="${n2(1.1 / s)}" stroke-linejoin="round"/>`;

function pylon(x, y, h, w, col) {
  // y = ground, h = height, w = base half-width
  const top = y - h, cols = col || '#2a1630';
  let o = '';
  o += `<path d="M${x - w} ${y}L${x - w * .22} ${top + h * .32}L${x - w * .14} ${top + h * .06}L${x} ${top}L${x + w * .14} ${top + h * .06}L${x + w * .22} ${top + h * .32}L${x + w} ${y}" fill="none" stroke="${cols}" stroke-width="1.5" stroke-linejoin="round"/>`;
  for (let i = 1; i < 7; i++) {
    const t = i / 7, yy = y - h * t * .68, ww = w * (1 - t * .78);
    o += ln(x - ww, yy, x + ww, yy, cols, .8);
    const t2 = (i + 1) / 7, y2 = y - h * t2 * .68, w2 = w * (1 - t2 * .78);
    o += ln(x - ww, yy, x + w2, y2, cols, .6) + ln(x + ww, yy, x - w2, y2, cols, .6);
  }
  o += ln(x - w * .9, top + h * .3, x + w * .9, top + h * .3, cols, 1.5) + ln(x - w * .7, top + h * .12, x + w * .7, top + h * .12, cols, 1.5);
  return { svg: o, pts: [[x - w * .9, top + h * .3], [x + w * .9, top + h * .3], [x - w * .7, top + h * .12], [x + w * .7, top + h * .12]] };
}

T.power = k => {
  let b = '';
  b += c(50, 40, 28, '#fff0a8', 0, 'opacity=".5"') + c(50, 40, 18, '#ffd166', 0) + c(50, 40, 13, '#fff3b0', 0);
  b += cloud(18, 16, 1, '#ff9a8a', .7) + cloud(80, 22, .9, '#ff7aa0', .7) + cloud(60, 10, .6, '#ffb59a', .6);
  b += `<path d="M0 54C20 46 30 52 50 48S85 44 100 50V70H0Z" fill="#4a1c3d"/>`;
  const a = pylon(24, 60, 46, 10), bb = pylon(78, 56, 34, 7.5);
  b += `<path d="M${a.pts[1][0]} ${a.pts[1][1]}Q51 ${a.pts[1][1] + 8} ${bb.pts[0][0]} ${bb.pts[0][1]}M${a.pts[3][0]} ${a.pts[3][1]}Q51 ${a.pts[3][1] + 8} ${bb.pts[2][0]} ${bb.pts[2][1]}M${a.pts[0][0]} ${a.pts[0][1]}Q10 ${a.pts[0][1] + 6} -4 ${a.pts[0][1] + 8}M${bb.pts[1][0]} ${bb.pts[1][1]}Q96 ${bb.pts[1][1] + 6} 104 ${bb.pts[1][1] + 10}" fill="none" stroke="#2a1630" stroke-width=".8"/>`;
  b += a.svg + bb.svg;
  b += `<path d="M0 60C25 56 40 62 60 58S90 58 100 60V70H0Z" fill="#2a1630"/>`;
  b += c(50, 46, 14, '#ffe14d', 0, 'opacity=".25"') + bolt(48, 28, 1.05) + star4(36, 24, 3, '#fff6a0') + star4(66, 34, 2.4, '#fff6a0');
  return { top: '#4a2a8a', bot: '#ff8a4c', defs: '', body: b };
};

T.kochi = k => {
  let b = '';
  b += c(62, 38, 17, '#fff0a8', 0, 'opacity=".45"') + c(62, 38, 10, '#ffe28a', 0) + c(62, 38, 6.4, '#fffbe0', 0);
  b += cloud(18, 12, 1, '#ffb9a0', .7) + cloud(80, 12, .8, '#ffa0a0', .7) + bird(30, 22, 1) + bird(38, 26, .8) + bird(84, 24, .9);
  b += r(0, 40, 100, 30, U(k + 'sea'), 0);
  b += `<path d="M0 40H100" stroke="#fff0c0" stroke-width=".6" opacity=".6"/>` + e(62, 50, 5, 9, '#ffd98a', 0, 'opacity=".35"');
  for (let i = 0; i < 9; i++) b += pl(`M${4 + i * 11} ${44 + (i * 7) % 20}h${5 + (i % 3) * 3}`, '#ffe9b8', .7, 'opacity=".55"');
  // far shore palms
  b += `<path d="M0 40V38C8 36 14 38 22 37V40Z" fill="#2c3a2a"/>` + palm(8, 40, 14, 2, .6, '#26402a') + palm(90, 40, 12, -2, .55, '#26402a');
  // Chinese fishing nets (silhouettes)
  const NC = '#2d1230';
  const net = (x, y, sc, op) => {
    let o = `<g transform="translate(${x} ${y}) scale(${sc})" opacity="${op}">`;
    // A-frame legs and boom
    o += pl('M0 30L10 4L20 30', NC, 2.4) + pl('M6 18H14', NC, 1.2);
    o += pl('M-14 -8L10 4L44 19', NC, 2.2);
    o += pl('M-14 -8L-14 24', NC, .8) + c(-14, 25.5, 2, NC, 0);
    // net lattice (parallelogram lying just above water)
    o += poly([[26, 33], [52, 33], [58, 40], [32, 40]], NC, 0, 'opacity=".55"');
    for (let i = 0; i <= 6; i++) o += ln(26 + i * 4.3, 33, 32 + i * 4.3, 40, '#ff9a6a', .45, 'opacity=".7"');
    for (let i = 0; i <= 3; i++) o += ln(26 + i * 2, 33 + i * 2.33, 52 + i * 2, 33 + i * 2.33, '#ff9a6a', .45, 'opacity=".7"');
    o += pl('M26 33H52L58 40H32Z', NC, 1.1);
    o += ln(44, 19, 26, 33, NC, .7) + ln(44, 19, 52, 33, NC, .7) + ln(44, 19, 32, 40, NC, .7) + ln(44, 19, 58, 40, NC, .7);
    o += c(44, 19, 1.6, NC, 0) + pl('M10 4V-3', NC, 1) ;
    return o + '</g>';
  };
  b += net(58, 24, .42, .8);
  b += net(19, 17, .78, 1);
  b += `<path d="M0 54C8 50 16 50 24 53V56H0Z" fill="#2d1230"/>`;
  // boat
  b += `<g transform="translate(78 57) scale(.85)"><path d="M-14 0C-8 6 8 6 14 -2L16 -5C8 -2 -8 -2 -16 -5Z" fill="#7a3d1c" stroke="${O}" stroke-width="1" stroke-linejoin="round"/><path d="M-8 -3L-6 -10H6L8 -3Z" fill="#f4d58d" stroke="${O}" stroke-width=".9" stroke-linejoin="round"/><path d="M-9 -10Q0 -16 9 -10Z" fill="#c1121f" stroke="${O}" stroke-width=".9" stroke-linejoin="round"/><path d="M-14 0C-8 6 8 6 14 -2" fill="none" stroke="#e5a14a" stroke-width=".8"/></g>`;
  b += pl('M62 70L62 66M60 68h4', '#ffd98a', .5, 'opacity="0"');
  return { top: '#6a2f78', bot: '#ffa75a', defs: lg(k + 'sea', [[0, '#f7945a'], [.4, '#a64a6a'], [1, '#3a2152']]), body: b };
};

T.jail = k => {
  let b = '';
  b += c(84, 11, 9, '#cfd8ff', 0, 'opacity=".25"') + c(84, 11, 5.2, '#e8edff', 0) + c(82, 9.6, 1, '#c4cdf0', 0) + c(86, 12.6, 1.3, '#c4cdf0', 0);
  for (let i = 0; i < 10; i++) b += c((i * 29 + 7) % 90 + 4, (i * 13 + 5) % 28 + 4, .6, '#fff', 0, 'opacity=".7"');
  // brick wall
  b += r(0, 24, 100, 46, '#4a2e3a', 0);
  for (let y = 24; y < 70; y += 5) { b += ln(0, y, 100, y, '#2a1822', .6); for (let x = (y / 5 % 2) * 5; x < 100; x += 10) b += ln(x, y, x, y + 5, '#2a1822', .6); }
  b += r(0, 24, 100, 46, U(k + 'vig'), 0);
  b += r(0, 21, 100, 4, '#6a4a58', 1);
  // gate arch
  const arch = 'M27 66V30C27 14 73 14 73 30V66Z';
  b += p('M23 68V29C23 10 77 10 77 29V68Z', '#6a4a58', 1);
  b += p(arch, '#0a0710', 1);
  b += p(arch, U(k + 'glow'), 0);
  // bars
  for (let i = 0; i < 9; i++) { const x = 30 + i * 5; b += ln(x, 66, x, i === 0 || i === 8 ? 31 : (i % 2 ? 22 : 18) - (i === 4 ? 2 : 0) + Math.abs(i - 4) * 1.5, '#1b1a2a', 2.4) + ln(x - .4, 66, x - .4, 26, '#6b6f8f', .6, 'opacity=".7"'); b += poly([[x, 20 + Math.abs(i - 4) * 2.6 + (i % 2 ? 4 : 0)], [x - 1.6, 24 + Math.abs(i - 4) * 2.6 + (i % 2 ? 4 : 0)], [x + 1.6, 24 + Math.abs(i - 4) * 2.6 + (i % 2 ? 4 : 0)]], '#1b1a2a', 0); }
  b += pl('M27 34H73M27 56H73', '#1b1a2a', 2.4) + pl('M27 33.4H73M27 55.4H73', '#6b6f8f', .6);
  b += pl('M30 34C30 24 40 22 50 22C60 22 70 24 70 34', '#1b1a2a', 1.6);
  b += c(50, 34, 4, 'none', 0, 'stroke="#1b1a2a" stroke-width="1.6"');
  b += pl('M34 56C34 48 42 44 50 44C58 44 66 48 66 56', '#1b1a2a', 1.4);
  b += pl('M23 68H77', O, 1.4);
  // chain + padlock
  b += pl('M50 34L50 42', '#8a8fa8', 1.8) + pl('M43 44L57 44', '#8a8fa8', 1.8);
  b += pl('M44.6 46V40.6C44.6 34.4 55.4 34.4 55.4 40.6V46', O, 4.4) + pl('M44.6 46V40.6C44.6 34.4 55.4 34.4 55.4 40.6V46', '#c7ccd8', 2.4);
  b += r(41, 45, 18, 14, U(k + 'lockg'), 1, 'rx="2.4"') + r(42.4, 46.2, 15.2, 2.4, '#ffe98a', 0, 'rx="1" opacity=".7"');
  b += c(50, 51.4, 2.3, '#2a1822', 0) + p('M49 52L48 56.5H52L51 52Z', '#2a1822', 0);
  b += pl('M42.5 48V56', '#fff3b0', .8, 'opacity=".6"');
  b += r(0, 64, 100, 6, '#2a1822', 0, 'opacity=".6"');
  return { top: '#1a1038', bot: '#3a2548', defs: lg(k + 'lockg', [[0, '#f6d96a'], [.5, '#d4af37'], [1, '#8f6a12']], 0, 0, 1, 1) + rg(k + 'vig', [[0, '#000', 0], [1, '#000', .55]], .5, .5, .75) + lg(k + 'glow', [[0, '#5a4aa8', .3], [1, '#2a1a58', 0]]), body: b };
};

T.port = k => {
  let b = '';
  b += c(18, 14, 8, '#fff3b0', 0, 'opacity=".6"') + c(18, 14, 4.6, '#fffbe0', 0) + cloud(64, 12, 1.1, '#fff', .9) + cloud(40, 8, .7, '#fff', .8) + bird(80, 18, 1) + bird(88, 14, .8);
  b += `<path d="M0 36C10 30 22 28 34 34C40 33 44 35 48 36V42H0Z" fill="#4a8a7a"/><path d="M70 40C78 34 90 32 100 38V42H70Z" fill="#3b7468"/>`;
  b += r(0, 40, 100, 30, U(k + 'sea'), 0);
  for (let i = 0; i < 9; i++) b += pl(`M${3 + i * 11} ${54 + (i * 7) % 14}h${5 + (i % 3) * 3}`, '#bfe9f5', .7, 'opacity=".6"');
  // quay
  b += r(0, 56, 38, 14, '#8a8f98', 1) + r(0, 56, 38, 3, '#b0b5bd', 0);
  for (let i = 0; i < 5; i++) b += r(2 + i * 7, 61, 6, 6, ['#c1121f', '#1b66b8', '#e8a317', '#2a9d8f', '#c1121f'][i], 2);
  // ship
  b += poly([[28, 48], [92, 48], [86, 57], [34, 57]], '#162a5a', 1) + poly([[28, 48], [92, 48], [91.2, 50.4], [28.8, 50.4]], '#c1121f', 0);
  const cc = ['#c1121f', '#1b66b8', '#e8a317', '#2a9d8f', '#fb5607', '#6a4aa8'];
  for (let row = 0; row < 3; row++) for (let i = 0; i < 7 - (row === 2 ? 2 : 0); i++) b += r(34 + i * 7.4 + (row === 2 ? 7 : 0), 41 - row * 5.2, 7, 5.2, cc[(i * 2 + row * 3) % 6], 2);
  b += r(78, 35, 9, 13, '#f1e7cf', 1) + r(79.6, 37, 6, 2.2, '#2a6f9a', 0) + r(79.6, 41, 6, 2.2, '#2a6f9a', 0) + r(80, 29, 4, 6, '#f1e7cf', 1) + r(80, 29, 4, 2, '#c1121f', 0);
  // gantry cranes
  const crane = (x, h) => {
    let o = '';
    o += pl(`M${x} 57L${x + 2} ${57 - h}M${x + 12} 57L${x + 10} ${57 - h}`, O, 3) + pl(`M${x} 57L${x + 2} ${57 - h}M${x + 12} 57L${x + 10} ${57 - h}`, '#ffa31a', 1.6);
    o += pl(`M${x - 1} ${57 - h}H${x + 12}`, O, 2.8) + pl(`M${x - 1} ${57 - h}H${x + 12}`, '#ffa31a', 1.4);
    o += pl(`M${x + 2} ${57 - h}L${x + 29} ${57 - h + 6}`, O, 2.8) + pl(`M${x + 2} ${57 - h}L${x + 29} ${57 - h + 6}`, '#ffa31a', 1.4);
    o += pl(`M${x + 6} ${57 - h - 3}L${x + 29} ${57 - h + 6}M${x + 6} ${57 - h - 3}L${x + 2} ${57 - h}`, O, .8);
    o += pl(`M${x + 5} 57V${57 - h * .5}`, '#e07a00', .8);
    o += ln(x + 24, 57 - h + 5, x + 24, 57 - h + 12, O, .7) + r(x + 22, 57 - h + 12, 4, 3, '#c1121f', 2);
    return o;
  };
  b += crane(4, 31);
  b += `<path d="M0 62H38" stroke="${O}" stroke-width="1"/>`;
  return { top: '#4fb0e0', bot: '#cdeef6', defs: lg(k + 'sea', [[0, '#1d86b8'], [1, '#0d4a7c']]), body: b };
};

T.goa = k => {
  let b = '';
  b += cloud(14, 13, 1, '#fff', .95) + cloud(78, 9, .8, '#fff', .9) + bird(60, 12, 1) + bird(66, 17, .8);
  b += r(0, 58, 100, 12, '#7ab648', 0);
  // church
  const wal = U(k + 'wall');
  // staircase zigzag
  b += poly([[22, 66], [78, 66], [74, 62], [26, 62]], '#e8e1d2', 1) + poly([[26, 62], [74, 62], [70, 58.6], [30, 58.6]], '#f4eee0', 1);
  b += pl('M34 66L38 62L42 58.6M66 66L62 62L58 58.6', '#3a6fb0', .8, 'opacity=".6"');
  b += r(32, 31, 36, 28, wal, 1);
  // towers
  [[24, 36], [64, 36]].forEach(t => {
    b += r(t[0], 23, 12, 36, wal, 1) + r(t[0] + 1.6, 27, 8.8, 1.1, '#2b6cb0', 0) + r(t[0] + 1.6, 44, 8.8, 1.1, '#2b6cb0', 0);
    b += archWin(t[0] + 3.4, 29.5, 5.2, 8, '#2c4770', 2) + archWin(t[0] + 3.4, 47, 5.2, 7, '#2c4770', 2);
    b += pl(`M${t[0]} 23H${t[0] + 12}`, '#2b6cb0', 1.2);
    b += onion(t[0] + 6, 23, 6.6, 9, '#f6f2e8', 1) + finial(t[0] + 6, 14.2, 3.4, '#3a6fb0');
    b += ln(t[0] + 6, 9.8, t[0] + 6, 7.6, O, .8) + ln(t[0] + 4.6, 8.8, t[0] + 7.4, 8.8, O, .8);
  });
  // pediment
  b += p('M32 31V28C32 26 40 25 50 20C60 25 68 26 68 28V31Z', '#f6f2e8', 1) + c(50, 26.6, 2.4, '#2c4770', 2) + c(50, 26.6, 1.1, '#ffd166', 0);
  b += pl('M34 31H66', '#2b6cb0', 1.2) + ln(50, 20, 50, 17, O, .8) + ln(48.6, 18.4, 51.4, 18.4, O, .8);
  b += r(40, 34, 20, 2.2, '#2b6cb0', 0);
  b += archWin(44, 39, 12, 20, '#2c4770', 1) + archWin(46.4, 43, 7.2, 16, '#ffd98a', 0, 'opacity=".4"') + pl('M50 43V59', O, .8);
  [36, 59.6].forEach(x => b += archWin(x, 38, 4.4, 9, '#2c4770', 2));
  [[36, 50], [59.6, 50]].forEach(q => b += c(q[0] + 2.2, q[1] + 2, 1.7, '#2c4770', 2));
  b += p('M32 59H68', 'none', 0, 'stroke="#2b6cb0" stroke-width="1.6"');
  // palm
  b += palm(88, 64, 34, -5, 1.1) + palm(11, 64, 22, 3, .8) + palm(94, 66, 18, 2, .7);
  b += pl('M0 66Q50 63 100 66', '#5a9a38', 1, 'opacity="0"');
  return { top: '#58b8e6', bot: '#d8f0f6', defs: lg(k + 'wall', [[0, '#ffffff'], [1, '#e6dcc4']], 0, 0, 1, 0), body: b };
};

T.chennaicentral = k => {
  let b = '';
  b += cloud(80, 12, 1, '#fff', .8) + cloud(14, 16, .8, '#fff', .7) + bird(70, 20, 1);
  b += r(0, 58, 100, 12, '#8a7060', 0);
  const brick = U(k + 'brick');
  // wings
  b += r(4, 36, 34, 22, brick, 1) + r(62, 36, 34, 22, brick, 1);
  b += r(2, 34, 38, 3, '#f1dfc0', 1) + r(60, 34, 38, 3, '#f1dfc0', 1);
  b += r(4, 47, 34, 1.6, '#f1dfc0', 0) + r(62, 47, 34, 1.6, '#f1dfc0', 0);
  for (let i = 0; i < 5; i++) { [6.5, 64.5].forEach(x0 => { b += archWin(x0 + i * 6.4, 39.5, 4, 6.4, '#3a2218', 2) + archWin(x0 + i * 6.4, 50, 4, 8, '#3a2218', 2); }); }
  // crenel
  for (let i = 0; i < 8; i++) { b += r(4 + i * 4.4, 31.6, 2.6, 2.6, '#f1dfc0', 2); b += r(63 + i * 4.4, 31.6, 2.6, 2.6, '#f1dfc0', 2); }
  // tower
  b += r(38, 22, 24, 36, brick, 1) + r(36, 20, 28, 3.4, '#f1dfc0', 1) + r(38, 44, 24, 1.8, '#f1dfc0', 0);
  b += r(41, 8, 18, 12.4, brick, 1) + r(39.6, 6, 20.8, 3, '#f1dfc0', 1);
  b += p('M42 6V3H46V1H54V3H58V6Z', '#f1dfc0', 1);
  b += c(50, 14, 5.6, '#fff8e5', 1) + c(50, 14, 5.6, 'none', 0, 'stroke="#c9a14a" stroke-width=".8"') + pl('M50 14V10.6M50 14L52.6 15.2', O, .9) + c(50, 14, .6, O, 0);
  b += archWin(44, 25, 12, 14, '#3a2218', 2) + c(50, 31, 2.2, '#ffd166', 0) + archWin(45.6, 47, 8.8, 11, '#2a1810', 1);
  b += pl('M38 39H62', '#f1dfc0', 1.2);
  // lights and train
  b += r(0, 58, 100, 2.4, '#5e4a3c', 0) + r(0, 60.4, 100, 9.6, '#6a5a50', 0);
  b += r(8, 58.4, 62, 8, '#1f4e9e', 1) + r(8, 62, 62, 2, '#ffbe0b', 0) + poly([[70, 58.4], [80, 59.2], [84, 66.4], [70, 66.4]], '#1f4e9e', 1) + r(74, 60.4, 5.4, 3, '#cfeaff', 0);
  for (let i = 0; i < 9; i++) b += r(11 + i * 6.7, 59.8, 4, 2.6, '#cfeaff', 0);
  b += c(80.4, 65.4, 1.2, '#ffe98a', 0);
  b += pl('M0 68H100', '#443028', 1.4);
  b += palm(93, 66, 18, -2, .7) + palm(7, 66, 14, 2, .6);
  return { top: '#7fb7de', bot: '#f7e3c4', defs: lg(k + 'brick', [[0, '#c4573a'], [1, '#8f3524']]), body: b };
};

T.rajwada = k => {
  let b = '';
  b += c(50, 36, 34, U(k + 'glow'), 0);
  for (let i = 0; i < 9; i++) b += star4((i * 31 + 5) % 90 + 5, (i * 17 + 4) % 22 + 4, 1.2 + (i % 2) * .6, '#f3d77a', 'opacity=".7"');
  const wood = U(k + 'wood');
  // stone base
  b += r(8, 50, 84, 14, '#d9b98a', 1) + r(6, 63, 88, 3.4, '#a88358', 1);
  for (let i = 0; i < 7; i++) { b += archWin(12.4 + i * 11.2, 53, 7, 11, '#3a1a10', 1); b += archWin(14.2 + i * 11.2, 56, 3.4, 8, '#ffbe0b', 0, 'opacity=".5"'); }
  b += r(6, 48.4, 88, 3, '#f1dfc0', 1);
  // tiers
  const tiers = [{ y: 40, x: 14, w: 72 }, { y: 32.5, x: 20, w: 60 }, { y: 25.5, x: 26, w: 48 }, { y: 19, x: 32, w: 36 }];
  tiers.forEach((t, i) => {
    b += r(t.x, t.y, t.w, 8.4, wood, 1) + r(t.x - 1.4, t.y + 7.6, t.w + 2.8, 2.2, gold(k), 1);
    const n = Math.round(t.w / 9);
    const cw = t.w / n;
    for (let j = 0; j < n; j++) {
      b += archWin(t.x + j * cw + cw * .2, t.y + 1.2, cw * .6, 6.8, '#2a0a0e', 0) + archWin(t.x + j * cw + cw * .3, t.y + 2.4, cw * .4, 5.6, '#ffbe0b', 0, 'opacity=".55"');
      b += r(t.x + j * cw - .6, t.y, 1.2, 8.4, GD, 0);
    }
    // jharokha balconies
    if (i < 3) [t.x + t.w * .3, t.x + t.w * .7].forEach(bx => { b += r(bx - 3.2, t.y + 2.4, 6.4, 5.6, '#e8b24a', 2) + domeR(bx, t.y + 2.4, 3.2, 3, gold(k), 2); });
  });
  // top pavilion
  b += r(40, 12.5, 20, 6.6, wood, 1) + archWin(44, 13.6, 4, 5.4, '#2a0a0e', 0) + archWin(52, 13.6, 4, 5.4, '#2a0a0e', 0);
  b += domeR(50, 12.5, 11, 6.4, gold(k), 1) + finial(50, 6.2, 4.4) + poly([[50, 1.8], [56, 3.2], [50, 4.6]], OR, 2);
  [[36, 19]].forEach(() => { b += domeR(35, 19, 3, 3.6, gold(k), 2) + domeR(65, 19, 3, 3.6, gold(k), 2); });
  b += r(0, 66, 100, 4, '#2a0a0e', 0);
  b += diyaM(14, 68, .55) + diyaM(86, 68, .55);
  return { top: '#3a0510', bot: '#7a1020', defs: rg(k + 'glow', [[0, '#ffbe0b', .45], [1, '#ffbe0b', 0]]) + lg(k + 'wood', [[0, '#b3262e'], [1, '#6e0e18']]), body: b };
};

T.rumidarwaza = k => {
  let b = '';
  b += cloud(14, 12, .9, '#ffe3d0', .8) + cloud(86, 10, .8, '#ffe3d0', .7) + bird(60, 10, 1) + bird(68, 14, .8);
  b += r(0, 60, 100, 10, '#c9a870', 0);
  const st = U(k + 'sand');
  b += '<g transform="translate(50 66) scale(.9) translate(-50 -66)">';
  // wings
  b += r(4, 36, 92, 24, st, 1) + r(2, 34, 96, 3.4, '#f0d8a4', 1);
  for (let i = 0; i < 10; i++) { const x = 6 + i * 9; if (x < 30 || x > 64) { b += archWin(x, 42, 5.4, 11, '#5a3a22', 1) + archWin(x + 1.2, 44.4, 3, 8, '#e8b560', 0, 'opacity=".5"'); } }
  for (let i = 0; i < 12; i++) b += c(6 + i * 8, 35.6, 1.3, '#f0d8a4', 2);
  // central tower body
  b += r(26, 20, 48, 40, st, 1) + r(24, 17.6, 52, 3.6, '#f0d8a4', 1);
  // huge arch
  b += p('M33 60V37C33 26 42 23 50 17C58 23 67 26 67 37V60Z', '#f6e2b8', 1) + p('M36 60V38C36 29 44 26.4 50 21.4C56 26.4 64 29 64 38V60Z', U(k + 'void'), 1);
  b += pl('M38.4 60V39C38.4 31 44 28.6 50 24.4C56 28.6 61.6 31 61.6 39V60', '#e8b560', .8, 'opacity=".7"');
  b += p('M42 60V46C42 43 45 41.6 50 38C55 41.6 58 43 58 46V60Z', '#b98a55', 1, 'opacity=".55"');
  // upper arcade & pavilion
  for (let i = 0; i < 5; i++) b += archWin(28.4 + i * 9.4, 8.6, 5.6, 8.4, '#5a3a22', 1);
  b += r(26, 7.6, 48, 1.6, '#f0d8a4', 1) + r(30, 3, 40, 5, st, 1);
  b += domeR(50, 3, 9, 5, gold(k), 1) + domeR(34, 3, 3.6, 3, gold(k), 1) + domeR(66, 3, 3.6, 3, gold(k), 1);
  // buttresses/minars
  [[22, 1], [78, 1]].forEach(q => { b += r(q[0] - 3, 14, 6, 46, st, 1) + domeR(q[0], 14, 3.6, 4.4, gold(k), 1) + finial(q[0], 9.8, 3); });
  // lamps
  b += r(0, 60, 100, 2, '#9a784a', 0) + pl('M0 61H100', O, 1);
  b += ln(10, 59, 10, 50, O, 1) + c(10, 49, 1.8, '#ffe28a', 2) + ln(90, 59, 90, 50, O, 1) + c(90, 49, 1.8, '#ffe28a', 2);
  b += '</g>';
  b += palm(95, 66, 14, -2, .6) + palm(5, 66, 14, 2, .6);
  return { top: '#e86c6a', bot: '#ffe0a8', defs: lg(k + 'sand', [[0, '#e8c07a'], [1, '#c4915a']], 0, 0, 1, 0) + lg(k + 'void', [[0, '#8fd0d8'], [1, '#ffe6b8']]), body: b };
};

T.openhand = k => {
  let b = '';
  b += c(50, 28, 34, '#fff', 0, 'opacity=".25"') + cloud(14, 16, 1, '#fff', .9) + cloud(86, 26, .9, '#fff', .8) + cloud(30, 56, 1.1, '#fff', .9) + bird(70, 12, 1) + bird(78, 8, .8);
  // pit base
  b += poly([[10, 66], [90, 66], [76, 56], [24, 56]], '#c8b08a', 1) + poly([[24, 56], [76, 56], [66, 51], [34, 51]], '#d9c4a0', 1);
  b += pl('M18 62H82M28 58H72', '#a89068', .7, 'opacity=".7"');
  // pole
  b += r(46.5, 40, 7, 13, U(k + 'steel'), 1) + e(50, 53, 9, 2.4, '#8a9aa8', 1);
  b += c(50, 40, 3, '#c1121f', 1);
  // hand (flat steel sheet), tilted a bit
  let h = '';
  const fingers = [[-30, 15, 7], [-10, 20, 7], [9, 22, 7.2], [28, 18, 7]];
  fingers.forEach(f => { h += `<rect x="${-f[2] / 2}" y="${-f[1] - 10}" width="${f[2]}" height="${f[1] + 12}" rx="${f[2] / 2}" fill="${U(k + 'hand')}"${SW} transform="rotate(${f[0]})"/>`; });
  h += `<rect x="-3.2" y="-6" width="6.4" height="16" rx="3.2" fill="${U(k + 'hand')}"${SW} transform="translate(-14 4) rotate(-62)"/>`;
  h += p('M-11 4C-13 -6 -8 -10 0 -10C8 -10 13 -6 11 4C10 10 6 14 0 14C-6 14 -10 10 -11 4Z', U(k + 'hand'));
  fingers.forEach(f => { h += `<line x1="0" y1="-10" x2="0" y2="${-f[1] - 7}" stroke="#ffd5c8" stroke-width=".8" stroke-linecap="round" opacity=".7" transform="rotate(${f[0]})"/>`; });
  b += `<g transform="translate(50 40) rotate(-10) scale(.86)">${h}</g>`;
  b += star4(18, 36, 2.4, '#fff') + star4(86, 40, 2, '#fff');
  return { top: '#3a9ad9', bot: '#bfe8f4', defs: lg(k + 'steel', [[0, '#6a7a8a'], [.5, '#c8d4de'], [1, '#6a7a8a']], 0, 0, 1, 0) + lg(k + 'hand', [[0, '#6b819e'], [.5, '#2c3d57'], [1, '#101a2e']], 0, 0, 1, 1), body: b };
};

/* ====================== TILES C ====================== */
function planeSide(k, tf, body, tail, stripe) {
  let o = `<g transform="${tf}">`;
  // far wing
  o += p('M30 4L44 4L22 -9L16 -9Z', shade(body, -.18), 2);
  // tail fin
  o += p('M5 5L2 -13L9 -13L24 3Z', tail, 1);
  o += p('M7 5L2 11L10 11L19 6Z', shade(body, -.1), 2);
  // fuselage
  o += p('M1 7C1 3 7 1 16 1H48C56 1 63 4 66 8C63 12 56 14 48 14H10C4 14 1 11 1 7Z', body, 1);
  o += p('M10 14C4 14 1 11 1 7L1.4 5C4 9 10 10 20 10H56C60 10 63 9 65 8C63 12 56 14 48 14Z', '#000', 0, 'opacity=".12"');
  o += pl('M4 9.4C20 11 48 11 64 8.6', stripe, 1.5);
  o += pl('M6 2.6C20 1.4 46 1.4 58 3', '#fff', .8, 'opacity=".8"');
  for (let i = 0; i < 11; i++) o += c(15 + i * 3.6, 5.4, .75, '#1a2a5a', 0);
  o += p('M56 4.4C59 4.6 62 6 63.4 7.6L56.4 7.6Z', '#1a2a5a', 2);
  // near wing
  o += p('M28 11L44 11L16 29L10 29Z', shade(body, -.05), 1) + p('M28 11L44 11L42 12.6L26 12.6Z', '#fff', 0, 'opacity=".5"');
  o += p('M12 29L16 29L14.6 31Z', stripe, 0);
  // engine
  o += e(30, 18.4, 6.2, 3.4, shade(body, -.08), 1) + e(24.4, 18.4, 1.2, 3, '#1a2a5a', 0) + pl('M26 16.4H35', '#fff', .7, 'opacity=".7"');
  o += `</g>`;
  return o;
}
const skylineDelhi = (col, lit) => {
  let o = '';
  o += `<g fill="${col}">`;
  o += `<path d="M0 70V58H5V54H10V58H16V62H20V56H24V70Z"/>`;
  // qutub minar
  o += `<path d="M30 70L31.4 38H34.6L36 70Z"/><rect x="30.6" y="35" width="4.8" height="3"/><path d="M31.4 35L33 31L34.6 35Z"/>`;
  // lotus temple
  o += `<path d="M42 70C42 62 46 58 50 58C54 58 58 62 58 70Z"/><path d="M45 62C46 52 50 50 50 50C50 50 54 52 55 62Z"/>`;
  // india gate
  o += `<rect x="62" y="48" width="14" height="22"/><rect x="60" y="45" width="18" height="4"/>`;
  // dome
  o += `<path d="M80 70V60H96V70Z"/><path d="M82 60C82 50 94 50 94 60Z"/><rect x="87.4" y="46" width="1.2" height="5"/>`;
  o += `</g>`;
  o += `<path d="M65 70V58C65 52 73 52 73 58V70Z" fill="${lit}" opacity=".5"/>`;
  return o;
};
T.plane = k => {
  let b = '';
  b += c(80, 14, 7, '#fff3b0', 0, 'opacity=".3"');
  for (let i = 0; i < 12; i++) b += c((i * 41 + 9) % 94 + 3, (i * 19 + 4) % 24 + 3, .55, '#fff', 0, 'opacity=".7"');
  b += cloud(16, 40, 1.5, '#ffd9b8', .55) + cloud(86, 44, 1.3, '#ffd0b0', .5);
  b += pl('M0 38C14 36 22 33 30 30', '#fff', 1.2, 'opacity=".5"') + pl('M0 41C14 40 22 38 30 35', '#fff', .8, 'opacity=".35"');
  b += skylineDelhi('#26194a', '#ffd166');
  for (let i = 0; i < 14; i++) b += r(3 + i * 7, 62 + (i * 3) % 6, 1, 1, '#ffd166', 0, 'opacity=".7"');
  b += planeSide(k, 'translate(18 31) rotate(-8) scale(.88)', '#f7f7f2', '#1b2f7a', '#fb923c');
  b += `<path d="M36 28C50 27 62 22 70 18" fill="none" stroke="#fff" stroke-width="0" />`;
  return { top: '#12236a', bot: '#ff9f6a', defs: '', body: b };
};

T.plane2 = k => {
  let b = '';
  b += c(18, 14, 12, '#fff3b0', 0, 'opacity=".4"') + c(18, 14, 6.6, '#fffbe0', 0);
  for (let i = 0; i < 12; i++) b += `<line x1="18" y1="14" x2="${18 + Math.cos(i * .52) * 20}" y2="${14 + Math.sin(i * .52) * 20}" stroke="#fff3b0" stroke-width=".6" opacity=".4"/>`;
  // cloud sea
  b += `<path d="M0 54C8 48 14 50 20 48C28 44 34 48 40 49C48 45 56 48 62 50C70 46 80 48 86 51C92 49 96 50 100 52V70H0Z" fill="#fff" opacity=".95"/>`;
  b += `<path d="M0 60C12 55 20 58 30 57C40 54 50 58 60 57C72 54 84 58 100 56V70H0Z" fill="#ffe3d0"/>`;
  b += cloud(80, 18, 1.2, '#fff', .9);
  // top-down airliner
  const pl2 = `<g transform="translate(54 32) rotate(38) scale(.7)">`
    + p('M3 -4L33 15L33 21L3 9Z', U(k + 'wing'), 1) + p('M-3 -4L-33 15L-33 21L-3 9Z', U(k + 'wing'), 1)
    + e(14, 8.6, 2.6, 5.4, '#e8e0cf', 1, 'transform="rotate(-34 14 8.6)"') + e(-14, 8.6, 2.6, 5.4, '#e8e0cf', 1, 'transform="rotate(34 -14 8.6)"')
    + p('M3 25L15 33L15 36L3 31Z', U(k + 'wing'), 1) + p('M-3 25L-15 33L-15 36L-3 31Z', U(k + 'wing'), 1)
    + p('M0 -34C3.4 -32 4 -24 4 -14L4 26C4 31 2 36 0 40C-2 36 -4 31 -4 26L-4 -14C-4 -24 -3.4 -32 0 -34Z', '#fbf1dc', 1)
    + p('M0 -34C3.4 -32 4 -24 4 -14L4 -8C2 -20 1.4 -30 0 -34Z', '#fff', 0, 'opacity=".7"')
    + p('M-1.9 -29L1.9 -29L2.4 -26L-2.4 -26Z', '#1b2f7a', 2)
    + pl('M0 -14V32', '#c1121f', 1.4, 'opacity=".9"') + pl('M3 33L9 33.5', GD, .5, 'opacity="0"')
    + `</g>`;
  b += pl('M55 40L96 74', '#fff', 3, 'opacity=".5"');
  b += e(58, 60, 20, 3, '#000', 0, 'opacity=".08"');
  b += pl2;
  b += star4(14, 44, 2, '#fff') + star4(90, 8, 2.4, '#fff');
  return { top: '#2f7fd0', bot: '#ffc78a', defs: lg(k + 'wing', [[0, '#e63946'], [1, '#9d0208']], 0, 0, 1, 1), body: b };
};

T.diamond = k => {
  let b = '';
  b += c(50, 36, 34, U(k + 'glow'), 0);
  for (let i = 0; i < 18; i++) b += `<line x1="50" y1="36" x2="${50 + Math.cos(i * .35) * 48}" y2="${36 + Math.sin(i * .35) * 48}" stroke="#ffb3b8" stroke-width=".5" opacity=".15"/>`;
  const d = 'M26 25L37 12H63L74 25L50 60Z';
  b += p(d, '#ffffff', 0, 'opacity=".0"');
  const F = (pts, f) => poly(pts, f, 2);
  // crown
  b += F([[37, 12], [63, 12], [57, 25], [43, 25]], '#e9fbff');
  b += F([[26, 25], [37, 12], [43, 25]], '#9bdcf0') + F([[74, 25], [63, 12], [57, 25]], '#7fc8e6');
  b += F([[26, 25], [43, 25], [34, 25]], '#cdeffc');
  b += F([[37, 12], [43, 25], [31, 25]], '#d6f4ff') + F([[63, 12], [57, 25], [69, 25]], '#b4e6f8');
  // pavilion
  b += F([[26, 25], [34, 25], [50, 60]], '#6cc1e2') + F([[34, 25], [43, 25], [50, 60]], '#b8ecfb') + F([[43, 25], [57, 25], [50, 60]], '#f1fdff');
  b += F([[57, 25], [66, 25], [50, 60]], '#8cd3ee') + F([[66, 25], [74, 25], [50, 60]], '#52b0d6');
  b += poly('26,25 43,25 57,25 74,25', 'none', 0, 'stroke="#fff" stroke-width=".6" opacity=".8"');
  b += pl('M26 25H74', O, 1.2) + pl('M37 12H63', '#fff', .8) + p(d, 'none', 1);
  b += pl('M40 14L44 22', '#fff', 1, 'opacity=".9"') + pl('M54 14L50 22', '#fff', .8, 'opacity=".7"');
  b += star4(24, 14, 6, '#fff8c0') + star4(78, 18, 4.4, '#fff') + star4(66, 54, 3.4, '#ffe3e6') + star4(34, 52, 2.6, '#fff') + star4(86, 40, 2.2, '#ffd6dc') + star4(12, 38, 2.8, '#fff');
  b += c(24, 14, 1, '#fff', 0);
  b += e(50, 64, 20, 2.6, '#000', 0, 'opacity=".25"') + pl('M2 66H98', GD, .8, 'opacity=".6"');
  return { top: '#4a0710', bot: '#b01a2a', defs: rg(k + 'glow', [[0, '#ff6b7a', .6], [1, '#ff6b7a', 0]]), body: b };
};

const towerGlass = (x, y, w, h, k, top) => {
  let o = '';
  const slant = top || 0;
  o += p(`M${x} ${y + h}V${y + slant}L${x + w} ${y}V${y + h}Z`, U(k + 'glass'), 1);
  o += p(`M${x + w * .55} ${y + h}V${y + slant * .45 + .4}L${x + w} ${y}V${y + h}Z`, '#0a2a5a', 0, 'opacity=".25"');
  for (let j = 1; j < h / 4.4; j++) o += ln(x + .6, y + slant + j * 4.4 - slant * (1 - (1 - j * 4.4 / h)) * 0, x + w - .6, y + j * 4.4 + slant * (1 - (j * 4.4) / h) * 0 + 0, '#ffffff', .35, 'opacity=".5"');
  for (let j = 1; j < w / 3.4; j++) o += ln(x + j * 3.4, y + slant * (1 - j * 3.4 / w) + 1, x + j * 3.4, y + h, '#fff', .3, 'opacity=".4"');
  o += pl(`M${x + 1.6} ${y + h - 2}V${y + slant + 3}`, '#fff', 1, 'opacity=".55"');
  return o;
};
T.giftcity = k => {
  let b = '';
  b += c(72, 52, 22, '#fff3b0', 0, 'opacity=".3"') + cloud(16, 14, 1, '#ffe9d0', .7) + cloud(80, 10, .8, '#ffe0c0', .7) + bird(60, 16, 1);
  // river
  b += r(0, 56, 100, 14, U(k + 'river'), 0);
  b += `<g transform="translate(0 112) scale(1 -1)" opacity=".28">${towerGlass(30, 14, 17, 56, k, 6) + towerGlass(53, 22, 15, 48, k, 5)}</g>`;
  b += r(0, 56, 100, 14, U(k + 'rfade'), 0);
  for (let i = 0; i < 7; i++) b += pl(`M${6 + i * 15} ${60 + (i * 5) % 8}h${6 + (i % 3) * 3}`, '#fff', .6, 'opacity=".5"');
  // background low blocks
  b += r(6, 44, 14, 12, '#6a8fb8', 1) + winGrid(8, 46, 10, 8, 3, 3, '#cfe8ff', 1) + r(76, 40, 16, 16, '#7a9cc4', 1) + winGrid(78, 42, 12, 12, 4, 4, '#e0f0ff', 1);
  b += towerGlass(30, 14, 17, 43, k, 6) + towerGlass(53, 22, 15, 35, k, 5);
  // bridging sky link & crowns
  b += r(47, 34, 6, 3.4, '#cfe8ff', 1) + r(47, 42, 6, 2.4, '#cfe8ff', 1);
  b += r(36, 11, 5, 4, GD, 1) + ln(38.5, 11, 38.5, 5, O, .9) + c(38.5, 4.6, 1, OR, 0) + r(58, 19.5, 4, 3, GD, 1) + ln(60, 19.5, 60, 14, O, .9);
  b += r(0, 56, 100, 1.6, '#a8c0d8', 0) + r(0, 56, 100, 1, '#f1e4c8', 0, 'opacity=".6"');
  b += palm(10, 58, 12, 2, .5) + palm(92, 58, 12, -2, .5);
  return { top: '#6a8fe0', bot: '#ffd8a8', defs: lg(k + 'glass', [[0, '#9fe6ff'], [.5, '#3a9ad9'], [1, '#14509a']], 0, 0, 1, 1) + lg(k + 'river', [[0, '#e8a87a'], [1, '#3a6a9a']]) + lg(k + 'rfade', [[0, '#3a6a9a', 0], [1, '#1a3a6a', .45]]), body: b };
};

T.diwali = k => {
  let b = '';
  for (let i = 0; i < 14; i++) b += c((i * 37 + 5) % 92 + 4, (i * 17 + 3) % 30 + 4, .5, '#fff', 0, 'opacity=".7"');
  const burst = (cx, cy, rr, col, n) => {
    let o = '';
    for (let i = 0; i < n; i++) {
      const a = i * 2 * Math.PI / n, ca = Math.cos(a), sa = Math.sin(a);
      o += ln(cx + ca * rr * .35, cy + sa * rr * .35, cx + ca * rr * .8, cy + sa * rr * .8, col, 1.1, 'opacity=".95"');
      o += c(cx + ca * rr, cy + sa * rr, 1.1, col, 0) + c(cx + Math.cos(a + Math.PI / n) * rr * .55, cy + Math.sin(a + Math.PI / n) * rr * .55, .6, '#fff', 0, 'opacity=".8"');
    }
    return o + c(cx, cy, 2, '#fff', 0, 'opacity=".85"') + c(cx, cy, 6, col, 0, 'opacity=".2"');
  };
  b += burst(20, 22, 13, '#ff7aa8', 12) + burst(80, 18, 11, '#5eead4', 10) + burst(86, 42, 7, '#ffbe0b', 8) + burst(10, 46, 6, '#ffbe0b', 8);
  // lantern (akash kandil)
  b += pl('M50 0V12', '#d4af37', 1);
  const star = [];
  for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 - Math.PI / 2, rr = i % 2 ? 9 : 17; star.push([50 + Math.cos(a) * rr, 30 + Math.sin(a) * rr]); }
  b += c(50, 30, 22, U(k + 'lglow'), 0);
  b += poly(star, U(k + 'lan'), 1);
  const star2 = [];
  for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 - Math.PI / 2, rr = i % 2 ? 4.4 : 9; star2.push([50 + Math.cos(a) * rr, 30 + Math.sin(a) * rr]); }
  b += poly(star2, '#fff3b0', 0) + c(50, 30, 3.2, '#fffbe0', 0);
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2; b += ln(50, 30, 50 + Math.cos(a) * 15, 30 + Math.sin(a) * 15, '#7f1118', .5, 'opacity=".6"'); }
  b += r(48, 46.4, 4, 3, gold(k), 2) + pl('M50 49.4V56M47.6 49.4L46.6 55M52.4 49.4L53.4 55', '#d4af37', 1) + c(50, 56.5, 1.1, OR, 0) + c(46.6, 55.6, .9, OR, 0) + c(53.4, 55.6, .9, OR, 0);
  // ground diyas
  b += r(0, 62, 100, 8, '#2a0f2a', 0);
  for (let i = 0; i < 6; i++) b += diyaM(9 + i * 16.4, 67.4, .78);
  // marigold garland hint
  b += pl('M0 6Q25 16 50 6T100 6', '#fb5607', 0, 'opacity="0"');
  return { top: '#0b1040', bot: '#3a1a5a', defs: rg(k + 'lglow', [[0, '#ffbe0b', .5], [1, '#ffbe0b', 0]]) + lg(k + 'lan', [[0, '#e63946'], [.6, '#b3131b'], [1, '#7f1118']], 0, 0, 1, 1), body: b };
};

T.cyber = k => {
  let b = '';
  b += c(84, 14, 9, '#fff', 0, 'opacity=".4"') + cloud(20, 12, 1, '#fff', .9) + cloud(70, 8, .7, '#fff', .9) + bird(50, 14, 1);
  b += r(0, 56, 100, 14, '#6cb04a', 0);
  b += poly([[0, 70], [100, 70], [100, 62], [0, 62]], '#cfd6dc', 0, 'opacity=".5"');
  // back tower
  b += r(62, 18, 20, 40, U(k + 'glassB'), 1) + winGrid(64, 21, 16, 34, 4, 8, '#bfe6ff', .9) + r(60, 16, 24, 3, '#e6eef5', 1);
  // main curved building (front face + side)
  b += poly([[12, 58], [12, 26], [18, 22], [58, 22], [58, 58]], U(k + 'glass'), 1);
  b += poly([[58, 22], [70, 28], [70, 58], [58, 58]], '#0b3b7a', 1);
  b += winGrid(14, 26, 42, 30, 8, 6, '#9ad7ff', .9, 3);
  for (let j = 0; j < 6; j++) b += ln(13, 29.8 + j * 5.2, 57, 29.8 + j * 5.2, '#e9f6ff', .4, 'opacity=".5"');
  b += winGrid(60, 31, 8, 25, 2, 6, '#5aa8e6', .9);
  b += pl('M15 56L55 25', '#fff', 1.6, 'opacity=".25"') + pl('M24 56L58 28', '#fff', 1, 'opacity=".2"');
  b += r(8, 56, 66, 3, '#e6eef5', 1) + r(30, 46, 10, 12, '#134e9e', 1) + r(31.4, 48, 7.2, 10, '#8fd0ff', 2);
  b += poly([[14, 22], [20, 18], [56, 18], [58, 22]], '#e6eef5', 1) + c(36, 14, 4, TL, 1) + pl('M33 14H39M36 11V17', '#fff', .8);
  b += pl('M32 14Q36 8 40 14', '#fff', 0, 'opacity="0"');
  // wifi
  b += pl('M31.4 11.4Q36 7 40.6 11.4', '#5eead4', .8) + pl('M29 9Q36 2.4 43 9', '#5eead4', .7, 'opacity=".7"');
  // trees
  b += palm(88, 62, 14, -2, .6) + e(8, 58, 5, 4, '#2f8a3c', 1) + e(14, 59, 4, 3, '#3da24a', 1) + e(92, 60, 5, 4, '#2f8a3c', 1);
  return { top: '#58a8e8', bot: '#d9f0fa', defs: lg(k + 'glass', [[0, '#5bb6f0'], [.5, '#2a7ad0'], [1, '#14509a']], 0, 0, 1, 1) + lg(k + 'glassB', [[0, '#7ec8f0'], [1, '#3a86c8']]), body: b };
};

T.water = k => {
  let b = '';
  b += c(50, 30, 34, '#7ff0e0', 0, 'opacity=".25"');
  b += cloud(16, 12, .8, '#fff', .35) + cloud(86, 20, .7, '#fff', .3);
  // dam
  b += poly([[0, 52], [100, 52], [100, 70], [0, 70]], '#8a9aa0', 1);
  b += poly([[0, 52], [100, 52], [100, 58], [0, 58]], '#a9b8bc', 0);
  for (let i = 0; i < 6; i++) { b += r(8 + i * 15.6, 52, 9, 18, '#2a6f8a', 1); b += r(9.2 + i * 15.6, 52.6, 6.6, 17, U(k + 'spill'), 0); b += ln(11 + i * 15.6, 53, 11 + i * 15.6, 68, '#fff', .8, 'opacity=".6"') + ln(14 + i * 15.6, 53, 14 + i * 15.6, 68, '#fff', .6, 'opacity=".5"'); }
  for (let i = 0; i < 7; i++) b += r(3 + i * 15.6, 48.6, 4, 4, '#7a8a90', 2);
  b += pl('M0 52H100', O, 1.2) + e(50, 69, 50, 2.6, '#e7fffb', 0, 'opacity=".7"');
  // big drop
  const drop = 'M50 6C50 6 66 24 66 36C66 45 59 51 50 51C41 51 34 45 34 36C34 24 50 6 50 6Z';
  b += p(drop, '#0a4a50', 0, 'opacity=".35" transform="translate(1.8 2.2)"');
  b += p(drop, U(k + 'drop'), 1);
  b += p('M41 30C41 25 44 21 47 17C44 24 44.4 30 46 35C47 39 45 42 43 41C41.4 40 41 34 41 30Z', '#fff', 0, 'opacity=".75"');
  b += e(56, 40, 4, 5.6, '#fff', 0, 'opacity=".18" transform="rotate(25 56 40)"') + c(45, 18, 1.2, '#fff', 0, 'opacity=".8"');
  b += pl('M42 46Q50 50 58 46', '#fff', 1, 'opacity=".5"');
  // tap
  b += '<g transform="translate(3 6)">';
  b += r(2, 6, 12, 7, U(k + 'brass'), 1) + p('M13 7H21C26 7 28 10 28 14V19H22V15C22 14 21 13 20 13H13Z', U(k + 'brass'), 1) + r(23, 17, 6, 2.4, U(k + 'brass'), 1) + r(5, 2, 6, 4, '#c1121f', 1) + e(8, 2, 5, 1.4, '#e63946', 1);
  b += p('M26 22C26 22 29.4 26.6 29.4 29C29.4 31 28 32.4 26 32.4C24 32.4 22.6 31 22.6 29C22.6 26.6 26 22 26 22Z', '#7ff0e0', 2);
  b += '</g>';
  b += c(86, 28, 1.8, '#c6fff6', 2) + c(80, 36, 1.2, '#c6fff6', 2) + c(90, 40, 1.4, '#c6fff6', 2) + star4(78, 14, 2.4, '#fff') + star4(20, 44, 2, '#fff');
  return { top: '#16b8aa', bot: '#07524e', defs: lg(k + 'drop', [[0, '#d9fffa'], [.4, '#4fe0d0'], [1, '#0a8a86']], 0, 0, 1, 1) + lg(k + 'brass', [[0, '#f9e79a'], [.5, '#d4af37'], [1, '#8f6a12']], 0, 0, 0, 1) + lg(k + 'spill', [[0, '#e7fffb'], [1, '#6cd8cc']]), body: b };
};

T.omr = k => {
  let b = '';
  b += c(50, 32, 18, '#fff3b0', 0, 'opacity=".4"') + c(50, 32, 8, '#fff6cc', 0);
  b += cloud(16, 14, 1, '#ffd0b8', .7) + cloud(84, 12, .8, '#ffc0b0', .7);
  // road
  b += r(0, 34, 100, 36, '#58603a', 0);
  b += poly([[-10, 70], [110, 70], [53, 33], [47, 33]], '#4a4a56', 0);
  b += poly([[-10, 70], [-1, 70], [46, 33], [47, 33]], '#c9b890', 0, 'opacity=".5"') + poly([[101, 70], [110, 70], [53, 33], [54, 33]], '#c9b890', 0, 'opacity=".5"');
  for (let i = 0; i < 6; i++) { const t = i / 6, t2 = (i + .55) / 6, y1 = 34 + 36 * Math.pow(t, 1.5), y2 = 34 + 36 * Math.pow(t2, 1.5), w1 = .3 + 1.8 * Math.pow(t, 1.5) , w2 = .3 + 1.8 * Math.pow(t2, 1.5); b += poly([[50 - w1, y1], [50 + w1, y1], [50 + w2, y2], [50 - w2, y2]], '#ffd166', 0); }
  // towers
  const tw = (x, y, w, h, sd, f) => { let o = r(x, y, w, h, f, 1) + poly([[x + w, y], [x + w + sd, y + 2], [x + w + sd, y + h], [x + w, y + h]], '#0b2a5a', 1); o += winGrid(x + 1, y + 2, w - 2, h - 4, Math.max(2, Math.round(w / 3.4)), Math.round(h / 4.4), '#9ad7ff', .8, 3); return o; };
  b += tw(2, 12, 15, 30, 4, U(k + 'g1')) + tw(16, 22, 10, 22, 3, U(k + 'g2')) + tw(26, 28, 8, 14, 2, U(k + 'g1'));
  b += poly([[98, 14], [84, 14], [84, 44], [98, 44]], U(k + 'g2'), 1) + poly([[84, 14], [80, 16], [80, 44], [84, 44]], '#0b2a5a', 1) + winGrid(85.4, 16, 11.6, 26, 3, 6, '#9ad7ff', .8, 3);
  b += tw(70, 26, 10, 18, 3, U(k + 'g1')) + tw(64, 32, 6, 12, 2, U(k + 'g2'));
  b += r(0, 42, 34, 3, '#3a8a40', 0) + r(66, 42, 34, 3, '#3a8a40', 0);
  b += palm(10, 58, 28, 3, .95) + palm(92, 60, 24, -3, .9) + palm(22, 52, 14, 1, .6);
  // cars
  b += `<g transform="translate(58 58)"><rect x="-4" y="-3" width="8" height="4" rx="1.4" fill="#c1121f" stroke="${O}" stroke-width=".8"/><rect x="-2.4" y="-5" width="5" height="2.4" rx=".8" fill="#9ad7ff" stroke="${O}" stroke-width=".7"/><circle cx="-2.4" cy="1" r="1.1" fill="${O}"/><circle cx="2.4" cy="1" r="1.1" fill="${O}"/></g>`;
  b += `<g transform="translate(43 48) scale(.6)"><rect x="-4" y="-3" width="8" height="4" rx="1.4" fill="#ffbe0b" stroke="${O}" stroke-width="1"/><rect x="-2.4" y="-5" width="5" height="2.4" rx=".8" fill="#9ad7ff" stroke="${O}" stroke-width=".8"/></g>`;
  return { top: '#ff9a6a', bot: '#ffe6b0', defs: lg(k + 'g1', [[0, '#7ec8f0'], [1, '#2a6ab8']], 0, 0, 1, 1) + lg(k + 'g2', [[0, '#a8e0ff'], [1, '#3a7ac0']], 0, 0, 1, 1), body: b };
};

T.victoria = k => {
  let b = '';
  b += cloud(16, 12, 1, '#fff', .95) + cloud(84, 14, .9, '#fff', .9) + bird(62, 10, 1) + bird(70, 14, .8);
  b += r(0, 52, 100, 18, '#5aa844', 0);
  b += poly([[38, 70], [62, 70], [54, 52], [46, 52]], '#e6d6ae', 0);
  // pond
  b += e(50, 62, 22, 3.4, '#8fd0e8', 1, 'opacity="0"');
  const W = '#fffaf0';
  // wings
  b += r(14, 36, 72, 16, U(k + 'wall'), 1) + r(12, 34.6, 76, 2.4, '#fff', 1);
  for (let i = 0; i < 12; i++) { const x = 17 + i * 5.7; if (x < 36 || x > 60) b += archWin(x, 40, 3.2, 9, '#8aa0a8', 2) + (x < 36 || x > 60 ? '' : ''); }
  // corner towers
  [[14, 1], [86, 1]].forEach(q => { const x = q[0]; b += r(x - 4.4, 24, 8.8, 28, U(k + 'wall'), 1) + onion(x, 24, 4.6, 8, W, 1) + finial(x, 16, 3.4) + archWin(x - 1.6, 30, 3.2, 8, '#8aa0a8', 2) + archWin(x - 1.6, 41, 3.2, 8, '#8aa0a8', 2); });
  [[26, 1], [74, 1]].forEach(q => { const x = q[0]; b += r(x - 2.6, 29, 5.2, 7, U(k + 'wall'), 1) + domeR(x, 29, 3.2, 3.4, W, 1); });
  // central block
  b += r(34, 28, 32, 24, U(k + 'wall'), 1) + r(32, 26.6, 36, 2.6, '#fff', 1);
  b += p('M40 52V42C40 37 45 36 50 33C55 36 60 37 60 42V52Z', '#6a8a98', 1) + p('M43.4 52V43C43.4 39.6 47 38.4 50 36.6C53 38.4 56.6 39.6 56.6 43V52Z', '#2a4a5a', 0);
  for (let i = 0; i < 5; i++) b += r(37.6 + i * 6.2, 40, 1.6, 12, '#fff', 2);
  // dome (greyish)
  b += r(41, 20, 18, 7, U(k + 'wall'), 1) + r(43, 21.4, 2.4, 5, '#8aa0a8', 0) + r(48.8, 21.4, 2.4, 5, '#8aa0a8', 0) + r(54.6, 21.4, 2.4, 5, '#8aa0a8', 0);
  b += p('M40 20C40 4 60 4 60 20Z', U(k + 'domeg'), 1);
  b += pl('M45 19C44 11 46 8 50 6M55 19C56 11 54 8 50 6M50 19V6', '#8a9aa8', .5, 'opacity=".8"') + pl('M44 14C45 11 47 9 49 8', '#fff', 1, 'opacity=".9"');
  b += ln(50, 6, 50, 2.4, GD, 1) + c(50, 2.6, 1.3, GD, 1) + p('M47 2L50 -.4L53 2Z', GD, 0);
  b += r(30, 52, 40, 3, '#e8dec4', 1) + r(26, 55, 48, 3, '#ddd0b0', 1) + pl('M0 52H100', O, .0);
  b += cypress(8, 62, 3.4, 18) + cypress(92, 62, 3.4, 18) + cypress(24, 64, 3, 12, '#2a7a45') + cypress(76, 64, 3, 12, '#2a7a45');
  b += c(14, 66, 2, '#ff6b9a', 0) + c(18, 67.4, 1.6, '#ffbe0b', 0) + c(84, 66, 2, '#ffbe0b', 0) + c(88, 67.4, 1.6, '#ff6b9a', 0);
  return { top: '#68b8ea', bot: '#e3f4fa', defs: lg(k + 'wall', [[0, '#ffffff'], [1, '#e3dac4']], 0, 0, 1, 0) + lg(k + 'domeg', [[0, '#fafcfc'], [1, '#b6c4cc']], 0, 0, 1, 0), body: b };
};

T.train = k => {
  let b = '';
  b += c(78, 16, 8, '#fff3b0', 0, 'opacity=".6"') + c(78, 16, 4.6, '#fffbe0', 0) + cloud(20, 14, 1, '#fff', .9) + cloud(50, 9, .7, '#fff', .8);
  b += `<path d="M0 44C14 36 26 40 40 38S70 34 100 40V60H0Z" fill="#7bbf8a"/><path d="M0 48C20 44 40 48 60 44S90 46 100 45V60H0Z" fill="#5ea36e"/>`;
  // speed lines
  for (let i = 0; i < 6; i++) b += ln(4 + i * 3, 38 + i * 4.4, 28 + i * 4, 38 + i * 4.4, '#fff', 1, 'opacity=".5"');
  // track
  b += r(0, 58, 100, 12, '#6a5a52', 0) + r(0, 58, 100, 2.2, '#a89888', 0);
  for (let i = 0; i < 18; i++) b += r(i * 6.4 - 1, 60.4, 3.4, 6, '#4a3a34', 0);
  b += ln(0, 62.5, 100, 62.5, '#cfd4d8', 1) + ln(0, 66.5, 100, 66.5, '#cfd4d8', 1);
  // train body
  const body = 'M4 52V30C4 27 6 26 9 26H64C74 26 84 28 92 40L96 49C97 51 96 52 94 52Z';
  b += e(50, 57.4, 46, 2, '#000', 0, 'opacity=".25"');
  b += p(body, U(k + 'tbody'), 1);
  b += p('M4 46H95.6L97 50C96.6 51.6 95.4 52 94 52H4Z', '#ff9933', 0) + pl('M4 46H95.6', O, .8);
  b += p('M4 41.4H95L93.4 46H4Z', '#1c3f94', 0) + pl('M4 41.4H93.4', '#fff', .6, 'opacity=".5"');
  // windows
  for (let i = 0; i < 6; i++) b += r(10 + i * 8.6, 30, 6, 6.4, '#1b2f5a', 2, 'rx="1.6"') + r(10.8 + i * 8.6, 30.8, 2, 2, '#6a8acb', 0, 'opacity=".8"');
  b += p('M64 28H70C78 28 84 31 88.6 38L66 38Z', '#16264a', 1) + pl('M68 30L80 36', '#6a8acb', 1, 'opacity=".7"');
  b += ln(62.4, 26.4, 62.4, 50, O, .8) + ln(30, 40, 30, 50, O, .5, 'opacity="0"');
  b += c(94.6, 46.4, 1.8, '#fff3b0', 1) + c(94.6, 46.4, .8, '#fff', 0);
  b += pl('M6 28.4H60', '#fff', 1, 'opacity=".9"');
  // pantograph
  b += pl('M30 26L36 21L42 26M36 21V19', O, 1) + ln(30, 19, 42, 19, O, 1.2);
  // bogies
  [16, 38, 64, 84].forEach(x => b += c(x, 54, 3.4, '#2a2a36', 1) + c(x, 54, 1.2, '#b9bcc8', 0));
  b += pl('M0 20H100', O, 0, 'opacity="0"') + ln(0, 17, 100, 17, '#3a2a2a', .8, 'opacity=".5"');
  return { top: '#6fc0ec', bot: '#e8f6fa', defs: lg(k + 'tbody', [[0, '#ffffff'], [.6, '#f1f4f8'], [1, '#c9d0d8']]), body: b };
};

/* ====================== TILES D ====================== */
T.charminar = k => {
  let b = '';
  b += c(80, 14, 8, '#fff3b0', 0, 'opacity=".5"') + cloud(18, 14, 1, '#fff', .85) + bird(56, 12, 1) + bird(64, 16, .8);
  b += r(0, 58, 100, 12, '#c9a070', 0);
  const st = U(k + 'stone');
  // bunting
  b += pl('M0 20Q25 30 50 22T100 20', O, .5);
  for (let i = 0; i < 9; i++) { const x = 6 + i * 11, y = 22 + Math.sin(i * .7) * 2.4 + (i % 2 ? 1 : 0); b += poly([[x, y], [x + 3, y], [x + 1.5, y + 3.6]], ['#e63946', '#ffbe0b', '#0d9488', '#fb5607'][i % 4], 2); }
  // minarets
  const mnr = x => {
    let o = r(x - 3, 20, 6, 38, st, 1) + r(x - 3.8, 30, 7.6, 1.8, '#f0d8a8', 1) + r(x - 3.8, 40, 7.6, 1.8, '#f0d8a8', 1);
    o += r(x - 4.4, 18, 8.8, 2.4, '#f0d8a8', 1) + r(x - 2.2, 12, 4.4, 6.2, st, 1) + domeR(x, 12, 3, 3.8, '#fff2d0', 1) + c(x, 7, 1.2, GD, 0) + ln(x, 7.6, x, 5, GD, .8);
    o += archWin(x - 1.3, 23, 2.6, 5, '#6b4a2a', 2) + archWin(x - 1.3, 45, 2.6, 7, '#6b4a2a', 2);
    return o;
  };
  // main
  b += r(18, 30, 64, 28, st, 1) + r(16, 28.4, 68, 3, '#f0d8a8', 1);
  for (let i = 0; i < 12; i++) b += r(18 + i * 5.4, 25.6, 3.6, 3, '#f0d8a8', 2);
  b += p('M36 58V44C36 38 43 36 50 31C57 36 64 38 64 44V58Z', '#d9b88a', 1) + p('M39.6 58V45C39.6 41 44 39.4 50 35.6C56 39.4 60.4 41 60.4 45V58Z', U(k + 'void'), 1);
  b += pl('M42 58V46.6M58 58V46.6', '#e8c98a', .8, 'opacity=".6"');
  [[22, 5], [29, 5], [66, 5], [73, 5]].forEach(q => { b += archWin(q[0], 42, 5, 10, '#6b4a2a', 1) + archWin(q[0] + 1, 33.4, 3, 5, '#6b4a2a', 2); });
  b += mnr(14) + mnr(86) + mnr(30.4).replace(/./, '.').slice(0, 0);
  // inner minarets (front)
  b += mnr(24) + mnr(76);
  b += pl('M0 58H100', O, 1.2) + r(0, 58, 100, 2, '#a07a4a', 0);
  b += palm(95, 68, 14, -2, .6) + palm(5, 68, 12, 2, .55);
  // stalls
  b += poly([[40, 66], [60, 66], [58, 61], [42, 61]], '#e63946', 1) + pl('M42 61L43 66M46 61L46 66M50 61V66M54 61L54 66M58 61L57 66', '#fff', .8) + r(41, 66, 18, 3, '#7a4a28', 1);
  return { top: '#3ba8a0', bot: '#fff0c8', defs: lg(k + 'stone', [[0, '#f4e2bc'], [1, '#d4b080']], 0, 0, 1, 0) + lg(k + 'void', [[0, '#5a3a22'], [1, '#2a1a10']]), body: b };
};

T.skyline = k => {
  let b = '';
  b += c(80, 16, 7, '#fffbe0', 0) + c(77.6, 14.6, 5.6, 'url(#' + k + 'bg)', 0, 'opacity="0"');
  for (let i = 0; i < 14; i++) b += c((i * 41 + 7) % 92 + 4, (i * 13 + 3) % 22 + 3, .5, '#fff', 0, 'opacity=".7"');
  b += cloud(24, 24, 1.4, '#e8a0b8', .5) + cloud(70, 30, 1.2, '#ffb890', .5);
  const bld = [[2, 36, 12, '#5a6aa8'], [12, 24, 10, '#4a5a98'], [20, 40, 9, '#6a7ab8'], [28, 18, 12, '#3a4a88'], [38, 30, 9, '#5a6aa8'], [46, 12, 13, '#2a3a78'], [58, 28, 10, '#4a5a98'], [66, 20, 11, '#3a4a88'], [76, 36, 9, '#6a7ab8'], [84, 26, 14, '#4a5a98']];
  bld.forEach((q, i) => {
    const [x, y, w, col] = q; const h = 62 - y;
    b += r(x, y, w, h, col, 1) + r(x + w * .6, y, w * .4, h, '#1a2458', 0, 'opacity=".35"');
    b += winGrid(x + 1.2, y + 3, w - 2.4, h - 5, Math.max(2, Math.floor(w / 3)), Math.floor(h / 3.6), '#ffd166', .8, 3 + (i % 3));
    b += pl(`M${x} ${y + .4}H${x + w}`, '#c8d4ff', .8, 'opacity=".6"');
  });
  b += ln(52.5, 12, 52.5, 6, O, .9) + c(52.5, 5.4, 1, '#ff4d4d', 0);
  b += ln(33, 18, 33, 12, O, .9) + c(33, 11.4, .9, '#ff4d4d', 0);
  b += poly([[28, 18], [34, 15], [40, 18]], '#c8d4ff', 1, 'opacity="0"');
  b += r(0, 62, 100, 8, '#1c2252', 0) + r(0, 62, 100, 1.2, '#ffbe0b', 0, 'opacity=".5"');
  for (let i = 0; i < 12; i++) b += c(4 + i * 8.4, 66, .9, i % 2 ? '#ffd166' : '#ff6b6b', 0, 'opacity=".9"');
  return { top: '#2b2a7a', bot: '#ff8a6a', defs: '', body: b };
};

T.vidhana = k => {
  let b = '';
  b += cloud(14, 14, 1, '#fff', .9) + cloud(88, 12, .8, '#fff', .85) + bird(30, 10, 1) + bird(38, 14, .8);
  b += r(0, 58, 100, 12, '#6aae48', 0);
  const g1 = U(k + 'gran');
  // steps
  b += r(24, 60, 52, 2.6, '#e0d0b8', 1) + r(20, 62.6, 60, 2.6, '#d4c4a8', 1) + r(16, 65.2, 68, 2.6, '#c8b898', 1);
  // wings
  b += r(6, 44, 88, 14, g1, 1) + r(4, 42.6, 92, 2.6, '#f0e0d0', 1);
  for (let i = 0; i < 14; i++) { const x = 9 + i * 6; if (x < 28 || x > 68) b += archWin(x, 47, 3.4, 10, '#6a5040', 2) + c(x + 1.7, 47, 1.7, '#f0e0d0', 0); }
  [[12, 1], [88, 1]].forEach(q => { const x = q[0]; b += r(x - 6, 36, 12, 22, g1, 1) + r(x - 7, 34.6, 14, 2.4, '#f0e0d0', 1) + domeR(x, 34.6, 6, 5, U(k + 'dome'), 1) + finial(x, 29, 3); });
  // central
  b += r(28, 36, 44, 22, g1, 1) + r(26, 34.4, 48, 3, '#f0e0d0', 1);
  b += poly([[28, 36], [72, 36], [66, 30.4], [34, 30.4]], '#e8d6c0', 1) + poly([[34, 33], [66, 33], [62, 30.6], [38, 30.6]], '#c9a888', 0, 'opacity=".5"');
  b += c(50, 33.4, 2, '#d4af37', 1);
  for (let i = 0; i < 7; i++) b += r(31 + i * 6.2, 38, 3, 20, '#fdf6ea', 2) + r(30.4 + i * 6.2, 37.4, 4.2, 1.4, '#e0cdb8', 2);
  b += archWin(46.4, 46, 7.2, 12, '#3a2a22', 1);
  // dome tower
  b += r(38, 19, 24, 12, g1, 1) + r(36, 17.6, 28, 2.6, '#f0e0d0', 1);
  for (let i = 0; i < 5; i++) b += archWin(40.4 + i * 4.4, 21.6, 2.6, 7, '#3a2a22', 2);
  b += r(41, 14.4, 18, 3.6, '#e8d6c0', 1) + domeR(50, 14.4, 8.4, 7, U(k + 'dome'), 1) + pl('M44 14C44 9 46 6.6 48.4 5.4M56 14C56 9 54 6.6 51.6 5.4', '#2a5a48', .5, 'opacity=".7"');
  b += pl('M43.6 11.6C44.6 9.6 46.4 8 48 7.4', '#bfe8d8', 1, 'opacity=".8"') + finial(50, 6, 4);
  b += poly([[50, 2.4], [55, 3.6], [50, 4.8]], '#ff9933', 2);
  b += cypress(7, 66, 3, 14) + cypress(93, 66, 3, 14);
  return { top: '#58aee0', bot: '#dcf2f8', defs: lg(k + 'gran', [[0, '#e4b8a2'], [1, '#bf8a74']], 0, 0, 1, 0) + lg(k + 'dome', [[0, '#7cc4a8'], [1, '#2f7a62']], 0, 0, 1, 0), body: b };
};

T.telecom = k => {
  let b = '';
  b += c(50, 22, 40, U(k + 'glow'), 0);
  for (let i = 0; i < 12; i++) b += c((i * 43 + 8) % 92 + 4, (i * 19 + 4) % 24 + 3, .5, '#fff', 0, 'opacity=".7"');
  // waves
  [[10, .9], [17, .65], [24, .4]].forEach(q => { b += pl(`M${50 - q[0] * .9} ${22 - q[0] * .9}Q${50 - q[0] * 1.5} 22 ${50 - q[0] * .9} ${22 + q[0] * .9}`, '#5eead4', 1.4, `opacity="${q[1]}"`) + pl(`M${50 + q[0] * .9} ${22 - q[0] * .9}Q${50 + q[0] * 1.5} 22 ${50 + q[0] * .9} ${22 + q[0] * .9}`, '#5eead4', 1.4, `opacity="${q[1]}"`); });
  [[12, .7], [20, .45]].forEach(q => { b += `<path d="M${50 - q[0]} 22A${q[0]} ${q[0]} 0 0 1 ${50 + q[0]} 22" fill="none" stroke="#ffbe0b" stroke-width="1.1" stroke-linecap="round" opacity="${q[1]}" stroke-dasharray="2 2.4" transform="translate(0 -6)"/>`; });
  // tower
  const tower = (x, top, base, w0, w1, col) => {
    let o = '';
    o += poly([[x - w0, base], [x - w1, top], [x + w1, top], [x + w0, base]], 'none', 1, 'opacity="0"');
    const n = 9;
    for (let i = 0; i < n; i++) {
      const t0 = i / n, t1 = (i + 1) / n, y0 = top + (base - top) * t0, y1 = top + (base - top) * t1, wa = w1 + (w0 - w1) * t0, wb = w1 + (w0 - w1) * t1;
      o += poly([[x - wa, y0], [x + wa, y0], [x + wb, y1], [x - wb, y1]], i % 2 ? '#fff' : '#e63946', 2, 'opacity=".95"');
      o += ln(x - wa, y0, x + wb, y1, O, .5) + ln(x + wa, y0, x - wb, y1, O, .5);
    }
    o += pl(`M${x - w0} ${base}L${x - w1} ${top}M${x + w0} ${base}L${x + w1} ${top}`, O, 1.4);
    return o;
  };
  b += tower(50, 24, 62, 11, 2, '#fff');
  b += ln(50, 24, 50, 14, O, 1) + c(50, 13, 1.3, '#ff4d4d', 0);
  // antenna panels
  [[44.4, 30], [55.6, 30], [44.4, 40], [55.6, 40]].forEach(q => b += r(q[0] - 1.2, q[1] - 3.2, 2.4, 6.4, '#f4f4f4', 1, 'rx=".6"'));
  b += c(50, 22, 2.4, '#ffbe0b', 1) + c(50, 22, 1, '#fff', 0);
  // city
  b += `<path d="M0 62V52H8V56H14V48H22V58H30V54H36V62ZM64 62V54H70V46H80V56H86V50H94V58H100V62Z" fill="#18214f"/>`;
  b += winGrid(15, 50, 6, 8, 2, 2, '#ffd166', .8) + winGrid(71, 48, 8, 6, 3, 2, '#ffd166', .8) + winGrid(88, 52, 5, 5, 2, 2, '#ffd166', .8);
  b += r(0, 62, 100, 8, '#0d1b3e', 0) + r(0, 62, 100, 1, '#5eead4', 0, 'opacity=".5"');
  return { top: '#0a1a4a', bot: '#1a5a7a', defs: rg(k + 'glow', [[0, '#5eead4', .35], [1, '#5eead4', 0]]), body: b };
};

T.raid = k => {
  let b = '';
  b += c(18, 18, 24, U(k + 'siren'), 0);
  for (let i = 0; i < 8; i++) b += `<line x1="18" y1="18" x2="${18 + Math.cos(i * .8 - .2) * 34}" y2="${18 + Math.sin(i * .8 - .2) * 34}" stroke="#ff4d4d" stroke-width="1.2" opacity=".25"/>`;
  // siren
  b += r(10, 22, 16, 4, '#4a4a58', 1) + p('M12 22C12 10 24 10 24 22Z', U(k + 'sir'), 1) + pl('M15 20C15 15 17 13 20 12.4', '#fff', 1.2, 'opacity=".8"') + r(8, 25.6, 20, 3, '#2a2a38', 1);
  // paper
  b += `<g transform="rotate(-6 54 38)">`;
  b += r(32, 12, 40, 50, '#fff5dc', 1) + r(32, 12, 40, 6, '#f0dcae', 1);
  b += pl('M38 24H66M38 28H62M38 32H66M38 36H58', '#b9a27a', 1) + pl('M38 44H50', '#7f1118', 1.6) + pl('M52 52H66', O, 1);
  b += c(38, 15, 1.4, '#c1121f', 0) + pl('M43 15H66', '#7f1118', 1.4);
  b += `<g transform="translate(60 49) rotate(-12)">${c(0, 0, 9, '#c1121f', 0, 'opacity=".92"')}${c(0, 0, 9, 'none', 0, 'stroke="#fbf1dc" stroke-width=".7" stroke-dasharray="1.4 1.2"')}${c(0, 0, 6, 'none', 0, 'stroke="#fbf1dc" stroke-width=".8"')}${poly([[0, -3.4], [1, -1], [3.4, -1], [1.5, .6], [2.2, 3], [0, 1.6], [-2.2, 3], [-1.5, .6], [-3.4, -1], [-1, -1]], '#fbf1dc', 0)}</g>`;
  b += `</g>`;
  // magnifying glass
  b += pl('M70 58L88 66', O, 6.6) + pl('M70 58L88 66', '#7a4a22', 4.4) + pl('M72 59L86 65.4', '#c98a4b', 1);
  b += c(66, 40, 14, '#cfe9ff', 0, 'opacity=".28"') + c(66, 40, 14, 'none', 0, 'stroke="#3a1910" stroke-width="4.6"') + c(66, 40, 14, 'none', 0, 'stroke="#d4af37" stroke-width="3"') + c(66, 40, 11.6, 'none', 0, 'stroke="#f6e08a" stroke-width=".8"');
  b += pl('M58 33C60 30 63 29 66 29', '#fff', 1.6, 'opacity=".9"');
  b += `<clipPath id="${k}lens"><circle cx="66" cy="40" r="11.6"/></clipPath><g clip-path="url(#${k}lens)"><g transform="translate(66 40) scale(1.5) translate(-60 -44)"><path d="M54 40H66M54 44H62" stroke="#3a1910" stroke-width="1.2" fill="none"/><circle cx="60" cy="49" r="3" fill="#c1121f" opacity=".8"/></g></g>`;
  b += star4(90, 12, 3, '#ff9aa0', 'opacity=".8"') + star4(92, 36, 2, '#fff3b0');
  return { top: '#101a48', bot: '#4a1a40', defs: rg(k + 'siren', [[0, '#ff3b3b', .6], [1, '#ff3b3b', 0]]) + lg(k + 'sir', [[0, '#ff8a8a'], [.5, '#e5252a'], [1, '#8a0a10']], 0, 0, 1, 1), body: b };
};

T.colonnade = k => {
  let b = '';
  b += cloud(16, 12, 1, '#fff', .9) + cloud(80, 10, .9, '#fff', .85) + bird(50, 10, 1);
  b += r(0, 56, 100, 14, '#c8b496', 0) + poly([[0, 70], [100, 70], [100, 62], [0, 62]], '#d8c8aa', 0);
  // upper storey (curved)
  b += `<path d="M2 34C30 28 70 28 98 34V44H2Z" fill="${U(k + 'wall')}"${SW}/>`;
  b += `<path d="M2 28C30 22 70 22 98 28V34C70 28 30 28 2 34Z" fill="#fff"${SW}/>`;
  for (let i = 0; i < 13; i++) { const x = 8 + i * 7, y = 32 - Math.sin((x / 100) * Math.PI) * 4 + 2.2; b += r(x - 1.6, y + 2, 3.2, 5, '#6a98b8', 2); }
  b += pl('M2 34C30 28 70 28 98 34', O, 0);
  b += `<path d="M0 22C30 15 70 15 100 22V28C70 22 30 22 0 28Z" fill="#fff" opacity="0"/>`;
  // central parapet
  b += r(44, 22, 12, 12, U(k + 'wall'), 1) + poly([[42, 22], [58, 22], [50, 15]], '#fff', 1) + c(50, 19.6, 1.6, '#6a98b8', 2);
  // columns
  b += r(0, 54, 100, 3, '#e8e0cf', 1) + r(0, 43.2, 100, 3, '#fff', 1);
  for (let i = 0; i < 14; i++) { const x = 4 + i * 7.2; b += r(x - 1.9, 46, 3.8, 8, U(k + 'col'), 1) + r(x - 2.5, 45.4, 5, 1.2, '#fff', 2) + r(x - 2.5, 53.4, 5, 1.2, '#fff', 2); }
  for (let i = 0; i < 13; i++) { const x = 7.6 + i * 7.2; b += r(x - 1.5, 47, 3, 7, '#6a5040', 0, 'opacity=".45"'); }
  b += r(0, 56.6, 100, 1, '#a89878', 0);
  // lamps & tree
  [14, 86].forEach(x => b += ln(x, 66, x, 58, O, 1) + c(x, 57, 1.8, '#ffe28a', 2));
  b += `<circle cx="30" cy="62" r="0" fill="none"/>` + e(92, 60, 6, 5, '#2f8a3c', 1) + e(6, 60, 6, 5, '#3da24a', 1);
  b += c(50, 66, 1.2, '#c1121f', 0) + c(56, 67, 1.2, '#1b66b8', 0) + c(44, 67, 1.2, '#ffbe0b', 0);
  return { top: '#58aee0', bot: '#e6f4f6', defs: lg(k + 'wall', [[0, '#ffffff'], [1, '#efe6d0']]) + lg(k + 'col', [[0, '#e9e0cc'], [.4, '#ffffff'], [1, '#d6ccb4']], 0, 0, 1, 0), body: b };
};

T.indiagate = k => {
  let b = '';
  b += c(50, 36, 38, '#ffe0a8', 0, 'opacity=".35"') + cloud(14, 14, 1, '#ffd0c0', .7) + cloud(86, 12, .9, '#ffc0b8', .7) + bird(30, 8, 1) + bird(70, 6, .8);
  // lawns
  b += r(0, 48, 100, 22, '#4ea244', 0);
  b += poly([[38, 48], [62, 48], [78, 70], [22, 70]], '#d9b88a', 0);
  b += poly([[0, 70], [22, 70], [44, 48], [0, 48]], '#5db854', 0, 'opacity=".6"') + poly([[100, 70], [78, 70], [56, 48], [100, 48]], '#5db854', 0, 'opacity=".6"');
  b += pl('M44 48L26 70M56 48L74 70', '#8a6a48', .8, 'opacity=".5"');
  b += pl('M2 52Q30 50 44 49M98 52Q70 50 56 49', '#3a8a38', 1.4, 'opacity=".6"');
  // gate
  const st = U(k + 'stone');
  b += r(30, 26, 40, 22, st, 1) + r(28, 22.4, 44, 4, '#d9a070', 1) + r(32, 17, 36, 5.6, '#e8b484', 1) + r(36, 14.4, 28, 3, '#d9a070', 1);
  b += r(30, 26, 8, 22, '#b87a4a', 0, 'opacity=".3"') + r(62, 26, 8, 22, '#b87a4a', 0, 'opacity=".3"');
  b += p('M38 48V36C38 28 43 27 50 24C57 27 62 28 62 36V48Z', U(k + 'void'), 1);
  b += p('M41 48V37C41 32 45 30.4 50 28.4C55 30.4 59 32 59 37V48Z', '#ffb870', 0, 'opacity=".7"');
  // inscription lines
  b += pl('M34 20H66', '#8a5a34', .8, 'opacity=".7"') + pl('M38 24.2H62', '#8a5a34', .6, 'opacity=".6"');
  b += pl('M34 26.4H38M62 26.4H66', '#8a5a34', .6);
  b += r(26, 47, 48, 3, '#c98a56', 1);
  // flame
  b += r(44, 52, 12, 3, '#2a2a30', 1) + r(46, 49.6, 8, 3, '#3a3a44', 1) + ln(50, 49.6, 50, 44, '#3a3a44', 1) + flame(50, 51, 1.4);
  b += cypress(12, 62, 3.6, 18, '#2a7a45') + cypress(88, 62, 3.6, 18, '#2a7a45') + cypress(22, 56, 2.6, 10, '#2f8a50') + cypress(78, 56, 2.6, 10, '#2f8a50');
  b += c(32, 64, 1.4, '#fff', 0, 'opacity=".8"') + c(68, 66, 1.4, '#ffbe0b', 0);
  return { top: '#f08a70', bot: '#ffe6b8', defs: lg(k + 'stone', [[0, '#f2c08e'], [1, '#c98a56']], 0, 0, 1, 0) + lg(k + 'void', [[0, '#d9a070'], [1, '#8a5a34']]), body: b };
};

T.csmt = k => {
  let b = '';
  b += cloud(16, 12, 1, '#ffe3d0', .8) + cloud(86, 10, .8, '#ffe3d0', .8) + bird(26, 20, 1) + bird(34, 24, .8);
  b += r(0, 60, 100, 10, '#9a8a7a', 0);
  const st = U(k + 'stone');
  b += '<g transform="translate(50 60) scale(.92) translate(-50 -60)">';
  // wings
  b += r(4, 40, 92, 20, st, 1) + r(2, 38.6, 96, 2.6, '#f4e2c0', 1);
  for (let i = 0; i < 16; i++) { const x = 7 + i * 5.6; if (x < 30 || x > 66) b += `<path d="M${x} 56V47C${x} 44 ${x + 2} 43 ${x + 2} 43C${x + 2} 43 ${x + 4} 44 ${x + 4} 47V56Z" fill="#4a2a1a"${SWT}/>`; }
  b += pl('M4 49H96', '#f4e2c0', 1);
  // end towers
  [[10, 1], [90, 1]].forEach(q => { const x = q[0]; b += r(x - 6, 26, 12, 34, st, 1) + `<path d="M${x - 6} 26L${x} 12L${x + 6} 26Z" fill="#c4573a"${SW}/>` + pl(`M${x - 3} 26L${x} 15M${x + 3} 26L${x} 15`, '#f4e2c0', .6) + finial(x, 12, 3, '#c4573a') + `<path d="M${x - 2} 56V46C${x - 2} 43 ${x} 42 ${x} 42C${x} 42 ${x + 2} 43 ${x + 2} 46V56Z" fill="#4a2a1a"/>` + `<path d="M${x - 1.6} 34V30C${x - 1.6} 28.6 ${x} 28 ${x} 28C${x} 28 ${x + 1.6} 28.6 ${x + 1.6} 30V34Z" fill="#4a2a1a"/>`; });
  [[22, 1], [78, 1]].forEach(q => { const x = q[0]; b += r(x - 3.6, 30, 7.2, 10, st, 1) + `<path d="M${x - 4.4} 30L${x} 22L${x + 4.4} 30Z" fill="#c4573a"${SW}/>`; });
  // central
  b += r(30, 30, 40, 30, st, 1) + r(28, 28.6, 44, 2.6, '#f4e2c0', 1);
  b += p('M38 60V44C38 38 44 37 50 33C56 37 62 38 62 44V60Z', '#f4e2c0', 1) + p('M41.4 60V45C41.4 41 45 40 50 36.6C55 40 58.6 41 58.6 45V60Z', '#3a2218', 0);
  // dome drum
  b += `<path d="M36 28.6V24H64V28.6Z" fill="${st}"${SW}/>` + r(38, 14, 24, 10, st, 1);
  for (let i = 0; i < 5; i++) b += `<path d="M${40 + i * 4.4} 24V19C${40 + i * 4.4} 17.4 ${41.2 + i * 4.4} 17 ${41.2 + i * 4.4} 17C${41.2 + i * 4.4} 17 ${42.4 + i * 4.4} 17.4 ${42.4 + i * 4.4} 19V24Z" fill="#4a2a1a"/>`;
  b += r(36.4, 12, 27.2, 2.6, '#f4e2c0', 1);
  const pr = profile(50, 12, 11, 12, 2.2, 16);
  b += p(pr.d, U(k + 'dome'), 1);
  for (let i = 1; i < 5; i++) b += pl(`M50 1.4V11`, '#ffd9a8', 0, 'opacity="0"');
  b += pl('M44 11C44 7 46 4 50 1.6M56 11C56 7 54 4 50 1.6', '#ffd9a8', .6, 'opacity=".7"');
  b += c(50, .8, 1.4, GD, 1) + poly([[48.4, 1.6], [50, -2], [51.6, 1.6]], GD, 0);
  b += '</g>';
  b += pl('M0 60H100', O, 1.2);
  b += r(0, 61, 100, 9, '#5a4a40', 0) + ln(0, 65.4, 100, 65.4, '#e8c98a', .8, 'stroke-dasharray="3 3"');
  b += `<g transform="translate(70 66)"><rect x="-6" y="-3" width="12" height="5" rx="1.4" fill="#ffbe0b" stroke="${O}" stroke-width=".8"/><rect x="-4" y="-5" width="7" height="2.4" rx=".6" fill="#222" stroke="${O}" stroke-width=".6"/><circle cx="-3" cy="2" r="1.3" fill="${O}"/><circle cx="3" cy="2" r="1.3" fill="${O}"/></g>`;
  return { top: '#ee8a74', bot: '#ffe3b8', defs: lg(k + 'stone', [[0, '#f0d4a4'], [1, '#c8a070']], 0, 0, 1, 0) + lg(k + 'dome', [[0, '#e4906a'], [1, '#a84a30']], 0, 0, 1, 0), body: b };
};

T.luxury = k => {
  let b = '';
  b += c(50, 34, 32, U(k + 'glow'), 0);
  for (let i = 0; i < 6; i++) b += `<line x1="50" y1="34" x2="${50 + Math.cos(i * 1.05) * 44}" y2="${34 + Math.sin(i * 1.05) * 44}" stroke="#f3d77a" stroke-width="1.6" opacity=".1"/>`;
  // velvet cushion
  b += `<path d="M14 56C14 50 30 48 50 48C70 48 86 50 86 56C86 63 70 66 50 66C30 66 14 63 14 56Z" fill="${U(k + 'velvet')}"${SW}/>`;
  b += pl('M20 55C32 58 68 58 80 55', '#e2506a', .8, 'opacity=".7"') + pl('M16 56L10 58M84 56L90 58', GD, 1.4) + c(9.4, 58.6, 1.4, GD, 0) + c(90.6, 58.6, 1.4, GD, 0);
  // ring
  b += e(50, 44, 15.4, 15.4, 'none', 0, 'stroke="#3a1910" stroke-width="7.6"');
  b += e(50, 44, 15.4, 15.4, 'none', 0, 'stroke="url(#' + k + 'gold)" stroke-width="5.4"');
  b += `<path d="M36.4 38A15.4 15.4 0 0 1 56 29.6" fill="none" stroke="#fff6c8" stroke-width="1.2" stroke-linecap="round" opacity=".9"/>`;
  // setting & gem
  b += p('M42 32L44 26H56L58 32Z', U(k + 'gold'), 1);
  b += p('M42 24L46 17H54L58 24L50 34Z', '#d6f6ff', 1);
  b += poly([[46, 17], [54, 17], [52, 24], [48, 24]], '#fff', 2) + poly([[42, 24], [46, 17], [48, 24]], '#8ad4ee', 2) + poly([[58, 24], [54, 17], [52, 24]], '#6cc1e2', 2) + poly([[42, 24], [48, 24], [50, 34]], '#5ab4d8', 2) + poly([[58, 24], [52, 24], [50, 34]], '#4aa4cc', 2);
  b += pl('M42 24H58', O, .8);
  b += star4(42, 14, 5.4, '#fff') + star4(62, 20, 3.4, '#fff8c0') + star4(30, 28, 2.6, '#fff8c0') + star4(72, 36, 2.2, '#fff');
  // tag
  b += pl('M82 20C74 24 68 40 58 50', O, 2.2, 'opacity="0"');
  b += `<g transform="translate(77 26) rotate(14)"><path d="M0 -8C-4 -8 -6 -5 -6 -2V9C-6 11 -5 12 -3 12H3C5 12 6 11 6 9V-2C6 -5 4 -8 0 -8Z" fill="${U(k + 'tag')}"${SW}/><circle cx="0" cy="-4" r="1.6" fill="#3a1910"/>${rupee(-3.2, 0, .5, '#7f1118', 2.4)}</g>`;
  b += pl('M77 17C70 20 64 28 58 36', '#d4af37', 1) + c(58, 36.6, 1.2, GD, 0);
  b += e(50, 66, 38, 2.4, '#000', 0, 'opacity=".25"');
  return { top: '#3a0a30', bot: '#7a1a40', defs: rg(k + 'glow', [[0, '#ffbe0b', .35], [1, '#ffbe0b', 0]]) + lg(k + 'velvet', [[0, '#c4264a'], [1, '#6a0a28']]) + lg(k + 'tag', [[0, '#fff8e5'], [1, '#e8d4a0']], 0, 0, 1, 1), body: b };
};

T.bkc = k => {
  let b = '';
  b += c(78, 14, 7, '#fff3b0', 0, 'opacity=".4"') + cloud(18, 12, 1, '#ffd0c0', .7) + cloud(84, 24, .8, '#ffc0b0', .7);
  b += r(0, 58, 100, 12, '#3a3a56', 0) + r(0, 58, 100, 1, '#7a7aa8', 0, 'opacity=".6"');
  const tw = (x, y, w, f) => r(x, y, w, 58 - y, U(k + f), 1) + r(x + w * .62, y, w * .38, 58 - y, '#0a1a4a', 0, 'opacity=".3"') + winGrid(x + 1, y + 2, w - 2, 58 - y - 3, Math.max(2, Math.floor(w / 3.2)), Math.floor((58 - y) / 3.6), '#cfe8ff', .7, 4) + pl(`M${x} ${y}H${x + w}`, '#fff', .8, 'opacity=".6"');
  b += tw(2, 28, 12, 'g1') + tw(12, 18, 10, 'g2') + tw(78, 20, 10, 'g2') + tw(88, 30, 10, 'g1') + tw(68, 34, 10, 'g1');
  // diamond building
  const dia = 'M50 8L72 34L50 60L28 34Z';
  b += p(dia, U(k + 'dia'), 1);
  b += poly([[50, 8], [72, 34], [50, 34]], '#e6fbff', 2, 'opacity=".9"') + poly([[50, 8], [28, 34], [50, 34]], '#9ae0f4', 2) + poly([[28, 34], [50, 34], [50, 60]], '#5ab8e0', 2) + poly([[72, 34], [50, 34], [50, 60]], '#2e8cc8', 2);
  b += pl('M39 21L50 34L61 21M33.4 27.6L50 34L66.6 27.6M39 47L50 34L61 47', '#fff', .5, 'opacity=".7"');
  b += pl('M28 34H72', '#fff', .6, 'opacity=".6"') + p(dia, 'none', 1);
  b += star4(46, 22, 4.4, '#fff') + star4(62, 40, 2.6, '#fff8c0') + c(50, 8, 1.2, '#ff4d4d', 0) + ln(50, 8, 50, 3.6, O, .9);
  b += r(34, 58, 32, 1.6, '#cfd8e8', 0, 'opacity=".6"');
  b += `<g transform="translate(0 116) scale(1 -1)" opacity="0.18"><path d="${dia}" fill="#7ad0ee"/></g>`;
  b += pl('M0 63H100M0 67H100', '#7a7aa8', .5, 'opacity=".5"') + pl('M6 65H14M26 65H34M46 65H54M66 65H74M86 65H94', '#ffd166', 1, 'opacity=".8"');
  return { top: '#3a5ab8', bot: '#ff9a7a', defs: lg(k + 'g1', [[0, '#6ab6f0'], [1, '#1f5aa8']], 0, 0, 1, 1) + lg(k + 'g2', [[0, '#9ad8ff'], [1, '#3a7ac8']], 0, 0, 1, 1) + lg(k + 'dia', [[0, '#bff0ff'], [1, '#2e8cc8']], 0, 0, 1, 1), body: b };
};

T.sebi = k => {
  let b = '';
  for (let i = 1; i < 6; i++) b += ln(4, i * 11, 96, i * 11, '#fff', .4, 'opacity=".12"');
  for (let i = 1; i < 9; i++) b += ln(i * 10, 4, i * 10, 66, '#fff', .4, 'opacity=".1"');
  // candles
  const cs = [[8, 14, 22, 'g'], [17, 18, 28, 'g'], [26, 24, 18, 'r'], [35, 22, 32, 'r'], [44, 30, 22, 'r'], [53, 36, 46, 'r'], [62, 42, 54, 'r']];
  const cand = (x, open, close, bull, wh, wl) => {
    const col = bull ? '#2ecc71' : '#ff4d4d', y = Math.min(open, close), h = Math.abs(close - open) + 3;
    return ln(x + 3, y - wh, x + 3, y + h + wl, col, 1) + r(x, y, 6, h, col, 2);
  };
  b += cand(8, 24, 14, 1, 3, 2) + cand(17, 20, 12, 1, 4, 2) + cand(26, 14, 24, 0, 3, 3) + cand(35, 20, 36, 0, 4, 3) + cand(44, 32, 38, 0, 3, 4) + cand(53, 34, 52, 0, 3, 3) + cand(62, 50, 58, 0, 2, 2);
  b += pl('M6 22L24 14L44 30L66 56', '#ffbe0b', 1.4, 'stroke-dasharray="2.4 2"') + poly([[70, 62], [60, 58], [66, 52]], '#ff4d4d', 1);
  // switch panel
  b += r(70, 12, 26, 50, '#2a2a34', 1, 'rx="3"') + r(72, 14, 22, 46, '#3a3a48', 2, 'rx="2"');
  for (let i = 0; i < 6; i++) b += poly([[72 + i * 4, 14], [76 + i * 4, 14], [72 + i * 4 - 4, 18], [68 + i * 4, 18]], i % 2 ? '#1a1a22' : '#ffbe0b', 0, 'opacity="0"');
  b += r(72, 14, 22, 5, '#ffbe0b', 2) + r(72, 55, 22, 5, '#ffbe0b', 2);
  for (let i = 0; i < 6; i++) b += poly([[72 + i * 4, 14], [75 + i * 4, 14], [73 + i * 4, 19], [70 + i * 4, 19]], '#1a1a22', 0, 'opacity=".85"').replace('70', '72');
  b += c(83, 26, 3.4, '#ff4d4d', 1) + c(83, 26, 3.4, U(k + 'led'), 0) + c(82, 25, 1, '#fff', 0, 'opacity=".8"');
  b += r(76, 32, 14, 18, '#14141c', 1, 'rx="2"') + r(81, 34, 4, 14, '#555', 0);
  b += poly([[80, 38], [86, 38], [88, 47], [78, 47]], '#e5252a', 1) + c(83, 47, 3.8, '#ff4d4d', 1) + pl('M80.4 40L79.6 45', '#ffb3b3', .8, 'opacity=".8"');
  b += ln(72, 31, 94, 31, '#555', .6, 'opacity="0"');
  return { top: '#0b1236', bot: '#20204a', defs: rg(k + 'led', [[0, '#ff9a9a'], [1, '#e5252a']], .4, .4, .7), body: b };
};

T.sealink = k => {
  let b = '';
  b += c(30, 40, 22, '#ffe3a0', 0, 'opacity=".35"') + c(30, 40, 10, '#ffd166', 0) + c(30, 40, 6.6, '#fffbe0', 0);
  b += cloud(70, 14, 1.1, '#ff9aa8', .6) + cloud(20, 14, .8, '#ffb08a', .6) + bird(60, 24, 1) + bird(68, 20, .8);
  b += `<path d="M0 48V44H4V40H9V44H14V46H100V48Z" fill="#5a2a62" opacity=".6"/>`;
  b += r(0, 48, 100, 22, U(k + 'sea'), 0);
  for (let i = 0; i < 7; i++) b += pl(`M${4 + i * 14} ${52 + (i * 7) % 14}h${6 + (i % 3) * 4}`, '#ffd29a', .7, 'opacity=".5"');
  // reflections of lights
  for (let i = 0; i < 5; i++) b += ln(18 + i * 16, 52, 18 + i * 16, 60 + i, '#ffe9a0', .8, 'opacity=".4"');
  // deck
  b += `<path d="M0 49C20 47 34 45 50 45S82 47 100 50V52C82 49 66 47 50 47S20 49 0 51Z" fill="#2a1a3a"${SW}/>`;
  b += pl('M0 48.8C20 46.8 34 44.8 50 44.8S82 46.8 100 49.8', '#c8a8d8', .6);
  // towers (inverted Y)
  const twr = (x, h) => pl(`M${x - 4.4} 46.4L${x - 1.2} ${46 - h * .55}L${x} ${46 - h}L${x + 1.2} ${46 - h * .55}L${x + 4.4} 46.4`, '#2a1a3a', 0) + `<path d="M${x - 3} 47V${46 - h * .5}L${x - 1.2} ${46 - h}H${x + 1.2}L${x + 3} ${46 - h * .5}V47Z" fill="${U(k + 'tw')}"${SW}/>` + `<path d="M${x - 5} 47L${x - 1.6} ${46 - h * .5}H${x + 1.6}L${x + 5} 47Z" fill="${U(k + 'tw')}"${SW}/>` + c(x, 46 - h - .6, 1, '#ff4d4d', 0);
  const cables = (x, h, dir) => {
    let o = '';
    for (let i = 1; i <= 7; i++) {
      const ty = 46 - h + 2 + i * (h * .08), dx = dir * (5 + i * 5.2);
      o += ln(x, ty, x + dx, 45.6 + (dir * dx > 0 ? Math.abs(dx) * -.0 : 0) + (Math.abs(x + dx - 50) * .028), '#ffd9a8', .65, 'opacity=".95"');
    }
    return o;
  };
  const tx1 = 34, tx2 = 66, th = 32;
  b += cables(tx1, th, -1) + cables(tx1, th, 1) + cables(tx2, th, -1) + cables(tx2, th, 1);
  b += twr(tx1, th) + twr(tx2, th);
  for (let i = 0; i < 12; i++) b += c(6 + i * 8.6, 45.4 + Math.abs(6 + i * 8.6 - 50) * .028 - 1, .6, '#ffe9a0', 0);
  b += r(0, 68, 100, 2, '#2a1a3a', 0, 'opacity="0"');
  b += `<g transform="translate(84 62)"><path d="M-6 0L-4 -3H4L6 0Z" fill="#fff" stroke="${O}" stroke-width=".7"/><path d="M-1 -3V-7L3 -3Z" fill="#ffbe0b" stroke="${O}" stroke-width=".6"/></g>`;
  return { top: '#4a3a9a', bot: '#ff9a6a', defs: lg(k + 'sea', [[0, '#f08a6a'], [.4, '#8a4a7a'], [1, '#2a2058']]) + lg(k + 'tw', [[0, '#e8c8e8'], [1, '#6a4a8a']], 0, 0, 1, 0), body: b };
};

T.ipo = k => {
  let b = '';
  b += c(50, 36, 40, U(k + 'glow'), 0);
  for (let i = 0; i < 14; i++) b += star4((i * 43 + 7) % 92 + 4, (i * 19 + 4) % 30 + 4, 1.2, '#fff3b0', 'opacity=".8"');
  // candles
  const cd = [[8, 52, 34, 'g'], [18, 46, 28, 'g'], [28, 50, 22, 'g'], [78, 40, 22, 'g'], [88, 34, 14, 'g']];
  cd.forEach(q => { b += ln(q[0] + 3, q[2] - 4, q[0] + 3, q[1] + 6, '#3a1910', 1) + r(q[0], q[2], 6, q[1] - q[2], '#2ecc71', 1) + r(q[0] + 1, q[2] + 1.4, 1.6, q[1] - q[2] - 3, '#9af0b8', 0, 'opacity=".7"'); });
  b += pl('M6 62L22 50L36 54L58 36L96 8', '#fff', 1.4, 'stroke-dasharray="2 2.4" opacity=".6"');
  // exhaust and smoke
  b += c(34, 62, 8, '#fff', 0, 'opacity=".85"') + c(44, 64, 7, '#fff', 0, 'opacity=".85"') + c(26, 64, 6, '#ffe9d0', 0, 'opacity=".85"') + c(56, 66, 6, '#ffe9d0', 0, 'opacity=".8"') + c(40, 58, 5, '#fff', 0, 'opacity=".9"');
  // rocket
  b += `<g transform="translate(58 38) rotate(40)">`;
  b += `<path d="M-5 14C-3 24 3 24 5 14C3 18 -3 18 -5 14Z" fill="#ffbe0b"${SW}/><path d="M-3 14C-1 22 1 22 3 14Z" fill="#fff6cc"/>`;
  b += p('M-8 4L-14 16L-8 13Z', '#c1121f', 1) + p('M8 4L14 16L8 13Z', '#c1121f', 1);
  b += p('M0 -20C8 -12 8 2 6 14H-6C-8 2 -8 -12 0 -20Z', '#fbf1dc', 1) + p('M0 -20C8 -12 8 2 6 14H3C5 2 4 -10 0 -20Z', '#d8c8a8', 0, 'opacity=".55"');
  b += p('M0 -20C4 -17 6 -14 6.6 -11H-6.6C-6 -14 -4 -17 0 -20Z', '#c1121f', 1);
  b += c(0, -3, 3.6, '#2a6fa0', 1) + c(-1, -4, 1, '#fff', 0, 'opacity=".8"') + r(-6, 6, 12, 2, '#ff9933', 0);
  b += rupee(-2.4, 8.4, .0, '#fff', 0);
  b += `</g>`;
  b += star4(14, 20, 3.4, '#fff') + star4(90, 56, 2.6, '#fff') + star4(76, 14, 2, '#fff3b0');
  return { top: '#fb5607', bot: '#ffbe0b', defs: rg(k + 'glow', [[0, '#fff3b0', .6], [1, '#fff3b0', 0]]), body: b };
};

T.gateway = k => {
  let b = '';
  b += c(76, 18, 9, '#fff3b0', 0, 'opacity=".5"') + c(76, 18, 5, '#fffbe0', 0) + cloud(18, 14, 1, '#ffd9c0', .8) + cloud(50, 8, .7, '#ffd0b8', .8) + bird(34, 22, 1) + bird(42, 18, .8);
  b += r(0, 50, 100, 20, U(k + 'sea'), 0);
  for (let i = 0; i < 9; i++) b += pl(`M${4 + i * 11} ${54 + (i * 7) % 14}h${5 + (i % 3) * 3}`, '#cfe9f5', .7, 'opacity=".55"');
  const st = U(k + 'stone');
  // quay & steps
  b += poly([[14, 60], [86, 60], [92, 66], [8, 66]], '#a89070', 1);
  b += poly([[22, 60], [78, 60], [72, 54], [28, 54]], '#c4a880', 1);
  for (let i = 0; i < 4; i++) b += pl(`M${24 + i * 2} ${55 + i * 1.5}H${76 - i * 2}`, '#8a6a48', .6, 'opacity=".6"');
  // main block
  b += r(26, 22, 48, 33, st, 1);
  b += r(24, 19.4, 52, 3.4, '#d4a874', 1);
  // turrets
  [[28, 1], [72, 1]].forEach(q => { const x = q[0]; b += r(x - 4.6, 12, 9.2, 10, st, 1) + `<path d="M${x - 5.6} 12L${x - 3} 8H${x + 3}L${x + 5.6} 12Z" fill="#d4a874"${SW}/>` + domeR(x, 8, 3.4, 4.4, '#e8c490', 1) + finial(x, 4, 2.6) + archWin(x - 1.4, 14, 2.8, 5, '#4a2a18', 2); });
  // parapet arches
  for (let i = 0; i < 5; i++) b += archWin(36.4 + i * 5.6, 12.4, 3.6, 7, '#6a4a2a', 1);
  b += r(34, 11, 32, 1.8, '#d4a874', 1);
  b += domeR(50, 11, 6, 3.4, '#e8c490', 1) + pl('M50 4V2', O, .8);
  // main arch
  b += p('M36 55V36C36 28 43 27 50 22C57 27 64 28 64 36V55Z', '#e8c490', 1) + p('M39 55V37C39 31 44.4 29.6 50 26C55.6 29.6 61 31 61 37V55Z', U(k + 'void'), 1);
  b += p('M42 55V40C42 36 46 34.6 50 32.4C54 34.6 58 36 58 40V55Z', '#7ad0e8', 0, 'opacity=".9"');
  b += e(50, 46, 4, 2.4, '#fff', 0, 'opacity=".6"');
  // side arches
  [[27.5, 1], [66.5, 1]].forEach(q => { b += archWin(q[0], 40, 6, 15, '#6a4a2a', 1); });
  b += pl('M26 29H36M64 29H74', '#b48a5a', .8, 'opacity=".7"');
  b += r(26, 55, 48, 2, '#b48a5a', 0, 'opacity=".7"');
  // boats
  b += `<g transform="translate(14 64)"><path d="M-8 0H8L6 3H-6Z" fill="#fff" stroke="${O}" stroke-width=".8"/><path d="M-1 0V-9L5 0Z" fill="#e63946" stroke="${O}" stroke-width=".7"/><line x1="-1" y1="-9.4" x2="-1" y2="0" stroke="${O}" stroke-width=".7"/></g>`;
  b += `<g transform="translate(88 62) scale(.8)"><path d="M-8 0H8L6 3H-6Z" fill="#c1121f" stroke="${O}" stroke-width="1"/><path d="M-1 0V-8L4 0Z" fill="#fbf1dc" stroke="${O}" stroke-width=".8"/></g>`;
  return { top: '#ee8a74', bot: '#ffe0b0', defs: lg(k + 'sea', [[0, '#e8a07a'], [.2, '#3a8ab0'], [1, '#14507a']]) + lg(k + 'stone', [[0, '#e6c08a'], [1, '#b48a5a']], 0, 0, 1, 0) + lg(k + 'void', [[0, '#8a5a34'], [1, '#4a2a18']]), body: b };
};

/* fallback: pleasant generic skyline */
T.__fallback = k => {
  let b = '';
  b += c(78, 16, 8, '#fff3b0', 0, 'opacity=".5"') + c(78, 16, 4.6, '#fffbe0', 0) + cloud(20, 14, 1, '#fff', .8);
  b += r(0, 54, 100, 16, '#6aae48', 0);
  [[8, 34, 14, '#e8a97a'], [22, 24, 12, '#c4573a'], [34, 38, 10, '#e0c08a'], [58, 30, 14, '#d4774a'], [72, 22, 12, '#e8c490'], [84, 36, 12, '#c98a4b']].forEach((q, i) => {
    b += r(q[0], q[1], q[2], 54 - q[1], q[3], 1) + winGrid(q[0] + 2, q[1] + 4, q[2] - 4, 54 - q[1] - 8, 2, Math.floor((54 - q[1] - 8) / 5), '#4a2a1a', 1.4) + (i % 2 ? '' : domeR(q[0] + q[2] / 2, q[1], q[2] / 2, 5, GD, 1));
  });
  b += onion(48, 54, 6, 14, '#fff6e0', 1) + finial(48, 40, 4);
  return { top: '#6ab8e8', bot: '#fdecc8', defs: '', body: b };
};

/* ====================== TOKENS ====================== */
const TK = {};
function tokWrap(key, color, inner, defs) {
  color = /^#[0-9a-f]{3,6}$/i.test(color || '') ? color : '#c0392b';
  const k = 'tk' + key + color.replace('#', '') + '_';
  const dk = shade(color, -.45), lt = shade(color, .45);
  const base = e(32, 58, 25, 4.6, '#000', 0, 'opacity=".28"')
    + `<path d="M10 53V56C10 60.4 20 63 32 63S54 60.4 54 56V53Z" fill="${dk}"${SW}/>`
    + e(32, 53, 22, 6.6, U(k + 'disc'), 1) + e(32, 53, 17.6, 4.6, 'none', 0, `stroke="${lt}" stroke-width=".9" opacity=".8"`)
    + `<path d="M13 55C18 59 46 59 51 55" fill="none" stroke="${lt}" stroke-width=".9" opacity=".5" stroke-linecap="round"/>`;
  const dd = rg(k + 'disc', [[0, lt], [1, color]], .4, .3, .8) + lg(k + 'gold', GOLDG, 0, 0, 1, 1) + lg(k + 'silver', [[0, '#ffffff'], [.5, '#c4ccd6'], [1, '#7a8494']], 0, 0, 1, 1) + (defs ? defs(k) : '');
  return `<svg ${NS} viewBox="0 0 64 64" class="art token" role="img" aria-label="${key}"><defs>${dd}</defs>${base}${inner(k)}</svg>`;
}
TK.chai = k => {
  let o = '';
  o += e(32, 49, 22, 5.2, U(k + 'silver'), 1) + e(32, 48.2, 15, 3.2, '#e6ebf0', 2);
  o += pl('M46 29C54 28 56 37 48 40', O, 4.6) + pl('M46 29C54 28 56 37 48 40', '#f4efe3', 2.6);
  o += p('M15 25H49C49 38 43 46 32 46C21 46 15 38 15 25Z', U(k + 'cup'), 1);
  o += p('M15 31H49C48.6 33 48.2 35 47.4 36.6H16.6C15.8 35 15.4 33 15 31Z', '#172554', 0, 'opacity=".9"');
  for (let i = 0; i < 5; i++) o += c(21 + i * 5.5, 33.8, 1.2, GD, 0) + star4(23.8 + i * 5.5, 33.8, 1, '#ffbe0b');
  o += pl('M15 31H49M16.6 36.6H47.4', GD, .8);
  o += pl('M19 28C19 34 22 40 26 43', '#fff', 1.4, 'opacity=".8"');
  o += e(32, 25, 17, 4.2, '#d4af37', 1) + e(32, 25.3, 15.2, 3.4, '#b7712e', 0) + e(30, 25.2, 8, 1.6, '#d9a066', 0, 'opacity=".8"');
  o += pl('M26 19C22 15 30 12 26 8M33 20C29 15 38 12 34 7M40 19C37 16 43 13 40 9', '#fff', 1.8, 'opacity=".85"') + pl('M26 19C22 15 30 12 26 8M33 20C29 15 38 12 34 7M40 19C37 16 43 13 40 9', '#c8d0d8', .5);
  return o;
};
TK.chai.defs = k => lg(k + 'cup', [[0, '#ffffff'], [.6, '#f1e8d4'], [1, '#c9b891']], 0, 0, 1, 0);

TK.ambassador = k => {
  let o = '';
  const body = 'M5 46V36C5 34 6 33 8 33L14 32C16 27 21 24 28 24H38C45 24 49 28 51 32L57 33C59 33.4 60 35 60 37V46Z';
  o += p(body, U(k + 'car'), 1);
  o += p('M5 41H60V46H5Z', '#000', 0, 'opacity=".12"');
  o += p('M17 32C18 28 21 26 28 26H31V32Z', '#9cc4d8', 1) + p('M34 26H38C43 26 46 29 48 32H34Z', '#9cc4d8', 1) + pl('M19 31C20 29 22 28 25 27.6', '#fff', 1, 'opacity=".8"');
  o += pl('M32.5 26V32', O, 1.2) + pl('M6 38.4H59', '#e8ecf0', 1) + pl('M6 39.4H59', O, .5, 'opacity=".5"');
  o += c(57.6, 36.4, 2.6, '#fff6cc', 1) + c(57.6, 36.4, 1, GD, 0) + r(58.4, 40.6, 3, 4.4, U(k + 'silver'), 1) + pl('M55 40.6V45', '#aab', 1);
  o += r(3, 44.4, 6, 2.2, U(k + 'silver'), 2) + c(5, 39.6, 1.2, '#e5252a', 0);
  o += pl('M26 34.6H30', '#b8c0c8', 1.2);
  [[16, 46], [47, 46]].forEach(q => { o += c(q[0], q[1], 6.4, '#1a1a22', 1) + c(q[0], q[1], 4.4, '#f1f1ea', 1) + c(q[0], q[1], 2.4, U(k + 'silver'), 2) + c(q[0], q[1], .8, O, 0); });
  o += pl('M20 24.6C24 23 34 23 38 24.6', '#fff', 1.2, 'opacity=".8"');
  return o;
};
TK.ambassador.defs = k => lg(k + 'car', [[0, '#fff8e2'], [.55, '#f1e1b8'], [1, '#c9b27e']]);

TK.rickshaw = k => {
  let o = '';
  o += p('M10 24C10 17 18 14 30 14C42 14 49 18 51 24Z', '#1a1a22', 1) + pl('M14 19C18 16 26 15 32 15', '#555a68', 1.2) + pl('M10 24H51', '#ffbe0b', 1.4);
  o += pl('M12 24V40M48 24L51 40', O, 2.4) + pl('M12 24V40M48 24L51 40', '#2a2a2a', 1.2);
  o += p('M12 25H46V38H12Z', '#2a2a30', 1) + p('M14 26H27V36H14Z', '#6a4a3a', 2) + p('M29 26H45V36H29Z', '#7a5a4a', 2);
  o += p('M44 24L52 24L58 34C59 36 58 38 56 38H44Z', '#9cc4d8', 1) + pl('M46 26L54 34', '#fff', 1, 'opacity=".7"');
  o += p('M7 38V30C7 27 9 26 12 26H46L50 38V46H7Z', U(k + 'yel'), 1) + p('M7 38H50V41H7Z', '#1a1a22', 0) + pl('M7 38H50', O, .8);
  o += p('M49 36C54 36 59 38 60 42V46H49Z', U(k + 'yel'), 1) + c(58, 41, 1.6, '#fff6cc', 1);
  o += pl('M10 30H44', '#fff', 1, 'opacity=".5"');
  o += r(5, 44, 7, 2.2, '#c9c9d0', 2) + e(54, 36, 0, 0, 'none', 0);
  o += c(14, 46.4, 5.4, '#1a1a22', 1) + c(14, 46.4, 2.6, '#c9c9d0', 2) + c(52, 46.4, 5, '#1a1a22', 1) + c(52, 46.4, 2.4, '#c9c9d0', 2);
  return o;
};
TK.rickshaw.defs = k => lg(k + 'yel', [[0, '#ffe45c'], [1, '#e8a800']]);

TK.bull = k => `<g>${bullShape(k, 'translate(1.5 11) scale(.99)')}</g>`;
TK.bull.defs = k => bullGrad(k);

TK.vande = k => {
  let o = '';
  const body = 'M3 48V28C3 25 5 24 8 24H36C46 24 54 27 60 36L62 44C62.4 46.4 61.4 48 59 48Z';
  o += p(body, U(k + 'tb'), 1);
  o += p('M3 41H61.4L62 44.4C62 46.4 60.6 48 59 48H3Z', '#ff9933', 0) + p('M3 35.6H59.6L61 41H3Z', '#1c3f94', 0) + pl('M3 41H61.4M3 35.6H59.6', O, .7);
  for (let i = 0; i < 3; i++) o += r(8 + i * 10, 27.6, 7, 5.6, '#1b2f5a', 2, 'rx="1.6"') + r(9 + i * 10, 28.4, 2.4, 1.8, '#6a8acb', 0);
  o += p('M38 26H42C50 26 55 29 58.4 34H40Z', '#16264a', 1) + pl('M42 28L52 33', '#6a8acb', 1, 'opacity=".8"');
  o += c(60.8, 40, 1.6, '#fff3b0', 1) + pl('M4 26.4H34', '#fff', 1, 'opacity=".9"');
  o += pl('M16 24L22 19L28 24M22 19V17', O, 1) + ln(16, 17, 28, 17, O, 1.2);
  [10, 22, 48].forEach(x => o += c(x, 48, 3.4, '#2a2a36', 1) + c(x, 48, 1.2, '#b9bcc8', 0));
  return o;
};
TK.vande.defs = k => lg(k + 'tb', [[0, '#ffffff'], [.6, '#f1f4f8'], [1, '#c9d0d8']]);

TK.kalash = k => {
  let o = '';
  o += p('M20 25C14 19 26 13 32 13C38 13 50 19 44 25Z', '#2f9e44', 1) + p('M26 24C18 18 20 8 25 6C23 13 27 18 30 22ZM38 24C46 18 44 8 39 6C41 13 37 18 34 22Z', '#37b24d', 1);
  o += pl('M32 22V9', '#1e7a32', .8) + pl('M25 7.4C27 12 28 17 30 21M39 7.4C37 12 36 17 34 21', '#8fe0a0', .6, 'opacity=".7"');
  o += c(32, 18, 8.2, '#8d5524', 1) + c(29, 15.4, 2.6, '#c98a4b', 0, 'opacity=".7"') + pl('M27 12C29 10 35 10 37 12', '#d9a066', 1.2) + c(32, 16.2, .8, O, 0) + c(29.6, 18, .8, O, 0) + c(34.4, 18, .8, O, 0);
  o += r(21, 25, 22, 3.6, U(k + 'gold'), 1) + p('M22 28.6H42L45 33C51 40 47 49 32 49C17 49 13 40 19 33Z', U(k + 'gold'), 1);
  o += p('M20 33H44L45.6 35.4C45.8 36.4 45.4 37 44.4 37H19.6C18.6 37 18.2 36.4 18.4 35.4Z', '#c1121f', 1);
  o += pl('M22 41C27 43 37 43 42 41', '#8f6a12', .8) + c(32, 39, 0, 'none', 0);
  for (let i = 0; i < 5; i++) o += star4(22 + i * 5, 36, .9, '#ffe98a');
  o += pl('M22 31C19 37 20 44 25 47', '#fff6c8', 1.4, 'opacity=".8"');
  o += e(32, 49, 12, 2, U(k + 'gold'), 1);
  return o;
};
TK.kalash.defs = k => '';

/* ====================== MANDALA ====================== */
function mandala() {
  const k = 'mdl_', cx = 200, G = `url(#${k}g)`;
  let o = '';
  const pt = (a, rr) => [cx + Math.cos(a) * rr, cx + Math.sin(a) * rr];
  // reusable petals pointing up from origin
  const defs = lg(k + 'g', [[0, '#fff0a8'], [.35, '#e6c34a'], [.7, '#c79a24'], [1, '#f6dc7a']], 0, 0, 1, 1)
    + `<g id="${k}p1"><path d="M0 -62C-22 -84 -24 -128 0 -160C24 -128 22 -84 0 -62Z" fill="${G}" fill-opacity=".07" stroke="${G}" stroke-width="1.4"/><path d="M0 -70C-12 -90 -12 -122 0 -146C12 -122 12 -90 0 -70Z" fill="none" stroke="${G}" stroke-width=".9" opacity=".8"/><path d="M0 -76V-138" stroke="${G}" stroke-width=".7" opacity=".7"/><circle cx="0" cy="-150" r="2.2" fill="${G}"/></g>`
    + `<g id="${k}p2"><path d="M0 -60C-15 -76 -16 -108 0 -130C16 -108 15 -76 0 -60Z" fill="${G}" fill-opacity=".12" stroke="${G}" stroke-width="1.1"/><path d="M0 -66C-6 -80 -6 -100 0 -116C6 -100 6 -80 0 -66Z" fill="none" stroke="${G}" stroke-width=".7" opacity=".8"/></g>`
    + `<g id="${k}p3"><path d="M0 -56C-9 -66 -10 -84 0 -98C10 -84 9 -66 0 -56Z" fill="${G}" fill-opacity=".2" stroke="${G}" stroke-width="1"/></g>`
    + `<g id="${k}sc"><path d="M0 -118C14 -128 28 -122 24 -136C20 -148 4 -146 8 -158C10 -164 18 -166 22 -162" fill="none" stroke="${G}" stroke-width="1.3" stroke-linecap="round"/><circle cx="22" cy="-162" r="2" fill="${G}"/><circle cx="-3" cy="-124" r="1.6" fill="${G}"/><path d="M0 -118C-10 -112 -16 -120 -12 -126" fill="none" stroke="${G}" stroke-width=".9" stroke-linecap="round"/></g>`
    + `<g id="${k}sm"><path d="M0 -176C5 -181 5 -188 0 -193C-5 -188 -5 -181 0 -176Z" fill="${G}" fill-opacity=".25" stroke="${G}" stroke-width=".9"/></g>`;
  const use = (id, n, off, extra) => { let s = ''; for (let i = 0; i < n; i++) s += `<use href="#${k}${id}" transform="rotate(${n2(off + i * 360 / n)} ${cx} ${cx}) translate(${cx} ${cx})"${extra || ''}/>`; return s; };
  o += `<circle cx="${cx}" cy="${cx}" r="197" fill="none" stroke="${G}" stroke-width="1.2"/><circle cx="${cx}" cy="${cx}" r="192" fill="none" stroke="${G}" stroke-width="3.4" stroke-dasharray="1 7.6" stroke-linecap="round"/><circle cx="${cx}" cy="${cx}" r="186" fill="none" stroke="${G}" stroke-width=".8"/>`;
  o += use('sm', 48, 0);
  o += `<circle cx="${cx}" cy="${cx}" r="176" fill="none" stroke="${G}" stroke-width=".8" opacity=".8"/>`;
  for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12 + Math.PI / 24, q = pt(a, 170); o += `<circle cx="${n2(q[0])}" cy="${n2(q[1])}" r="2.2" fill="${G}"/>`; }
  o += use('sc', 12, 0) + use('sc', 12, 15, ' transform-origin="0 0"').replace(/ transform-origin="0 0"/g, '').replace(/<use[^>]*rotate\(([\d.]+) 200 200\) translate\(200 200\)"\/>/g, (m, a) => `<use href="#${k}sc" transform="rotate(${a} 200 200) translate(200 200) scale(-1 1)"/>`).slice(0, 0);
  o += use('p1', 24, 0) + use('p2', 24, 7.5) + use('p3', 12, 0);
  for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12 + Math.PI / 24, q = pt(a, 128); o += `<circle cx="${n2(q[0])}" cy="${n2(q[1])}" r="1.8" fill="${G}"/>`; }
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, q = pt(a, 112), q2 = pt(a, 84); o += `<circle cx="${n2(q[0])}" cy="${n2(q[1])}" r="3.4" fill="none" stroke="${G}" stroke-width="1"/><circle cx="${n2(q[0])}" cy="${n2(q[1])}" r="1.2" fill="${G}"/>`; }
  // inner rings + star (centre kept clear)
  o += `<circle cx="${cx}" cy="${cx}" r="62" fill="none" stroke="${G}" stroke-width="1.6"/><circle cx="${cx}" cy="${cx}" r="57" fill="none" stroke="${G}" stroke-width="2.4" stroke-dasharray="1 4.6" stroke-linecap="round"/><circle cx="${cx}" cy="${cx}" r="52" fill="none" stroke="${G}" stroke-width=".8"/>`;
  let star = ''; for (let i = 0; i < 16; i++) { const q = pt(i * Math.PI / 8 - Math.PI / 2, i % 2 ? 50 : 60); star += (i ? 'L' : 'M') + n2(q[0]) + ' ' + n2(q[1]); }
  o += `<path d="${star}Z" fill="${G}" fill-opacity=".06" stroke="${G}" stroke-width=".9" opacity=".9"/>`;
  return `<svg ${NS} viewBox="0 0 400 400" class="art mandala" aria-hidden="true"><defs>${defs}</defs>${o}</svg>`;
}

/* ====================== DECK BACKS ====================== */
function deckBack(kind) {
  const sarkar = kind === 'sarkar', k = (sarkar ? 'dbs' : 'dbd') + '_', G = `url(#${k}g)`;
  const c1 = sarkar ? '#1b2a6e' : '#a01624', c2 = sarkar ? '#0a1138' : '#4e0710';
  let o = '', defs = rg(k + 'bg', [[0, c1], [1, c2]], .5, .45, .75) + lg(k + 'g', [[0, '#fff0a8'], [.45, '#d4af37'], [1, '#9a7414']], 0, 0, 1, 1) + lg(k + 'bull', [[0, '#ffe98a'], [.5, '#e8bd3a'], [1, '#a47a14']], 0, 0, .4, 1)
    + `<pattern id="${k}pat" width="8" height="8" patternUnits="userSpaceOnUse"><path d="M4 0L8 4L4 8L0 4Z" fill="none" stroke="#d4af37" stroke-width=".35" opacity=".35"/><circle cx="4" cy="4" r=".6" fill="#d4af37" opacity=".5"/></pattern>`
    + `<clipPath id="${k}clip"><rect x="0" y="0" width="100" height="140" rx="7"/></clipPath>`;
  o += `<g clip-path="url(#${k}clip)"><rect width="100" height="140" fill="${U(k + 'bg')}"/><rect x="8" y="8" width="84" height="124" fill="${U(k + 'pat')}"/>`;
  o += `<rect x="3.5" y="3.5" width="93" height="133" rx="5" fill="none" stroke="${G}" stroke-width="1.6"/><rect x="7" y="7" width="86" height="126" rx="3" fill="none" stroke="${G}" stroke-width=".7"/>`;
  // corners
  const corner = `<path d="M8 8H28C28 14 24 17 20 17C20 22 15 26 8 26Z" fill="${G}" fill-opacity=".2" stroke="${G}" stroke-width=".8"/><path d="M8 8C16 10 19 14 19 19" fill="none" stroke="${G}" stroke-width=".7"/><circle cx="14" cy="14" r="2.4" fill="${G}"/><circle cx="14" cy="14" r="1" fill="${c2}"/>`;
  o += corner + `<g transform="translate(100 0) scale(-1 1)">${corner}</g><g transform="translate(0 140) scale(1 -1)">${corner}</g><g transform="translate(100 140) scale(-1 -1)">${corner}</g>`;
  // medallion
  o += c(50, 70, 33, 'none', 0, `stroke="${G}" stroke-width=".8" stroke-dasharray="1 2.6" stroke-linecap="round"`);
  for (let i = 0; i < 16; i++) o += `<path transform="rotate(${i * 22.5} 50 70)" d="M50 34C47 38 47 41 50 44C53 41 53 38 50 34Z" fill="${G}" fill-opacity=".35" stroke="${G}" stroke-width=".6"/>`;
  o += c(50, 70, 27, c2, 0, 'opacity=".55"') + c(50, 70, 27, 'none', 0, `stroke="${G}" stroke-width="1.6"`) + c(50, 70, 24.4, 'none', 0, `stroke="${G}" stroke-width=".6"`);
  if (!sarkar) {
    o += `<clipPath id="${k}mc"><circle cx="50" cy="70" r="24"/></clipPath><g clip-path="url(#${k}mc)"><rect x="26" y="46" width="48" height="48" fill="#8a0f1a" opacity=".5"/>`;
    o += pl('M30 86L40 78L46 82L58 68L66 72L76 58', '#ffbe0b', 1.4, 'opacity=".7"');
    o += bullShape(k, 'translate(28 48) scale(.78)') + '</g>';
  } else {
    for (let i = 0; i < 12; i++) o += `<path transform="rotate(${i * 30} 50 70)" d="M50 70C47 64 47 58 50 52C53 58 53 64 50 70Z" fill="${G}" fill-opacity=".3" stroke="${G}" stroke-width=".6"/>`;
    o += c(50, 70, 14, c2, 0, 'opacity=".7"') + c(50, 70, 14, 'none', 0, `stroke="${G}" stroke-width="1.6"`);
    for (let i = 0; i < 24; i++) { const a = i * Math.PI / 12; o += ln(50 + Math.cos(a) * 3, 70 + Math.sin(a) * 3, 50 + Math.cos(a) * 12.4, 70 + Math.sin(a) * 12.4, '#ffe98a', .6); }
    o += c(50, 70, 2.8, G, 0) + c(50, 70, 1, c2, 0);
  }
  // top & bottom ornaments
  [18, 122].forEach(y => { o += `<path d="M50 ${y - 5}L55 ${y}L50 ${y + 5}L45 ${y}Z" fill="${G}" fill-opacity=".4" stroke="${G}" stroke-width=".7"/>` + c(36, y, 1.6, G, 0) + c(64, y, 1.6, G, 0) + ln(40, y, 46, y, '#d4af37', .7) + ln(54, y, 60, y, '#d4af37', .7); });
  o += `</g><rect x=".6" y=".6" width="98.8" height="138.8" rx="6.6" fill="none" stroke="${O}" stroke-width="1.2"/>`;
  return `<svg ${NS} viewBox="0 0 100 140" class="art deck-back" role="img" aria-label="${kind || 'dalal'} deck"><defs>${defs}</defs>${o}</svg>`;
}

/* ====================== PAISLEY TILE ====================== */
function paisleyTile() {
  const gd = '#d4af37', tl = '#0d9488', mg = '#ffbe0b', rd = '#b3262e';
  const pais = (x, y, rot, fl) => `<g transform="translate(${x} ${y}) rotate(${rot})${fl ? ' scale(-1 1)' : ''}"><path d="M0 -13C9 -13 12 -5 9 3C7 9 1 13 -5 11C-10 9 -9 3 -5 2C-1 1 1 -3 -2 -6C-4 -9 -3 -13 0 -13Z" fill='${rd}' fill-opacity='.35' stroke='${gd}' stroke-width='1.1'/><path d="M0 -9C6 -9 8 -4 6 1C4 5 0 8 -4 7" fill='none' stroke='${tl}' stroke-width='.9'/><circle cx='1' cy='-3' r='1.6' fill='${mg}'/><circle cx='-1' cy='3' r='1' fill='${gd}'/><circle cx='4' cy='1' r='.8' fill='${gd}'/></g>`;
  const flower = (x, y) => { let s = `<g transform="translate(${x} ${y})">`; for (let i = 0; i < 8; i++) s += `<path transform="rotate(${i * 45})" d="M0 -3C-3 -6 -3 -10 0 -12C3 -10 3 -6 0 -3Z" fill='${i % 2 ? mg : "#fb5607"}' fill-opacity='.85' stroke='${gd}' stroke-width='.5'/>`; return s + `<circle r='2.6' fill='${gd}'/><circle r='1.1' fill='#3c140b'/></g>`; };
  const diamond = (x, y) => `<path d="M${x} ${y - 4}L${x + 4} ${y}L${x} ${y + 4}L${x - 4} ${y}Z" fill='none' stroke='${gd}' stroke-width='.8'/><circle cx='${x}' cy='${y}' r='1' fill='${tl}'/>`;
  let s = `<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'><rect width='64' height='64' fill='#3c140b'/>`;
  s += pais(16, 17, -25, false) + pais(48, 49, 155, false) + flower(48, 15) + flower(16, 49);
  s += [[0, 0], [64, 0], [0, 64], [64, 64], [32, 32]].map(q => diamond(q[0], q[1])).join('');
  s += [[32, 6], [32, 58], [6, 32], [58, 32], [32, 18], [32, 46], [18, 32], [46, 32]].map(q => `<circle cx='${q[0]}' cy='${q[1]}' r='.9' fill='${gd}' fill-opacity='.8'/>`).join('');
  s += `<path d='M24 32Q28 28 32 32T40 32' fill='none' stroke='${tl}' stroke-width='.7' opacity='.7'/></svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(s).replace(/'/g, '%27').replace(/\(/g, '%28').replace(/\)/g, '%29');
}

/* ====================== BUILDINGS ====================== */
function building(kind) {
  const k = 'bld' + kind + '_', S2 = ' stroke="#3a1910" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"';
  const P = (d, f) => `<path d="${d}" fill="${f}"${S2}/>`;
  let o = '', defs = '';
  o += `<ellipse cx="20" cy="35.4" rx="15" ry="3.4" fill="#000" opacity=".22"/>`;
  if (kind === 'haveli') {
    defs = lg(k + 'w', [[0, '#e0454a'], [1, '#9c1822']], 0, 0, 1, 0);
    o += P('M6 18L20 11L34 18V32L20 38L6 32Z', 'none').replace('fill="none"', 'fill="#7a1018"');
    o += P('M6 18L20 24V38L6 32Z', U(k + 'w')) + P('M20 24L34 18V32L20 38Z', '#8a1520');
    o += P('M5 18L20 24L35 18L20 12Z', '#f6e3b4');
    o += `<path d="M10 22.6V28.6M14 24.6V30.6" stroke="#ffd166" stroke-width="1.6" stroke-linecap="round"/><path d="M8.6 26.8L11.6 28.4V32.4L8.6 30.8Z" fill="#ffbe0b"/>`;
    o += P('M22.6 30V26.6C22.6 24.4 26 24.4 26 26.6V32.4Z', '#ffbe0b').replace('stroke-width="1.6"', 'stroke-width="1.2"');
    o += P('M26.4 25.6L33 22.4V25.6L26.4 28.8Z', '#d4af37').replace('stroke-width="1.6"', 'stroke-width="1.1"');
    o += P('M16 20.6C16 12 24 12 24 20.6Z', '#ffd166').replace('M16', 'M16') + `<path d="M20 12V7" stroke="#3a1910" stroke-width="1.4" stroke-linecap="round"/><circle cx="20" cy="6.4" r="1.6" fill="#d4af37"${S2.replace('1.6', '1')}/>`;
    o += P('M14 21.8H26V25L20 27.6L14 25Z', '#e8b24a');
  } else if (kind === 'sez') {
    defs = lg(k + 'g', [[0, '#fff0a0'], [.5, '#e6b830'], [1, '#a87a10']], 0, 0, 1, 1) + lg(k + 'g2', [[0, '#c89a1c'], [1, '#7a560a']], 0, 0, 1, 1);
    o += P('M10 12L22 7V32L10 38Z', U(k + 'g')) + P('M22 7L32 12V38L22 32Z', U(k + 'g2'));
    o += `<path d="M10 12L20 7.4L22 7L32 12L22 8.4Z" fill="#fff6cc"/>`;
    for (let i = 0; i < 4; i++) o += `<path d="M11.8 ${16 + i * 5.6}L20 ${13 + i * 5.6}" stroke="#fff6cc" stroke-width="1.4" stroke-linecap="round"/><path d="M24 ${13.6 + i * 5.6}L30 ${16.6 + i * 5.6}" stroke="#ffe08a" stroke-width="1.2" stroke-linecap="round" opacity=".8"/>`;
    o += `<path d="M22 7V2" stroke="#3a1910" stroke-width="1.4" stroke-linecap="round"/><circle cx="22" cy="1.8" r="1.4" fill="#e5252a"/>`;
    o += P('M3 31L10 28V38L3 35Z', '#c89a1c').replace('stroke-width="1.6"', 'stroke-width="1.2"');
  } else {
    defs = lg(k + 'r', [[0, '#3fae6a'], [1, '#1f7a48']], 0, 0, 1, 0);
    o += P('M6 20L20 26V38L6 32Z', '#f6e3b4') + P('M20 26L34 20V32L20 38Z', '#e0c68a');
    o += P('M3 20L20 28L37 20L20 12Z', U(k + 'r'));
    o += `<path d="M9 19.4L20 24.4M13 17.4L24 22.4" stroke="#7fd69c" stroke-width="1" stroke-linecap="round" opacity=".8"/>`;
    o += P('M9 25V31L14 33V27Z', '#ffbe0b').replace('stroke-width="1.6"', 'stroke-width="1.2"') + P('M24 29.6V35L30 32.4V27Z', '#ffbe0b').replace('stroke-width="1.6"', 'stroke-width="1.2"');
    o += P('M7 24.2L20 30.6L33 24.2V25.8L20 32.4L7 25.8Z', '#e5252a').replace('stroke-width="1.6"', 'stroke-width=".9"');
  }
  return `<svg ${NS} viewBox="0 0 40 40" class="art building" role="img" aria-label="${kind}"><defs>${defs}</defs>${o}</svg>`;
}

/* ====================== ARCH BANNER ====================== */
function arch(fill, stroke) {
  const k = 'arc_', st = stroke || '#8f6a12';
  const f = fill || U(k + 'g');
  const N = 10, W = 30; let d = 'M0 0H300V14';
  for (let i = N - 1; i >= 0; i--) {
    const x1 = i * W, x2 = x1 + W;
    d += `L${x2} 40`;
    // cusped arch cut: from x2-2.5 at y 40 up and over to x1+2.5, with 5 lobes per half
    const pts = [];
    for (let j = 0; j <= 40; j++) {
      const u = j / 40, x = x2 - 2.6 - (W - 5.2) * u, t = Math.abs(u - .5) * 2;
      const hh = 26 * Math.pow(1 - Math.pow(t, 2.2), .55), lobe = 1.7 * Math.abs(Math.sin(u * Math.PI * 9));
      pts.push([x, 40 - hh + (hh > 2 ? lobe : 0)]);
    }
    d += 'L' + pts.map(q => n2(q[0]) + ' ' + n2(q[1])).join('L');
    d += `L${x1} 40`;
  }
  d += 'L0 40Z';
  let o = `<defs>${lg(k + 'g', [[0, '#f6e08a'], [.5, '#d4af37'], [1, '#a47a14']])}</defs>`;
  o += `<path d="${d}" fill="${f}" stroke="${st}" stroke-width="1.2" stroke-linejoin="round"/>`;
  o += `<path d="M0 3H300" stroke="${st}" stroke-width=".7" opacity=".6"/><path d="M0 11H300" stroke="${st}" stroke-width=".6" opacity=".5"/>`;
  for (let i = 0; i < N; i++) o += `<circle cx="${i * W + 15}" cy="7" r="1.6" fill="${st}" opacity=".7"/>`;
  return `<svg ${NS} viewBox="0 0 300 40" class="art arch" preserveAspectRatio="none" aria-hidden="true">${o}</svg>`;
}

/* ====================== SMALL ORNAMENTS ====================== */
function diya() {
  const k = 'diya_';
  const defs = lg(k + 'b', [[0, '#fbe9a0'], [.5, '#d4af37'], [1, '#8f6a12']], 0, 0, 0, 1) + rg(k + 'gl', [[0, '#ffbe0b', .6], [1, '#ffbe0b', 0]]);
  let o = `<ellipse cx="30" cy="47" rx="22" ry="2.6" fill="#000" opacity=".25"/>`;
  o += `<g class="flame"><circle cx="30" cy="16" r="15" fill="${U(k + 'gl')}"/><path d="M30 2C36 10 38 17 30 25C22 17 24 10 30 2Z" fill="#ffbe0b" stroke="#fb5607" stroke-width="1.2" stroke-linejoin="round"/><path d="M30 10C33 15 33.4 19 30 23C26.6 19 27 15 30 10Z" fill="#fff6cc"/></g>`;
  o += `<path d="M30 25V29" stroke="#3a1910" stroke-width="1.6" stroke-linecap="round"/>`;
  o += `<path d="M8 28H48C47 38 42 45 28 45C16 45 9 38 8 28Z" fill="${U(k + 'b')}"${SW}/><path d="M46 29L58 24C58 30 54 34 48 35Z" fill="${U(k + 'b')}"${SW}/>`;
  o += `<ellipse cx="28" cy="28" rx="20" ry="3.4" fill="#f6dc7a"${SW}/><ellipse cx="28" cy="28.4" rx="16" ry="2" fill="#6b4a14"/>`;
  o += `<path d="M13 32C14 37 18 41 24 42" fill="none" stroke="#fff6c8" stroke-width="1.4" stroke-linecap="round" opacity=".8"/><path d="M14 36H42" stroke="#8f6a12" stroke-width=".8" opacity=".7"/>`;
  for (let i = 0; i < 5; i++) o += `<circle cx="${17 + i * 6.4}" cy="38.6" r="1" fill="#8f6a12"/>`;
  return `<svg ${NS} viewBox="0 0 60 50" class="art diya" aria-hidden="true"><defs>${defs}</defs>${o}</svg>`;
}
function marigold() {
  const k = 'mgd_';
  const defs = rg(k + 'a', [[0, '#ffd23a'], [1, '#f77f00']], .5, .5, .5) + rg(k + 'b', [[0, '#ffe066'], [1, '#ff9f1c']], .5, .5, .5);
  const ring = (n, rr, rx, ry, rot, f) => { let s = ''; for (let i = 0; i < n; i++) s += `<ellipse cx="0" cy="${-rr}" rx="${rx}" ry="${ry}" fill="${f}" stroke="#a84a00" stroke-width=".6" transform="rotate(${n2(rot + i * 360 / n)})"/>`; return s; };
  let o = `<g transform="translate(20 20)">` + ring(14, 12.8, 4.6, 7.2, 0, U(k + 'a')) + ring(12, 9.4, 4.2, 6, 15, U(k + 'b')) + ring(10, 6.2, 3.4, 4.6, 0, '#ffc233') + ring(8, 3.4, 2.4, 3, 20, '#ff9f1c');
  for (let i = 0; i < 12; i++) o += `<path d="M0 ${-7 - (i % 2) * 4}V${-12 - (i % 2) * 4}" stroke="#c35a00" stroke-width=".5" opacity=".5" transform="rotate(${i * 30})"/>`;
  o += `<circle r="2.4" fill="#e85d04" stroke="#a84a00" stroke-width=".5"/><circle cx="-.6" cy="-.6" r=".8" fill="#ffd166"/></g>`;
  return `<svg ${NS} viewBox="0 0 40 40" class="art marigold" aria-hidden="true"><defs>${defs}</defs>${o}</svg>`;
}
function petal() {
  const k = 'ptl_';
  const defs = lg(k + 'g', [[0, '#ffd23a'], [1, '#f77f00']], 0, 0, 0, 1);
  let o = `<path d="M10 29C2 23 0 11 4 5C7 1 13 1 16 5C20 11 18 23 10 29Z" fill="${U(k + 'g')}" stroke="#a84a00" stroke-width="1" stroke-linejoin="round"/>`;
  o += `<path d="M10 27C7 20 7 11 10 5M10 27C5 21 4 13 6 8M10 27C15 21 16 13 14 8" fill="none" stroke="#c35a00" stroke-width=".7" stroke-linecap="round" opacity=".6"/><path d="M6 8C7 5 9 4 11 4" fill="none" stroke="#fff3b0" stroke-width="1.2" stroke-linecap="round" opacity=".8"/>`;
  return `<svg ${NS} viewBox="0 0 20 30" class="art petal" aria-hidden="true"><defs>${defs}</defs>${o}</svg>`;
}
function rbiEmblem() {
  let w1 = '', w2 = '';
  for (let i = 0; i <= 240; i++) { const a = i / 240 * Math.PI * 2, r1 = 27 + 1.6 * Math.sin(a * 18), r2 = 27 + 1.6 * Math.sin(a * 18 + Math.PI); w1 += (i ? 'L' : 'M') + n2(30 + Math.cos(a) * r1) + ' ' + n2(30 + Math.sin(a) * r1); w2 += (i ? 'L' : 'M') + n2(30 + Math.cos(a) * r2) + ' ' + n2(30 + Math.sin(a) * r2); }
  let o = `<path d="${w1}Z" fill="none" stroke="currentColor" stroke-width=".8"/><path d="${w2}Z" fill="none" stroke="currentColor" stroke-width=".8" opacity=".7"/><circle cx="30" cy="30" r="22.4" fill="none" stroke="currentColor" stroke-width="1.2"/><circle cx="30" cy="30" r="21" fill="none" stroke="currentColor" stroke-width=".5" stroke-dasharray="1 1.6"/>`;
  const lion = x => `<path d="M${x - 5} 33C${x - 5.6} 26 ${x - 3} 23 ${x} 23C${x + 3} 23 ${x + 5.6} 26 ${x + 5} 33Z" fill="currentColor"/><circle cx="${x}" cy="21" r="3" fill="currentColor"/>` + Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5; return `<line x1="${x}" y1="21" x2="${n2(x + Math.cos(a) * 5.2)}" y2="${n2(21 + Math.sin(a) * 5.2)}" stroke="currentColor" stroke-width="1.1" stroke-linecap="round"/>`; }).join('');
  o += lion(21.6) + lion(38.4) + lion(30);
  o += `<rect x="16" y="33" width="28" height="4.4" rx=".8" fill="currentColor"/><circle cx="21" cy="35.2" r="1.3" fill="#000" opacity=".35"/><circle cx="30" cy="35.2" r="1.3" fill="#000" opacity=".35"/><circle cx="39" cy="35.2" r="1.3" fill="#000" opacity=".35"/>`;
  o += `<path d="M19 37.4H41C40 41 36 42.6 30 42.6C24 42.6 20 41 19 37.4Z" fill="currentColor"/><rect x="26.4" y="42" width="7.2" height="5" fill="currentColor"/><rect x="21" y="47" width="18" height="2.8" rx=".8" fill="currentColor"/>`;
  o += `<path d="M22.4 40.4H37.6" stroke="#000" stroke-width=".6" opacity=".3"/>`;
  return `<svg ${NS} viewBox="0 0 60 60" class="art emblem" role="img" aria-label="emblem" fill="currentColor">${o}</svg>`;
}

BT.Art = {
  tile: function (key) { const has = Object.prototype.hasOwnProperty.call(T, key) && key[0] !== '_'; const kk = has ? key : '__fallback'; return tileWrap(has ? key : 'generic', T[kk](has ? key + '_' : 'generic_')); },
  keys: function () { return Object.keys(T).filter(x => x[0] !== '_'); },
  token: function (key, color) { const f = TK[key] || TK.kalash; const kk = TK[key] ? key : 'kalash'; return tokWrap(kk, color, f, f.defs); },
  tokenKeys: function () { return ['chai', 'ambassador', 'rickshaw', 'bull', 'vande', 'kalash']; },
  mandala: mandala, deckBack: deckBack, paisleyTile: paisleyTile, building: building, arch: arch,
  diya: diya, marigold: marigold, petal: petal, rbiEmblem: rbiEmblem
};
})();
