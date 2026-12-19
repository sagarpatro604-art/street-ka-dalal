// Union Budget 2027-28 tracker on the site (Sagar 2026-12-19: "combine the budget tracker in aastrafinai, with a 10 days
// access after opening it"). Each member gets 10 days from their FIRST open of this page; the start date is kept on the
// server (functions/api/premium.js ?f=budget, D1 feature_access), so it cannot be reset from the browser. After that the
// page is Premium (the same coupon as Discover unlocks it). The tracker itself is /budget-app/ (copied from the
// Budget Tracker sandbox by its tools/sync_site.py, data from /data/budget/ built daily by `bt.py skd`), shown in a frame
// that grows to its full height so the site page scrolls as one.
let H;
const FRAME_V = '20261219a';

const when = (s) => H.fDate(String(s).slice(0, 10));

function banner(p) {
  if (p.owner) return '';
  if (p.mode === 'premium') return `<p class="dc-prem ok">Premium active until <b>${when(p.ends)}</b> (${p.days_left} days left).</p>`;
  if (p.mode === 'trial' && p.days_left != null) return `<p class="dc-prem">Free for you for <b>${p.days_left} more day${p.days_left === 1 ? '' : 's'}</b> (until ${when(p.ends)}), counted from your first visit. After that the Budget tracker is a Premium service, unlocked with a coupon.</p>`;
  return '';
}

function locked(p) {
  return `${H.pageHead('Market', 'Union Budget 2027-28', '<span class="k-pill warn">Premium</span>')}
  <section class="card dc-lock">
    <p class="eyebrow">Premium service</p>
    <h2>Your ${p.trial_days || 10}-day free look at the Budget tracker ended${p.ends ? ' on ' + when(p.ends) : ''}.</h2>
    <p>The Union Budget tracker is now part of AASTRA FinAi Premium. Have a coupon? Type it below to unlock it.</p>
    <ul class="dc-lock-list"><li>Where we are in the budget calendar</li><li>What we expect in the budget, with how sure we are</li><li>Government vs market wish lists</li><li>Room for giveaways</li><li>India map of state news</li><li>On the record: denials, Parliament, Cabinet</li><li>Past budgets 2014-2026</li><li>Where it could land in the market</li><li>India VIX and the options-implied move</li><li>Every budget story, checked</li></ul>
    <div class="dc-coupon"><input id="dcCoupon" placeholder="Coupon code, like SKD-XXXX-XXXX" autocomplete="off" spellcheck="false"><button class="btn primary" data-act="dcCoupon">Unlock</button></div>
    <p class="sub" id="dcCouponMsg"></p>
    <p class="sub">Need a coupon? Ask us in the ${H.whatsapp ? `<a href="${H.esc(H.whatsapp)}" target="_blank" rel="noopener">Telegram community</a>` : 'Telegram community'}.</p>
  </section>`;
}

let wired = false;
function wire() {
  if (wired) return;
  wired = true;
  window.addEventListener('message', (e) => {
    if (e.origin !== location.origin || !e.data) return;
    const f = document.getElementById('budgetFrame');
    if (!f) return;
    if (e.data.budgetH) f.style.height = `${Math.ceil(e.data.budgetH)}px`;
    if (e.data.budgetY != null) {
      const top = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--top-h')) || 64;
      window.scrollTo({ top: f.getBoundingClientRect().top + window.scrollY + e.data.budgetY - top - 8, behavior: 'smooth' });
    }
  });
}

export async function viewBudget(helpers) {
  H = helpers;
  const p = await H.premium(false, 'budget');
  if (!p.active) return locked(p);
  wire();
  return `${H.pageHead('Market', 'Union Budget 2027-28', '<span class="k-pill plain">Updated daily · budget on Mon 1 Feb 2027</span>')}
  ${banner(p)}
  <iframe id="budgetFrame" class="bg-frame" src="/budget-app/?v=${FRAME_V}" title="Union Budget 2027-28 tracker"></iframe>
  <p class="sub bg-note">Describes what is being said about the budget and which listed companies a topic touches. Not investment advice, never a buy or sell call.</p>`;
}
