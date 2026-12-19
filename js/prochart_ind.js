// Aastra chart indicators (Sagar 18-Dec-2026: "same chart, same features, same indicators as TradingView").
// Every indicator is worked out here in the browser from the stock's own NSE daily prices, with the usual textbook
// formulas (the ones TradingView's built-ins use: Wilder smoothing for RSI / ATR / ADX, population standard deviation
// for Bollinger Bands). Each returns arrays the same length as the bars; null where there is not enough history yet.
// Pure functions, no DOM: tests/test_prochart_ind.mjs checks them against hand-worked numbers.

export const sma = (a, n) => { const o = Array(a.length).fill(null); let s = 0, k = 0; for (let i = 0; i < a.length; i++) { const v = a[i]; if (v == null) { s = 0; k = 0; continue; } s += v; k++; if (k > n) { s -= a[i - n]; k = n; } if (k === n) o[i] = s / n; } return o; };
export const ema = (a, n) => { const o = Array(a.length).fill(null); const al = 2 / (n + 1); let p = null, s = 0, k = 0; for (let i = 0; i < a.length; i++) { const v = a[i]; if (v == null) continue; if (p == null) { s += v; k++; if (k === n) { p = s / n; o[i] = p; } continue; } p = al * v + (1 - al) * p; o[i] = p; } return o; };
export const rma = (a, n) => { const o = Array(a.length).fill(null); let p = null, s = 0, k = 0; for (let i = 0; i < a.length; i++) { const v = a[i]; if (v == null) continue; if (p == null) { s += v; k++; if (k === n) { p = s / n; o[i] = p; } continue; } p = (p * (n - 1) + v) / n; o[i] = p; } return o; };
export const wma = (a, n) => { const o = Array(a.length).fill(null); const d = (n * (n + 1)) / 2; for (let i = n - 1; i < a.length; i++) { let s = 0, ok = true; for (let j = 0; j < n; j++) { const v = a[i - j]; if (v == null) { ok = false; break; } s += v * (n - j); } if (ok) o[i] = s / d; } return o; };
export const hma = (a, n) => { const h = wma(a, Math.max(1, Math.round(n / 2))), f = wma(a, n); const d = a.map((_, i) => (h[i] == null || f[i] == null ? null : 2 * h[i] - f[i])); return wma(d, Math.max(1, Math.round(Math.sqrt(n)))); };
export const stdev = (a, n) => { const m = sma(a, n); return a.map((_, i) => { if (m[i] == null) return null; let s = 0; for (let j = 0; j < n; j++) s += (a[i - j] - m[i]) ** 2; return Math.sqrt(s / n); }); };
const hiN = (a, n, i) => { let m = -Infinity; for (let j = Math.max(0, i - n + 1); j <= i; j++) m = Math.max(m, a[j]); return m; };
const loN = (a, n, i) => { let m = Infinity; for (let j = Math.max(0, i - n + 1); j <= i; j++) m = Math.min(m, a[j]); return m; };
const src = (b, s) => b.map((x) => (s === 'open' ? x.o : s === 'high' ? x.h : s === 'low' ? x.l : s === 'hl2' ? (x.h + x.l) / 2 : s === 'hlc3' ? (x.h + x.l + x.c) / 3 : s === 'ohlc4' ? (x.o + x.h + x.l + x.c) / 4 : x.c));
export const tr = (b) => b.map((x, i) => (i ? Math.max(x.h - x.l, Math.abs(x.h - b[i - 1].c), Math.abs(x.l - b[i - 1].c)) : x.h - x.l));
export const atr = (b, n) => rma(tr(b), n);
export const rsi = (a, n) => {
  const up = a.map((v, i) => (i ? Math.max(v - a[i - 1], 0) : null)), dn = a.map((v, i) => (i ? Math.max(a[i - 1] - v, 0) : null));
  const u = rma(up, n), d = rma(dn, n);
  return a.map((_, i) => (u[i] == null ? null : d[i] === 0 ? 100 : u[i] === 0 ? 0 : 100 - 100 / (1 + u[i] / d[i])));
};
// pivots: a bar higher / lower than `l` bars on its left and `r` on its right (TradingView ta.pivothigh / pivotlow)
export const pivots = (a, l, r, hi) => { const o = []; for (let i = l; i < a.length - r; i++) { const v = a[i]; if (v == null) continue; let ok = true; for (let j = i - l; j <= i + r && ok; j++) if (j !== i && a[j] != null && (hi ? a[j] >= v : a[j] <= v)) ok = false; if (ok) o.push(i); } return o; };

