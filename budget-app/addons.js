/* Add-on panels (2026-10-14): calendar, government vs market, fiscal room, on the record, past budgets, priced in, brokers.
   Uses helpers from app.js ($, esc, api, chart, css, fmtD, short, NAMES, trustTag, storyHTML). */
const FLAG_LBL = { denial: "Official denials", parliament: "Parliament", cabinet: "Cabinet decisions", pending_ann: "Old announcements still pending",
  late_hint: "Late hints (Survey, eve remarks)", poll: "Economists' polls", trial: "Trial balloons (\"sources said\")" };

async function calendarPanel() {
  const c = await api("/api/calendar"), today = new Date().toISOString().slice(0, 10);
  $("#calendar").innerHTML = c.phases.map(p => `<div class="ph ${p.current ? "now" : p.end < today ? "past" : ""}">
    <div class="d">${fmtD(p.start)}${p.end !== p.start ? " to " + fmtD(p.end) : ""}${p.approx ? " (usual)" : ""}</div><b>${esc(p.name)}</b></div>`).join("");
  const cur = c.phases.find(p => p.current);
  $("#calWatch").innerHTML = `<b>Watch now:</b> ${esc(cur.watch)} <span class="muted">(${esc(cur.source)})</span>`;
  window.ELECTIONS = c.elections;
  document.querySelectorAll("#indiaMap path.st").forEach(p => p.classList.toggle("poll", c.elections.some(e => e.state === p.dataset.s)));
}

async function gapPanel() {
  const r = await api("/api/gap"), t = r.topics.filter(x => x.stories >= 2).slice(0, 18);
  chart("cGap2", () => ({ type: "bar",
    data: { labels: t.map(x => { const n = short(x.name); return n.length > 26 ? n.slice(0, 25) + "…" : n; }), datasets: [
      { label: "Govt: support", data: t.map(x => -x.govt_up), backgroundColor: css("--pos"), stack: "g", borderRadius: 3 },
      { label: "Govt: cut / denial", data: t.map(x => -x.govt_down), backgroundColor: css("--neg"), stack: "g", borderRadius: 3 },
      { label: "Others: want more", data: t.map(x => x.others_up), backgroundColor: css("--saffron"), stack: "g", borderRadius: 3 },
      { label: "Others: expect less", data: t.map(x => x.others_down), backgroundColor: css("--faint"), stack: "g", borderRadius: 3 }] },
    options: { indexAxis: "y", maintainAspectRatio: false,
      plugins: { tooltip: { callbacks: { label: c => `${c.dataset.label}: ${Math.abs(c.parsed.x)} stories` } } },
      scales: { x: { stacked: true, grid: { color: css("--line") }, ticks: { callback: v => Math.abs(v) }, title: { display: true, text: "← government said      stories      others want →" } },
        y: { stacked: true, grid: { display: false }, ticks: { autoSkip: false, font: { size: 11 } } } } } }));
  const w = [...r.topics].map(x => ({ ...x, g: x.others_up - (x.govt_up + x.govt_down) })).filter(x => x.others_up >= 2).sort((a, b) => b.g - a.g).slice(0, 8);
  $("#gapList").innerHTML = w.map(x => `<div class="lrow" data-t="${x.topic}"><div><div class="lname">${esc(short(x.name))}</div>
    <div class="muted">${x.others_up} stories want more · government spoke ${x.govt_up + x.govt_down} times${x.denials ? ` · ${x.denials} denial(s)` : ""}</div></div>
    <div class="lnum">${x.g > 0 ? "+" + x.g : x.g}</div></div>`).join("") || '<div class="muted">No gap yet.</div>';
  document.querySelectorAll("#gapList .lrow").forEach(r => r.onclick = () => { $("#fTopic").value = r.dataset.t; FEEDN = 40; feed(); window.goSec ? goSec("feed") : (location.hash = "#feed"); });
}

