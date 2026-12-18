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

  // (7) LIGHT-STREAK INTRO, Netflix style (Sagar 16-Dec-2026: 'check till 4 sec i want like this then our logo', a Pinterest clip of the
  // Netflix opening). Our own version, never their N: on black, a lime beam grows, pushes in and widens, bursts into vertical light streaks in
  // the site's colours, the streaks fold back into one beam, then the AASTRA FinAi logo plays (its archer video). The new page loads behind.
  // ONLY on a click of the AASTRA FinAi logo in the top bar (Sagar 16-Dec-2026: 'dont give that animation in every tab just give when i will
  // click aastra finai logo'), and on Launch terminal from the landing page ('when people will open terminal from the landing page this
  // animation will be there also'). Menu links open normally. Off with reduce motion; a safety timer always lets the visitor through.
  let covering = false;
  let pendingOpen = false;
  const letThrough = new WeakSet();
  const FULL = '.top .brand, [data-act="enterTerminal"]';
  const TRIGGER = FULL;
  document.addEventListener('click', (e) => {
    const el = e.target.closest(TRIGGER);
    if (!el) return;
    if (letThrough.has(el)) { letThrough.delete(el); return; } // our own replayed click: let it navigate (checked first, so a stale pass is never left behind)
    if (RM.matches || covering || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const href = el.getAttribute('href');
    const here = location.hash.replace(/^#\/?/, '');
    if (href && href.replace(/^#\/?/, '') === here) return; // already on that page
    e.preventDefault();
    e.stopImmediatePropagation();
    curtain(e.clientX || innerWidth / 2, el.matches(FULL), () => { letThrough.add(el); el.click(); });
  }, true);

  // (7b) AASTRA CHART MODE (Sagar 18-Dec-2026: 'when someone click it will show aastra charts and animation netflix type ...
  // when they login one time only the animation will come until the next login'). Links marked data-intro-once play the full
  // intro on the first click after a sign-in; app.js removes the mark whenever nobody is signed in, so the next sign-in plays it again.
  const ONCE = 'aastra_cm_intro';
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-intro-once]');
    if (!el) return;
    if (letThrough.has(el)) { letThrough.delete(el); return; }
    if (covering || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    let seen = false;
    try { seen = localStorage.getItem(ONCE) === '1'; localStorage.setItem(ONCE, '1'); } catch { seen = true; }
    if (seen || RM.matches) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    curtain(innerWidth / 2, true, () => { letThrough.add(el); el.click(); });
  }, true);

  // (8) INTRO SOUND (Sagar 16-Dec-2026: 'use netflix like sound', then 'bekar sounds change': the sounds made in code were replaced by real
  // recordings, all CC0 from Freesound, sources in the sandbox sound/SOURCES.md). Never Netflix's 'ta-dum' (a registered sound mark).
  // sounds/intro-swell.mp3: a reverse riser and reverse bass that peak on the beam's burst (0.75 s). sounds/intro-release.mp3: a longbow
  // release, an arrow whoosh and a soft deep cinematic impact, started when the logo clip reaches the arrow's release. Full intro only,
  // after the visitor's own click. The two small files are fetched once the page is idle, decoded on the first click.
  const SFX = { swell: 'sounds/intro-swell.mp3?v=1', hit: 'sounds/intro-release.mp3?v=1' };
  const sfxBytes = {};
  const sfxBuf = {};
  let actx = null;
  setTimeout(() => {
    for (const k in SFX) fetch(SFX[k]).then((r) => (r.ok ? r.arrayBuffer() : null)).then((b) => { if (b) sfxBytes[k] = b; }).catch(() => {});
  }, 1500);
  function audio() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!actx) actx = new AC();
      if (actx.state === 'suspended') actx.resume();
      return actx;
    } catch (e) { return null; }
  }
  function decode(ac, k) {
    if (sfxBuf[k]) return Promise.resolve(sfxBuf[k]);
    const bytes = sfxBytes[k] ? Promise.resolve(sfxBytes[k]) : fetch(SFX[k]).then((r) => r.arrayBuffer());
    return bytes.then((b) => ac.decodeAudioData(b.slice(0))).then((buf) => (sfxBuf[k] = buf));
  }
  function playSfx(ac, k, at = 0) {
    decode(ac, k).then((buf) => {
      const src = ac.createBufferSource();
      src.buffer = buf;
      const g = ac.createGain();
      g.gain.value = 0.9;
      src.connect(g).connect(ac.destination);
      src.start(Math.max(at, ac.currentTime));
    }).catch(() => {});
  }

  function curtain(x0, full, go) {
    covering = true;
    const ac = full ? audio() : null;
    if (ac) { playSfx(ac, 'swell'); decode(ac, 'hit').catch(() => {}); } // the swell peaks on the beam's burst (0.75 s); the release sound is made ready
    let hitDone = false;
    // the dark look's colours, always on black like the reference
    const pal = ['#D7F23A', '#9BE15D', '#F2F2EE', '#FF6B57', '#D7F23A', '#9BE15D'];
    const W = innerWidth, H = innerHeight, cx = full ? W / 2 : x0;
    const dpr = Math.min(Math.max(devicePixelRatio || 1, 2), 3); // HD: at least twice the screen's pixels, so the streaks stay sharp and smooth
    const ov = document.createElement('div');
    ov.setAttribute('aria-hidden', 'true');
    ov.style.cssText = 'position:fixed;inset:0;z-index:2147483000;overflow:hidden;pointer-events:auto;isolation:isolate;background:#000;opacity:0';
    const cv = document.createElement('canvas');
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
    ov.append(cv);
    let vid = null;
    if (full) {
      vid = document.createElement('video');
      vid.muted = true; vid.playsInline = true; vid.preload = 'auto';
      // intro copy of the logo (logo-intro/ in the sandbox): taller frame with room above, so the arrow flies well up (Sagar 16-Dec)
      vid.src = 'icons/aastra-logo-intro-hd.mp4?v=1'; vid.poster = 'icons/aastra-logo-intro-hd-start.webp'; // HD: 1680 x 1200, twice the shown size
      vid.style.cssText = 'position:absolute;left:50%;top:50%;width:min(620px,80vw);height:auto;aspect-ratio:840/600;transform:translate(-50%,-87.5%);transform-origin:50% 87.5%;opacity:0;mix-blend-mode:screen;background:#000';
      ov.append(vid);
    }
    document.body.append(ov);
    const ctx = cv.getContext('2d');
    ctx.scale(dpr, dpr);
    // the streaks: fixed per run so they drift, not jump
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const streaks = Array.from({ length: W < 700 ? 38 : 64 }, () => ({
      x: rnd(), w: 1.5 + rnd() ** 4 * (W < 700 ? 34 : 56), c: pal[Math.floor(rnd() * pal.length)], a: 0.22 + rnd() * 0.6, f: rnd() * 6.28, v: (rnd() - 0.5) * 0.06, hot: rnd() < 0.18,
    }));
    // each bar is drawn from a small ready-made picture: a soft round glow across, faded out at both ends, so no bar ever shows a box
    // edge (Sagar 16-Dec: 'there is difference in the bar frame and other frame anyone can see it')
    const sprites = {};
    const sprite = (col, hot) => {
      const key = col + hot;
      if (sprites[key]) return sprites[key];
      const sw = 64, sh = 256;
      const c = document.createElement('canvas');
      c.width = sw; c.height = sh;
      const sx = c.getContext('2d');
      const img = sx.createImageData(sw, sh);
      const d = img.data;
      const r = parseInt(col.slice(1, 3), 16), gr = parseInt(col.slice(3, 5), 16), bl = parseInt(col.slice(5, 7), 16);
      for (let j = 0; j < sh; j++) {
        const v = j / (sh - 1);
        const e = Math.min(1, v / 0.14, (1 - v) / 0.14);
        const fade = e * e * (3 - 2 * e); // smooth fade at the top and bottom
        for (let i = 0; i < sw; i++) {
          const u = (i + 0.5) / sw - 0.5;
          const glow = Math.exp(-(u * u) / (2 * 0.16 * 0.16));
          const core = hot ? Math.exp(-(u * u) / (2 * 0.045 * 0.045)) : 0; // a white-hot centre line
          const k = (i + j * sw) * 4;
          d[k] = r + (255 - r) * core; d[k + 1] = gr + (255 - gr) * core; d[k + 2] = bl + (255 - bl) * core;
          d[k + 3] = 255 * glow * fade;
        }
      }
      sx.putImageData(img, 0, 0);
      return (sprites[key] = c);
    };
    const beam = (x, w, h, a, col, hot = true) => { // one glowing vertical bar, centred on x, h = share of the screen height
      if (w <= 0 || a <= 0) return;
      const ww = w * 1.3; // the round glow is narrower than the old flat one at the same width
      ctx.globalAlpha = Math.min(1, a);
      ctx.drawImage(sprite(col, hot), x - ww / 2, (H - H * h) / 2, ww, H * h);
    };
    const E = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : 1 - (1 - t) ** 3); // ease out
    const EI = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * t); // ease in
    const seg = (t, a, b) => (t - a) / (b - a);
    // the timeline in ms; SHORT starts straight at the burst. FULL is about 3.5 s: the logo comes in as the streaks fold, the arrow is shot
    // about 0.38 s later, the whole logo stays readable for about half a second, then the page fades in (Sagar 16-Dec: 'let people read the logo for a sec', then 0.45 s sooner)
    const T = full ? { burst: 750, spread: 950, fold: 1150, one: 1350, logo: 1200, end: 2500 } : { burst: 0, spread: 250, fold: 420, one: 720, logo: 720, end: 820 };
    let t0 = 0, went = false, lifting = false, stop = false;
    const draw = (now) => {
      if (stop) return;
      if (!t0) t0 = now;
      const t = now - t0;
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      if (full && t < T.burst) {
        // grow (0-0.35 s), a short pulse, then push in: wider and full height (0.45-0.75 s). Sagar 16-Dec: 'very slow, no one will wait this long'
        const grow = E(seg(t, 0, 350)), push = EI(seg(t, 450, T.burst));
        const pulse = 0.85 + 0.15 * Math.sin(t / 120);
        beam(cx, 22 + push * 150, 0.05 + grow * 0.4 + push * 0.55, 0.95 * pulse, pal[0]);
        beam(cx, 80 + push * 300, 0.05 + grow * 0.4 + push * 0.55, 0.22 * pulse, pal[0], false);
      } else if (t < T.one) {
        const open = E(seg(t, T.burst, T.spread)); // streaks fly out from the beam
        const fold = EI(seg(t, T.fold, T.one)); // and fold back into one
        const spread = open * (1 - fold);
        streaks.forEach((s, k) => {
          const home = (s.x + s.v * (t / 1000)) * W;
          const x = cx + (home - cx) * spread;
          const flick = 0.75 + 0.25 * Math.sin(t / 90 + s.f);
          beam(x, s.w * (0.4 + 0.6 * spread), 1, s.a * flick * (0.35 + 0.65 * spread) * (1 - fold * 0.9), s.c, s.hot);
        });
        beam(cx, 30 + 200 * (1 - spread), 1, 0.9 * (1 - open * 0.8) + fold * 0.8, pal[0]);
      } else {
        const fade = E(seg(t, T.one, T.one + 600)); // the last beam thins out as the logo comes in
        beam(cx, 40 * (1 - fade), 1, 1 - fade, pal[0]);
      }
      if (ac && vid && !hitDone && vid.currentTime >= 0.37) { hitDone = true; playSfx(ac, 'hit'); } // the arrow leaves the bow at 0.38 s of the logo clip
      if (t >= T.end && !lifting) { lifting = true; waitReady(); }
      requestAnimationFrame(draw);
    };
    ov.animate([{ opacity: 0 }, { opacity: 1 }], { duration: full ? 260 : 140, easing: 'ease-out', fill: 'forwards' }).finished.then(() => {
      if (went) return;
      went = true; tGo = performance.now(); go(); // the page changes behind the black
    });
    let tGo = 0;
    if (vid) setTimeout(() => { if (stop) return; vid.animate([{ opacity: 0, transform: 'translate(-50%,-87.5%) scale(1.06)' }, { opacity: 1, transform: 'translate(-50%,-87.5%) scale(1)' }], { duration: 500, easing: 'cubic-bezier(.16,.9,.2,1)', fill: 'forwards' }); vid.play().catch(() => {}); }, T.logo);
    // the release sound is booked on the audio clock the moment the logo clip starts, so a busy page (the terminal loading behind) cannot
    // make it late; the frame check in draw() stays as a fallback
    if (ac && vid) vid.addEventListener('playing', () => { if (hitDone) return; hitDone = true; playSfx(ac, 'hit', ac.currentTime + Math.max(0, 0.37 - vid.currentTime)); }, { once: true });
    requestAnimationFrame(draw);
    const safety = setTimeout(() => { if (!went) { went = true; go(); } done(); }, full ? 9000 : 4000); // never leaves the visitor stuck
    function waitReady() {
      const f = () => {
        const loading = view.childElementCount === 1 && view.firstElementChild.classList.contains('loading');
        const ready = went && !loading && view.dataset.route === location.hash.replace(/^#\/?/, '');
        if (ready || performance.now() - tGo > 2500) lift(); else requestAnimationFrame(f);
      };
      f();
    }
    function lift() {
      covering = false;
      if (pendingOpen) { pendingOpen = false; openPage(location.hash || '#/', false); }
      if (vid) vid.animate([{ opacity: 1, transform: 'translate(-50%,-87.5%) scale(1)' }, { opacity: 0, transform: 'translate(-50%,-87.5%) scale(1.12)' }], { duration: 480, easing: 'ease-in-out', fill: 'forwards' });
      ov.animate([{ opacity: 1 }, { opacity: 0 }], { duration: full ? 520 : 220, delay: 0, easing: 'ease-in-out', fill: 'forwards' }).finished.then(done);
    }
    function done() { clearTimeout(safety); stop = true; covering = false; if (!ov.isConnected) return; ov.remove(); if (pendingOpen) { pendingOpen = false; openPage(location.hash || '#/', false); } }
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
