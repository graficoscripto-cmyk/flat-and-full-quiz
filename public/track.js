/* Flat & Full funnel tracking (first-party, anonymous: no name, no e-mail).
   Events go to the OPS app (Supabase edge function ff-events). The key below is a public ingestion key, not a secret. */
(function () {
  const ENDPOINT = 'https://czvscrixfrksgeucecdc.supabase.co/functions/v1/ff-events?k=ffpk_ecO4cbr0q1A-c8SfJH3I2aXn';
  const KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'src', 'sck'];
  const rnd = () => (Math.random().toString(36).slice(2) + Date.now().toString(36)).slice(0, 24);
  const store = (s, k, make) => { try { let v = s.getItem(k); if (!v) { v = make(); s.setItem(k, v); } return v; } catch (e) { return make(); } };
  const q = new URLSearchParams(location.search);
  const sid = store(sessionStorage, 'ff_sid', rnd);
  const vid = store(localStorage, 'ff_vid', rnd);
  const utm = JSON.parse(store(sessionStorage, 'ff_utm', () => { const o = {}; KEYS.forEach((k) => { if (q.get(k)) o[k] = q.get(k); }); return JSON.stringify(o); }));
  // ?team=1 (ou um utm_source de equipe) marca o aparelho como equipe: todo evento sai com test=true enquanto durar.
  const TEAM_SRC = ['teste', 'test', 'openbot', 'equipe', 'team'];
  if (q.get('team') === '1' || TEAM_SRC.includes(String(utm.utm_source || '').toLowerCase())) { try { localStorage.setItem('ff_team', '1'); } catch (e) {} }
  const isTeam = (() => { try { return localStorage.getItem('ff_team') === '1'; } catch (e) { return false; } })();
  const test = isTeam || store(sessionStorage, 'ff_test', () => (q.get('debug') === '1' || q.get('preview') === '1' || utm.utm_source === 'teste' || /localhost|127\.0\.0\.1|-preview/.test(location.hostname) || navigator.webdriver ? '1' : '0')) === '1';
  const device = window.matchMedia('(max-width: 820px)').matches ? 'mobile' : 'desktop';
  const tz = (() => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { return ''; } })();
  const lang = String(navigator.language || '').slice(0, 12);
  let ref = ''; try { ref = document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) {}
  const seen = {};

  function send(type, extra) {
    if (/localhost|127\.0\.0\.1/.test(location.hostname)) return;
    const body = JSON.stringify(Object.assign({ type, sid, vid, utm, device, ref, test, tz, lang }, extra || {}));
    try {
      // text/plain keeps it a simple request (no CORS preflight) and works with sendBeacon on page exit.
      if (navigator.sendBeacon && navigator.sendBeacon(ENDPOINT, new Blob([body], { type: 'text/plain' }))) return;
      fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body, keepalive: true, mode: 'no-cors' }).catch(() => {});
    } catch (e) {}
  }

  // Time on screen: one step_time per screen exit (next screen, tab hidden or page exit).
  let cur = null, curStart = 0;
  function flushTime() {
    if (!cur || !curStart) return;
    const ms = Math.round(performance.now() - curStart);
    curStart = 0;
    if (ms >= 0 && ms <= 3600000) send('step_time', { step: cur, meta: { ms } });
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flushTime();
    else if (cur && !curStart) curStart = performance.now();
  });
  window.addEventListener('pagehide', flushTime);

  const ANSWERS = {
    hero: (s) => s.decade, stage: (s) => s.stage, 'post-meal': (s) => s.postMeal, 'food-noise': (s) => s.foodNoise,
    'false-villain': (s) => [].concat(s.falseVillain || []).join(' | '), 'spin-impact': (s) => s.spinImpact, 'spin-future': (s) => s.spinFuture, 'spin-hope': (s) => s.spinHope, 'sleep-cortisol': (s) => (s.sleep || []).join(' | '), kitchen: (s) => (s.kitchen || []).join(' | '),
    exclusions: (s) => (s.exclusions || []).join(' | '), 'height-weight': () => 'filled', 'goal-weight': () => 'filled'
  };
  const PLAN = /^(1m|3m|6m)$/;

  // UTM keys Stripe Payment Links accept (alphanumeric, dash, underscore, max 150).
  function checkoutUtm() {
    const o = {};
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'].forEach((k) => {
      const v = String(utm[k] || '').replace(/[^A-Za-z0-9_-]/g, '_').slice(0, 150);
      if (v) o[k] = v;
    });
    return o;
  }

  window.FFT = {
    sid, vid,
    view(id) {
      if (cur !== id) { flushTime(); cur = id; curStart = performance.now(); }
      if (seen[id]) return; seen[id] = 1; send('view', { step: id });
    },
    answer(id, s) {
      if (!ANSWERS[id]) return;
      if (store(sessionStorage, 'ff_started', () => '0') === '0') {
        try { sessionStorage.setItem('ff_started', '1'); } catch (e) {}
        send('quiz_start', { step: id });
      }
      const extra = { step: id, answer: String(ANSWERS[id](s) || '') };
      if (id === 'height-weight' || id === 'goal-weight') {
        const lb = (v) => (s.unit === 'imperial' ? Number(v) : Number(v) * 2.20462);
        const w = lb(s.unit === 'imperial' ? s.weightLbs : s.weightKg), g = lb(s.unit === 'imperial' ? s.goalLbs : s.goalKg);
        const inches = s.unit === 'imperial' ? Number(s.heightFt) * 12 + Number(s.heightIn) : Number(s.heightCm) / 2.54;
        extra.meta = { weight_lbs: Math.round(w), goal_lbs: Math.round(g), bmi: Math.round((w / (inches * inches)) * 7030) / 10 };
      }
      send('answer', extra);
    },
    email(email, firstName) { send('email_captured', { step: 'email', email: email || '', first_name: firstName || '' }); },
    plan(planId) { if (PLAN.test(planId)) send('plan_select', { step: 'paywall', meta: { plan: planId } }); },
    checkout(button, planId) {
      const meta = { button };
      if (PLAN.test(planId || '')) meta.plan = planId;
      send('checkout_click', { step: 'paywall', meta });
    },
    checkoutUtm
  };
})();
