/* Flat & Full — visual components (HTML/CSS/SVG + GSAP). Images from /assets/quiz-v2/ with SVG fallbacks. */
(function () {
  const V2 = '/assets/quiz-v2/';
  const ICO = (p, extra) => `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra || ''}>${p}</svg>`;

  /* ---------- image with graceful fallback (fallback sits behind) ---------- */
  function thumb(file, fallbackHtml, alt, cls) {
    return `<span class="vthumb ${cls || ''}"><span class="vthumb-fb">${fallbackHtml || ''}</span><img src="${V2}${file}" alt="${alt || ''}" loading="lazy" decoding="async" onerror="this.style.display='none'" /></span>`;
  }
  function photo(file, fallbackSrc, alt, cls) {
    const err = fallbackSrc ? `this.onerror=function(){this.style.display='none'};this.src='${fallbackSrc}'` : `this.style.display='none'`;
    return `<img class="${cls || ''}" src="${V2}${file}" alt="${alt || ''}" loading="lazy" decoding="async" onerror="${err}" />`;
  }

  /* ---------- belly silhouettes (fallback + decoration) ---------- */
  const BELLY = {
    curvy:    { file: 'belly-curvy-now.webp',    b: 7, label: 'Soft & curvy' },
    bloated:  { file: 'belly-bloated-now.webp',  b: 10, label: 'Bloated after meals' },
    cortisol: { file: 'belly-cortisol-now.webp', b: 8, label: 'Stress belly' },
    flat:     { file: 'belly-flat-goal.webp',    b: 0, label: 'Flat & calm' }
  };
  function bellySvg(b, tone) {
    const stroke = tone === 'goal' ? '#2E4A3E' : '#C86D51';
    const fill = tone === 'goal' ? '#EAF1ED' : '#FBF1EC';
    return `<svg viewBox="0 0 100 140" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <rect width="100" height="140" fill="${fill}"/>
      <circle cx="50" cy="20" r="11" fill="#fff" stroke="${stroke}" stroke-width="2" opacity=".9"/>
      <path d="M30 38 Q22 60 31 74 Q${26 - b} 98 34 128 L66 128 Q${74 + b} 98 69 74 Q78 60 70 38 Q50 30 30 38Z" fill="#fff" stroke="${stroke}" stroke-width="2.2"/>
      <path d="M40 92 Q50 ${100 + b} 60 92" fill="none" stroke="${stroke}" stroke-width="1.6" stroke-linecap="round" opacity=".6"/>
    </svg>`;
  }
  function bellyThumb(key, tone, cls) {
    const m = BELLY[key] || BELLY.bloated;
    return thumb(m.file, bellySvg(m.b, tone || (key === 'flat' ? 'goal' : 'now')), m.label, cls || 'vthumb-tall');
  }

  /* ---------- decade thumbs ---------- */
  function decadeThumb(dec) {
    const map = { '40s': '40s', '50s': '50s', '60s': '60s', '70+': '70s' };
    const fb = `<span class="decade-fb">${dec}</span>`;
    return thumb(`decade-${map[dec]}.webp`, fb, `Woman in her ${dec}`, 'vthumb-round');
  }

  /* ---------- icons ---------- */
  const ICONS = {
    none: ICO('<circle cx="12" cy="12" r="9"/><path d="M8 12.5l3 3 5-6"/>'),
    Dairy: ICO('<path d="M8 3h8l1 4v13a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V7z"/><path d="M7 11h10"/>'),
    Shellfish: ICO('<path d="M5 15c0-5 4-9 9-9 2 0 4 1 5 3-2 0-3 1-3 3 0 3-3 6-7 6-2 0-4-1-4-3z"/><path d="M9 11l-4-2"/><circle cx="15" cy="9" r=".6"/>'),
    Eggs: ICO('<path d="M12 3c3.5 0 6 5 6 9a6 6 0 0 1-12 0c0-4 2.5-9 6-9z"/>'),
    'Red Meat': ICO('<path d="M5 9c0-3 3-5 7-5s7 2 7 5-2 3-2 6-3 5-6 5-6-2-6-6c0-1-.5-2-.5-3z"/><circle cx="12" cy="12" r="1.6"/>'),
    Gluten: ICO('<path d="M12 21V8"/><path d="M12 8c-2-1-3-3-3-5 2 0 3 2 3 5zm0 0c2-1 3-3 3-5-2 0-3 2-3 5zM12 13c-2-1-3-3-3-5m3 5c2-1 3-3 3-5M12 18c-2-1-3-3-3-5m3 5c2-1 3-3 3-5"/>'),
    Soy: ICO('<path d="M7 17c-3-3-2-8 2-10s8 0 9 3-1 6-5 7-4 3-6 0z"/><circle cx="11" cy="11" r=".7"/>'),
    'Tree Nuts': ICO('<path d="M12 4c4 0 7 3 7 8s-3 8-7 8-7-3-7-8 3-8 7-8z"/><path d="M12 4v16M8 8c1 2 1 6 0 8M16 8c-1 2-1 6 0 8"/>'),
    'Spicy Foods': ICO('<path d="M6 8c2-3 6-3 9 0 2 2 3 7-2 11-4-1-8-6-7-11z"/><path d="M13 5c0-1 1-2 3-2"/>')
  };

  /* ---------- progress ring ---------- */
  function ring(pct, color, track, size, center, sub) {
    const r = 40, c = 2 * Math.PI * r;
    return `<div class="ring" style="width:${size}px;height:${size}px">
      <svg viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true">
        <circle cx="50" cy="50" r="${r}" fill="none" stroke="${track}" stroke-width="12"/>
        <circle class="ring-arc" data-pct="${pct}" cx="50" cy="50" r="${r}" fill="none" stroke="${color}" stroke-width="12" stroke-linecap="round" stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${c.toFixed(1)}" transform="rotate(-90 50 50)"/>
      </svg>
      <div class="ring-center"><b>${center}</b>${sub ? `<small>${sub}</small>` : ''}</div>
    </div>`;
  }

  /* ---------- 2D iPhone mock with floating white cards (inspired by cd_paywall_c1_en) ---------- */
  function phoneMock(o) {
    o = o || {};
    const unit = o.unit || 'lbs';
    const start = o.start || 168, cur = o.current || 160, goal = o.goal || 148;
    const pctPos = Math.max(8, Math.min(92, Math.round(((start - cur) / Math.max(1, start - goal)) * 100)));
    return `<div class="phone-mock" aria-label="Flat &amp; Full app preview">
      <div class="phone-frame">
        <span class="phone-island"></span>
        <div class="phone-status"><span>9:41</span><span class="phone-batt"></span></div>
        <div class="phone-head"><img src="/assets/claire-brand-perfil.webp" alt="" width="26" height="26"/><b>Today</b><span></span></div>
        <div class="phone-ghost"><i></i><i></i><i></i></div>
      </div>
      <div class="fcard fc-slider">
        <span class="fc-tip" style="left:${pctPos}%">Current: ${cur} ${unit}</span>
        <div class="fc-track"><div class="fc-fill" data-w="${pctPos}"></div><span class="fc-knob" data-l="${pctPos}"></span></div>
        <div class="fc-row"><span>Starting: <b>${start} ${unit}</b></span><span>Goal: <b>${goal} ${unit}</b></span></div>
      </div>
      <div class="fcard fc-ring1">
        <div class="fc-title">10-Min Cortisol Reset</div>
        ${ring(70, '#2E4A3E', '#DDE9E2', 86, '7/10', 'min')}
        <div class="fc-sub">Evening calm ritual</div>
      </div>
      <div class="fcard fc-ring2">
        <div class="fc-title">5-Ingredient Savory Tracker</div>
        ${ring(60, '#C86D51', '#F3DDD3', 72, '3/5', 'today')}
      </div>
      <div class="fcard fc-chart">
        <div class="fc-chip">Next 21 days</div>
        <svg viewBox="0 0 160 70" width="100%" aria-hidden="true">
          <defs><linearGradient id="fcg${o.uid || 0}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2E4A3E" stop-opacity=".25"/><stop offset="1" stop-color="#2E4A3E" stop-opacity="0"/></linearGradient></defs>
          <path d="M8 14 L58 24 L110 46 L150 54 L150 66 L8 66Z" fill="url(#fcg${o.uid || 0})"/>
          <path class="fc-line" d="M8 14 L58 24 L110 46 L150 54" fill="none" stroke="#2E4A3E" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="200" stroke-dashoffset="200"/>
          <circle cx="8" cy="14" r="3.6" fill="#fff" stroke="#C86D51" stroke-width="2"/>
          <circle cx="150" cy="54" r="3.6" fill="#fff" stroke="#2E4A3E" stroke-width="2"/>
        </svg>
        <div class="fc-row"><span>Today</span><span><b>Day 21</b></span></div>
      </div>
    </div>`;
  }

  /* ---------- weekly meal grid (inspired by cd_results_info) ---------- */
  const PLATE = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4.5"/></svg>';
  const LOCK = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  const MEALS = {
    eggs:   { n: 'Eggs & Spinach',     f: 'meal-eggs-spinach.webp',          fb: 'recipe-protein-skillet.webp' },
    yogurt: { n: 'Greek Yogurt & Walnuts', f: 'meal-greek-yogurt-walnuts.webp', fb: 'recipe-protein-skillet.webp' },
    turkey: { n: 'Turkey Skillet',     f: 'meal-turkey-zucchini-skillet.webp', fb: 'recipe-protein-skillet.webp' },
    skillet:{ n: 'Protein Skillet',    f: null,                              fb: 'recipe-protein-skillet.webp' },
    salmon: { n: 'Salmon & Cucumber',  f: 'meal-salmon-avocado.webp',        fb: 'recipe-shrimp-bowl.webp' },
    wrap:   { n: 'Chicken & Avocado',  f: 'meal-chicken-avocado-wrap.webp',  fb: 'recipe-shrimp-bowl.webp' },
    steak:  { n: 'Steak & Broccoli',   f: 'meal-steak-broccoli-skillet.webp', fb: 'recipe-protein-skillet.webp' },
    shrimp: { n: 'Lemon Shrimp Bowl',  f: null,                              fb: 'recipe-shrimp-bowl.webp' }
  };
  function mealImg(m) {
    const first = m.f ? `/assets/quiz-v2/${m.f}` : `/assets/${m.fb}`;
    return `<img src="${first}" alt="${m.n}" loading="lazy" decoding="async" onerror="if(!this.dataset.t){this.dataset.t=1;this.src='/assets/${m.fb}'}else{this.style.display='none'}" />`;
  }
  function mealGrid() {
    const rows = [
      { name: 'Breakfast', tone: 'a', items: ['eggs', 'yogurt', 'turkey', 'skillet', 'salmon', 'wrap', 'eggs'] },
      { name: 'Lunch', tone: 'b', items: ['shrimp', 'wrap', 'steak', 'salmon', 'turkey', 'shrimp', 'steak'] },
      { name: 'Dinner', tone: 'c', items: ['steak', 'salmon', 'wrap', 'turkey', 'shrimp', 'steak', 'salmon'], locked: true }
    ];
    return `<div class="mealgrid" aria-label="Your 21-day weekly menu preview">
      <div class="mg-claire">${'<img class="mg-claire-img" src="/assets/claire-hero-new.webp" alt="Claire Monroe with your weekly menu" loading="lazy" decoding="async" />'}<span>Claire’s weekly menu</span></div>
      ${rows.map(r => `
        <div class="mg-row ${r.locked ? 'locked' : ''}">
          <span class="mg-label">${r.name}</span>
          <div class="mg-scroll">
            ${r.items.map((k, d) => `
              <div class="mg-cell">
                <span class="mg-day">Day ${d + 1}</span>
                <span class="mg-tile tone-${r.tone}">${r.locked ? LOCK : mealImg(MEALS[k])}</span>
                <span class="mg-name">${r.locked ? '' : MEALS[k].n}</span>
              </div>`).join('')}
          </div>
        </div>`).join('')}
    </div>`;
  }
  /* ---------- Now vs Day 21 ---------- */
  function nowVsDay21(key) {
    const bars = [
      { l: 'Cortisol', a: 'High', b: 'Calm', w: 82 },
      { l: 'Post-meal bloat', a: 'Severe', b: 'Flat', w: 78 },
      { l: 'Energy', a: '3 PM crash', b: 'Steady', w: 74 }
    ];
    return `<div class="nvd">
      <div class="nvd-head"><span class="eyebrow sage" style="margin:0">Now vs. Day 21 Goal</span></div>
      <div class="nvd-pair">
        <figure>${bellyThumb(key, 'now')}<figcaption>Now</figcaption></figure>
        <svg class="nvd-arrow" viewBox="0 0 40 24" width="40" height="24" aria-hidden="true"><path d="M3 12h30M25 4l9 8-9 8" fill="none" stroke="#C86D51" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>
        <figure>${bellyThumb('flat', 'goal')}<figcaption class="goal">Day 21 goal</figcaption></figure>
      </div>
      <div class="nvd-bars">
        ${bars.map(x => `<div class="nvd-bar"><div class="nvd-bar-top"><span>${x.l}</span><span><em>${x.a}</em> → <strong>${x.b}</strong></span></div>
          <div class="nvd-track"><span class="nvd-fill" data-w="${x.w}"></span></div></div>`).join('')}
      </div>
      <p class="small-note">Illustrative goal. Individual results vary.</p>
    </div>`;
  }

  /* ---------- curves: restrictive vs savory reset ---------- */
  function curveCompare() {
    return `<div class="diagram-box curve-box">
      <div class="diagram-title">How Your Body Shifts in 21 Days</div>
      <svg viewBox="0 0 360 210" width="100%" role="img" aria-label="Restrictive 1,200-calorie diets rebound with cortisol, while the Flat and Calm savory reset steadily descends">
        <line x1="20" y1="40" x2="340" y2="40" stroke="#ECE6DD" stroke-dasharray="3 3"/>
        <line x1="20" y1="90" x2="340" y2="90" stroke="#ECE6DD" stroke-dasharray="3 3"/>
        <line x1="20" y1="140" x2="340" y2="140" stroke="#ECE6DD" stroke-dasharray="3 3"/>
        <path id="cv-red" d="M22 52 L62 98 L92 70 L138 112 L170 82 L214 118 L246 90 L290 120 L338 96" fill="none" stroke="#C86D51" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2 7" pathLength="100"/>
        <path id="cv-green" d="M22 52 C90 60 140 96 200 120 C260 142 300 150 338 156" fill="none" stroke="#2E4A3E" stroke-width="4" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/>
        <circle cx="22" cy="52" r="5.5" fill="#fff" stroke="#C86D51" stroke-width="2.5"/>
        <circle id="cv-dot" cx="338" cy="156" r="6.5" fill="#2E4A3E" stroke="#fff" stroke-width="2.5" opacity="0"/>
        <text x="22" y="30" fill="#58605B" font-size="10.5" font-weight="700" font-family="Plus Jakarta Sans, sans-serif">Day 1</text>
        <text x="300" y="30" fill="#58605B" font-size="10.5" font-weight="700" font-family="Plus Jakarta Sans, sans-serif">Day 21</text>
      </svg>
      <div class="curve-legend">
        <span class="lg red"><i></i>Restrictive 1,200-kcal Diets (Cortisol Rebound)</span>
        <span class="lg green"><i></i>Flat &amp; Calm 5-Ingredient Savory Reset</span>
      </div>
    </div>`;
  }

  /* ---------- animation runner for components inside a root ---------- */
  function animate(root) {
    root = root || document;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const g = window.gsap && !reduce;
    root.querySelectorAll('.ring-arc').forEach(el => {
      const c = parseFloat(el.getAttribute('stroke-dasharray'));
      const target = c * (1 - parseFloat(el.dataset.pct) / 100);
      g ? gsap.to(el, { strokeDashoffset: target, duration: 1.1, ease: 'power2.out', delay: 0.2 }) : el.setAttribute('stroke-dashoffset', target);
    });
    root.querySelectorAll('.fc-fill').forEach(el => { g ? gsap.fromTo(el, { width: '0%' }, { width: el.dataset.w + '%', duration: 1, ease: 'power2.out', delay: 0.2 }) : (el.style.width = el.dataset.w + '%'); });
    root.querySelectorAll('.fc-knob').forEach(el => { g ? gsap.fromTo(el, { left: '0%' }, { left: el.dataset.l + '%', duration: 1, ease: 'power2.out', delay: 0.2 }) : (el.style.left = el.dataset.l + '%'); });
    root.querySelectorAll('.fc-line').forEach(el => { g ? gsap.to(el, { strokeDashoffset: 0, duration: 1.2, ease: 'power2.out', delay: 0.3 }) : el.setAttribute('stroke-dashoffset', 0); });
    root.querySelectorAll('.nvd-fill').forEach((el, i) => { g ? gsap.fromTo(el, { width: '0%' }, { width: el.dataset.w + '%', duration: 0.9, ease: 'power2.out', delay: 0.25 + i * 0.12 }) : (el.style.width = el.dataset.w + '%'); });
    root.querySelectorAll('.fcard').forEach((el, i) => { if (g) gsap.fromTo(el, { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.5, ease: 'power2.out', delay: 0.12 + i * 0.1, clearProps: 'transform' }); });
    const gr = root.querySelector('#cv-green');
    if (gr) {
      if (g) {
        gsap.to(gr, { strokeDashoffset: 0, duration: 1.4, ease: 'power2.inOut', delay: 0.3 });
        gsap.to('#cv-dot', { opacity: 1, duration: 0.3, delay: 1.5 });
      } else { gr.setAttribute('stroke-dashoffset', 0); const d = root.querySelector('#cv-dot'); if (d) d.setAttribute('opacity', 1); }
    }
    root.querySelectorAll('.mg-row').forEach((el, i) => { if (g) gsap.from(el, { y: 12, autoAlpha: 0, duration: 0.45, delay: 0.1 + i * 0.12, ease: 'power2.out', clearProps: 'all' }); });
  }

  window.FFV = { icon: ICO, thumb, photo, bellyThumb, decadeThumb, ICONS, ring, phoneMock, mealGrid, nowVsDay21, curveCompare, animate, BELLY, bellySvg };
})();
