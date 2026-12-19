// Aastra chart (Sagar 18-Dec-2026: "same chart, same feature, same indicators, same UI, same candle UI as TradingView ...
// TradingView chart should be an option"). A TradingView-style charting screen built on TradingView's own open-source
// engine, Lightweight Charts 5.4 (Apache-2.0, lib/lwc-5.4.0.mjs, its licence beside it; the TradingView mark on the
// chart is that licence's attribution and stays). Nothing is copied from TradingView's private site code: the toolbars,
// indicators (prochart_ind.js), drawing tools, legend and dialogs are our own, laid out the way TradingView's are.
//   top bar: timeframe, chart type, Indicators, undo / redo, snapshot, settings, full screen, Aastra / TradingView switch
//   left bar: TradingView's drawing bar, same groups and order (prochart_draw.js): cursors, trend tools, Gann and Fib,
//             patterns, forecasting and measurement, shapes, annotation; measure, zoom in, magnet, keep drawing, lock,
//             hide, remove (drawings kept per stock in this browser)
//   legend: OHLC + change on hover, one row per indicator with hide / settings / remove; indicator panes under the price
//   bottom: 1M 3M 6M YTD 1Y 3Y 5Y All, Go to date (Alt+G), time zone, auto / log / % scale
// Round 2 (19-Dec-2026, from REA captures of TradingView's own chart, docs/TV_GAP_2026-12-19.md): Settings window with
//   TradingView's tabs (Symbol, Status line, Scales and lines, Canvas, Events), right-click menus on the chart, the price
//   scale and the time scale, invert / indexed-to-100 scale, more chart types and intervals, zoom / scroll buttons,
//   Compare, Bar replay on daily bars, Object tree and data window, and from the paid plans: visible-range volume
//   profile, CSV export, indicator templates. Keyboard: Alt+R reset view, Alt+I invert, Alt+L log, Alt+P percent,
//   Alt+G go to, left / right arrows scroll, Ctrl + up / down zoom (plain up / down stay with the page's stock list).
// Prices: NSE daily closes (open, high, low, close, volume) from the `charts` branch; weekly / monthly made from them.
// Live prices on our own chart: not shown (site rule of 23-Nov-2026); the TradingView option is TradingView's live BSE chart.
// push(bar) is ready for a live feed once one is decided. Facts only, no buy / sell words.

import * as LW from '../lib/lwc-5.4.0.mjs';
import { IND, CATS, heikin, resample, sma, ema, wma } from './prochart_ind.js?v=20261219d';
import { ICONS, TOOLS as DT, GROUPS, GROUP_OF, defColor, defWidth, drawKit, migrate } from './prochart_draw.js?v=20261219d';

const CHART_URL = 'https://raw.githubusercontent.com/sagarpatro604-art/street-ka-dalal/charts/c/';
const KEY = 'aastra_pro_v1', DKEY = 'aastra_draw_v1';
const TFD = { D: 1, W: 5, M: 21, '3M': 63, '6M': 126, '12M': 252 };   // trading days per bar (52-week line, future drawing points)
const CAL = { D: 1.45, W: 7, M: 30.44, '3M': 91.3, '6M': 182.6, '12M': 365.2 };   // calendar days per bar
const TFN = { D: ['1D', '1 day'], W: ['1W', '1 week'], M: ['1M', '1 month'], '3M': ['3M', '3 months'], '6M': ['6M', '6 months'], '12M': ['12M', '12 months'] };
// TradingView's list order; the ones that need intraday, tick or brick data are not offered (NSE daily closes only)
const TYPES = [['bars', 'Bars'], ['candles', 'Candles'], ['hollow', 'Hollow candles'], ['volc', 'Volume candles'], ['line', 'Line'], ['markers', 'Line with markers'], ['step', 'Step line'], ['area', 'Area'], ['hlc', 'HLC area'], ['baseline', 'Baseline'], ['cols', 'Columns'], ['hilo', 'High-low'], ['ha', 'Heikin Ashi'], ['renko', 'Renko'], ['lbreak', 'Line break'], ['kagi', 'Kagi'], ['pnf', 'Point & figure']];
const LINEY = ['line', 'markers', 'step', 'area', 'baseline', 'cols', 'kagi'];
const PAL = ['#00BCD4', '#E91E63', '#8BC34A', '#FFEB3B', '#9575CD', '#FF7043'];
// Settings window defaults = TradingView's own (read from its Settings window with REA on 19-Dec-2026)
const CFG = () => ({ prev: false, body: true, bUp: '', bDn: '', border: false, oUp: '', oDn: '', wick: true, wUp: '', wDn: '', prec: 'def', tz: 'IST',
  title: true, titleMode: 'sym', vals: true, chgVals: true, volSL: false, dayChg: false, iTitles: true, iInputs: true, iValues: true, iBg: false,
  lastLbl: true, lastLine: true, hiLo: false, indLbl: true, dow: true, dfmt: 'dmy', left: false,
  bgType: 'solid', bg: '', bg2: '', vGrid: true, hGrid: true, gridC: '', crossC: '', wm: false, sTxt: '', sFs: 12, nav: 'hover', mTop: 10, mBot: 8, mRight: 10, box: 0, rev: 3, lbn: 3,
  evRes: true });
const CHEV = '<svg viewBox="0 0 6 10" width="6" height="10" fill="none" stroke="currentColor" stroke-width="1.2"><path d="M1 1l4 4-4 4"/></svg>';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const svg = (d, s = 18) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
const isLight = () => document.documentElement.dataset.theme === 'light';
const f2 = (v, d = 2) => (v == null || !isFinite(v) ? '' : Number(v).toLocaleString('en-IN', { minimumFractionDigits: d, maximumFractionDigits: d }));
const fv = (v) => (v == null ? '' : v >= 1e7 ? `${(v / 1e7).toFixed(2)} Cr` : v >= 1e5 ? `${(v / 1e5).toFixed(2)} L` : v >= 1e3 ? `${(v / 1e3).toFixed(2)} K` : String(Math.round(v)));
const fnum = (v) => (v == null || !isFinite(v) ? '' : Math.abs(v) >= 1e5 ? fv(Math.abs(v)).replace(/^/, v < 0 ? '-' : '') : f2(v));
const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* full or private mode */ } };
let UID = 0;
const uid = () => `i${Date.now().toString(36)}${(UID++).toString(36)}`;
const defInputs = (id) => Object.fromEntries((IND[id]?.inputs || []).map(([k, , v]) => [k, v]));
const DEFAULT = () => ({ tf: 'D', type: 'candles', mode: 0, invert: false, grid: true, cfg: CFG(), cmp: [], legOff: false, up: '#089981', dn: '#F23645', magnet: 0, magMode: 1, keep: false, lock: false, hide: false, cur: 'cross', gsel: {},
  inds: [{ u: uid(), id: 'vol', inp: defInputs('vol') }, { u: uid(), id: 'ema', inp: { n: 50, src: 'close' } }, { u: uid(), id: 'ema', inp: { n: 200, src: 'close' }, sty: { a: { c: '#9C27B0', w: 2 } } }, { u: uid(), id: 'res', inp: {} }] });

// colours: TradingView's own, measured from its chart on 18-Dec-2026 (rising #089981, falling #F23645, volume the same at half strength)
const theme = () => (isLight()
  ? { bg: '#FFFFFF', text: '#131722', muted: '#787B86', grid: 'rgba(42,46,57,0.06)', line: '#E0E3EB', cross: '#9598A1', crossLab: '#131722', panel: '#FFFFFF' }
  : { bg: '#0F0F0F', text: '#D1D4DC', muted: '#787B86', grid: 'rgba(242,242,242,0.06)', line: '#2A2E39', cross: '#9598A1', crossLab: '#363A45', panel: '#131313' });
