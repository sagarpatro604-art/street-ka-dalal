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
};
export const GROUPS = [
  { id: 'cur', n: 'Cursors', s: [['', ['cross', 'dot', 'arrow', 'eraser']]] },
  { id: 'lines', n: 'Trend tools', s: [['Lines', ['trend', 'ray', 'info', 'ext', 'angle', 'hline', 'hray', 'vline', 'crossl']], ['Channels', ['chan', 'regr', 'flat']], ['Pitchforks', ['pitch']]] },
  { id: 'fibs', n: 'Gann and Fibonacci tools', s: [['Fibonacci', ['fib', 'fibext', 'fibtime', 'fibfan']], ['Gann', ['gannfan']]] },
  { id: 'pats', n: 'Patterns', s: [['Chart patterns', ['xabcd', 'hs', 'abcd', 'tri4']], ['Elliott waves', ['ew5', 'ewabc', 'ewtri']]] },
  { id: 'fc', n: 'Forecasting and measurement tools', s: [['Forecasting', ['long', 'short']], ['Volume-based', ['avwap']], ['Measurers', ['prange', 'drange', 'measure']]] },
  { id: 'shapes', n: 'Geometric shapes', s: [['Brushes', ['brush', 'hl']], ['Arrows', ['arrowl', 'aup', 'adn']], ['Shapes', ['rect', 'circle', 'ellipse', 'path', 'triangle']]] },
  { id: 'notes', n: 'Annotation tools', s: [['Text and notes', ['text', 'callout', 'plabel', 'pnote', 'flag']]] },
];
export const GROUP_OF = Object.fromEntries(GROUPS.flatMap((g) => g.s.flatMap(([, ks]) => ks.map((k) => [k, g.id]))));
export const defColor = (k) => ({ fib: '#787B86', fibext: '#787B86', fibtime: '#787B86', hl: '#FFEB3B', aup: '#089981', adn: '#F23645', flag: '#F23645', avwap: '#FF9800' }[k] || '#2962FF');
export const defWidth = (k) => ({ hl: 14, brush: 2 }[k] || 1);

const FIB = [[0, '#787B86'], [0.236, '#F23645'], [0.382, '#FF9800'], [0.5, '#4CAF50'], [0.618, '#089981'], [0.786, '#2962FF'], [1, '#787B86'], [1.618, '#2962FF']];
const FIBX = [[0, '#787B86'], [0.382, '#F23645'], [0.618, '#FF9800'], [1, '#4CAF50'], [1.618, '#089981'], [2.618, '#2962FF']];
const FIBN = [0, 1, 2, 3, 5, 8, 13, 21, 34, 55, 89, 144];
const GANN = [[1, 8], [1, 4], [1, 3], [1, 2], [1, 1], [2, 1], [3, 1], [4, 1], [8, 1]];
const GCOL = ['#FF9800', '#4CAF50', '#089981', '#00BCD4', '#787B86', '#2962FF', '#9C27B0', '#E91E63', '#F23645'];

/* ---------------- drawing kit: render + hit test on our canvas over the price pane ---------------- */
// env: X(pt) Y(pt) -> px; xi(i) bar index -> px; yp(price) -> px; idxOf(date); bars(); f2(n); fv(volume); alpha(hex, a); theme()
export function drawKit(env) {
  const geo = new WeakMap(), HP = new WeakMap();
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
    pitch: (g, d, P, R, c) => {
      line(g, P[0].x, P[0].y, P[1].x, P[1].y, R);
      if (P.length < 3) return;
      const M = { x: (P[1].x + P[2].x) / 2, y: (P[1].y + P[2].y) / 2 }, dx = M.x - P[0].x, dy = M.y - P[0].y;
      line(g, P[1].x, P[1].y, P[2].x, P[2].y, R);
      line(g, P[0].x, P[0].y, M.x, M.y, R, 'ray');
      g.save(); g.strokeStyle = 'transparent'; poly(g, [P[1], { x: P[1].x + dx * 3, y: P[1].y + dy * 3 }, { x: P[2].x + dx * 3, y: P[2].y + dy * 3 }, P[2]], true, al(c, 0.08)); g.restore();
      line(g, P[1].x, P[1].y, P[1].x + dx, P[1].y + dy, R, 'ray');
      line(g, P[2].x, P[2].y, P[2].x + dx, P[2].y + dy, R, 'ray');
    },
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
  };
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
    try { fn(g, d, P, R, c); } catch { /* half-placed drawing */ }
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
