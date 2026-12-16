// Aastra motion layer (Sagar 16-Dec-2026, ideas 1-6 from the the8amreport.in study).
// It only MOVES what the site already draws: no colour, size, font or layout is changed, nothing is added to the page.
// Every movement is a short Web Animation that removes itself when it ends, so the page then looks exactly as before.
// When a page opens: (6) the page fades in, (1) cards rise in, (5) list rows fill one by one, and as each part is first seen
// (2) big numbers count up, (3) charts draw left to right, (4) bars grow. Off for anyone who asked the device to reduce motion.
// Remove this file and its one <script> line in index.html to get the old behaviour back.

const RM = matchMedia('(prefers-reduced-motion: reduce)');
const view = document.getElementById('view');
const EASE = 'cubic-bezier(.16,.9,.2,1)';
const OPEN_WINDOW = 3000; // parts drawn this soon after a page opens (charts, late data) still animate; later redraws never do

const CARDS = '.card, .res-card, .kpis > div, .mf-item, .heat-cell';
const ROWS = '.tw-row, table tbody tr, .head-item';
const NUMS = '.idx-last, .idx-chg, .kpis b, .res-nums b, .mv-num > b, .heat-cell > span, .hold-row > b, .hbar > b, .dbar > b';
const CHARTS = '.tv-lightweight-charts, svg.spark';
const HBARS = '.hbar-t > i, .dbar-t > i, .hold-bar > i';
const VBARS = 'svg.minibars rect, svg.barchart rect';

let lastRoute = null;
let openedAt = 0;
let rowCount = 0;
const seen = new WeakSet();

