// News (Sagar 2026-12-18: "make aastrafinai website news page similar to this which will update live, which matter to
// stock market, global news, important economics news"). Newsroom layout: a lead story with its picture, the day's top
// stories, sections (India, Economy, Markets, Policy, Industry, Companies, Global, Inflation, Crisis, Commodities, IPOs),
// source + search filters, and a live check every 2 minutes while the page is open ("N new stories").
// Data: branch `news-live` of this repo (news.json), rebuilt every 10 minutes by Desktop\Sandbox\skd-news news.py from
// the publishers' own RSS feeds + Sector Scope's news file; read from raw.githubusercontent, so no Cloudflare deploy.
// If that file cannot be read, the page falls back to the older 30-minute headline feed.
// Headlines, short summaries and pictures are the publishers' own (from their feeds) and link back to them.
// Facts only: no buy / sell words added by us. No emoji, no em dash, no tilde.

const RAW = 'https://raw.githubusercontent.com/sagarpatro604-art/street-ka-dalal/news-live/news.json';
const POLL = 120000;
const CATS = [['all', 'Everything'], ['india', 'India'], ['economy', 'Economy'], ['markets', 'Markets'], ['policy', 'Policy'], ['industry', 'Industry'], ['companies', 'Companies'], ['global', 'Global'], ['inflation', 'Inflation'], ['crisis', 'Crisis'], ['commodities', 'Commodities'], ['ipo', 'IPOs']];
const KICK = Object.fromEntries(CATS.map(([k, l]) => [k, l === 'IPOs' ? 'IPO' : l]));
const st = { cat: 'all', src: 'all', q: '', limit: 40, doc: null, fresh: null, timer: 0, tick: 0 };
let H = null;

async function getDoc(fallback) {
  try {
    const r = await fetch(`${RAW}?t=${Math.floor(Date.now() / 60000)}`, { cache: 'no-store' });
    if (r.ok) { const d = await r.json(); if (d?.items?.length) return d; }
  } catch (e) { /* fall back below */ }
  const f = await fallback().catch(() => ({ items: [] }));            // old 30-minute feed, same item fields
  const items = (f.items || []).map((i) => ({ ...i, cats: [i.c === 'stocks' ? 'markets' : i.c, 'india'], k: i.c === 'stocks' ? 'markets' : (i.c || 'markets') }));
  return { updated: f.updated, items, top: [], sources: [], old: true };
}

const fT = (iso) => { const d = new Date(iso); return isNaN(d) ? '' : d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' }); };
const fD = (iso) => { const d = new Date(iso); return isNaN(d) ? '' : d.toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'Asia/Kolkata' }); };
const dayKey = (iso) => new Date(new Date(iso).getTime() + 19800000).toISOString().slice(0, 10);
function dayName(iso) {
  const k = dayKey(iso), t = dayKey(new Date().toISOString()), y = dayKey(new Date(Date.now() - 86400000).toISOString());
  if (k === t) return 'Today';
  if (k === y) return 'Yesterday';
  return new Date(iso).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Kolkata' });
}
const when = (iso) => (dayKey(iso) === dayKey(new Date().toISOString()) ? fT(iso) : `${new Date(iso).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'Asia/Kolkata' })}, ${fT(iso)}`);

