// Landing page (Sagar 2026-11-21: "make it similar to sector scope ... attracting and organised, this is the first thing a
// user will see"). A full-screen dark page over everything, built like SectorScope's landing: a giant two-line headline
// over a candle chart that lights up under the cursor, a pill menu, glass cards for the terminal, one green panel per
// co-founder (Sagar and Bhuvan are EQUAL co-founders: same panel, same size, same title), the mission, the community and
// a thank-you band. Shown to signed-out visitors, and to members on every new visit and at #/about.
// No emoji, no em dash, no tilde. Facts only, no buy / sell words (SEBI).

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const LINKS = {
  wa: 'https://chat.whatsapp.com/DUdUxpofHqE9auMNtDyZYr', tg: 'https://t.me/sagar00024',
  sagarIg: 'https://www.instagram.com/sagarpatro604/', sagarLi: 'https://www.linkedin.com/in/sagarpps',
  bhuvanIg: 'https://www.instagram.com/bhuvan_psri/', bhuvanLi: 'https://www.linkedin.com/in/bhuvan-pasari-8944b5250',
};
const FOUNDERS = [
  // Sagar 2026-12-13: the brand is now AASTRA FinAi (aastrafinai.com); logo and tagline still to be finalised
  { name: 'K. Sagar Patro', role: 'Research and trading', img: 'icons/founder-sagar.webp', ig: LINKS.sagarIg, igH: '@sagarpatro604', li: LINKS.sagarLi,
    // Bhuvan 2026-12-16 (doc "Changes to make here"): 3+ years of equity markets; bachelor's in finance from the Centre for Management Studies
    bio: '<b>3+ years in the equity markets</b>, trading and investing his own <b>₹50 lakh portfolio</b>. Earlier at <b>Digit Insurance</b> and <b>Vayu Capital</b>, working on financial modelling and equity research. Studied Capital Markets and Trading (CMT) at <b>Masters\' Union</b>, and holds a bachelor\'s in business (finance) from the <b>Centre for Management Studies</b>.',
    tags: ['Ex Digit Insurance', 'Ex Vayu Capital', 'Financial modelling', 'Equity research', 'CMT, Masters\' Union', 'Bachelor\'s in Finance, CMS'] },
  { name: 'Bhuvan Pasari', role: 'Markets and growth', img: 'icons/founder-bhuvan.webp', ig: LINKS.bhuvanIg, igH: '@bhuvan_psri', li: LINKS.bhuvanLi,
    // Bhuvan 2026-12-16 (doc "Changes to make here"): his own words, typos fixed
    bio: '<b>Into equity markets since the age of 19</b>, now investing his own <b>₹20 lakh portfolio</b> through swing trades. <b>3+ years in retail marketing</b>. Studied finance and marketing, and holds a bachelor\'s in business from the <b>Centre for Management Studies</b>.',
    tags: ['In markets since 19', 'Swing trading', '3+ years in retail marketing', 'Finance and marketing', 'Bachelor\'s in Business, CMS'] },
];
// [route, title, one line, icon name, green?]
const CARDS = [
  ['', 'Stock watch', 'Your lists on one screen with our own chart and results markers.', 'lu_watch'],
  ['screeners', 'Screeners', '27 end-of-day scans on every NSE stock, with a grid of charts.', 'lu_screen', 1],
  ['sectors', 'Groups and rotation', 'Sectors, industries and themes with trend labels and the RRG.', 'lu_sector'],
  ['resplus', 'Results Plus', 'What the price did after results: gaps, sectors, profit pool, guidance.', 'lu_results'],
  ['premarket', 'Pre-market', 'GIFT Nifty, global cues, flows and the night\'s filings before 9:15.', 'lu_premarket'],
  ['funds', 'Mutual funds', 'Where funds are buying and selling, stock by stock and sector by sector.', 'lu_funds'],
  ['discover', 'Discover', 'Big investors, market valuation, what management said. Premium.', 'lu_discover'],
  ['portfolio', 'Portfolio X-ray', 'Paste your holdings: sectors, overlap and risks, in your browser only.', 'lu_xray'],
];
const VALUES = [
  ['Facts, not tips', 'Every number comes from NSE filings, NSE prices and public data. No buy or sell calls, no targets.', 'file'],
  ['Plain words', 'Built so a first-time investor can read it and a full-time trader can use it.', 'pen'],
  ['Checked before shown', 'Numbers are checked against NSE\'s own records; when something cannot be checked, the page says so.', 'search'],
];
// Bhuvan 2026-12-16: FAQ in the Reco Wealth layout, simple and elegant, nothing that could give a wrong impression;
// "Is it free" said diplomatically (start free, Premium for going deeper). First two open.
const FAQ = [
  ['What is AASTRA FinAi?', 'A research terminal for Indian investors. Screeners, results, sector rotation, mutual fund flows, pre-market and AASTRA, your AI buddy, all in one place and explained in plain words.'],
  ['Is it free to use?', 'You can start for free. Sign in with your Google account and the core of the terminal opens up for you: stock watch, screeners, results, sector rotation, mutual fund flows and pre-market. For those who want to go deeper, a few advanced research tools are available with Premium.'],
  ['Where does the data come from?', 'From NSE filings, NSE prices and other public sources. Prices are end of day, and every page shows the date its numbers are from.'],
  ['What can I ask AASTRA, the AI buddy?', 'Ask about a stock, a sector, a result or a market term. It answers in plain words using the same data you see on the terminal.'],
  ['Is my portfolio safe in Portfolio X-ray?', 'Yes. The holdings you paste are read inside your own browser and are not sent to us or stored anywhere.'],
  ['How do I join the community?', 'Join our WhatsApp community for the morning note and market stories, and come to our free Sunday sessions on Google Meet.'],
  ['Who do I contact for help?', 'Write to us at founders@aastrafinai.com and one of us will get back to you.'],
];
const MAIL = 'founders@aastrafinai.com';
const SOC = {
  wa: '<path d="M4 20l1.3-3.9A8 8 0 1 1 8 18.8Z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 .8a4 4 0 0 1-2.3-2.3l.8-1-1-2Z"/>',
  tg: '<path d="m21 4-18 7 6 2 2 6 3-4 5 4Z"/><path d="m9 13 8-6"/>',
};
const soc = (k, href, label) => `<a class="lx-soc" href="${href}" target="_blank" rel="noopener" aria-label="${label}" title="${label}"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${SOC[k]}</svg></a>`;