async function roomPanel() {
  const r = await api("/api/fiscal");
  $("#roomRead").textContent = untilde(r.read);
  $("#roomFacts").innerHTML = r.facts.map(f => `<div><b>${esc(untilde(f.label))}</b>${esc(untilde(f.value))} <span class="muted">· ${esc(f.source)}</span></div>`).join("");
  const nums = r.numbers.filter(n => n.value > 0 && n.value < 150).slice(0, 30).reverse();
  const keys = [...new Set(nums.map(n => n.key))];
  chart("cRoom", () => { const pal = [css("--coral"), css("--accent"), css("--sand"), css("--sky"), css("--violet")]; return { type: "scatter", data: { datasets: keys.map((k, i) => ({ label: k, data: nums.filter(n => n.key === k).map(n => ({ x: new Date(n.at || n.label).getTime(), y: n.value, t: n.title, p: n.label })),
      backgroundColor: pal[i % pal.length], pointRadius: 6 })) },
    options: { maintainAspectRatio: false, plugins: { legend: { display: true, position: "bottom", labels: { boxWidth: 10 } },
      tooltip: { callbacks: { label: c => `${c.dataset.label} ${c.raw.y}% ${c.raw.p ? "(" + c.raw.p + ")" : ""}: ${c.raw.t.slice(0, 70)}` } } },
      scales: { x: { type: "linear", ticks: { callback: v => fmtD(new Date(v).toISOString().slice(0, 10)) }, grid: { display: false } }, y: { min: 0, max: 100, ticks: { callback: v => v + "%" }, grid: { color: css("--line") } } } } }; });
  $("#roomList").innerHTML = r.numbers.slice(0, 8).map(n => `<div><a href="${esc(n.url)}" target="_blank" rel="noopener">${esc(n.title)}</a><div class="m">${fmtD((n.at || "").slice(0, 10))} · ${esc(n.source)} · ${esc(n.key)} ${n.value}% of target ${esc(n.label)}</div></div>`).join("")
    || '<div class="muted">Numbers appear when a story reports e.g. "fiscal deficit at 41.9% of the full-year target".</div>';
}

let REC = null, RECTAB = "denial";
async function recordPanel() {
  REC = (await api("/api/record")).flags;
  $("#recTabs").innerHTML = Object.keys(FLAG_LBL).map(k => `<button class="pill ${k === RECTAB ? "on" : ""}" data-k="${k}">${FLAG_LBL[k]}<small>${(REC[k] || []).length}</small></button>`).join("");
  document.querySelectorAll("#recTabs .pill").forEach(b => b.onclick = () => { RECTAB = b.dataset.k; recordPanel(); });
  const l = REC[RECTAB] || [];
  $("#recList").innerHTML = l.length ? l.map(d => `<div class="tl"><div class="d">${fmtD(d.day)} · ${esc(d.source)} ${trustTag(d.trust)}${d.money && d.money.length ? ` · ₹${Math.max(...d.money).toLocaleString("en-IN")} cr` : ""}</div>
      <a href="${esc(d.src_url || d.url)}" target="_blank" rel="noopener">${esc(d.title)}</a><div class="n">${esc(d.note || d.measure || "")}</div></div>`).join("")
    : `<div class="muted">Nothing in this group yet. ${RECTAB === "parliament" ? "Parliament's winter session (Nov-Dec) is when written replies arrive." : RECTAB === "late_hint" ? "These arrive in the last week of January." : RECTAB === "poll" ? "The Reuters economists' poll usually lands mid-January." : ""}</div>`;
}

