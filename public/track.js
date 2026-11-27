/* Flat & Full funnel tracking (first-party, anonymous: no name, no e-mail). */
(function () {
  const KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'src', 'sck'];
  const rnd = () => (Math.random().toString(36).slice(2) + Date.now().toString(36)).slice(0, 24);
  const store = (s, k, make) => { try { let v = s.getItem(k); if (!v) { v = make(); s.setItem(k, v); } return v; } catch (e) { return make(); } };
  const q = new URLSearchParams(location.search);
  const sid = store(sessionStorage, 'ff_sid', rnd);
  const vid = store(localStorage, 'ff_vid', rnd);
  const utm = JSON.parse(store(sessionStorage, 'ff_utm', () => { const o = {}; KEYS.forEach((k) => { if (q.get(k)) o[k] = q.get(k); }); return JSON.stringify(o); }));
  const test = store(sessionStorage, 'ff_test', () => (q.get('debug') === '1' || q.get('preview') === '1' || utm.utm_source === 'teste' || /localhost|127\.0\.0\.1|-preview/.test(location.hostname) || navigator.webdriver ? '1' : '0')) === '1';
  const device = window.matchMedia('(max-width: 820px)').matches ? 'mobile' : 'desktop';
  let ref = ''; try { ref = document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) {}
  const seen = {};

  function send(type, extra) {
    if (/localhost|127\.0\.0\.1/.test(location.hostname)) return;
    const body = JSON.stringify(Object.assign({ type, sid, vid, utm, device, ref, test }, extra || {}));
    try {
      if (navigator.sendBeacon && navigator.sendBeacon('/api/track', new Blob([body], { type: 'application/json' }))) return;
      fetch('/api/track', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true }).catch(() => {});
    } catch (e) {}
  }

  const ANSWERS = {
    hero: (s) => s.decade, stage: (s) => s.stage, 'post-meal': (s) => s.postMeal, 'food-noise': (s) => s.foodNoise,
    'false-villain': (s) => [].concat(s.falseVillain || []).join(' | '), 'spin-impact': (s) => s.spinImpact, 'spin-future': (s) => s.spinFuture, 'spin-hope': (s) => s.spinHope, 'sleep-cortisol': (s) => (s.sleep || []).join(' | '), kitchen: (s) => (s.kitchen || []).join(' | '),
    exclusions: (s) => (s.exclusions || []).join(' | '), 'height-weight': () => 'filled', 'goal-weight': () => 'filled'
  };

  window.FFT = {
    view(id) { if (seen[id]) return; seen[id] = 1; send('view', { step: id }); },
    answer(id, s) {
      if (!ANSWERS[id]) return;
      const extra = { step: id, answer: String(ANSWERS[id](s) || '') };
      if (id === 'height-weight' || id === 'goal-weight') {
        const lb = (v) => (s.unit === 'imperial' ? Number(v) : Number(v) * 2.20462);
        const w = lb(s.unit === 'imperial' ? s.weightLbs : s.weightKg), g = lb(s.unit === 'imperial' ? s.goalLbs : s.goalKg);
        const inches = s.unit === 'imperial' ? Number(s.heightFt) * 12 + Number(s.heightIn) : Number(s.heightCm) / 2.54;
        extra.meta = { weight_lbs: Math.round(w), goal_lbs: Math.round(g), bmi: Math.round((w / (inches * inches)) * 7030) / 10 };
      }
      send('answer', extra);
    },
    email() { send('email_captured', { step: 'email' }); },
    checkout(button) { send('checkout_click', { step: 'paywall', meta: { button } }); }
  };
})();