export function landingHtml({ member = false, inApp = false, error = '', logo = '', ic = () => '', google = '' } = {}) {
  // Sagar 16-Dec-2026: the landing follows the site's light / dark look (html[data-theme], key skd_neon)
  const light = document.documentElement.dataset.theme === 'light';
  const lg = light ? { v: 'icons/aastra-logo-nav-light.mp4?v=3', s: 'icons/aastra-logo-nav-light-start.webp', e: 'icons/aastra-logo-nav-light-end.webp' } : { v: 'icons/aastra-logo-nav.mp4?v=2', s: 'icons/aastra-logo-nav-start.webp', e: 'icons/aastra-logo-nav-end.webp' };
  const launch = member
    ? '<button class="lx-signup" data-act="enterTerminal" type="button">Launch terminal</button>'
    : '<button class="lx-signup" data-act="signIn" type="button">Sign in</button>';
  const main = member
    ? '<button class="lx-cta" data-act="enterTerminal" type="button">Explore the terminal</button>'
    : `<button class="lx-cta lx-google" data-act="signIn" type="button">${google}<span>Continue with Google</span></button>`;
  const card = ([r, t, d, i, green]) => `<button class="lx-card${green ? ' green' : ''}" type="button" data-act="${member ? 'enterTerminal' : 'signIn'}" data-v="${r}">
      <span class="lx-ico">${ic(i, 20)}</span><b>${t}</b><span class="lx-d">${d}</span><i>${member ? 'Open' : 'Sign in to open'}</i></button>`;
  return `<div class="lx" id="lx">
  <section class="lx-hero" id="lxHero">
    <div class="lx-layer lx-base" id="lxBase"></div>
    <div class="lx-layer lx-lit" id="lxLit"></div>
    <div class="lx-vignette"></div>
    <nav class="lx-nav">
      <a class="lx-brand" href="#/" data-go="top" aria-label="AASTRA FinAi home"><video class="lx-brand-vid" id="lxLogoVid" src="${lg.v}" poster="${lg.s}" data-end="${lg.e}" muted autoplay playsinline preload="auto" width="840" height="150" aria-hidden="true"></video></a>
      <div class="lx-pill"><a class="on" data-go="top">Overview</a><a data-go="lxTerminal">Terminal</a><a data-go="lxFounders">Founders</a><a data-go="lxMission">Mission</a><a data-go="lxCommunity">Community</a><a data-go="lxFaq">FAQ</a></div>
      <div class="lx-navr"><button class="lx-theme" data-act="theme" type="button" aria-label="Switch light or dark look" title="${light ? 'Dark look' : 'Light look'}">${ic(light ? 'moon' : 'sun', 18)}</button>${launch}</div>
    </nav>
    <div class="lx-head"><h1><span class="lx-l1">Read the market</span><span class="lx-l2">like an <em>Institution.</em></span></h1></div>
    <div class="lx-bl"><p>Screeners, results, sector rotation, mutual fund flows, pre-market and AASTRA, your AI buddy. Built on NSE data, explained in plain words, free for our community.</p></div>
    <div class="lx-br">
      <p>Move your cursor across the chart: Nifty 50, day by day. Behind it, every scan, result and flow we track for you.</p>
      ${inApp && !member ? '<p class="lx-warn">Open this page in Chrome or Safari to sign in: Google does not allow it inside Instagram or Facebook. <button class="lx-copy" data-act="copyLink" type="button">Copy link</button></p>' : ''}
      ${main}${error ? `<p class="lx-err">${esc(error)}</p>` : ''}
      <div class="lx-rating"><span class="lx-dot"></span>Free for our 500+ member community</div>
    </div>
    <div class="lx-hint">move your cursor across the chart</div>
  </section>

  <section class="lx-cards" id="lxTerminal">${CARDS.map(card).join('')}</section>
  <p class="lx-more">And more inside: Market, Results, News and filings, Prop. Research, the Library and Insights.</p>

  <div id="lxFounders" class="lx-founders">
    <p class="lx-eyebrow center">Meet the founders</p>
    ${FOUNDERS.map((f, k) => `<section class="lx-founder${k % 2 ? ' flip' : ''}">
      <div class="lx-photo"><img src="${f.img}" alt="${esc(f.name)}" loading="lazy" width="600" height="800"></div>
      <div class="lx-ftext">
        <div class="lx-feyebrow"><span class="lx-dot"></span>${esc(f.role)}</div>
        <h2>${esc(f.name)}</h2>
        <p>${f.bio}</p>
        <div class="lx-tags">${f.tags.map((t) => `<span>${esc(t)}</span>`).join('')}</div>
        <div class="lx-links"><a href="${f.ig}" target="_blank" rel="noopener">Instagram ${esc(f.igH)}</a><a href="${f.li}" target="_blank" rel="noopener">LinkedIn</a></div>
      </div></section>`).join('')}
  </div>

  <section class="lx-moto" id="lxMission"><div class="lx-eyebrow center">Our mission</div>
    <h2>"Read the market like an Institution.<br>Decide like an owner."</h2>
    <p>AASTRA FinAi puts the research a desk would use into the hands of every learning investor: free, in plain words, and with the source of every number on the page.</p></section>
  <section class="lx-values">${VALUES.map(([t, d, i]) => `<div class="lx-v"><span class="lx-ico">${ic(i, 22)}</span><h3>${t}</h3><p>${d}</p></div>`).join('')}</section>

  <section class="lx-comm" id="lxCommunity"><div class="lx-eyebrow center">The community</div><h2>Learn with us</h2>
    <div class="lx-commgrid">
      <a href="${LINKS.wa}" target="_blank" rel="noopener"><b>WhatsApp community</b><span>500+ members. The morning note, market stories and session invites.</span></a>
      <a href="session"><b>Sunday sessions</b><span>Free and live on Google Meet with Sagar and Bhuvan.</span></a>
      <a href="${LINKS.tg}" target="_blank" rel="noopener"><b>Telegram group</b><span>Quant and factor investing talk.</span></a>
      <a href="quiz"><b>Investor persona test</b><span>What kind of investor are you? About three minutes.</span></a>
    </div></section>

  <section class="lx-faq" id="lxFaq"><div class="lx-faq-l"><div class="lx-eyebrow">FAQ</div><h2>Questions?<br>We have answers.</h2>
    <p>Can't find yours? Write to <a href="mailto:${MAIL}">${MAIL}</a></p></div>
    <div class="lx-faq-r">${FAQ.map(([q, a], i) => `<details class="lx-q"${i < 2 ? ' open' : ''}><summary>${esc(q)}<span class="lx-pm" aria-hidden="true"></span></summary><p>${esc(a)}</p></details>`).join('')}</div></section>

  <section class="lx-thanks"><div class="lx-tin"><h2>Thank you for learning with us</h2><p>Here is to sharper decisions and calmer conviction. Let us read the market together.</p>
    ${member ? '<button class="lx-cta lg" data-act="enterTerminal" type="button">Launch terminal</button>' : `<button class="lx-cta lx-google lg" data-act="signIn" type="button">${google}<span>Continue with Google</span></button>`}</div></section>
  <footer class="lx-foot"><div class="lx-fin">
    <div class="lx-fl"><h4>Email</h4><p><a href="mailto:${MAIL}">${MAIL}</a></p>
      <div class="lx-socs">${soc('wa', LINKS.wa, 'WhatsApp community')}${soc('tg', LINKS.tg, 'Telegram group')}</div></div>
    <div class="lx-cols">
      <div><h4>Terminal</h4>${CARDS.slice(0, 6).filter((c) => c[0] !== 'sectors').map(([r, t]) => `<button type="button" data-act="${member ? 'enterTerminal' : 'signIn'}" data-v="${r}">${t}</button>`).join('')}</div>
      <div><h4>Community</h4><a href="${LINKS.wa}" target="_blank" rel="noopener">WhatsApp community</a><a href="session">Sunday sessions</a><a href="${LINKS.tg}" target="_blank" rel="noopener">Telegram group</a><a href="quiz">Investor persona test</a></div>
    </div></div>
    <!-- Sagar 16-Dec-2026: footer archer wordmark removed -->
    <div class="lx-disc"><span>&copy; ${new Date().getFullYear()} AASTRA FinAi</span><span>For learning only. Nothing here is investment advice or a recommendation to buy or sell any security. We are not SEBI-registered advisers. AASTRA FinAi by K. Sagar Patro and Bhuvan Pasari.</span></div>
  </footer>
</div>`;
}

