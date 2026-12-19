// Every Aastra chart drawing tool draws without an error and leaves something to click (19-Dec-2026, round 4).
// node tests/test_prochart_draw.mjs
import { TOOLS, GROUPS, ICONS, drawKit } from '../js/prochart_draw.js';
const noop = () => {};
const g = new Proxy({ measureText: (s) => ({ width: String(s).length * 7 }) }, { get: (t, k) => (k in t ? t[k] : noop), set: () => true });
const N = 300, bars = Array.from({ length: N }, (_, i) => { const c = 1000 + 100 * Math.sin(i / 15) + i; return { t: new Date(Date.UTC(2025, 0, 1) + i * 86400000).toISOString().slice(0, 10), o: c - 3, h: c + 8, l: c - 8, c, v: 1000 + i }; });
const idx = new Map(bars.map((b, i) => [b.t, i]));
const errs = [];
const env = {
  X: (p) => idx.get(p.d) * 4, Y: (p) => 600 - (p.p - 800) * 1.2, xi: (i) => i * 4, yp: (p) => 600 - (p - 800) * 1.2,
  idxOf: (d) => idx.get(d) ?? 0, bars: () => bars, f2: (n) => Number(n).toFixed(2), fv: (n) => String(n),
  alpha: (h, a) => `rgba(0,0,0,${a})`, theme: () => ({ bg: '#000', text: '#fff', muted: '#888', crossLab: '#333' }), err: (k, e) => errs.push(`${k}: ${e.message}`),
};
const kit = drawKit(env), R = { w: 1200, h: 700 };
let bad = 0, n = 0;
const inGroups = new Set(GROUPS.flatMap((x) => x.s.flatMap(([, ks]) => ks)));
for (const [k, T] of Object.entries(TOOLS)) {
  if (T.p === 'cur' || T.p === 'zoom') continue;
  if (k !== 'ruler' && !inGroups.has(k)) { console.log('FAIL not in the left bar:', k); bad++; }
  if (k !== 'ruler' && !ICONS[k]) { console.log('FAIL no icon:', k); bad++; }
  const np = typeof T.p === 'number' ? T.p : 4;
  const pts = Array.from({ length: np }, (_, i) => ({ d: bars[40 + i * 25].t, p: 1000 + (i % 2 ? 60 : -40) + i * 5 }));
  if (k === 'long' || k === 'short') pts.push({ d: bars[120].t, p: 900 }, { d: bars[120].t, p: 1100 });
  const d = { id: k, k, pts, c: '#2962FF', w: 1, t: T.t0 || 'Text', fs: 13 };
  const before = errs.length;
  kit.render(g, d, R, true);
  n++;
  // something to click: a handle or the body near one of its points / anywhere on a grid
  let hit = false;
  for (const q of pts) if (kit.hit(d, env.X(q), env.Y(q))) { hit = true; break; }
  if (!hit) for (let x = 0; x < R.w && !hit; x += 4) for (let y = 0; y < R.h && !hit; y += 4) if (kit.hit(d, x, y)) hit = true;
  if (errs.length > before) { console.log('FAIL error:', errs.slice(before).join('; ')); bad++; }
  else if (!hit) { console.log('FAIL nothing to click:', k); bad++; }
}
console.log(bad ? `${bad} FAILED of ${n} tools` : `all passed (${n} drawing tools drawn and clickable)`);
process.exit(bad ? 1 : 0);