let HIST = null;
async function pastPanel() {
  HIST = await api("/api/history");
  if (!HIST.budgets) { $("#speechHeat").innerHTML = '<div class="muted">History not built yet.</div>'; return; }
  speechHeat();
  const opts = Object.keys(HIST.budgets[0].topics);
  $("#pastTopic").innerHTML = opts.map(t => `<option value="${t}">${esc(short(NAMES[t]))}</option>`).join("");
  $("#pastTopic").onchange = pastChart;
  const a = HIST.audit;
  $("#pastAudit").innerHTML = `<div class="ok">Budget dates matched to NSE's trading calendar (weekend budgets used only when NSE held a special session).</div>
    <div class="ok">Prices are NSE bhavcopy closes.</div><div class="ok">Three windows shown (run-up, day, follow-through), not one best case.</div>
    <div class="warn">${esc(a.survivorship)}.</div><div class="no">${esc(a.not_checked)}.</div>
    <div class="muted">Windows: ${HIST.window_sessions} sessions before / after. Describes what happened; not a trading signal.</div>`;
  pastChart();
}
function speechHeat() {   // share of each budget speech by topic, coloured from the look kit's sky token
  const bs = HIST.budgets.filter(b => b.share), topics = Object.keys(NAMES).filter(t => bs.some(b => b.share[t] > 0));
  const mx = Math.max(1, ...bs.flatMap(b => topics.map(t => b.share[t] || 0)));
  topics.sort((a, b) => bs.reduce((s, x) => s + (x.share[b] || 0), 0) - bs.reduce((s, x) => s + (x.share[a] || 0), 0));
  $("#speechHeat").innerHTML = `<table><tr><th></th>${bs.map(b => `<th title="${b.words} words">${esc(b.label.replace(" interim", " (I)"))}</th>`).join("")}</tr>` +
    topics.map(t => `<tr><td class="n" title="${esc(NAMES[t])}">${esc(short(NAMES[t]))}</td>` + bs.map(b => { const v = b.share[t] || 0, k = v / mx;
      const tc = v ? tint("--sky", k) : { bg: "var(--line)", fg: "var(--ink-2)" };
      return `<td class="c" title="${esc(b.label)}: ${v} hits per 10k words" style="background:${tc.bg};color:${tc.fg}">${v ? Math.round(v) : ""}</td>`; }).join("") + "</tr>").join("") + "</table>";
}
function pastChart() {
  const t = $("#pastTopic").value, bs = HIST.budgets;
  chart("cPast", () => ({ type: "bar", data: { labels: bs.map(b => b.label.replace(" interim", " (I)")), datasets: [
      { label: "Run-up (20 sessions before)", data: bs.map(b => b.topics[t]?.pre), backgroundColor: css("--navy-2"), borderRadius: 3 },
      { label: "Budget day", data: bs.map(b => b.topics[t]?.day), backgroundColor: css("--saffron"), borderRadius: 3 },
      { label: "Follow-through (20 after)", data: bs.map(b => b.topics[t]?.post), backgroundColor: css("--accent"), borderRadius: 3 },
      { type: "line", label: "Market on budget day", data: bs.map(b => b.market.day), borderColor: css("--ink"), borderWidth: 1.5, pointRadius: 3, borderDash: [4, 3] }] },
    options: { maintainAspectRatio: false, plugins: { legend: { display: true, position: "bottom", labels: { boxWidth: 10 } },
      tooltip: { callbacks: { label: c => `${c.dataset.label}: ${c.parsed.y > 0 ? "+" : ""}${c.parsed.y}%` } } },
      scales: { x: { grid: { display: false }, ticks: { font: { size: 10 } } }, y: { grid: { color: css("--line") }, ticks: { callback: v => v + "%" } } } } }));
}

async function pricedPanel() {
  const r = await api("/api/market");
  const pts = r.vix, labels = pts.map(p => p[0]);
  const marks = r.budgets.filter(d => d >= labels[0]).map(d => labels.findIndex(x => x >= d)).filter(i => i >= 0);
  const budgetLines = { id: "budgetLines", afterDatasetsDraw(ch) { const { ctx, chartArea: a, scales: { x } } = ch; ctx.save(); ctx.strokeStyle = css("--saffron"); ctx.setLineDash([4, 4]);
    marks.forEach(i => { const px = x.getPixelForValue(i); ctx.beginPath(); ctx.moveTo(px, a.top); ctx.lineTo(px, a.bottom); ctx.stroke(); }); ctx.restore(); } };
  chart("cVix", () => ({ type: "line", data: { labels: labels.map(fmtD), datasets: [{ data: pts.map(p => p[1]), borderColor: css("--sky"), borderWidth: 1.3, pointRadius: 0, tension: .2, fill: true, backgroundColor: css("--sky-soft") }] },
    options: { maintainAspectRatio: false, scales: { x: { grid: { display: false }, ticks: { maxTicksLimit: 10 } }, y: { grid: { color: css("--line") } } } }, plugins: [budgetLines] }));
  const s = r.straddle;
  $("#straddle").innerHTML = s && s.move_pct ? `<div class="big">±${s.move_pct}%</div>
    <p>Nifty ${s.spot.toLocaleString("en-IN")}: the ${s.strike} call + put cost ${s.straddle} points to the ${fmtD(s.expiry)} expiry (${s.days} days).</p>
    <p class="muted">${s.spans_budget ? "This expiry spans the budget: it is the budget-day move the market is paying for." : "No listed expiry spans 1 Feb yet; this is the normal monthly move. A budget-spanning expiry appears in January."} ${esc(s.note)} Snapshot ${esc(s.asof)}.</p>`
    : '<div class="muted">No options snapshot available.</div>';
  /* broker notes stay private (Research Archive titles never go to the site) */
  if (!$("#brokers")) return;
  const b = await api("/api/brokers");
  $("#brokers").innerHTML = b.notes.map(n => `<div><b>${esc(n.broker || "Unknown")}</b> · <span class="m">${fmtD(n.date)} · ${n.pages} pages</span><div class="m">${esc(untilde(n.title))}</div></div>`).join("")
    || '<div class="muted">Pre-budget broker notes usually arrive in January.</div>';
}

function addons() { calendarPanel(); gapPanel(); roomPanel(); recordPanel(); pastPanel(); pricedPanel(); }
