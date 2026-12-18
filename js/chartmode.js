// Aastra Chart mode (Sagar 18-Dec-2026: "give a aastra chart mode, there it will look exactly like trading view ... right side
// stock bar, any company they can search, they can make watchlist ... right side bar trading view style").
// A full-screen chart screen laid out like TradingView's: the Aastra chart (prochart.js) on the left, TradingView's right
// side: an icon rail on the edge, and the Watchlist panel (list menu, add symbol, Symbol / Last / Chg / Chg% columns, the
// open stock's details under it) or Aastra lists (the terminal's own headings and lists: Market today, Screeners, Groups). Symbol search the TradingView way: the symbol button or just start typing.
// Watchlists are the member's own named lists (users/{uid}.watchlists, shared with Stock watch). The intro animation is
// played by motion.js on the first entry after each sign-in (data-intro-once on the links). Facts only, NSE daily closes.

import * as PC from './prochart.js?v=20261218h';

let H = null;
const KEY = 'aastra_cm_v1';
const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } };
const S = Object.assign({ list: 0, panel: 'wl', w: 320, sort: null, al: '', alOpen: ['Watch|Market today'] }, load());
if (S.panel === 'hot') S.panel = 'ls';
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { /* private mode */ } };
let D = null; // { info, daily, asOf }
let sym = 'RELIANCE';
let root = null;
let searchFor = 'chart'; // 'chart' = open the picked stock, 'add' = add it to the open list (dialog stays open)
let searchSel = 0;

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const svg = (d, s = 18, w = 1.5) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
const I = {
  wl: 'M5 6h2M10 6h9M5 12h2M10 12h9M5 18h2M10 18h9',
  ls: 'M4 5h6v6H4zM14 5h6v6h-6zM4 15h6v6H4zM14 15h6v6h-6z',
  back: 'M15 5l-7 7 7 7',
  sun: 'M12 8a4 4 0 1 1 0 8a4 4 0 1 1 0-8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
  moon: 'M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z',
  right: 'M9 6l6 6-6 6',
  home: 'M4 11l8-7 8 7M6 9.5V20h12V9.5',
  plus: 'M12 5v14M5 12h14',
  more: 'M6 12h.01M12 12h.01M18 12h.01',
  down: 'M7 10l5 5 5-5',
  x: 'M6 6l12 12M18 6L6 18',
  search: 'M10.5 4a6.5 6.5 0 1 1 0 13a6.5 6.5 0 1 1 0-13zM15.3 15.3L20 20',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  star: 'M12 4l2.5 5.2 5.5.8-4 3.9 1 5.6-5-2.7-5 2.7 1-5.6-4-3.9 5.5-.8z',
};
const ic = (k, s) => svg(I[k], s);
const LOGO_COL = ['#2962FF', '#089981', '#F23645', '#FF9800', '#9C27B0', '#00BCD4', '#E91E63', '#4CAF50', '#795548', '#607D8B'];
const logo = (s) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return `<span class="cm-logo" style="background:${LOGO_COL[h % LOGO_COL.length]}">${esc(s[0] || '?')}</span>`; };
const f2 = (v) => (v == null || isNaN(v) ? '-' : Number(v).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
const sgn = (v) => (v > 0 ? '+' : '');
const tone = (v) => (v > 0 ? 'up' : v < 0 ? 'dn' : '');

// last close, change against the session before (sp = the last closes, newest last)
function quote(s) {
  const d = D?.daily?.[s];
  if (!d || d.p == null) return null;
  const prev = Array.isArray(d.sp) && d.sp.length > 1 ? d.sp[d.sp.length - 2] : null;
  const chg = prev ? d.p - prev : null;
  const pct = prev ? (100 * chg) / prev : d.r?.[0] ?? null;
  return { p: d.p, chg, pct, d };
}
const name = (s) => D?.info?.[s]?.n || s;
// ETFs and index funds come without a company name or sector in stk/info: TradingView calls them 'fund'
const kind = (s) => { const i = D?.info?.[s]; return i && i.sec === 'Unclassified' && (i.n || s) === s ? 'fund' : 'stock'; };

/* ---------------- watchlists: the member's own named lists ---------------- */
const lists = () => H.T.myLists();
const cur = () => { const L = lists(); if (S.list >= L.length) S.list = 0; return L[S.list] || { name: 'My watchlist', syms: [] }; };
let saveT = null;
function saveLists() {
  clearTimeout(saveT);
  saveT = setTimeout(() => H.A.saveWatchlists(lists()).catch(() => H.toast('Could not save your lists just now. They are kept in this browser.')), 400);
}

/* ---------------- page ---------------- */
export function view(help, s) {
  H = help;
  sym = String(s || S.last || 'RELIANCE').toUpperCase();
  S.last = sym; save();
  document.body.classList.add('cm-on');
  return `<div class="cm" id="cmRoot" style="--cm-w:${Math.max(240, Math.min(560, +S.w || 320))}px">
    <div class="cm-chart" id="cmChart"></div>
    <div class="cm-grip" title="Drag to resize"></div>
    <aside class="cm-panel" id="cmPanel" ${S.panel ? '' : 'hidden'}></aside>
    <nav class="cm-rail" aria-label="Right side">
      <button data-cm="panel" data-v="wl" title="Watchlist and details">${ic('wl', 22)}</button>
      <button data-cm="panel" data-v="ls" title="Aastra lists: Market today, Screeners, Groups">${ic('ls', 22)}</button>
      <span class="cm-grow"></span>
      <button data-cm="theme" title="Light / dark colours">${ic(document.documentElement.dataset.theme === 'light' ? 'moon' : 'sun', 22)}</button>
      <a class="cm-railbtn" href="#/" title="Back to the AASTRA FinAi terminal">${ic('home', 22)}</a>
    </nav>
    <div class="cm-modal" id="cmModal" hidden></div>
  </div>`;
}
// leaving chart mode: app.js calls this before it draws any other page
export function leave() {
  document.body.classList.remove('cm-on');
  document.querySelectorAll('body > .cm').forEach((x) => x.remove());
  document.removeEventListener('keydown', onKey, true);
  root = null;
}

export async function start() {
  root = document.querySelector('#view #cmRoot');
  if (!root) return;
  // lifted out of #view to the page itself, so the page fade-in (motion.js moves #view) never drags the full-screen layer
  document.querySelectorAll('body > .cm').forEach((x) => x.remove());
  document.body.appendChild(root);
  root.addEventListener('click', onClick);
  root.addEventListener('input', onInput);
  document.removeEventListener('keydown', onKey, true);
  document.addEventListener('keydown', onKey, true);
  grip();
  paintRail();
  chart();
  const [st] = await Promise.all([H.stkAll().catch(() => null), H.T.wlLoad().catch(() => null)]);
  if (!root?.isConnected) return;
  D = st || { info: {}, daily: {} };
  paintPanel();
}

function chart() {
  const el = root.querySelector('#cmChart');
  const brand = `<a class="cm-back" href="#/" title="Back to the AASTRA FinAi terminal">${ic('back', 16)}<i class="cm-arch"></i><span>Terminal</span></a><span class="pc-sep"></span>`;
  PC.show(el, sym, { full: true, brand, onSym: () => openSearch('chart', ''), fsRoot: root });
}
function openSym(s) {
  s = String(s || '').toUpperCase();
  if (!s) return;
  sym = s; S.last = s; save();
  history.replaceState(null, '', `#/chart/${encodeURIComponent(s)}`);
  document.getElementById('view').dataset.route = `chart/${s}`;
  document.title = `${s} · Aastra Chart`;
  chart();
  paintPanel();
}

function paintRail() {
  root.querySelectorAll('[data-cm="panel"]').forEach((b) => b.classList.toggle('on', b.dataset.v === S.panel));
  const p = root.querySelector('#cmPanel');
  p.hidden = !S.panel;
  root.classList.toggle('cm-nopanel', !S.panel);
}

/* ---------------- right panel ---------------- */
function paintPanel() {
  const p = root?.querySelector('#cmPanel');
  if (!p || !S.panel) return;
  if (!D) { p.innerHTML = '<div class="cm-wait">Loading</div>'; return; }
  p.innerHTML = S.panel === 'ls' ? lsPanel() : wlPanel();
  p.querySelector('.cm-row.on')?.scrollIntoView({ block: 'nearest' });
}
const COLS = [['s', 'Symbol'], ['p', 'Last'], ['c', 'Chg'], ['pc', 'Chg%']];
function sorted(syms) {
  if (!S.sort) return syms;
  const [k, dir] = S.sort;
  const val = (s) => { const q = quote(s); return k === 's' ? s : k === 'p' ? q?.p : k === 'c' ? q?.chg : q?.pct; };
  return [...syms].sort((a, b) => { const x = val(a), y = val(b); if (x == null) return 1; if (y == null) return -1; return (k === 's' ? String(x).localeCompare(y) : x - y) * dir; });
}
function rows(syms, removable) {
  if (!syms.length) return `<div class="cm-empty">${removable ? `This list is empty.<br><button class="cm-link" data-cm="add">Add a symbol</button> or press + above.` : 'Nothing here today.'}</div>`;
  return syms.map((s) => {
    const q = quote(s);
    return `<div class="cm-row ${s === sym ? 'on' : ''}" data-cm="open" data-v="${esc(s)}" title="${esc(name(s))}">
      ${logo(s)}<span class="cm-s">${esc(s)}</span>
      <span class="cm-n">${q ? f2(q.p) : '-'}</span><span class="cm-n ${tone(q?.chg)}">${q?.chg != null ? sgn(q.chg) + f2(q.chg) : '-'}</span><span class="cm-n ${tone(q?.pct)}">${q?.pct != null ? `${sgn(q.pct)}${q.pct.toFixed(2)}%` : '-'}</span>
      ${removable ? `<button class="cm-rm" data-cm="rm" data-v="${esc(s)}" title="Remove from list">${ic('x', 14)}</button>` : `<button class="cm-rm ${inAny(s) ? 'on' : ''}" data-cm="star" data-v="${esc(s)}" title="Add to ${esc(cur().name)}">${ic('star', 14)}</button>`}
    </div>`;
  }).join('');
}
const inAny = (s) => cur().syms.includes(s);
const head = () => `<div class="cm-cols">${COLS.map(([k, l]) => `<button data-cm="sort" data-v="${k}" class="${S.sort?.[0] === k ? 'on' : ''}">${l}${S.sort?.[0] === k ? (S.sort[1] > 0 ? ' ↑' : ' ↓') : ''}</button>`).join('')}</div>`;
function wlPanel() {
  const L = cur();
  return `<div class="cm-hd">
      <button class="cm-rowsbtn" data-cm="lists" title="Your watchlists">${esc(L.name)} ${ic('down', 16)}</button>
      <span class="cm-grow"></span>
      <button class="cm-ib" data-cm="add" title="Add symbol">${ic('plus', 20)}</button>
      <button class="cm-ib" data-cm="lists" title="Advanced view and list options">${ic('more', 20)}</button>
    </div>
    ${head()}
    <div class="cm-rows">${rows(sorted(L.syms), true)}</div>
    ${details()}`;
}
// Aastra lists: headings (Watch, Screeners, Groups), subheadings (Market today, the screener folders, Sectors / Industries /
// Themes) that open and close, then the lists; a list opens its stocks with a way back to all lists
let LS = null, lsQ = '';
const symsOf = (l) => { try { return (l.syms() || []).filter((s) => D.info[s]); } catch { return []; } };
function lsPanel() {
  if (!LS) { loadLists(); return '<div class="cm-wait">Loading the Aastra lists</div>'; }
  const L = LS.find((l) => l.id === S.al);
  if (L) {
    const syms = symsOf(L), many = syms.length > 400;
    return `<div class="cm-hd"><button class="cm-ib" data-cm="alback" title="All lists">${ic('back', 18)}</button><div class="cm-lname"><b>${esc(L.n)}</b><span class="cm-sub">${esc(L.sec)} · ${esc(L.g)} · ${syms.length.toLocaleString('en-IN')} stocks</span></div></div>
      ${head()}
      <div class="cm-rows">${rows(sorted(many ? syms.slice(0, 400) : syms), false)}${many ? `<p class="cm-empty">First 400 of ${syms.length.toLocaleString('en-IN')}. Use search (start typing) for any other company.</p>` : ''}</div>
      ${details()}`;
  }
  const q = lsQ.trim().toLowerCase();
  const secs = [];
  LS.forEach((l) => { if (q && !`${l.n} ${l.g}`.toLowerCase().includes(q)) return; let a = secs.find((x) => x.sec === l.sec); if (!a) secs.push((a = { sec: l.sec, gs: [] })); let b = a.gs.find((x) => x.g === l.g); if (!b) a.gs.push((b = { g: l.g, ls: [] })); b.ls.push(l); });
  return `<div class="cm-hd"><b class="cm-title">Aastra lists</b><span class="cm-grow"></span><span class="cm-sub">NSE close${D.asOf ? ` ${esc(D.asOf)}` : ''}</span></div>
    <label class="cm-lq">${ic('search', 16)}<input id="cmLq" placeholder="Find a list (sector, screener ...)" value="${esc(lsQ)}" autocomplete="off"></label>
    <div class="cm-rows cm-lmenu">${secs.length ? secs.map((a) => `<p class="cm-lsec">${esc(a.sec.toUpperCase())}</p>${a.gs.map((b) => { const k = `${a.sec}|${b.g}`, open = q || S.alOpen.includes(k); return `<button class="cm-lg ${open ? 'open' : ''}" data-cm="alg" data-v="${esc(k)}">${ic('right', 14)}<span>${esc(b.g)}</span><small>${b.ls.length}</small></button>${open ? b.ls.map((l) => `<button class="cm-li" data-cm="al" data-v="${esc(l.id)}"><span>${esc(l.n)}</span><small>${symsOf(l).length}</small></button>`).join('') : ''}`; }).join('')}`).join('') : `<div class="cm-empty">No list matches "${esc(lsQ)}".</div>`}</div>`;
}
async function loadLists() {
  try { LS = await H.T.chartLists(H); } catch (e) { console.warn('lists', e); LS = []; }
  paintPanel();
}
// the open stock, like TradingView's details box under the watchlist
function details() {
  const q = quote(sym), inf = D.info[sym] || {}, d = q?.d || {};
  const per = ['1D', '1W', '1M', '3M', '6M', '1Y'].map((k, i) => [k, d.r?.[i]]);
  const mc = d.mc ?? inf.mc;
  const st = [['Market cap', mc == null ? '-' : mc >= 100000 ? `₹${(mc / 100000).toFixed(2)} L cr` : `₹${Math.round(mc).toLocaleString('en-IN')} cr`], ['P/E', d.pe ?? '-'], ['P/B', d.pb ?? '-'], ['Dividend yield', d.dy != null ? `${d.dy}%` : '-'], ['From 52W high', d.hi != null ? `${d.hi}%` : '-'], ['RS rating', d.rs ?? '-']];
  return `<div class="cm-det">
    <div class="cm-dtop">${logo(sym)}<div><b class="cm-dsym">${esc(sym)}</b><span class="cm-sub">${esc(inf.n || '')}</span></div>
      <button class="cm-ib ${inAny(sym) ? 'on' : ''}" data-cm="star" data-v="${esc(sym)}" title="${inAny(sym) ? 'In' : 'Add to'} ${esc(cur().name)}">${ic('star', 18)}</button></div>
    <p class="cm-sub">${esc([inf.sec, inf.ind].filter(Boolean).join(' · ') || 'NSE')} · NSE</p>
    <div class="cm-px"><b>${q ? f2(q.p) : '-'}</b><span class="cm-cur">INR</span><span class="${tone(q?.chg)}">${q?.chg != null ? `${sgn(q.chg)}${f2(q.chg)} ${sgn(q.pct)}${q.pct.toFixed(2)}%` : ''}</span></div>
    <p class="cm-sub">NSE close${D.asOf ? ` of ${esc(D.asOf)}` : ''}</p>
    <div class="cm-perf">${per.map(([k, v]) => `<div class="${tone(v)}"><b>${v == null ? '-' : `${sgn(v)}${v}%`}</b><span>${k}</span></div>`).join('')}</div>
    <dl class="cm-stats">${st.map(([k, v]) => `<dt>${k}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
    <a class="cm-link" href="#/stock/${encodeURIComponent(sym)}">More about ${esc(sym)}</a>
  </div>`;
}

/* ---------------- symbol search (TradingView's dialog) ---------------- */
function openSearch(mode, q) {
  searchFor = mode; searchSel = 0;
  const m = root.querySelector('#cmModal');
  m.innerHTML = `<div class="cm-dlg cm-sdlg" role="dialog" aria-label="Symbol search">
    <div class="cm-dhd"><b>${mode === 'add' ? `Add symbol to ${esc(cur().name)}` : 'Symbol search'}</b><button class="cm-ib" data-cm="close" title="Close">${ic('x', 20)}</button></div>
    <label class="cm-sin">${ic('search', 20)}<input id="cmQ" autocomplete="off" spellcheck="false" placeholder="Symbol, company name or ISIN" value="${esc(q)}"></label>
    <div class="cm-sres" id="cmRes"></div>
    <p class="cm-sfoot">NSE stocks · ${Object.keys(D?.info || {}).length.toLocaleString('en-IN')} companies</p></div>`;
  m.hidden = false;
  const i = m.querySelector('#cmQ'); i.focus(); i.setSelectionRange(i.value.length, i.value.length);
  paintRes();
}
function closeSearch() { const m = root?.querySelector('#cmModal'); if (m) { m.hidden = true; m.innerHTML = ''; } root?.querySelector('.pc')?.focus(); }
function results(q) {
  q = q.trim().toUpperCase();
  const info = D?.info || {}, keys = Object.keys(info);
  if (!q) return keys.filter((s) => D.daily[s]).sort((a, b) => (D.daily[b]?.mc || 0) - (D.daily[a]?.mc || 0)).slice(0, 40);
  const score = (s) => {
    const n = (info[s].n || '').toUpperCase();
    if (s === q) return 0; if (s.startsWith(q)) return 1; if (n.startsWith(q)) return 2;
    if (n.split(/\s+/).some((w) => w.startsWith(q))) return 3; if (s.includes(q)) return 4; if (n.includes(q)) return 5; if ((info[s].isin || '') === q) return 0; return 9;
  };
  return keys.map((s) => [s, score(s)]).filter(([, v]) => v < 9).sort((a, b) => a[1] - b[1] || (D.daily[b[0]]?.mc || 0) - (D.daily[a[0]]?.mc || 0)).slice(0, 60).map(([s]) => s);
}
function mark(t, q) { if (!q) return esc(t); const i = t.toUpperCase().indexOf(q.toUpperCase()); return i < 0 ? esc(t) : `${esc(t.slice(0, i))}<mark>${esc(t.slice(i, i + q.length))}</mark>${esc(t.slice(i + q.length))}`; }
function paintRes() {
  const box = root?.querySelector('#cmRes'); if (!box) return;
  const q = root.querySelector('#cmQ').value.trim();
  const R = results(q);
  searchSel = Math.min(searchSel, Math.max(0, R.length - 1));
  box.innerHTML = R.length ? R.map((s, i) => {
    const inL = cur().syms.includes(s);
    return `<div class="cm-sr ${i === searchSel ? 'on' : ''}" data-cm="pick" data-v="${esc(s)}">${logo(s)}<b>${mark(s, q)}</b><span class="cm-sname">${mark(name(s), q)}</span><span class="cm-sx">${kind(s)} <i>NSE</i></span>${searchFor === 'add' ? `<span class="cm-sadd ${inL ? 'on' : ''}">${ic(inL ? 'check' : 'plus', 18)}</span>` : ''}</div>`;
  }).join('') : `<div class="cm-empty">No NSE company matches "${esc(q)}".</div>`;
  box.querySelector('.cm-sr.on')?.scrollIntoView({ block: 'nearest' });
}
function pick(s) {
  if (searchFor === 'add') { toggleIn(s); paintRes(); return; }
  closeSearch(); openSym(s);
}
function toggleIn(s) {
  const L = cur();
  const i = L.syms.indexOf(s);
  if (i >= 0) L.syms.splice(i, 1); else L.syms.push(s);
  saveLists(); paintPanel();
}

/* ---------------- small dialogs: list menu, name a list ---------------- */
function listMenu(btn) {
  const m = root.querySelector('#cmModal');
  const r = btn.getBoundingClientRect(), rr = root.getBoundingClientRect();
  m.innerHTML = `<div class="cm-menu" style="top:${r.bottom - rr.top + 4}px;left:${Math.max(8, Math.min(r.left - rr.left, rr.width - 300))}px">
    <p class="cm-mh">YOUR WATCHLISTS</p>
    ${lists().map((l, i) => `<button data-cm="uselist" data-v="${i}">${i === S.list ? ic('check', 16) : '<i></i>'}<span>${esc(l.name)}</span><small>${l.syms.length}</small></button>`).join('')}
    <hr><button data-cm="newlist"><i></i><span>Create new list</span></button>
    <button data-cm="renlist"><i></i><span>Rename</span></button>
    <button data-cm="clrlist"><i></i><span>Clear list</span></button>
    ${lists().length > 1 ? '<button data-cm="dellist" class="dn"><i></i><span>Delete list</span></button>' : ''}
  </div>`;
  m.hidden = false; m.classList.add('cm-clear');
}
function ask(title, val, okLabel) {
  return new Promise((res) => {
    const m = root.querySelector('#cmModal');
    m.classList.remove('cm-clear');
    m.innerHTML = `<form class="cm-dlg cm-ask"><div class="cm-dhd"><b>${esc(title)}</b><button type="button" class="cm-ib" data-cm="close">${ic('x', 20)}</button></div>
      <input maxlength="40" value="${esc(val)}" required><div class="cm-acts"><button type="button" class="cm-btn" data-cm="close">Cancel</button><button class="cm-btn pri">${esc(okLabel)}</button></div></form>`;
    m.hidden = false;
    const f = m.querySelector('form'), i = f.querySelector('input');
    i.focus(); i.select();
    f.addEventListener('submit', (e) => { e.preventDefault(); const v = i.value.trim(); closeSearch(); res(v || null); });
    m.querySelectorAll('[data-cm="close"]').forEach((b) => b.addEventListener('click', () => res(null), { once: true }));
  });
}

/* ---------------- events ---------------- */
async function onClick(e) {
  const b = e.target.closest('[data-cm]');
  const m = root.querySelector('#cmModal');
  if (!b) { if (e.target === m) closeSearch(); return; }
  const a = b.dataset.cm, v = b.dataset.v;
  if (a !== 'lists' && m.classList.contains('cm-clear')) { m.classList.remove('cm-clear'); if (!b.closest('.cm-menu')) { m.hidden = true; m.innerHTML = ''; } }
  if (a === 'panel') { S.panel = S.panel === v ? '' : v; save(); paintRail(); paintPanel(); requestAnimationFrame(() => window.dispatchEvent(new Event('resize'))); }
  else if (a === 'open') { if (!e.target.closest('.cm-rm')) openSym(v); }
  else if (a === 'rm') { e.stopPropagation(); const L = cur(); L.syms = L.syms.filter((x) => x !== v); saveLists(); paintPanel(); }
  else if (a === 'star') { e.stopPropagation(); toggleIn(v); }
  else if (a === 'add') openSearch('add', '');
  else if (a === 'sort') { S.sort = S.sort?.[0] !== v ? [v, v === 's' ? 1 : -1] : S.sort[1] === (v === 's' ? 1 : -1) ? [v, -S.sort[1]] : null; save(); paintPanel(); }
  else if (a === 'alg') { S.alOpen = S.alOpen.includes(v) ? S.alOpen.filter((x) => x !== v) : [...S.alOpen, v]; save(); paintPanel(); }
  else if (a === 'al') { S.al = v; save(); paintPanel(); root.querySelector('.cm-rows')?.scrollTo(0, 0); }
  else if (a === 'alback') { S.al = ''; save(); paintPanel(); }
  else if (a === 'theme') document.getElementById('themeBtn')?.click();
  else if (a === 'lists') { if (!m.hidden && m.classList.contains('cm-clear')) { m.hidden = true; m.classList.remove('cm-clear'); m.innerHTML = ''; } else listMenu(b); }
  else if (a === 'close') closeSearch();
  else if (a === 'pick') pick(v);
  else if (a === 'uselist') { S.list = +v; save(); closeMenu(); paintPanel(); }
  else if (a === 'newlist') { closeMenu(); if (lists().length >= 20) { H.toast('Up to 20 lists.'); return; } const n = await ask('Create new list', '', 'Create'); if (n) { lists().push({ name: n, syms: [] }); S.list = lists().length - 1; save(); saveLists(); paintPanel(); } }
  else if (a === 'renlist') { closeMenu(); const n = await ask('Rename list', cur().name, 'Save'); if (n) { cur().name = n; saveLists(); paintPanel(); } }
  else if (a === 'clrlist') { closeMenu(); if (cur().syms.length && confirm(`Remove all ${cur().syms.length} symbols from ${cur().name}?`)) { cur().syms = []; saveLists(); paintPanel(); } }
  else if (a === 'dellist') { closeMenu(); if (confirm(`Delete the list ${cur().name}?`)) { lists().splice(S.list, 1); S.list = 0; save(); saveLists(); paintPanel(); } }
}
function closeMenu() { const m = root.querySelector('#cmModal'); m.hidden = true; m.classList.remove('cm-clear'); m.innerHTML = ''; }
function onInput(e) {
  if (e.target.id === 'cmQ') { searchSel = 0; paintRes(); }
  if (e.target.id === 'cmLq') { lsQ = e.target.value; const pos = e.target.selectionStart; paintPanel(); const i = root.querySelector('#cmLq'); i.focus(); i.setSelectionRange(pos, pos); }
}
function onKey(e) {
  if (!root?.isConnected) { leave(); return; }
  const m = root.querySelector('#cmModal'), inSearch = !m.hidden && m.querySelector('#cmRes');
  if (inSearch) {
    const R = [...m.querySelectorAll('.cm-sr')];
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); searchSel = Math.max(0, Math.min(R.length - 1, searchSel + (e.key === 'ArrowDown' ? 1 : -1))); R.forEach((r, i) => r.classList.toggle('on', i === searchSel)); R[searchSel]?.scrollIntoView({ block: 'nearest' }); }
    else if (e.key === 'Enter') { e.preventDefault(); const s = R[searchSel]?.dataset.v; if (s) pick(s); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeSearch(); }
    return;
  }
  if (!m.hidden) { if (e.key === 'Escape') { e.stopPropagation(); closeMenu(); } return; }
  const t = e.target;
  if (t.closest?.('input, textarea, select, [contenteditable], .pc-modal:not([hidden])') || e.ctrlKey || e.metaKey || e.altKey) return;
  if (document.querySelector('.pc-modal:not([hidden])')) return;
  // TradingView: start typing anywhere and the symbol search opens with what you typed
  if (/^[a-zA-Z0-9]$/.test(e.key)) { e.preventDefault(); openSearch('chart', e.key.toUpperCase()); return; }
  // up / down walk the open list, the chart follows
  if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && S.panel) {
    const R = [...root.querySelectorAll('.cm-row')].map((r) => r.dataset.v);
    if (!R.length) return;
    e.preventDefault();
    const i = R.indexOf(sym), j = i < 0 ? 0 : Math.max(0, Math.min(R.length - 1, i + (e.key === 'ArrowDown' ? 1 : -1)));
    if (R[j] !== sym) openSym(R[j]);
  }
}
// drag the panel's left edge to make it wider or narrower (TradingView does the same)
function grip() {
  const g = root.querySelector('.cm-grip');
  g.addEventListener('pointerdown', (e) => {
    e.preventDefault(); g.setPointerCapture(e.pointerId);
    const x0 = e.clientX, w0 = +S.w || 320;
    const mv = (ev) => { S.w = Math.max(240, Math.min(560, w0 + (x0 - ev.clientX))); root.style.setProperty('--cm-w', `${S.w}px`); };
    const up = () => { g.removeEventListener('pointermove', mv); save(); window.dispatchEvent(new Event('resize')); };
    g.addEventListener('pointermove', mv); g.addEventListener('pointerup', up, { once: true });
  });
}