/* ---------------- the hero: Nifty 50 closes, a light that follows the cursor ---------------- */
function chartSvg(pts, bright, light = false) {
  const W = 1680, H = 950, n = pts.length, lo = Math.min(...pts), hi = Math.max(...pts), pad = H * 0.16;
  const y = (v) => H - pad - ((v - lo) / (hi - lo || 1)) * (H - 2 * pad);
  const cw = W / n, up = bright ? (light ? '#0fa86a' : '#18d68a') : (light ? '#d9e3dc' : '#25352f'), dn = bright ? (light ? '#e0445e' : '#ff5470') : (light ? '#ecdade' : '#3a2a30');
  let grid = '';
  for (let g = 0; g <= 6; g++) { const yy = (g * H) / 6; grid += `<line x1="0" y1="${yy}" x2="${W}" y2="${yy}" stroke="${bright ? 'rgba(24,214,138,0.10)' : (light ? 'rgba(0,0,0,0.045)' : 'rgba(255,255,255,0.035)')}" stroke-width="1"/>`; }
  let body = '';
  const f = bright ? ' filter="url(#gl)"' : '';
  for (let i = 1; i < n; i++) {
    const o = pts[i - 1], c = pts[i], col = c >= o ? up : dn, x = (i + 0.5) * cw, bw = Math.max(3, cw * 0.62);
    const wick = Math.abs(c - o) * 0.6 + (hi - lo) * 0.005;
    body += `<line x1="${x.toFixed(1)}" y1="${y(Math.max(o, c) + wick).toFixed(1)}" x2="${x.toFixed(1)}" y2="${y(Math.min(o, c) - wick).toFixed(1)}" stroke="${col}" stroke-width="1.6"${f}/>`;
    body += `<rect x="${(x - bw / 2).toFixed(1)}" y="${y(Math.max(o, c)).toFixed(1)}" width="${bw.toFixed(1)}" height="${Math.max(2, y(Math.min(o, c)) - y(Math.max(o, c))).toFixed(1)}" rx="1.5" fill="${col}"${f}/>`;
  }
  let extra = '', defs = '';
  if (bright) {
    const line = pts.map((v, i) => `${((i + 0.5) * cw).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
    extra = `<path d="M ${(0.5 * cw).toFixed(1)},${H} L ${line.split(' ').join(' L ')} L ${((n - 0.5) * cw).toFixed(1)},${H} Z" fill="url(#ag)"/><polyline points="${line}" fill="none" stroke="${light ? '#0e9a62' : '#8ef5c4'}" stroke-width="2.4" filter="url(#gl)"/>`;
    defs = '<defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#18d68a" stop-opacity="0.28"/><stop offset="1" stop-color="#18d68a" stop-opacity="0"/></linearGradient><filter id="gl" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>';
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><rect width="${W}" height="${H}" fill="${light ? '#F6F6F1' : (bright ? '#050a08' : '#080d0b')}"/>${defs}${grid}${extra}${body}</svg>`;
  return 'url("data:image/svg+xml;utf8,' + encodeURIComponent(svg) + '")';
}

let raf = 0;
export async function wireLanding() {
  const root = document.getElementById('lx'), hero = document.getElementById('lxHero');
  if (!root || !hero) return;
  document.body.classList.add('lx-open');
  // the pill menu scrolls inside the page; the brand goes back to the top
  root.querySelectorAll('[data-go]').forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      const t = a.dataset.go === 'top' ? null : document.getElementById(a.dataset.go);
      root.scrollTo({ top: t ? t.offsetTop - 20 : 0, behavior: 'smooth' });
    });
  });
  // Sagar 16-Dec-2026: the animated AASTRA FinAi logo (archer draws, releases, FinAi rises) is the top-left brand. It plays
  // at once, so FinAi rises (about 0.43 s in) together with the "Read the market like an institution" headline.
  const lv = document.getElementById('lxLogoVid');
  if (lv) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { lv.removeAttribute('autoplay'); lv.pause(); lv.removeAttribute('src'); lv.load(); lv.poster = lv.dataset.end; }
    else { lv.currentTime = 0; const p = lv.play(); if (p) p.catch(() => { lv.poster = lv.dataset.end; }); }
  }
  const pills = [...root.querySelectorAll('.lx-pill a')];
  root.addEventListener('scroll', () => {
    const yy = root.scrollTop + 120; let cur = 'top';
    for (const id of ['lxTerminal', 'lxFounders', 'lxMission', 'lxCommunity', 'lxFaq']) { const el = document.getElementById(id); if (el && el.offsetTop <= yy) cur = id; }
    pills.forEach((p) => p.classList.toggle('on', p.dataset.go === cur));
  }, { passive: true });
  let pts = [];
  try {
    const d = await fetch('data/hist/idx_recent.json', { cache: 'force-cache' }).then((r) => r.json());
    pts = (d.s?.['Nifty 50'] || []).filter((v) => v != null).slice(-130);
  } catch { /* the page works without the chart */ }
  if (pts.length > 10 && document.getElementById('lxBase')) { const lt = document.documentElement.dataset.theme === 'light'; document.getElementById('lxBase').style.backgroundImage = chartSvg(pts, false, lt); document.getElementById('lxLit').style.backgroundImage = chartSvg(pts, true, lt); }
  const touch = window.matchMedia('(pointer: coarse)').matches, reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let mx = -999, my = -999, sx = -999, sy = -999, t0 = 0, moved = false;
  hero.addEventListener('pointermove', (e) => { const r = hero.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; moved = true; if (sx < -900) { sx = mx; sy = my; } hero.classList.add('lx-active'); });
  cancelAnimationFrame(raf);
  const step = (t) => {
    if (!document.getElementById('lxHero')) return;          // left the page
    if ((touch || !moved) && !reduce) {                         // phones, or no cursor yet: the light sweeps by itself
      if (!t0) t0 = t; const p = ((t - t0) / 6000) % 1;
      mx = p * hero.clientWidth; my = hero.clientHeight * (0.55 + 0.12 * Math.sin(t / 1400));
      if (sx < -900) { sx = mx; sy = my; }
    }
    sx += (mx - sx) * 0.1; sy += (my - sy) * 0.1;
    hero.style.setProperty('--mx', sx.toFixed(1) + 'px'); hero.style.setProperty('--my', sy.toFixed(1) + 'px');
    raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
  const io = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { root, threshold: 0.12 }) : null;
  root.querySelectorAll('.lx-card, .lx-founder, .lx-moto, .lx-v, .lx-comm, .lx-faq, .lx-thanks').forEach((el) => { el.classList.add('lx-rv'); if (io) io.observe(el); else el.classList.add('in'); });
}
export const closeLanding = () => document.body.classList.remove('lx-open');