const alpha = (hex, a) => { const h = hex.replace('#', ''); const n = parseInt(h.length === 3 ? h.split('').map((x) => x + x).join('') : h.slice(0, 6), 16); return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`; };

const fileCache = new Map();
// c/<SYM>.json = the recent 2 to 3 years, h/<SYM>.json = the older candles back to 2014 (19-Dec-2026: a weekly or
// monthly EMA 200 needs the whole history, as on TradingView). A stock with no h file simply starts later.
async function chartFile(sym) {
  if (fileCache.has(sym)) return fileCache.get(sym);
  const q = `${encodeURIComponent(sym)}.json?d=${new Date().toISOString().slice(0, 13)}`;
  const hist = fetch(CHART_URL.replace(/c\/$/, 'h/') + q).then((r) => (r.ok ? r.json() : null)).catch(() => null);
  const r = await fetch(`${CHART_URL}${q}`);
  if (!r.ok) throw new Error('no chart');
  const d = await r.json(), h = await hist;
  if (h?.d?.length && d.d?.length && h.d[h.d.length - 1] < d.d[0]) {
    ['d', 'o', 'h', 'l', 'c', 'v'].forEach((k) => { d[k] = [...(h[k] || []), ...(d[k] || [])]; });
    d.res = [...(h.res || []), ...(d.res || [])]; d.d0 = h.d0;
  }
  fileCache.set(sym, d);
  return d;
}
const toDaily = (f) => f.d.map((t, i) => ({ t, o: f.o[i], h: f.h[i], l: f.l[i], c: f.c[i], v: f.v[i] || 0 })).filter((x) => x.c != null && x.h != null);

// Intervals: D / W / M from prochart_ind.resample; N days / N weeks = N bars joined from the first bar on;
// N months = calendar blocks (3M quarters, 6M halves, 12M years, as on TradingView). TradingView's 'Add custom
// interval' (19-Dec-2026) keeps N days / weeks / months here; seconds, minutes, hours and ranges need intraday prices.
const tfParse = (tf) => { const m = /^(\d*)([DWM])$/.exec(tf || ''); return m ? { n: +(m[1] || 1), u: m[2] } : null; };
const UNIT = { D: ['day', 'days'], W: ['week', 'weeks'], M: ['month', 'months'] };
const TFC = 'aastra_tf_v1';
function tfReg(k) {
  const p = tfParse(k); if (!p || TFN[k]) return !!p;
  TFN[k] = [k, `${p.n} ${UNIT[p.u][p.n === 1 ? 0 : 1]}`]; TFN[k].custom = true;
  TFD[k] = p.n * { D: 1, W: 5, M: 21 }[p.u]; CAL[k] = p.n * { D: 1.45, W: 7, M: 30.44 }[p.u];
  return true;
}
const tfList = () => Object.keys(TFN).sort((a, b) => { const x = tfParse(a), y = tfParse(b); return 'DWM'.indexOf(x.u) - 'DWM'.indexOf(y.u) || x.n - y.n; });
function resampleX(d, tf) {
  const p = tfParse(tf) || { n: 1, u: 'D' };
  if (p.n === 1) return resample(d, p.u);
  const out = [];
  let cur = null, ck = null;
  const base = p.u === 'D' ? d : resample(d, p.u);
  base.forEach((x, i) => {
    const key = p.u === 'M' ? Math.floor((+x.t.slice(0, 4) * 12 + (+x.t.slice(5, 7) - 1)) / p.n) : Math.floor(i / p.n);
    if (key !== ck) { cur = { ...x, last: x.last || x.t }; out.push(cur); ck = key; return; }
    cur.h = Math.max(cur.h, x.h); cur.l = Math.min(cur.l, x.l); cur.c = x.c; cur.v += x.v; cur.last = x.last || x.t;
  });
  return out;
}
// Renko, Line break, Kagi, Point & figure (TradingView's defaults: box = ATR(14), reversal 3 boxes, 3 lines).
// They are built from the closes of the chosen interval and keep only the days that made a new brick / line / column,
// so each item carries the date it was completed; its volume is the volume of the days it covers.
function atr14(b) { let a = null; for (let i = 1; i < b.length; i++) { const tr = Math.max(b[i].h - b[i].l, Math.abs(b[i].h - b[i - 1].c), Math.abs(b[i].l - b[i - 1].c)); a = a == null ? tr : (a * 13 + tr) / 14; } return a || (b[b.length - 1]?.c || 1) * 0.02; }
const boxOf = (b, C) => (+C.box > 0 ? +C.box : Math.max(0.05, +atr14(b).toPrecision(2)));
const rnd = (v) => Math.round(v * 1e6) / 1e6;
export function derive(b, type, C) {
  if (b.length < 2) return b;
  const bx = boxOf(b, C), out = [];
  if (type === 'renko') {
    let hi = rnd(Math.round(b[0].c / bx) * bx), lo = hi;
    b.forEach((x) => {
      let o = null, c = null, n = 0;
      while (x.c >= hi + bx) { if (o == null) o = hi; hi = rnd(hi + bx); lo = rnd(hi - bx); c = hi; n++; }
      while (x.c <= lo - bx) { if (o == null) o = lo; lo = rnd(lo - bx); hi = rnd(lo + bx); c = lo; n++; }
      if (n) out.push({ t: x.t, o, c, h: Math.max(o, c), l: Math.min(o, c), n, bx });
    });
  } else if (type === 'lbreak') {
    const N = Math.max(1, Math.min(10, +C.lbn || 3));
    let i0 = b.findIndex((x) => x.c !== x.o); if (i0 < 0) i0 = 0;
    out.push({ t: b[i0].t, o: b[i0].o, c: b[i0].c });
    for (let i = i0 + 1; i < b.length; i++) {
      const x = b[i], L = out[out.length - 1], up = L.c >= L.o, rec = out.slice(-N), hiN = Math.max(...rec.map((q) => Math.max(q.o, q.c))), loN = Math.min(...rec.map((q) => Math.min(q.o, q.c)));
      if (up ? x.c > L.c : x.c < L.c) out.push({ t: x.t, o: L.c, c: x.c });
      else if (up ? x.c < loN : x.c > hiN) out.push({ t: x.t, o: L.o, c: x.c });
    }
    out.forEach((q) => { q.h = Math.max(q.o, q.c); q.l = Math.min(q.o, q.c); });
  } else if (type === 'kagi') {
    const r = bx; let cur = { t: b[0].t, o: b[0].c, c: b[0].c }, dir = 0;
    for (let i = 1; i < b.length; i++) {
      const x = b[i];
      if (!dir) { if (Math.abs(x.c - cur.o) >= r) { dir = x.c > cur.o ? 1 : -1; cur.c = x.c; cur.t = x.t; } continue; }
      if (dir > 0 ? x.c > cur.c : x.c < cur.c) { cur.c = x.c; cur.t = x.t; }
      else if (Math.abs(cur.c - x.c) >= r) { out.push(cur); cur = { t: x.t, o: cur.c, c: x.c }; dir = -dir; }
    }
    out.push(cur);
    // yang (up colour) once a line passes the last shoulder, yin (down colour) once it breaks the last waist
    let yang = out[0].c >= out[0].o, sh = -Infinity, wa = Infinity;
    out.forEach((q) => { if (q.c > q.o) { if (q.c > sh && sh > -Infinity) yang = true; sh = q.c; } else { if (q.c < wa && wa < Infinity) yang = false; wa = q.c; } q.yang = yang; q.h = Math.max(q.o, q.c); q.l = Math.min(q.o, q.c); });
  } else if (type === 'pnf') {
    const rv = Math.max(1, Math.min(10, +C.rev || 3)), up = (v) => rnd(Math.floor(v / bx + 1e-9) * bx), dn = (v) => rnd(Math.ceil(v / bx - 1e-9) * bx);
    const ref = up(b[0].c); let col = null;
    b.forEach((x) => {
      if (!col) { if (x.c >= ref + bx) col = { t: x.t, dir: 1, lo: ref, hi: up(x.c) }; else if (x.c <= ref - bx) col = { t: x.t, dir: -1, hi: ref, lo: dn(x.c) }; return; }
      if (col.dir > 0) { if (up(x.c) > col.hi) { col.hi = up(x.c); col.t = x.t; } else if (x.c <= col.hi - rv * bx) { out.push(col); col = { t: x.t, dir: -1, hi: rnd(col.hi - bx), lo: dn(x.c) }; } }
      else if (dn(x.c) < col.lo) { col.lo = dn(x.c); col.t = x.t; } else if (x.c >= col.lo + rv * bx) { out.push(col); col = { t: x.t, dir: 1, lo: rnd(col.lo + bx), hi: up(x.c) }; }
    });
    if (col) out.push(col);
    out.forEach((q) => { q.o = q.dir > 0 ? q.lo : q.hi; q.c = q.dir > 0 ? q.hi : q.lo; q.h = q.hi; q.l = q.lo; q.bx = bx; });
  }
  if (!out.length) return b.slice(-1);
  // volume of the days each item covers
  let j = 0;
  out.forEach((q) => { let v = 0; while (j < b.length && b[j].t <= q.t) v += b[j++].v || 0; q.v = v; q.last = q.t; });
  out.box = bx;
  return out;
}
const DERIVED = ['renko', 'lbreak', 'kagi', 'pnf'];
const DOW = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
// TradingView's date formats (Settings > Scales and lines > Date format)
function fmtDate(t, fmt, dow) {
  const d = new Date(t + 'T00:00:00Z'), dd = String(d.getUTCDate()).padStart(2, '0'), mm = String(d.getUTCMonth() + 1).padStart(2, '0'), y = d.getUTCFullYear(), m3 = MON[d.getUTCMonth()];
  const s = { dmy: `${dd} ${m3} '${String(y).slice(2)}`, dmy4: `${dd} ${m3} ${y}`, mdy: `${m3} ${dd}, ${y}`, iso: `${y}-${mm}-${dd}`, num: `${dd}-${mm}-${y}` }[fmt] || `${dd} ${m3} '${String(y).slice(2)}`;
  return dow ? `${DOW[d.getUTCDay()]} ${s}` : s;
}
const DFMTS = [['dmy', "29 Sep '97"], ['dmy4', '29 Sep 1997'], ['mdy', 'Sep 29, 1997'], ['iso', '1997-09-29'], ['num', '29-09-1997']];
const ITPL = 'aastra_ind_tpl_v1';
// Favorites (TradingView's star on every drawing tool, interval, chart type and indicator; REA click-through and
// Sagar's own TradingView layout, 19-Dec-2026): kept per browser for every Aastra chart on the page.
//   tools -> the floating Favorites toolbar (drag it by its grip; the star button at the foot of the left bar shows / hides it)
//   tfs / types -> buttons in the top bar; inds -> 'Favorites' in the Indicators window and the menu beside Indicators
const FKEY = 'aastra_fav_v1';
const favGet = () => ({ tools: [], tfs: ['D', 'W', 'M'], types: [], inds: [], bar: true, pos: null, ...load(FKEY, {}) });
const favSet = (F) => { save(FKEY, F); window.dispatchEvent(new Event('aastra-fav')); };
const STAR = (on) => `<svg viewBox="0 0 18 18" width="18" height="18"><path d="M9 2.2l2.1 4.3 4.7.7-3.4 3.3.8 4.7L9 13l-4.2 2.2.8-4.7-3.4-3.3 4.7-.7z" fill="${on ? '#FFCA3B' : 'none'}" stroke="${on ? '#FFCA3B' : 'currentColor'}" stroke-width="1.2" stroke-linejoin="round"/></svg>`;
const starBtn = (kind, k, on) => `<button class="pc-star ${on ? 'on' : ''}" data-fav="${kind}:${esc(k)}" title="${on ? 'Remove from favorites' : 'Add to favorites'}" aria-label="${on ? 'Remove from favorites' : 'Add to favorites'}">${STAR(on)}</button>`;
load(TFC, []).forEach(tfReg);
const tfShort = (k) => (/^1[DWM]$/.test(TFN[k]?.[0] || '') ? k : TFN[k]?.[0] || k);
// chart type icons for the favorites in the top bar (our own drawings of TradingView's look)
const TYPE_IC = {
  bars: 'M7 4v16M4 8h3M7 15h3M17 3v15M14 6h3M17 13h3', candles: 'M7 4v4M7 16v4M5 8h4v8H5zM17 3v5M17 14v7M15 8h4v6h-4z',
  hollow: 'M7 4v4M7 16v4M5 8h4v8H5zM17 3v5M17 14v7M15 8h4v6h-4z', line: 'M3 17l5-6 4 3 8-9', markers: 'M3 17l5-6 4 3 8-9M8 11h.01M12 14h.01',
  step: 'M3 17h5v-6h4v3h4V6h5', area: 'M3 17l5-6 4 3 8-9v15H3z', hlc: 'M3 12l5-5 4 3 8-6M3 18l5-4 4 2 8-5', baseline: 'M3 12h18M3 9l4 6 4-8 4 9 6-5',
  cols: 'M5 13h3v7H5zM10.5 9h3v11h-3zM16 5h3v15h-3z', hilo: 'M7 5v12M17 8v10M5 5h4M5 17h4M15 8h4M15 18h4', ha: 'M7 4v4M7 16v4M5 8h4v8H5zM17 3v5M17 14v7M15 8h4v6h-4zM12 10h.01',
  renko: 'M3 16h4v4H3zM7 12h4v4H7zM11 8h4v4h-4zM15 12h4v4h-4z', volc: 'M5 4v4M5 16v4M3 8h4v8H3zM14 3v5M14 14v7M10 8h8v6h-8z', lbreak: 'M4 14h3v6H4zM8 8h3v6H8zM12 4h3v4h-3zM16 6h3v8h-3z',
  kagi: 'M4 18V9h4v6h4V5h4v9h4', pnf: 'M5 6l3 3M8 6l-3 3M5 12l3 3M8 12l-3 3M15 9a2 2 0 1 0 .01 0M15 15a2 2 0 1 0 .01 0',
};

/* ======================================================================================================== */
let ACTIVE = null;                                         // one live chart at a time (the screen shows one)

export function destroy() { if (ACTIVE) { ACTIVE.kill(); ACTIVE = null; } }

// one chart in el (mount() below decides between one chart and a layout)
async function mountOne(el, sym, opt = {}) {
  const me = { dead: false, sym, kill() { this.dead = true; } };
  el.innerHTML = '<div class="pc-wait">Loading chart</div>';
  let f;
  const getFile = opt.load || chartFile;
  try { f = await getFile(sym); if (!f?.d?.length) throw new Error('empty'); } catch { if (!me.dead) el.innerHTML = `<div class="pc-wait">No chart for ${esc(sym)} yet: we draw stocks trading Rs 50 lakh or more a day. Try the TradingView chart.</div>`; return; }
  if (me.dead || !el.isConnected) return;
  const SK = opt.key ? `${KEY}_${opt.key}` : KEY;
  const S = Object.assign(DEFAULT(), load(SK, {}));
  const allDraw = load(DKEY, {});
  S.cfg = { ...CFG(), ...(S.cfg || {}) }; if (S.grid === false && !load(SK, {}).cfg) { S.cfg.vGrid = false; S.cfg.hGrid = false; } S.cmp ||= []; if (!TFN[S.tf]) S.tf = 'D';
  const C = S.cfg;
  if (S.magnet === true) S.magnet = 2; S.magnet = +S.magnet || 0; if (!['cross', 'dot', 'arrow'].includes(S.cur)) S.cur = 'cross'; S.gsel ||= {};
  let draws = migrate(allDraw[sym]);
  const undo = [], redo = [];
  const daily = toDaily(f);
  let PS = 'right', extra = [], cmpSer = {}, cut = null, replay = null, cmpData = {}, hl = [], vpIt = null, treeOn = false, ctx = null, bars = [], view = [], ch = null, main = null, volS = null, volMa = null, series = [], markersApi = null, paneOf = {}, ro = null, raf = 0, sel = null, tool = S.cur, placing = null, drag = null, sig = '', lastIdx = -1, free = false, zoomBox = null, tmp = null;

  el.innerHTML = `<div class="pc ${opt.full ? 'pc-full' : ''}" tabindex="0">
    <div class="pc-top">
      ${opt.brand || ''}${symBtn(sym, opt.onSym ? opt : { onSym: 1 }, `${f.s || sym} on NSE`)}
      <span class="pc-sep"></span>
      <span class="pc-tfs"></span>
      <div class="pc-menu pc-favm" data-menu="tfm" hidden></div>
      <span class="pc-sep"></span>
      <button data-pc="cmp" title="Compare or add symbol">${svg('M12 4v16M4 12h16', 18)}</button>
      <span class="pc-sep"></span>
      <span class="pc-dd"><button data-pc="type" title="Chart type">${svg('M7 4v4M7 16v4M5 8h4v8H5zM17 3v5M17 14v7M15 8h4v6h-4z')}<span class="pc-tname"></span></button><div class="pc-menu pc-favm" data-menu="type" hidden></div></span><span class="pc-ftypes"></span>
      <span class="pc-sep"></span>
      <button data-pc="ind" class="pc-wide" title="Indicators, metrics, and strategies (/)">${svg('M3 17c3-8 5-8 7-3s4 5 7-5M18 6h4M20 4v4')}<span>Indicators</span></button><button data-pc="indfav" class="pc-chev2" title="Favorite indicators and indicators templates">${CHEV}</button>
      <div class="pc-menu pc-indfm" data-menu="indfav" hidden></div>
      <span class="pc-sep"></span>
      <button data-pc="replay" class="pc-wide" title="Bar replay: pick a day, then play the bars forward one by one">${svg('M5 5v14M9 6l10 6-10 6z')}<span>Replay</span></button>
      <span class="pc-sep"></span>
      <button data-pc="undo" title="Undo (Ctrl+Z)">${svg('M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3')}</button>
      <button data-pc="redo" title="Redo (Ctrl+Y)">${svg('M15 14l5-5-5-5M20 9H10a6 6 0 0 0 0 12h3')}</button>
      <span class="pc-grow"></span>
      <button data-pc="mlay" class="pc-chev2" title="Manage layouts">${svg('M5 4h11l3 3v13H5zM8 4v5h7V4M8 20v-6h8v6', 18)}</button>
      <div class="pc-menu" data-menu="mlay" hidden></div>
      <button data-pc="lay" title="Layout setup: 1 to 16 charts (opens full screen)">${svg('M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z')}</button>
      <div class="pc-menu pc-laym" data-menu="lay" hidden></div>
      <button data-pc="tree" title="Object tree and data window">${svg('M4 5h6v4H4zM4 15h6v4H4zM14 10h6v4h-6zM10 7h2v10h-2M12 12h2')}</button>
      <button data-pc="shot" title="Take a snapshot (picture of the chart)">${svg('M4 8h3l2-3h6l2 3h3v11H4zM12 10a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7')}</button>
      <button data-pc="set" title="Chart settings">${svg('M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6M19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14 3h-4l-.5 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.6 2 3.4 2.4-1c.6.5 1.3.9 2 1.2L10 21h4l.5-2.6c.7-.3 1.4-.7 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2z')}</button>
      <button data-pc="full" title="Full screen">${svg('M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5')}</button>
      ${opt.onSwitch ? '<span class="pc-sep"></span><span class="pc-switch" role="group" aria-label="Chart"><button class="on">Aastra</button><button data-pc="tv" title="TradingView\'s own chart: live BSE prices (TradingView shows how delayed)">TradingView</button></span>' : ''}
    </div>
    <div class="pc-mid">
      <div class="pc-left"></div>
      <div class="pc-stage"><div class="pc-chart"></div><canvas class="pc-draw"></canvas><div class="pc-legs"></div><div class="pc-tip" hidden></div>
        <div class="pc-nav" data-nav="${C.nav}"><button data-nv="out" title="Zoom out">${svg('M5 12h14')}</button><button data-nv="in" title="Zoom in">${svg('M12 5v14M5 12h14')}</button><button data-nv="l" title="Scroll to the left">${svg('M14 6l-6 6 6 6')}</button><button data-nv="r" title="Scroll to the right">${svg('M10 6l6 6-6 6')}</button><button data-nv="reset" title="Reset chart view (Alt+R)">${svg('M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4')}</button></div>
        <button class="pc-rt" data-nv="rt" title="Scroll to the most recent bar" hidden>${svg('M6 6l6 6-6 6M13 6l6 6-6 6')}</button>
        <div class="pc-rp" hidden></div>
      </div>
      <div class="pc-tree" hidden></div>
      <div class="pc-favbar" hidden></div>
    </div>
    <div class="pc-bot">
      <span class="pc-ranges">${[['1M', 1], ['3M', 3], ['6M', 6], ['YTD', 'y'], ['1Y', 12], ['3Y', 36], ['5Y', 60], ['All', 0]].map(([l, m]) => `<button data-rg="${m}">${l}</button>`).join('')}</span>
      <span class="pc-grow"></span>
      <button data-pc="goto" title="Go to (Alt+G)">${svg('M4 6h16v14H4zM4 10h16M8 3v5M16 3v5')}</button><span class="pc-sep"></span>
      <button class="pc-clock" data-pc="tz" title="Time zone"></button><span class="pc-sep"></span>
      <button data-mode="2" title="Percent scale">%</button><button data-mode="1" title="Log scale">log</button><button data-mode="0" title="Auto (normal) scale">auto</button>
    </div>
    <div class="pc-modal" hidden></div>
    <div class="pc-fly" hidden></div>
    <div class="pc-menu pc-ctx" hidden></div>
  </div>`;
  const root = el.querySelector('.pc'), cmenu = root.querySelector('.pc-ctx'), tree = root.querySelector('.pc-tree'), rpBar = root.querySelector('.pc-rp'), rtBtn = root.querySelector('.pc-rt'), fly = root.querySelector('.pc-fly'), left = root.querySelector('.pc-left'), box = root.querySelector('.pc-chart'), cv = root.querySelector('.pc-draw'), legs = root.querySelector('.pc-legs'), tip = root.querySelector('.pc-tip'), modal = root.querySelector('.pc-modal'), stage = root.querySelector('.pc-stage');
  const $$ = (s) => root.querySelectorAll(s);
  const persist = () => save(SK, S);
  const persistDraw = () => { const a = load(DKEY, {}); if (draws.length) a[sym] = draws; else delete a[sym]; save(DKEY, a); };

  // left bar, TradingView's order: each group shows its last used tool, the small arrow opens the whole group
  const gTool = (g) => (GROUP_OF[S.gsel[g.id]] === g.id ? S.gsel[g.id] : g.id === 'cur' ? S.cur : g.s[0][1][0]);
  const tb = (k, t, ic, attr = `data-tool="${k}"`) => `<button class="pc-tb" ${attr} title="${esc(t)}">${ic}</button>`;
  const grp = (id, main, title) => `<div class="pc-grp">${main}<button class="pc-ar" data-fly="${id}" title="${esc(title)}">${CHEV}</button></div>`;
  function leftBar() {
    const hr = '<span class="pc-hr"></span>';
    return GROUPS.map((g) => { const k = gTool(g); return grp(g.id, tb(k, `${DT[k].n}${DT[k].kb ? ` (${DT[k].kb})` : ''}`, ICONS[k]), g.n); }).join('') + hr
      + tb('ruler', 'Measure (Shift + click on the chart)', ICONS.measure) + tb('zoom', 'Zoom in (drag over the bars to zoom)', ICONS.zoom) + hr
      + grp('magnet', tb('', 'Magnet mode snaps drawings placed near price bars to the closest open, high, low or close', S.magMode === 2 ? ICONS.magnet2 : ICONS.magnet, 'data-tg="magnet"'), 'Magnets')
      + tb('', 'Keep drawing (tool stays on after each drawing)', ICONS.keep, 'data-tg="keep"')
      + grp('lock', tb('', S.lock ? 'Unlock all drawings' : 'Lock all drawings', S.lock ? ICONS.lock : ICONS.unlock, 'data-tg="lock"'), 'Lock options')
      + grp('hide', tb('', S.hide ? 'Show all drawings' : 'Hide all drawings', S.hide ? ICONS.eyeoff : ICONS.eye, 'data-tg="hide"'), 'Hide options') + hr
      + grp('remove', tb('', `Remove drawings on ${sym}`, ICONS.trash, 'data-pc="clear"'), 'Remove options')
      + `<span class="pc-grow2"></span><button class="pc-tb ${favGet().bar && favGet().tools.length ? 'on' : ''}" data-pc="favbar" title="${favGet().bar ? 'Hide Favorite Drawing Tools Toolbar' : 'Show Favorite Drawing Tools Toolbar'}">${ICONS.star}</button>`;
  }
  // top bar: starred intervals (plus the current one when it is not starred), starred chart types
  function tfBar() {
    const F = favGet(), fav = tfList().filter((k) => F.tfs.includes(k));
    return fav.map((t) => `<button data-tf="${t}" title="${esc(TFN[t][1])}">${esc(tfShort(t))}</button>`).join('')
      + (fav.includes(S.tf) ? '' : `<button data-tf="${S.tf}" class="pc-tfx" title="${esc(TFN[S.tf]?.[1] || '')}">${esc(tfShort(S.tf))}</button>`)
      + `<button data-pc="tfm" class="pc-chev" title="Chart interval">${CHEV}</button>`;
  }
  function tfMenu() {
    const F = favGet(), row = (k) => `<div class="pc-fir"><button data-tf="${k}" class="${k === S.tf ? 'on' : ''}">${esc(TFN[k][1])}</button>${TFN[k].custom ? `<button class="pc-xbtn" data-tfdel="${k}" title="Remove">${svg('M6 6l12 12M18 6L6 18', 12)}</button>` : ''}${starBtn('tf', k, F.tfs.includes(k))}</div>`;
    return `<button data-pc="tfadd" class="pc-addint">Add custom interval…</button><p class="pc-fh">DAYS</p>${tfList().map(row).join('')}<p class="pc-mut pc-fine" style="padding:4px 16px">Ticks, seconds, minutes, hours and ranges need intraday prices (not on our chart: NSE daily closes only).</p>`;
  }
  function typeMenu() {
    const F = favGet();
    return TYPES.map(([k, l]) => `<div class="pc-fir"><button data-type="${k}" class="pc-tyi ${k === S.type ? 'on' : ''}">${svg(TYPE_IC[k] || TYPE_IC.candles, 18)}<span>${esc(l)}</span></button>${starBtn('type', k, F.types.includes(k))}</div>`).join('');
  }
  function favTypes() { const F = favGet(); return TYPES.filter(([k]) => F.types.includes(k)).map(([k, l]) => `<button data-type="${k}" class="${k === S.type ? 'on' : ''}" title="${esc(l)}">${svg(TYPE_IC[k] || TYPE_IC.candles)}</button>`).join(''); }
  function indFavMenu(tab = 'ind') {
    const F = favGet(), t = tplAll(), ks = Object.keys(t);
    const body = tab === 'ind'
      ? (F.inds.filter((k) => IND[k]).map((k) => `<button data-addind="${k}">${esc(IND[k].name)}</button>`).join('') || '<p class="pc-mut pc-fine" style="padding:8px 16px">No favorite indicators added yet. Press the star beside an indicator in the Indicators window.</p>')
      : (ks.map((k) => `<button data-tpla="${esc(k)}">${esc(k)} <small class="pc-mut">${t[k].length}</small></button>`).join('') || '<p class="pc-mut pc-fine" style="padding:8px 16px">No templates yet (Indicators window, Templates).</p>');
    return `<div class="pc-ftabs"><button data-ift="ind" class="${tab === 'ind' ? 'on' : ''}">Indicators</button><button data-ift="tpl" class="${tab === 'tpl' ? 'on' : ''}">Templates</button></div>${body}`;
  }
  // floating Favorites toolbar: drag it by the grip, it stays where it is put (TradingView's floating favorites)
  function paintFavBar() {
    const fb = root.querySelector('.pc-favbar'), F = favGet(), list = F.tools.filter((k) => DT[k]);
    fb.hidden = !(F.bar && list.length) || opt.cell > 0;   // one toolbar per layout, on the first chart (TradingView)
    if (fb.hidden) return;
    fb.innerHTML = `<span class="pc-fgrip" title="Drag to move">${svg('M9 5h.01M9 12h.01M9 19h.01M15 5h.01M15 12h.01M15 19h.01', 16)}</span>${list.map((k) => `<button class="pc-tb ${k === tool ? 'on' : ''}" data-tool="${k}" title="${esc(DT[k].n)}">${ICONS[k]}</button>`).join('')}`;
    const mid = root.querySelector('.pc-mid'), W = mid.clientWidth, H = mid.clientHeight;
    const x = F.pos ? Math.max(0, Math.min(W - fb.offsetWidth, F.pos.x)) : Math.max(60, (W - fb.offsetWidth) / 2), y = F.pos ? Math.max(0, Math.min(H - fb.offsetHeight, F.pos.y)) : 8;
    fb.style.left = `${x}px`; fb.style.top = `${y}px`;
  }
  function favToggle(v) {
    const i = v.indexOf(':'), kind = v.slice(0, i), k = v.slice(i + 1), F = favGet(), key = { tool: 'tools', tf: 'tfs', type: 'types', ind: 'inds' }[kind];
    if (!key) return;
    F[key] = F[key].includes(k) ? F[key].filter((x) => x !== k) : [...F[key], k];
    if (kind === 'tool' && F[key].includes(k)) F.bar = true;
    favSet(F);
  }
  const idle = () => DT[tool]?.p === 'cur' && tool !== 'eraser';
  function paintBars() {
    root.querySelector('.pc-tfs').innerHTML = tfBar();
    root.querySelector('.pc-ftypes').innerHTML = favTypes();
    $$('.pc-top [data-type]').forEach((b) => b.classList.toggle('on', b.dataset.type === S.type));
    $$('[data-tf]').forEach((b) => b.classList.toggle('on', b.dataset.tf === S.tf));
    $$('[data-mode]').forEach((b) => b.classList.toggle('on', +b.dataset.mode === S.mode));
    const sc = left.scrollTop; left.innerHTML = leftBar(); left.scrollTop = sc;
    $$('.pc-left [data-tool]').forEach((b) => b.classList.toggle('on', b.dataset.tool === tool && (!idle() || tool !== 'cross') || (b.dataset.tool === 'measure' && tool === 'ruler')));
    $$('[data-tg]').forEach((b) => b.classList.toggle('on', !!S[b.dataset.tg]));
    root.querySelector('.pc-tname').textContent = (TYPES.find((t) => t[0] === S.type) || TYPES[0])[1];
    root.classList.toggle('pc-placing', !idle());
    root.dataset.cur = tool === 'eraser' ? 'eraser' : idle() ? tool : 'cross';
    paintFavBar();
  }

  /* ---------------- build the chart (rebuilt whole on any change: 750 bars draw in a few ms) ---------------- */
  function build(keepRange = true) {
    const rng = keepRange && ch ? ch.timeScale().getVisibleLogicalRange() : null;
    const oldN = bars.length, oldDer = bars.der;
    if (ch) { ch.remove(); ch = null; }
    const T = theme();
    const src = cut ? daily.filter((x) => x.t <= cut) : daily;
    bars = resampleX(src, S.tf);
    if (DERIVED.includes(S.type)) { bars = derive(bars, S.type, C); bars.der = S.type; }
    bars.tfDays = TFD[S.tf];
    view = S.type === 'ha' ? heikin(bars) : bars;
    const bg = C.bg || T.bg, gc = C.gridC || T.grid, cc = C.crossC || T.cross, prec = C.prec === 'def' ? 2 : +C.prec;
    const sm = { top: Math.max(0, Math.min(40, +C.mTop || 0)) / 100, bottom: Math.max(0, Math.min(40, +C.mBot || 0)) / 100 };
    const bday = (t) => (typeof t === 'string' ? t : typeof t === 'number' ? new Date(t * 1000).toISOString().slice(0, 10) : `${t.year}-${String(t.month).padStart(2, '0')}-${String(t.day).padStart(2, '0')}`);
    ch = LW.createChart(box, {
      autoSize: true,
      layout: { background: C.bgType === 'grad' ? { type: LW.ColorType.VerticalGradient, topColor: bg, bottomColor: C.bg2 || bg } : { type: 'solid', color: bg }, textColor: C.sTxt || T.text, fontSize: +C.sFs || 12, fontFamily: '-apple-system, BlinkMacSystemFont, "Trebuchet MS", Roboto, Ubuntu, sans-serif', attributionLogo: true,
        panes: { separatorColor: T.line, separatorHoverColor: alpha('#2962FF', 0.25), enableResize: true } },
      grid: { vertLines: { color: gc, visible: C.vGrid }, horzLines: { color: gc, visible: C.hGrid } },
      leftPriceScale: { visible: !!C.left, borderVisible: false, invertScale: !!S.invert, scaleMargins: sm },
      rightPriceScale: { visible: !C.left, borderVisible: false, invertScale: !!S.invert, scaleMargins: sm },
      timeScale: { borderVisible: false, rightOffset: Math.max(0, Math.min(100, +C.mRight || 0)), barSpacing: S.tf === 'D' ? 7 : 9, minBarSpacing: 0.6 },
      crosshair: { mode: LW.CrosshairMode.Normal, vertLine: { color: cc, style: LW.LineStyle.Dashed, width: 1, labelBackgroundColor: T.crossLab, visible: S.cur === 'cross' }, horzLine: { color: cc, style: LW.LineStyle.Dashed, width: 1, labelBackgroundColor: T.crossLab, visible: S.cur === 'cross' } },
      localization: { locale: 'en-IN', priceFormatter: (p) => f2(p, prec), timeFormatter: (t) => fmtDate(bday(t), C.dfmt, C.dow && S.tf === 'D') },
      handleScroll: { vertTouchDrag: false },
    });
    PS = C.left ? 'left' : 'right';
    const up = S.up, dn = S.dn, isUp = (b, i) => (C.prev ? b.c >= (view[i - 1]?.c ?? b.o) : b.c >= b.o);
    const oU = C.oUp || up, oD = C.oDn || dn, wU = C.wUp || up, wD = C.wDn || dn;
    const common = { priceScaleId: PS, priceLineVisible: !!C.lastLine, priceLineStyle: LW.LineStyle.Dotted, lastValueVisible: !!C.lastLbl, priceFormat: { type: 'price', precision: prec, minMove: 1 / 10 ** prec } };
    const ohlc = view.map((b, i) => { const o = { time: b.t, open: b.o, high: b.h, low: b.l, close: b.c }; if (C.prev) { const u = isUp(b, i); o.color = C.body ? (u ? up : dn) : 'rgba(0,0,0,0)'; o.borderColor = u ? oU : oD; o.wickColor = u ? wU : wD; } return o; });
    const line = view.map((b) => ({ time: b.t, value: b.c }));
    extra = [];
    const BLUE = '#2962FF';
    if (S.type === 'bars') { main = ch.addSeries(LW.BarSeries, { upColor: up, downColor: dn, thinBars: false, ...common }); main.setData(C.prev ? view.map((b, i) => ({ time: b.t, open: b.o, high: b.h, low: b.l, close: b.c, color: isUp(b, i) ? up : dn })) : ohlc); }
    else if (S.type === 'line' || S.type === 'markers' || S.type === 'step') { main = ch.addSeries(LW.LineSeries, { color: BLUE, lineWidth: 2, lineType: S.type === 'step' ? LW.LineType.WithSteps : LW.LineType.Simple, pointMarkersVisible: S.type === 'markers', pointMarkersRadius: 2.5, ...common }); main.setData(line); }
    else if (S.type === 'area') { main = ch.addSeries(LW.AreaSeries, { lineColor: BLUE, topColor: alpha(BLUE, 0.28), bottomColor: alpha(BLUE, 0.02), lineWidth: 2, ...common }); main.setData(line); }
    else if (S.type === 'baseline') { main = ch.addSeries(LW.BaselineSeries, { baseValue: { type: 'price', price: view[Math.max(0, view.length - 250)]?.c || 0 }, topLineColor: up, topFillColor1: alpha(up, 0.28), topFillColor2: alpha(up, 0.05), bottomLineColor: dn, bottomFillColor1: alpha(dn, 0.05), bottomFillColor2: alpha(dn, 0.28), ...common }); main.setData(line); }
    else if (S.type === 'cols') { main = ch.addSeries(LW.HistogramSeries, { ...common, base: 0 }); main.setData(view.map((b, i) => ({ time: b.t, value: b.c, color: alpha(isUp(b, i) ? up : dn, 0.75) }))); }
    else if (S.type === 'hlc') {
      // HLC area: the high and low lines with the band between them filled, close as the main line (TradingView's look)
      const hiS = ch.addSeries(LW.AreaSeries, { priceScaleId: PS, lineColor: alpha(up, 0.7), lineWidth: 1, topColor: alpha(up, 0.18), bottomColor: alpha(up, 0.18), priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false });
      hiS.setData(view.map((b) => ({ time: b.t, value: b.h })));
      const loS = ch.addSeries(LW.AreaSeries, { priceScaleId: PS, lineColor: alpha(dn, 0.7), lineWidth: 1, topColor: bg, bottomColor: bg, priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false });
      loS.setData(view.map((b) => ({ time: b.t, value: b.l })));
      extra.push(hiS, loS);
      main = ch.addSeries(LW.LineSeries, { color: BLUE, lineWidth: 2, ...common }); main.setData(line);
    }
    else if (S.type === 'hilo') { main = ch.addSeries(LW.CandlestickSeries, { upColor: BLUE, downColor: BLUE, borderVisible: false, wickVisible: false, ...common }); main.setData(view.map((b) => ({ time: b.t, open: b.h, high: b.h, low: b.l, close: b.l }))); }
    else if (S.type === 'renko' || S.type === 'lbreak') { main = ch.addSeries(LW.CandlestickSeries, { upColor: up, downColor: dn, borderUpColor: up, borderDownColor: dn, wickVisible: false, ...common }); main.setData(ohlc); }
    else if (S.type === 'pnf' || S.type === 'volc') { main = ch.addSeries(LW.CandlestickSeries, { upColor: 'rgba(0,0,0,0)', downColor: 'rgba(0,0,0,0)', borderVisible: false, wickVisible: false, ...common }); main.setData(ohlc); }   // drawn on our canvas (paintType)
    else if (S.type === 'kagi') { main = ch.addSeries(LW.LineSeries, { color: up, lineWidth: 2, lineType: LW.LineType.WithSteps, ...common }); main.setData(view.map((b) => ({ time: b.t, value: b.c, color: b.yang ? up : dn }))); }
    else if (S.type === 'hollow') { main = ch.addSeries(LW.CandlestickSeries, { upColor: 'rgba(0,0,0,0)', downColor: dn, borderUpColor: up, borderDownColor: dn, wickUpColor: up, wickDownColor: dn, ...common }); main.setData(ohlc); }
    else { main = ch.addSeries(LW.CandlestickSeries, { upColor: C.body ? up : 'rgba(0,0,0,0)', downColor: C.body ? dn : 'rgba(0,0,0,0)', borderVisible: !!C.border || !C.body, borderUpColor: oU, borderDownColor: oD, wickVisible: !!C.wick, wickUpColor: wU, wickDownColor: wD, ...common }); main.setData(ohlc); }
    applyMode();
    if (C.wm) LW.createTextWatermark(ch.panes()[0], { horzAlign: 'center', vertAlign: 'center', lines: [{ text: sym, color: alpha(T.muted, 0.16), fontSize: 72, fontStyle: 'bold' }, { text: `${TFN[S.tf][1]} · NSE`, color: alpha(T.muted, 0.16), fontSize: 20 }] });
    series = []; paneOf = {}; volS = null; volMa = null; vpIt = null; hl = [];
    let pane = 0;
    const marks = [];
    S.inds.forEach((it) => {
      const def = IND[it.id];
      if (!def) return;
      const inp = { ...defInputs(it.id), ...it.inp };
      const vis = !it.hidden;
      if (def.kind === 'mark') {
        if (it.id === 'res' && vis && C.evRes) (f.res || []).forEach((d) => { const i = bars.findIndex((b) => (b.last || b.t) >= d); if (i >= 0) marks.push({ time: bars[i].t, position: 'belowBar', color: '#FF9800', shape: 'square', size: 0.8, text: 'R' }); });
        return;
      }
      if (def.kind === 'vp') { vpIt = it; series.push({ it, def, out: {}, s: [], pane: 0 }); return; }
      let out, onPane = null;
      if (def.kind === 'on') {
        // indicator on indicator: a moving average of another indicator's first line, drawn in that indicator's pane
        const sE = series.find((x) => x.it.u === it.on && x.def.kind !== 'vp');
        if (!sE) return;
        const arr = sE.def.kind === 'vol' ? bars.map((b) => b.v) : sE.out[sE.def.plots[0].k] || [];
        const n = Math.max(1, Math.min(500, Math.round(+inp.n || 9)));
        out = { a: inp.ty === 'SMA' ? sma(arr, n) : inp.ty === 'WMA' ? wma(arr, n) : ema(arr, n) };
        onPane = sE.pane; it.onName = sE.def.short || sE.def.name;
      } else out = def.calc(bars, inp);
      if (def.kind === 'vol') {
        volS = ch.addSeries(LW.HistogramSeries, { priceScaleId: 'vol', priceFormat: { type: 'volume' }, priceLineVisible: false, lastValueVisible: false, visible: vis });
        volS.setData(bars.map((b, i) => ({ time: b.t, value: b.v, color: alpha(b.c >= b.o ? up : dn, 0.5) })));
        ch.priceScale('vol').applyOptions({ scaleMargins: { top: 0.8, bottom: 0 } });
        if (inp.ma > 0) { const st = sty(it, def.plots[0]); volMa = ch.addSeries(LW.LineSeries, { priceScaleId: 'vol', color: st.c, lineWidth: st.w, priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false, visible: vis }); volMa.setData(pts(out.ma)); }
        series.push({ it, def, out, s: [volS, volMa].filter(Boolean), pane: 0 });
        return;
      }
      const p = onPane != null ? onPane : def.kind === 'pane' ? ++pane : 0;
      paneOf[it.u] = p;
      const ss = def.plots.map((pl) => {
        const st = sty(it, pl), data = out[pl.k] || [];
        let s;
        if (pl.type === 'hist') {
          s = ch.addSeries(LW.HistogramSeries, { priceScaleId: PS, priceLineVisible: false, lastValueVisible: false, visible: vis }, p);
          s.setData(bars.map((b, i) => (data[i] == null ? { time: b.t } : { time: b.t, value: data[i], color: histCol(it.id, data, i, st.c, inp) })));
        } else {
          s = ch.addSeries(LW.LineSeries, { color: st.c, lineWidth: st.w, priceLineVisible: false, lastValueVisible: def.kind === 'pane' || (onPane > 0) ? !!C.indLbl : false, priceScaleId: onPane === 0 && series.find((x) => x.it.u === it.on)?.def.kind === 'vol' ? 'vol' : PS, crosshairMarkerVisible: false, visible: vis, lineVisible: pl.type !== 'dots', pointMarkersVisible: pl.type === 'dots', pointMarkersRadius: 1.5, lineType: it.id === 'st' ? LW.LineType.WithSteps : LW.LineType.Simple }, p);
          s.setData(pts(data));
        }
        return s;
      });
      if (def.kind === 'pane' && ss[0]) {
        (def.levels || []).forEach((lv) => ss[0].createPriceLine({ price: lv, color: alpha('#787B86', 0.55), lineWidth: 1, lineStyle: LW.LineStyle.Dashed, axisLabelVisible: false, title: '' }));
        if (out.div?.length && vis) LW.createSeriesMarkers(ss[0], out.div.map((d) => ({ time: bars[d.i].t, position: d.kind === 'Bull' ? 'belowBar' : 'aboveBar', color: d.kind === 'Bull' ? up : dn, shape: d.kind === 'Bull' ? 'arrowUp' : 'arrowDown', text: d.kind })));
      }
      series.push({ it, def, out, s: ss, pane: p });
    });
    if (marks.length) markersApi = LW.createSeriesMarkers(main, marks.sort((a, b) => (a.time < b.time ? -1 : 1)));
    (opt.lines || []).forEach((x) => { if (x?.price != null && isFinite(x.price)) main.createPriceLine({ price: +x.price, color: x.color || '#2962FF', lineWidth: x.width || 1, lineStyle: x.style ?? (x.dash ? LW.LineStyle.Dashed : LW.LineStyle.Solid), axisLabelVisible: true, title: x.title || '' }); });
    // Compare: other stocks as lines on the same scale (TradingView switches the scale to percent while comparing)
    S.cmp.forEach((c, k) => {
      const d = cmpData[c.s];
      if (!d) { loadCmp(c.s); return; }
      const m = new Map(resampleX(cut ? d.filter((x) => x.t <= cut) : d, S.tf).map((x) => [x.t, x.c]));
      const s2 = ch.addSeries(LW.LineSeries, { priceScaleId: PS, color: c.c || PAL[k % PAL.length], lineWidth: 2, priceLineVisible: false, lastValueVisible: true, title: c.s, crosshairMarkerVisible: false, visible: !c.hidden });
      s2.setData(bars.map((b) => (m.has(b.t) ? { time: b.t, value: m.get(b.t) } : { time: b.t })));
      cmpSer[c.s] = s2;
    });
    applyMode();
    // pane heights: price pane gets the room, each indicator pane about a fifth (TradingView's split)
    const ps = ch.panes();
    if (ps.length > 1) { ps[0].setStretchFactor(1); ps.slice(1).forEach((x) => x.setStretchFactor(ps.length > 3 ? 0.22 : 0.28)); }
    const n = bars.length;
    if (rng && oldN && oldDer === bars.der) { const shift = n - oldN; ch.timeScale().setVisibleLogicalRange({ from: rng.from + shift, to: rng.to + shift }); }
    else defaultRange();
    ch.subscribeCrosshairMove(onMove);
    ch.timeScale().subscribeVisibleLogicalRangeChange(onRange);
    onRange();
    legend(-1);
    requestAnimationFrame(() => { if (ch) legend(lastIdx); });
    paintBars();
    sig = '';
  }
  const pts = (a) => bars.map((b, i) => (a[i] == null ? { time: b.t } : { time: b.t, value: a[i] }));
  const sty = (it, pl) => ({ c: it.sty?.[pl.k]?.c || pl.c, w: it.sty?.[pl.k]?.w || pl.w });
  function histCol(id, d, i, c, inp) {
    if (id === 'macd') { const up = d[i] >= 0, rising = i && d[i - 1] != null && d[i] > d[i - 1]; return up ? (rising ? '#26A69A' : '#B2DFDB') : (rising ? '#FFCDD2' : '#FF5252'); }
    if (id === 'rvol') return d[i] >= inp.hi ? c : alpha('#787B86', 0.45);
    return c;
  }

  /* ---------------- round 2 helpers (19-Dec-2026): scale modes, view, compare, volume profile, menus ---------------- */
  // price scale: 0 regular, 1 log, 2 percent, 3 indexed to 100; compare forces percent like TradingView
  function applyMode() { if (!main) return; const m = S.cmp.length && S.mode < 2 ? 2 : S.mode; try { main.priceScale().applyOptions({ mode: m, invertScale: !!S.invert }); } catch { /* chart gone */ } }
  function defaultRange() { const n = bars.length; ch.timeScale().setVisibleLogicalRange({ from: Math.max(0, n - (bars.der ? (bars.der === 'pnf' ? 40 : 90) : S.tf === 'D' ? 150 : S.tf === 'W' ? 120 : n)), to: n + Math.max(0, +C.mRight || 0) }); }
  function resetView() { if (!ch) return; ch.panes().forEach((p) => { try { p.priceScale(PS).applyOptions({ autoScale: true }); } catch { /* no scale */ } }); try { main.priceScale().applyOptions({ autoScale: true }); } catch { /* none */ } defaultRange(); }
  function zoomBy(fct) { const ts = ch.timeScale(), r = ts.getVisibleLogicalRange(); if (!r) return; const w = Math.max(5, (r.to - r.from) * fct); ts.setVisibleLogicalRange({ from: r.to - w, to: r.to }); }
  function scrollBy(k) { const ts = ch.timeScale(), r = ts.getVisibleLogicalRange(); if (r) ts.setVisibleLogicalRange({ from: r.from + k, to: r.to + k }); }
  let toastT = 0;
  function toast(msg) { tip.textContent = msg; tip.hidden = false; tip.classList.add('pc-toast'); clearTimeout(toastT); toastT = setTimeout(() => { tip.hidden = true; }, 2600); }
  // visible-range high / low lines and the scroll-to-latest button follow the visible bars
  function onRange() {
    if (!ch || !main) return;
    if (opt.onTime && Date.now() > (me.qT || 0)) { const tr = ch.timeScale().getVisibleRange(); if (tr) opt.onTime(tr, me); }
    const r = ch.timeScale().getVisibleLogicalRange(), n = bars.length;
    rtBtn.hidden = !r || r.to >= n - 1;
    hl.forEach((x) => { try { main.removePriceLine(x); } catch { /* gone */ } }); hl = [];
    if (C.hiLo && r && !LINEY.includes(S.type)) {
      let hi = -Infinity, lo = Infinity;
      for (let i = Math.max(0, Math.floor(r.from)); i <= Math.min(n - 1, Math.ceil(r.to)); i++) { hi = Math.max(hi, view[i].h); lo = Math.min(lo, view[i].l); }
      if (isFinite(hi)) [[hi, 'High'], [lo, 'Low']].forEach(([p, t]) => hl.push(main.createPriceLine({ price: p, color: theme().muted, lineWidth: 1, lineStyle: LW.LineStyle.Dashed, axisLabelVisible: true, title: t })));
    }
    dirty();
  }
  const cmpWait = new Set();
  async function loadCmp(s2) {
    if (cmpWait.has(s2)) return;
    cmpWait.add(s2);
    try { cmpData[s2] = toDaily(await getFile(s2)); } catch { S.cmp = S.cmp.filter((x) => x.s !== s2); persist(); toast(`No chart for ${s2}: we draw stocks trading Rs 50 lakh or more a day`); }
    cmpWait.delete(s2);
    if (!me.dead) build();
  }
  function cmpDialog() {
    openModal(`<div class="pc-dh"><h3>Compare symbol</h3><button data-m="close" title="Close">${svg('M6 6l12 12M18 6L6 18')}</button></div>
      <input class="pc-search" placeholder="NSE symbol, for example TCS or NIFTYBEES" aria-label="Symbol to compare" maxlength="20">
      <p class="pc-mut pc-fine">Adds the stock as a line on the same scale. The scale shows percent change while comparing, the way TradingView does.</p>
      ${S.cmp.length ? `<p class="pc-sec">On the chart</p>${S.cmp.map((c, k) => `<label class="pc-f"><span><span class="pc-dot" style="background:${c.c || PAL[k % PAL.length]}"></span>${esc(c.s)}</span><button data-m="rmc" data-s="${esc(c.s)}">Remove</button></label>`).join('')}` : ''}
      <div class="pc-btns"><span class="pc-grow"></span><button data-m="close">Close</button><button data-m="addc" class="pc-ok">Add</button></div>`, (m, act, b) => {
      if (act === 'rmc') { S.cmp = S.cmp.filter((x) => x.s !== b.dataset.s); persist(); build(); return true; }
      if (act === 'addc') {
        const v = m.querySelector('.pc-search').value.trim().toUpperCase().replace(/^NSE:/, '');
        if (!/^[A-Z0-9&_-]{1,20}$/.test(v) || v === sym) return;
        if (!S.cmp.some((x) => x.s === v)) { if (S.cmp.length >= 6) { toast('Up to 6 symbols at once'); return true; } S.cmp.push({ s: v, c: PAL[S.cmp.length % PAL.length] }); persist(); loadCmp(v); }
        return true;
      }
    });
    modal.querySelector('.pc-search').addEventListener('keydown', (e) => { if (e.key === 'Enter') modal.querySelector('[data-m="addc"]').click(); });
  }
  // Volume profile, visible range (a paid-plan tool on TradingView): volume at each price of the bars on screen,
  // up volume blue, down volume yellow, value area brighter, point of control (busiest price) as a red line
  function drawVP(g, R) {
    const r = ch.timeScale().getVisibleLogicalRange(); if (!r) return;
    const inp = { ...defInputs('vrvp'), ...vpIt.inp }, rows = Math.max(6, Math.min(200, Math.round(+inp.rows || 24))), vaP = Math.max(10, Math.min(100, +inp.va || 70)) / 100;
    const i0 = Math.max(0, Math.floor(r.from)), i1 = Math.min(bars.length - 1, Math.ceil(r.to)); if (i1 <= i0) return;
    let hi = -Infinity, lo = Infinity;
    for (let i = i0; i <= i1; i++) { hi = Math.max(hi, bars[i].h); lo = Math.min(lo, bars[i].l); }
    if (!(hi > lo)) return;
    const step = (hi - lo) / rows, upv = new Array(rows).fill(0), dnv = new Array(rows).fill(0);
    for (let i = i0; i <= i1; i++) {
      const b = bars[i], a = Math.max(0, Math.min(rows - 1, Math.floor((b.l - lo) / step))), z = Math.max(0, Math.min(rows - 1, Math.floor((b.h - lo) / step))), sh = (b.v || 0) / (z - a + 1);
      for (let k = a; k <= z; k++) (b.c >= b.o ? upv : dnv)[k] += sh;
    }
    const tot = upv.map((v, k) => v + dnv[k]), all = tot.reduce((x, y) => x + y, 0), maxV = Math.max(...tot); if (!maxV) return;
    const poc = tot.indexOf(maxV);
    let a = poc, z = poc, acc = tot[poc];
    while (acc < vaP * all && (a > 0 || z < rows - 1)) { const dn = a > 0 ? tot[a - 1] : -1, upn = z < rows - 1 ? tot[z + 1] : -1; if (upn >= dn) acc += tot[++z]; else acc += tot[--a]; }
    const W = R.w * 0.28;
    g.save();
    for (let k = 0; k < rows; k++) {
      const y0 = main.priceToCoordinate(lo + k * step), y1 = main.priceToCoordinate(lo + (k + 1) * step); if (y0 == null || y1 == null) continue;
      const top = Math.min(y0, y1) + 0.5, h = Math.max(1, Math.abs(y0 - y1) - 1), wU = (W * upv[k]) / maxV, wD = (W * dnv[k]) / maxV, inVA = k >= a && k <= z;
      g.fillStyle = alpha('#2962FF', inVA ? 0.55 : 0.25); g.fillRect(R.w - wU - wD, top, wU, h);
      g.fillStyle = alpha('#FBC02D', inVA ? 0.55 : 0.25); g.fillRect(R.w - wD, top, wD, h);
    }
    const yp = main.priceToCoordinate(lo + (poc + 0.5) * step);
    if (yp != null) { g.strokeStyle = '#F23645'; g.lineWidth = 1; g.beginPath(); g.moveTo(0, yp); g.lineTo(R.w, yp); g.stroke(); }
    g.restore();
  }
  // chart data as a CSV file: every bar on the chart with each indicator's values (TradingView: Export chart data, Plus plan)
  function exportCsv() {
    const cols = ['time', 'open', 'high', 'low', 'close', 'volume'], get = [];
    series.forEach(({ it, def, out }) => { if (def.kind === 'vp') return; def.plots.forEach((pl) => { cols.push(`${def.short || def.name}${def.plots.length > 1 ? ` ${pl.name}` : ''}`.replace(/,/g, ' ')); get.push((i) => out[pl.k]?.[i]); }); });
    S.cmp.forEach((c) => { const m = new Map(resampleX(cmpData[c.s] || [], S.tf).map((x) => [x.t, x.c])); cols.push(c.s); get.push((i) => m.get(bars[i].t)); });
    const lines = [cols.join(',')].concat(bars.map((b, i) => [b.t, b.o, b.h, b.l, b.c, b.v, ...get.map((fn) => { const v = fn(i); return v == null || !isFinite(v) ? '' : +(+v).toFixed(4); })].join(',')));
    const a = document.createElement('a'); a.download = `${sym}_${TFN[S.tf][0]}_${bars[bars.length - 1].t}.csv`; a.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv' })); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }

  /* ---------------- right-click menus (TradingView's: chart, price scale, time scale, a drawing) ---------------- */
  function showCtx(x, y, items) {
    cmenu.innerHTML = items.map((it) => (it === '-' ? '<span class="pc-mhr"></span>' : it.h ? `<p class="pc-fh">${esc(it.h)}</p>` : `<button data-cx="${it.k}" class="${it.on ? 'on' : ''}" ${it.dis ? 'disabled' : ''}><span class="pc-ck">${it.on ? svg('M5 12l5 5 9-10', 14) : ''}</span><span>${esc(it.t)}</span><kbd>${esc(it.kb || '')}</kbd></button>`)).join('');
    cmenu.hidden = false;
    const w = cmenu.offsetWidth, h = cmenu.offsetHeight;
    cmenu.style.left = `${Math.max(4, Math.min(x, window.innerWidth - w - 4))}px`; cmenu.style.top = `${Math.max(4, Math.min(y, window.innerHeight - h - 4))}px`;
    ctx = Object.fromEntries(items.filter((it) => it.k).map((it) => [it.k, it.run]));
  }
  function hideCtx() { if (cmenu.hidden) return; cmenu.hidden = true; cmenu.innerHTML = ''; ctx = null; }
  cmenu.addEventListener('click', (e) => { const b = e.target.closest('[data-cx]'); if (!b || !ctx) return; e.stopPropagation(); const fn = ctx[b.dataset.cx]; hideCtx(); fn?.(); });
  stage.addEventListener('contextmenu', (e) => {
    if (!ch) return;
    e.preventDefault(); e.stopPropagation(); closeFly();
    const s = stage.getBoundingClientRect(), R = paneRect(), x = e.clientX - s.left, y = e.clientY - s.top;
    const paneEls = ch.panes().map((p) => p.getHTMLElement().getBoundingClientRect()), lastBottom = paneEls[paneEls.length - 1].bottom - s.top;
    const onPrice = x > R.x + R.w || x < R.x, onTime = y > lastBottom;
    if (onTime) { showCtx(e.clientX, e.clientY, timeItems()); return; }
    if (onPrice) { showCtx(e.clientX, e.clientY, priceItems()); return; }
    const cx = x - R.x, cy = y - R.y, h = cy >= 0 && cy <= R.h ? hitAt(cx, cy) : null;
    if (h) { sel = h.d; dirty(); showCtx(e.clientX, e.clientY, drawItems(h.d)); return; }
    const pt = cy >= 0 && cy <= R.h ? toPt(cx, cy, 0) : null;
    showCtx(e.clientX, e.clientY, chartItems(pt));
  }, true);
  const modeItems = () => [
    { k: 'reg', t: 'Regular', on: S.mode === 0 && !S.cmp.length, run: () => setMode(0) },
    { k: 'pct', t: 'Percent', kb: 'Alt + P', on: S.mode === 2 || (S.cmp.length > 0 && S.mode < 2), run: () => setMode(2) },
    { k: 'idx', t: 'Indexed to 100', on: S.mode === 3, run: () => setMode(3) },
    { k: 'log', t: 'Logarithmic', kb: 'Alt + L', on: S.mode === 1 && !S.cmp.length, run: () => setMode(1) }];
  function priceItems() {
    let auto = true; try { auto = main.priceScale().options().autoScale; } catch { /* none */ }
    return [{ k: 'auto', t: 'Auto (fits data to screen)', on: auto, run: () => { main.priceScale().applyOptions({ autoScale: true }); } },
      { k: 'inv', t: 'Invert scale', kb: 'Alt + I', on: !!S.invert, run: () => { S.invert = !S.invert; persist(); applyMode(); dirty(); } }, '-',
      ...modeItems(), '-',
      { k: 'side', t: C.left ? 'Move scale to right' : 'Move scale to left', run: () => { C.left = !C.left; persist(); build(); } },
      { h: 'Labels' },
      { k: 'lbl', t: 'Symbol last value', on: !!C.lastLbl, run: () => { C.lastLbl = !C.lastLbl; persist(); build(); } },
      { k: 'ilbl', t: 'Indicators last value', on: !!C.indLbl, run: () => { C.indLbl = !C.indLbl; persist(); build(); } },
      { h: 'Lines' },
      { k: 'pl', t: 'Symbol last price line', on: !!C.lastLine, run: () => { C.lastLine = !C.lastLine; persist(); build(); } },
      { k: 'hl', t: 'High and low (of the bars on screen)', on: !!C.hiLo, run: () => { C.hiLo = !C.hiLo; persist(); onRange(); } }, '-',
      { k: 'more', t: 'More settings…', run: () => chartSettings('scales') }];
  }
  function timeItems() {
    return [{ h: 'Time zone' }, ...[['IST', '(UTC+5:30) Kolkata'], ['EXCH', 'Exchange (NSE, Kolkata)'], ['UTC', 'UTC']].map(([k, t]) => ({ k: `tz${k}`, t, on: C.tz === k, run: () => { C.tz = k; persist(); tick(); } })), '-',
      { k: 'dow', t: 'Day of week on labels', on: !!C.dow, run: () => { C.dow = !C.dow; persist(); build(); } },
      { k: 'sb', t: 'Session breaks (intraday charts only)', dis: true }, '-',
      { k: 'more', t: 'More settings…', run: () => chartSettings('scales') }];
  }
  function chartItems(pt) {
    const items = [{ k: 'reset', t: 'Reset chart view', kb: 'Alt + R', run: resetView }];
    if (pt) items.push({ k: 'copy', t: `Copy price ${f2(pt.p)}`, run: () => { navigator.clipboard?.writeText(String(+pt.p.toFixed(2))); toast(`Copied ${f2(pt.p)}`); } });
    items.push('-', { k: 'ind', t: `Add indicator on ${sym}…`, run: indDialog }, { k: 'cmp', t: 'Compare or add symbol…', run: cmpDialog });
    if (pt) items.push({ k: 'note', t: `Add text note for ${sym}`, kb: 'Alt + N', run: () => { record(); const d = newDraw('text', [pt]); d.t = 'Note'; draws.push(d); sel = d; commit(); editSel(true); } });
    if (opt.onWatch) items.push({ k: 'watch', t: `Add ${sym} to watchlist`, run: () => opt.onWatch(sym) });
    items.push('-',
      { k: 'hide', t: S.hide ? 'Show drawings' : 'Hide drawings', run: () => hideOpt('draw') },
      { k: 'lock', t: S.lock ? 'Unlock drawings' : 'Lock drawings', run: () => { S.lock = !S.lock; sel = null; persist(); paintBars(); dirty(); } },
      { k: 'rmd', t: `Remove ${draws.length} drawing${draws.length === 1 ? '' : 's'}`, dis: !draws.length, run: () => clearOpt('draw') },
      { k: 'rmi', t: `Remove ${S.inds.length} indicator${S.inds.length === 1 ? '' : 's'}`, dis: !S.inds.length, run: () => clearOpt('ind') }, '-',
      { k: 'tree', t: 'Object tree and data window', run: () => toggleTree(true) },
      { k: 'goto', t: 'Go to…', kb: 'Alt + G', run: gotoDialog },
      { k: 'csv', t: 'Export chart data (CSV)', run: exportCsv },
      { k: 'shot', t: 'Take a snapshot', run: shot }, '-',
      { k: 'set', t: 'Settings…', run: () => chartSettings() });
    return items;
  }
  function drawItems(d) {
    return [{ h: DT[d.k]?.n || 'Drawing' },
      { k: 'edit', t: 'Settings…', run: editSel },
      { k: 'clone', t: 'Clone', kb: 'Ctrl + drag', run: () => { record(); const c = JSON.parse(JSON.stringify(d)); c.id = uid(); c.pts = c.pts.map((q) => ({ d: dateOf(idxOf(q.d) + 3), p: q.p })); draws.push(c); sel = c; commit(); } },
      { k: 'front', t: 'Bring to front', run: () => { record(); draws = draws.filter((x) => x !== d).concat([d]); commit(); } },
      { k: 'back', t: 'Send to back', run: () => { record(); draws = [d].concat(draws.filter((x) => x !== d)); commit(); } },
      { k: 'hid', t: 'Hide', run: () => { record(); d.h = true; sel = null; commit(); } }, '-',
      { k: 'del', t: 'Remove', kb: 'Del', run: delSel }];
  }
  function setMode(m) { S.mode = m; if (m < 2 && S.cmp.length) toast('Comparing keeps the percent scale; remove the compared symbols to change it'); persist(); applyMode(); paintBars(); dirty(); }

  /* ---------------- Go to (Alt+G): a date, or a custom range ---------------- */
  function gotoDialog() {
    const last = bars[bars.length - 1].t, first = bars[0].t;
    openModal(`<div class="pc-dh"><h3>Go to</h3><button data-m="close" title="Close">${svg('M6 6l12 12M18 6L6 18')}</button></div>
      <div class="pc-tabs"><button data-m="tdate" class="on">Date</button><button data-m="trange">Custom range</button></div>
      <div data-pane="date"><label class="pc-f"><span>Date</span><input type="date" data-g="d" min="${first}" max="${last}" value="${last}"></label></div>
      <div data-pane="range" hidden><label class="pc-f"><span>From</span><input type="date" data-g="a" min="${first}" max="${last}" value="${dateOf(Math.max(0, bars.length - 120))}"></label><label class="pc-f"><span>To</span><input type="date" data-g="b" min="${first}" max="${last}" value="${last}"></label></div>
      <p class="pc-mut pc-fine">Prices on this chart start ${esc(fmtDate(first, C.dfmt))}.</p>
      <div class="pc-btns"><span class="pc-grow"></span><button data-m="close">Cancel</button><button data-m="go" class="pc-ok">Go to</button></div>`, (m, act) => {
      if (act === 'tdate' || act === 'trange') { m.querySelectorAll('.pc-tabs button').forEach((b) => b.classList.toggle('on', b.dataset.m === act)); m.querySelector('[data-pane="date"]').hidden = act !== 'tdate'; m.querySelector('[data-pane="range"]').hidden = act !== 'trange'; return; }
      if (act === 'go') {
        const ts = ch.timeScale(), r = ts.getVisibleLogicalRange(), w = r ? r.to - r.from : 120;
        if (!m.querySelector('[data-pane="range"]').hidden) { const a = idxOf(m.querySelector('[data-g="a"]').value || first), b = idxOf(m.querySelector('[data-g="b"]').value || last); if (b > a) ts.setVisibleLogicalRange({ from: a - 0.5, to: b + 0.5 }); }
        else { const i = idxOf(m.querySelector('[data-g="d"]').value || last); ts.setVisibleLogicalRange({ from: i - w / 2, to: i + w / 2 }); goMark = bars[Math.min(i, bars.length - 1)]?.t; dirty(); setTimeout(() => { goMark = null; dirty(); }, 2500); }
        return true;
      }
    });
  }
  let goMark = null;

  /* ---------------- Object tree and data window (right panel) ---------------- */
  let treeTab = 'tree';
  function toggleTree(on = !treeOn) { treeOn = on; tree.hidden = !on; root.querySelector('[data-pc="tree"]')?.classList.toggle('on', on); if (on) paintTree(); }
  function paintTree() {
    if (!treeOn) return;
    const i = lastIdx >= 0 ? lastIdx : bars.length - 1, b = view[i], pb = view[i - 1];
    let body = '';
    if (treeTab === 'tree') {
      const row = (attr, name, sub, hidden, extraBtn = '') => `<div class="pc-trow ${hidden ? 'pc-off' : ''}" ${attr}><span class="pc-tn">${esc(name)}${sub ? ` <span class="pc-mut">${esc(sub)}</span>` : ''}</span>${extraBtn}<button data-tr="eye" title="${hidden ? 'Show' : 'Hide'}">${svg(hidden ? 'M3 3l18 18M2 12s4-6 10-6 10 6 10 6' : 'M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12zM12 10a2 2 0 1 0 0 4a2 2 0 1 0 0-4', 14)}</button><button data-tr="del" title="Remove">${svg('M6 6l12 12M18 6L6 18', 14)}</button></div>`;
      body = `<p class="pc-fh">MAIN CHART</p><div class="pc-trow"><span class="pc-tn"><b>${esc(sym)}</b> <span class="pc-mut">${TFN[S.tf][0]} · ${esc((TYPES.find((t) => t[0] === S.type) || TYPES[1])[1])}</span></span></div>`
        + S.cmp.map((c) => row(`data-tc="${esc(c.s)}"`, c.s, 'compare', c.hidden)).join('')
        + (S.inds.length ? `<p class="pc-fh">INDICATORS</p>${S.inds.map((it) => row(`data-tu="${it.u}"`, IND[it.id]?.short || IND[it.id]?.name || it.id, Object.values({ ...defInputs(it.id), ...it.inp }).filter((v) => typeof v === 'number').join(' '), it.hidden)).join('')}` : '')
        + `<p class="pc-fh">DRAWINGS (${draws.length})</p>${draws.length ? draws.map((d) => row(`data-td="${d.id}"`, DT[d.k]?.n || d.k, d.pts?.[0]?.d ? fmtDate(d.pts[0].d, C.dfmt) : '', d.h)).join('') : '<p class="pc-mut pc-fine" style="padding:0 12px">No drawings on this stock yet.</p>'}`;
    } else {
      const chg = pb ? b.c - pb.c : 0;
      const kv = (k, v, c = '') => `<div class="pc-dw"><span class="pc-mut">${esc(k)}</span><span ${c ? `style="color:${c}"` : ''}>${v}</span></div>`;
      body = `<p class="pc-fh">${esc(fmtDate(b.t, C.dfmt, S.tf === 'D'))}</p>${kv('Open', f2(b.o))}${kv('High', f2(b.h))}${kv('Low', f2(b.l))}${kv('Close', f2(b.c))}${kv('Change', `${chg >= 0 ? '+' : ''}${f2(chg)} (${pb ? ((100 * chg) / pb.c).toFixed(2) : '0.00'}%)`, chg >= 0 ? S.up : S.dn)}${kv('Volume', fv(bars[i]?.v))}`
        + S.cmp.map((c) => { const d = cmpSer[c.s]?.dataByIndex?.(i); return kv(c.s, d?.value != null ? f2(d.value) : ''); }).join('')
        + series.map(({ it, def, out }) => (def.kind === 'vp' ? '' : `<p class="pc-fh">${esc((def.short || def.name).toUpperCase())}</p>${def.plots.map((pl) => kv(pl.name, out[pl.k]?.[i] == null ? '' : fnum(out[pl.k][i]), sty(it, pl).c)).join('')}`)).join('');
    }
    tree.innerHTML = `<div class="pc-tdh"><div class="pc-tabs"><button data-tt="tree" class="${treeTab === 'tree' ? 'on' : ''}">Object tree</button><button data-tt="data" class="${treeTab === 'data' ? 'on' : ''}">Data window</button></div><button data-tr="close" title="Close">${svg('M6 6l12 12M18 6L6 18', 16)}</button></div><div class="pc-tbody">${body}</div>`;
  }
  tree.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.tt) { treeTab = b.dataset.tt; paintTree(); return; }
    if (b.dataset.tr === 'close') { toggleTree(false); return; }
    const r = b.closest('.pc-trow'); if (!r) return;
    const act = b.dataset.tr;
    if (r.dataset.tu) { const it = S.inds.find((x) => x.u === r.dataset.tu); if (!it) return; if (act === 'eye') it.hidden = !it.hidden; else S.inds = S.inds.filter((x) => x !== it); persist(); build(); }
    else if (r.dataset.tc) { const c = S.cmp.find((x) => x.s === r.dataset.tc); if (!c) return; if (act === 'eye') c.hidden = !c.hidden; else S.cmp = S.cmp.filter((x) => x !== c); persist(); build(); }
    else if (r.dataset.td) { const d = draws.find((x) => x.id === r.dataset.td); if (!d) return; record(); if (act === 'eye') d.h = !d.h; else { draws = draws.filter((x) => x !== d); if (sel === d) sel = null; } commit(); }
    paintTree();
  });

  /* ---------------- Bar replay on daily bars: pick a day, the later bars are hidden, play them one by one ---------------- */
  function replayStart() { if (S.tf !== 'D') { S.tf = 'D'; persist(); build(false); } replay = { pick: true, play: false, speed: 1000, t: 0 }; root.classList.add('pc-rpick'); paintReplay(); toast('Click the day to start the replay from'); }
  function replayPick(lg) { const i = Math.max(5, Math.min(bars.length - 2, Math.round(lg))); cut = bars[i].t; replay.pick = false; root.classList.remove('pc-rpick'); build(); paintReplay(); }
  function replayStep() { const k = daily.findIndex((x) => x.t > cut); if (k < 0) { replayStop(); toast('Replay reached the latest bar'); return; } cut = daily[k].t; build(); paintReplay(); }
  function replayPlay(on) { replay.play = on; clearInterval(replay.t); if (on) replay.t = setInterval(replayStep, replay.speed); paintReplay(); }
  function replayStop() { if (!replay) return; clearInterval(replay.t); replay = null; cut = null; root.classList.remove('pc-rpick'); build(); paintReplay(); }
  function paintReplay() {
    root.querySelector('[data-pc="replay"]')?.classList.toggle('on', !!replay);
    rpBar.hidden = !replay;
    if (!replay) { rpBar.innerHTML = ''; return; }
    rpBar.innerHTML = replay.pick ? `<span class="pc-mut">Click a bar to start from it</span><button data-rp="stop" title="Exit replay">${svg('M6 6l12 12M18 6L6 18', 16)}</button>`
      : `<span class="pc-mut">${esc(fmtDate(cut, C.dfmt, true))}</span><button data-rp="pick" title="Select a new start bar">${svg('M5 5v14M9 6l10 6-10 6z', 16)}</button><button data-rp="${replay.play ? 'pause' : 'play'}" title="${replay.play ? 'Pause' : 'Play'}">${svg(replay.play ? 'M8 5v14M16 5v14' : 'M7 5l12 7-12 7z', 16)}</button><button data-rp="step" title="Forward one bar (Shift + right arrow)">${svg('M5 5l9 7-9 7zM17 5v14', 16)}</button><select data-rp="speed" title="Speed">${[[1000, '1x'], [500, '2x'], [250, '4x'], [100, '10x']].map(([v, l]) => `<option value="${v}" ${replay.speed === v ? 'selected' : ''}>${l}</option>`).join('')}</select><button data-rp="stop" class="pc-wide" title="Back to the latest bar">Jump to real-time</button>`;
  }
  rpBar.addEventListener('click', (e) => { const b = e.target.closest('[data-rp]'); if (!b || b.tagName === 'SELECT') return; const a = b.dataset.rp; if (a === 'stop') replayStop(); else if (a === 'play') replayPlay(true); else if (a === 'pause') replayPlay(false); else if (a === 'step') replayStep(); else if (a === 'pick') { replayPlay(false); replay.pick = true; root.classList.add('pc-rpick'); paintReplay(); } });
  rpBar.addEventListener('change', (e) => { if (e.target.dataset.rp === 'speed') { replay.speed = +e.target.value; if (replay.play) replayPlay(true); } });

  /* ---------------- indicator templates (TradingView: one on the free plan, unlimited on paid; here unlimited) ---------------- */
  const tplAll = () => load(ITPL, {});
  function tplSave(name) { const a = tplAll(); a[name] = S.inds.map(({ id, inp, sty: st, hidden }) => ({ id, inp, sty: st, hidden })); save(ITPL, a); }
  function tplApply(name) { const t = tplAll()[name]; if (!t) return; S.inds = t.map((x) => ({ ...JSON.parse(JSON.stringify(x)), u: uid() })); persist(); build(); }
  function tplDel(name) { const a = tplAll(); delete a[name]; save(ITPL, a); }

  /* ---------------- legend (TradingView: symbol line, OHLC + change, then one row per indicator) ---------------- */
  function legend(i) {
    if (!view.length) return;
    if (i < 0 || i >= view.length) i = view.length - 1;
    lastIdx = i;
    const b = view[i], pb = view[i - 1], chg = pb ? b.c - pb.c : 0, pc = pb ? (100 * chg) / pb.c : 0;
    const col = chg >= 0 ? S.up : S.dn, prec = C.prec === 'def' ? 2 : +C.prec, p2 = (v) => f2(v, prec);
    const T = theme();
    const L = view[view.length - 1], LP = view[view.length - 2], dch = LP ? L.c - LP.c : 0;
    const main1 = [C.title ? `<b>${esc(C.titleMode === 'name' && opt.name ? opt.name : sym)}</b><span class="pc-mut">· ${TFN[S.tf][0]} · NSE${cut ? ' · Replay' : ''}</span>` : '',
      C.vals ? `<span class="pc-ohlc" style="--c:${col}">O<i>${p2(b.o)}</i> H<i>${p2(b.h)}</i> L<i>${p2(b.l)}</i> C<i>${p2(b.c)}</i>${C.chgVals ? ` <i>${chg >= 0 ? '+' : ''}${p2(chg)} (${pc >= 0 ? '+' : ''}${pc.toFixed(2)}%)</i>` : ''}</span>` : (C.chgVals ? `<span class="pc-ohlc" style="--c:${col}"><i>${chg >= 0 ? '+' : ''}${p2(chg)} (${pc >= 0 ? '+' : ''}${pc.toFixed(2)}%)</i></span>` : ''),
      C.volSL ? `<span class="pc-ohlc">Vol <i>${fv(b.v)}</i></span>` : '',
      C.dayChg && LP ? `<span class="pc-ohlc" style="--c:${dch >= 0 ? S.up : S.dn}">Last day <i>${dch >= 0 ? '+' : ''}${p2(dch)} (${((100 * dch) / LP.c).toFixed(2)}%)</i></span>` : ''].join(' ');
    const rows = [`<div class="pc-lg pc-lg-main">${main1}</div>`];
    S.cmp.forEach((c, k) => {
      const s2 = cmpSer[c.s], d = s2?.dataByIndex?.(i), v = d?.value;
      rows.push(`<div class="pc-lg ${c.hidden ? 'pc-off' : ''}" data-cs="${esc(c.s)}"><span class="pc-nm"><span class="pc-dot" style="background:${c.c || PAL[k % PAL.length]}"></span>${esc(c.s)}</span> ${v != null ? `<i style="color:${c.c || PAL[k % PAL.length]}">${p2(v)}</i>` : ''}
        <span class="pc-lgb"><button data-cm="eye" title="${c.hidden ? 'Show' : 'Hide'}">${svg(c.hidden ? 'M3 3l18 18M2 12s4-6 10-6c2 0 3.6.6 5 1.4M22 12s-4 6-10 6c-2 0-3.6-.6-5-1.4' : 'M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12zM12 10a2 2 0 1 0 0 4a2 2 0 1 0 0-4', 15)}</button><button data-cm="del" title="Remove">${svg('M6 6l12 12M18 6L6 18', 15)}</button></span></div>`);
    });
    const byPane = {};
    series.forEach((x) => {
      const { it, def, out } = x;
      const inp = { ...defInputs(it.id), ...it.inp };
      const args = C.iInputs ? def.inputs.filter(([k]) => k !== 'src' && k !== 'div' && k !== 'ty').map(([k]) => inp[k]).join(' ') : '';
      let vals = '';
      if (C.iValues) {
        if (def.kind === 'vol') vals = `<i style="color:${alpha(chg >= 0 ? S.up : S.dn, 1)}">${fv(bars[i]?.v)}</i>${inp.ma > 0 ? ` <i style="color:${sty(it, def.plots[0]).c}">${fv(out.ma[i])}</i>` : ''}`;
        else vals = def.plots.map((pl) => (out[pl.k]?.[i] == null ? '' : `<i style="color:${sty(it, pl).c}">${fnum(out[pl.k][i])}</i>`)).join(' ');
      }
      const nm = C.iTitles ? esc(def.kind === 'vol' ? 'Vol' : def.kind === 'on' ? `${inp.ty || 'EMA'} on ${it.onName || ''}` : def.short || def.name) : '';
      const row = `<div class="pc-lg ${it.hidden ? 'pc-off' : ''}" data-u="${it.u}"><span class="pc-nm">${nm}${args ? ` <span class="pc-mut">${esc(args)}</span>` : ''}</span> ${vals}
        <span class="pc-lgb"><button data-lg="eye" title="${it.hidden ? 'Show' : 'Hide'}">${svg(it.hidden ? 'M3 3l18 18M10.6 6.1A9.8 9.8 0 0 1 12 6c6 0 10 6 10 6a17 17 0 0 1-3.2 3.7M6.6 6.6A17 17 0 0 0 2 12s4 6 10 6a9.6 9.6 0 0 0 5.4-1.6' : 'M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12zM12 10a2 2 0 1 0 0 4a2 2 0 1 0 0-4', 15)}</button>${def.inputs.length || def.plots.length ? `<button data-lg="set" title="Settings">${svg('M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M14 4v4M8 10v4M16 16v4', 15)}</button>` : ''}<button data-lg="del" title="Remove">${svg('M6 6l12 12M18 6L6 18', 15)}</button><button data-lg="more" title="More options">${svg('M6 12h.01M12 12h.01M18 12h.01', 15)}</button></span></div>`;
      (byPane[x.pane] ||= []).push(row);
    });
    const p0 = byPane[0] || [];
    if (p0.length && !S.legOff) p0.forEach((r) => rows.push(r));
    if (p0.length) rows.push(`<div class="pc-lg pc-fold"><button data-lg="fold" title="${S.legOff ? 'Show indicator legend' : 'Hide indicator legend'}">${svg(S.legOff ? 'M6 9l6 6 6-6' : 'M6 15l6-6 6 6', 14)}${S.legOff ? `<span>${p0.length}</span>` : ''}</button></div>`);
    const bgc = C.iBg ? ' pc-lgbg' : '';
    let html = `<div class="pc-legblk${bgc}" style="top:6px;left:${scW('left')}px">${rows.join('')}</div>`;
    const ps = ch.panes(), top0 = box.getBoundingClientRect().top;
    ps.slice(1).forEach((p, k) => { const e = p.getHTMLElement(); if (!e || !byPane[k + 1]) return; html += `<div class="pc-legblk${bgc}" style="top:${Math.round(e.getBoundingClientRect().top - top0 + 4)}px;left:${scW('left')}px">${byPane[k + 1].join('')}</div>`; });
    legs.innerHTML = html;
    legs.style.color = T.text;
  }
  function onMove(p) {
    if (opt.onCross && Date.now() > (me.qT || 0)) opt.onCross(p?.time && p.point ? p.time : null, me);
    if (!p || p.logical == null || p.logical < 0 || p.logical >= view.length) legend(-1);
    else { const i = Math.round(p.logical); if (i !== lastIdx) legend(i); }
    if (placing && !free && p?.point) { const q = toPt(p.point.x, p.point.y); if (q) { placing.pts[placing.pts.length - 1] = q; dirty(); } }
  }

  /* ---------------- drawings: our own layer over the price pane ---------------- */
  const scW = (id) => { try { return ch.options()[id === 'left' ? 'leftPriceScale' : 'rightPriceScale'].visible ? ch.priceScale(id).width() : 0; } catch { return 0; } };
  const priceW = () => scW('right') + scW('left');
  const paneRect = () => { const e = ch.panes()[0].getHTMLElement(); const r = e.getBoundingClientRect(), s = stage.getBoundingClientRect(), lw = scW('left'); return { x: r.left - s.left + lw, y: r.top - s.top, w: r.width - priceW(), h: r.height }; };
  const idxOf = (d) => { let lo = 0, hi = bars.length - 1; if (d > bars[hi].t) return hi + Math.round((Date.parse(d) - Date.parse(bars[hi].t)) / 86400000 / CAL[S.tf]); if (d <= bars[0].t) return 0; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (bars[m].t <= d) lo = m; else hi = m - 1; } return lo; };
  const dateOf = (l) => { const i = Math.round(l), n = bars.length; if (i < n) return bars[Math.max(0, i)].t; return new Date(Date.parse(bars[n - 1].t) + (i - n + 1) * CAL[S.tf] * 86400000).toISOString().slice(0, 10); };
  // magnet: 1 weak (snaps only near a bar's open / high / low / close), 2 strong (always snaps)
  function toPt(x, y, mag = S.magnet) {
    const lg = ch.timeScale().coordinateToLogical(x); let p = main.coordinateToPrice(y);
    if (lg == null || p == null) return null;
    const i = Math.round(lg);
    if (mag && view[i]) { const b = view[i], v = [b.o, b.h, b.l, b.c].reduce((m, q) => (Math.abs(q - p) < Math.abs(m - p) ? q : m), b.c), yy = main.priceToCoordinate(v); if (mag === 2 || (yy != null && Math.abs(yy - y) < 30)) p = v; }
    return { d: dateOf(lg), p };
  }
  const X = (pt) => ch.timeScale().logicalToCoordinate(idxOf(pt.d));
  const Y = (pt) => main.priceToCoordinate(pt.p);
  const kit = drawKit({ X, Y, xi: (i) => ch.timeScale().logicalToCoordinate(i), yp: (p) => main.priceToCoordinate(p), idxOf, bars: () => bars, f2, fv, alpha, theme, dirty: () => dirty() });
  function dirty() { sig = ''; }
  function loop() {
    if (me.dead || !root.isConnected) { cleanup(); return; }
    raf = requestAnimationFrame(loop);
    if (!ch) return;
    const r = ch.timeScale().getVisibleLogicalRange();
    const s = `${r?.from}|${r?.to}|${main.priceToCoordinate(view[view.length - 1].c)}|${main.priceToCoordinate(view[0].c)}|${stage.clientWidth}|${stage.clientHeight}|${ch.panes()[0].getHeight()}`;
    if (s !== sig) { sig = s; paint(); }
  }
  function paint() {
    const R = paneRect(), dpr = window.devicePixelRatio || 1;
    cv.style.left = R.x + 'px'; cv.style.top = R.y + 'px'; cv.style.width = R.w + 'px'; cv.style.height = R.h + 'px';
    if (cv.width !== Math.round(R.w * dpr) || cv.height !== Math.round(R.h * dpr)) { cv.width = Math.round(R.w * dpr); cv.height = Math.round(R.h * dpr); }
    const g = cv.getContext('2d');
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, R.w, R.h);
    if (['pnf', 'volc', 'renko'].includes(S.type)) paintType(g, R);
    if (vpIt && !vpIt.hidden) drawVP(g, R);
    if (goMark) { const gx = ch.timeScale().logicalToCoordinate(idxOf(goMark)); if (gx != null) { g.save(); g.fillStyle = alpha('#2962FF', 0.18); g.fillRect(gx - 4, 0, 8, R.h); g.restore(); } }
    if (!S.hide) draws.forEach((d) => kit.render(g, d, R, d === sel));
    if (placing) kit.render(g, placing, R, !free);
    if (tmp) kit.render(g, tmp, R, false);
    if (zoomBox) { g.save(); g.fillStyle = alpha('#2962FF', 0.12); g.strokeStyle = '#2962FF'; g.setLineDash([4, 4]); const x = Math.min(zoomBox.x0, zoomBox.x), w = Math.abs(zoomBox.x - zoomBox.x0); g.fillRect(x, 0, w, R.h); g.strokeRect(x, 0, w, R.h); g.restore(); }
  }
  // Volume candles (width by volume), Point & figure X / O boxes, and the joins between Renko bricks made on one day
  function paintType(g, R) {
    const ts = ch.timeScale(), r = ts.getVisibleLogicalRange(); if (!r || !view.length) return;
    const i0 = Math.max(0, Math.floor(r.from)), i1 = Math.min(view.length - 1, Math.ceil(r.to)), x0 = ts.logicalToCoordinate(i0), x1 = ts.logicalToCoordinate(i0 + 1), sp = x0 != null && x1 != null ? Math.abs(x1 - x0) : 6;
    const yp = (p) => main.priceToCoordinate(p), T = theme();
    g.save();
    if (S.type === 'volc') {
      let mx = 0; for (let i = i0; i <= i1; i++) mx = Math.max(mx, view[i].v || 0);
      for (let i = i0; i <= i1; i++) {
        const b = view[i], x = ts.logicalToCoordinate(i), yo = yp(b.o), yc = yp(b.c), yh = yp(b.h), yl = yp(b.l); if (x == null || yo == null) continue;
        const col = b.c >= b.o ? S.up : S.dn, w = Math.max(1, sp * 0.9 * (mx ? Math.max(0.08, (b.v || 0) / mx) : 0.6));
        g.strokeStyle = col; g.fillStyle = col; g.beginPath(); g.moveTo(Math.round(x) + 0.5, yh); g.lineTo(Math.round(x) + 0.5, yl); g.stroke();
        g.fillRect(x - w / 2, Math.min(yo, yc), w, Math.max(1, Math.abs(yc - yo)));
      }
    } else if (S.type === 'pnf') {
      const bx = bars.box || 1, w = Math.max(3, sp * 0.8);
      g.lineWidth = Math.max(1, Math.min(2, sp / 10));
      for (let i = i0; i <= i1; i++) {
        const q = view[i], x = ts.logicalToCoordinate(i); if (x == null) continue;
        const n = Math.round((q.hi - q.lo) / bx);
        g.strokeStyle = q.dir > 0 ? S.up : S.dn;
        for (let k = 0; k < Math.min(n, 400); k++) {
          const ya = yp(q.lo + k * bx), yb = yp(q.lo + (k + 1) * bx); if (ya == null || yb == null) continue;
          const top = Math.min(ya, yb) + 1, h = Math.max(2, Math.abs(yb - ya) - 2);
          g.beginPath();
          if (q.dir > 0) { g.moveTo(x - w / 2, top); g.lineTo(x + w / 2, top + h); g.moveTo(x + w / 2, top); g.lineTo(x - w / 2, top + h); }
          else g.ellipse(x, top + h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
          g.stroke();
        }
      }
    } else if (S.type === 'renko') {
      const w = Math.max(2, sp * 0.8); g.strokeStyle = T.bg; g.lineWidth = 1;
      for (let i = i0; i <= i1; i++) {
        const q = view[i]; if (!(q.n > 1)) continue;
        const x = ts.logicalToCoordinate(i); if (x == null) continue;
        for (let k = 1; k < q.n; k++) { const y = yp(q.o + Math.sign(q.c - q.o) * k * q.bx); if (y == null) continue; g.beginPath(); g.moveTo(x - w / 2, Math.round(y) + 0.5); g.lineTo(x + w / 2, Math.round(y) + 0.5); g.stroke(); }
      }
    }
    g.restore();
  }
  // which drawing is under the pointer (x, y on the drawing canvas): last drawn first
  function hitAt(x, y) { if (S.hide) return null; for (let i = draws.length - 1; i >= 0; i--) { const h = kit.hit(draws[i], x, y); if (h) return { d: draws[i], ...h }; } return null; }
  const newDraw = (k, pts) => ({ id: uid(), k, pts, c: defColor(k), w: defWidth(k), ...(DT[k].txt ? { t: DT[k].t0 || 'Text', fs: 14 } : {}) });
  // long / short position: entry where clicked, stop 3% away, target twice as far, about a sixth of the screen wide
  function setupPos(d, pt) {
    const r = ch.timeScale().getVisibleLogicalRange(), wbars = Math.max(8, Math.round(((r?.to ?? 60) - (r?.from ?? 0)) / 6));
    const end = dateOf(idxOf(pt.d) + wbars), dir = d.k === 'long' ? 1 : -1, st = pt.p * 0.03;
    d.pts = [pt, { d: end, p: pt.p + dir * 2 * st }, { d: end, p: pt.p - dir * st }];
  }
  const snap = () => JSON.stringify(draws);
  function record() { undo.push(snap()); if (undo.length > 60) undo.shift(); redo.length = 0; }
  function commit() { persistDraw(); dirty(); }
  let eat = false, lpT = 0;
  function finish() {
    const d = placing; placing = null; free = false;
    if (!d) return;
    if (d.k === 'ruler') { tmp = d; if (!S.keep) setTool(S.cur); dirty(); return; }
    if ((d.k === 'brush' || d.k === 'hl') && d.pts.length < 2) { dirty(); return; }
    record(); draws.push(d); sel = d; commit();
    if (!S.keep) setTool(S.cur); else dirty();
    if (DT[d.k].txt) editSel(true);
    if (d.k === 'image') pickImage(d);
  }
  // Image tool: the picture is shrunk to 480 px and kept inside the drawing (this browser only, like every drawing)
  function pickImage(d) {
    const f = document.createElement('input'); f.type = 'file'; f.accept = 'image/*';
    f.onchange = () => {
      const file = f.files?.[0]; if (!file) return;
      const rd = new FileReader();
      rd.onload = () => { const im = new Image(); im.onload = () => { const k = Math.min(1, 480 / Math.max(im.width, im.height)), c2 = document.createElement('canvas'); c2.width = Math.round(im.width * k); c2.height = Math.round(im.height * k); c2.getContext('2d').drawImage(im, 0, 0, c2.width, c2.height); record(); d.img = c2.toDataURL('image/jpeg', 0.85); commit(); }; im.src = rd.result; };
      rd.readAsDataURL(file);
    };
    f.click();
  }
  function onDown(e) {
    eat = false;
    if (e.button !== 0) return;
    const s = stage.getBoundingClientRect(), x = e.clientX - s.left, y = e.clientY - s.top, R = paneRect();
    if (x < R.x || x > R.x + R.w || y < R.y || y > R.y + R.h) return;         // only the price pane takes drawings
    const cx = x - R.x, cy = y - R.y;
    if (replay?.pick) { e.stopPropagation(); e.preventDefault(); eat = true; const lg = ch.timeScale().coordinateToLogical(cx); if (lg != null) replayPick(lg); return; }
    if (tmp && !placing) { tmp = null; dirty(); }
    let t = tool;
    if (idle() && e.shiftKey && !placing) t = 'ruler';                          // TradingView: shift + click measures
    const T = DT[t], take = () => { e.stopPropagation(); e.preventDefault(); eat = true; };
    if (t === 'eraser') { const h = hitAt(cx, cy); if (h && !S.lock) { take(); record(); draws = draws.filter((d) => d !== h.d); sel = null; commit(); } return; }
    if (T.p === 'zoom') { take(); zoomBox = { x0: cx, x: cx }; dirty(); return; }
    if (T.p !== 'cur') {
      take();
      const pt = toPt(cx, cy);
      if (!pt) return;
      if (T.p === 'free') { placing = newDraw(t, [pt]); free = true; dirty(); return; }
      if (placing) {
        placing.pts[placing.pts.length - 1] = pt;
        if (placing.pts.length >= (T.p === 'multi' ? Infinity : T.p)) finish(); else { placing.pts.push({ ...pt }); dirty(); }
        return;
      }
      if (T.p === 1) { placing = newDraw(t, [pt]); if (t === 'long' || t === 'short') setupPos(placing, pt); finish(); return; }
      placing = newDraw(t, [pt, { ...pt }]); dirty(); return;
    }
    if (S.vtip && e.pointerType === 'touch') { clearTimeout(lpT); lpT = setTimeout(() => { const b2 = view[Math.round(ch.timeScale().coordinateToLogical(cx) ?? -1)]; if (b2) toast(`${b2.t}  O ${f2(b2.o)}  H ${f2(b2.h)}  L ${f2(b2.l)}  C ${f2(b2.c)}`); }, 550); }
    if (S.lock) { if (sel) { sel = null; dirty(); } return; }
    const h = hitAt(cx, cy);
    if (h) {
      take(); sel = h.d; record();
      drag = { h, start: toPt(cx, cy, 0), orig: JSON.stringify(h.d.pts), moved: false };
      dirty(); return;
    }
    if (sel) { sel = null; dirty(); }
  }
  function onPMove(e) {
    const s = stage.getBoundingClientRect(), R = paneRect(), cx = e.clientX - s.left - R.x, cy = e.clientY - s.top - R.y;
    if (free && placing) {
      e.stopPropagation(); e.preventDefault();
      const last = placing.pts[placing.pts.length - 1], lx = X(last), ly = Y(last);
      if (lx == null || Math.hypot(lx - cx, ly - cy) > 3) { const q = toPt(cx, cy, 0); if (q) { placing.pts.push(q); dirty(); } }
      return;
    }
    if (zoomBox) { e.stopPropagation(); e.preventDefault(); zoomBox.x = Math.max(0, Math.min(R.w, cx)); dirty(); return; }
    if (drag) {
      e.stopPropagation(); e.preventDefault();
      const now = toPt(cx, cy, drag.h.body ? 0 : S.magnet);
      if (!now || !drag.start) return;
      const d = drag.h.d;
      drag.moved = true;
      d.pts = JSON.parse(drag.orig);
      if (drag.h.body) {
        const dl = idxOf(now.d) - idxOf(drag.start.d), dp = now.p - drag.start.p;
        d.pts = d.pts.map((q) => ({ d: dateOf(idxOf(q.d) + dl), p: q.p + dp }));
      } else drag.h.set(now);
      dirty(); return;
    }
    if (idle() && !placing && e.target.closest?.('.pc-stage')) stage.style.cursor = cx >= 0 && cy >= 0 && cx <= R.w && cy <= R.h && hitAt(cx, cy) ? 'pointer' : '';
  }
  function onUp() {
    clearTimeout(lpT);
    if (free) { finish(); return; }
    if (zoomBox) {
      const a = Math.min(zoomBox.x0, zoomBox.x), b = Math.max(zoomBox.x0, zoomBox.x); zoomBox = null;
      if (b - a > 6) { const ts = ch.timeScale(), l0 = ts.coordinateToLogical(a), l1 = ts.coordinateToLogical(b); if (l0 != null && l1 != null) ts.setVisibleLogicalRange({ from: l0, to: l1 }); }
      if (!S.keep) setTool(S.cur); else dirty();
      return;
    }
    if (drag) { if (!drag.moved) undo.pop(); else commit(); drag = null; }
  }
  function setTool(t) {
    if (DT[t]?.p === 'cur' && t !== 'eraser') { S.cur = t; ch?.applyOptions({ crosshair: { vertLine: { visible: t === 'cross' || t === 'vcur' }, horzLine: { visible: t === 'cross' || t === 'hcur' } } }); }
    if (GROUP_OF[t]) S.gsel[GROUP_OF[t]] = t;
    persist();
    tool = t; placing = null; free = false; paintBars(); dirty();
  }
  function delSel() { if (!sel) return; record(); draws = draws.filter((d) => d !== sel); sel = null; commit(); }
  function editSel(fresh = false) {
    if (!sel) return;
    if (sel.k === 'image' && !fresh && !sel.img) { pickImage(sel); return; }
    const cols = ['#2962FF', '#F23645', '#089981', '#FF9800', '#9C27B0', '#787B86', '#131722', '#FFFFFF'];
    openModal(`<h3>${esc(DT[sel.k]?.n || 'Drawing')}</h3>
      <label class="pc-f"><span>Colour</span><span class="pc-sw">${cols.map((c) => `<button data-col="${c}" style="background:${c}" class="${sel.c === c ? 'on' : ''}"></button>`).join('')}</span></label>
      <label class="pc-f"><span>Line width</span><select data-k="w">${(sel.k === 'hl' ? [8, 14, 20, 28] : [1, 2, 3, 4]).map((w) => `<option ${+sel.w === w ? 'selected' : ''}>${w}</option>`).join('')}</select></label>
      ${DT[sel.k]?.txt ? `<label class="pc-f pc-ftxt"><span>Text${sel.k === 'table' ? ' <small class="pc-mut">(one row a line, | between cells)</small>' : ''}</span><textarea data-k="t" rows="${sel.k === 'table' ? 4 : 2}" maxlength="600">${esc(sel.t)}</textarea></label>${sel.k === 'image' ? '' : ''}<label class="pc-f"><span>Font size</span><select data-k="fs">${[10, 12, 14, 16, 20, 24, 28].map((v) => `<option ${+sel.fs === v ? 'selected' : ''}>${v}</option>`).join('')}</select></label>` : ''}
      <div class="pc-btns"><button data-m="delsel" class="pc-danger">Remove</button><span class="pc-grow"></span><button data-m="close">Cancel</button><button data-m="oksel" class="pc-ok">Ok</button></div>`, (m, act, el2) => {
      if (act === 'col') { m.querySelectorAll('[data-col]').forEach((b) => b.classList.toggle('on', b === el2)); return; }
      if (act === 'delsel') { delSel(); return true; }
      if (act === 'oksel') { record(); const c = m.querySelector('[data-col].on')?.dataset.col; if (c) sel.c = c; sel.w = +m.querySelector('[data-k="w"]').value; const t = m.querySelector('[data-k="t"]'); if (t) sel.t = t.value.slice(0, 600) || DT[sel.k]?.t0 || 'Text'; const fs = m.querySelector('[data-k="fs"]'); if (fs) sel.fs = +fs.value; commit(); return true; }
    });
  }

  /* ---------------- dialogs ---------------- */
  let modalAct = null;
  function openModal(html, act) { modal.innerHTML = `<div class="pc-dlg">${html}</div>`; modal.hidden = false; modalAct = act; const i = modal.querySelector('input:not([type=color])'); i?.focus(); i?.select?.(); }
  function closeModal() { modal.hidden = true; modal.innerHTML = ''; modalAct = null; root.focus(); }
  modal.addEventListener('click', (e) => {
    if (e.target === modal) { closeModal(); return; }
    const b = e.target.closest('[data-m],[data-add],[data-col],[data-cat]');
    if (!b) return;
    if (b.dataset.m === 'close') { closeModal(); return; }
    const act = b.dataset.add ? 'add' : b.dataset.col ? 'col' : b.dataset.cat ? 'cat' : b.dataset.m;
    if (modalAct && modalAct(modal, act, b) === true) closeModal();
  });
  // TradingView's 'Add custom interval': a number and a unit (days, weeks, months on our daily prices)
  function tfAddDialog() {
    openModal(`<div class="pc-dh"><h3>Add custom interval</h3><button data-m="close" title="Close">${svg('M6 6l12 12M18 6L6 18')}</button></div>
      <div class="pc-tfadd"><label class="pc-f"><span>Interval</span><span class="pc-ctl"><input type="number" class="pc-tfn" min="1" max="99" value="2" aria-label="Number"> <select class="pc-tfu" aria-label="Unit"><option value="D">days</option><option value="W">weeks</option><option value="M">months</option></select></span></label></div>
      <p class="pc-mut pc-fine">Seconds, minutes, hours and ranges need intraday prices; our chart has NSE daily closes.</p>
      <div class="pc-btns"><button data-m="close">Cancel</button><button data-m="tfok" class="pc-ok">Add</button></div>`, (m, act) => {
      if (act !== 'tfok') return;
      const n = Math.max(1, Math.min(99, parseInt(m.querySelector('.pc-tfn').value, 10) || 1)), u = m.querySelector('.pc-tfu').value, k = n === 1 ? u : `${n}${u}`;
      if (tfReg(k) && !['D', 'W', 'M', '3M', '6M', '12M'].includes(k)) save(TFC, [...new Set([...load(TFC, []), k])]);
      const F = favGet(); if (!F.tfs.includes(k)) { F.tfs.push(k); favSet(F); }
      S.tf = k; persist(); if (replay) replayStop(); build(false); opt.onTf?.(S.tf);
      return true;
    });
  }
  function indDialog(tpl = false) {
    let cat = tpl ? 'Templates' : 'All', q = '';
    const list = () => Object.entries(IND).filter(([k, d]) => k !== 'maon' && (cat === 'All' || d.cat === cat || (cat === 'Favorites' && favGet().inds.includes(k))) && (!q || `${d.name} ${d.short || ''}`.toLowerCase().includes(q)));
    const istar = (k) => { const on = favGet().inds.includes(k); return `<button class="pc-star ${on ? 'on' : ''}" data-m="ifav" data-k="${k}" title="${on ? 'Remove from favorites' : 'Add to favorites'}">${STAR(on)}</button>`; };
    const tplHtml = () => { const t = tplAll(), ks = Object.keys(t); return `<div class="pc-tplrow"><input class="pc-tplname" placeholder="Name for the indicators on the chart now" maxlength="40" aria-label="Template name"><button data-m="tsave" class="pc-ok">Save</button></div>${ks.length ? ks.map((k) => `<div class="pc-tplrow"><button data-m="tapply" data-n="${esc(k)}" class="pc-tplb"><span>${esc(k)}</span><small>${t[k].length} indicator${t[k].length === 1 ? '' : 's'}</small></button><button data-m="tdel" data-n="${esc(k)}" title="Delete">${svg('M6 6l12 12M18 6L6 18', 14)}</button></div>`).join('') : '<p class="pc-mut">No templates yet. Set up your indicators, give them a name and press Save. Applying a template replaces the indicators on the chart.</p>'}`; };
    const paint2 = () => { if (cat === 'Templates') { modal.querySelector('.pc-ilist').innerHTML = tplHtml(); modal.querySelectorAll('[data-cat]').forEach((b) => b.classList.toggle('on', b.dataset.cat === cat)); return; } modal.querySelector('.pc-ilist').innerHTML = list().map(([k, d]) => `<div class="pc-irow">${istar(k)}<button data-add="${k}"><span>${esc(d.name)}</span><small>${esc(d.cat)}${S.inds.some((x) => x.id === k) ? ' · on chart' : ''}</small></button></div>`).join('') || `<p class="pc-mut">${cat === 'Favorites' ? 'No favorite indicators yet. Press the star beside an indicator.' : 'Nothing matches.'}</p>`; modal.querySelectorAll('[data-cat]').forEach((b) => b.classList.toggle('on', b.dataset.cat === cat)); };
    openModal(`<div class="pc-dh"><h3>Indicators</h3><button data-m="close" title="Close">${svg('M6 6l12 12M18 6L6 18')}</button></div>
      <input class="pc-search" placeholder="Search" aria-label="Search indicators">
      <div class="pc-ibody"><div class="pc-cats">${['Favorites', 'All', ...CATS, 'Templates'].map((c) => `<button data-cat="${c}">${c === 'Aastra' ? 'Aastra (ours)' : c}</button>`).join('')}</div><div class="pc-ilist"></div></div>
      <p class="pc-mut pc-fine">Worked out from NSE daily prices with the standard formulas. Click to add; add the same one twice for two lengths.</p>`, (m, act, b) => {
      if (act === 'cat') { cat = b.dataset.cat; paint2(); return; }
      if (act === 'ifav') { favToggle(`ind:${b.dataset.k}`); paint2(); return; }
      if (act === 'tsave') { const n = m.querySelector('.pc-tplname').value.trim(); if (!n) { m.querySelector('.pc-tplname').focus(); return; } tplSave(n); paint2(); return; }
      if (act === 'tapply') { tplApply(b.dataset.n); return true; }
      if (act === 'tdel') { tplDel(b.dataset.n); paint2(); return; }
      if (act === 'add') { const id = b.dataset.add; if (id === 'vol' && S.inds.some((x) => x.id === 'vol')) return; S.inds.push({ u: uid(), id, inp: defInputs(id) }); persist(); build(); paint2(); }
    });
    modal.classList.add('pc-wide-dlg');
    const inp = modal.querySelector('.pc-search');
    inp.addEventListener('input', () => { q = inp.value.trim().toLowerCase(); paint2(); });
    paint2();
  }
  function setDialog(u) {
    const it = S.inds.find((x) => x.u === u), def = it && IND[it.id];
    if (!def) return;
    const inp = { ...defInputs(it.id), ...it.inp };
    const SRC = ['close', 'open', 'high', 'low', 'hl2', 'hlc3', 'ohlc4'];
    openModal(`<div class="pc-dh"><h3>${esc(def.name)}</h3><button data-m="close" title="Close">${svg('M6 6l12 12M18 6L6 18')}</button></div>
      ${def.inputs.length ? '<p class="pc-sec">Inputs</p>' : ''}${def.inputs.map(([k, l, v, opts]) => opts
        ? `<label class="pc-f"><span>${esc(l)}</span><select data-in="${k}">${opts.map((s) => `<option ${inp[k] === s ? 'selected' : ''}>${s}</option>`).join('')}</select></label>`
        : k === 'src'
        ? `<label class="pc-f"><span>${esc(l)}</span><select data-in="${k}">${SRC.map((s) => `<option ${inp[k] === s ? 'selected' : ''}>${s}</option>`).join('')}</select></label>`
        : `<label class="pc-f"><span>${esc(l)}</span><input type="number" step="${String(v).includes('.') ? '0.01' : '1'}" data-in="${k}" value="${esc(inp[k])}"></label>`).join('')}
      ${def.plots.length ? '<p class="pc-sec">Style</p>' : ''}${def.plots.map((pl) => { const st = sty(it, pl); return `<label class="pc-f"><span>${esc(pl.name)}</span><span><input type="color" data-pc-c="${pl.k}" value="${st.c}"> <select data-pc-w="${pl.k}">${[1, 2, 3, 4].map((w) => `<option ${st.w === w ? 'selected' : ''}>${w}</option>`).join('')}</select></span></label>`; }).join('')}
      <div class="pc-btns"><button data-m="def">Defaults</button><span class="pc-grow"></span><button data-m="close">Cancel</button><button data-m="ok" class="pc-ok">Ok</button></div>`, (m, act) => {
      if (act === 'def') { it.inp = defInputs(it.id); delete it.sty; persist(); build(); return true; }
      if (act === 'ok') {
        const ni = {}; m.querySelectorAll('[data-in]').forEach((x) => { const k = x.dataset.in; ni[k] = x.tagName === 'SELECT' ? x.value : Number(x.value); if (x.tagName !== 'SELECT' && !isFinite(ni[k])) ni[k] = defInputs(it.id)[k]; });
        Object.keys(ni).forEach((k) => { if (/^(n|k|an|t|s|d|f|g|ks|r|a|b|c)$/.test(k) && def.inputs.find((q) => q[0] === k)?.[2] >= 1) ni[k] = Math.max(1, Math.min(500, Math.round(ni[k]))); });
        it.inp = ni; it.sty = {}; m.querySelectorAll('[data-pc-c]').forEach((x) => { it.sty[x.dataset.pcC] = { c: x.value, w: +m.querySelector(`[data-pc-w="${x.dataset.pcC}"]`).value }; });
        persist(); build(); return true;
      }
    });
  }
  // Settings window: TradingView's tabs and rows (REA capture 19-Dec-2026). Trading and Alerts tabs are left out:
  // we place no orders and send no alerts. Template: save these settings as your default, or go back to TradingView's.
  function chartSettings(tab = 'symbol') {
    const T = theme();
    const ck = (k, l) => `<label class="pc-f pc-ck2"><span><input type="checkbox" data-c="${k}" ${C[k] ? 'checked' : ''}> ${esc(l)}</span></label>`;
    const col = (k, def) => `<input type="color" data-c="${k}" value="${C[k] || def}">`;
    const sel = (k, opts) => `<select data-c="${k}">${opts.map(([v, l]) => `<option value="${v}" ${String(C[k]) === String(v) ? 'selected' : ''}>${esc(l)}</option>`).join('')}</select>`;
    const num = (k, mn, mx, suf = '') => `<span class="pc-num"><input type="number" data-c="${k}" min="${mn}" max="${mx}" value="${C[k]}">${suf ? ` <span class="pc-mut">${suf}</span>` : ''}</span>`;
    const row = (l, ctl) => `<label class="pc-f"><span>${esc(l)}</span><span class="pc-ctl">${ctl}</span></label>`;
    const TABS = [['symbol', 'Symbol', 'M4 17l5-6 4 3 7-8'], ['status', 'Status line', 'M4 6h16M4 12h10M4 18h7'], ['scales', 'Scales and lines', 'M4 4v16h16M8 14l3-3 3 2 5-5'], ['canvas', 'Canvas', 'M4 5h16v14H4zM4 9h16'], ['events', 'Events', 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5']];
    const pane = {
      symbol: `<p class="pc-sec">Candles</p>
        ${ck('prev', 'Color bars based on previous close')}
        ${row('Body', `<input type="checkbox" data-c="body" ${C.body ? 'checked' : ''}> <input type="color" data-s="up" value="${S.up}"> <input type="color" data-s="dn" value="${S.dn}">`)}
        ${row('Borders', `<input type="checkbox" data-c="border" ${C.border ? 'checked' : ''}> ${col('oUp', S.up)} ${col('oDn', S.dn)}`)}
        ${row('Wick', `<input type="checkbox" data-c="wick" ${C.wick ? 'checked' : ''}> ${col('wUp', S.up)} ${col('wDn', S.dn)}`)}
        <p class="pc-sec">Data modification</p>
        ${row('Precision', sel('prec', [['def', 'Default'], ['0', '1'], ['1', '0.1'], ['2', '0.01'], ['3', '0.001']]))}
        ${row('Time zone', sel('tz', [['IST', '(UTC+5:30) Kolkata'], ['EXCH', 'Exchange (NSE)'], ['UTC', 'UTC']]))}
        <p class="pc-sec">Renko, Kagi, Point &amp; figure, Line break</p>
        ${row('Box size (0 = ATR 14)', num('box', 0, 100000))}
        ${row('Reversal (boxes, Point & figure)', num('rev', 1, 10))}
        ${row('Number of lines (Line break)', num('lbn', 1, 10))}
        <p class="pc-mut pc-fine">Prices are NSE daily closes, adjusted for splits and bonuses.</p>`,
      status: `<p class="pc-sec">Symbol</p>
        ${row('Title', `<input type="checkbox" data-c="title" ${C.title ? 'checked' : ''}> ${sel('titleMode', [['sym', 'Symbol'], ['name', 'Description']])}`)}
        ${ck('vals', 'Chart values (open, high, low, close)')}${ck('chgVals', 'Bar change values')}${ck('volSL', 'Volume')}${ck('dayChg', 'Last day change values')}
        <p class="pc-sec">Indicators</p>
        ${ck('iTitles', 'Titles')}${ck('iInputs', 'Inputs')}${ck('iValues', 'Values')}${ck('iBg', 'Background')}`,
      scales: `<p class="pc-sec">Price scale</p>
        ${row('Scale mode', sel('mode', [['0', 'Regular'], ['2', 'Percent'], ['3', 'Indexed to 100'], ['1', 'Logarithmic']]))}
        ${ck('inv', 'Invert scale')}${ck('left', 'Price scale on the left')}
        <p class="pc-sec">Price labels and lines</p>
        ${ck('lastLbl', 'Symbol last value label')}${ck('lastLine', 'Symbol last price line')}${ck('indLbl', 'Indicators last value')}${ck('hiLo', 'High and low lines (bars on screen)')}
        <p class="pc-sec">Time scale</p>
        ${ck('dow', 'Day of week on labels')}
        ${row('Date format', sel('dfmt', DFMTS))}`,
      canvas: `<p class="pc-sec">Chart basic styles</p>
        ${row('Background', `${sel('bgType', [['solid', 'Solid'], ['grad', 'Gradient']])} ${col('bg', T.bg)} ${col('bg2', T.bg)}`)}
        ${row('Vertical grid lines', `<input type="checkbox" data-c="vGrid" ${C.vGrid ? 'checked' : ''}> ${col('gridC', T.grid.startsWith('#') ? T.grid.slice(0, 7) : '#2A2E39')}`)}
        ${row('Horizontal grid lines', `<input type="checkbox" data-c="hGrid" ${C.hGrid ? 'checked' : ''}>`)}
        ${row('Crosshair', col('crossC', T.cross.startsWith('#') ? T.cross.slice(0, 7) : '#9598A1'))}
        ${ck('wm', 'Watermark (symbol in the middle)')}
        <p class="pc-sec">Scales</p>
        ${row('Text', `${col('sTxt', T.text.startsWith('#') ? T.text.slice(0, 7) : '#B2B5BE')} ${sel('sFs', [10, 11, 12, 13, 14, 16].map((v) => [v, v]))}`)}
        <p class="pc-sec">Buttons</p>
        ${row('Zoom and scroll buttons', sel('nav', [['hover', 'Visible on mouse over'], ['always', 'Always visible'], ['never', 'Always invisible']]))}
        <p class="pc-sec">Margins</p>
        ${row('Top', num('mTop', 0, 40, '%'))}${row('Bottom', num('mBot', 0, 40, '%'))}${row('Right', num('mRight', 0, 100, 'bars'))}`,
      events: `${ck('evRes', 'Results days (R marks under the bars)')}<p class="pc-mut pc-fine">Dividends, splits and news marks need corporate-action data on the chart files; not drawn yet.</p>`,
    };
    openModal(`<div class="pc-dh"><h3>Settings</h3><button data-m="close" title="Close">${svg('M6 6l12 12M18 6L6 18')}</button></div>
      <div class="pc-setb"><div class="pc-cats">${TABS.map(([k, l, ic]) => `<button data-m="tab" data-t="${k}" class="${k === tab ? 'on' : ''}">${svg(ic, 16)} ${l}</button>`).join('')}</div>
      <div class="pc-setp">${TABS.map(([k]) => `<div data-tp="${k}" ${k === tab ? '' : 'hidden'}>${pane[k]}</div>`).join('')}</div></div>
      <div class="pc-btns"><select class="pc-tplsel" aria-label="Template"><option value="">Template</option><option value="save">Save as default</option><option value="apply">Apply my default</option><option value="tv">TradingView's defaults</option></select><button data-m="reset" class="pc-danger">Reset chart</button><span class="pc-grow"></span><button data-m="close">Cancel</button><button data-m="okset" class="pc-ok">Ok</button></div>`, (m, act, b) => {
      if (act === 'tab') { m.querySelectorAll('[data-m="tab"]').forEach((x) => x.classList.toggle('on', x === b)); m.querySelectorAll('[data-tp]').forEach((x) => { x.hidden = x.dataset.tp !== b.dataset.t; }); return; }
      if (act === 'reset') { if (!confirm('Reset the chart to how it started? (Drawings stay.)')) return; const keep = { ...CFG() }; Object.assign(S, DEFAULT()); Object.keys(C).forEach((k) => delete C[k]); Object.assign(C, keep); S.cfg = C; persist(); build(false); return true; }
      if (act === 'okset') {
        m.querySelectorAll('[data-c]').forEach((x) => {
          const k = x.dataset.c;
          if (k === 'mode') { S.mode = +x.value; return; }
          if (k === 'inv') { S.invert = x.checked; return; }
          if (x.type === 'checkbox') C[k] = x.checked;
          else if (x.type === 'number') C[k] = Math.max(+x.min, Math.min(+x.max, Math.round(+x.value || 0)));
          else if (x.type === 'color') { const t = theme(), base = { bg: t.bg, bg2: t.bg, gridC: t.grid, crossC: t.cross, sTxt: t.text, oUp: S.up, oDn: S.dn, wUp: S.up, wDn: S.dn }[k]; C[k] = base && x.value.toLowerCase() === String(base).toLowerCase().slice(0, 7) && !C[k] ? '' : x.value; }
          else C[k] = k === 'sFs' ? +x.value : x.value;
        });
        S.up = m.querySelector('[data-s="up"]').value; S.dn = m.querySelector('[data-s="dn"]').value;
        stage.querySelector('.pc-nav').dataset.nav = C.nav;
        persist(); build(); tick(); return true;
      }
    });
    modal.classList.add('pc-wide-dlg');
    modal.querySelector('.pc-tplsel').addEventListener('change', (e) => {
      const v = e.target.value; e.target.value = '';
      if (v === 'save') { save('aastra_pro_cfg_default', { cfg: C, up: S.up, dn: S.dn }); toast('Saved as your default settings'); }
      else if (v === 'apply' || v === 'tv') { const d = v === 'tv' ? { cfg: CFG(), up: DEFAULT().up, dn: DEFAULT().dn } : load('aastra_pro_cfg_default', null); if (!d) { toast('No saved default yet'); return; } Object.keys(C).forEach((k) => delete C[k]); Object.assign(C, CFG(), d.cfg); S.up = d.up; S.dn = d.dn; persist(); build(); closeModal(); chartSettings(tab); }
    });
  }
  // the three-dot menu on an indicator's legend row
  function indItems(it) {
    const def = IND[it.id], nm = def.kind === 'vol' ? 'Volume' : def.short || def.name;
    const items = [{ h: nm }];
    if (def.inputs.length || def.plots.length) items.push({ k: 'set', t: 'Settings…', run: () => setDialog(it.u) });
    items.push({ k: 'eye', t: it.hidden ? 'Show' : 'Hide', run: () => { it.hidden = !it.hidden; persist(); build(); } });
    if (def.kind !== 'vp' && def.kind !== 'mark') items.push({ k: 'on', t: `Add indicator on ${nm}: moving average`, run: () => { S.inds.push({ u: uid(), id: 'maon', on: it.u, inp: defInputs('maon') }); persist(); build(); } });
    if (def.kind !== 'vol') items.push({ k: 'dup', t: 'Duplicate', run: () => { const c = JSON.parse(JSON.stringify(it)); c.u = uid(); S.inds.push(c); persist(); build(); } });
    items.push({ k: 'tpl', t: 'Save indicators as a template…', run: () => indDialog(true) }, '-', { k: 'del', t: 'Remove', run: () => { S.inds = S.inds.filter((x) => x !== it && x.on !== it.u); persist(); build(); } });
    return items;
  }

  /* ---------------- top / left / bottom bars ---------------- */
  function setRange(m) {
    const n = bars.length; if (!n) return;
    if (m === '0') { ch.timeScale().setVisibleLogicalRange({ from: 0, to: n + 4 }); return; }
    const last = bars[n - 1].t, d = new Date(last + 'T00:00:00Z');
    if (m === 'y') d.setUTCMonth(0, 1); else d.setUTCMonth(d.getUTCMonth() - +m);
    const from = idxOf(d.toISOString().slice(0, 10));
    ch.timeScale().setVisibleLogicalRange({ from: Math.max(0, from), to: n + 4 });
  }
  async function shot() {
    const c = ch.takeScreenshot(), R = paneRect(), out = document.createElement('canvas');
    out.width = c.width; out.height = c.height;
    const g = out.getContext('2d'), k = c.width / box.clientWidth;
    g.drawImage(c, 0, 0);
    if (!S.hide) g.drawImage(cv, R.x * k, (R.y - box.offsetTop) * k, R.w * k, R.h * k);
    g.font = `${12 * k}px -apple-system, "Trebuchet MS", Roboto, sans-serif`; g.fillStyle = theme().muted;
    g.fillText(`${sym} · NSE · ${TFN[S.tf][1]} · aastrafinai.com`, 10 * k, (out.height - 34 * k));
    const a = document.createElement('a'); a.download = `${sym}_${bars[bars.length - 1].t}.png`; a.href = out.toDataURL('image/png'); a.click();
  }
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || modal.contains(b)) return;
    const menu = root.querySelector('[data-menu="type"]');
    if (b.closest('.pc-ctx')) return;
    hideCtx();
    if (b.dataset.fav) {   // a star: add to / remove from favorites, the menu stays open (TradingView)
      e.stopPropagation(); favToggle(b.dataset.fav);
      const [kind, k] = [b.dataset.fav.slice(0, b.dataset.fav.indexOf(':')), b.dataset.fav.slice(b.dataset.fav.indexOf(':') + 1)];
      const F = favGet(), on = (F[{ tool: 'tools', tf: 'tfs', type: 'types', ind: 'inds' }[kind]] || []).includes(k);
      b.outerHTML = starBtn(kind, k, on); return;
    }
    if (b.dataset.tfdel) { e.stopPropagation(); const k = b.dataset.tfdel; save(TFC, load(TFC, []).filter((x) => x !== k)); const F = favGet(); F.tfs = F.tfs.filter((x) => x !== k); favSet(F); delete TFN[k]; if (S.tf === k) { S.tf = 'D'; persist(); build(false); } root.querySelector('[data-menu="tfm"]').innerHTML = tfMenu(); return; }
    if (b.dataset.ift) { e.stopPropagation(); root.querySelector('[data-menu="indfav"]').innerHTML = indFavMenu(b.dataset.ift); return; }
    if (b.dataset.addind) { root.querySelector('[data-menu="indfav"]').hidden = true; const id = b.dataset.addind; if (!(id === 'vol' && S.inds.some((x) => x.id === 'vol'))) { S.inds.push({ u: uid(), id, inp: defInputs(id) }); persist(); build(); } return; }
    if (b.dataset.tpla) { root.querySelector('[data-menu="indfav"]').hidden = true; tplApply(b.dataset.tpla); return; }
    if (b.dataset.lopen) { root.querySelector('[data-menu="mlay"]').hidden = true; layoutOpen(b.dataset.lopen); return; }
    if (b.dataset.ldel) { e.stopPropagation(); const N = load(NKEY, {}); delete N[b.dataset.ldel]; save(NKEY, N); const L = layGet(opt); if (L.name === b.dataset.ldel) { L.name = ''; laySet(opt, L); } root.querySelector('[data-menu="mlay"]').innerHTML = mlayMenu(); return; }
    if (b.dataset.lay) { root.querySelector('[data-menu="lay"]').hidden = true; opt.onLayout ? opt.onLayout(b.dataset.lay) : null; return; }
    if (b.dataset.lsync) { opt.onLSync?.(b.dataset.lsync); root.querySelector('[data-menu="lay"]').innerHTML = layMenu(); return; }
    if (b.dataset.tf) { root.querySelector('[data-menu="tfm"]').hidden = true; S.tf = b.dataset.tf; persist(); if (replay) replayStop(); build(false); opt.onTf?.(S.tf); return; }
    if (b.dataset.nv) { const v = b.dataset.nv; if (v === 'in') zoomBy(0.8); else if (v === 'out') zoomBy(1.25); else if (v === 'l') scrollBy(-10); else if (v === 'r') scrollBy(10); else if (v === 'rt') ch.timeScale().scrollToRealTime(); else resetView(); return; }
    if (b.dataset.cm) { const c = S.cmp.find((x) => x.s === b.closest('[data-cs]')?.dataset.cs); if (!c) return; if (b.dataset.cm === 'eye') c.hidden = !c.hidden; else S.cmp = S.cmp.filter((x) => x !== c); persist(); build(); return; }
    if (b.dataset.lg === 'fold') { S.legOff = !S.legOff; persist(); legend(lastIdx); return; }
    if (b.dataset.type) { S.type = b.dataset.type; menu.hidden = true; persist(); build(); return; }
    if (b.dataset.rg != null) { setRange(b.dataset.rg); return; }
    if (b.dataset.mode != null) { S.mode = +b.dataset.mode; persist(); applyMode(); paintBars(); return; }
    if (b.dataset.fly) { openFly(b.dataset.fly, b); return; }
    if (b.dataset.tool) { const inFly = !!b.closest('.pc-fly'); closeFly(); const k = b.dataset.tool; setTool(tool === k && !idle() && !inFly ? S.cur : k); return; }
    if (b.dataset.mag) { S.magMode = +b.dataset.mag; S.magnet = S.magMode; closeFly(); persist(); paintBars(); return; }
    if (b.dataset.hd) { closeFly(); hideOpt(b.dataset.hd); return; }
    if (b.dataset.rm) { closeFly(); clearOpt(b.dataset.rm); return; }
    if (b.dataset.lk) { closeFly(); const k = b.dataset.lk; if (k === 'draw') S.lock = !S.lock; else if (k === 'ind') S.ilock = !S.ilock; else { const v = !(S.lock && S.ilock); S.lock = v; S.ilock = v; } sel = null; persist(); paintBars(); dirty(); legend(lastIdx); return; }
    if (b.dataset.tg) {
      const k = b.dataset.tg;
      if (k === 'magnet') S.magnet = S.magnet ? 0 : S.magMode || 1; else S[k] = !S[k];
      if (k === 'lock') sel = null;
      if (k === 'vtip' || k === 'rmLocked') { closeFly(); persist(); return; }
      persist(); paintBars(); dirty(); return;
    }
    if (b.dataset.lg) {
      const u = b.closest('[data-u]')?.dataset.u, it = S.inds.find((x) => x.u === u);
      if (!it) return;
      if (b.dataset.lg === 'eye') { it.hidden = !it.hidden; persist(); build(); }
      else if (b.dataset.lg === 'set') setDialog(u);
      else if (b.dataset.lg === 'del' && S.ilock) toast('Indicators are locked (Lock options in the left bar).');
      else if (b.dataset.lg === 'del') { S.inds = S.inds.filter((x) => x !== it && x.on !== it.u); persist(); build(); }
      else if (b.dataset.lg === 'more') { const r = b.getBoundingClientRect(); showCtx(r.left, r.bottom + 2, indItems(it)); }
      return;
    }
    const a = b.dataset.pc;
    closeFly();
    const tfm = root.querySelector('[data-menu="tfm"]');
    const ifm = root.querySelector('[data-menu="indfav"]');
    if (a === 'type' || a === 'tfm' || a === 'indfav') {
      const m = a === 'type' ? menu : a === 'tfm' ? tfm : ifm, r = b.getBoundingClientRect();
      [menu, tfm, ifm].forEach((x) => { if (x !== m) x.hidden = true; });
      m.innerHTML = a === 'type' ? typeMenu() : a === 'tfm' ? tfMenu() : indFavMenu();
      m.style.left = `${Math.max(8, Math.min(r.left, window.innerWidth - 280))}px`; m.style.top = `${r.bottom}px`; m.hidden = !m.hidden; return;
    }
    menu.hidden = true; tfm.hidden = true; ifm.hidden = true; if (a !== 'lay') root.querySelector('[data-menu="lay"]').hidden = true;
    const mlm = root.querySelector('[data-menu="mlay"]'); if (a !== 'mlay') mlm.hidden = true;
    if (a === 'mlay') { const r = b.getBoundingClientRect(); mlm.innerHTML = mlayMenu(); mlm.style.left = `${Math.max(8, r.right - 260)}px`; mlm.style.top = `${r.bottom}px`; mlm.hidden = !mlm.hidden; return; }
    if (a === 'lsave') { const cur = layGet(opt).name; if (cur) layoutSave(cur); else nameDialog('Save layout', `${sym} layout`, layoutSave); return; }
    if (a === 'lsaveas') { nameDialog('Save layout as', `${layGet(opt).name || sym} copy`, layoutSave); return; }
    if (a === 'lnew') { nameDialog('Create new layout', 'New layout', (v) => layoutOpen(v, true)); return; }
    if (a === 'lcsv') { exportCsv(); return; }
    if (a === 'tz') { const r = b.getBoundingClientRect(); showCtx(r.left, r.top - 4 - 190, timeItems()); return; }
    if (a === 'ind') indDialog();
    else if (a === 'undo') { if (undo.length) { redo.push(snap()); draws = JSON.parse(undo.pop()); sel = null; commit(); } }
    else if (a === 'redo') { if (redo.length) { undo.push(snap()); draws = JSON.parse(redo.pop()); sel = null; commit(); } }
    else if (a === 'shot') shot();
    else if (a === 'set') chartSettings();
    else if (a === 'cmp') cmpDialog();
    else if (a === 'replay') { if (replay) replayStop(); else replayStart(); }
    else if (a === 'tree') toggleTree();
    else if (a === 'goto') gotoDialog();
    else if (a === 'full') { if (document.fullscreenElement) document.exitFullscreen(); else (opt.fsRoot || opt.host || el).requestFullscreen?.(); }
    else if (a === 'sym') { if (opt.onSym) opt.onSym(); else symSearch(''); }
    else if (a === 'lay') { const m = root.querySelector('[data-menu="lay"]'), r = b.getBoundingClientRect(); m.innerHTML = layMenu(); m.style.left = `${Math.max(8, r.right - 250)}px`; m.style.top = `${r.bottom}px`; m.hidden = !m.hidden; }
    else if (a === 'clear') clearOpt('draw');
    else if (a === 'tfadd') tfAddDialog();
    else if (a === 'favbar') { const F = favGet(); if (!F.tools.length) { F.bar = true; favSet(F); toast('Press the star beside a drawing tool in the left bar to add it to the favorites toolbar.'); return; } F.bar = !F.bar; favSet(F); }
    else if (a === 'tv') opt.onSwitch?.('tv');
  });
  // a press on the chart gives it the keyboard (typing then opens the symbol search, like TradingView)
  root.addEventListener('pointerdown', (e) => { if (!e.target.closest('input,select,textarea,.pc-modal')) root.focus({ preventScroll: true }); });
  // the floating Favorites toolbar moves by its grip and stays where it is dropped (all Aastra charts in this browser)
  root.addEventListener('pointerdown', (e) => {
    const gp = e.target.closest('.pc-fgrip'); if (!gp) return;
    e.preventDefault(); e.stopPropagation();
    const fb = gp.parentElement, mid = root.querySelector('.pc-mid').getBoundingClientRect(), r0 = fb.getBoundingClientRect(), dx = e.clientX - r0.left, dy = e.clientY - r0.top;
    const mv = (ev) => { fb.style.left = `${Math.max(0, Math.min(mid.width - fb.offsetWidth, ev.clientX - mid.left - dx))}px`; fb.style.top = `${Math.max(0, Math.min(mid.height - fb.offsetHeight, ev.clientY - mid.top - dy))}px`; };
    const upf = () => { window.removeEventListener('pointermove', mv, true); window.removeEventListener('pointerup', upf, true); const F = favGet(); F.pos = { x: parseFloat(fb.style.left), y: parseFloat(fb.style.top) }; favSet(F); };
    window.addEventListener('pointermove', mv, true); window.addEventListener('pointerup', upf, true);
  }, true);
  root.addEventListener('dblclick', (e) => { const u = e.target.closest('.pc-lg[data-u] .pc-nm') && e.target.closest('[data-u]')?.dataset.u; if (u) setDialog(u); });
  root.addEventListener('keydown', (e) => {
    if (!modal.hidden) { if (e.key === 'Escape') closeModal(); return; }
    if (e.target.matches('input,select,textarea')) return;
    if ((e.key === 'Delete' || e.key === 'Backspace') && sel) { e.preventDefault(); delSel(); }
    else if (e.key === 'Enter' && placing && DT[placing.k].p === 'multi') { e.preventDefault(); placing.pts.pop(); if (placing.pts.length > 1) finish(); else { placing = null; dirty(); } }
    else if (e.key === 'Escape') { closeFly(); tmp = null; setTool(S.cur); sel = null; dirty(); }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); root.querySelector('[data-pc="undo"]').click(); }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); const cur = layGet(opt).name; if (cur) layoutSave(cur); else nameDialog('Save layout', `${sym} layout`, layoutSave); }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); root.querySelector('[data-pc="redo"]').click(); }
    else if (e.altKey && e.shiftKey && e.key.toLowerCase() === 'r') { e.preventDefault(); setTool('rect'); }
    else if (e.altKey && 'rilpgn'.includes(e.key.toLowerCase())) {
      e.preventDefault();
      const k = e.key.toLowerCase();
      if (k === 'r') resetView(); else if (k === 'i') { S.invert = !S.invert; persist(); applyMode(); dirty(); } else if (k === 'l') setMode(S.mode === 1 ? 0 : 1); else if (k === 'p') setMode(S.mode === 2 ? 0 : 2); else if (k === 'g') gotoDialog();
      else { const L = view[view.length - 1]; record(); const d = newDraw('text', [{ d: L.t, p: L.c }]); d.t = 'Note'; draws.push(d); sel = d; commit(); editSel(true); }
    }
    else if (e.shiftKey && e.key === 'ArrowRight' && replay && !replay.pick) { e.preventDefault(); replayStep(); }
    else if (!e.altKey && !e.ctrlKey && !e.metaKey && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) { e.preventDefault(); e.stopPropagation(); scrollBy(e.key === 'ArrowLeft' ? -1 : 1); }
    else if ((e.ctrlKey || e.metaKey) && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { e.preventDefault(); e.stopPropagation(); zoomBy(e.key === 'ArrowUp' ? 0.85 : 1.18); }   // plain up / down stay with the page's list
    else if (!opt.onSym && !e.altKey && !e.ctrlKey && !e.metaKey && /^[a-zA-Z0-9]$/.test(e.key) && !placing) { e.preventDefault(); e.stopPropagation(); symSearch(e.key.toUpperCase()); }
    else if (e.altKey && 'thjvcf'.includes(e.key.toLowerCase())) { e.preventDefault(); setTool({ t: 'trend', h: 'hline', j: 'hray', v: 'vline', c: 'crossl', f: 'fib' }[e.key.toLowerCase()]); }
  });
  stage.addEventListener('pointerdown', onDown, true);
  // the chart engine listens to mouse / touch events too: swallow them while a drawing takes the press
  ['mousedown', 'touchstart'].forEach((t) => stage.addEventListener(t, (e) => { if (eat) { e.stopPropagation(); if (t === 'mousedown') e.preventDefault(); } }, { capture: true, passive: false }));
  ['mousemove', 'touchmove'].forEach((t) => window.addEventListener(t, swallow, { capture: true, passive: false }));
  function swallow(e) { if (drag) { e.stopPropagation(); e.preventDefault(); } }
  stage.addEventListener('dblclick', (e) => {
    const s = stage.getBoundingClientRect(), R = paneRect(), cx = e.clientX - s.left - R.x, cy = e.clientY - s.top - R.y;
    // path: a double-click ends it (its two clicks left a spare point and the floating one)
    if (placing && DT[placing.k].p === 'multi') { e.stopPropagation(); placing.pts.splice(-2, 2); if (placing.pts.length > 1) finish(); else { placing = null; dirty(); } return; }
    const h = idle() && hitAt(cx, cy); if (h) { e.stopPropagation(); sel = h.d; editSel(); }
  }, true);
  window.addEventListener('pointermove', onPMove, true);
  window.addEventListener('pointerup', onUp, true);
  document.addEventListener('click', docClick, true);
  function docClick(e) { if (!e.target.closest?.('.pc-ctx')) hideCtx(); if (!root.contains(e.target)) { root.querySelector('[data-menu="lay"]').hidden = true; root.querySelector('[data-menu="type"]').hidden = true; root.querySelector('[data-menu="tfm"]').hidden = true; root.querySelector('[data-menu="indfav"]').hidden = true; root.querySelector('[data-menu="mlay"]').hidden = true; } if (!e.target.closest?.('.pc-fly,[data-fly]')) closeFly(); }
  // pop-out menu of a left-bar group (TradingView's flyout: section titles, icon, name, shortcut)
  function openFly(id, btn) {
    if (!fly.hidden && fly.dataset.id === id) { closeFly(); return; }
    const row = (attr, ic, name, kb = '', on = false) => `<button class="pc-fi ${on ? 'on' : ''}" ${attr}>${ic}<span>${esc(name)}</span><kbd>${esc(kb)}</kbd></button>`;
    const g = GROUPS.find((x) => x.id === id);
    let html = '';
    if (g) html = g.s.map(([h, ks]) => `${h ? `<p class="pc-fh">${esc(h.toUpperCase())}</p>` : ''}${ks.map((k) => `<div class="pc-fir">${row(`data-tool="${k}"`, ICONS[k], DT[k].n, DT[k].kb, k === tool)}${DT[k].p === 'cur' ? '' : starBtn('tool', k, favGet().tools.includes(k))}</div>`).join('')}`).join('');
    if (id === 'cur') html += `<span class="pc-hr2"></span>${row('data-tg="vtip"', svg('M4 5h16v10H9l-5 4z', 20), 'Values tooltip on long press', '', !!S.vtip)}`;
    else if (id === 'lock') html = row('data-lk="draw"', S.lock ? ICONS.lock : ICONS.unlock, S.lock ? 'Unlock drawings' : 'Lock drawings', '', !!S.lock) + row('data-lk="ind"', S.ilock ? ICONS.lock : ICONS.unlock, S.ilock ? 'Unlock indicators' : 'Lock indicators', '', !!S.ilock) + row('data-lk="all"', S.lock && S.ilock ? ICONS.lock : ICONS.unlock, S.lock && S.ilock ? 'Unlock all' : 'Lock all');
    else if (id === 'magnet') html = row('data-mag="1"', ICONS.magnet, 'Weak magnet', '', S.magMode === 1) + row('data-mag="2"', ICONS.magnet2, 'Strong magnet', '', S.magMode === 2);
    else if (id === 'hide') { const ih = S.inds.length && S.inds.every((x) => x.hidden); html = row('data-hd="draw"', ICONS.eye, S.hide ? 'Show drawings' : 'Hide drawings') + row('data-hd="ind"', ICONS.eye, ih ? 'Show indicators' : 'Hide indicators') + row('data-hd="all"', ICONS.eyeoff, S.hide && ih ? 'Show all' : 'Hide all'); }
    else if (id === 'remove') html = row('data-rm="draw"', ICONS.trash, `Remove ${draws.length} drawing${draws.length === 1 ? '' : 's'}`) + row('data-rm="ind"', ICONS.trash, `Remove ${S.inds.length} indicator${S.inds.length === 1 ? '' : 's'}`) + row('data-rm="all"', ICONS.trash, `Remove ${draws.length} drawing${draws.length === 1 ? '' : 's'} & ${S.inds.length} indicator${S.inds.length === 1 ? '' : 's'}`) + `<span class="pc-hr2"></span>` + row('data-tg="rmLocked"', ICONS.lock, 'Always remove locked drawings', '', !!S.rmLocked);
    fly.innerHTML = html; fly.dataset.id = id; fly.hidden = false;
    const r = btn.closest('.pc-grp').getBoundingClientRect(), lr = left.getBoundingClientRect();
    fly.style.left = `${lr.right + 4}px`; fly.style.top = '0px';
    const h = fly.offsetHeight, top = Math.max(8, Math.min(r.top, window.innerHeight - h - 8));
    fly.style.top = `${top}px`;
    $$('[data-fly]').forEach((x) => x.classList.toggle('on', x.dataset.fly === id));
  }
  function closeFly() { if (fly.hidden) return; fly.hidden = true; fly.innerHTML = ''; $$('[data-fly]').forEach((x) => x.classList.remove('on')); }
  function hideOpt(k) {
    const ih = S.inds.length && S.inds.every((x) => x.hidden);
    if (k === 'draw') S.hide = !S.hide;
    if (k === 'ind' || k === 'all') S.inds.forEach((x) => { x.hidden = k === 'all' ? !(S.hide && ih) : !ih; });
    if (k === 'all') S.hide = !(S.hide && ih);
    sel = null; persist(); if (k === 'draw') { paintBars(); dirty(); } else build();
  }
  function clearOpt(k) {
    if (k !== 'ind' && draws.length && S.lock && !S.rmLocked) { toast('Drawings are locked. Unlock them, or turn on "Always remove locked drawings" in Remove options.'); if (k === 'draw') return; k = 'ind'; }
    if (k !== 'draw' && S.inds.length && S.ilock) { toast('Indicators are locked (Lock options in the left bar).'); if (k === 'ind') return; k = 'draw'; }
    if (k !== 'ind' && draws.length) { if (!confirm(`Remove all ${draws.length} drawings on ${sym}?`)) return; record(); draws = []; sel = null; commit(); }
    if (k !== 'draw' && S.inds.length) { if (k === 'ind' && !confirm(`Remove all ${S.inds.length} indicators?`)) return; S.inds = []; persist(); build(); }
    paintBars();
  }
  function docKey(e) { if (e.key !== 'Escape') return; if (!cmenu.hidden) { e.stopPropagation(); hideCtx(); return; } if (!modal.hidden) { e.stopPropagation(); closeModal(); } else if (!fly.hidden) { e.stopPropagation(); closeFly(); } }
  document.addEventListener('keydown', docKey, true);
  const clk = root.querySelector('.pc-clock');
  const tick = () => { const u = C.tz === 'UTC'; clk.textContent = new Date().toLocaleTimeString('en-IN', { timeZone: u ? 'UTC' : 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }) + (u ? ' UTC' : C.tz === 'EXCH' ? ' (NSE)' : ' IST'); };
  tick();
  const clkT = setInterval(tick, 1000);
  // light / dark switch on the site: rebuild in the new colours
  const mo = new MutationObserver(() => build());
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  ro = new ResizeObserver(() => { dirty(); if (ch && lastIdx >= 0) legend(lastIdx); });
  ro.observe(stage);
  /* ---------------- symbol search and layout (19-Dec-2026, Sagar: 'in full screen ... search the different company name, and multi stock screen') ---------------- */
  function symSearch(q) {
    openModal(`<div class="pc-dh"><h3>Symbol search</h3><button data-m="close" title="Close">${svg('M6 6l12 12M18 6L6 18')}</button></div>
      <input class="pc-search pc-ssq" placeholder="Symbol or company name" aria-label="Symbol or company name" value="${esc(q)}" autocomplete="off" spellcheck="false">
      <div class="pc-ssr"><p class="pc-mut pc-fine">Loading the list of NSE companies</p></div>`, (m, act, b) => { if (act === 'pick') { pickSym(b.dataset.s); return true; } });
    const inp = modal.querySelector('.pc-ssq'), out = modal.querySelector('.pc-ssr');
    inp.setSelectionRange(inp.value.length, inp.value.length);   // keep the letter typed on the chart
    let rows = [], on = 0;
    const paint = async () => {
      const N = await symNames(opt), k = inp.value.trim().toUpperCase();
      if (modal.hidden || !modal.contains(inp)) return;
      const keys = Object.keys(N);
      const score = (x) => { const n = (N[x] || '').toUpperCase(); if (x === k) return 0; if (x.startsWith(k)) return 1; if (n.startsWith(k)) return 2; if (n.split(/\s+/).some((w) => w.startsWith(k))) return 3; if (x.includes(k)) return 4; if (n.includes(k)) return 5; return 9; };
      rows = k ? keys.map((x) => [x, score(x)]).filter(([, v]) => v < 9).sort((a, c) => a[1] - c[1] || a[0].localeCompare(c[0])).slice(0, 50).map(([x]) => x) : [];
      on = Math.min(on, Math.max(0, rows.length - 1));
      out.innerHTML = !k ? `<p class="pc-mut pc-fine">Type a symbol or a company name (${keys.length.toLocaleString('en-IN')} NSE companies). Enter opens the first one.</p>`
        : rows.length ? rows.map((x, i) => `<button class="pc-ssi ${i === on ? 'on' : ''}" data-m="pick" data-s="${esc(x)}"><b>${esc(x)}</b><span>${esc(N[x] || '')}</span><i>NSE</i></button>`).join('')
          : `<p class="pc-mut pc-fine">No NSE company matches "${esc(inp.value.trim())}".</p>`;
      out.querySelector('.pc-ssi.on')?.scrollIntoView({ block: 'nearest' });
    };
    inp.addEventListener('input', () => { on = 0; paint(); });
    inp.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); e.stopPropagation(); on = Math.max(0, Math.min(rows.length - 1, on + (e.key === 'ArrowDown' ? 1 : -1))); paint(); }
      else if (e.key === 'Enter') { e.preventDefault(); const v = rows[on] || inp.value.trim().toUpperCase().replace(/^NSE:/, ''); if (/^[A-Z0-9&_-]{1,20}$/.test(v)) { closeModal(); pickSym(v); } }
    });
    paint();
  }
  function pickSym(s) { s = String(s || '').toUpperCase(); if (!s || s === sym) return; if (opt.onPick) opt.onPick(s, me); else mount(opt.host || el, s, opt); }
  // Manage layouts (TradingView: Save layout Ctrl+S, Create new layout, Open layout, Download chart data)
  const lkey = opt.lkey || opt.key || 'site', sk0 = opt.sk0 || (opt.key ? `${KEY}_${opt.key}` : KEY);
  const cellKeys = () => [sk0, ...Array.from({ length: 15 }, (_, i) => `${KEY}_${lkey}_c${i + 1}`)];
  function mlayMenu() {
    const N = load(NKEY, {}), ks = Object.keys(N).sort((a, b) => (N[b].at || 0) - (N[a].at || 0)), cur = layGet(opt).name;
    return `<button data-pc="lsave">Save layout${cur ? `: ${esc(cur)}` : ''}<kbd>Ctrl + S</kbd></button><button data-pc="lsaveas">Save layout as…</button><button data-pc="lnew">Create new layout…</button><button data-pc="lcsv">Download chart data…</button>
      <p class="pc-fh">OPEN LAYOUT</p>${ks.length ? ks.map((k) => `<div class="pc-fir"><button data-lopen="${esc(k)}" class="${k === cur ? 'on' : ''}">${esc(k)} <small class="pc-mut">${LAY_N[N[k].L?.n] || 1} chart${(LAY_N[N[k].L?.n] || 1) > 1 ? 's' : ''}</small></button><button class="pc-xbtn" data-ldel="${esc(k)}" title="Remove">${svg('M6 6l12 12M18 6L6 18', 12)}</button></div>`).join('') : '<p class="pc-mut pc-fine" style="padding:4px 16px 8px">No saved layouts yet. Save this one to come back to it.</p>'}`;
  }
  function layoutSave(name) {
    const N = load(NKEY, {}), L = layGet(opt); persist();
    L.name = name; laySet(opt, L);
    const Ss = {}; cellKeys().forEach((k) => { const v = load(k, null); if (v) Ss[k] = v; });
    N[name] = { L: { ...L }, S: Ss, at: Date.now() }; save(NKEY, N);
    toast(`Layout "${name}" saved`);
  }
  function layoutOpen(name, fresh = false) {
    const N = load(NKEY, {}), snap = N[name]; if (!snap && !fresh) return;
    cellKeys().forEach((k) => { try { localStorage.removeItem(k); } catch { /* */ } });
    if (snap) Object.entries(snap.S || {}).forEach(([k, v]) => save(k, v));
    const L = snap ? { ...snap.L, name } : { n: '1', syms: [], sync: { sym: 0, tf: 1, cross: 1, time: 0 }, name };
    laySet(opt, L);
    if (fresh) layoutSave(name);
    me.dead = true; cleanup();
    if (opt.onLayout) opt.onLayout(L.n); else mount(opt.host || el, sym, opt);
  }
  function nameDialog(title, def, cb) {
    openModal(`<div class="pc-dh"><h3>${esc(title)}</h3><button data-m="close" title="Close">${svg('M6 6l12 12M18 6L6 18')}</button></div>
      <label class="pc-f"><span>Layout name</span><input class="pc-lname" value="${esc(def)}" maxlength="40"></label>
      <div class="pc-btns"><span class="pc-grow"></span><button data-m="close">Cancel</button><button data-m="nok" class="pc-ok">Save</button></div>`, (m, act) => {
      if (act !== 'nok') return;
      const v = m.querySelector('.pc-lname').value.trim(); if (!v) { m.querySelector('.pc-lname').focus(); return; }
      setTimeout(() => cb(v)); return true;
    });
  }
  function layMenu() {
    const L = layGet(opt), cur = L.n, sy = L.sync;
    const it = (k, n) => `<button data-lay="${k}" class="pc-lay ${cur === k ? 'on' : ''}">${LAY_ICON[k]}<span>${n}</span></button>`;
    const tg = (k, n) => `<button data-lsync="${k}" class="pc-lsync">${svg(sy[k] ? 'M5 12l5 5 9-11' : '', 16)}<span>${n}</span></button>`;
    const grp2 = (n, ks) => `<p class="pc-fh">${n}</p><div class="pc-layrow">${ks.map((k) => it(k, '')).join('')}</div>`;
    return `${grp2('1', ['1'])}${grp2('2', ['2v', '2h'])}${grp2('3', ['3', '3v', '3h'])}${grp2('4', ['4', '4v', '4h'])}${grp2('5 TO 8', ['5', '6', '6v', '8', '8v'])}${grp2('9 TO 16', ['9', '10', '12', '14', '16'])}
      <p class="pc-fh">SYNC IN LAYOUT</p>${tg('sym', 'Symbol')}${tg('tf', 'Interval')}${tg('cross', 'Crosshair')}${tg('time', 'Time')}
      <p class="pc-mut pc-fine" style="padding:4px 16px 8px">Each chart has its own company: click its name or just type. Layouts open in full screen.</p>`;
  }
  // the layout manager drives these
  me.setTf = (tf) => { if (!TFN[tf] || tf === S.tf) return; S.tf = tf; persist(); if (replay) replayStop(); build(false); };
  me.cross = (t) => { if (!ch || !main) return; me.qT = Date.now() + 60; try { if (t == null) ch.clearCrosshairPosition(); else { const b = view.find((x) => x.t >= t) || view[view.length - 1]; if (b) ch.setCrosshairPosition(b.c, b.t, main); } } catch { /* other range */ } };
  me.setTime = (r) => { if (!ch) return; me.qT = Date.now() + 250; try { ch.timeScale().setVisibleRange(r); } catch { /* outside data */ } };
  me.root = root;
  const onFav = () => { if (!me.dead) { const lb = root.querySelector('.pc-left'); if (lb && lb.querySelector('[data-pc="favbar"]')) { const F = favGet(), fb = lb.querySelector('[data-pc="favbar"]'); fb.classList.toggle('on', !!(F.bar && F.tools.length)); fb.title = F.bar ? 'Hide Favorite Drawing Tools Toolbar' : 'Show Favorite Drawing Tools Toolbar'; } paintBars(); } };
  window.addEventListener('aastra-fav', onFav);
  function cleanup() {
    window.removeEventListener('aastra-fav', onFav);
    cancelAnimationFrame(raf); clearInterval(clkT); if (replay) clearInterval(replay.t); mo.disconnect(); ro?.disconnect();
    window.removeEventListener('pointermove', onPMove, true); window.removeEventListener('pointerup', onUp, true); ['mousemove', 'touchmove'].forEach((t) => window.removeEventListener(t, swallow, true)); document.removeEventListener('click', docClick, true); document.removeEventListener('keydown', docKey, true);
    try { ch?.remove(); } catch { /* gone */ } ch = null;
  }
  me.kill = function kill() { this.dead = true; cleanup(); };
  build(false);
  raf = requestAnimationFrame(loop);
  // live feed hook (not connected: no live prices on our chart for now, site rule of 23-Nov-2026)
  me.push = (bar) => { if (!bar?.t) return; const lastB = daily[daily.length - 1]; if (bar.t === lastB.t) Object.assign(lastB, bar); else if (bar.t > lastB.t) daily.push(bar); build(); };
  // a page may hand a newer candle that arrives after the chart is drawn (Confluence Desk's today candle): f.later -> bar
  f.later?.then?.((bar) => { if (!me.dead && bar?.t && bar.t >= daily[daily.length - 1].t) me.push(bar); }).catch(() => {});
  return me;
}

