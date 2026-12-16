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
      if (covering) { pendingOpen = true; return; } // the ribbon curtain is down: the page's own motion starts when it lifts
      openPage(route, true);
    } else if (performance.now() - openedAt < OPEN_WINDOW) {
      muts.forEach((m) => m.addedNodes.forEach((n) => { if (n.nodeType === 1) prepare(n, false); }));
    }
  }).observe(view, { childList: true, subtree: true });

  function openPage(route, fade) {
    lastRoute = route;
    openedAt = performance.now();
    if (fade) view.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: 'ease-out' }); // (6) gentle page change
    prepare(view, true);
  }

  // (7) RIBBON CURTAIN page change, Netflix style (Sagar 16-Dec-2026, option A, after his screen recording of the 8 AM Report's page change).
  // Main menu, top-bar logo and 'Launch / Explore the terminal' only; never list rows, arrow keys, sub-tabs or the page you are already on.
  // Vertical ribbons in the site's own colours (accent, up green, ink, down red) fall and rise across the screen from the side you clicked,
  // a cover in the page colour follows each one, the AASTRA FinAi logo shows and pushes in, the new page loads underneath,
  // then the strips slide away with the ribbons trailing. About 1.2 s. Nothing of the page itself is restyled.
  let covering = false;
  let pendingOpen = false;
  const letThrough = new WeakSet();
  const TRIGGER = '#topnav a[href^="#/"], .top .brand, [data-act="enterTerminal"]';
  document.addEventListener('click', (e) => {
    if (RM.matches || covering || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const el = e.target.closest(TRIGGER);
    if (!el) return;
    if (letThrough.has(el)) { letThrough.delete(el); return; }
    const href = el.getAttribute('href');
    const here = location.hash.replace(/^#\/?/, '');
    if (href && href.replace(/^#\/?/, '') === here) return; // already on that page
    e.preventDefault();
    e.stopImmediatePropagation();
    curtain(e.clientX, () => { letThrough.add(el); el.click(); });
  }, true);

  function curtain(x, go) {
    covering = true;
    const cs = getComputedStyle(document.documentElement);
    const css = (n, f) => cs.getPropertyValue(n).trim() || f;
    const light = document.documentElement.dataset.theme === 'light';
    const cover = css('--bg', light ? '#F6F6F1' : '#050505');
    const pal = [css('--accent', '#D7F23A'), css('--pos', '#3FD98A'), css('--ink', '#F2F2EE'), css('--neg', '#FF5C5C')];
    const n = innerWidth < 700 ? 7 : 12;
    const raw = Array.from({ length: n }, (_, i) => 0.6 + ((i * 7 + 3) % 10) / 10); // uneven widths, like the ribbons of the Netflix N
    const sum = raw.reduce((a, b) => a + b, 0);
    const fromLeft = x < innerWidth / 2;
    const ov = document.createElement('div');
    ov.setAttribute('aria-hidden', 'true');
    ov.style.cssText = 'position:fixed;inset:0;z-index:2147483000;overflow:hidden;pointer-events:auto;isolation:isolate';
    const STAG = 14; const DUR = 300; const LAG = 70;
    let left = 0;
    const strips = raw.map((w, i) => {
      const width = (w / sum) * 100;
      const order = fromLeft ? i : n - 1 - i;
      const dir = i % 2 ? 1 : -1; // odd strips rise from below, even ones fall from above
      const col = pal[i % pal.length];
      const box = `position:absolute;top:0;bottom:0;left:${left}%;width:calc(${width}% + 1px);display:block;will-change:transform;`;
      left += width;
      const rib = document.createElement('i');
      rib.style.cssText = box + `background:linear-gradient(90deg, color-mix(in srgb, ${col} 55%, #000) 0%, ${col} 30%, color-mix(in srgb, ${col} 70%, #fff) 50%, ${col} 70%, color-mix(in srgb, ${col} 55%, #000) 100%);transform:translateY(${dir * 101}%)`;
      const cov = document.createElement('i');
      cov.style.cssText = box + `background:${cover};transform:translateY(${dir * 101}%)`;
      ov.append(rib, cov);
      return { rib, cov, order, dir };
    });
    const logo = document.createElement('img');
    logo.src = light ? 'icons/aastra-logo-nav-light-end.webp' : 'icons/aastra-logo-nav-end.webp';
    logo.alt = '';
    logo.style.cssText = `position:absolute;left:50%;top:50%;width:min(520px,72vw);height:auto;aspect-ratio:840/150;transform:translate(-50%,-50%);opacity:0;mix-blend-mode:${light ? 'multiply' : 'screen'};pointer-events:none`;
    ov.append(logo);
    document.body.append(ov);
    const ease = 'cubic-bezier(.7,0,.2,1)';
    const ins = strips.map(({ rib, cov, order, dir }) => {
      rib.animate([{ transform: `translateY(${dir * 101}%)` }, { transform: 'translateY(0)' }], { duration: DUR, delay: order * STAG, easing: ease, fill: 'forwards' });
      return cov.animate([{ transform: `translateY(${dir * 101}%)` }, { transform: 'translateY(0)' }], { duration: DUR, delay: order * STAG + LAG, easing: ease, fill: 'forwards' });
    });
    const coverTime = (n - 1) * STAG + LAG + DUR;
    logo.animate([{ opacity: 0, transform: 'translate(-50%,-50%) scale(.92)' }, { opacity: 1, transform: 'translate(-50%,-50%) scale(1)' }], { duration: 320, delay: coverTime - 200, easing: 'cubic-bezier(.16,.9,.2,1)', fill: 'forwards' });
    let went = false;
    const safety = setTimeout(() => { if (!went) { went = true; go(); } done(); }, 5000); // never leaves the visitor stuck behind the curtain
    Promise.all(ins.map((a) => a.finished)).then(() => {
      if (went) return;
      went = true;
      const t0 = performance.now();
      go();
      const wait = () => {
        const loading = view.childElementCount === 1 && view.firstElementChild.classList.contains('loading');
        const ready = !loading && view.dataset.route === location.hash.replace(/^#\/?/, '');
        if ((ready && performance.now() - t0 > 160) || performance.now() - t0 > 1600) lift(); else requestAnimationFrame(wait);
      };
      requestAnimationFrame(wait);
    });
    function lift() {
      logo.animate([{ opacity: 1, transform: 'translate(-50%,-50%) scale(1)' }, { opacity: 0, transform: 'translate(-50%,-50%) scale(1.08)' }], { duration: 300, easing: 'ease-in', fill: 'forwards' });
      covering = false;
      if (pendingOpen) { pendingOpen = false; openPage(location.hash || '#/', false); }
      const mid = (n - 1) / 2;
      const outs = strips.map(({ rib, cov, order, dir }, i) => {
        const k = Math.abs(i - mid); // the strips open from the middle outward
        cov.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${-dir * 101}%)` }], { duration: DUR, delay: 60 + k * STAG, easing: ease, fill: 'forwards' });
        return rib.animate([{ transform: 'translateY(0)' }, { transform: `translateY(${-dir * 101}%)` }], { duration: DUR, delay: 60 + k * STAG + LAG, easing: ease, fill: 'forwards' });
      });
      Promise.all(outs.map((a) => a.finished)).then(done);
    }
    function done() { clearTimeout(safety); covering = false; if (!ov.isConnected) return; ov.remove(); if (pendingOpen) { pendingOpen = false; openPage(location.hash || '#/', false); } }
  }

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
