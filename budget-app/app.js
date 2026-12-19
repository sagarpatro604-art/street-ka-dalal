/* Budget Intelligence Tracker: one page, plain JS + Chart.js. Reads /api/* only. */
const $ = (s, el = document) => el.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
// Our rule: no tilde in anything shown to him; text read from the news can carry one ("~May 2027")
const untilde = s => String(s ?? "").replace(/~\s*/g, "about ");
// TradingView + Screener buttons on every stock (Our rule for every tool)
const tvUrl = s => `https://in.tradingview.com/chart/?symbol=NSE:${encodeURIComponent(String(s).replace(/-/g, "_"))}`;
const scrUrl = s => `https://www.screener.in/company/${encodeURIComponent(s)}/`;
const LK = s => `<a class="k-link" href="${tvUrl(s)}" target="_blank" rel="noopener">TradingView</a><a class="k-link" href="${scrUrl(s)}" target="_blank" rel="noopener">Screener</a>`;
// Site copy: the answers are static files in /data/budget/ (built once a day by the tracker), filtered here
const DATA = "/data/budget/";
const _files = {};
const getJ = f => _files[f] || (_files[f] = fetch(f.startsWith("/") ? f : DATA + f + ".json", { cache: "no-cache" }).then(r => r.json()));
async function api(p) {
  const u = new URL(p, location.origin), q = u.searchParams, name = u.pathname.replace("/api/", "");
  if (name === "map") return getJ("/budget-app/india.json");
  if (name === "states") return getJ("states_" + (q.get("days") || 90));
  if (name !== "items") return getJ(name);
  const all = (await getJ("items")).items;
  const days = +(q.get("days") || 0), cut = days ? new Date(Date.now() - days * 864e5).toISOString().slice(0, 10) : "";
  const only = q.get("only") || "budget", topic = q.get("topic"), state = q.get("state"), trust = q.get("trust");
  const ql = (q.get("q") || "").toLowerCase(), edge = q.get("edge") === "1";
  const rows = all.filter(d => (only !== "signals" || d.signal) && (!topic || (d.topics || []).includes(topic)) && (!state || (d.states || []).includes(state))
    && (!edge || (d.signal && d.edge)) && (!trust || d.trust === trust) && (!cut || d.day >= cut)
    && (!ql || (d.title + " " + (d.descr || "") + " " + (d.measure || "")).toLowerCase().includes(ql)));
  return { n: rows.length, items: rows.slice(0, +(q.get("limit") || 200)) };
}
const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
const fmtD = s => s ? new Date(s.length <= 10 ? s + "T00:00:00" : s).toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "";
const short = n => (n || "").split(" (")[0];
// who said it: one colour each, from the look kit tokens (--tr-* in styles.css), so they follow the light / dark switch
const trustCol = t => css("--tr-" + t);
const TRUST_LBL = { official: "Official", minister: "Minister on record", industry: "Industry demand", analyst: "Analyst / economist", media: "Media, sources", rumour: "Rumour / chatter" };

// Chart colours come from the look kit's CSS variables at draw time (dark by default, light switch in the top bar).
function chartTheme() {
  Chart.defaults.font.family = css("--sans") || "IBM Plex Sans, system-ui, sans-serif";
  Chart.defaults.color = css("--muted");
  Chart.defaults.borderColor = css("--line");
  const tt = Chart.defaults.plugins.tooltip;
  tt.backgroundColor = css("--raise"); tt.titleColor = css("--ink"); tt.bodyColor = css("--ink-2");
  tt.borderColor = css("--line-2"); tt.borderWidth = 1;
}
chartTheme();
Chart.defaults.font.size = 11.5;
Chart.defaults.plugins.legend.display = false;
Chart.defaults.plugins.tooltip.padding = 10;
Chart.defaults.plugins.tooltip.cornerRadius = 8;

let OV = null, NAMES = {};
const charts = {}, BUILD = {};
// make() returns the chart config; it is kept so the theme switch can draw the same chart again in the new colours
function chart(id, make) { charts[id]?.destroy(); BUILD[id] = make; charts[id] = new Chart($("#" + id), make()); return charts[id]; }

// heat cells: a kit token mixed into the card colour by strength k (0..1), text in whichever of ink / page colour reads better
const rgbOf = v => { v = (v || "").trim(); if (v[0] === "#") { const h = v.length === 4 ? [...v.slice(1)].map(c => c + c).join("") : v.slice(1, 7); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); }
  const m = v.match(/[\d.]+/g); return m ? m.slice(0, 3).map(Number) : [128, 128, 128]; };
