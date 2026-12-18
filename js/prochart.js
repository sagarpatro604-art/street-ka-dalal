// Aastra chart (Sagar 18-Dec-2026: "same chart, same feature, same indicators, same UI, same candle UI as TradingView ...
// TradingView chart should be an option"). A TradingView-style charting screen built on TradingView's own open-source
// engine, Lightweight Charts 5.4 (Apache-2.0, lib/lwc-5.4.0.mjs, its licence beside it; the TradingView mark on the
// chart is that licence's attribution and stays). Nothing is copied from TradingView's private site code: the toolbars,
// indicators (prochart_ind.js), drawing tools, legend and dialogs are our own, laid out the way TradingView's are.
//   top bar: timeframe, chart type, Indicators, undo / redo, snapshot, settings, full screen, Aastra / TradingView switch
//   left bar: cursor, trend line, ray, extended line, horizontal line / ray, vertical line, rectangle, Fib retracement,
//             measure, text, magnet, lock, hide, remove all (drawings kept per stock in this browser)
//   legend: OHLC + change on hover, one row per indicator with hide / settings / remove; indicator panes under the price
//   bottom: 1M 3M 6M YTD 1Y 3Y All, auto / log / % scale, IST clock
// Prices: NSE daily closes (open, high, low, close, volume) from the `charts` branch; weekly / monthly made from them.
// Live prices on our own chart: not shown (site rule of 23-Nov-2026); the TradingView option is TradingView's live BSE chart.
// push(bar) is ready for a live feed once one is decided. Facts only, no buy / sell words.

import * as LW from '../lib/lwc-5.4.0.mjs';
import { IND, CATS, heikin, resample } from './prochart_ind.js';