/* ---------------- one chart or a layout of 2, 3 or 4 (TradingView's 'Select layout', a paid-plan feature there) ---------------- */
const LKEY = 'aastra_layout_v1';
// layouts (TradingView's Layout setup, 19-Dec-2026: groups of 1 to 16 charts; [cells, columns, rows, special])
const LAY = { 1: [1, 1, 1], '2v': [2, 2, 1], '2h': [2, 1, 2], 3: [3, 2, 2, 'big'], '3v': [3, 3, 1], '3h': [3, 1, 3], 4: [4, 2, 2], '4v': [4, 4, 1], '4h': [4, 1, 4],
  '5': [5, 3, 2, 'big5'], 6: [6, 3, 2], '6v': [6, 2, 3], 8: [8, 4, 2], '8v': [8, 2, 4], 9: [9, 3, 3], 10: [10, 5, 2], 12: [12, 4, 3], 14: [14, 7, 2], 16: [16, 4, 4] };
const LAY_N = Object.fromEntries(Object.entries(LAY).map(([k, v]) => [k, v[0]]));
const gridIc = (k) => {
  const [, c, r, sp] = LAY[k], W = 16 / c, H = 16 / r; let d = '';
  if (sp === 'big') d = 'M4 4h9v16H4zM15 4h5v7h-5zM15 13h5v7h-5z';
  else if (sp === 'big5') d = 'M4 4h8v16H4zM13 4h3v7h-3zM17 4h3v7h-3zM13 13h3v7h-3zM17 13h3v7h-3z';
  else { d = 'M4 4h16v16H4z'; for (let i = 1; i < c; i++) d += `M${(4 + i * W).toFixed(1)} 4v16`; for (let j = 1; j < r; j++) d += `M4 ${(4 + j * H).toFixed(1)}h16`; }
  return svg(d, 22);
};
const LAY_ICON = Object.fromEntries(Object.keys(LAY).map((k) => [k, gridIc(k)]));
const layStyle = (k) => { const [, c, r, sp] = LAY[k] || LAY[1]; return sp === 'big5' ? 'grid-template-columns:2fr 1fr 1fr;grid-template-rows:1fr 1fr' : sp === 'big' ? '' : `grid-template-columns:repeat(${c},1fr);grid-template-rows:repeat(${r},1fr)`; };
// named layouts (Manage layouts: Save, Create new, Open): the chart settings + the layout, kept in this browser
const NKEY = 'aastra_named_v1';
function layGet(opt) { const all = load(LKEY, {}), L = all[opt.lkey || opt.key || 'site'] || {}; return { n: LAY_N[L.n] ? String(L.n) : '1', syms: Array.isArray(L.syms) ? L.syms : [], sync: { sym: 0, tf: 1, cross: 1, time: 0, ...(L.sync || {}) }, name: L.name || '' }; }
function laySet(opt, L) { const all = load(LKEY, {}); all[opt.lkey || opt.key || 'site'] = L; save(LKEY, all); }
// company names for the search: the page may give its own (Confluence Desk: /api/names), else the site's stock list
const NAMES = new Map();
function symNames(opt) {
  const k = opt.names ? 'page' : 'site';
  if (!NAMES.has(k)) NAMES.set(k, (opt.names ? opt.names() : fetch('/data/stk/info.json').then((r) => r.json()).then((d) => Object.fromEntries(Object.entries(d).map(([x, v]) => [x, (v && v.n) || x]))))
    .then((m) => m || {}).catch(() => { NAMES.delete(k); return {}; }));
  return NAMES.get(k);
}
const fsIn = (el) => !!document.fullscreenElement && (document.fullscreenElement === el || document.fullscreenElement.contains(el));

