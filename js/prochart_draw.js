// Aastra chart drawing tools (Sagar 18-Dec-2026: "copy everything", TradingView's left toolbar).
// Same groups, order and tool names as TradingView's drawing bar (read from tradingview.com on 18-Dec-2026).
// Icons are our own SVGs drawn to TradingView's look (28 px, thin line, small ring at each anchor point);
// TradingView's own icon files and code are not copied. The Icons (stickers) group is left out: no emoji on our site.

const FONT = '-apple-system, BlinkMacSystemFont, "Trebuchet MS", Roboto, Ubuntu, sans-serif';

/* ---------------- icons ---------------- */
// ops: ['L', x1, y1, x2, y2, ends] line (ends: 1 ring at start, 2 at end, 3 both), ['O', x, y] ring, ['P', d] path,
//      ['F', d] filled path, ['D', d] dashed path
const rr = (v) => Math.round(v * 100) / 100;
function icon(ops) {
  let s = '';
  for (const o of ops) {
    const [t, ...a] = o;
    if (t === 'L') {
      let [x1, y1, x2, y2, e = 0] = a;
      const L = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / L, uy = (y2 - y1) / L;
      if (e & 1) { s += `<circle cx="${x1}" cy="${y1}" r="1.75"/>`; x1 += ux * 1.75; y1 += uy * 1.75; }
      if (e & 2) { s += `<circle cx="${x2}" cy="${y2}" r="1.75"/>`; x2 -= ux * 1.75; y2 -= uy * 1.75; }
      s += `<path d="M${rr(x1)} ${rr(y1)}L${rr(x2)} ${rr(y2)}"/>`;
    } else if (t === 'O') s += `<circle cx="${a[0]}" cy="${a[1]}" r="1.75"/>`;
    else if (t === 'P') s += `<path d="${a[0]}"/>`;
    else if (t === 'F') s += `<path d="${a[0]}" fill="currentColor" stroke="none"/>`;
    else if (t === 'D') s += `<path d="${a[0]}" stroke-dasharray="2 2"/>`;
  }
  return `<svg viewBox="0 0 28 28" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">${s}</svg>`;
}
const zig = (pts) => { const ops = []; for (let i = 1; i < pts.length; i++) ops.push(['L', ...pts[i - 1], ...pts[i], i === 1 ? 3 : 2]); return ops; };

export const ICONS = {
  cross: icon([['P', 'M14 4v7M14 17v7M4 14h7M17 14h7']]),
  dot: icon([['F', 'M14 11.5a2.5 2.5 0 1 1 0 5a2.5 2.5 0 1 1 0-5z']]),
  arrow: icon([['P', 'M9.5 5.5v15l3.6-3.4 2.9 6.2 2.3-1.1-2.9-6.1 5-.4z']]),
  eraser: icon([['P', 'M5.5 18.5l9.5-9.5 6 6-6 6h-4zM10 14l6 6M11 24.5h12']]),
  trend: icon([['L', 6, 22, 22, 6, 3]]),
  ray: icon([['L', 6, 22, 25, 3, 1], ['O', 14, 14]]),
  info: icon([['L', 5, 21, 17, 9, 3], ['P', 'M17.5 16.5h7v6h-7z']]),
  ext: icon([['L', 3, 25, 25, 3, 0], ['O', 10, 18], ['O', 18, 10]]),
  angle: icon([['L', 5, 21, 21, 7, 3], ['L', 7, 21.5, 24, 21.5], ['P', 'M13 21.5a8 8 0 0 0-1.6-4.9']]),
  hline: icon([['L', 3, 14.5, 12.25, 14.5], ['O', 14, 14.5], ['L', 15.75, 14.5, 25, 14.5]]),
  hray: icon([['L', 6, 14.5, 25, 14.5, 1]]),
  vline: icon([['L', 14.5, 3, 14.5, 12.25], ['O', 14.5, 14], ['L', 14.5, 15.75, 14.5, 25]]),
  crossl: icon([['P', 'M3 14.5h9.25M15.75 14.5H25M14.5 3v9.25M14.5 15.75V25'], ['O', 14, 14.5]]),
  chan: icon([['L', 4, 15, 20, 5, 3], ['L', 8, 23, 24, 13, 1], ['D', 'M6 19l16-10']]),
  regr: icon([['L', 4, 12, 24, 4], ['L', 4, 24, 24, 16], ['D', 'M4 18l20-8'], ['O', 4, 18], ['O', 24, 10]]),
  flat: icon([['L', 4, 21, 22, 9, 3], ['L', 4, 6.5, 24, 6.5]]),
  pitch: icon([['L', 4, 24, 11, 17, 3], ['L', 7, 13, 15, 21, 0], ['P', 'M7 13l14-9M11 17l14-9M15 21l10-6.5']]),
  fib: icon([['P', 'M4 5.5h20M4 11.5h20M4 16.5h20M4 22.5h20'], ['O', 7, 22.5], ['O', 21, 5.5], ['D', 'M8.3 21.2l11.4-14.4']]),
  fibext: icon([['P', 'M10 6.5h15M10 12.5h15M10 18.5h15'], ['L', 3, 24, 8, 14, 3], ['L', 8, 14, 12, 21, 2]]),
  fibtime: icon([['P', 'M4.5 4v20M7.5 4v20M10.5 4v20M15.5 4v20M23.5 4v20']]),
  fibfan: icon([['L', 4, 24, 24, 4, 1], ['P', 'M5.5 22.6L24 11M5.5 22.9L24 17M5.5 23.3L24 21.5']]),
  gannfan: icon([['L', 4, 24, 13, 4, 1], ['P', 'M5.5 22.5L20 4M5.8 22.8L24 10M5.9 23.1L24 17M6 23.5h18']]),
  xabcd: icon(zig([[3, 20], [8, 7], [13, 16], [19, 6], [25, 19]])),
  hs: icon([...zig([[3, 22], [7, 13], [11, 18], [14, 5], [17, 18], [21, 13], [25, 22]])]),
  abcd: icon(zig([[4, 21], [10, 7], [16, 15], [24, 5]])),
  tri4: icon([...zig([[4, 6], [10, 21], [17, 9], [23, 17]]), ['D', 'M4 6l21 8M10 21l15-6']]),
  ew5: icon(zig([[3, 23], [7, 15], [11, 19], [17, 6], [20, 11], [25, 4]])),
  ewabc: icon(zig([[4, 5], [10, 18], [15, 11], [24, 23]])),
  ewtri: icon(zig([[3, 6], [8, 21], [13, 9], [17, 18], [21, 12], [25, 15]])),
  long: icon([['P', 'M5.5 5.5h17v8h-17zM5.5 13.5h17v8h-17z'], ['F', 'M5.5 5.5h17v8h-17z" fill-opacity=".18'], ['P', 'M9 10.5l2-2 2 2M11 8.5v4']]),
  short: icon([['P', 'M5.5 5.5h17v8h-17zM5.5 13.5h17v8h-17z'], ['F', 'M5.5 13.5h17v8h-17z" fill-opacity=".18'], ['P', 'M9 16.5l2 2 2-2M11 18.5v-4']]),
  avwap: icon([['O', 5, 20], ['P', 'M6.6 19c3-1 3.4-6 6.4-6s3 4 6 4 3-5 5-7'], ['P', 'M5 22v3']]),
  prange: icon([['P', 'M5 5.5h18M5 22.5h18M14 8v12M11.5 10.5L14 8l2.5 2.5M11.5 17.5L14 20l2.5-2.5']]),
  drange: icon([['P', 'M5.5 5v18M22.5 5v18M8 14h12M10.5 11.5L8 14l2.5 2.5M17.5 11.5L20 14l-2.5 2.5']]),
  measure: icon([['P', 'M4.7 18.6L18.6 4.7l4.7 4.7L9.4 23.3zM8 15.3l2 2M10.8 12.5l2 2M13.6 9.7l2 2M16.4 6.9l2 2']]),
  brush: icon([['P', 'M4 22.5c2.5.5 4.5-.5 5-3s2.5-3 4-2.5M13 17l9.5-11.5 1.8 1.5L15 18.6z']]),
  hl: icon([['P', 'M10 19l9-12 4 3-9 12h-5zM9 22l-3 2.5M6 24.5h16']]),
  arrowl: icon([['P', 'M5 23L22 6M14 6h8v8']]),
  aup: icon([['P', 'M14 5l7 8h-4v10h-6V13H7z']]),
  adn: icon([['P', 'M14 23l7-8h-4V5h-6v10H7z']]),
  rect: icon([['P', 'M7.25 7.5h13.5M7.5 7.75v12.5M20.5 7.75v12.5M7.25 20.5h13.5'], ['O', 6, 7.5], ['O', 22, 7.5], ['O', 6, 20.5], ['O', 22, 20.5]]),
  circle: icon([['P', 'M14 5a9 9 0 1 1 0 18a9 9 0 1 1 0-18z'], ['O', 14, 14]]),
  ellipse: icon([['P', 'M14 8c5.5 0 10 2.7 10 6s-4.5 6-10 6S4 17.3 4 14s4.5-6 10-6z']]),
  path: icon([['L', 4, 21, 10, 9, 3], ['L', 10, 9, 17, 18, 2], ['P', 'M18.3 16.8L24 7M20 7.5h4v4']]),
  triangle: icon([['L', 5, 22, 14, 6, 3], ['L', 14, 6, 23, 22, 2], ['L', 23, 22, 5, 22, 0]]),
  text: icon([['P', 'M7.5 8V6.5h13V8M14 6.5v15M11.5 21.5h5']]),
  callout: icon([['P', 'M5.5 5.5h17v11h-9l-5 5v-5h-3z']]),
  plabel: icon([['P', 'M6.5 6.5h15v10h-9l-3 4v-4h-3z'], ['P', 'M9.5 11.5h9']]),
  pnote: icon([['O', 6, 22], ['L', 7.2, 20.7, 13, 14.5], ['P', 'M12.5 8.5h11v6h-11z']]),
  flag: icon([['P', 'M8.5 24V4.5'], ['F', 'M9 5h13l-3 4.5 3 4.5H9z']]),
  zoom: icon([['P', 'M12.5 5a7.5 7.5 0 1 1 0 15a7.5 7.5 0 1 1 0-15zM18 18l6 6M12.5 9v7M9 12.5h7']]),
  magnet: icon([['P', 'M8.5 6.5v8a5.5 5.5 0 0 0 11 0v-8h-3.5v8a2 2 0 0 1-4 0v-8zM8.5 10h3.5M16 10h3.5']]),
  magnet2: icon([['P', 'M8.5 6.5v8a5.5 5.5 0 0 0 11 0v-8h-3.5v8a2 2 0 0 1-4 0v-8z'], ['F', 'M8.5 6.5h3.5V10H8.5zM16 6.5h3.5V10H16z']]),
  keep: icon([['P', 'M6 22l1-5 9.5-9.5 4 4L11 21zM14 10l4 4'], ['P', 'M18.5 19.5h6v5h-6zM19.8 19.5v-1.6a1.7 1.7 0 0 1 3.4 0v1.6']]),
  lock: icon([['P', 'M8.5 13.5h11v9h-11zM10.5 13.5v-3a3.5 3.5 0 0 1 7 0v3']]),
  unlock: icon([['P', 'M8.5 13.5h11v9h-11zM10.5 13.5v-3a3.5 3.5 0 0 1 6.8-1.2']]),
  eye: icon([['P', 'M3.5 14S7.5 7.5 14 7.5 24.5 14 24.5 14 20.5 20.5 14 20.5 3.5 14 3.5 14zM14 11a3 3 0 1 1 0 6a3 3 0 1 1 0-6z']]),
  eyeoff: icon([['P', 'M3.5 14S7.5 7.5 14 7.5 24.5 14 24.5 14 20.5 20.5 14 20.5 3.5 14 3.5 14zM14 11a3 3 0 1 1 0 6a3 3 0 1 1 0-6zM5 23L23 5']]),
  trash: icon([['P', 'M6.5 8.5h15M11.5 8.5V6h5v2.5M8.5 8.5l1 14h9l1-14M12 12v7M16 12v7']]),
  star: icon([['P', 'M14 4.5l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L14 19.3l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9z']]),
  // 19-Dec-2026 round 4: the rest of TradingView's drawing bar (REA click-through of every flyout)
  hcur: icon([['P', 'M3 14.5h22'], ['O', 14, 14.5]]),
  vcur: icon([['P', 'M14.5 3v22'], ['O', 14.5, 14]]),
  demo: icon([['P', 'M14 5.5a8.5 8.5 0 1 1 0 17a8.5 8.5 0 1 1 0-17z'], ['F', 'M14 11.5a2.5 2.5 0 1 1 0 5a2.5 2.5 0 1 1 0-5z']]),
  disjoint: icon([['L', 4, 11, 24, 4, 3], ['L', 4, 17, 24, 24, 1], ['D', 'M4 11v6']]),
  schiff: icon([['L', 4, 24, 9, 14, 3], ['D', 'M6.5 19h3'], ['L', 9, 9, 17, 21, 0], ['P', 'M9 9l14-6M13 15l12-5M17 21l9-4']]),
  mschiff: icon([['L', 4, 24, 13, 15, 3], ['L', 9, 9, 17, 21, 0], ['P', 'M9 9l14-6M13 15l12-5M17 21l9-4']]),
  inside: icon([['L', 4, 24, 13, 15, 3], ['L', 9, 9, 17, 21, 0], ['P', 'M11 12l13-6M13 15l12-5M15 18l11-5']]),
  fibchan: icon([['P', 'M4 9l20-5M4 14l20-5M4 19l20-5M4 24l20-5'], ['O', 4, 9], ['O', 24, 4]]),
  fibtt: icon([['P', 'M10 4v20M13.5 4v20M16 4v20M21 4v20'], ['D', 'M3 20l4-9 3 5']]),
  fibcirc: icon([['P', 'M14 11a3 3 0 1 1 0 6a3 3 0 1 1 0-6zM14 7a7 7 0 1 1 0 14a7 7 0 1 1 0-14zM14 3.5a10.5 10.5 0 1 1 0 21a10.5 10.5 0 1 1 0-21z']]),
  fibspiral: icon([['P', 'M14 14a1.5 1.5 0 0 1 3 0a3 3 0 0 1-3 3a4.5 4.5 0 0 1-4.5-4.5a6 6 0 0 1 6-6a7.5 7.5 0 0 1 7.5 7.5a9 9 0 0 1-9 9']]),
  fibarcs: icon([['L', 4, 5, 20, 21, 3], ['P', 'M14 21a6 6 0 0 1 12 0M10 21a10 10 0 0 1 17.5-6.6']]),
  fibwedge: icon([['L', 4, 22, 24, 6, 1], ['L', 4, 22, 24, 22], ['P', 'M12 22a8 8 0 0 0-1.8-5M18 22a14 14 0 0 0-3-8.7']]),
  pitchfan: icon([['L', 4, 23, 22, 5, 1], ['P', 'M5.5 21.7L24 11M5.6 22.2L23.5 17M22 5l2 18'], ['O', 24, 23]]),
  gannbox: icon([['P', 'M5 5h18v18H5zM9.5 5v18M14 5v18M18.5 5v18M5 9.5h18M5 14h18M5 18.5h18']]),
  gannsqf: icon([['P', 'M5 5h18v18H5zM5 23L23 5M5 5l18 18M5 14h18M14 5v18']]),
  gannsq: icon([['P', 'M5 5h18v18H5zM5 23L23 5M5 23l18-9M5 23l9-18M14 5v18']]),
  cypher: icon(zig([[3, 21], [8, 6], [13, 14], [19, 4], [25, 18]])),
  threed: icon(zig([[3, 24], [7, 16], [10, 19], [15, 10], [18, 14], [22, 4], [25, 9]])),
  ewdc: icon(zig([[4, 6], [10, 17], [16, 11], [24, 22]])),
  ewtc: icon(zig([[3, 5], [8, 14], [12, 10], [17, 19], [21, 15], [25, 23]])),
  cyclic: icon([['P', 'M5 4v20M11 4v20M17 4v20M23 4v20'], ['O', 5, 14], ['O', 11, 14]]),
  tcycles: icon([['P', 'M3 19a5.5 5.5 0 0 1 11 0a5.5 5.5 0 0 1 11 0M3 21h22']]),
  sine: icon([['P', 'M3 14c2.5-9 6.5-9 8 0s5.5 9 8 0 4-6 6-4']]),
  posfc: icon([['L', 5, 20, 21, 8, 1], ['P', 'M17 7.5l4 .5-1.5 3.8'], ['D', 'M5 8h16v12H5z']]),
  barspat: icon([['P', 'M6 8v12M4.5 11h3v6h-3zM12 5v12M10.5 8h3v6h-3z'], ['D', 'M18 9v12M16.5 12h3v6h-3zM24 6v12M22.5 9h3v6h-3z']]),
  ghost: icon([['D', 'M6 9v12M4.5 12h3v6h-3zM12 6v12M10.5 9h3v6h-3zM18 10v12M16.5 13h3v6h-3zM24 4v12M22.5 7h3v6h-3z']]),
  sector: icon([['P', 'M5 22L22 6a17 17 0 0 1 2.5 16z'], ['O', 5, 22]]),
  frvp: icon([['P', 'M5 5v18M23 5v18M5 8h9M5 12h14M5 16h10M5 20h6'], ['D', 'M5 5h18M5 23h18']]),
  anvp: icon([['P', 'M5 8h9M5 12h14M5 16h10M5 20h6M5 5v18'], ['O', 5, 24]]),
  amarker: icon([['F', 'M5 21.5l11-11-2.5-2.5h9v9L20 14.5l-11 11z']]),
  rrect: icon([['P', 'M4.5 15.5l9-9 10 10-9 9z'], ['O', 4.5, 15.5], ['O', 13.5, 6.5], ['O', 23.5, 16.5]]),
  polyline: icon([['L', 4, 20, 9, 8, 3], ['L', 9, 8, 16, 17, 2], ['L', 16, 17, 24, 6, 2]]),
  arc: icon([['P', 'M4 21a11 11 0 0 1 20 0'], ['O', 4, 21], ['O', 24, 21], ['O', 14, 10.3]]),
  curve: icon([['P', 'M4 22C8 4 18 4 24 20'], ['O', 4, 22], ['O', 24, 20]]),
  dcurve: icon([['P', 'M3 20c4-14 8-14 11-6s7 8 11-6'], ['O', 3, 20], ['O', 25, 8]]),
  note: icon([['P', 'M6.5 5.5h15v12l-5 5h-10zM21.5 17.5h-5v5M10 10h8M10 14h5']]),
  pin: icon([['P', 'M14 24.5s-7-7.2-7-12.5a7 7 0 0 1 14 0c0 5.3-7 12.5-7 12.5zM14 9.5a2.5 2.5 0 1 1 0 5a2.5 2.5 0 1 1 0-5z']]),
  table: icon([['P', 'M4.5 6.5h19v15h-19zM4.5 11.5h19M4.5 16.5h19M11 6.5v15M17 6.5v15']]),
  comment: icon([['P', 'M5.5 13c0-4.4 3.8-7.5 8.5-7.5s8.5 3.1 8.5 7.5-3.8 7.5-8.5 7.5c-1.4 0-2.7-.3-3.9-.8L6 22l1.3-4.2c-1.1-1.3-1.8-3-1.8-4.8z']]),
  signpost: icon([['P', 'M14 25V12M7.5 5.5h13l2.5 3-2.5 3h-13z']]),
  image: icon([['P', 'M4.5 6.5h19v15h-19zM4.5 18l5.5-5.5 4 4 3-3 6.5 6.5M18 10.5a1.5 1.5 0 1 1 0 .01']]),
};