const qWords = () => st.q.trim().split(/\s+/).filter(Boolean).map((w) => new RegExp(`(^|[^a-z0-9])${w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i'));
function filtered() {
  // every word typed must start a word in the story ("RBI" finds RBI, not "turbine")
  const qs = qWords();
  return (st.doc?.items || []).filter((i) => (st.cat === 'all' || (i.cats || []).includes(st.cat)) && (st.src === 'all' || i.s === st.src)
    && (!qs.length || qs.every((rx) => rx.test(`${i.t} ${i.d || ''} ${(i.sy || []).join(' ')} ${i.s}`))));
}

const pic = (i, cls) => (i.img ? `<div class="${cls}"><img src="${H.esc(i.img)}" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" onerror="this.parentNode.classList.add('nr-noimg');this.remove()"><span class="nr-ph">${H.esc(i.s)}</span></div>` : `<div class="${cls} nr-noimg"><span class="nr-ph">${H.esc(i.s)}</span></div>`);
const kicker = (i) => `<p class="nr-kick k-${H.esc(i.k || 'markets')}">${H.esc(KICK[i.k] || 'Markets')}${i.n > 2 ? `<span class="nr-n" title="Outlets carrying this story">${i.n} outlets</span>` : ''}</p>`;
const syms = (i) => ((i.sy || []).length ? `<div class="nr-syms">${i.sy.map((s) => `<span class="tag-wrap"><a class="chip type" href="#/stock/${encodeURIComponent(s)}">${H.esc(s)}</a>${H.extLinks(s)}</span>`).join('')}</div>` : '');
const meta = (i) => `<p class="nr-meta"><span>${when(i.at)}</span><b>${H.esc(i.s)}</b>${(i.also || []).length ? `<span class="nr-also">also ${i.also.map((a) => `<a href="${H.esc(a.u)}" target="_blank" rel="noopener">${H.esc(a.s)}</a>`).join(', ')}</span>` : ''}</p>`;
const isNew = (i) => !!i._new;

function lead(i) {
  return `<article class="nr-lead${isNew(i) ? ' nr-isnew' : ''}">
    <div class="nr-lead-txt">${kicker(i)}<h2><a href="${H.esc(i.u)}" target="_blank" rel="noopener">${H.esc(i.t)}</a></h2>
      ${i.d ? `<p class="nr-dek">${H.esc(i.d)}</p>` : ''}${meta(i)}${syms(i)}</div>
    <a class="nr-lead-pic" href="${H.esc(i.u)}" target="_blank" rel="noopener" tabindex="-1">${pic(i, 'nr-img')}</a></article>`;
}
function card(i) {
  return `<article class="nr-card${isNew(i) ? ' nr-isnew' : ''}"><div class="nr-card-txt">${kicker(i)}
    <h3><a href="${H.esc(i.u)}" target="_blank" rel="noopener">${H.esc(i.t)}</a></h3>${meta(i)}${syms(i)}</div>
    ${i.img ? `<a class="nr-card-pic" href="${H.esc(i.u)}" target="_blank" rel="noopener" tabindex="-1">${pic(i, 'nr-thumb')}</a>` : ''}</article>`;
}

function body() {
  const d = st.doc || { items: [] };
  const rows = filtered();
  if (!rows.length) return '<div class="nr-empty">No headlines match. Try another section or clear the search.</div>';
  const now = Date.now();
  const recent = rows.filter((i) => now - new Date(i.at) < 18 * 3600000);
  // lead + top: on Everything the builder's top stories; in a section the most important recent ones there
  let top;
  if (st.cat === 'all' && st.src === 'all' && !st.q && (d.top || []).length) top = d.top.map((n) => d.items[n]).filter(Boolean);
  else {
    // while searching, a story with the words in its headline beats one that only mentions them in the summary
    const inHead = (i) => (qWords().length && qWords().every((rx) => rx.test(i.t)) ? 1 : 0);
    top = [...(recent.length ? recent : rows)].filter((i) => i.imp != null || d.old).sort((a, b) => inHead(b) - inHead(a) || (b.imp || 0) - (a.imp || 0)).slice(0, 7);
  }
  if (!top.length) top = rows.slice(0, 5);
  const li = top.findIndex((i) => i.img);
  const L = top.splice(li > 0 && li < 3 ? li : 0, 1)[0];
  const used = new Set([L, ...top]);
  const rest = rows.filter((i) => !used.has(i));
  const shown = rest.slice(0, st.limit);
  let last = '', stream = '';
  shown.forEach((i) => {
    const dn = dayName(i.at);
    if (dn !== last) { if (last) stream += '</div>'; stream += `<h3 class="nr-day">${dn}</h3><div class="nr-grid">`; last = dn; }
    stream += card(i);
  });
  if (last) stream += '</div>';
  return `${lead(L)}
    ${top.length ? `<div class="nr-grid nr-top">${top.slice(0, 6).map(card).join('')}</div>` : ''}
    <div class="nr-latest"><h2 class="nr-h">Latest${st.cat !== 'all' ? ` in ${H.esc(CATS.find((c) => c[0] === st.cat)?.[1] || '')}` : ''}</h2><span class="sub">${rows.length} headlines, newest first</span></div>
    ${stream}
    ${rest.length > shown.length ? `<div class="nr-more"><button class="btn ghost" data-nr="more">Show more (${rest.length - shown.length} left)</button></div>` : ''}`;
}

function updatedLine() {
  const u = st.doc?.updated;
  if (!u) return '';
  const mins = Math.round((Date.now() - new Date(u)) / 60000);
  const ok = mins < 40;
  return `<span class="nr-live ${ok ? 'on' : 'late'}"><i></i>${ok ? 'Live' : 'Delayed'}</span><span>Updated ${fD(u)} ${fT(u)} IST</span><span class="sub inline">${mins < 1 ? 'just now' : `${mins} min ago`}</span>`;
}

function paint(part) {
  const root = document.getElementById('nr');
  if (!root) return false;
  if (part !== 'body') {
    root.querySelector('.nr-upd').innerHTML = updatedLine();
    root.querySelectorAll('[data-nr="cat"]').forEach((b) => b.classList.toggle('on', b.dataset.v === st.cat));
    showCat(root);
    const n = st.fresh ? st.fresh.items.filter((i) => !(st.doc.items || []).some((o) => o.u === i.u)).length : 0;
    root.querySelector('.nr-fresh').innerHTML = n ? `<button class="nr-pill" data-nr="fresh">${n} new ${n === 1 ? 'story' : 'stories'} · show</button>` : '';
  }
  if (part !== 'head') root.querySelector('.nr-body').innerHTML = body();
  return true;
}

function apply(doc) {
  const old = new Set((st.doc?.items || []).map((i) => i.u));
  if (st.doc) doc.items.forEach((i) => { if (!old.has(i.u)) i._new = true; });
  st.doc = doc;
  st.fresh = null;
}

async function poll() {
  if (!document.getElementById('nr')) { clearInterval(st.timer); st.timer = 0; return; }
  st.tick += 1;
  if (st.tick % 4 === 0 || document.visibilityState === 'visible') {
    const d = await getDoc(async () => ({ items: [] })).catch(() => null);
    if (d && !d.old && d.updated && (!st.doc?.updated || d.updated > st.doc.updated)) {
      if (window.scrollY < 150 && !document.activeElement?.matches?.('#nr input')) { apply(d); paint(); } // reading the top: update in place
      else { st.fresh = d; paint('head'); }
      return;
    }
  }
  paint('head');
}

// keep the chosen section in sight in the scrolling section bar; Everything sits at the start
function showCat(root) {
  const nav = root.querySelector('.nr-cats'), on = nav?.querySelector('.on');
  if (!nav || !on) return;
  if (st.cat === 'all') nav.scrollLeft = 0;
  else if (on.offsetLeft < nav.scrollLeft || on.offsetLeft + on.offsetWidth > nav.scrollLeft + nav.clientWidth) nav.scrollLeft = on.offsetLeft - 24;
}

function wire() {
  const root = document.getElementById('nr');
  if (!root) return;
  showCat(root);
  root.addEventListener('click', (e) => {
    const b = e.target.closest('[data-nr]');
    if (!b) return;
    const a = b.dataset.nr;
    if (a === 'cat') { st.cat = b.dataset.v; st.limit = 40; paint(); }
    else if (a === 'more') { st.limit += 60; paint('body'); }
    else if (a === 'fresh' && st.fresh) { apply(st.fresh); paint(); window.scrollTo({ top: 0, behavior: 'smooth' }); }
  });
  root.querySelector('[data-nr="q"]').addEventListener('input', (e) => { st.q = e.target.value; st.limit = 40; paint('body'); });
  root.querySelector('[data-nr="src"]').addEventListener('change', (e) => { st.src = e.target.value; st.limit = 40; paint('body'); });
  clearInterval(st.timer);
  st.timer = setInterval(poll, POLL);
}

export async function viewNewsroom(helpers, fallback) {
  H = helpers;
  const d = await getDoc(fallback);
  if (!st.doc || d.updated !== st.doc.updated) apply(d);
  const sources = (d.sources?.length ? d.sources : Object.entries(d.items.reduce((a, i) => ((a[i.s] = (a[i.s] || 0) + 1), a), {})).sort((a, b) => b[1] - a[1])).filter(([, n]) => n >= 3);
  H.after(wire);
  return `<div id="nr" class="nr">
  <header class="nr-mast"><h1>News</h1><p class="nr-upd">${updatedLine()}</p></header>
  <div class="nr-views"><button class="tab on" data-act="newsView" data-v="heads">Headlines</button><button class="tab" data-act="newsView" data-v="filings">Company filings</button></div>
  <nav class="nr-cats" aria-label="Sections">${CATS.map(([k, l]) => `<button data-nr="cat" data-v="${k}" class="${k === st.cat ? 'on' : ''}">${l}</button>`).join('')}</nav>
  <div class="nr-tools"><span class="nr-fresh"></span>
    <select data-nr="src" aria-label="Source"><option value="all">All sources</option>${sources.map(([s, n]) => `<option value="${H.esc(s)}" ${s === st.src ? 'selected' : ''}>${H.esc(s)} (${n})</option>`).join('')}</select>
    <label class="nr-search">${H.ic('search', 16)}<input data-nr="q" placeholder="Search headlines" value="${H.esc(st.q)}"></label></div>
  <div class="nr-body">${body()}</div>
  <p class="sub legend">Headlines, summaries and pictures come from each publisher's own news feed and link to the publisher; AASTRA FinAi only lists them. Sections and the top stories are picked by fixed rules (the words in a headline and how many outlets carry the same story), not by AI. News, not advice.${d.old ? ' The live news file could not be read, so this is the 30-minute feed.' : ''}</p>
  </div>`;
}
