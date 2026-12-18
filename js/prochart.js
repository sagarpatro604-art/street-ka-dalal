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
//   bottom: 1M 3M 6M YTD 1Y 3Y All, auto / log / % scale, IST clock
// Prices: NSE daily closes (open, high, low, close, volume) from the `charts` branch; weekly / monthly made from them.
// Live prices on our own chart: not shown (site rule of 23-Nov-2026); the TradingView option is TradingView's live BSE chart.
// push(bar) is ready for a live feed once one is decided. Facts only, no buy / sell words.

import * as LW from '../lib/lwc-5.4.0.mjs';
import { IND, CATS, heikin, resample } from './prochart_ind.js';
import { ICONS, TOOLS as DT, GROUPS, GROUP_OF, defColor, defWidth, drawKit, migrate } from './prochart_draw.js?v=20261218i';

const CHART_URL = 'https://raw.githubusercontent.com/sagarpatro604-art/street-ka-dalal/charts/c/';
const KEY = 'aastra_pro_v1', DKEY = 'aastra_draw_v1';
const TFD = { D: 1, W: 5, M: 21 };                       // trading days per bar (52-week line, future drawing points)
const CAL = { D: 1.45, W: 7, M: 30.44 };                  // calendar days per bar
const TYPES = [['candles', 'Candles'], ['hollow', 'Hollow candles'], ['ha', 'Heikin Ashi'], ['bars', 'Bars'], ['line', 'Line'], ['area', 'Area'], ['baseline', 'Baseline']];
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
const DEFAULT = () => ({ tf: 'D', type: 'candles', mode: 0, grid: true, up: '#089981', dn: '#F23645', magnet: 0, magMode: 1, keep: false, lock: false, hide: false, cur: 'cross', gsel: {},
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
  if (S.magnet === true) S.magnet = 2; S.magnet = +S.magnet || 0; if (!['cross', 'dot', 'arrow'].includes(S.cur)) S.cur = 'cross'; S.gsel ||= {};
  let draws = migrate(allDraw[sym]);
  const undo = [], redo = [];
  const daily = toDaily(f);
  let bars = [], view = [], ch = null, main = null, volS = null, volMa = null, series = [], markersApi = null, paneOf = {}, ro = null, raf = 0, sel = null, tool = S.cur, placing = null, drag = null, sig = '', lastIdx = -1, free = false, zoomBox = null, tmp = null;

  el.innerHTML = `<div class="pc ${opt.full ? 'pc-full' : ''}" tabindex="0">
    <div class="pc-top">
      ${opt.brand || ''}${symBtn(sym, opt, `${f.s || sym} on NSE`)}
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
      <div class="pc-left"></div>
      <div class="pc-stage"><div class="pc-chart"></div><canvas class="pc-draw"></canvas><div class="pc-legs"></div><div class="pc-tip" hidden></div></div>
    </div>
    <div class="pc-bot">
      <span class="pc-ranges">${[['1M', 1], ['3M', 3], ['6M', 6], ['YTD', 'y'], ['1Y', 12], ['3Y', 36], ['All', 0]].map(([l, m]) => `<button data-rg="${m}">${l}</button>`).join('')}</span>
      <span class="pc-grow"></span>
      <span class="pc-clock"></span><span class="pc-sep"></span>
      <button data-mode="2" title="Percent scale">%</button><button data-mode="1" title="Log scale">log</button><button data-mode="0" title="Auto (normal) scale">auto</button>
    </div>
    <div class="pc-modal" hidden></div>
    <div class="pc-fly" hidden></div>
  </div>`;
  const root = el.querySelector('.pc'), fly = root.querySelector('.pc-fly'), left = root.querySelector('.pc-left'), box = root.querySelector('.pc-chart'), cv = root.querySelector('.pc-draw'), legs = root.querySelector('.pc-legs'), tip = root.querySelector('.pc-tip'), modal = root.querySelector('.pc-modal'), stage = root.querySelector('.pc-stage');
  const $$ = (s) => root.querySelectorAll(s);
  const persist = () => save(KEY, S);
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
      + tb('', 'Lock all drawings', S.lock ? ICONS.lock : ICONS.unlock, 'data-tg="lock"')
      + grp('hide', tb('', S.hide ? 'Show all drawings' : 'Hide all drawings', S.hide ? ICONS.eyeoff : ICONS.eye, 'data-tg="hide"'), 'Hide options') + hr
      + grp('remove', tb('', `Remove drawings on ${sym}`, ICONS.trash, 'data-pc="clear"'), 'Remove options');
  }
  const idle = () => DT[tool]?.p === 'cur' && tool !== 'eraser';
  function paintBars() {
    $$('[data-tf]').forEach((b) => b.classList.toggle('on', b.dataset.tf === S.tf));
    $$('[data-mode]').forEach((b) => b.classList.toggle('on', +b.dataset.mode === S.mode));
    const sc = left.scrollTop; left.innerHTML = leftBar(); left.scrollTop = sc;
    $$('.pc-left [data-tool]').forEach((b) => b.classList.toggle('on', b.dataset.tool === tool && (!idle() || tool !== 'cross') || (b.dataset.tool === 'measure' && tool === 'ruler')));
    $$('[data-tg]').forEach((b) => b.classList.toggle('on', !!S[b.dataset.tg]));
    root.querySelector('.pc-tname').textContent = (TYPES.find((t) => t[0] === S.type) || TYPES[0])[1];
    root.classList.toggle('pc-placing', !idle());
    root.dataset.cur = tool === 'eraser' ? 'eraser' : idle() ? tool : 'cross';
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
      crosshair: { mode: LW.CrosshairMode.Normal, vertLine: { color: T.cross, style: LW.LineStyle.Dashed, width: 1, labelBackgroundColor: T.crossLab, visible: S.cur === 'cross' }, horzLine: { color: T.cross, style: LW.LineStyle.Dashed, width: 1, labelBackgroundColor: T.crossLab, visible: S.cur === 'cross' } },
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
    if (placing && !free && p?.point) { const q = toPt(p.point.x, p.point.y); if (q) { placing.pts[placing.pts.length - 1] = q; dirty(); } }
  }

  /* ---------------- drawings: our own layer over the price pane ---------------- */
  const priceW = () => { try { return ch.priceScale('right').width(); } catch { return 60; } };
  const paneRect = () => { const e = ch.panes()[0].getHTMLElement(); const r = e.getBoundingClientRect(), s = stage.getBoundingClientRect(); return { x: r.left - s.left, y: r.top - s.top, w: r.width - priceW(), h: r.height }; };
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
  const kit = drawKit({ X, Y, xi: (i) => ch.timeScale().logicalToCoordinate(i), yp: (p) => main.priceToCoordinate(p), idxOf, bars: () => bars, f2, fv, alpha, theme });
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
    if (!S.hide) draws.forEach((d) => kit.render(g, d, R, d === sel));
    if (placing) kit.render(g, placing, R, !free);
    if (tmp) kit.render(g, tmp, R, false);
    if (zoomBox) { g.save(); g.fillStyle = alpha('#2962FF', 0.12); g.strokeStyle = '#2962FF'; g.setLineDash([4, 4]); const x = Math.min(zoomBox.x0, zoomBox.x), w = Math.abs(zoomBox.x - zoomBox.x0); g.fillRect(x, 0, w, R.h); g.strokeRect(x, 0, w, R.h); g.restore(); }
  }
  // which drawing is under the pointer (x, y on the drawing canvas): last drawn first
  function hitAt(x, y) { if (S.hide) return null; for (let i = draws.length - 1; i >= 0; i--) { const h = kit.hit(draws[i], x, y); if (h) return { d: draws[i], ...h }; } return null; }
  const newDraw = (k, pts) => ({ id: uid(), k, pts, c: defColor(k), w: defWidth(k), ...(DT[k].txt ? { t: 'Text', fs: 14 } : {}) });
  // long / short position: entry where clicked, stop 3% away, target twice as far, about a sixth of the screen wide
  function setupPos(d, pt) {
    const r = ch.timeScale().getVisibleLogicalRange(), wbars = Math.max(8, Math.round(((r?.to ?? 60) - (r?.from ?? 0)) / 6));
    const end = dateOf(idxOf(pt.d) + wbars), dir = d.k === 'long' ? 1 : -1, st = pt.p * 0.03;
    d.pts = [pt, { d: end, p: pt.p + dir * 2 * st }, { d: end, p: pt.p - dir * st }];
  }
  const snap = () => JSON.stringify(draws);
  function record() { undo.push(snap()); if (undo.length > 60) undo.shift(); redo.length = 0; }
  function commit() { persistDraw(); dirty(); }
  let eat = false;
  function finish() {
    const d = placing; placing = null; free = false;
    if (!d) return;
    if (d.k === 'ruler') { tmp = d; if (!S.keep) setTool(S.cur); dirty(); return; }
    if ((d.k === 'brush' || d.k === 'hl') && d.pts.length < 2) { dirty(); return; }
    record(); draws.push(d); sel = d; commit();
    if (!S.keep) setTool(S.cur); else dirty();
    if (DT[d.k].txt) editSel(true);
  }
  function onDown(e) {
    eat = false;
    if (e.button !== 0) return;
    const s = stage.getBoundingClientRect(), x = e.clientX - s.left, y = e.clientY - s.top, R = paneRect();
    if (x < R.x || x > R.x + R.w || y < R.y || y > R.y + R.h) return;         // only the price pane takes drawings
    const cx = x - R.x, cy = y - R.y;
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
    if (DT[t]?.p === 'cur' && t !== 'eraser') { S.cur = t; ch?.applyOptions({ crosshair: { vertLine: { visible: t === 'cross' }, horzLine: { visible: t === 'cross' } } }); }
    if (GROUP_OF[t]) S.gsel[GROUP_OF[t]] = t;
    persist();
    tool = t; placing = null; free = false; paintBars(); dirty();
  }
  function delSel() { if (!sel) return; record(); draws = draws.filter((d) => d !== sel); sel = null; commit(); }
  function editSel(fresh = false) {
    if (!sel) return;
    const cols = ['#2962FF', '#F23645', '#089981', '#FF9800', '#9C27B0', '#787B86', '#131722', '#FFFFFF'];
    openModal(`<h3>${esc(DT[sel.k]?.n || 'Drawing')}</h3>
      <label class="pc-f"><span>Colour</span><span class="pc-sw">${cols.map((c) => `<button data-col="${c}" style="background:${c}" class="${sel.c === c ? 'on' : ''}"></button>`).join('')}</span></label>
      <label class="pc-f"><span>Line width</span><select data-k="w">${(sel.k === 'hl' ? [8, 14, 20, 28] : [1, 2, 3, 4]).map((w) => `<option ${+sel.w === w ? 'selected' : ''}>${w}</option>`).join('')}</select></label>
      ${DT[sel.k]?.txt ? `<label class="pc-f"><span>Text</span><input data-k="t" value="${esc(sel.t)}" maxlength="200"></label><label class="pc-f"><span>Font size</span><select data-k="fs">${[10, 12, 14, 16, 20, 24, 28].map((v) => `<option ${+sel.fs === v ? 'selected' : ''}>${v}</option>`).join('')}</select></label>` : ''}
      <div class="pc-btns"><button data-m="delsel" class="pc-danger">Remove</button><span class="pc-grow"></span><button data-m="close">Cancel</button><button data-m="oksel" class="pc-ok">Ok</button></div>`, (m, act, el2) => {
      if (act === 'col') { m.querySelectorAll('[data-col]').forEach((b) => b.classList.toggle('on', b === el2)); return; }
      if (act === 'delsel') { delSel(); return true; }
      if (act === 'oksel') { record(); const c = m.querySelector('[data-col].on')?.dataset.col; if (c) sel.c = c; sel.w = +m.querySelector('[data-k="w"]').value; const t = m.querySelector('[data-k="t"]'); if (t) sel.t = t.value.slice(0, 200) || 'Text'; const fs = m.querySelector('[data-k="fs"]'); if (fs) sel.fs = +fs.value; commit(); return true; }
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
    if (b.dataset.fly) { openFly(b.dataset.fly, b); return; }
    if (b.dataset.tool) { const inFly = !!b.closest('.pc-fly'); closeFly(); const k = b.dataset.tool; setTool(tool === k && !idle() && !inFly ? S.cur : k); return; }
    if (b.dataset.mag) { S.magMode = +b.dataset.mag; S.magnet = S.magMode; closeFly(); persist(); paintBars(); return; }
    if (b.dataset.hd) { closeFly(); hideOpt(b.dataset.hd); return; }
    if (b.dataset.rm) { closeFly(); clearOpt(b.dataset.rm); return; }
    if (b.dataset.tg) {
      const k = b.dataset.tg;
      if (k === 'magnet') S.magnet = S.magnet ? 0 : S.magMode || 1; else S[k] = !S[k];
      if (k === 'lock') sel = null;
      persist(); paintBars(); dirty(); return;
    }
    if (b.dataset.lg) {
      const u = b.closest('[data-u]')?.dataset.u, it = S.inds.find((x) => x.u === u);
      if (!it) return;
      if (b.dataset.lg === 'eye') { it.hidden = !it.hidden; persist(); build(); }
      else if (b.dataset.lg === 'set') setDialog(u);
      else if (b.dataset.lg === 'del') { S.inds = S.inds.filter((x) => x !== it); persist(); build(); }
      return;
    }
    const a = b.dataset.pc;
    closeFly();
    if (a === 'type') { const r = b.getBoundingClientRect(); menu.style.left = `${r.left}px`; menu.style.top = `${r.bottom}px`; menu.hidden = !menu.hidden; return; }
    menu.hidden = true;
    if (a === 'ind') indDialog();
    else if (a === 'undo') { if (undo.length) { redo.push(snap()); draws = JSON.parse(undo.pop()); sel = null; commit(); } }
    else if (a === 'redo') { if (redo.length) { undo.push(snap()); draws = JSON.parse(redo.pop()); sel = null; commit(); } }
    else if (a === 'shot') shot();
    else if (a === 'set') chartSettings();
    else if (a === 'full') { if (document.fullscreenElement) document.exitFullscreen(); else (opt.fsRoot || root).requestFullscreen?.(); }
    else if (a === 'sym') opt.onSym?.();
    else if (a === 'clear') clearOpt('draw');
    else if (a === 'tv') opt.onSwitch?.('tv');
  });
  root.addEventListener('dblclick', (e) => { const u = e.target.closest('.pc-lg[data-u] .pc-nm') && e.target.closest('[data-u]')?.dataset.u; if (u) setDialog(u); });
  root.addEventListener('keydown', (e) => {
    if (!modal.hidden) { if (e.key === 'Escape') closeModal(); return; }
    if (e.target.matches('input,select,textarea')) return;
    if ((e.key === 'Delete' || e.key === 'Backspace') && sel) { e.preventDefault(); delSel(); }
    else if (e.key === 'Enter' && placing && DT[placing.k].p === 'multi') { e.preventDefault(); placing.pts.pop(); if (placing.pts.length > 1) finish(); else { placing = null; dirty(); } }
    else if (e.key === 'Escape') { closeFly(); tmp = null; setTool(S.cur); sel = null; dirty(); }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); root.querySelector('[data-pc="undo"]').click(); }
    else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') { e.preventDefault(); root.querySelector('[data-pc="redo"]').click(); }
    else if (e.altKey && e.shiftKey && e.key.toLowerCase() === 'r') { e.preventDefault(); setTool('rect'); }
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
  function docClick(e) { if (!root.contains(e.target)) root.querySelector('[data-menu="type"]').hidden = true; if (!e.target.closest?.('.pc-fly,[data-fly]')) closeFly(); }
  // pop-out menu of a left-bar group (TradingView's flyout: section titles, icon, name, shortcut)
  function openFly(id, btn) {
    if (!fly.hidden && fly.dataset.id === id) { closeFly(); return; }
    const row = (attr, ic, name, kb = '', on = false) => `<button class="pc-fi ${on ? 'on' : ''}" ${attr}>${ic}<span>${esc(name)}</span><kbd>${esc(kb)}</kbd></button>`;
    const g = GROUPS.find((x) => x.id === id);
    let html = '';
    if (g) html = g.s.map(([h, ks]) => `${h ? `<p class="pc-fh">${esc(h.toUpperCase())}</p>` : ''}${ks.map((k) => row(`data-tool="${k}"`, ICONS[k], DT[k].n, DT[k].kb, k === tool)).join('')}`).join('');
    else if (id === 'magnet') html = row('data-mag="1"', ICONS.magnet, 'Weak magnet', '', S.magMode === 1) + row('data-mag="2"', ICONS.magnet2, 'Strong magnet', '', S.magMode === 2);
    else if (id === 'hide') { const ih = S.inds.length && S.inds.every((x) => x.hidden); html = row('data-hd="draw"', ICONS.eye, S.hide ? 'Show drawings' : 'Hide drawings') + row('data-hd="ind"', ICONS.eye, ih ? 'Show indicators' : 'Hide indicators') + row('data-hd="all"', ICONS.eyeoff, S.hide && ih ? 'Show all' : 'Hide all'); }
    else if (id === 'remove') html = row('data-rm="draw"', ICONS.trash, `Remove ${draws.length} drawing${draws.length === 1 ? '' : 's'}`) + row('data-rm="ind"', ICONS.trash, `Remove ${S.inds.length} indicator${S.inds.length === 1 ? '' : 's'}`) + row('data-rm="all"', ICONS.trash, 'Remove drawings and indicators');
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
    if (k !== 'ind' && draws.length) { if (!confirm(`Remove all ${draws.length} drawings on ${sym}?`)) return; record(); draws = []; sel = null; commit(); }
    if (k !== 'draw' && S.inds.length) { if (k === 'ind' && !confirm(`Remove all ${S.inds.length} indicators?`)) return; S.inds = []; persist(); build(); }
    paintBars();
  }
  function docKey(e) { if (e.key !== 'Escape') return; if (!modal.hidden) { e.stopPropagation(); closeModal(); } else if (!fly.hidden) { e.stopPropagation(); closeFly(); } }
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