/* ---------------- tools: TradingView's groups, order and names ---------------- */
// p: points to place (number), 'free' (press and drag), 'multi' (click points, double-click to finish), 'cur' (cursor mode)
export const TOOLS = {
  cross: { n: 'Cross', p: 'cur' }, dot: { n: 'Dot', p: 'cur' }, arrow: { n: 'Arrow', p: 'cur' }, eraser: { n: 'Eraser', p: 'cur' },
  trend: { n: 'Trendline', p: 2, kb: 'Alt + T' }, ray: { n: 'Ray', p: 2 }, info: { n: 'Info line', p: 2 }, ext: { n: 'Extended line', p: 2 },
  angle: { n: 'Trend angle', p: 2 }, hline: { n: 'Horizontal line', p: 1, kb: 'Alt + H' }, hray: { n: 'Horizontal ray', p: 1, kb: 'Alt + J' },
  vline: { n: 'Vertical line', p: 1, kb: 'Alt + V' }, crossl: { n: 'Crossline', p: 1, kb: 'Alt + C' },
  chan: { n: 'Parallel channel', p: 3 }, regr: { n: 'Regression trend', p: 2 }, flat: { n: 'Flat top/bottom', p: 3 }, pitch: { n: 'Pitchfork', p: 3 },
  fib: { n: 'Fib retracement', p: 2, kb: 'Alt + F' }, fibext: { n: 'Trend-based fib extension', p: 3 }, fibtime: { n: 'Fib time zone', p: 2 },
  fibfan: { n: 'Fib speed resistance fan', p: 2 }, gannfan: { n: 'Gann fan', p: 2 },
  xabcd: { n: 'XABCD pattern', p: 5 }, hs: { n: 'Head and shoulders', p: 7 }, abcd: { n: 'ABCD pattern', p: 4 }, tri4: { n: 'Triangle pattern', p: 4 },
  ew5: { n: 'Elliott impulse wave (1·2·3·4·5)', p: 6 }, ewabc: { n: 'Elliott correction wave (A·B·C)', p: 4 }, ewtri: { n: 'Elliott triangle wave (A·B·C·D·E)', p: 6 },
  long: { n: 'Long position', p: 1 }, short: { n: 'Short position', p: 1 }, avwap: { n: 'Anchored VWAP', p: 1 },
  prange: { n: 'Price range', p: 2 }, drange: { n: 'Date range', p: 2 }, measure: { n: 'Date and price range', p: 2 },
  brush: { n: 'Brush', p: 'free' }, hl: { n: 'Highlighter', p: 'free' }, arrowl: { n: 'Arrow', p: 2 }, aup: { n: 'Arrow mark up', p: 1 }, adn: { n: 'Arrow mark down', p: 1 },
  rect: { n: 'Rectangle', p: 2, kb: 'Alt + Shift + R' }, circle: { n: 'Circle', p: 2 }, ellipse: { n: 'Ellipse', p: 2 }, path: { n: 'Path', p: 'multi' }, triangle: { n: 'Triangle', p: 3 },
  text: { n: 'Text', p: 1, txt: 1 }, callout: { n: 'Callout', p: 2, txt: 1 }, plabel: { n: 'Price label', p: 1 }, pnote: { n: 'Price note', p: 2 }, flag: { n: 'Flag mark', p: 1 },
  zoom: { n: 'Zoom in', p: 'zoom' }, ruler: { n: 'Measure', p: 2 },
  hcur: { n: 'Horizontal cursor', p: 'cur' }, vcur: { n: 'Vertical cursor', p: 'cur' }, demo: { n: 'Demonstration', p: 'cur' },
  disjoint: { n: 'Disjoint channel', p: 3 }, schiff: { n: 'Schiff pitchfork', p: 3 }, mschiff: { n: 'Modified Schiff pitchfork', p: 3 }, inside: { n: 'Inside pitchfork', p: 3 },
  fibchan: { n: 'Fib channel', p: 3 }, fibtt: { n: 'Trend-based fib time', p: 3 }, fibcirc: { n: 'Fib circles', p: 2 }, fibspiral: { n: 'Fib spiral', p: 2 },
  fibarcs: { n: 'Fib speed resistance arcs', p: 2 }, fibwedge: { n: 'Fib wedge', p: 3 }, pitchfan: { n: 'Pitchfan', p: 3 },
  gannbox: { n: 'Gann box', p: 2 }, gannsqf: { n: 'Gann square fixed', p: 2 }, gannsq: { n: 'Gann square', p: 2 },
  cypher: { n: 'Cypher pattern', p: 5 }, threed: { n: 'Three drives pattern', p: 7 },
  ewdc: { n: 'Elliott double combo wave (W·X·Y)', p: 4 }, ewtc: { n: 'Elliott triple combo wave (W·X·Y·X·Z)', p: 6 },
  cyclic: { n: 'Cyclic lines', p: 2 }, tcycles: { n: 'Time cycles', p: 2 }, sine: { n: 'Sine line', p: 2 },
  posfc: { n: 'Position forecast', p: 2 }, barspat: { n: 'Bars pattern', p: 3 }, ghost: { n: 'Ghost feed', p: 'multi' }, sector: { n: 'Sector', p: 3 },
  frvp: { n: 'Fixed range volume profile', p: 2 }, anvp: { n: 'Anchored volume profile', p: 1 },
  amarker: { n: 'Arrow marker', p: 2 }, rrect: { n: 'Rotated rectangle', p: 3 }, polyline: { n: 'Polyline', p: 'multi' },
  arc: { n: 'Arc', p: 3 }, curve: { n: 'Curve', p: 3 }, dcurve: { n: 'Double curve', p: 3 },
  note: { n: 'Note', p: 1, txt: 1, t0: 'Note' }, pin: { n: 'Pin', p: 1, txt: 1, t0: 'Pin' }, table: { n: 'Table', p: 1, txt: 1, t0: 'Column 1 | Column 2\nValue | Value' },
  comment: { n: 'Comment', p: 1, txt: 1, t0: 'Comment' }, signpost: { n: 'Signpost', p: 1, txt: 1, t0: 'Signpost' }, image: { n: 'Image', p: 2 },
};
export const GROUPS = [
  { id: 'cur', n: 'Cursors', s: [['', ['cross', 'hcur', 'vcur', 'dot', 'arrow', 'demo', 'eraser']]] },
  { id: 'lines', n: 'Trend tools', s: [['Lines', ['trend', 'ray', 'info', 'ext', 'angle', 'hline', 'hray', 'vline', 'crossl']], ['Channels', ['chan', 'regr', 'flat', 'disjoint']], ['Pitchforks', ['pitch', 'schiff', 'mschiff', 'inside']]] },
  { id: 'fibs', n: 'Gann and Fibonacci tools', s: [['Fibonacci', ['fib', 'fibext', 'fibchan', 'fibtime', 'fibfan', 'fibtt', 'fibcirc', 'fibspiral', 'fibarcs', 'fibwedge', 'pitchfan']], ['Gann', ['gannbox', 'gannsqf', 'gannsq', 'gannfan']]] },
  { id: 'pats', n: 'Patterns', s: [['Chart patterns', ['xabcd', 'cypher', 'hs', 'abcd', 'tri4', 'threed']], ['Elliott waves', ['ew5', 'ewabc', 'ewtri', 'ewdc', 'ewtc']], ['Cycles', ['cyclic', 'tcycles', 'sine']]] },
  { id: 'fc', n: 'Forecasting and measurement tools', s: [['Forecasting', ['long', 'short', 'posfc', 'barspat', 'ghost', 'sector']], ['Volume-based', ['avwap', 'frvp', 'anvp']], ['Measurers', ['prange', 'drange', 'measure']]] },
  { id: 'shapes', n: 'Geometric shapes', s: [['Brushes', ['brush', 'hl']], ['Arrows', ['amarker', 'arrowl', 'aup', 'adn']], ['Shapes', ['rect', 'rrect', 'path', 'circle', 'ellipse', 'polyline', 'triangle', 'arc', 'curve', 'dcurve']]] },
  { id: 'notes', n: 'Annotation tools', s: [['Text and notes', ['text', 'note', 'pnote', 'pin', 'table', 'callout', 'comment', 'plabel', 'signpost', 'flag']], ['Content', ['image']]] },
];
export const GROUP_OF = Object.fromEntries(GROUPS.flatMap((g) => g.s.flatMap(([, ks]) => ks.map((k) => [k, g.id]))));
export const defColor = (k) => ({ fib: '#787B86', fibext: '#787B86', fibtime: '#787B86', fibchan: '#787B86', fibtt: '#787B86', fibcirc: '#787B86', fibarcs: '#787B86', fibwedge: '#787B86', hl: '#FFEB3B', aup: '#089981', adn: '#F23645', flag: '#F23645', avwap: '#FF9800', note: '#FF9800', pin: '#F23645', sine: '#9C27B0', cyclic: '#9C27B0', tcycles: '#9C27B0', sector: '#089981', amarker: '#2962FF', ghost: '#787B86', barspat: '#2962FF' }[k] || '#2962FF');
export const defWidth = (k) => ({ hl: 14, brush: 2 }[k] || 1);

