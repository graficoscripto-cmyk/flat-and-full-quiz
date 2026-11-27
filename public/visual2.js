/* Flat & Full: visual v8. Real Emojis (Brooke Burke style), Full Transparent Body Silhouettes, 14 Unique Meals, Compare Cards. */
(function () {
  const F = window.FFV;
  if (!F) return;
  const V2 = '/assets/quiz-v2/';
  const BUST = '?v=10';

  /* ---------- Real Emojis on the left of every choice (exact Brooke Burke US quiz pattern) ---------- */
  const EMOJI = {
    peri:      '🌡️',
    moon:      '🌙',
    trend:     '⚖️',
    belly:     '🤰',
    battery:   '📉',
    tv:        '🛋️',
    waves:     '🧠',
    shoe:      '🏋️‍♀️',
    plate:     '🥗',
    lock:      '🔒',
    layers:    '😮‍💨',
    coffee:    '☕',
    flame:     '🥵',
    clock:     '🥱',
    list:      '🥚',
    timer:     '⏱️',
    cart:      '🛒',
    bowl:      '🍳',
    none:      '✅',
    dairy:     '🥛',
    shellfish: '🦐',
    eggs:      '🥚',
    meat:      '🥩',
    gluten:    '🌾',
    soy:       '🫘',
    nuts:      '🥜',
    spicy:     '🌶️',
    dress:     '👗',
    jeans:     '👖'
  };
  const CHIP_KEY = {
    'I eat everything': 'none',
    Dairy: 'dairy',
    Shellfish: 'shellfish',
    Eggs: 'eggs',
    'Red Meat': 'meat',
    Gluten: 'gluten',
    Soy: 'soy',
    'Tree Nuts': 'nuts',
    'Spicy Foods': 'spicy'
  };

  F.oi = (key) => `<span class="opt-emoji" aria-hidden="true">${EMOJI[key] || '✨'}</span>`;
  F.chipIcon = (label) => `<span class="chip-emoji" aria-hidden="true">${EMOJI[CHIP_KEY[label] || 'none'] || '✅'}</span>`;

  /* ---------- Decade vertical cards (Brooke Burke P2 style: bb_05..bb_08 with Claire on 50s) ---------- */
  const DECADE_FILE = {
    '40s': 'decade-40s-v9.webp',
    '50s': 'decade-50s-v9.webp',
    '60s': 'decade-60s-v9.webp',
    '70+': 'decade-70s-v9.webp'
  };
  F.decadeThumb = function (dec) {
    const f = DECADE_FILE[dec] || 'decade-50s-v9.webp';
    return `<div class="decade-photo-wrap"><img class="decade-photo-img" src="${V2}${f}${BUST}" alt="Woman in her ${dec}" loading="eager" decoding="async" /></div>`;
  };

  /* ---------- Full-torso transparent silhouettes (100% alpha RGBA, zero square box, rising from card bottom) ---------- */
  const SIL = {
    bloated:  { file: 'sil-bloated-now-v10.webp',  label: 'Bloated after meals' },
    cortisol: { file: 'sil-cortisol-now-v10.webp', label: 'Heavy and sluggish' },
    curvy:    { file: 'sil-curvy-now-v10.webp',    label: 'Soft midsection' },
    flat:     { file: 'sil-flat-goal-v10.webp',    label: 'Flat and calm goal' }
  };
  F.bellyThumb = function (key, tone, cls) {
    const m = SIL[key] || SIL.bloated;
    return `<span class="sil-cutout ${cls || ''} ${tone || ''}"><img src="${V2}${m.file}${BUST}" alt="${m.label}" loading="eager" decoding="async" /></span>`;
  };

  /* ---------- Restrictive vs Flat & Calm curve chart ---------- */
  F.curveCompare = function () {
    return `<div class="diagram-box curve-box">
      <div class="diagram-title">How your body changes over 21 days</div>
      <svg viewBox="0 0 360 236" width="100%" role="img" aria-label="Restrictive 1,200-calorie diets rebound with cortisol, while the Flat and Calm savory reset steadily descends over 21 days">
        <defs>
          <linearGradient id="cv2g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16A34A" stop-opacity=".28"/><stop offset="1" stop-color="#16A34A" stop-opacity="0"/></linearGradient>
          <linearGradient id="cv2r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#DC2626" stop-opacity=".16"/><stop offset="1" stop-color="#DC2626" stop-opacity="0"/></linearGradient>
          <clipPath id="cv2clip"><rect id="cv2-clip" x="0" y="0" width="0" height="236"/></clipPath>
        </defs>
        <g stroke="#ECE6DD" stroke-width="1">
          <line x1="36" y1="46" x2="340" y2="46"/><line x1="36" y1="86" x2="340" y2="86"/><line x1="36" y1="126" x2="340" y2="126"/><line x1="36" y1="166" x2="340" y2="166"/>
          <line x1="36" y1="206" x2="340" y2="206" stroke="#D3C8B8"/><line x1="36" y1="40" x2="36" y2="206" stroke="#D3C8B8"/>
        </g>
        <g stroke="#ECE6DD" stroke-dasharray="3 4"><line x1="126" y1="46" x2="126" y2="206"/><line x1="231" y1="46" x2="231" y2="206"/></g>
        <g font-family="Montserrat, sans-serif" font-size="10" font-weight="700" fill="#58605B" text-anchor="middle">
          <text x="36" y="224">Day 1</text><text x="126" y="224">Day 7</text><text x="231" y="224">Day 14</text><text x="330" y="224">Day 21</text>
        </g>
        <g clip-path="url(#cv2clip)">
          <path d="M36 62 C62 64 84 150 120 152 C156 154 172 80 206 82 C240 84 258 140 288 142 C308 143 322 108 336 98 L336 206 L36 206Z" fill="url(#cv2r)"/>
          <path d="M36 62 C62 64 84 150 120 152 C156 154 172 80 206 82 C240 84 258 140 288 142 C308 143 322 108 336 98" fill="none" stroke="#DC2626" stroke-width="3.2" stroke-linecap="round" stroke-dasharray="6 4"/>
        </g>
        <path d="M36 62 C100 70 150 112 206 142 C256 168 296 178 336 182 L336 206 L36 206Z" fill="url(#cv2g)" id="cv2-area" opacity="0"/>
        <path id="cv2-green" d="M36 62 C100 70 150 112 206 142 C256 168 296 178 336 182" fill="none" stroke="#16A34A" stroke-width="4" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/>
        <circle cx="36" cy="62" r="5.5" fill="#fff" stroke="#DC2626" stroke-width="2.5"/>
        <g id="cv2-red-badge" opacity="0"><rect x="206" y="52" width="130" height="22" rx="11" fill="#DC2626"/><text x="271" y="67" text-anchor="middle" font-family="Montserrat, sans-serif" font-size="10" font-weight="800" fill="#fff">Strict diets ✕</text></g>
        <g id="cv2-dot" opacity="0"><circle id="cv2-pulse" cx="336" cy="182" r="9" fill="#16A34A" opacity=".25"/><circle cx="336" cy="182" r="6.5" fill="#16A34A" stroke="#fff" stroke-width="2.5"/></g>
        <g id="cv2-green-badge" opacity="0"><rect x="196" y="188" width="140" height="22" rx="11" fill="#16A34A"/><text x="266" y="203" text-anchor="middle" font-family="Montserrat, sans-serif" font-size="10" font-weight="800" fill="#fff">Flat &amp; Calm Reset ✓</text></g>
      </svg>
      <div class="curve-legend">
        <span class="lg red"><i></i>Strict 1,200-calorie diets (cortisol rebound)</span>
        <span class="lg green"><i></i>Flat &amp; Calm savory 5-ingredient reset</span>
      </div>
    </div>`;
  };

  /* ---------- projection chart with 4 numbered milestones ---------- */
  F.projectionChart = function (o) {
    const u = o.unit, pts = [[36, 52], [112, 88], [220, 140], [318, 168]];
    const cards = [
      { t: 'Today', v: `${o.cur} ${u}`, s: 'High cortisol and bloat', d: o.dates[0] },
      { t: 'Day 7', v: 'Looser waistband', s: 'Less bloat and water', d: o.dates[1] },
      { t: 'Day 21', v: `~${o.day21} ${u}`, s: 'Flat and calm', d: o.dates[2], hl: true },
      { t: 'Week 6', v: `~${o.week6} ${u}`, s: 'Steady pace', d: o.dates[3] }
    ];
    return `<div class="chart-card proj2">
      <svg viewBox="0 0 360 232" width="100%" role="img" aria-label="Projected pacing: today, day 7, day 21 and week 6">
        <defs><linearGradient id="pj2g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16A34A" stop-opacity=".34"/><stop offset="1" stop-color="#16A34A" stop-opacity=".02"/></linearGradient></defs>
        <g stroke="#ECE6DD"><line x1="24" y1="48" x2="342" y2="48"/><line x1="24" y1="98" x2="342" y2="98"/><line x1="24" y1="148" x2="342" y2="148"/><line x1="24" y1="198" x2="342" y2="198" stroke="#D3C8B8"/></g>
        <path id="pj2-area" d="M36 52 C70 58 90 80 112 88 C150 102 185 128 220 140 C255 152 290 164 318 168 L318 198 L36 198Z" fill="url(#pj2g)" opacity="0"/>
        ${pts.map((p, i) => `<line class="pj2-v" x1="${p[0]}" y1="${p[1]}" x2="${p[0]}" y2="198" stroke="${i === 2 ? '#16A34A' : '#B9B1A2'}" stroke-width="1.4" stroke-dasharray="4 4" opacity="0"/>`).join('')}
        <path id="pj2-curve" d="M36 52 C70 58 90 80 112 88 C150 102 185 128 220 140 C255 152 290 164 318 168" fill="none" stroke="#16A34A" stroke-width="4" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/>
        ${pts.map((p, i) => `<g class="pj2-pt" opacity="0"><circle cx="${p[0]}" cy="${p[1]}" r="${i === 2 ? 11 : 9.5}" fill="${i === 0 ? '#DC2626' : '#16A34A'}" stroke="#fff" stroke-width="2.5"/><text x="${p[0]}" y="${p[1] + 3.8}" text-anchor="middle" font-family="Montserrat, sans-serif" font-size="10.5" font-weight="800" fill="#fff">${i + 1}</text></g>`).join('')}
        <g font-family="Montserrat, sans-serif" font-size="10" font-weight="700" fill="#58605B" text-anchor="middle">
          ${pts.map((p, i) => `<text x="${p[0]}" y="216" ${i === 2 ? 'fill="#16A34A"' : ''}>${cards[i].t}</text>`).join('')}
        </g>
      </svg>
      <div class="proj2-cards">
        ${cards.map((c, i) => `<div class="proj2-card ${c.hl ? 'hl' : ''}"><span class="proj2-n ${i === 0 ? 'n0' : ''}">${i + 1}</span><div><b>${c.v}</b><small>${c.s}</small></div></div>`).join('')}
      </div>
    </div>`;
  };

  /* ---------- Now vs Day 21 with transparent torso silhouettes inside soft stage cards + thick animated bars ---------- */
  F.nowVsDay21 = function (key, o) {
    o = o || {};
    const bars = [
      { l: 'Cortisol', a: 'High', b: 'Calm', w: 84 },
      { l: 'Post-meal bloat', a: 'Severe', b: 'Flat', w: 80 },
      { l: 'Energy', a: '3 PM crash', b: 'Steady', w: 76 }
    ];
    return `<div class="nvd">
      <div class="nvd-head">${o.title ? `<span class="eyebrow sage" style="margin:0">${o.eyebrow || 'Now vs. Day 21 goal'}</span><h2 class="nvd-title">${o.title}</h2>${o.sub ? `<p class="nvd-sub">${o.sub}</p>` : ''}` : '<span class="eyebrow sage" style="margin:0">Now vs. Day 21 goal</span>'}</div>
      <div class="nvd-pair">
        <figure class="nvd-stage now-stage">
          <span class="nvd-tag now-tag">Now</span>
          ${F.bellyThumb(key, 'now', 'sil-nvd')}
        </figure>
        <div class="nvd-chevrons" aria-hidden="true">
          <svg viewBox="0 0 36 24" width="32" height="22"><path d="M4 5l7 7-7 7M14 5l7 7-7 7M24 5l7 7-7 7" fill="none" stroke="#16A34A" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>
        </div>
        <figure class="nvd-stage goal-stage">
          <span class="nvd-tag goal-tag">Day 21 goal</span>
          ${F.bellyThumb('flat', 'goal', 'sil-nvd')}
        </figure>
      </div>
      <div class="nvd-bars">
        ${bars.map((x) => `<div class="nvd-bar">
          <div class="nvd-bar-top"><span class="nvd-l">${x.l}</span><span class="nvd-badge"><em>${x.a}</em><i>→</i><strong>${x.b}</strong></span></div>
          <div class="nvd-track2"><span class="nvd-cover" data-w="${x.w}"></span><span class="nvd-mark" data-w="${x.w}"></span></div>
        </div>`).join('')}
      </div>
      <p class="small-note">Illustrative goal. Individual results vary.</p>
    </div>`;
  };

  /* ---------- weekly grid: 14 distinct dishes with cache-busted v8 URLs and congruent titles ---------- */
  const M = (n, f) => ({ n, f });
  const BREAKFAST = [
    M('Eggs & Spinach', 'meal-eggs-spinach-v8.webp'),
    M('Greek Yogurt & Walnuts', 'meal-greek-yogurt-walnuts.webp'),
    M('Turkey Herb Skillet', 'meal-turkey-zucchini-skillet.webp'),
    M('Shakshuka Egg Skillet', 'meal-protein-skillet.webp'),
    M('Herb Omelet & Greens', 'meal-avocado-omelet.webp'),
    M('Mediterranean Feta Bowl', 'meal-cottage-berry-bowl.webp'),
    M('Poached Eggs & Salmon', 'meal-poached-eggs-greens.webp')
  ];
  const LUNCH = [
    M('Garlic Shrimp & Asparagus', 'meal-lemon-shrimp-bowl.webp'),
    M('Chicken & Avocado Bowl', 'meal-chicken-avocado-wrap.webp'),
    M('Steak & Broccoli Bowl', 'meal-steak-broccoli-skillet.webp'),
    M('Salmon, Avocado & Cucumber', 'meal-salmon-avocado.webp'),
    M('Mediterranean Tuna Plate', 'meal-mediterranean-tuna.webp'),
    M('Grilled Chicken & Greens', 'meal-garlic-chicken-greens.webp'),
    M('Savory Beef & Herb Bowl', 'meal-beef-zucchini-bowl.webp')
  ];
  const LOCK = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
  const mImg = (m) => `<img src="${V2}${m.f}${BUST}" alt="${m.n}" loading="lazy" decoding="async" />`;
  F.mealGrid = function () {
    const rows = [
      { name: 'Breakfast', tone: 'a', items: BREAKFAST },
      { name: 'Lunch', tone: 'b', items: LUNCH },
      { name: 'Dinner', tone: 'c', items: BREAKFAST, locked: true }
    ];
    return `<div class="mealgrid" aria-label="Your 21-day weekly menu preview">
      <div class="mg-claire"><img class="mg-claire-img" src="${V2}claire-hero-v9.webp${BUST}" alt="Claire Monroe with your weekly menu" loading="lazy" decoding="async" /><span>Claire’s 21-day savory menu</span></div>
      ${rows.map((r) => `<div class="mg-row ${r.locked ? 'locked' : ''}"><span class="mg-label">${r.name}</span><div class="mg-scroll">
        ${r.items.map((m, d) => `<div class="mg-cell"><span class="mg-day">Day ${d + 1}</span><span class="mg-tile tone-${r.tone}">${r.locked ? LOCK : mImg(m)}</span><span class="mg-name">${r.locked ? '' : m.n}</span></div>`).join('')}
      </div></div>`).join('')}
    </div>`;
  };

  /* ---------- paywall hero + compare cards ---------- */
  F.paywallHero = function (o) {
    return `<div class="pw-hero">
      <span class="pw-badge">Personalized for women in their ${o.decade}</span>
      <h1 class="pw-title">Your 21-Day <span class="pw-pill">Flat &amp; Calm</span> Reset Plan</h1>
      <div class="pw-chips">
        <span class="pw-chip"><span class="pw-em">🤰</span>${o.stage}</span>
        <span class="pw-chip"><span class="pw-em">🥚</span>${o.kitchen}</span>
        <span class="pw-chip"><span class="pw-em">⏱️</span>10 min a day</span>
      </div>
    </div>`;
  };
  F.compareCards = function () {
    const rows = [
      ['Price', '$9.90 a month, cancel anytime', '$38.95 surprise charge every 4 weeks'],
      ['Recipes', 'Short step-by-step videos, 5 ingredients', 'Static PDFs and long prep'],
      ['Before you pay', 'A free recipe, unlocked above', 'Nothing until your card is charged'],
      ['Refunds', '30-day money-back guarantee', 'Only for “tech glitches”']
    ];
    return `<div class="cmp">
      <div class="cmp-head"><div class="cmp-us"><b>Flat &amp; Full Reset</b><span>$9.90/mo</span></div><div class="cmp-them"><b>Typical diet apps</b><span>$38.95/mo</span></div></div>
      ${rows.map((r) => `<div class="cmp-item"><div class="cmp-t">${r[0]}</div>
        <div class="cmp-line yes"><i>✓</i><span>${r[1]}</span></div>
        <div class="cmp-line no"><i>✕</i><span>${r[2]}</span></div></div>`).join('')}
    </div>`;
  };

  /* ---------- extra animations ---------- */
  const baseAnimate = F.animate;
  F.animate = function (root) {
    baseAnimate(root);
    root = root || document;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const g = window.gsap && !reduce;
    const q = (s) => root.querySelector(s), qa = (s) => root.querySelectorAll(s);
    if (q('#cv2-green')) {
      if (g) {
        const tl = gsap.timeline({ delay: 0.2 });
        tl.to('#cv2-clip', { attr: { width: 360 }, duration: 1.4, ease: 'power1.inOut' }, 0)
          .to('#cv2-green', { strokeDashoffset: 0, duration: 1.5, ease: 'power2.inOut' }, 0.2)
          .to('#cv2-area', { opacity: 1, duration: 0.6 }, 1.2)
          .to('#cv2-red-badge', { opacity: 1, duration: 0.4 }, 1.3)
          .to('#cv2-dot', { opacity: 1, duration: 0.3 }, 1.6)
          .to('#cv2-green-badge', { opacity: 1, duration: 0.4 }, 1.7)
          .fromTo('#cv2-pulse', { attr: { r: 7 }, opacity: 0.45 }, { attr: { r: 15 }, opacity: 0, duration: 1.3, repeat: -1, ease: 'power1.out' }, 1.8);
      } else {
        ['#cv2-clip'].forEach((s) => q(s).setAttribute('width', 360));
        q('#cv2-green').setAttribute('stroke-dashoffset', 0);
        ['#cv2-area', '#cv2-red-badge', '#cv2-dot', '#cv2-green-badge'].forEach((s) => q(s).setAttribute('opacity', 1));
      }
    }
    if (q('#pj2-curve')) {
      if (g) {
        const tl = gsap.timeline({ delay: 0.15 });
        tl.to('#pj2-curve', { strokeDashoffset: 0, duration: 1.3, ease: 'power2.inOut' }, 0)
          .to('#pj2-area', { opacity: 1, duration: 0.8 }, 0.4)
          .to(qa('.pj2-v'), { opacity: 1, duration: 0.3, stagger: 0.28 }, 0.3)
          .fromTo(qa('.pj2-pt'), { opacity: 0, scale: 0.4, transformOrigin: '50% 50%' }, { opacity: 1, scale: 1, duration: 0.4, stagger: 0.28, ease: 'back.out(2)' }, 0.3)
          .from(qa('.proj2-card'), { y: 12, autoAlpha: 0, duration: 0.4, stagger: 0.12, clearProps: 'all' }, 0.5);
      } else {
        q('#pj2-curve').setAttribute('stroke-dashoffset', 0); q('#pj2-area').setAttribute('opacity', 1);
        qa('.pj2-v,.pj2-pt').forEach((e) => e.setAttribute('opacity', 1));
      }
    }
    qa('.nvd-mark').forEach((m, i) => {
      const w = +m.dataset.w, cov = m.parentNode.querySelector('.nvd-cover');
      if (g) {
        gsap.fromTo(m, { left: '0%' }, { left: w + '%', duration: 1.1, ease: 'power2.out', delay: 0.25 + i * 0.15 });
        gsap.fromTo(cov, { width: '100%' }, { width: (100 - w) + '%', duration: 1.1, ease: 'power2.out', delay: 0.25 + i * 0.15 });
      } else { m.style.left = w + '%'; cov.style.width = (100 - w) + '%'; }
    });
  };
})();
