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

  // (8) INTRO SOUND (Sagar 16-Dec-2026: 'use netflix like sound'). Our own cinematic sound, made in the browser (no file), never Netflix's
  // 'ta-dum' (a registered sound mark): a swell rising into the streaks with a soft whoomp at the burst and a shimmer over them, then at the
  // arrow's release a bow twang, a swoosh as it flies up and one deep boom with a long tail. Full intro only, started by the visitor's own click.
  let actx = null;
  let abus = null;
  function audio() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!actx) actx = new AC();
      if (actx.state === 'suspended') actx.resume();
      if (!abus) abus = sfxBus(actx);
      return actx;
    } catch (e) { return null; }
  }
  function sfxBus(ac) {
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 4;
    const master = ac.createGain();
    master.gain.value = 0.55;
    comp.connect(master); master.connect(ac.destination);
    const len = Math.round(ac.sampleRate * 2.2); // a made-up room for the tail
    const ir = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3; }
    const verb = ac.createConvolver();
    verb.buffer = ir;
    const wet = ac.createGain();
    wet.gain.value = 0.35;
    verb.connect(wet); wet.connect(comp);
    return { dry: comp, verb };
  }
  function noise(ac, sec) {
    const b = ac.createBuffer(1, Math.round(ac.sampleRate * sec), ac.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = ac.createBufferSource();
    s.buffer = b;
    return s;
  }
  const env = (g, t, peak, attack, release) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + attack); g.gain.exponentialRampToValueAtTime(0.0001, t + attack + release); };
  function sfxSwell(ac, bus, t, dur) {
    const n = noise(ac, dur + 0.6); // air rising into the burst
    const bp = ac.createBiquadFilter();
    bp.type = 'bandpass'; bp.Q.value = 0.9;
    bp.frequency.setValueAtTime(180, t); bp.frequency.exponentialRampToValueAtTime(2400, t + dur);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.32, t + dur); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.5); // grows steadily, heard from the start
    n.connect(bp).connect(g); g.connect(bus.dry); g.connect(bus.verb);
    n.start(t); n.stop(t + dur + 0.6);
    const o = ac.createOscillator(); // soft whoomp as the beam bursts
    o.type = 'sine';
    o.frequency.setValueAtTime(90, t + dur); o.frequency.exponentialRampToValueAtTime(38, t + dur + 0.5);
    const og = ac.createGain();
    env(og, t + dur - 0.01, 0.6, 0.03, 0.65);
    o.connect(og); og.connect(bus.dry);
    o.start(t + dur - 0.02); o.stop(t + dur + 0.75);
    const s = noise(ac, 0.9); // shimmer over the streaks
    const hp = ac.createBiquadFilter();
    hp.type = 'highpass'; hp.frequency.value = 5000;
    const sg = ac.createGain();
    env(sg, t + dur, 0.07, 0.08, 0.7);
    s.connect(hp).connect(sg); sg.connect(bus.dry); sg.connect(bus.verb);
    s.start(t + dur); s.stop(t + dur + 0.9);
  }
  function sfxHit(ac, bus, t) {
    const tw = ac.createOscillator(); // the bow string
    tw.type = 'sawtooth';
    tw.frequency.setValueAtTime(196, t); tw.frequency.exponentialRampToValueAtTime(180, t + 0.25);
    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(3200, t); lp.frequency.exponentialRampToValueAtTime(300, t + 0.25);
    const tg = ac.createGain();
    env(tg, t, 0.18, 0.005, 0.3);
    tw.connect(lp).connect(tg); tg.connect(bus.dry);
    tw.start(t); tw.stop(t + 0.34);
    const w = noise(ac, 0.7); // the arrow's swoosh as it flies up (Sagar 16-Dec: 'swoosh while arrow release'): air rising in pitch
    const wb = ac.createBiquadFilter();
    wb.type = 'bandpass'; wb.Q.value = 1.6;
    wb.frequency.setValueAtTime(500, t); wb.frequency.exponentialRampToValueAtTime(5200, t + 0.5);
    const wg = ac.createGain();
    wg.gain.setValueAtTime(0.0001, t); wg.gain.exponentialRampToValueAtTime(0.9, t + 0.07); wg.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
    w.connect(wb).connect(wg); wg.connect(bus.dry); wg.connect(bus.verb);
    w.start(t); w.stop(t + 0.7);
    const b = t + 0.06; // the deep boom, a breath after the string
    [[55, 0.75], [110, 0.28], [165, 0.08]].forEach(([f, a]) => {
      const o = ac.createOscillator();
      o.type = 'sine';
      o.frequency.setValueAtTime(f * 1.25, b); o.frequency.exponentialRampToValueAtTime(f, b + 0.12);
      const g = ac.createGain();
      env(g, b, a, 0.015, 1.8);
      o.connect(g); g.connect(bus.dry); g.connect(bus.verb);
      o.start(b); o.stop(b + 1.9);
    });
    const n = noise(ac, 0.5); // a little air on the hit
    const nl = ac.createBiquadFilter();
    nl.type = 'lowpass'; nl.frequency.value = 1200;
    const ng = ac.createGain();
    env(ng, b, 0.25, 0.01, 0.35);
    n.connect(nl).connect(ng); ng.connect(bus.dry); ng.connect(bus.verb);
    n.start(b); n.stop(b + 0.5);
  }

  function curtain(x0, full, go) {
    covering = true;
    const ac = full ? audio() : null;
    if (ac) sfxSwell(ac, abus, ac.currentTime + 0.02, 0.75); // the beam's burst is at 0.75 s
    let hitDone = false;
    // the dark look's colours, always on black like the reference
    const pal = ['#D7F23A', '#9BE15D', '#F2F2EE', '#FF6B57', '#D7F23A', '#9BE15D'];
    const W = innerWidth, H = innerHeight, cx = full ? W / 2 : x0;
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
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
      vid.src = 'icons/aastra-logo-intro.mp4?v=1'; vid.poster = 'icons/aastra-logo-intro-start.webp';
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
    const beam = (x, w, h, a, col, hot = true) => { // one glowing vertical bar, centred on x, h = share of the screen height
      if (w <= 0 || a <= 0) return;
      const y = (H - H * h) / 2;
      const g = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(0.3, col); g.addColorStop(0.5, hot ? '#FFFFFF' : col); g.addColorStop(0.7, col); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = Math.min(1, a); ctx.fillStyle = g; ctx.fillRect(x - w / 2, y, w, H * h);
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
      if (ac && vid && !hitDone && vid.currentTime >= 0.37) { hitDone = true; sfxHit(ac, abus, ac.currentTime); } // the arrow leaves the bow at 0.38 s of the logo clip
      if (t >= T.end && !lifting) { lifting = true; waitReady(); }
      requestAnimationFrame(draw);
    };
    ov.animate([{ opacity: 0 }, { opacity: 1 }], { duration: full ? 260 : 140, easing: 'ease-out', fill: 'forwards' }).finished.then(() => {
      if (went) return;
      went = true; tGo = performance.now(); go(); // the page changes behind the black
    });
    let tGo = 0;
    if (vid) setTimeout(() => { if (stop) return; vid.animate([{ opacity: 0, transform: 'translate(-50%,-87.5%) scale(1.06)' }, { opacity: 1, transform: 'translate(-50%,-87.5%) scale(1)' }], { duration: 500, easing: 'cubic-bezier(.16,.9,.2,1)', fill: 'forwards' }); vid.play().catch(() => {}); }, T.logo);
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