const CHART_URL = 'https://raw.githubusercontent.com/sagarpatro604-art/street-ka-dalal/charts/c/';
const KEY = 'aastra_pro_v1', DKEY = 'aastra_draw_v1';
const TFD = { D: 1, W: 5, M: 21 };                       // trading days per bar (52-week line, future drawing points)
const CAL = { D: 1.45, W: 7, M: 30.44 };                  // calendar days per bar
const TYPES = [['candles', 'Candles'], ['hollow', 'Hollow candles'], ['ha', 'Heikin Ashi'], ['bars', 'Bars'], ['line', 'Line'], ['area', 'Area'], ['baseline', 'Baseline']];
const TOOLS = [
  ['cursor', 'Cross', 'M12 3v18M3 12h18'],
  ['trend', 'Trend line (Alt+T)', 'M4 20L20 4M4 20m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0M20 4m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0'],
  ['ray', 'Ray', 'M4 18L22 6M4 18m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0'],
  ['ext', 'Extended line', 'M1 19L23 5M9 14m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0M15 10m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0'],
  ['hline', 'Horizontal line (Alt+H)', 'M2 12h20M12 12m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0'],
  ['hray', 'Horizontal ray', 'M6 12h16M6 12m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0'],
  ['vline', 'Vertical line (Alt+V)', 'M12 2v20M12 12m-2 0a2 2 0 1 0 4 0a2 2 0 1 0-4 0'],
  ['rect', 'Rectangle', 'M4 6h16v12H4z'],
  ['fib', 'Fib retracement (Alt+F)', 'M3 4h18M3 9h18M3 13h18M3 20h18M5 20L19 4'],
  ['measure', 'Measure (Shift + click)', 'M4 20L20 4M7 17l2 2M10 14l2 2M13 11l2 2M16 8l2 2'],
  ['text', 'Text', 'M5 5h14M12 5v15M9 20h6'],
];
const TOGGLES = [
  ['magnet', 'Magnet: drawings snap to the bar\'s open, high, low or close', 'M6 3v8a6 6 0 0 0 12 0V3h-4v8a2 2 0 0 1-4 0V3z'],
  ['lock', 'Lock all drawings', 'M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4'],
  ['hide', 'Hide all drawings', 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6'],
];
const FIB = [[0, '#787B86'], [0.236, '#F23645'], [0.382, '#FF9800'], [0.5, '#4CAF50'], [0.618, '#089981'], [0.786, '#2962FF'], [1, '#787B86']];
const TWO = new Set(['trend', 'ray', 'ext', 'rect', 'fib', 'measure']);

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
const DEFAULT = () => ({ tf: 'D', type: 'candles', mode: 0, grid: true, up: '#089981', dn: '#F23645', magnet: false, lock: false, hide: false,
  inds: [{ u: uid(), id: 'vol', inp: defInputs('vol') }, { u: uid(), id: 'ema', inp: { n: 50, src: 'close' } }, { u: uid(), id: 'ema', inp: { n: 200, src: 'close' }, sty: { a: { c: '#9C27B0', w: 2 } } }, { u: uid(), id: 'res', inp: {} }] });

// colours: TradingView's own, measured from its chart on 18-Dec-2026 (rising #089981, falling #F23645, volume the same at half strength)
const theme = () => (isLight()
  ? { bg: '#FFFFFF', text: '#131722', muted: '#787B86', grid: 'rgba(42,46,57,0.06)', line: '#E0E3EB', cross: '#9598A1', crossLab: '#131722', panel: '#FFFFFF' }
  : { bg: '#0F0F0F', text: '#D1D4DC', muted: '#787B86', grid: 'rgba(242,242,242,0.06)', line: '#2A2E39', cross: '#9598A1', crossLab: '#363A45', panel: '#131313' });
const alpha = (hex, a) => { const h = hex.replace('#', ''); const n = parseInt(h.length === 3 ? h.split('').map((x) => x + x).join('') : h.slice(0, 6), 16); return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`; };

const fileCache = new Map();
async function chartFile(sym) {
  if (fileCache.has(sym)) return fileCache.get(sym);
  const r = await fetch(`${CHART_URL}${encodeURIComponent(sym)}.json?d=${new Date().toISOString().slice(0, 13)}`);
  if (!r.ok) throw new Error('no chart');
  const d = await r.json();
  fileCache.set(sym, d);
  return d;
}
const toDaily = (f) => f.d.map((t, i) => ({ t, o: f.o[i], h: f.h[i], l: f.l[i], c: f.c[i], v: f.v[i] || 0 })).filter((x) => x.c != null && x.h != null);

/* ======================================================================================================== */
let ACTIVE = null;                                         // one live chart at a time (the screen shows one)

export function destroy() { if (ACTIVE) { ACTIVE.kill(); ACTIVE = null; } }

// mount(el, sym, {onSwitch, fullHref}) draws the whole screen into el
export async function mount(el, sym, opt = {}) {
  destroy();
  const me = { dead: false, kill() { this.dead = true; } };
  ACTIVE = me;
  el.innerHTML = '<div class="pc-wait">Loading chart</div>';
  let f;
  try { f = await chartFile(sym); } catch { if (!me.dead) el.innerHTML = `<div class="pc-wait">No chart for ${esc(sym)} yet: we draw stocks trading Rs 50 lakh or more a day. Try the TradingView chart.</div>`; return; }
  if (me.dead || !el.isConnected) return;
  const S = Object.assign(DEFAULT(), load(KEY, {}));
  const allDraw = load(DKEY, {});
  let draws = allDraw[sym] || [];
  const undo = [], redo = [];
  const daily = toDaily(f);
  let bars = [], view = [], ch = null, main = null, volS = null, volMa = null, series = [], markersApi = null, paneOf = {}, ro = null, raf = 0, sel = null, tool = 'cursor', placing = null, drag = null, sig = '', lastIdx = -1;

  el.innerHTML = `<div class="pc ${opt.full ? 'pc-full' : ''}" tabindex="0">
    <div class="pc-top">
      <span class="pc-sym" title="${esc(f.s || sym)} on NSE">${esc(sym)}</span>
      <span class="pc-sep"></span>
      <span class="pc-tfs">${['D', 'W', 'M'].map((t) => `<button data-tf="${t}" title="${{ D: '1 day', W: '1 week', M: '1 month' }[t]}">${t}</button>`).join('')}</span>
      <span class="pc-sep"></span>
      <span class="pc-dd"><button data-pc="type" title="Chart type">${svg('M7 4v4M7 16v4M5 8h4v8H5zM17 3v5M17 14v7M15 8h4v6h-4z')}<span class="pc-tname"></span></button><div class="pc-menu" data-menu="type" hidden>${TYPES.map(([k, l]) => `<button data-type="${k}">${l}</button>`).join('')}</div></span>
      <span class="pc-sep"></span>
      <button data-pc="ind" class="pc-wide" title="Indicators">${svg('M3 17c3-8 5-8 7-3s4 5 7-5M18 6h4M20 4v4')}<span>Indicators</span></button>
      <span class="pc-sep"></span>
      <button data-pc="undo" title="Undo (Ctrl+Z)">${svg('M9 14L4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3')}</button>
      <button data-pc="redo" title="Redo (Ctrl+Y)">${svg('M15 14l5-5-5-5M20 9H10a6 6 0 0 0 0 12h3')}</button>
      <span class="pc-grow"></span>
      <button data-pc="shot" title="Take a snapshot (picture of the chart)">${svg('M4 8h3l2-3h6l2 3h3v11H4zM12 10a3.5 3.5 0 1 0 0 7a3.5 3.5 0 1 0 0-7')}</button>
      <button data-pc="set" title="Chart settings">${svg('M12 9a3 3 0 1 0 0 6a3 3 0 1 0 0-6M19 12a7 7 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14 3h-4l-.5 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.6 2 3.4 2.4-1c.6.5 1.3.9 2 1.2L10 21h4l.5-2.6c.7-.3 1.4-.7 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2z')}</button>
      <button data-pc="full" title="Full screen">${svg('M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5')}</button>
      ${opt.onSwitch ? '<span class="pc-sep"></span><span class="pc-switch" role="group" aria-label="Chart"><button class="on">Aastra</button><button data-pc="tv" title="TradingView\'s own chart: live BSE prices (TradingView shows how delayed)">TradingView</button></span>' : ''}
    </div>
    <div class="pc-mid">
      <div class="pc-left">${TOOLS.map(([k, t, d]) => `<button data-tool="${k}" title="${t}">${svg(d)}</button>`).join('')}<span class="pc-hr"></span>
        ${TOGGLES.map(([k, t, d]) => `<button data-tg="${k}" title="${t}">${svg(d)}</button>`).join('')}<span class="pc-hr"></span>
        <button data-pc="clear" title="Remove all drawings on ${esc(sym)}">${svg('M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6')}</button></div>
      <div class="pc-stage"><div class="pc-chart"></div><canvas class="pc-draw"></canvas><div class="pc-legs"></div><div class="pc-tip" hidden></div></div>
    </div>
    <div class="pc-bot">
      <span class="pc-ranges">${[['1M', 1], ['3M', 3], ['6M', 6], ['YTD', 'y'], ['1Y', 12], ['3Y', 36], ['All', 0]].map(([l, m]) => `<button data-rg="${m}">${l}</button>`).join('')}</span>
      <span class="pc-grow"></span>
      <span class="pc-clock"></span><span class="pc-sep"></span>
      <button data-mode="2" title="Percent scale">%</button><button data-mode="1" title="Log scale">log</button><button data-mode="0" title="Auto (normal) scale">auto</button>
    </div>
    <div class="pc-modal" hidden></div>
  </div>`;
  const root = el.querySelector('.pc'), box = root.querySelector('.pc-chart'), cv = root.querySelector('.pc-draw'), legs = root.querySelector('.pc-legs'), tip = root.querySelector('.pc-tip'), modal = root.querySelector('.pc-modal'), stage = root.querySelector('.pc-stage');
  const $$ = (s) => root.querySelectorAll(s);
  const persist = () => save(KEY, S);
  const persistDraw = () => { const a = load(DKEY, {}); if (draws.length) a[sym] = draws; else delete a[sym]; save(DKEY, a); };

  function paintBars() {
    $$('[data-tf]').forEach((b) => b.classList.toggle('on', b.dataset.tf === S.tf));
    $$('[data-mode]').forEach((b) => b.classList.toggle('on', +b.dataset.mode === S.mode));
    $$('[data-tool]').forEach((b) => b.classList.toggle('on', b.dataset.tool === tool));
    $$('[data-tg]').forEach((b) => b.classList.toggle('on', !!S[b.dataset.tg]));
    root.querySelector('.pc-tname').textContent = (TYPES.find((t) => t[0] === S.type) || TYPES[0])[1];
    root.classList.toggle('pc-placing', tool !== 'cursor');
  }

  /* ---------------- build the chart (rebuilt whole on any change: 750 bars draw in a few ms) ---------------- */
  function build(keepRange = true) {
    const rng = keepRange && ch ? ch.timeScale().getVisibleLogicalRange() : null;
    const oldN = bars.length;
    if (ch) { ch.remove(); ch = null; }
    const T = theme();
    bars = resample(daily, S.tf);
    bars.tfDays = TFD[S.tf];
    view = S.type === 'ha' ? heikin(bars) : bars;
    ch = LW.createChart(box, {
      autoSize: true,
      layout: { background: { type: 'solid', color: T.bg }, textColor: T.text, fontSize: 12, fontFamily: '-apple-system, BlinkMacSystemFont, "Trebuchet MS", Roboto, Ubuntu, sans-serif', attributionLogo: true,
        panes: { separatorColor: T.line, separatorHoverColor: alpha('#2962FF', 0.25), enableResize: true } },
      grid: { vertLines: { color: T.grid, visible: S.grid }, horzLines: { color: T.grid, visible: S.grid } },
      rightPriceScale: { borderVisible: false, scaleMargins: { top: 0.08, bottom: 0.08 } },
      timeScale: { borderVisible: false, rightOffset: 8, barSpacing: S.tf === 'D' ? 7 : 9, minBarSpacing: 0.6 },
      crosshair: { mode: LW.CrosshairMode.Normal, vertLine: { color: T.cross, style: LW.LineStyle.Dashed, width: 1, labelBackgroundColor: T.crossLab }, horzLine: { color: T.cross, style: LW.LineStyle.Dashed, width: 1, labelBackgroundColor: T.crossLab } },
      localization: { locale: 'en-IN', priceFormatter: (p) => f2(p) },
      handleScroll: { vertTouchDrag: false },
    });
    const up = S.up, dn = S.dn;
    const ohlc = view.map((b) => ({ time: b.t, open: b.o, high: b.h, low: b.l, close: b.c }));
    const line = view.map((b) => ({ time: b.t, value: b.c }));
    const common = { priceLineVisible: true, priceLineStyle: LW.LineStyle.Dotted, lastValueVisible: true };
    if (S.type === 'bars') main = ch.addSeries(LW.BarSeries, { upColor: up, downColor: dn, thinBars: false, ...common });
    else if (S.type === 'line') main = ch.addSeries(LW.LineSeries, { color: '#2962FF', lineWidth: 2, ...common });
    else if (S.type === 'area') main = ch.addSeries(LW.AreaSeries, { lineColor: '#2962FF', topColor: alpha('#2962FF', 0.28), bottomColor: alpha('#2962FF', 0.02), lineWidth: 2, ...common });
    else if (S.type === 'baseline') main = ch.addSeries(LW.BaselineSeries, { baseValue: { type: 'price', price: view[Math.max(0, view.length - 250)]?.c || 0 }, topLineColor: up, topFillColor1: alpha(up, 0.28), topFillColor2: alpha(up, 0.05), bottomLineColor: dn, bottomFillColor1: alpha(dn, 0.05), bottomFillColor2: alpha(dn, 0.28), ...common });
    else if (S.type === 'hollow') main = ch.addSeries(LW.CandlestickSeries, { upColor: 'rgba(0,0,0,0)', downColor: dn, borderUpColor: up, borderDownColor: dn, wickUpColor: up, wickDownColor: dn, ...common });
    else main = ch.addSeries(LW.CandlestickSeries, { upColor: up, downColor: dn, borderVisible: false, wickUpColor: up, wickDownColor: dn, ...common });
    main.setData(['line', 'area', 'baseline'].includes(S.type) ? line : ohlc);
    main.priceScale().applyOptions({ mode: S.mode });
    series = []; paneOf = {}; volS = null; volMa = null;
    let pane = 0;
    const marks = [];
    S.inds.forEach((it) => {
      const def = IND[it.id];
      if (!def) return;
      const inp = { ...defInputs(it.id), ...it.inp };
      const vis = !it.hidden;
      if (def.kind === 'mark') {
        if (it.id === 'res' && vis) (f.res || []).forEach((d) => { const i = bars.findIndex((b) => (b.last || b.t) >= d); if (i >= 0) marks.push({ time: bars[i].t, position: 'belowBar', color: '#FF9800', shape: 'square', size: 0.8, text: 'R' }); });
        return;
      }
      const out = def.calc(bars, inp);
      if (def.kind === 'vol') {
        volS = ch.addSeries(LW.HistogramSeries, { priceScaleId: 'vol', priceFormat: { type: 'volume' }, priceLineVisible: false, lastValueVisible: false, visible: vis });
        volS.setData(bars.map((b, i) => ({ time: b.t, value: b.v, color: alpha(b.c >= b.o ? up : dn, 0.5) })));
        ch.priceScale('vol').applyOptions({ scaleMargins: { top: 0.8, bottom: 0 } });
        if (inp.ma > 0) { const st = sty(it, def.plots[0]); volMa = ch.addSeries(LW.LineSeries, { priceScaleId: 'vol', color: st.c, lineWidth: st.w, priceLineVisible: false, lastValueVisible: false, crosshairMarkerVisible: false, visible: vis }); volMa.setData(pts(out.ma)); }
        series.push({ it, def, out, s: [volS, volMa].filter(Boolean), pane: 0 });
        return;
      }
      const p = def.kind === 'pane' ? ++pane : 0;
      paneOf[it.u] = p;
      const ss = def.plots.map((pl) => {
        const st = sty(it, pl), data = out[pl.k] || [];
        let s;
        if (pl.type === 'hist') {
          s = ch.addSeries(LW.HistogramSeries, { priceLineVisible: false, lastValueVisible: false, visible: vis }, p);
          s.setData(bars.map((b, i) => (data[i] == null ? { time: b.t } : { time: b.t, value: data[i], color: histCol(it.id, data, i, st.c, inp) })));
        } else {
          s = ch.addSeries(LW.LineSeries, { color: st.c, lineWidth: st.w, priceLineVisible: false, lastValueVisible: def.kind === 'pane', crosshairMarkerVisible: false, visible: vis, lineVisible: pl.type !== 'dots', pointMarkersVisible: pl.type === 'dots', pointMarkersRadius: 1.5, lineType: it.id === 'st' ? LW.LineType.WithSteps : LW.LineType.Simple }, p);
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
    // pane heights: price pane gets the room, each indicator pane about a fifth (TradingView's split)
    const ps = ch.panes();
    if (ps.length > 1) { ps[0].setStretchFactor(1); ps.slice(1).forEach((x) => x.setStretchFactor(ps.length > 3 ? 0.22 : 0.28)); }
    const n = bars.length;
    if (rng && oldN) { const shift = n - oldN; ch.timeScale().setVisibleLogicalRange({ from: rng.from + shift, to: rng.to + shift }); }
    else ch.timeScale().setVisibleLogicalRange({ from: Math.max(0, n - (S.tf === 'D' ? 150 : S.tf === 'W' ? 120 : n)), to: n + 8 });
    ch.subscribeCrosshairMove(onMove);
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

  /* ---------------- legend (TradingView: symbol line, OHLC + change, then one row per indicator) ---------------- */
  function legend(i) {
    if (i < 0 || i >= view.length) i = view.length - 1;
    lastIdx = i;
    const b = view[i], pb = view[i - 1], chg = pb ? b.c - pb.c : 0, pc = pb ? (100 * chg) / pb.c : 0;
    const col = chg >= 0 ? S.up : S.dn;
    const T = theme();
    const rows = [`<div class="pc-lg pc-lg-main"><b>${esc(sym)}</b><span class="pc-mut">· ${S.tf === 'D' ? '1D' : S.tf === 'W' ? '1W' : '1M'} · NSE</span>
      <span class="pc-ohlc" style="--c:${col}">O<i>${f2(b.o)}</i> H<i>${f2(b.h)}</i> L<i>${f2(b.l)}</i> C<i>${f2(b.c)}</i> <i>${chg >= 0 ? '+' : ''}${f2(chg)} (${pc >= 0 ? '+' : ''}${pc.toFixed(2)}%)</i></span></div>`];
    const byPane = {};
    series.forEach((x) => {
      const { it, def, out } = x;
      const inp = { ...defInputs(it.id), ...it.inp };
      const args = def.inputs.filter(([k]) => k !== 'src' && k !== 'div').map(([k]) => inp[k]).join(' ');
      let vals;
      if (def.kind === 'vol') vals = `<i style="color:${alpha(chg >= 0 ? S.up : S.dn, 1)}">${fv(bars[i]?.v)}</i>${inp.ma > 0 ? ` <i style="color:${sty(it, def.plots[0]).c}">${fv(out.ma[i])}</i>` : ''}`;
      else vals = def.plots.map((pl) => (out[pl.k]?.[i] == null ? '' : `<i style="color:${sty(it, pl).c}">${fnum(out[pl.k][i])}</i>`)).join(' ');
      const row = `<div class="pc-lg ${it.hidden ? 'pc-off' : ''}" data-u="${it.u}"><span class="pc-nm">${esc(def.kind === 'vol' ? 'Vol' : def.short || def.name)}${args ? ` <span class="pc-mut">${esc(args)}</span>` : ''}</span> ${vals}
        <span class="pc-lgb"><button data-lg="eye" title="${it.hidden ? 'Show' : 'Hide'}">${svg(it.hidden ? 'M3 3l18 18M10.6 6.1A9.8 9.8 0 0 1 12 6c6 0 10 6 10 6a17 17 0 0 1-3.2 3.7M6.6 6.6A17 17 0 0 0 2 12s4 6 10 6a9.6 9.6 0 0 0 5.4-1.6' : 'M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12zM12 10a2 2 0 1 0 0 4a2 2 0 1 0 0-4', 15)}</button>${def.inputs.length || def.plots.length ? `<button data-lg="set" title="Settings">${svg('M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M14 4v4M8 10v4M16 16v4', 15)}</button>` : ''}<button data-lg="del" title="Remove">${svg('M6 6l12 12M18 6L6 18', 15)}</button></span></div>`;
      (byPane[x.pane] ||= []).push(row);
    });
    (byPane[0] || []).forEach((r) => rows.push(r));
    let html = `<div class="pc-legblk" style="top:6px">${rows.join('')}</div>`;
    const ps = ch.panes(), top0 = box.getBoundingClientRect().top;
    ps.slice(1).forEach((p, k) => { const e = p.getHTMLElement(); if (!e || !byPane[k + 1]) return; html += `<div class="pc-legblk" style="top:${Math.round(e.getBoundingClientRect().top - top0 + 4)}px">${byPane[k + 1].join('')}</div>`; });
    legs.innerHTML = html;
    legs.style.color = T.text;
  }
  function onMove(p) {
    if (!p || p.logical == null || p.logical < 0 || p.logical >= view.length) legend(-1);
    else { const i = Math.round(p.logical); if (i !== lastIdx) legend(i); }
    if (placing && p?.point) { placing.p2 = toPt(p.point.x, p.point.y, false); dirty(); }
  }

  /* ---------------- drawings: our own layer over the price pane ---------------- */
  const priceW = () => { try { return ch.priceScale('right').width(); } catch { return 60; } };
  const paneRect = () => { const e = ch.panes()[0].getHTMLElement(); const r = e.getBoundingClientRect(), s = stage.getBoundingClientRect(); return { x: r.left - s.left, y: r.top - s.top, w: r.width - priceW(), h: r.height }; };
  const idxOf = (d) => { let lo = 0, hi = bars.length - 1; if (d > bars[hi].t) return hi + Math.round((Date.parse(d) - Date.parse(bars[hi].t)) / 86400000 / CAL[S.tf]); if (d <= bars[0].t) return 0; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (bars[m].t <= d) lo = m; else hi = m - 1; } return lo; };
  const dateOf = (l) => { const i = Math.round(l), n = bars.length; if (i < n) return bars[Math.max(0, i)].t; return new Date(Date.parse(bars[n - 1].t) + (i - n + 1) * CAL[S.tf] * 86400000).toISOString().slice(0, 10); };
  function toPt(x, y, magnet = S.magnet) {
    const lg = ch.timeScale().coordinateToLogical(x); let p = main.coordinateToPrice(y);
    if (lg == null || p == null) return null;
    const i = Math.round(lg);
    if (magnet && bars[i]) { const b = view[i]; p = [b.o, b.h, b.l, b.c].reduce((m, v) => (Math.abs(v - p) < Math.abs(m - p) ? v : m), b.c); }
    return { d: dateOf(lg), p };
  }
  const X = (pt) => ch.timeScale().logicalToCoordinate(idxOf(pt.d));
  const Y = (pt) => main.priceToCoordinate(pt.p);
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
    if (S.hide) return;
    const all = placing ? [...draws, placing] : draws;
    all.forEach((d) => drawOne(g, d, R, d === sel || d === placing));
  }
  function seg(g, x1, y1, x2, y2, R, k) {   // k: 'seg' | 'ray' | 'ext'
    if (k !== 'seg' && (x1 !== x2 || y1 !== y2)) {
      const dx = x2 - x1, dy = y2 - y1, far = (R.w + R.h) * 4 / Math.hypot(dx, dy);
      if (k === 'ext') { x1 -= dx * far; y1 -= dy * far; }
      x2 += dx * far; y2 += dy * far;
    }
    g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
  }
  function handle(g, x, y) { g.save(); g.fillStyle = theme().bg; g.strokeStyle = '#2962FF'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y, 4.5, 0, Math.PI * 2); g.fill(); g.stroke(); g.restore(); }
  function tag(g, x, y, text, bg, fg = '#fff') { g.font = '11px -apple-system, "Trebuchet MS", Roboto, sans-serif'; const w = g.measureText(text).width + 10; g.fillStyle = bg; g.fillRect(x, y - 9, w, 18); g.fillStyle = fg; g.fillText(text, x + 5, y + 4); return w; }
  function drawOne(g, d, R, on) {
    const c = d.c || '#2962FF';
    g.save(); g.strokeStyle = c; g.fillStyle = c; g.lineWidth = d.w || 1.5;
    const a = d.p1 && X(d.p1), ay = d.p1 && Y(d.p1), b = d.p2 && X(d.p2), by = d.p2 && Y(d.p2);
    if (a == null || ay == null) { g.restore(); return; }
    if (d.k === 'trend') seg(g, a, ay, b ?? a, by ?? ay, R, 'seg');
    else if (d.k === 'ray') seg(g, a, ay, b ?? a, by ?? ay, R, 'ray');
    else if (d.k === 'ext') seg(g, a, ay, b ?? a, by ?? ay, R, 'ext');
    else if (d.k === 'hline' || d.k === 'hray') { g.beginPath(); g.moveTo(d.k === 'hline' ? 0 : a, ay); g.lineTo(R.w, ay); g.stroke(); const t = f2(d.p1.p); g.font = '11px sans-serif'; tag(g, R.w - g.measureText(t).width - 12, ay, t, c); }
    else if (d.k === 'vline') { g.beginPath(); g.moveTo(a, 0); g.lineTo(a, R.h); g.stroke(); }
    else if (d.k === 'rect' && b != null) { g.fillStyle = alpha(c.length === 7 ? c : '#2962FF', 0.14); g.fillRect(Math.min(a, b), Math.min(ay, by), Math.abs(b - a), Math.abs(by - ay)); g.strokeRect(Math.min(a, b), Math.min(ay, by), Math.abs(b - a), Math.abs(by - ay)); }
    else if (d.k === 'fib' && b != null) {
      const x1 = Math.min(a, b), x2 = R.w;
      FIB.forEach(([lv, col], k) => {
        const p = d.p2.p + (d.p1.p - d.p2.p) * lv, y = main.priceToCoordinate(p);
        if (y == null) return;
        if (k) { const p0 = d.p2.p + (d.p1.p - d.p2.p) * FIB[k - 1][0], y0 = main.priceToCoordinate(p0); if (y0 != null) { g.fillStyle = alpha(col, 0.1); g.fillRect(x1, Math.min(y, y0), x2 - x1, Math.abs(y - y0)); } }
        g.strokeStyle = col; g.lineWidth = 1; g.beginPath(); g.moveTo(x1, y); g.lineTo(x2, y); g.stroke();
        g.fillStyle = col; g.font = '11px -apple-system, "Trebuchet MS", Roboto, sans-serif'; g.fillText(`${lv} (${f2(p)})`, x1 + 4, y - 4);
      });
      g.setLineDash([4, 4]); g.strokeStyle = alpha('#787B86', 0.8); seg(g, a, ay, b, by, R, 'seg'); g.setLineDash([]);
    } else if (d.k === 'measure' && b != null) {
      const upw = d.p2.p >= d.p1.p, col = upw ? '#2962FF' : '#F23645';
      g.fillStyle = alpha(col, 0.15); g.fillRect(Math.min(a, b), Math.min(ay, by), Math.abs(b - a), Math.abs(by - ay));
      g.strokeStyle = col; g.beginPath(); g.moveTo((a + b) / 2, ay); g.lineTo((a + b) / 2, by); g.moveTo(a, (ay + by) / 2); g.lineTo(b, (ay + by) / 2); g.stroke();
      const dp = d.p2.p - d.p1.p, pc = (100 * dp) / d.p1.p, nb = idxOf(d.p2.d) - idxOf(d.p1.d), days = Math.round((Date.parse(d.p2.d) - Date.parse(d.p1.d)) / 86400000);
      const t1 = `${dp >= 0 ? '+' : ''}${f2(dp)} (${pc >= 0 ? '+' : ''}${pc.toFixed(2)}%)`, t2 = `${nb} bars, ${days}d`;
      g.font = '12px -apple-system, "Trebuchet MS", Roboto, sans-serif';
      const w = Math.max(g.measureText(t1).width, g.measureText(t2).width) + 16, x = (a + b) / 2 - w / 2, y = upw ? Math.min(ay, by) - 46 : Math.max(ay, by) + 8;
      g.fillStyle = col; g.fillRect(x, y, w, 38); g.fillStyle = '#fff'; g.fillText(t1, x + 8, y + 15); g.fillText(t2, x + 8, y + 31);
    } else if (d.k === 'text') { g.font = `${d.fs || 14}px -apple-system, "Trebuchet MS", Roboto, sans-serif`; g.fillText(d.t || 'Text', a, ay); }
    if (on) { handle(g, a, ay); if (b != null && TWO.has(d.k)) handle(g, b, by); }
    g.restore();
  }
  // which drawing (and which end) is under the pointer
  function hit(x, y) {
    const R = paneRect(); x -= R.x; y -= R.y;
    const near = (px, py) => px != null && py != null && Math.hypot(px - x, py - y) < 7;
    const dl = (x1, y1, x2, y2, k) => { if (x1 == null || y1 == null || x2 == null || y2 == null) return Infinity; const dx = x2 - x1, dy = y2 - y1, L = dx * dx + dy * dy; let t = L ? ((x - x1) * dx + (y - y1) * dy) / L : 0; if (k === 'seg') t = Math.max(0, Math.min(1, t)); else if (k === 'ray') t = Math.max(0, t); return Math.hypot(x1 + t * dx - x, y1 + t * dy - y); };
    for (let i = draws.length - 1; i >= 0; i--) {
      const d = draws[i], a = X(d.p1), ay = Y(d.p1), b = d.p2 && X(d.p2), by = d.p2 && Y(d.p2);
      if (near(a, ay)) return { d, end: 'p1' };
      if (d.p2 && TWO.has(d.k) && near(b, by)) return { d, end: 'p2' };
      let on = false;
      if (d.k === 'trend') on = dl(a, ay, b, by, 'seg') < 6;
      else if (d.k === 'ray') on = dl(a, ay, b, by, 'ray') < 6;
      else if (d.k === 'ext') on = dl(a, ay, b, by, 'ext') < 6;
      else if (d.k === 'hline') on = Math.abs(y - ay) < 6;
      else if (d.k === 'hray') on = Math.abs(y - ay) < 6 && x >= a - 6;
      else if (d.k === 'vline') on = Math.abs(x - a) < 6;
      else if (d.k === 'fib' && b != null) on = x >= Math.min(a, b) - 4 && (FIB.some(([lv]) => { const yy = main.priceToCoordinate(d.p2.p + (d.p1.p - d.p2.p) * lv); return yy != null && Math.abs(y - yy) < 5; }) || dl(a, ay, b, by, 'seg') < 6);
      else if (['rect', 'measure'].includes(d.k) && b != null) on = x >= Math.min(a, b) - 4 && x <= Math.max(a, b) + 4 && y >= Math.min(ay, by) - 4 && y <= Math.max(ay, by) + 4;
      else if (d.k === 'text') on = x >= a - 4 && x <= a + 160 && y >= ay - 18 && y <= ay + 6;
      if (on) return { d, end: 'all' };
    }
    return null;
  }
  const snap = () => JSON.stringify(draws);
  function record() { undo.push(snap()); if (undo.length > 60) undo.shift(); redo.length = 0; }
  function commit() { persistDraw(); dirty(); }
  let eat = false;
  function onDown(e) {
    eat = false;
    if (e.button !== 0 || S.lock && tool === 'cursor' && !e.shiftKey) { if (S.lock) { sel = null; dirty(); } return; }
    const s = stage.getBoundingClientRect(), x = e.clientX - s.left, y = e.clientY - s.top, R = paneRect();
    if (x < R.x || x > R.x + R.w || y < R.y || y > R.y + R.h) return;         // only the price pane takes drawings
    const pt = toPt(x - R.x, y - R.y);
    let t = tool;
    if (t === 'cursor' && e.shiftKey && !placing) t = 'measure';                 // TradingView: shift + click measures
    if (t !== 'cursor') {
      e.stopPropagation(); e.preventDefault(); eat = true;
      if (!pt) return;
      if (placing) { placing.p2 = pt; record(); draws.push(placing); sel = placing; placing = null; if (sel.k === 'measure') { draws.pop(); sel = null; } commit(); setTool('cursor'); return; }
      if (TWO.has(t)) { placing = { id: uid(), k: t, p1: pt, p2: { ...pt }, c: t === 'fib' ? '#787B86' : '#2962FF', w: t === 'fib' ? 1 : 1.5 }; dirty(); return; }
      let d = { id: uid(), k: t, p1: pt, c: '#2962FF', w: 1.5 };
      if (t === 'text') { const txt = prompt('Text on the chart'); if (!txt) { setTool('cursor'); return; } d = { ...d, t: txt.slice(0, 120), fs: 14 }; }
      record(); draws.push(d); sel = d; commit(); setTool('cursor'); return;
    }
    const h = hit(x, y);
    if (h) {
      e.stopPropagation(); e.preventDefault(); eat = true;
      sel = h.d; record();
      drag = { h, start: toPt(x - R.x, y - R.y, false), orig: JSON.parse(JSON.stringify(h.d)), moved: false };
      dirty(); return;
    }
    if (sel) { sel = null; dirty(); }
  }
  function onPMove(e) {
    const s = stage.getBoundingClientRect(), x = e.clientX - s.left, y = e.clientY - s.top, R = paneRect();
    if (drag) {
      e.stopPropagation(); e.preventDefault();
      const now = toPt(x - R.x, y - R.y, drag.h.end !== 'all' && S.magnet);
      if (!now || !drag.start) return;
      const d = drag.h.d, o = drag.orig;
      drag.moved = true;
      if (drag.h.end === 'all') {
        const dl = idxOf(now.d) - idxOf(drag.start.d), dp = now.p - drag.start.p;
        const mv = (q) => ({ d: dateOf(idxOf(q.d) + dl), p: q.p + dp });
        d.p1 = mv(o.p1); if (o.p2) d.p2 = mv(o.p2);
      } else d[drag.h.end] = now;
      dirty(); return;
    }
    if (tool === 'cursor' && !placing) stage.style.cursor = hit(x, y) ? 'pointer' : '';
  }
  function onUp() { if (drag) { if (!drag.moved) undo.pop(); else commit(); drag = null; } }
  function setTool(t) { tool = t; if (t === 'cursor') placing = null; paintBars(); dirty(); }
  function delSel() { if (!sel) return; record(); draws = draws.filter((d) => d !== sel); sel = null; commit(); }
  function editSel() {
    if (!sel) return;
    const cols = ['#2962FF', '#F23645', '#089981', '#FF9800', '#9C27B0', '#787B86', '#131722', '#FFFFFF'];
    openModal(`<h3>${esc({ trend: 'Trend line', ray: 'Ray', ext: 'Extended line', hline: 'Horizontal line', hray: 'Horizontal ray', vline: 'Vertical line', rect: 'Rectangle', fib: 'Fib retracement', text: 'Text' }[sel.k] || 'Drawing')}</h3>
      <label class="pc-f"><span>Colour</span><span class="pc-sw">${cols.map((c) => `<button data-col="${c}" style="background:${c}" class="${sel.c === c ? 'on' : ''}"></button>`).join('')}</span></label>
      <label class="pc-f"><span>Line width</span><select data-k="w">${[1, 1.5, 2, 3, 4].map((w) => `<option ${+sel.w === w ? 'selected' : ''}>${w}</option>`).join('')}</select></label>
      ${sel.k === 'text' ? `<label class="pc-f"><span>Text</span><input data-k="t" value="${esc(sel.t)}"></label>` : ''}
      <div class="pc-btns"><button data-m="delsel" class="pc-danger">Remove</button><span class="pc-grow"></span><button data-m="close">Cancel</button><button data-m="oksel" class="pc-ok">Ok</button></div>`, (m, act, el2) => {
      if (act === 'col') { m.querySelectorAll('[data-col]').forEach((b) => b.classList.toggle('on', b === el2)); return; }
      if (act === 'delsel') { delSel(); return true; }
      if (act === 'oksel') { record(); const c = m.querySelector('[data-col].on')?.dataset.col; if (c) sel.c = c; sel.w = +m.querySelector('[data-k="w"]').value; const t = m.querySelector('[data-k="t"]'); if (t) sel.t = t.value.slice(0, 120); commit(); return true; }
    });
  }

  /* ---------------- dialogs ---------------- */
  let modalAct = null;
  function openModal(html, act) { modal.innerHTML = `<div class="pc-dlg">${html}</div>`; modal.hidden = false; modalAct = act; modal.querySelector('input')?.focus(); }
  function closeModal() { modal.hidden = true; modal.innerHTML = ''; modalAct = null; root.focus(); }
  modal.addEventListener('click', (e) => {
    if (e.target === modal) { closeModal(); return; }
    const b = e.target.closest('[data-m],[data-add],[data-col],[data-cat]');
    if (!b) return;
    if (b.dataset.m === 'close') { closeModal(); return; }
    const act = b.dataset.add ? 'add' : b.dataset.col ? 'col' : b.dataset.cat ? 'cat' : b.dataset.m;
    if (modalAct && modalAct(modal, act, b) === true) closeModal();
  });
  function indDialog() {
    let cat = 'All', q = '';
    const list = () => Object.entries(IND).filter(([, d]) => (cat === 'All' || d.cat === cat) && (!q || `${d.name} ${d.short || ''}`.toLowerCase().includes(q)));
    const paint2 = () => { modal.querySelector('.pc-ilist').innerHTML = list().map(([k, d]) => `<button data-add="${k}"><span>${esc(d.name)}</span><small>${esc(d.cat)}${S.inds.some((x) => x.id === k) ? ' · on chart' : ''}</small></button>`).join('') || '<p class="pc-mut">Nothing matches.</p>'; modal.querySelectorAll('[data-cat]').forEach((b) => b.classList.toggle('on', b.dataset.cat === cat)); };
    openModal(`<div class="pc-dh"><h3>Indicators</h3><button data-m="close" title="Close">${svg('M6 6l12 12M18 6L6 18')}</button></div>
      <input class="pc-search" placeholder="Search" aria-label="Search indicators">
      <div class="pc-ibody"><div class="pc-cats">${['All', ...CATS].map((c) => `<button data-cat="${c}">${c === 'Aastra' ? 'Aastra (ours)' : c}</button>`).join('')}</div><div class="pc-ilist"></div></div>
      <p class="pc-mut pc-fine">Worked out from NSE daily prices with the standard formulas. Click to add; add the same one twice for two lengths.</p>`, (m, act, b) => {
      if (act === 'cat') { cat = b.dataset.cat; paint2(); return; }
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
      ${def.inputs.length ? '<p class="pc-sec">Inputs</p>' : ''}${def.inputs.map(([k, l, v]) => k === 'src'
        ? `<label class="pc-f"><span>${esc(l)}</span><select data-in="${k}">${SRC.map((s) => `<option ${inp[k] === s ? 'selected' : ''}>${s}</option>`).join('')}</select></label>`
        : `<label class="pc-f"><span>${esc(l)}</span><input type="number" step="${String(v).includes('.') ? '0.01' : '1'}" data-in="${k}" value="${esc(inp[k])}"></label>`).join('')}
      ${def.plots.length ? '<p class="pc-sec">Style</p>' : ''}${def.plots.map((pl) => { const st = sty(it, pl); return `<label class="pc-f"><span>${esc(pl.name)}</span><span><input type="color" data-pc-c="${pl.k}" value="${st.c}"> <select data-pc-w="${pl.k}">${[1, 2, 3, 4].map((w) => `<option ${st.w === w ? 'selected' : ''}>${w}</option>`).join('')}</select></span></label>`; }).join('')}
      <div class="pc-btns"><button data-m="def">Defaults</button><span class="pc-grow"></span><button data-m="close">Cancel</button><button data-m="ok" class="pc-ok">Ok</button></div>`, (m, act) => {
      if (act === 'def') { it.inp = defInputs(it.id); delete it.sty; persist(); build(); return true; }
      if (act === 'ok') {
        const ni = {}; m.querySelectorAll('[data-in]').forEach((x) => { const k = x.dataset.in; ni[k] = k === 'src' ? x.value : Number(x.value); if (k !== 'src' && !isFinite(ni[k])) ni[k] = defInputs(it.id)[k]; });
        Object.keys(ni).forEach((k) => { if (/^(n|k|an|t|s|d|f|g|ks|r|a|b|c)$/.test(k) && def.inputs.find((q) => q[0] === k)?.[2] >= 1) ni[k] = Math.max(1, Math.min(500, Math.round(ni[k]))); });
        it.inp = ni; it.sty = {}; m.querySelectorAll('[data-pc-c]').forEach((x) => { it.sty[x.dataset.pcC] = { c: x.value, w: +m.querySelector(`[data-pc-w="${x.dataset.pcC}"]`).value }; });
        persist(); build(); return true;
      }
    });
  }
  function chartSettings() {
    openModal(`<div class="pc-dh"><h3>Chart settings</h3><button data-m="close" title="Close">${svg('M6 6l12 12M18 6L6 18')}</button></div>
      <label class="pc-f"><span>Rising candles</span><input type="color" data-s="up" value="${S.up}"></label>
      <label class="pc-f"><span>Falling candles</span><input type="color" data-s="dn" value="${S.dn}"></label>
      <label class="pc-f"><span>Grid lines</span><input type="checkbox" data-s="grid" ${S.grid ? 'checked' : ''}></label>
      <p class="pc-mut pc-fine">Light or dark follows the site's switch. Settings and drawings stay in this browser.</p>
      <div class="pc-btns"><button data-m="reset">Reset everything</button><span class="pc-grow"></span><button data-m="close">Cancel</button><button data-m="okset" class="pc-ok">Ok</button></div>`, (m, act) => {
      if (act === 'reset') { if (!confirm('Reset the chart to how it started? (Drawings stay.)')) return; Object.assign(S, DEFAULT()); persist(); build(false); return true; }
      if (act === 'okset') { S.up = m.querySelector('[data-s="up"]').value; S.dn = m.querySelector('[data-s="dn"]').value; S.grid = m.querySelector('[data-s="grid"]').checked; persist(); build(); return true; }
    });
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
    g.fillText(`${sym} · NSE · ${S.tf === 'D' ? 'Daily' : S.tf === 'W' ? 'Weekly' : 'Monthly'} · aastrafinai.com`, 10 * k, (out.height - 34 * k));
    const a = document.createElement('a'); a.download = `${sym}_${bars[bars.length - 1].t}.png`; a.href = out.toDataURL('image/png'); a.click();
  }
  root.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || modal.contains(b)) return;
    const menu = root.querySelector('[data-menu="type"]');
    if (b.dataset.tf) { S.tf = b.dataset.tf; persist(); build(false); return; }
    if (b.dataset.type) { S.type = b.dataset.type; menu.hidden = true; persist(); build(); return; }
    if (b.dataset.rg != null) { setRange(b.dataset.rg); return; }
    if (b.dataset.mode != null) { S.mode = +b.dataset.mode; persist(); main.priceScale().applyOptions({ mode: S.mode }); paintBars(); return; }
    if (b.dataset.tool) { setTool(tool === b.dataset.tool && b.dataset.tool !== 'cursor' ? 'cursor' : b.dataset.tool); return; }
    if (b.dataset.tg) { S[b.dataset.tg] = !S[b.dataset.tg]; if (b.dataset.tg === 'lock') sel = null; persist(); paintBars(); dirty(); return; }
    if (b.dataset.lg) {
      const u = b.closest('[data-u]')?.dataset.u, it = S.inds.find((x) => x.u === u);
      if (!it) return;
      if (b.dataset.lg === 'eye') { it.hidden = !it.hidden; persist(); build(); }
      else if (b.dataset.lg === 'set') setDialog(u);
      else if (b.dataset.lg === 'del') { S.inds = S.inds.filter((x) => x !== it); persist(); build(); }
      return;
    }
    const a = b.dataset.pc;
    if (a === 'type') { const r = b.getBoundingClientRect(); menu.style.left = `${r.left}px`; menu.style.top = `${r.bottom}px`; menu.hidden = !menu.hidden; return; }
    menu.hidden = true;
    if (a === 'ind') indDialog();
    else if (a === 'undo') { if (undo.length) { redo.push(snap()); draws = JSON.parse(undo.pop()); sel = null; commit(); } }
    else if (a === 'redo') { if (redo.length) { undo.push(snap()); draws = JSON.parse(redo.pop()); sel = null; commit(); } }
    else if (a === 'shot') shot();
    else if (a === 'set') chartSettings();
    else if (a === 'full') { if (document.fullscreenElement) document.exitFullscreen(); else root.requestFullscreen?.(); }
    else if (a === 'clear') { if (draws.length && confirm(`Remove all ${draws.length} drawings on ${sym}?`)) { record(); draws = []; sel = null; commit(); } }
    else if (a === 'tv') opt.onSwitch?.('tv');
  });
  root.addEventListener('dblclick', (e) => { const u = e.target.closest('.pc-lg[data-u] .pc-nm') && e.target.closest('[data-u]')?.dataset.u; if (u) setDialog(u); });
  root.addEventListener('keydown', (e) => {
    if (!modal.hidden) { if (e.key === 'Escape') closeModal(); return; }
    if (e.target.matches('input,select,textarea')) return;
    if ((e.key === 'Delete' || e.key === 'Backspace') && sel) { e.preventDefault(); delSel(); }
    else if (e.key === 'Escape') { setTool('cursor'); sel = null; dirty(); }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); root.querySelector('[data-pc="undo"]').click(); }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); root.querySelector('[data-pc="redo"]').click(); }
    else if (e.altKey && 'thvf'.includes(e.key.toLowerCase())) { e.preventDefault(); setTool({ t: 'trend', h: 'hline', v: 'vline', f: 'fib' }[e.key.toLowerCase()]); }
  });
  stage.addEventListener('pointerdown', onDown, true);
  // the chart engine listens to mouse / touch events too: swallow them while a drawing takes the press
  ['mousedown', 'touchstart'].forEach((t) => stage.addEventListener(t, (e) => { if (eat) { e.stopPropagation(); if (t === 'mousedown') e.preventDefault(); } }, { capture: true, passive: false }));
  ['mousemove', 'touchmove'].forEach((t) => window.addEventListener(t, swallow, { capture: true, passive: false }));
  function swallow(e) { if (drag) { e.stopPropagation(); e.preventDefault(); } }
  stage.addEventListener('dblclick', (e) => { const s = stage.getBoundingClientRect(); const h = hit(e.clientX - s.left, e.clientY - s.top); if (h) { e.stopPropagation(); sel = h.d; editSel(); } }, true);
  window.addEventListener('pointermove', onPMove, true);
  window.addEventListener('pointerup', onUp, true);
  document.addEventListener('click', docClick, true);
  function docClick(e) { if (!root.contains(e.target)) root.querySelector('[data-menu="type"]').hidden = true; }
  function docKey(e) { if (e.key === 'Escape' && !modal.hidden) { e.stopPropagation(); closeModal(); } }
  document.addEventListener('keydown', docKey, true);
  const clk = root.querySelector('.pc-clock');
  const tick = () => { clk.textContent = new Date().toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }) + ' IST'; };
  tick();
  const clkT = setInterval(tick, 1000);
  // light / dark switch on the site: rebuild in the new colours
  const mo = new MutationObserver(() => build());
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  ro = new ResizeObserver(() => { dirty(); if (ch && lastIdx >= 0) legend(lastIdx); });
  ro.observe(stage);
  function cleanup() {
    cancelAnimationFrame(raf); clearInterval(clkT); mo.disconnect(); ro?.disconnect();
    window.removeEventListener('pointermove', onPMove, true); window.removeEventListener('pointerup', onUp, true); ['mousemove', 'touchmove'].forEach((t) => window.removeEventListener(t, swallow, true)); document.removeEventListener('click', docClick, true); document.removeEventListener('keydown', docKey, true);
    try { ch?.remove(); } catch { /* gone */ } ch = null;
  }
  me.kill = function kill() { this.dead = true; cleanup(); };
  build(false);
  raf = requestAnimationFrame(loop);
  // live feed hook (not connected: no live prices on our chart for now, site rule of 23-Nov-2026)
  me.push = (bar) => { if (!bar?.t) return; const lastB = daily[daily.length - 1]; if (bar.t === lastB.t) Object.assign(lastB, bar); else if (bar.t > lastB.t) daily.push(bar); build(); };
  return me;
}

