// Aastra chart indicators against hand-worked numbers (run: node tests/test_prochart_ind.mjs)
import { sma, ema, rma, rsi, atr, resample, heikin, IND, divergences } from '../js/prochart_ind.js';
let bad = 0;
const eq = (a, b, m, tol = 1e-6) => { if (Math.abs(a - b) > tol) { bad++; console.log('FAIL', m, a, b); } };
eq(sma([1, 2, 3, 4, 5], 3)[4], 4, 'sma');
eq(sma([1, 2, 3], 3)[1] ?? -1, -1, 'sma warm-up null');
const e = ema([1, 2, 3, 4, 5], 3); eq(e[2], 2, 'ema seed = sma'); eq(e[3], 0.5 * 4 + 0.5 * 2, 'ema step'); eq(e[4], 0.5 * 5 + 0.5 * 3, 'ema step 2');
const r = rma([2, 4, 6, 8], 2); eq(r[1], 3, 'rma seed'); eq(r[2], 4.5, 'rma'); eq(r[3], 6.25, 'rma 2');
// RSI 2 on 10, 11, 10, 12: gains 1,0,2 losses 0,1,0 -> seed avgG .5 avgL .5, then (.5+2)/2=1.25, (.5+0)/2=.25 -> 100-100/(1+5)=83.333
const rs = rsi([10, 11, 10, 12], 2); eq(rs[2], 50, 'rsi seed'); eq(rs[3], 100 - 100 / 6, 'rsi');
const b = [{ t: '2026-12-14', o: 10, h: 12, l: 9, c: 11, v: 100 }, { t: '2026-12-15', o: 11, h: 13, l: 10, c: 12, v: 50 }, { t: '2026-12-21', o: 12, h: 12.5, l: 8, c: 9, v: 10 }];
const w = resample(b, 'W'); eq(w.length, 2, 'weeks'); eq(w[0].h, 13, 'week high'); eq(w[0].c, 12, 'week close'); eq(w[0].v, 150, 'week volume');
eq(resample(b, 'M').length, 1, 'month');
eq(atr(b, 2)[1], (3 + 3) / 2, 'atr seed (tr 3, 3)');
const ha = heikin(b); eq(ha[0].c, (10 + 12 + 9 + 11) / 4, 'ha close'); eq(ha[1].o, (ha[0].o + ha[0].c) / 2, 'ha open');
const m = IND.macd.calc(Array.from({ length: 60 }, (_, i) => ({ c: 100 + i, h: 101 + i, l: 99 + i, o: 100 + i, v: 1 })), { f: 12, s: 26, g: 9 });
eq(m.m[59], 7, 'macd of a straight line = (26-12)/2 = 7', 1e-6);
const bb = IND.bb.calc([1, 2, 3, 4, 5].map((c) => ({ c })), { n: 5, k: 2 }); eq(bb.u[4], 3 + 2 * Math.sqrt(2), 'bb upper (population sd)');
let n = 0; for (const [k, d] of Object.entries(IND)) { const bars = Array.from({ length: 300 }, (_, i) => ({ t: `d${i}`, o: 100 + Math.sin(i / 7) * 5, h: 103 + Math.sin(i / 7) * 5, l: 97 + Math.sin(i / 7) * 5, c: 100 + Math.sin(i / 5) * 6, v: 1000 + i })); const inp = Object.fromEntries(d.inputs.map(([a, , v]) => [a, v])); const o = d.calc(bars, inp); d.plots.forEach((p) => { if (k === 'st' && p.k === 'dn') return; const a = o[p.k]; if (!Array.isArray(a) || a.length !== 300 || !a.some((x) => x != null && isFinite(x)) || a.some((x) => x != null && !isFinite(x))) { bad++; console.log('FAIL shape', k, p.k); } }); n++; }
const drop = Array.from({ length: 80 }, (_, i) => { const c = i < 40 ? 100 + i : 140 - (i - 40) * 3; return { o: c, h: c + 1, l: c - 1, c, v: 1 }; });
const stt = IND.st.calc(drop, { n: 10, k: 3 }); if (!(stt.up[39] != null && stt.dn[79] != null && stt.up[79] == null)) { bad++; console.log('FAIL supertrend flip'); }
const dv = divergences(Array.from({ length: 80 }, (_, i) => ({ h: 100, l: 100 })), Array(80).fill(50)); eq(dv.length, 0, 'no divergence on flat data');
console.log(bad ? `${bad} FAILED` : `all passed (${n} indicators run)`);
process.exit(bad ? 1 : 0);