// ---- the list, as shown in the Indicators dialog ----
// kind: 'over' = drawn on the price chart, 'pane' = its own pane under it. plots: k, name, colour, type (line / hist / dots)
const P = (k, name, c, type = 'line', w = 1) => ({ k, name, c, type, w });
export const IND = {
  // Volume profile, visible range: drawn by prochart.js (volume of the bars on screen at each price); no lines here
  vrvp: { name: 'Volume profile (visible range)', short: 'VPVR', cat: 'Volume', kind: 'vp', inputs: [['rows', 'Rows', 24], ['va', 'Value area volume %', 70]], plots: [], calc: () => ({}) },
  // indicator on indicator: moving average of another indicator's first line (worked out in prochart.js build)
  maon: { name: 'Moving average on an indicator', short: 'MA', cat: 'Moving averages', kind: 'on', inputs: [['n', 'Length', 9], ['ty', 'Type', 'EMA', ['EMA', 'SMA', 'WMA']]], plots: [P('a', 'MA', '#FF6D00', 'line', 1)],
    calc: (b, i) => { const c = b.map((x) => x.c), n = Math.max(1, Math.round(i.n)); return { a: i.ty === 'SMA' ? sma(c, n) : i.ty === 'WMA' ? wma(c, n) : ema(c, n) }; } },
  vol: { name: 'Volume', cat: 'Volume', kind: 'vol', inputs: [['ma', 'Volume MA length (0 = off)', 20]], plots: [P('ma', 'Volume MA', '#2962FF')],
    calc: (b, i) => ({ v: b.map((x) => x.v), ma: i.ma > 0 ? sma(b.map((x) => x.v), i.ma) : [] }) },
  sma: { name: 'Moving Average (SMA)', short: 'MA', cat: 'Moving averages', kind: 'over', inputs: [['n', 'Length', 50], ['src', 'Source', 'close']], plots: [P('a', 'MA', '#2962FF', 'line', 2)], calc: (b, i) => ({ a: sma(src(b, i.src), i.n) }) },
  ema: { name: 'Moving Average Exponential (EMA)', short: 'EMA', cat: 'Moving averages', kind: 'over', inputs: [['n', 'Length', 20], ['src', 'Source', 'close']], plots: [P('a', 'EMA', '#FF9800', 'line', 2)], calc: (b, i) => ({ a: ema(src(b, i.src), i.n) }) },
  wma: { name: 'Moving Average Weighted (WMA)', short: 'WMA', cat: 'Moving averages', kind: 'over', inputs: [['n', 'Length', 20]], plots: [P('a', 'WMA', '#AB47BC', 'line', 2)], calc: (b, i) => ({ a: wma(src(b, 'close'), i.n) }) },
  hma: { name: 'Hull Moving Average', short: 'HMA', cat: 'Moving averages', kind: 'over', inputs: [['n', 'Length', 21]], plots: [P('a', 'HMA', '#00BCD4', 'line', 2)], calc: (b, i) => ({ a: hma(src(b, 'close'), i.n) }) },
  vwma: { name: 'Volume Weighted Moving Average', short: 'VWMA', cat: 'Moving averages', kind: 'over', inputs: [['n', 'Length', 20]], plots: [P('a', 'VWMA', '#8D6E63', 'line', 2)],
    calc: (b, i) => { const pv = sma(b.map((x) => x.c * x.v), i.n), v = sma(b.map((x) => x.v), i.n); return { a: pv.map((x, k) => (x == null || !v[k] ? null : x / v[k])) }; } },
  ribbon: { name: 'EMA 20 / 50 / 100 / 200', short: 'EMA ribbon', cat: 'Moving averages', kind: 'over', inputs: [['a', 'Fast', 20], ['b', 'Medium', 50], ['c', 'Slow', 100], ['d', 'Long', 200]],
    plots: [P('a', 'EMA 1', '#F7525F', 'line', 1), P('b', 'EMA 2', '#FF9800', 'line', 1), P('c', 'EMA 3', '#2962FF', 'line', 2), P('d', 'EMA 4', '#9C27B0', 'line', 2)],
    calc: (b, i) => { const c = src(b, 'close'); return { a: ema(c, i.a), b: ema(c, i.b), c: ema(c, i.c), d: ema(c, i.d) }; } },
  bb: { name: 'Bollinger Bands', short: 'BB', cat: 'Volatility', kind: 'over', inputs: [['n', 'Length', 20], ['k', 'StdDev', 2]],
    plots: [P('m', 'Basis', '#2962FF'), P('u', 'Upper', '#F23645'), P('l', 'Lower', '#089981')],
    calc: (b, i) => { const c = src(b, 'close'), m = sma(c, i.n), s = stdev(c, i.n); return { m, u: m.map((x, k) => (x == null ? null : x + i.k * s[k])), l: m.map((x, k) => (x == null ? null : x - i.k * s[k])) }; } },
  kc: { name: 'Keltner Channels', short: 'KC', cat: 'Volatility', kind: 'over', inputs: [['n', 'Length', 20], ['k', 'Multiplier', 2], ['an', 'ATR length', 10]],
    plots: [P('m', 'Basis', '#2962FF'), P('u', 'Upper', '#2962FF'), P('l', 'Lower', '#2962FF')],
    calc: (b, i) => { const m = ema(src(b, 'close'), i.n), a = atr(b, i.an); return { m, u: m.map((x, k) => (x == null || a[k] == null ? null : x + i.k * a[k])), l: m.map((x, k) => (x == null || a[k] == null ? null : x - i.k * a[k])) }; } },
  dc: { name: 'Donchian Channels', short: 'DC', cat: 'Volatility', kind: 'over', inputs: [['n', 'Length', 20]],
    plots: [P('u', 'Upper', '#2962FF'), P('m', 'Basis', '#FF6D00'), P('l', 'Lower', '#2962FF')],
    calc: (b, i) => { const h = b.map((x) => x.h), l = b.map((x) => x.l); const u = b.map((_, k) => (k < i.n - 1 ? null : hiN(h, i.n, k))), lo = b.map((_, k) => (k < i.n - 1 ? null : loN(l, i.n, k))); return { u, l: lo, m: u.map((x, k) => (x == null ? null : (x + lo[k]) / 2)) }; } },
  st: { name: 'Supertrend', short: 'Supertrend', cat: 'Trend', kind: 'over', inputs: [['n', 'ATR length', 10], ['k', 'Factor', 3]],
    plots: [P('up', 'Up trend', '#089981', 'line', 2), P('dn', 'Down trend', '#F23645', 'line', 2)],
    calc: (b, i) => {
      const a = atr(b, i.n), up = Array(b.length).fill(null), dn = Array(b.length).fill(null);
      let fu = null, fl = null, dir = 1;
      b.forEach((x, k) => {
        if (a[k] == null) return;
        const hl = (x.h + x.l) / 2, bu = hl + i.k * a[k], bl = hl - i.k * a[k], pc = k ? b[k - 1].c : x.c;
        fu = fu == null || bu < fu || pc > fu ? bu : fu;
        fl = fl == null || bl > fl || pc < fl ? bl : fl;
        if (dir === 1 && x.c < fl) dir = -1; else if (dir === -1 && x.c > fu) dir = 1;
        if (dir === 1) up[k] = fl; else dn[k] = fu;
      });
      return { up, dn };
    } },
  psar: { name: 'Parabolic SAR', short: 'SAR', cat: 'Trend', kind: 'over', inputs: [['s', 'Start', 0.02], ['inc', 'Increment', 0.02], ['mx', 'Max value', 0.2]], plots: [P('a', 'SAR', '#2962FF', 'dots')],
    calc: (b, i) => {
      const o = Array(b.length).fill(null); if (b.length < 3) return { a: o };
      let up = b[1].c >= b[0].c, af = i.s, ep = up ? b[0].h : b[0].l, sar = up ? b[0].l : b[0].h;
      for (let k = 1; k < b.length; k++) {
        sar = sar + af * (ep - sar);
        if (up) { sar = Math.min(sar, b[k - 1].l, b[Math.max(0, k - 2)].l); if (b[k].l < sar) { up = false; sar = ep; ep = b[k].l; af = i.s; } else if (b[k].h > ep) { ep = b[k].h; af = Math.min(af + i.inc, i.mx); } }
        else { sar = Math.max(sar, b[k - 1].h, b[Math.max(0, k - 2)].h); if (b[k].h > sar) { up = true; sar = ep; ep = b[k].h; af = i.s; } else if (b[k].l < ep) { ep = b[k].l; af = Math.min(af + i.inc, i.mx); } }
        o[k] = sar;
      }
      return { a: o };
    } },
  ichi: { name: 'Ichimoku Cloud', short: 'Ichimoku', cat: 'Trend', kind: 'over', inputs: [['t', 'Conversion line', 9], ['k', 'Base line', 26], ['s', 'Leading span B', 52], ['d', 'Lagging / displacement', 26]],
    plots: [P('tk', 'Conversion', '#2962FF'), P('kj', 'Base', '#B71C1C'), P('ch', 'Lagging', '#43A047'), P('sa', 'Leading A', '#A5D6A7'), P('sb', 'Leading B', '#EF9A9A')],
    calc: (b, i) => {
      const h = b.map((x) => x.h), l = b.map((x) => x.l), mid = (n, k) => (k < n - 1 ? null : (hiN(h, n, k) + loN(l, n, k)) / 2);
      const tk = b.map((_, k) => mid(i.t, k)), kj = b.map((_, k) => mid(i.k, k)), sbr = b.map((_, k) => mid(i.s, k));
      const shift = (a, d) => a.map((_, k) => (k - d >= 0 ? a[k - d] : null));       // spans drawn d bars ahead: here shifted onto existing bars
      const sar = tk.map((x, k) => (x == null || kj[k] == null ? null : (x + kj[k]) / 2));
      return { tk, kj, ch: b.map((_, k) => (k + i.d - 1 < b.length ? b[k + i.d - 1].c : null)), sa: shift(sar, i.d - 1), sb: shift(sbr, i.d - 1) };
    } },
  hl52: { name: '52 week high / low', short: '52W', cat: 'Aastra', kind: 'over', inputs: [['n', 'Days', 250]], plots: [P('h', '52W high', '#089981', 'line', 1), P('l', '52W low', '#F23645', 'line', 1)],
    calc: (b, i) => { const n = Math.max(1, Math.round(i.n / (b.tfDays || 1))); return { h: b.map((_, k) => hiN(b.map((x) => x.h), n, k)), l: b.map((_, k) => loN(b.map((x) => x.l), n, k)) }; } },
  res: { name: 'Results days (R)', short: 'Results', cat: 'Aastra', kind: 'mark', inputs: [], plots: [], calc: () => ({}) },
  // ---------- panes ----------
  rsi: { name: 'Relative Strength Index (RSI)', short: 'RSI', cat: 'Momentum', kind: 'pane', inputs: [['n', 'Length', 14], ['ma', 'Smoothing MA (0 = off)', 14], ['div', 'Show divergences (1 = yes)', 0]], levels: [70, 50, 30], band: [30, 70],
    plots: [P('a', 'RSI', '#7E57C2', 'line', 2), P('m', 'RSI-based MA', '#F7B924')],
    calc: (b, i) => { const a = rsi(src(b, 'close'), i.n); return { a, m: i.ma > 0 ? sma(a, i.ma) : [], div: i.div ? divergences(b, a) : [] }; } },
  macd: { name: 'MACD', short: 'MACD', cat: 'Momentum', kind: 'pane', inputs: [['f', 'Fast length', 12], ['s', 'Slow length', 26], ['g', 'Signal smoothing', 9]], levels: [0],
    plots: [P('h', 'Histogram', '#26A69A', 'hist'), P('m', 'MACD', '#2962FF', 'line', 2), P('s', 'Signal', '#FF6D00', 'line', 1)],
    calc: (b, i) => { const c = src(b, 'close'), f = ema(c, i.f), s = ema(c, i.s); const m = f.map((x, k) => (x == null || s[k] == null ? null : x - s[k])); const sg = ema(m, i.g); return { m, s: sg, h: m.map((x, k) => (x == null || sg[k] == null ? null : x - sg[k])) }; } },
  stoch: { name: 'Stochastic', short: 'Stoch', cat: 'Momentum', kind: 'pane', inputs: [['k', '%K length', 14], ['ks', '%K smoothing', 1], ['d', '%D smoothing', 3]], levels: [80, 50, 20], band: [20, 80],
    plots: [P('k', '%K', '#2962FF', 'line', 2), P('d', '%D', '#FF6D00')],
    calc: (b, i) => { const h = b.map((x) => x.h), l = b.map((x) => x.l); const raw = b.map((x, k) => { if (k < i.k - 1) return null; const H = hiN(h, i.k, k), L = loN(l, i.k, k); return H === L ? 50 : (100 * (x.c - L)) / (H - L); }); const K = sma(raw, i.ks); return { k: K, d: sma(K, i.d) }; } },
  srsi: { name: 'Stochastic RSI', short: 'Stoch RSI', cat: 'Momentum', kind: 'pane', inputs: [['k', 'K', 3], ['d', 'D', 3], ['r', 'RSI length', 14], ['s', 'Stochastic length', 14]], levels: [80, 50, 20], band: [20, 80],
    plots: [P('k', 'K', '#2962FF', 'line', 2), P('d', 'D', '#FF6D00')],
    calc: (b, i) => { const r = rsi(src(b, 'close'), i.r); const st = r.map((v, k) => { if (v == null || k < i.s - 1) return null; const w = r.slice(k - i.s + 1, k + 1); if (w.some((x) => x == null)) return null; const H = Math.max(...w), L = Math.min(...w); return H === L ? 50 : (100 * (v - L)) / (H - L); }); const K = sma(st, i.k); return { k: K, d: sma(K, i.d) }; } },
  cci: { name: 'Commodity Channel Index', short: 'CCI', cat: 'Momentum', kind: 'pane', inputs: [['n', 'Length', 20]], levels: [100, 0, -100], band: [-100, 100], plots: [P('a', 'CCI', '#2962FF', 'line', 2)],
    calc: (b, i) => { const tp = src(b, 'hlc3'), m = sma(tp, i.n); return { a: tp.map((v, k) => { if (m[k] == null) return null; let d = 0; for (let j = 0; j < i.n; j++) d += Math.abs(tp[k - j] - m[k]); d /= i.n; return d ? (v - m[k]) / (0.015 * d) : 0; }) }; } },
  willr: { name: 'Williams %R', short: '%R', cat: 'Momentum', kind: 'pane', inputs: [['n', 'Length', 14]], levels: [-20, -50, -80], band: [-80, -20], plots: [P('a', '%R', '#7E57C2', 'line', 2)],
    calc: (b, i) => { const h = b.map((x) => x.h), l = b.map((x) => x.l); return { a: b.map((x, k) => { if (k < i.n - 1) return null; const H = hiN(h, i.n, k), L = loN(l, i.n, k); return H === L ? -50 : (-100 * (H - x.c)) / (H - L); }) }; } },
  roc: { name: 'Rate Of Change', short: 'ROC', cat: 'Momentum', kind: 'pane', inputs: [['n', 'Length', 9]], levels: [0], plots: [P('a', 'ROC', '#2962FF', 'line', 2)],
    calc: (b, i) => ({ a: b.map((x, k) => (k < i.n ? null : (100 * (x.c - b[k - i.n].c)) / b[k - i.n].c)) }) },
  adx: { name: 'Directional Movement Index (ADX / DMI)', short: 'DMI', cat: 'Trend', kind: 'pane', inputs: [['n', 'DI length', 14], ['s', 'ADX smoothing', 14]], levels: [25],
    plots: [P('adx', 'ADX', '#F23645', 'line', 2), P('p', '+DI', '#2962FF'), P('m', '-DI', '#FF6D00')],
    calc: (b, i) => {
      const pdm = b.map((x, k) => { if (!k) return null; const u = x.h - b[k - 1].h, d = b[k - 1].l - x.l; return u > d && u > 0 ? u : 0; });
      const mdm = b.map((x, k) => { if (!k) return null; const u = x.h - b[k - 1].h, d = b[k - 1].l - x.l; return d > u && d > 0 ? d : 0; });
      const t = rma(tr(b).map((v, k) => (k ? v : null)), i.n), p = rma(pdm, i.n), m = rma(mdm, i.n);
      const P2 = p.map((v, k) => (v == null || !t[k] ? null : (100 * v) / t[k])), M2 = m.map((v, k) => (v == null || !t[k] ? null : (100 * v) / t[k]));
      const dx = P2.map((v, k) => (v == null ? null : v + M2[k] === 0 ? 0 : (100 * Math.abs(v - M2[k])) / (v + M2[k])));
      return { adx: rma(dx, i.s), p: P2, m: M2 };
    } },
  atr: { name: 'Average True Range', short: 'ATR', cat: 'Volatility', kind: 'pane', inputs: [['n', 'Length', 14]], plots: [P('a', 'ATR', '#B71C1C', 'line', 2)], calc: (b, i) => ({ a: atr(b, i.n) }) },
  bbw: { name: 'Bollinger BandWidth', short: 'BBW', cat: 'Volatility', kind: 'pane', inputs: [['n', 'Length', 20], ['k', 'StdDev', 2]], plots: [P('a', 'BBW', '#2962FF', 'line', 2)],
    calc: (b, i) => { const c = src(b, 'close'), m = sma(c, i.n), s = stdev(c, i.n); return { a: m.map((x, k) => (x == null || !x ? null : (100 * 2 * i.k * s[k]) / x)) }; } },
  obv: { name: 'On Balance Volume', short: 'OBV', cat: 'Volume', kind: 'pane', inputs: [], plots: [P('a', 'OBV', '#2962FF', 'line', 2)],
    calc: (b) => { let s = 0; return { a: b.map((x, k) => (k ? (s += x.c > b[k - 1].c ? x.v : x.c < b[k - 1].c ? -x.v : 0) : s)) }; } },
  mfi: { name: 'Money Flow Index', short: 'MFI', cat: 'Volume', kind: 'pane', inputs: [['n', 'Length', 14]], levels: [80, 50, 20], band: [20, 80], plots: [P('a', 'MFI', '#7E57C2', 'line', 2)],
    calc: (b, i) => { const tp = src(b, 'hlc3'); return { a: b.map((x, k) => { if (k < i.n) return null; let p = 0, n = 0; for (let j = k - i.n + 1; j <= k; j++) { const f = tp[j] * b[j].v; if (tp[j] > tp[j - 1]) p += f; else if (tp[j] < tp[j - 1]) n += f; } return n === 0 ? 100 : 100 - 100 / (1 + p / n); }) }; } },
  cmf: { name: 'Chaikin Money Flow', short: 'CMF', cat: 'Volume', kind: 'pane', inputs: [['n', 'Length', 20]], levels: [0], plots: [P('a', 'CMF', '#43A047', 'line', 2)],
    calc: (b, i) => { const mf = b.map((x) => (x.h === x.l ? 0 : (((x.c - x.l) - (x.h - x.c)) / (x.h - x.l)) * x.v)); const a = sma(mf, i.n), v = sma(b.map((x) => x.v), i.n); return { a: a.map((x, k) => (x == null || !v[k] ? null : x / v[k])) }; } },
  rvol: { name: 'Relative Volume (RVOL)', short: 'RVOL', cat: 'Aastra', kind: 'pane', inputs: [['n', 'Average of last N bars', 20], ['hi', 'Highlight at or above', 1.5]], levels: [1],
    plots: [P('a', 'RVOL', '#FFB547', 'hist')],
    calc: (b, i) => { const v = b.map((x) => x.v); return { a: b.map((x, k) => { if (k < i.n) return null; let s = 0; for (let j = k - i.n; j < k; j++) s += v[j]; return s ? x.v / (s / i.n) : null; }) }; } },
};
export const CATS = ['Moving averages', 'Trend', 'Momentum', 'Volatility', 'Volume', 'Aastra'];