/* ---------------- TradingView's own chart (the option): live BSE prices, all of TradingView's tools ---------------- */
let TVP = null;
const tvScript = () => TVP || (TVP = new Promise((ok, bad) => { const sc = document.createElement('script'); sc.src = 'https://s3.tradingview.com/tv.js'; sc.onload = ok; sc.onerror = () => { TVP = null; bad(new Error('no TradingView')); }; document.head.appendChild(sc); }));
export async function mountTV(el, sym, opt = {}) {
  destroy();
  const id = `tvw${Date.now().toString(36)}`;
  el.innerHTML = `<div class="pc pc-tvwrap ${opt.full ? 'pc-full' : ''}">${opt.onSwitch ? `<div class="pc-top"><span class="pc-sym">${esc(sym)}</span><span class="pc-mut pc-tvnote">TradingView's chart · BSE listing</span><span class="pc-grow"></span><span class="pc-switch" role="group" aria-label="Chart"><button data-pc="aastra">Aastra</button><button class="on">TradingView</button></span></div>` : ''}<div class="pc-tv" id="${id}"></div></div>`;
  el.querySelector('[data-pc="aastra"]')?.addEventListener('click', () => opt.onSwitch('aastra'));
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

// which one the member last picked (Aastra by default)
export const pref = () => { try { return localStorage.getItem('aastra_chart_pick') === 'tv' ? 'tv' : 'aastra'; } catch { return 'aastra'; } };
export function show(el, sym, opt = {}) {
  const sw = (w) => { try { localStorage.setItem('aastra_chart_pick', w); } catch { /* private mode */ } show(el, sym, opt); };
  const o = { ...opt, onSwitch: sw };
  return pref() === 'tv' ? mountTV(el, sym, o) : mount(el, sym, o);
}