// mount(el, sym, {onSwitch, fullHref, load, lines, key, names}) draws the whole screen into el.
// Other pages (Confluence Desk, 19-Dec-2026) may pass opt.load(sym) -> {d, o, h, l, c, v, res} instead of the site's
// chart files, opt.lines = [{price, color, title}] for their own levels, opt.key to keep their settings apart,
// opt.names() -> {SYM: company name} for the symbol search.
export async function mount(el, sym, opt = {}) {
  destroy();
  const G = { dead: false, cells: [], kill() { this.dead = true; document.removeEventListener('fullscreenchange', onFs); this.cells.forEach((c) => c?.kill()); this.cells = []; } };
  ACTIVE = G;
  const host = el;
  const L = layGet(opt), big = opt.full || fsIn(el), n = big ? LAY_N[L.n] : 1;
  let wasBig = fsIn(el);
  function onFs() { const now = fsIn(el); if (now === wasBig || G.dead) return; wasBig = now; if (LAY_N[layGet(opt).n] > 1 && !opt.full) mount(el, G.cells[0]?.sym || sym, opt); }
  document.addEventListener('fullscreenchange', onFs);
  const relay = (fn) => (v, from) => { const S2 = layGet(opt); if (!fn(S2.sync)) return; G.cells.forEach((c) => { if (c && c !== from && !c.dead) fn(S2.sync, c, v); }); };
  const shared = {
    ...opt, host, lkey: opt.key || 'site', sk0: opt.key ? `${KEY}_${opt.key}` : KEY,
    onLayout(v) {
      const S2 = layGet(opt); S2.n = v; laySet(opt, S2);
      if (LAY_N[v] > 1 && !opt.full && !fsIn(el)) { (opt.fsRoot || el).requestFullscreen?.().catch(() => mount(el, G.cells[0]?.sym || sym, opt)); return; }   // onFs re-draws
      mount(el, G.cells[0]?.sym || sym, opt);
    },
    onLSync(k) { const S2 = layGet(opt); S2.sync[k] = S2.sync[k] ? 0 : 1; laySet(opt, S2); },
    onTf: relay((sy, c, v) => (c ? c.setTf(v) : sy.tf)),
    onCross: relay((sy, c, v) => (c ? c.cross(v) : sy.cross)),
    onTime: relay((sy, c, v) => (c ? c.setTime(v) : sy.time)),
  };
  if (n === 1) {
    const c = await mountOne(el, sym, { ...shared, onTf: undefined, onCross: undefined, onTime: undefined });
    if (G.dead) { c?.kill(); return G; }
    G.cells = [c]; G.sym = sym; G.push = (bar) => c?.push?.(bar);
    return G;
  }
  // layout: the first chart is the page's stock, the others keep the companies picked in them last time
  el.innerHTML = `<div class="pc-multi pc-m${L.n}" style="${layStyle(L.n)}">${Array.from({ length: n }, (_, i) => `<div class="pc-cell" data-cell="${i}"></div>`).join('')}</div>`;
  const syms = L.sync.sym ? Array(n).fill(sym) : [sym, ...Array.from({ length: n - 1 }, (_, i) => L.syms[i + 1] || sym)];
  const cellOpt = (i) => ({
    ...shared, host: el, cell: i, lines: i === 0 ? opt.lines : undefined, onSym: i === 0 ? opt.onSym : undefined, fullHref: undefined, brand: i === 0 ? opt.brand : '',
    onSwitch: i === 0 ? opt.onSwitch : undefined, key: i === 0 ? opt.key : `${opt.key || 'site'}_c${i}`,
    onPick(s, from) {
      const S2 = layGet(opt);
      if (S2.sync.sym) { for (let j = 0; j < n; j++) S2.syms[j] = s; laySet(opt, S2); G.cells.forEach((c, j) => { c?.kill(); const bx = el.querySelector(`[data-cell="${j}"]`); if (bx) mountOne(bx, s, cellOpt(j)).then((c2) => { if (G.dead) c2?.kill(); else G.cells[j] = c2; }); }); return; }
      S2.syms[i] = s; laySet(opt, S2);
      from?.kill(); const box = el.querySelector(`[data-cell="${i}"]`); if (!box) return;
      mountOne(box, s, cellOpt(i)).then((c) => { if (G.dead) c?.kill(); else G.cells[i] = c; });
    },
  });
  const cells = await Promise.all(syms.map((s, i) => mountOne(el.querySelector(`[data-cell="${i}"]`), s, cellOpt(i))));
  if (G.dead) { cells.forEach((c) => c?.kill()); return G; }
  G.cells = cells; G.sym = sym; G.push = (bar) => cells[0]?.push?.(bar);
  el.querySelectorAll('.pc-cell').forEach((b) => b.addEventListener('pointerdown', () => { el.querySelectorAll('.pc-cell').forEach((x) => x.classList.toggle('on', x === b)); }, true));
  el.querySelector('.pc-cell')?.classList.add('on');
  return G;
}