const FIB = [[0, '#787B86'], [0.236, '#F23645'], [0.382, '#FF9800'], [0.5, '#4CAF50'], [0.618, '#089981'], [0.786, '#2962FF'], [1, '#787B86'], [1.618, '#2962FF']];
const FIBX = [[0, '#787B86'], [0.382, '#F23645'], [0.618, '#FF9800'], [1, '#4CAF50'], [1.618, '#089981'], [2.618, '#2962FF']];
const FIBN = [0, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144];
const GANN = [[1, 8], [1, 4], [1, 3], [1, 2], [1, 1], [2, 1], [3, 1], [4, 1], [8, 1]];
const GCOL = ['#FF9800', '#4CAF50', '#089981', '#00BCD4', '#787B86', '#2962FF', '#9C27B0', '#E91E63', '#F23645'];

// pictures placed with the Image tool (kept in the drawing as a small JPEG); repaint once loaded
const IMGS = new Map();
let imgReady = () => {};
function imgOf(src) { let im = IMGS.get(src); if (!im) { im = new Image(); im.onload = () => imgReady(); im.src = src; IMGS.set(src, im); } return im; }

/* ---------------- drawing kit: render + hit test on our canvas over the price pane ---------------- */
// env: X(pt) Y(pt) -> px; xi(i) bar index -> px; yp(price) -> px; idxOf(date); bars(); f2(n); fv(volume); alpha(hex, a); theme()
export function drawKit(env) {
  const geo = new WeakMap(), HP = new WeakMap();
  if (env.dirty) imgReady = env.dirty;
  let G = [];
  const rec = (o) => G.push(o);
  const al = (c, a) => (/^#[0-9a-f]{6}$/i.test(c) ? env.alpha(c, a) : c);
  function line(g, x1, y1, x2, y2, R, k = 'seg') {
    if (k !== 'seg' && (x1 !== x2 || y1 !== y2)) {
      const dx = x2 - x1, dy = y2 - y1, far = ((R.w + R.h) * 4) / Math.hypot(dx, dy);
      if (k === 'ext') { x1 -= dx * far; y1 -= dy * far; }
      x2 += dx * far; y2 += dy * far;
    }
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
    rec({ t: 's', x1, y1, x2, y2 });
  }
  function dash(g, x1, y1, x2, y2, R, k) { g.save(); g.setLineDash([4, 4]); line(g, x1, y1, x2, y2, R, k); g.restore(); }
  function poly(g, P, close = false, fill = null) {
    if (P.length < 2) return;
    g.beginPath(); P.forEach((q, i) => (i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y))); if (close) g.closePath();
    if (fill) { g.save(); g.fillStyle = fill; g.fill(); g.restore(); }
    g.stroke();
    for (let i = 1; i < P.length; i++) rec({ t: 's', x1: P[i - 1].x, y1: P[i - 1].y, x2: P[i].x, y2: P[i].y });
    if (close) rec({ t: 's', x1: P[P.length - 1].x, y1: P[P.length - 1].y, x2: P[0].x, y2: P[0].y });
    if (fill) rec({ t: 'poly', P: P.map((q) => ({ ...q })) });
  }
  function box(g, x, y, w, h, fill, stroke = true) {
    if (w < 0) { x += w; w = -w; } if (h < 0) { y += h; h = -h; }
    if (fill) { g.save(); g.fillStyle = fill; g.fillRect(x, y, w, h); g.restore(); }
    if (stroke) g.strokeRect(x, y, w, h);
    rec({ t: 'r', x, y, w, h });
  }
  // label box: text lines, anchored at (x, y) by ax (0 left, .5 centre, 1 right) / ay (0 top, .5 middle, 1 bottom)
  function label(g, x, y, text, bg, fg = '#FFFFFF', ax = 0, ay = 0.5, size = 12, hit = false) {
    const lines = String(text).split('\n');
    g.save(); g.font = `${size}px ${FONT}`;
    const w = Math.max(...lines.map((s) => g.measureText(s).width)) + 12, lh = size + 5, h = lines.length * lh + 6;
    const bx = x - w * ax, by = y - h * ay;
    g.fillStyle = bg; g.beginPath(); if (g.roundRect) g.roundRect(bx, by, w, h, 3); else g.rect(bx, by, w, h); g.fill();
    g.fillStyle = fg; g.textBaseline = 'top'; lines.forEach((s, i) => g.fillText(s, bx + 6, by + 4 + i * lh));
    g.restore();
    if (hit) rec({ t: 'r', x: bx, y: by, w, h });
    return { x: bx, y: by, w, h };
  }
  function txt(g, s, x, y, col, size = 12, align = 'left') { g.save(); g.font = `${size}px ${FONT}`; g.fillStyle = col; g.textAlign = align; g.textBaseline = 'bottom'; g.fillText(s, x, y); g.restore(); }
  function head(g, x1, y1, x2, y2, s = 10) {
    const a = Math.atan2(y2 - y1, x2 - x1);
    g.save(); g.beginPath(); g.moveTo(x2, y2); g.lineTo(x2 - s * Math.cos(a - 0.45), y2 - s * Math.sin(a - 0.45)); g.lineTo(x2 - s * Math.cos(a + 0.45), y2 - s * Math.sin(a + 0.45)); g.closePath(); g.fillStyle = g.strokeStyle; g.fill(); g.restore();
  }
  const pct = (a, b) => (a ? ((b - a) / a) * 100 : 0);
  const sgn = (v) => (v >= 0 ? '+' : '');
  const days = (d1, d2) => Math.round((Date.parse(d2) - Date.parse(d1)) / 86400000);
  const ratio = (a, b) => (Math.abs(b) > 1e-9 ? Math.abs(a / b).toFixed(3) : '');
  // label points of a pattern: above a local high, below a local low
  function tags(g, P, names, c) {
    P.forEach((q, i) => {
      if (!names[i]) return;
      const prev = P[i - 1] || P[i + 1], next = P[i + 1] || P[i - 1];
      const high = !prev || (q.y <= prev.y && q.y <= next.y) || (q.y < (prev.y + next.y) / 2);
      label(g, q.x, high ? q.y - 8 : q.y + 8, names[i], c, '#FFFFFF', 0.5, high ? 1 : 0, 12);
    });
  }
  function midTag(g, a, b, s, c) { if (s) label(g, (a.x + b.x) / 2, (a.y + b.y) / 2, s, env.theme().bg, c, 0.5, 0.5, 11); }

  const R_ = {
    trend: (g, d, P, R) => line(g, P[0].x, P[0].y, P[1].x, P[1].y, R),
    ray: (g, d, P, R) => line(g, P[0].x, P[0].y, P[1].x, P[1].y, R, 'ray'),
    ext: (g, d, P, R) => line(g, P[0].x, P[0].y, P[1].x, P[1].y, R, 'ext'),
    arrowl: (g, d, P, R) => { line(g, P[0].x, P[0].y, P[1].x, P[1].y, R); head(g, P[0].x, P[0].y, P[1].x, P[1].y, 8 + (d.w || 1) * 2); },
    info: (g, d, P, R, c) => {
      line(g, P[0].x, P[0].y, P[1].x, P[1].y, R);
      const [a, b] = d.pts, dp = b.p - a.p, nb = env.idxOf(b.d) - env.idxOf(a.d), ang = (Math.atan2(P[0].y - P[1].y, P[1].x - P[0].x) * 180) / Math.PI;
      label(g, P[1].x + 8, P[1].y, `${sgn(dp)}${env.f2(dp)} (${sgn(dp)}${pct(a.p, b.p).toFixed(2)}%)\n${nb} bars, ${days(a.d, b.d)}d\n${ang.toFixed(1)}°`, al(c, 0.9), '#FFFFFF', 0, 0.5, 11);
    },
    angle: (g, d, P, R, c) => {
      line(g, P[0].x, P[0].y, P[1].x, P[1].y, R);
      const len = Math.max(40, Math.hypot(P[1].x - P[0].x, P[1].y - P[0].y) * 0.5), ang = Math.atan2(P[0].y - P[1].y, P[1].x - P[0].x);
      dash(g, P[0].x, P[0].y, P[0].x + len, P[0].y, R);
      g.beginPath(); g.arc(P[0].x, P[0].y, 28, 0, -ang, ang > 0); g.stroke();
      txt(g, `${((ang * 180) / Math.PI).toFixed(1)}°`, P[0].x + 34, P[0].y - (ang > 0 ? 4 : -16), c);
    },
    hline: (g, d, P, R, c) => { line(g, 0, P[0].y, R.w, P[0].y, R); label(g, R.w - 4, P[0].y, env.f2(d.pts[0].p), c, '#FFFFFF', 1, 0.5, 11); },
    hray: (g, d, P, R, c) => { line(g, P[0].x, P[0].y, R.w, P[0].y, R); label(g, R.w - 4, P[0].y, env.f2(d.pts[0].p), c, '#FFFFFF', 1, 0.5, 11); },
    vline: (g, d, P, R) => line(g, P[0].x, 0, P[0].x, R.h, R),
    crossl: (g, d, P, R, c) => { line(g, 0, P[0].y, R.w, P[0].y, R); line(g, P[0].x, 0, P[0].x, R.h, R); label(g, R.w - 4, P[0].y, env.f2(d.pts[0].p), c, '#FFFFFF', 1, 0.5, 11); },
    chan: (g, d, P, R, c) => {
      line(g, P[0].x, P[0].y, P[1].x, P[1].y, R);
      if (P.length < 3) return;
      const k = P[1].x !== P[0].x ? (P[1].y - P[0].y) / (P[1].x - P[0].x) : 0, off = P[2].y - (P[0].y + k * (P[2].x - P[0].x));
      const Q = [P[0], P[1], { x: P[1].x, y: P[1].y + off }, { x: P[0].x, y: P[0].y + off }];
      g.save(); g.strokeStyle = 'transparent'; poly(g, Q, true, al(c, 0.12)); g.restore();
      line(g, Q[3].x, Q[3].y, Q[2].x, Q[2].y, R);
      dash(g, P[0].x, P[0].y + off / 2, P[1].x, P[1].y + off / 2, R);
    },
    flat: (g, d, P, R, c) => {
      line(g, P[0].x, P[0].y, P[1].x, P[1].y, R);
      if (P.length < 3) return;
      const Q = [P[0], P[1], { x: P[1].x, y: P[2].y }, { x: P[0].x, y: P[2].y }];
      g.save(); g.strokeStyle = 'transparent'; poly(g, Q, true, al(c, 0.12)); g.restore();
      line(g, Q[3].x, Q[3].y, Q[2].x, Q[2].y, R);
    },
    pitch: (g, d, P, R, c) => fork(g, P, R, c, 'std'),
    regr: (g, d, P, R, c) => {
      const B = env.bars(); let i0 = env.idxOf(d.pts[0].d), i1 = env.idxOf(d.pts[1].d);
      if (i0 > i1) [i0, i1] = [i1, i0];
      i0 = Math.max(0, i0); i1 = Math.min(B.length - 1, i1);
      if (i1 - i0 < 2) { line(g, P[0].x, P[0].y, P[1].x, P[1].y, R); return; }
      const n = i1 - i0 + 1; let sx = 0, sy = 0, sxy = 0, sxx = 0;
      for (let i = i0; i <= i1; i++) { const x = i - i0, y = B[i].c; sx += x; sy += y; sxy += x * y; sxx += x * x; }
      const b = (n * sxy - sx * sy) / (n * sxx - sx * sx || 1), a = (sy - b * sx) / n;
      let ss = 0; for (let i = i0; i <= i1; i++) ss += (B[i].c - (a + b * (i - i0))) ** 2;
      const sd = Math.sqrt(ss / n), x0 = env.xi(i0), x1 = env.xi(i1), y = (k, off) => env.yp(a + b * k + off);
      if (x0 == null || x1 == null) return;
      const up = [y(0, 2 * sd), y(n - 1, 2 * sd)], md = [y(0, 0), y(n - 1, 0)], dn = [y(0, -2 * sd), y(n - 1, -2 * sd)];
      g.save(); g.strokeStyle = 'transparent'; poly(g, [{ x: x0, y: up[0] }, { x: x1, y: up[1] }, { x: x1, y: dn[1] }, { x: x0, y: dn[0] }], true, al(c, 0.1)); g.restore();
      line(g, x0, up[0], x1, up[1], R); line(g, x0, dn[0], x1, dn[1], R);
      g.save(); g.strokeStyle = '#F23645'; line(g, x0, md[0], x1, md[1], R); g.restore();
    },
    fib: (g, d, P, R) => {
      const [a, b] = d.pts, x1 = Math.min(P[0].x, P[1].x), x2 = R.w;
      FIB.forEach(([lv, col], k) => {
        const p = b.p + (a.p - b.p) * lv, y = env.yp(p);
        if (y == null) return;
        if (k && FIB[k - 1][0] < lv && lv <= 1) { const y0 = env.yp(b.p + (a.p - b.p) * FIB[k - 1][0]); if (y0 != null) { g.save(); g.fillStyle = env.alpha(col, 0.1); g.fillRect(x1, Math.min(y, y0), x2 - x1, Math.abs(y - y0)); g.restore(); } }
        g.save(); g.strokeStyle = col; line(g, x1, y, x2, y, R); g.restore();
        txt(g, `${lv} (${env.f2(p)})`, x1 + 4, y - 2, col, 11);
      });
      g.save(); g.strokeStyle = env.alpha('#787B86', 0.8); dash(g, P[0].x, P[0].y, P[1].x, P[1].y, R); g.restore();
    },
    fibext: (g, d, P, R) => {
      g.save(); g.strokeStyle = env.alpha('#787B86', 0.8); g.setLineDash([4, 4]); poly(g, P); g.restore();
      if (P.length < 3) return;
      const [a, b, c3] = d.pts, x1 = P[2].x;
      FIBX.forEach(([lv, col]) => {
        const p = c3.p + (b.p - a.p) * lv, y = env.yp(p);
        if (y == null) return;
        g.save(); g.strokeStyle = col; line(g, x1, y, R.w, y, R); g.restore();
        txt(g, `${lv} (${env.f2(p)})`, x1 + 4, y - 2, col, 11);
      });
    },
    fibtime: (g, d, P, R, c) => {
      const i0 = env.idxOf(d.pts[0].d), u = Math.max(1, Math.abs(env.idxOf(d.pts[1].d) - i0));
      FIBN.forEach((f, k) => { const x = env.xi(i0 + f * u); if (x == null || x > R.w + 2) return; g.save(); g.strokeStyle = k ? c : '#787B86'; line(g, x, 0, x, R.h, R); g.restore(); txt(g, String(f), x + 3, R.h - 4, c, 11); });
      dash(g, P[0].x, P[0].y, P[1].x, P[1].y, R);
    },
    fibfan: (g, d, P, R) => {
      [[0.25, '#F23645'], [0.382, '#FF9800'], [0.5, '#4CAF50'], [0.618, '#089981'], [0.75, '#00BCD4'], [1, '#787B86']].forEach(([lv, col]) => {
        const y = P[0].y + (P[1].y - P[0].y) * lv;
        g.save(); g.strokeStyle = col; line(g, P[0].x, P[0].y, P[1].x, y, R, 'ray'); g.restore();
        txt(g, String(lv), P[1].x + 4, y - 2, col, 11);
      });
      g.save(); g.strokeStyle = env.alpha('#787B86', 0.6); box(g, P[0].x, P[0].y, P[1].x - P[0].x, P[1].y - P[0].y, null); g.restore();
    },
    gannfan: (g, d, P, R) => {
      const dx = P[1].x - P[0].x, dy = P[1].y - P[0].y;
      GANN.forEach(([pr, tm], k) => {
        const x = P[0].x + dx, y = P[0].y + (dy * pr) / tm;
        g.save(); g.strokeStyle = GCOL[k]; line(g, P[0].x, P[0].y, x, y, R, 'ray'); g.restore();
        txt(g, `${pr}x${tm}`, x + 4, y - 2, GCOL[k], 11);
      });
    },
    xabcd: (g, d, P, R, c) => {
      if (P.length >= 3) { g.save(); g.strokeStyle = 'transparent'; poly(g, P.slice(0, 3), true, al(c, 0.15)); g.restore(); }
      if (P.length >= 5) { g.save(); g.strokeStyle = 'transparent'; poly(g, P.slice(2, 5), true, al(c, 0.15)); g.restore(); }
      poly(g, P);
      const p = d.pts.map((q) => q.p);
      if (P.length >= 3) { dash(g, P[0].x, P[0].y, P[2].x, P[2].y, R); midTag(g, P[0], P[2], ratio(p[2] - p[1], p[1] - p[0]), c); }
      if (P.length >= 4) { dash(g, P[1].x, P[1].y, P[3].x, P[3].y, R); midTag(g, P[1], P[3], ratio(p[3] - p[2], p[2] - p[1]), c); }
      if (P.length >= 5) { dash(g, P[2].x, P[2].y, P[4].x, P[4].y, R); midTag(g, P[2], P[4], ratio(p[4] - p[3], p[3] - p[2]), c); dash(g, P[0].x, P[0].y, P[4].x, P[4].y, R); midTag(g, P[0], P[4], ratio(p[4] - p[1], p[1] - p[0]), c); }
      tags(g, P, ['X', 'A', 'B', 'C', 'D'], c);
    },
    abcd: (g, d, P, R, c) => {
      poly(g, P);
      const p = d.pts.map((q) => q.p);
      if (P.length >= 3) { dash(g, P[0].x, P[0].y, P[2].x, P[2].y, R); midTag(g, P[0], P[2], ratio(p[2] - p[1], p[1] - p[0]), c); }
      if (P.length >= 4) { dash(g, P[1].x, P[1].y, P[3].x, P[3].y, R); midTag(g, P[1], P[3], ratio(p[3] - p[2], p[2] - p[1]), c); }
      tags(g, P, ['A', 'B', 'C', 'D'], c);
    },
    tri4: (g, d, P, R, c) => {
      if (P.length >= 4) { g.save(); g.strokeStyle = 'transparent'; poly(g, [P[0], P[1], P[3], P[2]], true, al(c, 0.12)); g.restore(); }
      poly(g, P);
      if (P.length >= 3) dash(g, P[0].x, P[0].y, P[2].x, P[2].y, R, 'ray');
      if (P.length >= 4) dash(g, P[1].x, P[1].y, P[3].x, P[3].y, R, 'ray');
      tags(g, P, ['A', 'B', 'C', 'D'], c);
    },
    hs: (g, d, P, R, c) => {
      if (P.length >= 5) {
        const k = P[4].x !== P[2].x ? (P[4].y - P[2].y) / (P[4].x - P[2].x) : 0, ny = (x) => P[2].y + k * (x - P[2].x);
        const xa = P[0].x, xb = P[Math.min(6, P.length - 1)].x;
        g.save(); g.strokeStyle = 'transparent'; poly(g, [{ x: xa, y: ny(xa) }, ...P.slice(1, 6), { x: xb, y: ny(xb) }], true, al(c, 0.12)); g.restore();
        dash(g, xa, ny(xa), xb, ny(xb), R);
      }
      poly(g, P);
      tags(g, P, ['', 'Left Shoulder', '', 'Head', '', 'Right Shoulder', ''], c);
    },
    ew5: (g, d, P, R, c) => { poly(g, P); tags(g, P, ['', '(1)', '(2)', '(3)', '(4)', '(5)'], c); },
    ewabc: (g, d, P, R, c) => { poly(g, P); tags(g, P, ['', '(A)', '(B)', '(C)'], c); },
    ewtri: (g, d, P, R, c) => { poly(g, P); tags(g, P, ['', '(A)', '(B)', '(C)', '(D)', '(E)'], c); },
    long: (g, d, P, R) => pos(g, d, P, R, 1),
    short: (g, d, P, R) => pos(g, d, P, R, -1),
    avwap: (g, d, P, R, c) => {
      const B = env.bars(), i0 = Math.max(0, env.idxOf(d.pts[0].d)); let pv = 0, vv = 0; const Q = [];
      for (let i = i0; i < B.length; i++) { const v = B[i].v || 0; pv += ((B[i].h + B[i].l + B[i].c) / 3) * v; vv += v; if (vv > 0) { const x = env.xi(i), y = env.yp(pv / vv); if (x != null && y != null) Q.push({ x, y }); } }
      g.save(); g.lineWidth = Math.max(1.5, d.w || 1); poly(g, Q); g.restore();
      if (Q.length) label(g, Q[Q.length - 1].x + 6, Q[Q.length - 1].y, `VWAP ${env.f2(pv / vv)}`, c, '#FFFFFF', 0, 0.5, 11);
      else txt(g, 'No volume', P[0].x + 6, P[0].y, c, 11);
    },
    prange: (g, d, P, R, c) => {
      const [a, b] = d.pts, dp = b.p - a.p, col = dp >= 0 ? '#2962FF' : '#F23645';
      g.save(); g.strokeStyle = col; box(g, P[0].x, P[0].y, P[1].x - P[0].x, P[1].y - P[0].y, env.alpha(col, 0.15), false);
      line(g, P[0].x, P[0].y, P[1].x, P[0].y, R); line(g, P[0].x, P[1].y, P[1].x, P[1].y, R);
      const mx = (P[0].x + P[1].x) / 2; line(g, mx, P[0].y, mx, P[1].y, R); head(g, mx, P[0].y, mx, P[1].y, 7); g.restore();
      label(g, mx, dp >= 0 ? Math.min(P[0].y, P[1].y) - 6 : Math.max(P[0].y, P[1].y) + 6, `${sgn(dp)}${env.f2(dp)} (${sgn(dp)}${pct(a.p, b.p).toFixed(2)}%)`, col, '#FFFFFF', 0.5, dp >= 0 ? 1 : 0, 12);
    },
    drange: (g, d, P, R) => {
      const [a, b] = d.pts, nb = env.idxOf(b.d) - env.idxOf(a.d), col = nb >= 0 ? '#2962FF' : '#F23645', B = env.bars();
      let i0 = env.idxOf(a.d), i1 = env.idxOf(b.d); if (i0 > i1) [i0, i1] = [i1, i0];
      let vol = 0; for (let i = Math.max(0, i0); i <= Math.min(B.length - 1, i1); i++) vol += B[i].v || 0;
      g.save(); g.strokeStyle = col; box(g, P[0].x, P[0].y, P[1].x - P[0].x, P[1].y - P[0].y, env.alpha(col, 0.15), false);
      line(g, P[0].x, P[0].y, P[0].x, P[1].y, R); line(g, P[1].x, P[0].y, P[1].x, P[1].y, R);
      const my = (P[0].y + P[1].y) / 2; line(g, P[0].x, my, P[1].x, my, R); head(g, P[0].x, my, P[1].x, my, 7); g.restore();
      label(g, (P[0].x + P[1].x) / 2, Math.max(P[0].y, P[1].y) + 6, `${nb} bars, ${days(a.d, b.d)}d\nVol ${env.fv(vol)}`, col, '#FFFFFF', 0.5, 0, 12);
    },
    ruler: (g, d, P, R) => R_.measure(g, d, P, R),
    measure: (g, d, P, R) => {
      const [a, b] = d.pts, dp = b.p - a.p, col = dp >= 0 ? '#2962FF' : '#F23645', nb = env.idxOf(b.d) - env.idxOf(a.d);
      g.save(); g.strokeStyle = col; box(g, P[0].x, P[0].y, P[1].x - P[0].x, P[1].y - P[0].y, env.alpha(col, 0.15), false);
      const mx = (P[0].x + P[1].x) / 2, my = (P[0].y + P[1].y) / 2;
      line(g, mx, P[0].y, mx, P[1].y, R); head(g, mx, P[0].y, mx, P[1].y, 7); line(g, P[0].x, my, P[1].x, my, R); head(g, P[0].x, my, P[1].x, my, 7); g.restore();
      label(g, mx, dp >= 0 ? Math.min(P[0].y, P[1].y) - 6 : Math.max(P[0].y, P[1].y) + 6, `${sgn(dp)}${env.f2(dp)} (${sgn(dp)}${pct(a.p, b.p).toFixed(2)}%)\n${nb} bars, ${days(a.d, b.d)}d`, col, '#FFFFFF', 0.5, dp >= 0 ? 1 : 0, 12);
    },
    brush: (g, d, P) => { g.save(); g.lineWidth = d.w || 2; poly(g, P); g.restore(); },
    hl: (g, d, P, R, c) => { g.save(); g.strokeStyle = al(c, 0.4); g.lineWidth = d.w || 14; poly(g, P); g.restore(); },
    path: (g, d, P) => { poly(g, P); if (P.length > 1) head(g, P[P.length - 2].x, P[P.length - 2].y, P[P.length - 1].x, P[P.length - 1].y, 9); },
    aup: (g, d, P, R, c) => { const { x, y } = P[0]; g.save(); g.fillStyle = c; g.beginPath(); g.moveTo(x, y + 2); g.lineTo(x + 9, y + 12); g.lineTo(x + 4, y + 12); g.lineTo(x + 4, y + 24); g.lineTo(x - 4, y + 24); g.lineTo(x - 4, y + 12); g.lineTo(x - 9, y + 12); g.closePath(); g.fill(); g.restore(); rec({ t: 'r', x: x - 9, y, w: 18, h: 24 }); },
    adn: (g, d, P, R, c) => { const { x, y } = P[0]; g.save(); g.fillStyle = c; g.beginPath(); g.moveTo(x, y - 2); g.lineTo(x + 9, y - 12); g.lineTo(x + 4, y - 12); g.lineTo(x + 4, y - 24); g.lineTo(x - 4, y - 24); g.lineTo(x - 4, y - 12); g.lineTo(x - 9, y - 12); g.closePath(); g.fill(); g.restore(); rec({ t: 'r', x: x - 9, y: y - 24, w: 18, h: 24 }); },
    rect: (g, d, P, R, c) => box(g, P[0].x, P[0].y, P[1].x - P[0].x, P[1].y - P[0].y, al(c, 0.14)),
    circle: (g, d, P, R, c) => { const r = Math.hypot(P[1].x - P[0].x, P[1].y - P[0].y); g.save(); g.fillStyle = al(c, 0.14); g.beginPath(); g.arc(P[0].x, P[0].y, r, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore(); rec({ t: 'e', x: P[0].x, y: P[0].y, rx: r, ry: r }); },
    ellipse: (g, d, P, R, c) => { const x = (P[0].x + P[1].x) / 2, y = (P[0].y + P[1].y) / 2, rx = Math.abs(P[1].x - P[0].x) / 2, ry = Math.abs(P[1].y - P[0].y) / 2; g.save(); g.fillStyle = al(c, 0.14); g.beginPath(); g.ellipse(x, y, Math.max(rx, 0.5), Math.max(ry, 0.5), 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore(); rec({ t: 'e', x, y, rx, ry }); },
    triangle: (g, d, P, R, c) => poly(g, P, P.length === 3, P.length === 3 ? al(c, 0.14) : null),
    text: (g, d, P, R, c) => {
      const s = d.t || 'Text', fs = d.fs || 14;
      g.save(); g.font = `${fs}px ${FONT}`; g.fillStyle = c; g.textBaseline = 'top';
      const L = s.split('\n'); L.forEach((x, i) => g.fillText(x, P[0].x, P[0].y + i * (fs + 4)));
      const w = Math.max(...L.map((x) => g.measureText(x).width)); g.restore();
      rec({ t: 'r', x: P[0].x - 2, y: P[0].y - 2, w: w + 4, h: L.length * (fs + 4) + 2 });
    },
    callout: (g, d, P, R, c) => { const b = label(g, P[1].x, P[1].y, d.t || 'Text', c, '#FFFFFF', 0, 0, d.fs || 13, true); line(g, P[0].x, P[0].y, b.x + (P[0].x < b.x ? 0 : b.w), b.y + b.h / 2, R); },
    plabel: (g, d, P, R, c) => {
      const b = label(g, P[0].x + 10, P[0].y - 12, env.f2(d.pts[0].p), c, '#FFFFFF', 0, 1, 12, true);
      g.save(); g.fillStyle = c; g.beginPath(); g.moveTo(P[0].x, P[0].y); g.lineTo(b.x + 6, b.y + b.h); g.lineTo(b.x + 16, b.y + b.h); g.closePath(); g.fill(); g.restore();
    },
    pnote: (g, d, P, R, c) => { line(g, P[0].x, P[0].y, P[1].x, P[1].y, R); label(g, P[1].x, P[1].y, env.f2(d.pts[0].p), c, '#FFFFFF', 0.5, 1, 12, true); g.save(); g.fillStyle = c; g.beginPath(); g.arc(P[0].x, P[0].y, 3, 0, Math.PI * 2); g.fill(); g.restore(); },
    flag: (g, d, P, R, c) => { const { x, y } = P[0]; g.save(); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 26); g.stroke(); g.fillStyle = c; g.beginPath(); g.moveTo(x, y - 26); g.lineTo(x + 16, y - 26); g.lineTo(x + 12, y - 20.5); g.lineTo(x + 16, y - 15); g.lineTo(x, y - 15); g.closePath(); g.fill(); g.restore(); rec({ t: 'r', x: x - 3, y: y - 27, w: 20, h: 28 }); },
    // ---- 19-Dec-2026 round 4: the rest of TradingView's drawing bar ----
    schiff: (g, d, P, R, c) => fork(g, P, R, c, 'schiff'),
    mschiff: (g, d, P, R, c) => fork(g, P, R, c, 'mschiff'),
    inside: (g, d, P, R, c) => fork(g, P, R, c, 'inside'),
    disjoint: (g, d, P, R, c) => {
      line(g, P[0].x, P[0].y, P[1].x, P[1].y, R);
      if (P.length < 3) return;
      const Q = { x: P[2].x + (P[1].x - P[0].x), y: P[2].y - (P[1].y - P[0].y) };
      g.save(); g.strokeStyle = 'transparent'; poly(g, [P[0], P[1], Q, P[2]], true, al(c, 0.12)); g.restore();
      line(g, P[2].x, P[2].y, Q.x, Q.y, R);
    },
    fibchan: (g, d, P, R) => {
      if (P.length < 3) { g.save(); g.strokeStyle = '#787B86'; line(g, P[0].x, P[0].y, P[1].x, P[1].y, R); g.restore(); return; }
      const k = P[1].x !== P[0].x ? (P[1].y - P[0].y) / (P[1].x - P[0].x) : 0, off = P[2].y - (P[0].y + k * (P[2].x - P[0].x));
      FIB.forEach(([lv, col], i) => {
        const y0 = P[0].y + off * lv, y1 = P[1].y + off * lv;
        if (i && FIB[i - 1][0] < lv && lv <= 1) { const a = FIB[i - 1][0]; g.save(); g.strokeStyle = 'transparent'; poly(g, [{ x: P[0].x, y: P[0].y + off * a }, { x: P[1].x, y: P[1].y + off * a }, { x: P[1].x, y: y1 }, { x: P[0].x, y: y0 }], true, env.alpha(col, 0.08)); g.restore(); }
        g.save(); g.strokeStyle = col; line(g, P[0].x, y0, P[1].x, y1, R, 'ray'); g.restore();
        txt(g, String(lv), P[0].x - 4, y0 - 2, col, 11, 'right');
      });
    },
    fibtt: (g, d, P, R) => {
      g.save(); g.strokeStyle = env.alpha('#787B86', 0.8); g.setLineDash([4, 4]); poly(g, P); g.restore();
      if (P.length < 3) return;
      const u = env.idxOf(d.pts[1].d) - env.idxOf(d.pts[0].d), b = env.idxOf(d.pts[2].d);
      [[0, '#787B86'], [0.382, '#F23645'], [0.5, '#FF9800'], [0.618, '#4CAF50'], [1, '#089981'], [1.382, '#00BCD4'], [1.618, '#2962FF'], [2, '#9C27B0'], [2.618, '#E91E63'], [3.618, '#F23645'], [4.236, '#FF9800']].forEach(([lv, col]) => {
        const x = env.xi(Math.round(b + lv * u)); if (x == null || x < -2 || x > R.w + 2) return;
        g.save(); g.strokeStyle = col; line(g, x, 0, x, R.h, R); g.restore(); txt(g, String(lv), x + 3, R.h - 4, col, 11);
      });
    },
    fibcirc: (g, d, P, R) => {
      const r0 = Math.hypot(P[1].x - P[0].x, P[1].y - P[0].y);
      [[0.236, '#F23645'], [0.382, '#FF9800'], [0.5, '#4CAF50'], [0.618, '#089981'], [0.786, '#00BCD4'], [1, '#787B86'], [1.618, '#2962FF'], [2.618, '#9C27B0'], [3.618, '#E91E63'], [4.236, '#F23645']].forEach(([lv, col]) => {
        g.save(); g.strokeStyle = col; circ(g, P[0].x, P[0].y, r0 * lv, 0, Math.PI * 2); g.restore();
        txt(g, String(lv), P[0].x + r0 * lv + 3, P[0].y - 2, col, 11);
      });
      g.save(); g.strokeStyle = env.alpha('#787B86', 0.8); dash(g, P[0].x, P[0].y, P[1].x, P[1].y, R); g.restore();
    },
    fibspiral: (g, d, P, R, c) => {
      const a = Math.hypot(P[1].x - P[0].x, P[1].y - P[0].y), t0 = Math.atan2(P[1].y - P[0].y, P[1].x - P[0].x), b = Math.log(1.6180339887) / (Math.PI / 2), Q = [], lim = (R.w + R.h) * 2;
      for (let t = -8 * Math.PI; t <= 4 * Math.PI; t += 0.08) { const r = a * Math.exp(b * t); if (r > lim) break; Q.push({ x: P[0].x + r * Math.cos(t0 - t), y: P[0].y + r * Math.sin(t0 - t) }); }
      poly(g, Q); dash(g, P[0].x, P[0].y, P[1].x, P[1].y, R, 'ray');
    },
    fibarcs: (g, d, P, R) => {
      const r0 = Math.hypot(P[1].x - P[0].x, P[1].y - P[0].y), down = P[0].y > P[1].y;
      [[0.382, '#F23645'], [0.5, '#FF9800'], [0.618, '#4CAF50'], [0.786, '#089981'], [1, '#2962FF']].forEach(([lv, col]) => {
        g.save(); g.strokeStyle = col; circ(g, P[1].x, P[1].y, r0 * lv, down ? 0 : Math.PI, down ? Math.PI : 2 * Math.PI); g.restore();
        txt(g, String(lv), P[1].x + 3, P[1].y + (down ? r0 * lv + 12 : -r0 * lv - 2), col, 11);
      });
      g.save(); g.strokeStyle = env.alpha('#787B86', 0.8); dash(g, P[0].x, P[0].y, P[1].x, P[1].y, R); g.restore();
    },
    fibwedge: (g, d, P, R) => {
      line(g, P[0].x, P[0].y, P[1].x, P[1].y, R);
      if (P.length < 3) return;
      line(g, P[0].x, P[0].y, P[2].x, P[2].y, R);
      const r0 = Math.hypot(P[1].x - P[0].x, P[1].y - P[0].y), a1 = Math.atan2(P[1].y - P[0].y, P[1].x - P[0].x);
      let a2 = Math.atan2(P[2].y - P[0].y, P[2].x - P[0].x);
      while (a2 - a1 > Math.PI) a2 -= 2 * Math.PI; while (a1 - a2 > Math.PI) a2 += 2 * Math.PI;
      [[0.236, '#F23645'], [0.382, '#FF9800'], [0.5, '#4CAF50'], [0.618, '#089981'], [0.786, '#00BCD4'], [1, '#787B86']].forEach(([lv, col]) => { g.save(); g.strokeStyle = col; circ(g, P[0].x, P[0].y, r0 * lv, a1, a2); g.restore(); });
    },
    pitchfan: (g, d, P, R) => {
      line(g, P[0].x, P[0].y, P[1].x, P[1].y, R);
      if (P.length < 3) return;
      line(g, P[1].x, P[1].y, P[2].x, P[2].y, R);
      [[0, '#787B86'], [0.25, '#F23645'], [0.382, '#FF9800'], [0.5, '#4CAF50'], [0.618, '#089981'], [0.75, '#00BCD4'], [1, '#787B86']].forEach(([lv, col]) => {
        const x = P[1].x + (P[2].x - P[1].x) * lv, y = P[1].y + (P[2].y - P[1].y) * lv;
        g.save(); g.strokeStyle = col; line(g, P[0].x, P[0].y, x, y, R, 'ray'); g.restore();
      });
    },
    gannbox: (g, d, P, R) => {
      const x0 = P[0].x, y0 = P[0].y, w = P[1].x - x0, h = P[1].y - y0, L = [0, 0.25, 0.382, 0.5, 0.618, 0.75, 1], col = ['#787B86', '#FF9800', '#00BCD4', '#4CAF50', '#089981', '#2962FF', '#787B86'];
      L.forEach((lv, i) => {
        if (i) { g.save(); g.fillStyle = env.alpha(col[i], 0.06); g.fillRect(Math.min(x0 + w * L[i - 1], x0 + w * lv), Math.min(y0, y0 + h), Math.abs(w * (lv - L[i - 1])), Math.abs(h)); g.restore(); }
        g.save(); g.strokeStyle = col[i]; line(g, x0 + w * lv, y0, x0 + w * lv, y0 + h, R); line(g, x0, y0 + h * lv, x0 + w, y0 + h * lv, R); g.restore();
        txt(g, String(lv), x0 + w * lv, Math.min(y0, y0 + h) - 3, col[i], 10, 'center');
        txt(g, String(lv), Math.min(x0, x0 + w) - 4, y0 + h * lv + 4, col[i], 10, 'right');
      });
      rec({ t: 'r', x: Math.min(x0, x0 + w), y: Math.min(y0, y0 + h), w: Math.abs(w), h: Math.abs(h) });
    },
    gannsqf: (g, d, P, R, c) => gsq(g, P, R, c, true),
    gannsq: (g, d, P, R, c) => gsq(g, P, R, c, false),
    cypher: (g, d, P, R, c) => R_.xabcd(g, d, P, R, c),
    threed: (g, d, P, R, c) => { poly(g, P); if (P.length >= 4) dash(g, P[1].x, P[1].y, P[3].x, P[3].y, R); if (P.length >= 6) dash(g, P[3].x, P[3].y, P[5].x, P[5].y, R); tags(g, P, ['', '1', 'A', '2', 'B', '3', ''], c); },
    ewdc: (g, d, P, R, c) => { poly(g, P); tags(g, P, ['', '(W)', '(X)', '(Y)'], c); },
    ewtc: (g, d, P, R, c) => { poly(g, P); tags(g, P, ['', '(W)', '(X)', '(Y)', '(X)', '(Z)'], c); },
    cyclic: (g, d, P, R) => {
      const i0 = env.idxOf(d.pts[0].d), u = Math.abs(env.idxOf(d.pts[1].d) - i0);
      if (!u) { line(g, P[0].x, 0, P[0].x, R.h, R); return; }
      for (let k = 0; k < 400; k++) { const x = env.xi(i0 + k * u); if (x == null || x > R.w + 2) break; line(g, x, 0, x, R.h, R); }
    },
    tcycles: (g, d, P, R) => {
      const i0 = env.idxOf(d.pts[0].d), u = Math.abs(env.idxOf(d.pts[1].d) - i0) || 1;
      for (let k = 0; k < 200; k++) {
        const xa = env.xi(i0 + k * u), xb = env.xi(i0 + (k + 1) * u); if (xa == null || xb == null || xa > R.w + 2) break;
        circ(g, (xa + xb) / 2, P[0].y, Math.abs(xb - xa) / 2, Math.PI, 2 * Math.PI);
      }
    },
    sine: (g, d, P, R) => {
      const dx = P[1].x - P[0].x; if (Math.abs(dx) < 2) { line(g, P[0].x, P[0].y, P[1].x, P[1].y, R); return; }
      const A = (P[1].y - P[0].y) / 2, mid = (P[0].y + P[1].y) / 2, Q = [];
      for (let x = Math.min(0, P[0].x); x <= R.w; x += 3) Q.push({ x, y: mid - A * Math.cos((Math.PI * (x - P[0].x)) / dx) });
      poly(g, Q);
    },
    posfc: (g, d, P, R, c) => {
      const [a, b] = d.pts, dp = b.p - a.p, col = dp >= 0 ? '#089981' : '#F23645', nb = env.idxOf(b.d) - env.idxOf(a.d);
      g.save(); g.strokeStyle = env.alpha(col, 0.6); g.setLineDash([4, 4]); box(g, P[0].x, P[0].y, P[1].x - P[0].x, P[1].y - P[0].y, env.alpha(col, 0.08)); g.restore();
      g.save(); g.strokeStyle = col; g.lineWidth = Math.max(1.5, d.w || 1); line(g, P[0].x, P[0].y, P[1].x, P[1].y, R); head(g, P[0].x, P[0].y, P[1].x, P[1].y, 9); g.restore();
      label(g, P[1].x + 8, P[1].y, `${env.f2(b.p)}\n${sgn(dp)}${env.f2(dp)} (${sgn(dp)}${pct(a.p, b.p).toFixed(2)}%)\n${nb} bars, ${days(a.d, b.d)}d`, col, '#FFFFFF', 0, 0.5, 11);
    },
    barspat: (g, d, P, R, c) => {
      line(g, P[0].x, P[0].y, P[1].x, P[1].y, R);
      if (P.length < 3) return;
      const B = env.bars(); let i0 = env.idxOf(d.pts[0].d), i1 = env.idxOf(d.pts[1].d); if (i0 > i1) [i0, i1] = [i1, i0];
      i0 = Math.max(0, i0); i1 = Math.min(B.length - 1, i1);
      const base = env.idxOf(d.pts[2].d), k = B[i0]?.o ? d.pts[2].p / B[i0].o : 1, bw = Math.max(1, Math.abs((env.xi(1) ?? 0) - (env.xi(0) ?? 0)) * 0.6);
      g.save(); g.globalAlpha = 0.55;
      for (let i = i0; i <= i1; i++) {
        const x = env.xi(base + (i - i0)), b = B[i]; if (x == null) continue;
        const yo = env.yp(b.o * k), yc = env.yp(b.c * k), yh = env.yp(b.h * k), yl = env.yp(b.l * k); if (yo == null || yc == null) continue;
        g.strokeStyle = c; g.beginPath(); g.moveTo(x, yh); g.lineTo(x, yl); g.stroke();
        g.fillStyle = b.c >= b.o ? env.alpha(c, 0.25) : c; g.fillRect(x - bw / 2, Math.min(yo, yc), bw, Math.max(1, Math.abs(yc - yo)));
        rec({ t: 'r', x: x - bw / 2, y: Math.min(yh, yl), w: bw, h: Math.abs(yl - yh) });
      }
      g.restore();
    },
    ghost: (g, d, P, R, c) => {
      g.save(); g.strokeStyle = env.alpha(c, 0.5); g.setLineDash([3, 3]); poly(g, P); g.restore();
      const bw = Math.max(1, Math.abs((env.xi(1) ?? 0) - (env.xi(0) ?? 0)) * 0.6);
      g.save(); g.globalAlpha = 0.6;
      for (let s = 1; s < d.pts.length; s++) {
        const a = d.pts[s - 1], b = d.pts[s], ia = env.idxOf(a.d), ib = env.idxOf(b.d), n = Math.max(1, ib - ia);
        for (let j = 1; j <= n; j++) {
          const o = a.p + ((b.p - a.p) * (j - 1)) / n, cl = a.p + ((b.p - a.p) * j) / n, w = Math.abs(cl - o) * 0.6 + Math.abs(cl) * 0.004;
          const x = env.xi(ia + j), yo = env.yp(o), yc = env.yp(cl), yh = env.yp(Math.max(o, cl) + w), yl = env.yp(Math.min(o, cl) - w); if (x == null || yo == null) continue;
          g.strokeStyle = c; g.beginPath(); g.moveTo(x, yh); g.lineTo(x, yl); g.stroke();
          g.fillStyle = cl >= o ? env.alpha(c, 0.2) : c; g.fillRect(x - bw / 2, Math.min(yo, yc), bw, Math.max(1, Math.abs(yc - yo))); g.strokeRect(x - bw / 2, Math.min(yo, yc), bw, Math.max(1, Math.abs(yc - yo)));
        }
      }
      g.restore();
    },
    sector: (g, d, P, R, c) => {
      line(g, P[0].x, P[0].y, P[1].x, P[1].y, R);
      if (P.length < 3) return;
      const r0 = Math.hypot(P[1].x - P[0].x, P[1].y - P[0].y), a1 = Math.atan2(P[1].y - P[0].y, P[1].x - P[0].x);
      let a2 = Math.atan2(P[2].y - P[0].y, P[2].x - P[0].x); while (a2 - a1 > Math.PI) a2 -= 2 * Math.PI; while (a1 - a2 > Math.PI) a2 += 2 * Math.PI;
      const Q = [P[0]]; for (let i = 0; i <= 40; i++) { const t = a1 + ((a2 - a1) * i) / 40; Q.push({ x: P[0].x + r0 * Math.cos(t), y: P[0].y + r0 * Math.sin(t) }); }
      poly(g, Q, true, al(c, 0.15));
      label(g, P[0].x, P[0].y + 6, `${Math.abs(((a2 - a1) * 180) / Math.PI).toFixed(1)}°`, al(c, 0.9), '#FFFFFF', 0.5, 0, 11);
    },
    frvp: (g, d, P, R, c) => vprof(g, d, P, R, c, env.idxOf(d.pts[0].d), env.idxOf(d.pts[1].d), Math.min(P[0].x, P[1].x), Math.max(P[0].x, P[1].x)),
    anvp: (g, d, P, R, c) => vprof(g, d, P, R, c, env.idxOf(d.pts[0].d), env.bars().length - 1, P[0].x, R.w),
    amarker: (g, d, P, R, c) => {
      const dx = P[1].x - P[0].x, dy = P[1].y - P[0].y, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux, hw = 4 + (d.w || 1), hh = Math.min(L * 0.45, 18), sw = hw * 2.4;
      const bx = P[1].x - ux * hh, by = P[1].y - uy * hh;
      poly(g, [{ x: P[0].x + nx * hw, y: P[0].y + ny * hw }, { x: bx + nx * hw, y: by + ny * hw }, { x: bx + nx * sw, y: by + ny * sw }, P[1], { x: bx - nx * sw, y: by - ny * sw }, { x: bx - nx * hw, y: by - ny * hw }, { x: P[0].x - nx * hw, y: P[0].y - ny * hw }], true, c);
    },
    rrect: (g, d, P, R, c) => {
      if (P.length < 3) { line(g, P[0].x, P[0].y, P[1].x, P[1].y, R); return; }
      const dx = P[1].x - P[0].x, dy = P[1].y - P[0].y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, h = (P[2].x - P[0].x) * nx + (P[2].y - P[0].y) * ny;
      poly(g, [P[0], P[1], { x: P[1].x + nx * h, y: P[1].y + ny * h }, { x: P[0].x + nx * h, y: P[0].y + ny * h }], true, al(c, 0.14));
    },
    polyline: (g, d, P, R, c) => { const closed = P.length > 2 && Math.hypot(P[0].x - P[P.length - 1].x, P[0].y - P[P.length - 1].y) < 8; poly(g, closed ? P.slice(0, -1) : P, closed, closed ? al(c, 0.14) : null); },
    arc: (g, d, P, R, c) => {
      if (P.length < 3) { line(g, P[0].x, P[0].y, P[1].x, P[1].y, R); return; }
      const [A, B, M] = [P[0], P[1], P[2]], D = 2 * (A.x * (B.y - M.y) + B.x * (M.y - A.y) + M.x * (A.y - B.y));
      if (Math.abs(D) < 1e-6) { poly(g, [A, M, B]); return; }
      const sq = (q) => q.x * q.x + q.y * q.y, cx = (sq(A) * (B.y - M.y) + sq(B) * (M.y - A.y) + sq(M) * (A.y - B.y)) / D, cy = (sq(A) * (M.x - B.x) + sq(B) * (A.x - M.x) + sq(M) * (B.x - A.x)) / D;
      const r = Math.hypot(A.x - cx, A.y - cy), an = (q) => Math.atan2(q.y - cy, q.x - cx), norm = (v) => ((v % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
      const a0 = an(A), sw = norm(an(B) - a0), sm = norm(an(M) - a0), end = sm <= sw ? a0 + sw : a0 - (2 * Math.PI - sw);
      const Q = []; for (let i = 0; i <= 60; i++) { const t = a0 + ((end - a0) * i) / 60; Q.push({ x: cx + r * Math.cos(t), y: cy + r * Math.sin(t) }); }
      poly(g, Q, true, al(c, 0.14));
    },
    curve: (g, d, P, R) => { const C2 = P[2] || { x: (P[0].x + P[1].x) / 2, y: (P[0].y + P[1].y) / 2 }, Q = []; for (let i = 0; i <= 48; i++) { const t = i / 48, u = 1 - t; Q.push({ x: u * u * P[0].x + 2 * u * t * C2.x + t * t * P[1].x, y: u * u * P[0].y + 2 * u * t * C2.y + t * t * P[1].y }); } poly(g, Q); },
    dcurve: (g, d, P, R) => {
      const M = { x: (P[0].x + P[1].x) / 2, y: (P[0].y + P[1].y) / 2 }, c1 = P[2] || M, c2 = { x: 2 * M.x - c1.x, y: 2 * M.y - c1.y }, Q = [];
      for (let i = 0; i <= 60; i++) { const t = i / 60, u = 1 - t; Q.push({ x: u ** 3 * P[0].x + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t ** 3 * P[1].x, y: u ** 3 * P[0].y + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t ** 3 * P[1].y }); }
      poly(g, Q);
    },
    note: (g, d, P, R, c) => {
      const { x, y } = P[0];
      g.save(); g.fillStyle = c; g.beginPath(); g.moveTo(x - 8, y - 8); g.lineTo(x + 8, y - 8); g.lineTo(x + 8, y + 3); g.lineTo(x + 3, y + 8); g.lineTo(x - 8, y + 8); g.closePath(); g.fill(); g.restore();
      rec({ t: 'r', x: x - 8, y: y - 8, w: 16, h: 16 });
      label(g, x + 12, y, d.t || 'Note', al(c, 0.92), '#FFFFFF', 0, 0.5, d.fs || 13, true);
    },
    pin: (g, d, P, R, c) => {
      const { x, y } = P[0];
      g.save(); g.fillStyle = c; g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x - 4, y - 9, x - 9, y - 13, x - 9, y - 19); g.arc(x, y - 19, 9, Math.PI, 0); g.bezierCurveTo(x + 9, y - 13, x + 4, y - 9, x, y); g.fill();
      g.fillStyle = '#FFFFFF'; g.beginPath(); g.arc(x, y - 19, 3.2, 0, Math.PI * 2); g.fill(); g.restore();
      rec({ t: 'r', x: x - 9, y: y - 28, w: 18, h: 28 });
      label(g, x, y - 32, d.t || 'Pin', al(c, 0.92), '#FFFFFF', 0.5, 1, d.fs || 13, true);
    },
    table: (g, d, P, R, c) => {
      const fs = d.fs || 13, rows = String(d.t || '').split('\n').map((r2) => r2.split('|').map((x) => x.trim())), nc = Math.max(...rows.map((r2) => r2.length));
      g.save(); g.font = `${fs}px ${FONT}`;
      const cw = Array.from({ length: nc }, (_, j) => Math.max(40, ...rows.map((r2) => g.measureText(r2[j] || '').width + 14))), rh = fs + 10, T = env.theme();
      let x = P[0].x; const y = P[0].y, W = cw.reduce((a, b) => a + b, 0), H = rows.length * rh;
      g.fillStyle = T.bg; g.fillRect(x, y, W, H); g.fillStyle = al(c, 0.18); g.fillRect(x, y, W, rh);
      g.strokeStyle = c; g.lineWidth = 1; g.strokeRect(x, y, W, H);
      rows.forEach((r2, i) => { if (i) { g.beginPath(); g.moveTo(x, y + i * rh); g.lineTo(x + W, y + i * rh); g.stroke(); } });
      let cx2 = x; cw.forEach((w, j) => { if (j) { g.beginPath(); g.moveTo(cx2, y); g.lineTo(cx2, y + H); g.stroke(); } cx2 += w; });
      g.fillStyle = T.text || '#131722'; g.textBaseline = 'middle';
      rows.forEach((r2, i) => { let xx = x; r2.forEach((s2, j) => { g.font = `${i ? '' : 'bold '}${fs}px ${FONT}`; g.fillText(s2, xx + 7, y + i * rh + rh / 2); xx += cw[j]; }); });
      g.restore();
      rec({ t: 'r', x, y, w: W, h: H });
    },
    comment: (g, d, P, R, c) => {
      const b = label(g, P[0].x - 10, P[0].y - 12, d.t || 'Comment', c, '#FFFFFF', 0, 1, d.fs || 13, true);
      g.save(); g.fillStyle = c; g.beginPath(); g.moveTo(P[0].x, P[0].y); g.lineTo(b.x + 6, b.y + b.h - 1); g.lineTo(b.x + 18, b.y + b.h - 1); g.closePath(); g.fill(); g.restore();
    },
    signpost: (g, d, P, R, c) => {
      const { x, y } = P[0];
      g.save(); g.lineWidth = 1.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - 34); g.stroke(); g.fillStyle = c; g.beginPath(); g.arc(x, y, 3, 0, Math.PI * 2); g.fill(); g.restore();
      rec({ t: 's', x1: x, y1: y, x2: x, y2: y - 34 });
      label(g, x, y - 34, d.t || 'Signpost', c, '#FFFFFF', 0.5, 1, d.fs || 13, true);
    },
    image: (g, d, P, R, c) => {
      const x = Math.min(P[0].x, P[1].x), y = Math.min(P[0].y, P[1].y), w = Math.abs(P[1].x - P[0].x), h = Math.abs(P[1].y - P[0].y);
      const im = d.img ? imgOf(d.img) : null;
      if (im && im.complete && im.naturalWidth) g.drawImage(im, x, y, w, h);
      else { g.save(); g.setLineDash([4, 4]); g.strokeRect(x, y, w, h); g.restore(); txt(g, d.img ? 'Loading image' : 'Double-click to choose a picture', x + w / 2, y + h / 2 + 6, c, 12, 'center'); }
      rec({ t: 'r', x, y, w, h });
    },
  };
  // pitchforks: standard (handle from point 1), Schiff (handle start halfway up), modified Schiff (halfway in time
  // and price), inside (tines halfway between the median and the outer points)
  function fork(g, P, R, c, kind) {
    line(g, P[0].x, P[0].y, P[1].x, P[1].y, R);
    if (P.length < 3) return;
    const M = { x: (P[1].x + P[2].x) / 2, y: (P[1].y + P[2].y) / 2 };
    const O = kind === 'schiff' ? { x: P[0].x, y: (P[0].y + P[1].y) / 2 } : kind === 'mschiff' ? { x: (P[0].x + P[1].x) / 2, y: (P[0].y + P[1].y) / 2 } : P[0];
    const dx = M.x - O.x, dy = M.y - O.y;
    if (O !== P[0]) dash(g, P[0].x, P[0].y, O.x, O.y, R);
    line(g, P[1].x, P[1].y, P[2].x, P[2].y, R);
    line(g, O.x, O.y, M.x, M.y, R, 'ray');
    const A = kind === 'inside' ? { x: (P[1].x + M.x) / 2, y: (P[1].y + M.y) / 2 } : P[1], B = kind === 'inside' ? { x: (P[2].x + M.x) / 2, y: (P[2].y + M.y) / 2 } : P[2];
    g.save(); g.strokeStyle = 'transparent'; poly(g, [A, { x: A.x + dx * 3, y: A.y + dy * 3 }, { x: B.x + dx * 3, y: B.y + dy * 3 }, B], true, al(c, 0.08)); g.restore();
    line(g, A.x, A.y, A.x + dx, A.y + dy, R, 'ray');
    line(g, B.x, B.y, B.x + dx, B.y + dy, R, 'ray');
  }
  // a circle or an arc as short segments (so a press on its line picks it)
  function circ(g, cx, cy, r, a0, a1) { if (!(r > 0.5)) return; const n = Math.max(24, Math.min(160, Math.round(Math.abs(a1 - a0) * r / 6))), Q = []; for (let i = 0; i <= n; i++) { const t = a0 + ((a1 - a0) * i) / n; Q.push({ x: cx + r * Math.cos(t), y: cy + r * Math.sin(t) }); } poly(g, Q); }
  // Gann square: grid of quarters, both diagonals and the Gann angles from the first corner (fixed = kept square)
  function gsq(g, P, R, c, fixed) {
    let w = P[1].x - P[0].x, h = P[1].y - P[0].y;
    if (fixed) { const s2 = Math.max(Math.abs(w), Math.abs(h)); w = Math.sign(w || 1) * s2; h = Math.sign(h || 1) * s2; }
    const x0 = P[0].x, y0 = P[0].y;
    g.save(); g.fillStyle = al(c, 0.06); g.fillRect(Math.min(x0, x0 + w), Math.min(y0, y0 + h), Math.abs(w), Math.abs(h)); g.restore();
    box(g, x0, y0, w, h, null);
    g.save(); g.strokeStyle = al(c, 0.45); [0.25, 0.5, 0.75].forEach((f) => { line(g, x0 + w * f, y0, x0 + w * f, y0 + h, R); line(g, x0, y0 + h * f, x0 + w, y0 + h * f, R); }); g.restore();
    line(g, x0, y0, x0 + w, y0 + h, R); line(g, x0, y0 + h, x0 + w, y0, R);
    g.save(); g.strokeStyle = al(c, 0.7); [0.25, 0.5, 0.75].forEach((f) => { line(g, x0, y0, x0 + w, y0 + h * f, R); line(g, x0, y0, x0 + w * f, y0 + h, R); }); g.restore();
  }
  // volume profile of bars i0..i1: 24 price rows, up / down volume, the row with the most volume (POC) in red
  function vprof(g, d, P, R, c, i0, i1, xa, xb) {
    const B = env.bars(); if (i0 > i1) [i0, i1] = [i1, i0]; i0 = Math.max(0, i0); i1 = Math.min(B.length - 1, i1);
    let lo = Infinity, hi = -Infinity; for (let i = i0; i <= i1; i++) { lo = Math.min(lo, B[i].l); hi = Math.max(hi, B[i].h); }
    if (!(hi > lo)) return;
    const N = 24, st = (hi - lo) / N, up = new Array(N).fill(0), dn = new Array(N).fill(0);
    for (let i = i0; i <= i1; i++) {
      const b = B[i], a = Math.max(0, Math.floor((b.l - lo) / st)), z = Math.min(N - 1, Math.floor((b.h - lo) / st)), part = (b.v || 0) / (z - a + 1);
      for (let r2 = a; r2 <= z; r2++) (b.c >= b.o ? up : dn)[r2] += part;
    }
    const tot = up.map((u, k) => u + dn[k]), mx = Math.max(...tot) || 1, poc = tot.indexOf(mx), W = Math.max(30, (xb - xa) * 0.35);
    for (let k = 0; k < N; k++) {
      const ya = env.yp(lo + st * (k + 1)), yb = env.yp(lo + st * k); if (ya == null || yb == null) continue;
      const hgt = Math.max(1, Math.abs(yb - ya) - 1), wu = (up[k] / mx) * W, wd = (dn[k] / mx) * W;
      g.save(); g.fillStyle = env.alpha('#2962FF', 0.35); g.fillRect(xa, Math.min(ya, yb), wu, hgt); g.fillStyle = env.alpha('#FF9800', 0.35); g.fillRect(xa + wu, Math.min(ya, yb), wd, hgt); g.restore();
    }
    const yp = env.yp(lo + st * (poc + 0.5)); if (yp != null) { g.save(); g.strokeStyle = '#F23645'; line(g, xa, yp, xb, yp, R); g.restore(); }
    const yh = env.yp(hi), yl = env.yp(lo);
    if (yh != null && yl != null) { g.save(); g.strokeStyle = env.alpha(c, 0.5); g.setLineDash([4, 4]); box(g, xa, yh, xb - xa, yl - yh, al(c, 0.04)); g.restore(); }
  }
  // long / short position: points = [entry, {end date, target}, {end date, stop}]
  function pos(g, d, P, R, dir) {
    const [e, t, s] = d.pts, xe = P[0].x, xr = Math.max(P[1].x, xe + 10), ye = P[0].y, yt = P[1].y, ys = P[2].y;
    const T = env.theme(), up = '#089981', dn = '#F23645';
    g.save(); g.lineWidth = 1;
    g.strokeStyle = env.alpha(up, 0.5); box(g, xe, ye, xr - xe, yt - ye, env.alpha(up, 0.22));
    g.strokeStyle = env.alpha(dn, 0.5); box(g, xe, ye, xr - xe, ys - ye, env.alpha(dn, 0.22));
    g.strokeStyle = T.muted; line(g, xe, ye, xr, ye, R);
    g.restore();
    const tp = dir * (t.p - e.p), sl = dir * (e.p - s.p), rrr = sl > 0 ? tp / sl : 0;
    const mx = (xe + xr) / 2;
    label(g, mx, dir > 0 ? Math.min(yt, ye) - 4 : Math.max(yt, ye) + 4, `Target: ${env.f2(t.p)} (${sgn(t.p - e.p)}${pct(e.p, t.p).toFixed(2)}%)`, up, '#FFFFFF', 0.5, dir > 0 ? 1 : 0, 11);
    label(g, mx, dir > 0 ? Math.max(ys, ye) + 4 : Math.min(ys, ye) - 4, `Stop: ${env.f2(s.p)} (${sgn(s.p - e.p)}${pct(e.p, s.p).toFixed(2)}%)`, dn, '#FFFFFF', 0.5, dir > 0 ? 0 : 1, 11);
    // what happened after the entry bar, on real NSE closes (high / low of each bar)
    const B = env.bars(), i0 = env.idxOf(e.d), i1 = Math.min(B.length - 1, env.idxOf(t.d));
    let out = '';
    for (let i = i0 + 1; i <= i1; i++) {
      const hitT = dir > 0 ? B[i].h >= t.p : B[i].l <= t.p, hitS = dir > 0 ? B[i].l <= s.p : B[i].h >= s.p;
      if (hitS) { out = `Stop hit ${B[i].t}`; break; }
      if (hitT) { out = `Target hit ${B[i].t}`; break; }
    }
    label(g, mx, ye, `${dir > 0 ? 'Long' : 'Short'} · Risk/reward ratio: ${rrr.toFixed(2)}${out ? `\n${out}` : ''}`, T.crossLab, '#FFFFFF', 0.5, 0.5, 11);
    HP.set(d, [{ x: xe, y: ye }, { x: xe, y: yt }, { x: xe, y: ys }, { x: xr, y: ye }]);
  }

  function px(d) { return d.pts.map((p) => ({ x: env.X(p), y: env.Y(p) })); }
  function render(g, d, R, on) {
    G = []; geo.set(d, G); HP.delete(d);
    const P = px(d);
    if (!P.length || P.some((q) => q.x == null || q.y == null)) return;
    const c = d.c || defColor(d.k), fn = R_[d.k];
    if (!fn) return;
    g.save(); g.strokeStyle = c; g.fillStyle = c; g.lineWidth = d.w || 1; g.lineJoin = 'round'; g.lineCap = 'round';
    try { fn(g, d, P, R, c); } catch (e) { env.err?.(d.k, e); /* half-placed drawing */ }
    g.restore();
    if (on) handles(d, P).forEach((h) => dot(g, h.x, h.y));
  }
  function dot(g, x, y) { g.save(); g.fillStyle = env.theme().bg; g.strokeStyle = '#2962FF'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, 4.5, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore(); }
  // drag handles: where they sit and how a drag changes the drawing
  function handles(d, P = px(d)) {
    if ((d.k === 'long' || d.k === 'short') && HP.get(d)) {
      const H = HP.get(d);
      return [
        { ...H[0], set: (now) => { const dp = now.p - d.pts[0].p; d.pts[0] = now; d.pts[1].p += dp; d.pts[2].p += dp; } },
        { ...H[1], set: (now) => { d.pts[1].p = now.p; } },
        { ...H[2], set: (now) => { d.pts[2].p = now.p; } },
        { ...H[3], set: (now) => { d.pts[1].d = now.d; d.pts[2].d = now.d; } },
      ];
    }
    if (d.k === 'brush' || d.k === 'hl') return P.length ? [P[0], P[P.length - 1]].map((q) => ({ ...q, set: null })) : [];
    return P.map((q, i) => ({ ...q, set: (now) => { d.pts[i] = now; } }));
  }
  const dseg = (x, y, s) => { const dx = s.x2 - s.x1, dy = s.y2 - s.y1, L = dx * dx + dy * dy; const t = L ? Math.max(0, Math.min(1, ((x - s.x1) * dx + (y - s.y1) * dy) / L)) : 0; return Math.hypot(s.x1 + t * dx - x, s.y1 + t * dy - y); };
  const inPoly = (x, y, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i].y > y) !== (P[j].y > y) && x < ((P[j].x - P[i].x) * (y - P[i].y)) / (P[j].y - P[i].y) + P[i].x) c = !c; return c; };
  // x, y on the drawing canvas -> { handle index } | { body } | null
  function hit(d, x, y) {
    const H = handles(d);
    for (let i = 0; i < H.length; i++) if (H[i].set && Math.hypot(H[i].x - x, H[i].y - y) < 7) return { i, set: H[i].set };
    const g = geo.get(d) || [], tol = Math.max(6, (d.k === 'hl' ? d.w || 14 : 0) / 2 + 2);
    for (const o of g) {
      if (o.t === 's' && dseg(x, y, o) < tol) return { body: true };
      if (o.t === 'r' && x >= o.x - 3 && x <= o.x + o.w + 3 && y >= o.y - 3 && y <= o.y + o.h + 3) return { body: true };
      if (o.t === 'e' && ((x - o.x) / (o.rx + 4)) ** 2 + ((y - o.y) / (o.ry + 4)) ** 2 <= 1) return { body: true };
      if (o.t === 'poly' && inPoly(x, y, o.P)) return { body: true };
    }
    return null;
  }
  return { render, hit, handles };
}

// drawings saved before 18-Dec-2026 had p1 / p2: move them to the points list
export function migrate(list) {
  return (list || []).map((d) => {
    if (d.pts) return d;
    const k = d.k === 'measure' ? 'measure' : d.k;
    return { id: d.id, k, pts: [d.p1, d.p2].filter(Boolean), c: d.c, w: d.w, t: d.t, fs: d.fs };
  }).filter((d) => d.pts?.length && TOOLS[d.k]);
}