const lumOf = c => { const f = x => { x /= 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
const contrastOf = (a, b) => { const x = lumOf(a), y = lumOf(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
function tint(token, k) {
  const base = rgbOf(css("--surface")), top = rgbOf(css(token)), w = 0.12 + 0.88 * Math.sqrt(k);
  const bg = base.map((x, i) => Math.round(x + (top[i] - x) * w));
  return { bg: `rgb(${bg.join(",")})`, fg: contrastOf(bg, rgbOf(css("--ink"))) >= contrastOf(bg, rgbOf(css("--bg"))) ? "var(--ink)" : "var(--bg)" };
}

// light / dark switch (look kit): flips data-theme on <html>, saves it, redraws the charts and heat tables in the new colours
function retheme() {
  chartTheme();
  Object.keys(BUILD).forEach(id => { if (document.getElementById(id)) chart(id, BUILD[id]); });
  if (OV) heat(OV);
  if (typeof HIST !== "undefined" && HIST && HIST.budgets) speechHeat();
}
if ($("#btTheme")) $("#btTheme").onclick = () => {
  const t = document.documentElement.getAttribute("data-theme") === "light" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", t);
  try { localStorage.setItem("bt.theme", t); } catch (e) { /* private window */ }
  retheme();
};

/* ------------------------------------------------------------------ hero: the conversational read */
function greet() {
  const h = new Date().getHours();
  return h < 12 ? "Good morning." : h < 17 ? "Good afternoon." : "Good evening.";
}

function narrative(o) {
  const c = o.counts, t = o.topics.filter(x => x[4] > 0), out = [];
  const delta = c.prev7 ? Math.round(100 * (c.last7 - c.prev7) / c.prev7) : null;
  out.push(`In the last 7 days we picked up <b>${c.last7}</b> budget-related stories` +
    (delta === null ? "." : `, <span class="hl">${delta >= 0 ? "up" : "down"} ${Math.abs(delta)}%</span> on the week before.`));
  if (t.length) {
    const top = t[0];
    out.push(`The loudest topic right now is <b>${esc(short(top[1]))}</b>: ${top[2]} stories this week` +
      (top[3] ? ` against ${top[3]} the week before.` : `, almost nothing the week before.`));
    const riser = [...t].filter(x => x[2] >= 3).sort((a, b) => (b[2] - b[3]) - (a[2] - a[3]))[0];
    if (riser && riser[0] !== top[0] && riser[2] > riser[3]) out.push(`Climbing fastest: <b>${esc(short(riser[1]))}</b> (${riser[3]} → ${riser[2]}).`);
  }
  if (c.states) out.push(`<b>${c.states}</b> states and union territories show up in the news. Click one on the map below to see what's being said.`);
  out.push(c.signals
    ? `<b>${c.signals}</b> stories have been read and checked against their own words, and <b>${c.predictions}</b> expectations are on the board. Next read: <b>${fmtD(o.next_read)}</b>.`
    : `Nothing has been through the 5-day read yet, so the charts below use the collector's own tags. The first read fills in the expectations, edge cases and checked quotes.`);
  return out;
}

function hero(o) {
  $("#hello").textContent = greet();
  const b = $("#bubbles"); b.innerHTML = "";
  const lines = narrative(o);
  if (o.briefings?.length) lines.splice(1, 0, "__READ__");
  lines.forEach((l, i) => {
    const d = document.createElement("div");
    if (l === "__READ__") { d.className = "bubble read"; d.innerHTML = `<b>From the last read (${fmtD(o.briefings[0].at)}):</b> ${esc(untilde(o.briefings[0].text))}`; }
    else { d.className = "bubble"; d.innerHTML = l; }
    d.style.animationDelay = (i * 0.12) + "s";
    b.appendChild(d);
  });
  $("#briefMeta").textContent = o.last_read ? `Last read ${fmtD(o.last_read)} · next ${fmtD(o.next_read)} · reads run every 5 days` : `First 5-day read due ${fmtD(o.next_read)}`;
  // countdown ring: full circle = 1 Sep 2026 -> budget day
  const total = (new Date(o.budget_day) - new Date("2026-09-01")) / 864e5, C = 2 * Math.PI * 84, fg = $("#ringFg");
  fg.style.transition = "none"; fg.style.strokeDasharray = C; fg.style.strokeDashoffset = C; fg.getBoundingClientRect(); fg.style.transition = "";
  requestAnimationFrame(() => setTimeout(() => fg.style.strokeDashoffset = C * (1 - Math.max(0, total - o.days_left) / total), 60));
  countUp($("#ringNum"), o.days_left);
  const cl = o.collect || {};
  $("#collectPill").innerHTML = cl.finished ? `updated ${new Date(cl.finished).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}` : "not collected yet";
}

function countUp(el, to, ms = 900) {
  const t0 = performance.now();
  const step = t => { const k = Math.min(1, (t - t0) / ms); el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))).toLocaleString("en-IN"); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

/* ------------------------------------------------------------------ KPI tiles */
function kpis(o) {
  const c = o.counts, d = c.prev7 ? Math.round(100 * (c.last7 - c.prev7) / c.prev7) : null;
  const tiles = [
    ["Stories this week", c.last7, d === null ? "" : `<span class="${d >= 0 ? "up" : "down"}">${d >= 0 ? "▲" : "▼"} ${Math.abs(d)}% vs last week</span>`, true],
    ["Budget stories, all", c.budget_news, "since 1 Sep"],
    ["Checked signals", c.signals, c.read ? `${c.read} read so far` : "after the first read"],
    ["Expectations", c.predictions, "on the board"],
    ["Edge cases", c.edge, "quiet hints"],
    ["States in news", c.states, "click the map"],
  ];
  $("#kpis").innerHTML = tiles.map((t, i) => `<div class="kpi"><div class="v" data-v="${t[1]}">0</div><div class="l">${t[0]}</div><div class="d muted">${t[2]}</div>${t[3] ? '<canvas id="kSpark"></canvas>' : ""}</div>`).join("");
  document.querySelectorAll(".kpi .v").forEach(el => countUp(el, +el.dataset.v));
  const last14 = o.daily.slice(-14);
  chart("kSpark", () => ({ type: "line", data: { labels: last14.map(x => x[0]), datasets: [{ data: last14.map(x => x[1] + x[2]), borderColor: css("--saffron"), borderWidth: 2, pointRadius: 0, tension: .35, fill: true, backgroundColor: css("--sand-soft") }] },
    options: { responsive: false, plugins: { tooltip: { enabled: false } }, scales: { x: { display: false }, y: { display: false } } } }));
}

/* ------------------------------------------------------------------ chatter */
function chatter(o) {
  const lab = o.daily.map(x => fmtD(x[0]));
  chart("cDaily", () => ({
    type: "bar",
    data: { labels: lab, datasets: [
      { label: "Budget, directly", data: o.daily.map(x => x[1]), backgroundColor: css("--saffron"), borderRadius: 3, stack: "s" },
      { label: "Policy context", data: o.daily.map(x => x[2]), backgroundColor: css("--navy-2"), borderRadius: 3, stack: "s" }] },
    options: { maintainAspectRatio: false, interaction: { mode: "index", intersect: false },
      scales: { x: { stacked: true, grid: { display: false }, ticks: { maxTicksLimit: 10 } }, y: { stacked: true, grid: { color: css("--line") }, beginAtZero: true } } }
  }));
  const t = o.topics.filter(x => x[2] || x[3]).slice(0, 12), mx = Math.max(1, ...t.map(x => Math.max(x[2], x[3])));
  $("#leader").innerHTML = t.length ? t.map(x => {
    const d = x[2] - x[3];
    return `<div class="lrow" data-t="${x[0]}" title="${esc(x[1])}"><div><div class="lname">${esc(short(x[1]))}</div>
      <div class="lbar"><span style="width:0" data-w="${100 * x[2] / mx}"></span><em style="left:${100 * x[3] / mx}%"></em></div></div>
      <div class="lnum">${x[2]}<small class="${d > 0 ? "up" : d < 0 ? "down" : "muted"}">${d > 0 ? "+" + d : d || "="}</small></div></div>`;
  }).join("") + `<div class="foot-note">Bar = this week; tick = last week. Click a topic to see its market map.</div>` : `<div class="muted">No topic stories in the last two weeks yet.</div>`;
  setTimeout(() => document.querySelectorAll(".lbar span").forEach(s => s.style.width = s.dataset.w + "%"), 50);
  document.querySelectorAll(".lrow").forEach(r => r.onclick = () => { pickTopic(r.dataset.t); window.goSec ? goSec("land") : (location.hash = "#land"); });
}

/* ------------------------------------------------------------------ expectations */
function gaugeSVG(v, dir) {
  const C = 2 * Math.PI * 26, col = dir > 0 ? "var(--pos)" : dir < 0 ? "var(--neg)" : "var(--saffron)";
  return `<svg class="gauge" viewBox="0 0 64 64"><circle cx="32" cy="32" r="26" fill="none" style="stroke:var(--line-2)" stroke-width="7"/>
    <circle cx="32" cy="32" r="26" fill="none" style="stroke:${col}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C * (1 - v / 100)}" transform="rotate(-90 32 32)"/>
    <text x="32" y="37" text-anchor="middle" font-size="14" font-weight="500" style="fill:var(--ink);font-family:var(--mono)">${v}%</text></svg>`;
}

async function preds() {
  const r = await api("/api/predictions"), el = $("#preds");
  if (!r.predictions.length) {
    el.innerHTML = `<div class="pred empty-card"><svg viewBox="0 0 84 84"><circle cx="42" cy="42" r="36" fill="none" style="stroke:var(--line-2)" stroke-width="10"/><circle cx="42" cy="42" r="36" fill="none" style="stroke:var(--accent)" stroke-width="10" stroke-dasharray="226" stroke-dashoffset="170" stroke-linecap="round" transform="rotate(-90 42 42)"/><text x="42" y="49" text-anchor="middle" font-size="20" font-weight="400" style="fill:var(--ink);font-family:var(--serif)">?</text></svg>
      <div><b>The expectations board fills after the first 5-day read.</b><p>The free AI reader goes through every kept story, checks each claim against the article's own words, and only then scores what the budget may contain. Every expectation will cite its stories and keep a record of how its confidence moved, so we can grade it on 1 February.</p></div></div>`;
    return;
  }
  el.innerHTML = r.predictions.map((p, i) => `<div class="pred">
      <div class="pred-top">${gaugeSVG(p.confidence, p.direction)}<div><h4>${esc(p.measure)}</h4><div class="topic">${esc(short(p.topic_name))}</div></div></div>
      <canvas id="ph${i}"></canvas>
      <div class="why">${esc(p.why)}</div>
      <div class="meta"><span class="tag ${p.status}">${esc(p.status || "steady")}</span>${p.edge ? '<span class="tag edge">edge</span>' : ""}
        <span>${p.evidence.length} checked stories</span><span>first heard ${fmtD(p.first_seen)}</span></div></div>`).join("");
  r.predictions.forEach((p, i) => chart("ph" + i, () => ({ type: "line",
    data: { labels: p.history.map(h => fmtD(h[0])), datasets: [{ data: p.history.map(h => h[1]), borderColor: css("--ink-2"), borderWidth: 1.6, pointRadius: 2.5, pointBackgroundColor: css("--saffron"), pointBorderColor: css("--saffron"), tension: .3 }] },
    options: { maintainAspectRatio: false, scales: { x: { display: false }, y: { display: false, min: 0, max: 100 } }, plugins: { tooltip: { callbacks: { label: c => c.parsed.y + "% sure" } } } } })));
}

/* ------------------------------------------------------------------ India map */
let MAP = null, STATES = {}, SEL = null, MAPDAYS = 90;
function shade(v, mx) {   // CSS colours from the look kit tokens, so the map follows the light / dark switch without a redraw
  if (!v) return "var(--map-0)";
  return `color-mix(in srgb, var(--saffron) ${Math.round(15 + 85 * Math.sqrt(v / mx))}%, var(--map-0))`;
}

async function drawMap() {
  if (!MAP) MAP = await api("/api/map");
  const r = await api("/api/states?days=" + MAPDAYS); STATES = r.states;
  const svg = $("#indiaMap"), mx = Math.max(1, ...Object.values(STATES).map(s => s.n));
  svg.setAttribute("viewBox", `0 0 ${MAP.w} ${MAP.h}`);
  if (!svg.childElementCount) {
    svg.innerHTML = Object.entries(MAP.states).map(([n, d]) => `<path class="st" data-s="${esc(n)}" d="${d}"/>`).join("") +
      `<path class="country" d="${MAP.country}"/><g id="rupees"></g>`;
    const tip = $("#mapTip");
    svg.querySelectorAll("path.st").forEach(p => {
      p.addEventListener("mousemove", e => {
        const s = STATES[p.dataset.s] || { n: 0, money: 0 }, box = svg.parentElement.getBoundingClientRect();
        const el = (window.ELECTIONS || []).find(e => e.state === p.dataset.s);
        tip.innerHTML = `<b>${esc(p.dataset.s)}</b>${s.n} stories${s.money ? ` · ₹ ${s.money} allocation` : ""}${el ? `<br>Assembly polls due ${el.due}` : ""}`;
        tip.style.left = (e.clientX - box.left + 12) + "px"; tip.style.top = (e.clientY - box.top + 12) + "px"; tip.style.opacity = 1;
      });
      p.addEventListener("mouseleave", () => tip.style.opacity = 0);
      p.addEventListener("click", () => openState(p.dataset.s));
    });
    $("#mapCredit").textContent = MAP.credit || "";
  }
  svg.querySelectorAll("path.st").forEach(p => { p.style.fill = shade(STATES[p.dataset.s]?.n || 0, mx); p.classList.toggle("poll", (window.ELECTIONS || []).some(e => e.state === p.dataset.s)); });
  // ₹ badge at the centre of states with allocation stories
  const g = $("#rupees"); g.innerHTML = "";
  svg.querySelectorAll("path.st").forEach(p => {
    const s = STATES[p.dataset.s]; if (!s?.money) return;
    const bb = p.getBBox(); if (bb.width < 18) return;
    g.insertAdjacentHTML("beforeend", `<text class="rupee" x="${bb.x + bb.width / 2}" y="${bb.y + bb.height / 2 + 4}">₹</text>`);
  });
  $("#mapLegend").innerHTML = `<span>0</span><div class="scale"></div><span>${mx}</span><span style="margin-left:8px">stories</span>`;
  const top = Object.entries(STATES).filter(x => x[1].n).sort((a, b) => b[1].n - a[1].n).slice(0, 8);
  if (!SEL) $("#stateTop").innerHTML = top.length ? `<div class="muted" style="margin-bottom:4px">Most talked-about states</div>` +
    top.map(([n, s]) => `<div class="srow" data-s="${esc(n)}"><span>${esc(n)}</span><b>${s.n}${s.money ? " · ₹" + s.money : ""}</b></div>`).join("") : "";
  document.querySelectorAll("#stateTop .srow").forEach(r => r.onclick = () => openState(r.dataset.s));
  if (SEL) openState(SEL);
}

async function openState(name) {
  SEL = name;
  document.querySelectorAll("#indiaMap path.st").forEach(p => p.classList.toggle("sel", p.dataset.s === name));
  const s = STATES[name] || { n: 0, money: 0, signals: 0, topics: [] };
  const r = await api(`/api/items?state=${encodeURIComponent(name)}&days=${MAPDAYS === 365 ? 0 : MAPDAYS}&limit=60`);
  $("#statePanel").innerHTML = `<div class="sp-head"><div><h3>${esc(name)}</h3><div class="muted">last ${MAPDAYS === 365 ? "all" : MAPDAYS} days</div></div><button class="x" title="close">×</button></div>
    <div class="sp-stats"><div><b>${s.n}</b><span>stories</span></div><div><b>₹ ${s.money}</b><span>allocation / state budget</span></div><div><b>${s.signals}</b><span>checked signals</span></div></div>
    <div class="sp-topics">${s.topics.map(t => `<span class="tag">${esc(short(NAMES[t[0]]))} · ${t[1]}</span>`).join("")}</div>
    <div class="feed">${r.items.length ? r.items.map(storyHTML).join("") : `<div class="muted">No budget or policy stories name ${esc(name)} in this window yet.</div>`}</div>`;
  $("#statePanel .x").onclick = () => { SEL = null; document.querySelectorAll("#indiaMap path.st").forEach(p => p.classList.remove("sel")); $("#statePanel").innerHTML = emptyState; drawMap(); };
}
let emptyState = "";

/* ------------------------------------------------------------------ heatmap */
function heat(o) {
  const h = o.heat; if (!h.weeks.length) { $("#heat").innerHTML = '<div class="muted">No weeks yet.</div>'; return; }
  const mx = Math.max(1, ...h.weeks.flatMap(w => Object.values(h.cells[w] || {})));
  const wkLabel = w => { const [y, n] = w.split("-W"); const d = new Date(y, 0, 1 + (n - 1) * 7); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return fmtD(d.toISOString().slice(0, 10)); };
  $("#heat").innerHTML = `<table><tr><th></th>${h.weeks.map(w => `<th>${wkLabel(w)}</th>`).join("")}</tr>` +
    h.topics.map(t => `<tr><td class="n" data-t="${t}" title="${esc(NAMES[t])}">${esc(short(NAMES[t]))}</td>` + h.weeks.map(w => {
      const v = (h.cells[w] || {})[t] || 0, k = v / mx;
      const tc = v ? tint("--saffron", k) : { bg: "var(--line)", fg: "var(--ink-2)" };
      return `<td class="c" title="${esc(short(NAMES[t]))}, week of ${wkLabel(w)}: ${v} stories" style="background:${tc.bg};color:${tc.fg}">${v || ""}</td>`;
    }).join("") + "</tr>").join("") + "</table>";
  document.querySelectorAll(".heat td.n").forEach(td => td.onclick = () => { pickTopic(td.dataset.t); window.goSec ? goSec("land") : (location.hash = "#land"); });
}

/* ------------------------------------------------------------------ market map */
let OPP = null, CUR = null;
async function opp() {
  OPP = await api("/api/opportunities");
  $("#pxAsof").textContent = OPP.prices_asof ? "NSE closes to " + fmtD(OPP.prices_asof) : "";
  $("#gapNote").textContent = OPP.note;
  $("#topicPills").innerHTML = OPP.topics.map(t => `<button class="pill" data-t="${t.topic}">${esc(short(t.name))}<small>${t.stories}</small></button>`).join("");
  document.querySelectorAll("#topicPills .pill").forEach(b => b.onclick = () => pickTopic(b.dataset.t));
  const rows = OPP.topics.filter(t => t.move !== null).slice(0, 14);
  chart("cGap", () => ({ type: "bar",
    data: { labels: rows.map(t => { const n = short(t.name); return n.length > 24 ? n.slice(0, 23) + "…" : n; }), datasets: [
      { label: "Stocks linked to the topic", data: rows.map(t => t.move), backgroundColor: rows.map(t => t.move >= 0 ? css("--pos") : css("--neg")), borderRadius: 4 },
      { label: "Whole market", data: rows.map(t => t.market), backgroundColor: css("--faint"), borderRadius: 4 }] },
    options: { indexAxis: "y", maintainAspectRatio: false, onClick: (e, els) => els.length && pickTopic(rows[els[0].index].topic),
      plugins: { legend: { display: true, position: "bottom", labels: { boxWidth: 10, boxHeight: 10 } },
        tooltip: { callbacks: { label: c => `${c.dataset.label}: ${c.parsed.x > 0 ? "+" : ""}${c.parsed.x}% since ${fmtD(rows[c.dataIndex].first)}` } } },
      scales: { x: { grid: { color: css("--line") }, ticks: { callback: v => v + "%" } }, y: { grid: { display: false }, ticks: { autoSkip: false, font: { size: 11 } } } } } }));
  if (OPP.topics.length) pickTopic(CUR || (OPP.topics.find(t => t.groups.length) || OPP.topics[0]).topic);
}

function pickTopic(k) {
  if (!OPP) return;
  const t = OPP.topics.find(x => x.topic === k);
  if (!t) return;
  CUR = k;
  document.querySelectorAll("#topicPills .pill").forEach(b => b.classList.toggle("on", b.dataset.t === k));
  const mv = v => v === null || v === undefined ? "n/a" : (v > 0 ? "+" : "") + v + "%";
  const gapTxt = t.gap === null ? "" : t.gap < -2 ? "lagging the market since the talk began" : t.gap > 2 ? "already ahead of the market" : "moving with the market";
  const maxAbs = Math.max(5, ...t.groups.map(g => Math.abs(g.move || 0)));
  $("#oppDetail").innerHTML = `<div class="opp-h"><div><h3>${esc(t.name)}</h3>
      <div class="muted">First budget story ${fmtD(t.first)} · ${t.stories} stories · ${t.signals} checked${t.signals ? ` (${t.up} pointing up, ${t.down} down)` : ""}</div></div>
      <div class="opp-big"><b class="${(t.gap || 0) >= 0 ? "up" : "down"}">${mv(t.move)}</b><span class="muted">linked stocks, vs market ${mv(t.market)}</span><div class="muted">${gapTxt}</div></div></div>
    <div class="measures">${t.measures.map(m => `<span class="tag">${esc(m)}</span>`).join("")}</div>
    <div class="groups">${t.groups.length ? t.groups.map(g => `<div class="group"><div class="gk">${g.kind}</div><div class="gn">${esc(g.name)} <span class="muted">· ${g.n} cos</span></div>
        <div class="mbar"><span style="left:50%;width:${50 * Math.abs(g.move || 0) / maxAbs}%;${(g.move || 0) < 0 ? `transform:translateX(-100%);background:var(--neg)` : "background:var(--pos)"}"></span><span style="left:50%;width:1px;background:var(--line-2)"></span></div>
        <div class="muted">${mv(g.move)} median since ${fmtD(t.first)}</div>
        <div class="chips">${g.top.map(s => `<span class="chip">${esc(s)}${LK(s)}</span>`).join("")}</div></div>`).join("")
      : `<div class="muted">This topic is economy-wide (tax, deficit, GST); it has no single industry list.</div>`}</div>`;
}

/* ------------------------------------------------------------------ edge + who + lean */
async function edge(o) {
  const r = await api("/api/items?edge=1&limit=40");
  $("#edgeList").innerHTML = r.items.length ? r.items.map(d => `<div class="tl"><div class="d">${fmtD(d.day)} · ${esc(d.source)} ${trustTag(d.trust)}</div>
      <a href="${esc(d.url)}" target="_blank" rel="noopener">${esc(d.title)}</a><div class="n">${esc(d.note || d.measure || "")}</div></div>`).join("")
    : `<div class="muted" style="padding:10px 0">Edge cases are flagged by the 5-day read. Until then, today's example sits here as a placeholder: the Finance Minister said she is <b>"keen to hear views"</b> on LTCG and STT. That is an opening on the record, not a promise of a cut.</div>`;
  const tr = o.trust.filter(x => x[1]);
  chart("cTrust", () => ({ type: "doughnut",
    data: { labels: (tr.length ? tr : o.trust).map(x => TRUST_LBL[x[0]]), datasets: [{ data: tr.length ? tr.map(x => x[1]) : [1], backgroundColor: tr.length ? tr.map(x => trustCol(x[0])) : [css("--line-2")], borderWidth: 2, borderColor: css("--surface") }] },
    options: { maintainAspectRatio: false, cutout: "66%", plugins: { tooltip: { enabled: !!tr.length } } } }));
  $("#ladder").innerHTML = o.trust.map(x => `<div><i style="background:var(--tr-${x[0]})"></i><b style="min-width:20px">${x[1]}</b>${esc(x[2])}</div>`).join("");
  const dsum = o.direction.up + o.direction.down + o.direction.flat;
  $("#lean").innerHTML = dsum ? `<div class="lean-bar"><span style="flex:${o.direction.up};background:var(--pos)">${o.direction.up} more support / less tax</span>
      <span style="flex:${o.direction.flat};background:var(--line-2);color:var(--ink)">${o.direction.flat}</span><span style="flex:${o.direction.down};background:var(--neg)">${o.direction.down}</span></div>
      <div class="lean-cap"><span class="up">Points to more support</span><span class="muted">neutral</span><span class="down">Points to cuts / more tax</span></div>`
    : `<div class="muted">Direction (more support vs cuts) is marked by the 5-day read. The first read will fill this bar.</div>`;
  const pubs = o.publishers;
  chart("cPubs", () => ({ type: "bar", data: { labels: pubs.map(p => p[0]), datasets: [{ data: pubs.map(p => p[1]), backgroundColor: css("--navy-2"), hoverBackgroundColor: css("--saffron"), borderRadius: 4 }] },
    options: { indexAxis: "y", maintainAspectRatio: false, scales: { x: { grid: { color: css("--line") } }, y: { grid: { display: false } } } } }));
}
const trustTag = t => t ? `<span class="tag tr tr-${esc(t)}">${esc(TRUST_LBL[t])}</span>` : "";

/* ------------------------------------------------------------------ feed */
function storyHTML(d) {
  const dir = d.direction > 0 ? `<span class="tag t-up">▲ ${esc(d.measure || "support")}</span>` : d.direction < 0 ? `<span class="tag t-down">▼ ${esc(d.measure || "cut")}</span>` : d.measure ? `<span class="tag">${esc(d.measure)}</span>` : "";
  return `<div class="story"><div class="when"><b>${fmtD(d.day)}</b>${d.signal ? '<span class="ok" title="checked against the article">checked</span>' : d.read ? "read" : ""}</div>
    <div><a class="t" href="${esc(d.src_url || d.url)}" target="_blank" rel="noopener">${esc(d.title)}</a>
    <div class="src">${esc(d.source)}${d.outlets > 1 ? ` · <span class="outlets">carried by ${d.outlets} outlets</span>` : ""}${d.state_money ? " · ₹ allocation" : ""}</div>
    ${d.quote && d.signal ? `<div class="q">"${esc(d.quote)}"</div>` : ""}
    <div class="row">${dir}${trustTag(d.trust)}${(d.topics || []).map(t => `<span class="tag">${esc(short(NAMES[t]))}</span>`).join("")}${(d.states || []).map(s => `<span class="tag place">${esc(s)}</span>`).join("")}${d.edge ? '<span class="tag edge">edge</span>' : ""}${(d.flags || []).filter(f => f !== "trial").map(f => `<span class="tag flag">${esc((FLAG_LBL[f] || f).split(" (")[0])}</span>`).join("")}</div></div></div>`;
}

let FEEDN = 40;
async function feed() {
  const q = new URLSearchParams({ q: $("#fQ").value, topic: $("#fTopic").value, state: $("#fState").value, only: $("#fOnly").value, limit: FEEDN });
  const r = await api("/api/items?" + q);
  $("#fCount").textContent = `${r.n.toLocaleString("en-IN")} stories`;
  $("#feedList").innerHTML = r.items.map(storyHTML).join("") || '<div class="muted">Nothing matches.</div>';
  $("#feedMore").style.display = r.n > FEEDN ? "block" : "none";
}

function health(o) {
  const c = o.collect || {}, s = c.sources || {};
  const dot = ok => `<span class="dot" style="background:${ok ? "var(--pos)" : "var(--neg)"}"></span>`;
  $("#health").innerHTML = [
    `Collector: ${c.finished ? new Date(c.finished).toLocaleString("en-IN") : "never"} (every 2 h, 06:00-23:00)`,
    ...Object.entries(s).map(([k, v]) => `${dot(v.ok)}${{ ss_news: "Market news", gnews: "Google News", gnews_states: "State news", pib: "PIB releases" }[k] || k}: ${v.ok ? "+" + v.added + " new" : "failed"}`),
    `${o.counts.collected.toLocaleString("en-IN")} items stored`,
    o.filter_miss_pct !== null ? `Filter misses (5% check sample): ${o.filter_miss_pct}%` : "Filter check: after the first read",
    "Describes what is being said. Not investment advice, never a buy or sell call.",
  ].map(x => `<span>${x}</span>`).join("");
}

/* ------------------------------------------------------------------ boot */
async function boot() {
  OV = await api("/api/overview"); NAMES = OV.topic_names;
  emptyState = $("#statePanel").innerHTML;
  hero(OV); kpis(OV); chatter(OV); heat(OV); health(OV);
  $("#fTopic").innerHTML += Object.entries(NAMES).map(([k, v]) => `<option value="${k}">${esc(short(v))}</option>`).join("");
  preds(); edge(OV); opp(); feed(); addons();
  const m = await api("/api/map");
  $("#fState").innerHTML += Object.keys(m.states).sort().map(s => `<option>${esc(s)}</option>`).join("");
  drawMap();
  document.querySelectorAll("#mapDays button").forEach(b => b.onclick = () => {
    document.querySelectorAll("#mapDays button").forEach(x => x.classList.toggle("on", x === b)); MAPDAYS = +b.dataset.d; drawMap();
  });
  let tm; $("#fQ").oninput = () => { clearTimeout(tm); tm = setTimeout(() => { FEEDN = 40; feed(); }, 250); };
  ["#fTopic", "#fState", "#fOnly"].forEach(s => $(s).onchange = () => { FEEDN = 40; feed(); });
  $("#feedMore").onclick = () => { FEEDN += 60; feed(); };
}
boot();

/* ------------------------------------------------------------------ inside the site page (aastrafinai.com #/budget) */
// the frame grows to the page's full height (the site scrolls, not the frame), and section links scroll the site page
(function () {
  if (window.top === window) return;
  let last = 0;
  const send = () => { const h = document.documentElement.scrollHeight; if (Math.abs(h - last) > 2) { last = h; parent.postMessage({ budgetH: h }, location.origin); } };
  new ResizeObserver(send).observe(document.body);
  setInterval(send, 1500);
  window.goSec = id => { const el = document.getElementById(id); if (el) parent.postMessage({ budgetY: el.getBoundingClientRect().top + window.scrollY - 12 }, location.origin); };
  document.addEventListener("click", e => {
    const a = e.target.closest('a[href^="#"]'); if (!a) return;
    e.preventDefault(); goSec(a.getAttribute("href").slice(1));
  });
})();