/* ---------------- TradingView's own chart (the option): live BSE prices, all of TradingView's tools ---------------- */
let TVP = null;
const tvScript = () => TVP || (TVP = new Promise((ok, bad) => { const sc = document.createElement('script'); sc.src = 'https://s3.tradingview.com/tv.js'; sc.onload = ok; sc.onerror = () => { TVP = null; bad(new Error('no TradingView')); }; document.head.appendChild(sc); }));
export async function mountTV(el, sym, opt = {}) {
  destroy();
  const id = `tvw${Date.now().toString(36)}`;
  el.innerHTML = `<div class="pc pc-tvwrap ${opt.full ? 'pc-full' : ''}">${opt.onSwitch ? `<div class="pc-top">${opt.brand || ''}${symBtn(sym, opt, 'BSE listing')}<span class="pc-mut pc-tvnote">TradingView's chart · BSE listing</span><span class="pc-grow"></span><span class="pc-switch" role="group" aria-label="Chart"><button data-pc="aastra">Aastra</button><button class="on">TradingView</button></span></div>` : ''}<div class="pc-tv" id="${id}"></div></div>`;
  el.querySelector('[data-pc="aastra"]')?.addEventListener('click', () => opt.onSwitch('aastra'));
  el.querySelector('[data-pc="sym"]')?.addEventListener('click', () => opt.onSym?.());
  try {
    await tvScript();
    if (!document.getElementById(id)) return;
    // eslint-disable-next-line no-undef
    new TradingView.widget({
      container_id: id, autosize: true, symbol: 'BSE:' + String(sym).toUpperCase().replace(/[&-]/g, '_'), interval: 'D', timezone: 'Asia/Kolkata', theme: isLight() ? 'light' : 'dark', style: '1', locale: 'in',
      allow_symbol_change: true, hide_side_toolbar: false, withdateranges: true, details: false, save_image: true,
      studies: [{ id: 'MAExp@tv-basicstudies', inputs: { length: 50 } }, { id: 'MAExp@tv-basicstudies', inputs: { length: 200 } }],
    });
  } catch {
    const e = document.getElementById(id);
    if (e) e.innerHTML = `<div class="pc-wait">TradingView's chart could not load (internet?). <a href="https://www.tradingview.com/chart/?symbol=BSE:${encodeURIComponent(sym)}" target="_blank" rel="noopener">Open it on TradingView</a>.</div>`;
  }
}

// symbol name in the top bar; in Aastra Chart mode it is TradingView's symbol-search button (opt.onSym opens the search)
function symBtn(sym, opt, title) {
  if (!opt.onSym) return `<span class="pc-sym" title="${esc(title)}">${esc(sym)}</span>`;
  return `<button class="pc-sym pc-symbtn" data-pc="sym" title="Symbol search (or just start typing a name)">${svg('M10.5 4a6.5 6.5 0 1 1 0 13a6.5 6.5 0 1 1 0-13zM15.3 15.3L20 20', 16)}<span>${esc(sym)}</span></button>`;
}
// which one the member last picked (Aastra by default)
export const pref = () => { try { return localStorage.getItem('aastra_chart_pick') === 'tv' ? 'tv' : 'aastra'; } catch { return 'aastra'; } };
export function show(el, sym, opt = {}) {
  const sw = (w) => { try { localStorage.setItem('aastra_chart_pick', w); } catch { /* private mode */ } show(el, sym, opt); };
  const o = { ...opt, onSwitch: sw };
  return pref() === 'tv' ? mountTV(el, sym, o) : mount(el, sym, o);
}