// TradingView's "RSI Divergence" rules: pivots 5 left / 5 right on the RSI, two pivots 5 to 60 bars apart.
// Regular bullish: RSI makes a higher low while price makes a lower low. Regular bearish: RSI lower high, price higher high.
export function divergences(b, r, L = 5, R = 5, lo = 5, hi = 60) {
  const out = [];
  [[false, 'Bull'], [true, 'Bear']].forEach(([top, lab]) => {
    const pv = pivots(r, L, R, top);
    for (let j = 1; j < pv.length; j++) {
      const a = pv[j - 1], c = pv[j], gap = c - a;
      if (gap < lo || gap > hi) continue;
      const okR = top ? r[c] < r[a] : r[c] > r[a];
      const okP = top ? b[c].h > b[a].h : b[c].l < b[a].l;
      if (okR && okP) out.push({ i: c, from: a, kind: lab });
    }
  });
  return out.sort((x, y) => x.i - y.i);
}

// Heikin Ashi candles from normal ones
export function heikin(b) {
  const o = [];
  b.forEach((x, k) => {
    const c = (x.o + x.h + x.l + x.c) / 4, op = k ? (o[k - 1].o + o[k - 1].c) / 2 : (x.o + x.c) / 2;
    o.push({ ...x, o: op, c, h: Math.max(x.h, op, c), l: Math.min(x.l, op, c) });
  });
  return o;
}

// daily bars -> weekly (week starts Monday) / monthly; the bar's date is the period's first trading day, like TradingView
export function resample(daily, tf) {
  if (tf === 'D') return daily;
  const key = (d) => { if (tf === 'M') return d.slice(0, 7); const t = new Date(d + 'T00:00:00Z'); const wd = (t.getUTCDay() + 6) % 7; return new Date(t - wd * 86400000).toISOString().slice(0, 10); };
  const out = [];
  let cur = null, ck = '';
  daily.forEach((x) => {
    const k = key(x.t);
    if (k !== ck) { cur = { t: x.t, o: x.o, h: x.h, l: x.l, c: x.c, v: x.v, last: x.t }; out.push(cur); ck = k; return; }
    cur.h = Math.max(cur.h, x.h); cur.l = Math.min(cur.l, x.l); cur.c = x.c; cur.v += x.v; cur.last = x.t;
  });
  return out;
}