if (view && 'IntersectionObserver' in window && 'animate' in Element.prototype) {
  const st = document.createElement('style');
  st.textContent = '.mo-wait{opacity:0!important}';
  document.head.appendChild(st);
  // cards wait hidden and rise once a little of them is in view; numbers, charts and bars start just before they scroll in, so their full state never flashes first
  const watch = (margin) => {
    const o = new IntersectionObserver((es) => {
      const batch = es.filter((e) => e.isIntersecting).map((e) => e.target);
      batch.forEach((el) => o.unobserve(el));
      play(batch, true);
    }, { rootMargin: margin, threshold: 0 });
    return o;
  };
  const ioCards = watch('0px 0px -4% 0px');
  const ioParts = watch('0px 0px 90px 0px');

  new MutationObserver((muts) => {
    if (RM.matches || document.hidden) return;
    if (view.querySelector('#lx')) { lastRoute = location.hash; return; } // the landing page has its own motion
    if (view.childElementCount === 1 && view.firstElementChild.classList.contains('loading')) return; // the dots while a page loads
    const route = location.hash || '#/';
    if (route !== lastRoute) {
      lastRoute = route;
      openedAt = performance.now();
      view.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: 'ease-out' }); // (6) gentle page change
      prepare(view, true);
    } else if (performance.now() - openedAt < OPEN_WINDOW) {
      muts.forEach((m) => m.addedNodes.forEach((n) => { if (n.nodeType === 1) prepare(n, false); }));
    }
  }).observe(view, { childList: true, subtree: true });

  // finds the parts inside a freshly drawn piece of page; what is on screen moves now, the rest when first scrolled to
  function prepare(root, isPage) {
    const now = [];
    const later = [];
    const pick = (sel) => {
      const list = root.matches?.(sel) ? [root] : [];
      return list.concat([...root.querySelectorAll(sel)]);
    };
    pick(CARDS).filter((el) => !el.parentElement.closest(CARDS)).forEach((el) => {
      if (seen.has(el)) return;
      seen.add(el);
      el.dataset.mo = 'card';
      if (onScreen(el)) now.push(el); else { el.classList.add('mo-wait'); later.push(el); }
    });
    // (5) rows: only those visible while the page opens fill in one by one (also lists that arrive a moment later); the rest are simply there
    if (isPage) rowCount = 0;
    let i = 0;
    pick(ROWS).forEach((el) => {
      if (seen.has(el) || rowCount >= 40 || !onScreen(el, true)) return;
      seen.add(el);
      el.animate([{ opacity: 0, transform: 'translateY(5px)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: 60 + i * 16, easing: EASE, fill: 'backwards' });
      i += 1; rowCount += 1;
    });
    const tag = (sel, kind) => pick(sel).forEach((el) => {
      if (seen.has(el)) return;
      seen.add(el);
      el.dataset.mo = kind;
      if (onScreen(el)) now.push(el); else later.push(el);
    });
    tag(NUMS, 'num');
    tag(CHARTS, 'chart');
    tag(HBARS, 'hbar');
    tag(VBARS, 'vbar');
    play(now, false);
    later.forEach((el) => (el.classList.contains('mo-wait') ? ioCards : ioParts).observe(el));
  }

  function play(list, fromScroll) {
    let c = 0; let b = 0; const bars = new Map();
    list.forEach((el) => {
      const kind = el.dataset.mo;
      delete el.dataset.mo;
      if (kind === 'card') {
        el.classList.remove('mo-wait');
        el.animate([{ opacity: 0, transform: 'translateY(18px) scale(.985)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: Math.min(c, 10) * 45 + (fromScroll ? 0 : 40), easing: EASE, fill: 'backwards' });
        c += 1;
      } else if (kind === 'num') countUp(el);
      else if (kind === 'chart') el.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 900, delay: 120, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'backwards' });
      else if (kind === 'hbar') {
        const right = el.style.right && !el.style.left;
        el.animate([{ transform: 'scaleX(0)', transformOrigin: right ? 'right' : 'left' }, { transform: 'scaleX(1)', transformOrigin: right ? 'right' : 'left' }], { duration: 650, delay: 80 + Math.min(b, 20) * 22, easing: EASE, fill: 'backwards' });
        b += 1;
      } else if (kind === 'vbar') {
        const svg = el.ownerSVGElement; const k = bars.get(svg) || 0; bars.set(svg, k + 1);
        el.style.transformBox = 'fill-box';
        const a = el.animate([{ transform: 'scaleY(0)', transformOrigin: 'bottom' }, { transform: 'scaleY(1)', transformOrigin: 'bottom' }], { duration: 600, delay: 80 + Math.min(k, 40) * 12, easing: EASE, fill: 'backwards' });
        a.onfinish = () => { el.style.transformBox = ''; };
      }
    });
  }

  // (2) counts a number up from zero to the figure already printed, keeping its exact text (+, %, Rs sign, commas, decimals) at the end
  const NUM = /^(\s*[+\-−]?\s*(?:₹\s?)?)(\d{1,3}(?:,\d{2,3})+|\d+)(\.\d+)?(\s*(?:%|x|cr|Cr|L|pts|bn|K)?\s*)$/;
  function countUp(el) {
    const node = [...el.childNodes].find((n) => n.nodeType === 3 && n.textContent.trim());
    if (!node) return;
    const text = node.textContent;
    const m = text.match(NUM);
    if (!m) return;
    const intPart = m[2];
    const dec = m[3] ? m[3].length - 1 : 0;
    const target = Number(intPart.replace(/,/g, '') + (m[3] || ''));
    if (!Number.isFinite(target) || target === 0) return;
    const grouping = intPart.includes(',') ? (/\d,\d\d,/.test(intPart) ? 'en-IN' : 'en-US') : null;
    const fmt = (v) => (grouping ? v.toLocaleString(grouping, { minimumFractionDigits: dec, maximumFractionDigits: dec }) : v.toFixed(dec));
    const t0 = performance.now();
    const dur = 900;
    const step = (t) => {
      if (!node.isConnected) return;
      const p = Math.min(1, (t - t0) / dur);
      if (p >= 1) { node.textContent = text; return; }
      const e = 1 - (1 - p) ** 4;
      node.textContent = m[1] + fmt(target * e) + m[4];
      requestAnimationFrame(step);
    };
    el.setAttribute('aria-label', text.trim());
    requestAnimationFrame(step);
    setTimeout(() => { if (node.textContent !== text && node.isConnected) node.textContent = text; el.removeAttribute('aria-label'); }, dur + 400);
  }

  // on screen now: inside the window, and for list rows also inside the scrolling list that holds them
  const scrollers = new WeakMap();
  function onScreen(el, inList) {
    const r = el.getBoundingClientRect();
    if (!r.width && !r.height) return false;
    if (r.bottom <= 0 || r.top >= innerHeight || r.right <= 0 || r.left >= innerWidth) return false;
    if (!inList) return true;
    let p = el.parentElement;
    while (p && p !== view) {
      let s = scrollers.get(p);
      if (s === undefined) { const cs = getComputedStyle(p); s = /(auto|scroll)/.test(cs.overflowY) && p.scrollHeight > p.clientHeight; scrollers.set(p, s); }
      if (s) { const q = p.getBoundingClientRect(); return r.bottom > q.top && r.top < q.bottom; }
      p = p.parentElement;
    }
    return true;
  }
}
