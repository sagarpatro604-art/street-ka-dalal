// Column headings that stay in view (Sagar 18-Dec-2026: 'when i scroll i cant see the heading of column ... make it clear in
// every other page'). Tables sit in sideways-scrolling boxes (.tbl-wrap), which stops CSS position: sticky from working, so
// this pins a copy of the heading row under the top bar while the table's own headings are scrolled away. The copy follows
// sideways scrolling, keeps the column widths, and a click on it is passed to the real heading (sorting keeps working).
// Only tables with a <thead> and at least 8 rows; pages that scroll inside their own panel are followed too.

const MIN_ROWS = 8;
let tables = [], dirty = true, raf = 0;
const pins = new WeakMap();

function bgOf(el) {
  for (let e = el; e && e !== document.documentElement; e = e.parentElement) {
    const c = getComputedStyle(e).backgroundColor;
    if (c && c !== 'transparent' && !/rgba\(.*,\s*0\)$/.test(c)) return c;
  }
  return getComputedStyle(document.body).backgroundColor || '#000';
}
function scroller(el) {
  for (let e = el.parentElement; e && e !== document.body; e = e.parentElement) {
    const o = getComputedStyle(e).overflowY;
    if ((o === 'auto' || o === 'scroll') && e.scrollHeight > e.clientHeight + 2) return e;
  }
  return null; // the page itself
}
function clipper(el) { // the nearest box that hides sideways overflow (the visible width of the table)
  for (let e = el.parentElement; e && e !== document.body; e = e.parentElement) {
    const o = getComputedStyle(e).overflowX;
    if (o !== 'visible') return e;
  }
  return null;
}
function topLine() {
  const t = document.querySelector('header.top');
  if (!t || document.body.classList.contains('cm-on')) return 0;
  const r = t.getBoundingClientRect(), p = getComputedStyle(t).position;
  return (p === 'sticky' || p === 'fixed') && r.bottom > 0 ? r.bottom : 0;
}

function scan() {
  dirty = false;
  tables = [...document.querySelectorAll('table')].filter((t) => t.tHead && t.tHead.rows.length && t.tBodies[0]?.rows.length >= MIN_ROWS && !t.closest('.sh-pin'));
  document.querySelectorAll('.sh-pin').forEach((p) => { if (!tables.includes(p._src)) p.remove(); });
}

function build(t) {
  const pin = document.createElement('div');
  pin.className = 'sh-pin';
  pin._src = t;
  pin.setAttribute('aria-hidden', 'true');
  pin.style.cssText = 'position:fixed;z-index:29;overflow:hidden;pointer-events:auto;display:none;box-shadow:0 6px 12px -8px rgba(0,0,0,.45)';
  pin.addEventListener('click', (e) => { // pass the click to the same heading cell of the real table
    const th = e.target.closest('th,td'); if (!th) return;
    const r = th.parentElement, ri = [...r.parentElement.rows].indexOf(r), ci = [...r.cells].indexOf(th);
    const real = t.tHead.rows[ri]?.cells[ci];
    const hit = real?.querySelector('button,a,[data-k],[data-sort]') || real;
    hit?.click();
  });
  document.body.appendChild(pin);
  pins.set(t, pin);
  return pin;
}
function fill(t, pin) {
  const html = t.tHead.innerHTML;
  if (pin._html === html && pin._w === t.offsetWidth) return;
  pin._html = html; pin._w = t.offsetWidth;
  const copy = t.cloneNode(false);
  copy.removeAttribute('id');
  copy.style.cssText = `width:${t.offsetWidth}px;table-layout:fixed;margin:0;border-collapse:${getComputedStyle(t).borderCollapse}`;
  const head = t.tHead.cloneNode(true);
  copy.appendChild(head);
  const src = t.tHead.rows;
  [...head.rows].forEach((row, i) => [...row.cells].forEach((c, j) => {
    const w = src[i]?.cells[j]?.getBoundingClientRect().width;
    if (w) { c.style.width = `${w}px`; c.style.minWidth = `${w}px`; c.style.maxWidth = `${w}px`; }
    c.style.position = 'static';
  }));
  pin.replaceChildren(copy);
  pin.style.background = bgOf(t.tHead.rows[0]?.cells[0] || t);
}

function place() {
  raf = 0;
  if (dirty) scan();
  const line = topLine();
  for (const t of tables) {
    let pin = pins.get(t);
    if (pin && !pin.isConnected) pin = null;
    if (!t.isConnected) { pin?.remove(); continue; }
    const sc = scroller(t);
    const top = Math.max(line, sc ? sc.getBoundingClientRect().top : 0);
    const tr = t.getBoundingClientRect(), hr = t.tHead.getBoundingClientRect();
    const show = hr.top < top && tr.bottom - hr.height * 2 > top && tr.width > 0;
    if (!show) { if (pin) pin.style.display = 'none'; continue; }
    pin = pin || build(t);
    fill(t, pin);
    const cl = clipper(t), cr = cl ? cl.getBoundingClientRect() : { left: 0, right: innerWidth };
    const left = Math.max(tr.left, cr.left, 0), right = Math.min(tr.right, cr.right, innerWidth);
    pin.style.display = 'block';
    pin.style.top = `${top}px`;
    pin.style.left = `${left}px`;
    pin.style.width = `${Math.max(0, right - left)}px`;
    pin.firstChild.style.transform = `translateX(${tr.left - left}px)`;
  }
}
const ask = () => { if (!raf) raf = requestAnimationFrame(place); };

new MutationObserver(() => { dirty = true; ask(); }).observe(document.body, { childList: true, subtree: true });
addEventListener('scroll', ask, { capture: true, passive: true });
addEventListener('resize', () => { document.querySelectorAll('.sh-pin').forEach((p) => { p._html = ''; }); ask(); });
addEventListener('hashchange', () => { document.querySelectorAll('.sh-pin').forEach((p) => p.remove()); dirty = true; ask(); });
ask();
