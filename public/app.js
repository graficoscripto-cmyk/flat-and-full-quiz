/* ==========================================================================
   Flat & Full — The 21-Day Flat & Calm Reset
   17-Screen Interactive Quiz, Personalization Engine & Preview Jump Menu
   ========================================================================== */

(() => {
  'use strict';

  const SCREENS = [
    { id: 'hero',           title: '1. Hero + Decade',                phase: 'Start Here' },
    { id: 'decade-welcome', title: '2. Claire Welcome (Dynamic)',     phase: 'Your Decade' },
    { id: 'stage',          title: '3. Hormonal Stage',               phase: 'Your Body' },
    { id: 'post-meal',      title: '4. Post-Meal Bloat',              phase: 'Digestion & Bloat' },
    { id: 'food-noise',     title: '5. Food Noise Window',            phase: 'Cravings & Calm' },
    { id: 'false-villain',  title: '6. False Villain Myth',           phase: 'What You Were Told' },
    { id: 'absolution',     title: '7. Cortisol Absolution (SVG)',    phase: 'The Real Reason' },
    { id: 'sleep-cortisol', title: '8. Sleep & 2-3 AM Cortisol',      phase: 'Nights & Mornings' },
    { id: 'kitchen',        title: '9. Practical Kitchen',            phase: 'Your Kitchen' },
    { id: 'exclusions',     title: '10. Ingredient Exclusions',       phase: 'Menu Filter' },
    { id: 'height-weight',  title: '11. Height, Weight & BMI',        phase: 'Your Baseline' },
    { id: 'goal-weight',    title: '12. Realistic Goal Weight',       phase: 'Your Goal' },
    { id: 'projection',     title: '13. 21-Day / 6-Week Curve',       phase: 'Your Trajectory' },
    { id: 'building',       title: '14. Building Your Plan (0-100%)', phase: 'Personalizing' },
    { id: 'email',          title: '15. Email Capture',               phase: 'Almost Ready' },
    { id: 'paywall',        title: '16. Transparent Paywall ($9.90/mo)', phase: 'Your 21-Day Plan' },
    { id: 'thank-you',      title: '17. Thank You + Upsell Bridge',   phase: 'Welcome Inside' },
  ];

  const CHECK_SVG = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`;
  const ARROW_SVG = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="M12 5l7 7-7 7"/></svg>`;
  const CHEVRON_SVG = `<svg class="decade-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>`;

  const state = {
    index: 0,
    decade: '50s',
    decadeLabel: '50s (50–59)',
    stage: 'Menopause / Post-menopause',
    belly: 'bloated',
    postMeal: 'Flat in the morning, bloated & tight after eating',
    foodNoise: 'After dinner watching TV',
    falseVillain: 'All three',
    sleep: ['Waking up at 2–3 AM wired', 'Afternoon crash'],
    kitchen: ['5 ingredients or less', 'Ready in under 10 minutes'],
    exclusions: ['None — I eat everything'],
    unit: 'imperial', // 'imperial' | 'metric'
    heightFt: 5,
    heightIn: 5,
    heightCm: 165,
    weightLbs: 168,
    weightKg: 76,
    goalLbs: 148,
    goalKg: 67,
    email: '',
    modalAnswers: { morningRitual: null, groceryList: null },
    recipeOpen: true,
    openFaq: 0,
    timerSeconds: 14 * 60 + 52,
    timerInterval: null,
    builderTimer: null,
  };

  // DOM refs
  const DEBUG_UI = /[?&](debug|preview)=1/.test(location.search);
  if (DEBUG_UI) document.body.classList.add('debug');
  const topbarEl = document.getElementById('topbar');
  const stageEl = document.getElementById('stage');
  const btnBack = document.getElementById('btn-back');
  const progressWrap = document.getElementById('progress-wrap');
  const progressFill = document.getElementById('progress-fill');
  const progressPhase = document.getElementById('progress-phase');
  const progressStepLabel = document.getElementById('progress-step-label');
  const progressRole = document.getElementById('progress-bar-role');
  const jumpOverlay = document.getElementById('jump-overlay');
  const jumpList = document.getElementById('jump-list');
  const btnJumpToggle = document.getElementById('btn-jump-toggle');
  const btnJumpClose = document.getElementById('btn-jump-close');
  const builderModal = document.getElementById('builder-modal');

  // Helpers
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getWeightLbs() {
    return state.unit === 'imperial' ? Number(state.weightLbs || 168) : Math.round(Number(state.weightKg || 76) * 2.20462);
  }

  function getGoalLbs() {
    return state.unit === 'imperial' ? Number(state.goalLbs || 148) : Math.round(Number(state.goalKg || 67) * 2.20462);
  }

  function getHeightInches() {
    if (state.unit === 'imperial') {
      return Number(state.heightFt || 5) * 12 + Number(state.heightIn || 5);
    }
    return Number(state.heightCm || 165) / 2.54;
  }

  function calcBmi() {
    const lbs = getWeightLbs();
    const inches = Math.max(48, getHeightInches());
    return Math.round(((lbs / (inches * inches)) * 703) * 10) / 10;
  }

  function bmiMeta(bmi) {
    if (bmi < 18.5) {
      return {
        label: 'Lean Baseline · Bloat & Calm Focus',
        note: 'Your plan focuses on calming post-meal puffiness, stabilizing afternoon energy, and gentle nourishment — never restriction.',
        pct: 14
      };
    }
    if (bmi < 25) {
      return {
        label: 'Balanced Range · Midsection Reset',
        note: 'Even at a healthy scale number, lower estrogen shifts inflammation and water retention straight to the belly. Savory 5-ingredient meals calm this fast.',
        pct: 38
      };
    }
    if (bmi < 30) {
      return {
        label: 'Hormonal Storage Pattern',
        note: 'Zero verdict here. After 45, cortisol tells your midsection to hold on tightly. Calming insulin & evening stress unlocks steady release without 1,200-calorie dieting.',
        pct: 66
      };
    }
    return {
      label: 'Protective Stress-Storage Mode',
      note: 'Nothing is broken. Your body has been protecting you through hormonal shifts. We build your pace gently in calm, repeatable 10-minute steps.',
      pct: 86
    };
  }

  function formatFutureDate(daysAhead) {
    const d = new Date();
    d.setDate(d.getDate() + daysAhead);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  const STAGE_ICO = (p) => '<span class="opt-icon">' + (window.FFV ? FFV.icon(p) : '') + '</span>';
  const POSTMEAL_BELLY = { 'Flat in the morning, bloated & tight after eating': 'bloated', 'Heavy & sluggish': 'cortisol', 'Hungry again an hour later': 'curvy' };
  function phoneArgs(uid) {
    const unit = state.unit === 'imperial' ? 'lbs' : 'kg';
    const cur = state.unit === 'imperial' ? state.weightLbs : state.weightKg;
    const goal = state.unit === 'imperial' ? state.goalLbs : state.goalKg;
    const drop = Math.max(4, Math.min(cur - goal, state.unit === 'imperial' ? 18 : 8));
    return { unit, start: cur, goal, current: Math.max(goal, Math.round(cur - drop * 0.45)), uid };
  }
  let paywallObserver = null;

  function clearTimers() {
    if (state.builderTimer) {
      clearInterval(state.builderTimer);
      state.builderTimer = null;
    }
    if (state.timerInterval) {
      clearInterval(state.timerInterval);
      state.timerInterval = null;
    }
    if (paywallObserver) {
      paywallObserver.disconnect();
      paywallObserver = null;
    }
    const stickyBar = document.getElementById('sticky-paywall-cta');
    if (stickyBar) stickyBar.remove();
    builderModal.hidden = true;
  }

  function updateChrome() {
    const idx = state.index;
    const scr = SCREENS[idx];
    if (topbarEl) topbarEl.hidden = idx >= 15;

    btnBack.hidden = idx === 0;

    if (idx === 0 || idx >= 15) {
      progressWrap.hidden = true;
    } else {
      progressWrap.hidden = false;
      const pct = Math.round((idx / 14) * 100);
      if (window.gsap && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        gsap.to(progressFill, { width: `${pct}%`, duration: 0.35, ease: 'power2.out' });
      } else {
        progressFill.style.width = `${pct}%`;
      }
      progressRole.setAttribute('aria-valuenow', String(pct));
      progressPhase.textContent = scr.phase;
      progressStepLabel.textContent = `${idx} / 14`;
    }
  }

  function goTo(newIndex) {
    clearTimers();
    state.index = Math.max(0, Math.min(SCREENS.length - 1, newIndex));
    updateChrome();
    renderScreen();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function next() {
    if (window.FFT) FFT.answer(SCREENS[state.index].id, state);
    goTo(state.index + 1);
  }

  function prev() {
    if (state.index > 0) goTo(state.index - 1);
  }

  function animateEntrance() {
    if (!window.gsap) return;
    const mm = gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const screenEl = stageEl.firstElementChild;
      if (!screenEl) return;
      gsap.fromTo(
        screenEl,
        { autoAlpha: 0, y: 10 },
        { autoAlpha: 1, y: 0, duration: 0.28, ease: 'power2.out', clearProps: 'transform,opacity,visibility' }
      );
      const cards = screenEl.querySelectorAll('.decade-btn, .option-card, .chip-btn');
      if (cards.length > 0) {
        gsap.fromTo(
          cards,
          { opacity: 0, y: 8 },
          { opacity: 1, y: 0, duration: 0.24, stagger: 0.035, ease: 'power2.out', delay: 0.04, clearProps: 'transform,opacity' }
        );
      }
    });
  }

  /* ========================================================================
     Screen Renderers (1 to 17)
     ======================================================================== */

  function renderScreen() {
    const id = SCREENS[state.index].id;
    if (window.FFT) FFT.view(id);
    switch (id) {
      case 'hero':           renderHero(); break;
      case 'decade-welcome': renderDecadeWelcome(); break;
      case 'stage':          renderStage(); break;
      case 'post-meal':      renderPostMeal(); break;
      case 'food-noise':     renderFoodNoise(); break;
      case 'false-villain':  renderFalseVillain(); break;
      case 'absolution':     renderAbsolution(); break;
      case 'sleep-cortisol': renderSleepCortisol(); break;
      case 'kitchen':        renderKitchen(); break;
      case 'exclusions':     renderExclusions(); break;
      case 'height-weight':  renderHeightWeight(); break;
      case 'goal-weight':    renderGoalWeight(); break;
      case 'projection':     renderProjection(); break;
      case 'building':       renderBuilding(); break;
      case 'email':          renderEmail(); break;
      case 'paywall':        renderPaywall(); break;
      case 'thank-you':      renderThankYou(); break;
    }
    animateEntrance();
    if (window.FFV) FFV.animate(stageEl);
  }

  // SCREEN 1: Hero + Decade Selector above the fold
  function renderHero() {
    stageEl.innerHTML = `
      <section class="screen">
        <div class="hero-card">
          <div class="hero-media">
            <img src="/assets/quiz-v2/claire-hero-v9.webp?v=9" alt="Claire Monroe, 53, at her sunlit kitchen counter with a fresh savory bowl" loading="eager" fetchpriority="high" decoding="async" />
            <div class="hero-badge-float">
              <span class="stars" aria-hidden="true">★★★★★</span>
              <span>4.9 · 2,400+ women over 45</span>
            </div>
          </div>
          <div class="hero-body">
            <span class="eyebrow">The 21-Day Flat &amp; Calm Reset</span>
            <h1 class="hero-quote">Claire Monroe, 53: “I stopped fighting my body with 1,200-calorie diets. <span class="highlight">And the menopause belly finally let go.</span>”</h1>
            <p class="hero-sub">Calm post-meal bloat &amp; evening food noise with 5-ingredient savory meals in under 10 minutes a day.</p>
          </div>
        </div>

        <p class="decade-prompt">I build this differently for every decade. Which one is yours?</p>

        <div class="decade-grid">
          <button type="button" class="decade-btn" data-decade="40s" data-label="40s (40–49)">
            <div class="decade-btn-footer">
              <div class="decade-btn-text"><span class="d-main">40s</span><span class="d-sub">Ages 40–49</span></div>
              ${CHEVRON_SVG}
            </div>
          </button>
          <button type="button" class="decade-btn" data-decade="50s" data-label="50s (50–59)">
            <div class="decade-btn-footer">
              <div class="decade-btn-text"><span class="d-main">50s</span><span class="d-sub">Ages 50–59</span></div>
              ${CHEVRON_SVG}
            </div>
          </button>
          <button type="button" class="decade-btn" data-decade="60s" data-label="60s (60–69)">
            <div class="decade-btn-footer">
              <div class="decade-btn-text"><span class="d-main">60s</span><span class="d-sub">Ages 60–69</span></div>
              ${CHEVRON_SVG}
            </div>
          </button>
          <button type="button" class="decade-btn" data-decade="70+" data-label="70+">
            <div class="decade-btn-footer">
              <div class="decade-btn-text"><span class="d-main">70+</span><span class="d-sub">70 and beyond</span></div>
              ${CHEVRON_SVG}
            </div>
          </button>
        </div>

        <div class="trust-micro-row">
          <span class="trust-micro-item">${CHECK_SVG} 2-minute assessment</span>
          <span class="trust-micro-item">${CHECK_SVG} $9.90/mo · Cancel anytime</span>
          <span class="trust-micro-item">${CHECK_SVG} 1 free recipe preview</span>
        </div>
      </section>
    `;

    stageEl.querySelectorAll('.decade-btn').forEach(btn => {
      if (window.FFV) btn.insertAdjacentHTML('afterbegin', FFV.decadeThumb(btn.dataset.decade));
      btn.addEventListener('click', () => {
        state.decade = btn.dataset.decade;
        state.decadeLabel = btn.dataset.label;
        next();
      });
    });
  }

  // SCREEN 2: Dynamic Decade Welcome (Brooke P3/P4)
  function renderDecadeWelcome() {
    const decadePhrase = state.decade === '70+' ? 'in their 70s and beyond' : `in their ${state.decade}`;
    stageEl.innerHTML = `
      <section class="screen">
        <span class="eyebrow sage">Tailored for your ${escapeHtml(state.decade)}</span>
        <h2 class="h1">Women ${escapeHtml(decadePhrase)} are calming bloat &amp; food noise in <em>10 minutes a day.</em></h2>

        <div class="editorial-photo portrait-crop">
          <img src="/assets/quiz-v2/claire-sofa-v8.webp?v=8" alt="Claire Monroe welcoming you from her living-room sofa" loading="eager" decoding="async" />
          <span class="photo-caption">Claire Monroe, 53 · Santa Barbara</span>
        </div>

        <div class="insight-card">
          <p class="callout-quote">“At 51, I could eat a plain salad and look six months pregnant by 4 PM. I didn’t need another punishing diet. I needed meals that tell a stressed nervous system it’s finally safe.”</p>
          <p class="lead">Let’s map your exact bloat triggers, evening cravings, and kitchen rhythm so your 21-day recipes fit real life — not a diet spreadsheet.</p>
        </div>

        <button type="button" class="btn-primary" id="btn-continue">
          <span>I’m ready, Claire</span> ${ARROW_SVG}
        </button>
      </section>
    `;
    document.getElementById('btn-continue').addEventListener('click', next);
  }

  // Generic single-select renderer helper
  function renderSingleSelect({ eyebrow, title, subtitle, options, stateKey, onPick, cardClass }) {
    stageEl.innerHTML = `
      <section class="screen">
        <span class="eyebrow">${escapeHtml(eyebrow)}</span>
        <h2 class="h2">${title}</h2>
        ${subtitle ? `<p class="lead">${escapeHtml(subtitle)}</p>` : ''}
        <div class="options-list">
          ${options.map(opt => {
            const isSel = state[stateKey] === opt.value;
            return `
              <button type="button" class="option-card ${opt.visual ? 'has-visual' : ''} ${cardClass || ''} ${isSel ? 'selected' : ''}" data-val="${escapeHtml(opt.value)}">
                ${opt.visual ? `<span class="opt-visual">${opt.visual}</span>` : ''}
                <div class="option-content">
                  <span class="option-label">${escapeHtml(opt.label)}</span>
                  ${opt.sub ? `<span class="option-sub">${escapeHtml(opt.sub)}</span>` : ''}
                </div>
                <span class="option-check">${CHECK_SVG}</span>
              </button>
            `;
          }).join('')}
        </div>
      </section>
    `;

    stageEl.querySelectorAll('.option-card').forEach(card => {
      card.addEventListener('click', () => {
        state[stateKey] = card.dataset.val;
        if (onPick) onPick(card.dataset.val);
        stageEl.querySelectorAll('.option-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        setTimeout(next, 180);
      });
    });
  }

  // SCREEN 3: Hormonal Stage
  function renderStage() {
    renderSingleSelect({
      eyebrow: 'Step 1 · Hormonal Context',
      title: 'Which stage describes your body <em>right now?</em>',
      subtitle: 'This sets how we balance savory protein, gentle fiber, and evening calm.',
      stateKey: 'stage',
      options: [
        { visual: window.FFV && FFV.oi('peri'), value: 'Perimenopause', label: 'Perimenopause', sub: 'Shifting cycles, sudden midsection softness, unpredictable energy' },
        { visual: window.FFV && FFV.oi('moon'), value: 'Menopause / Post-menopause', label: 'Menopause / Post-menopause', sub: 'Lower estrogen, stubborn belly, lighter sleep' },
        { visual: window.FFV && FFV.oi('trend'), value: 'Coming off GLP-1 / weight rebound', label: 'Coming off GLP-1 / weight rebound', sub: 'Keeping food noise quiet naturally without extreme restriction' },
        { visual: window.FFV && FFV.oi('belly'), value: 'Stubborn hormonal belly', label: 'Stubborn hormonal belly', sub: 'Doing the “right things” yet the waist won’t budge' },
      ]
    });
  }

  // SCREEN 4: Post-Meal Bloat
  function renderPostMeal() {
    renderSingleSelect({
      eyebrow: 'Step 2 · Digestion Signal',
      title: 'How does your stomach usually feel <em>30–60 minutes</em> after a normal meal?',
      subtitle: 'Pick the one that sounds most like your afternoons.',
      stateKey: 'postMeal',
      cardClass: 'has-silhouette',
      onPick: (v) => { state.belly = POSTMEAL_BELLY[v] || 'bloated'; },
      options: [
        { visual: window.FFV && FFV.bellyThumb('bloated'), value: 'Flat in the morning, bloated & tight after eating', label: 'Flat in the morning, bloated & tight after eating', sub: 'Waistband feels uncomfortable by late afternoon' },
        { visual: window.FFV && FFV.bellyThumb('cortisol'), value: 'Heavy & sluggish', label: 'Heavy & sluggish', sub: 'Like food just sits there and drains my focus' },
        { visual: window.FFV && FFV.bellyThumb('curvy'), value: 'Hungry again an hour later', label: 'Hungry again an hour later', sub: 'Even after eating a “healthy” light meal' },
      ]
    });
  }

  // SCREEN 5: Food Noise
  function renderFoodNoise() {
    renderSingleSelect({
      eyebrow: 'Step 3 · Cravings & Calm',
      title: 'When does <em>“food noise”</em> or the urge to snack hit you hardest?',
      subtitle: 'No judgment — cravings after 45 are biochemical, not a character flaw.',
      stateKey: 'foodNoise',
      options: [
        { visual: window.FFV && FFV.oi('battery'), value: '3–4 PM crash', label: '3–4 PM afternoon crash', sub: 'Looking for caffeine, crunch, or something sweet to push through' },
        { visual: window.FFV && FFV.oi('tv'), value: 'After dinner watching TV', label: 'After dinner watching TV', sub: 'The kitchen keeps calling even though I ate dinner' },
        { visual: window.FFV && FFV.oi('waves'), value: 'All day — tired of white-knuckling it', label: 'All day — tired of white-knuckling it', sub: 'Constant mental chatter about what I should or shouldn’t eat' },
      ]
    });
  }

  // SCREEN 6: False Villain Myth (Brooke P12)
  function renderFalseVillain() {
    renderSingleSelect({
      eyebrow: 'Step 4 · The Old Playbook',
      title: 'Which of these have you been told you need to flatten menopause belly?',
      subtitle: 'Pick the one you’ve tried — or blamed yourself for — the longest.',
      stateKey: 'falseVillain',
      options: [
        { visual: window.FFV && FFV.oi('shoe'), value: 'Harder cardio', label: 'Harder cardio & longer workouts', sub: 'Pushing through exhaustion even when joints ache' },
        { visual: window.FFV && FFV.oi('plate'), value: 'Eating less / 1,200 kcal', label: 'Eating less / 1,200-calorie dieting', sub: 'Skipping meals, dry salads, and constant hunger' },
        { visual: window.FFV && FFV.oi('lock'), value: 'More willpower', label: 'More willpower & stricter discipline', sub: 'Starting over every Monday after an evening slip' },
        { visual: window.FFV && FFV.oi('layers'), value: 'All three', label: 'Honestly, all three', sub: 'I’ve been told to try harder at everything' },
      ]
    });
  }

  // SCREEN 7: Dynamic Absolution + Animated Cortisol vs Calm SVG (Brooke P13/P15)
  function renderAbsolution() {
    const headlineMap = {
      'Harder cardio': 'Pushing harder was keeping your body in <em>Stress-Storage Mode.</em>',
      'Eating less / 1,200 kcal': 'Eating 1,200 calories was keeping your body in <em>Stress-Storage Mode.</em>',
      'More willpower': 'This was never a willpower problem — it was <em>Stress-Storage Mode.</em>',
      'All three': 'Harder was the exact thing keeping your body in <em>Stress-Storage Mode.</em>'
    };

    stageEl.innerHTML = `
      <section class="screen">
        <span class="eyebrow sage">The Real Reason</span>
        <h2 class="h1">${headlineMap[state.falseVillain] || headlineMap['All three']}</h2>
        <p class="lead">After 45, lower estrogen removes your natural stress buffer. Punishing diets and skipped meals spike <strong>cortisol</strong> — telling your midsection to hold onto water, bloat, and visceral fat while turning up evening food noise.</p>

        <div class="absolution-photo"><img src="/assets/quiz-v2/claire-absolution-v8.webp?v=8" alt="Claire Monroe in her bright home setting" loading="eager" decoding="async" /></div>

        ${window.FFV ? FFV.curveCompare() : ''}
        <div class="author-strip">
          <img class="author-avatar" src="/assets/claire-brand-perfil.webp?v=8" alt="Claire Monroe" loading="lazy" decoding="async" />
          <div class="author-meta">
            <span class="author-name">Claire Monroe’s Rule</span>
            <span class="author-role">“When your gut and nervous system feel safe, your belly stops bracing.”</span>
          </div>
        </div>

        <button type="button" class="btn-primary" id="btn-continue">
          <span>That explains so much — Continue</span> ${ARROW_SVG}
        </button>
      </section>
    `;

    if (window.gsap) {
      gsap.to('.svg-flow-line', { strokeDashoffset: 0, duration: 0.9, stagger: 0.25, ease: 'power2.out', delay: 0.15 });
    }
    document.getElementById('btn-continue').addEventListener('click', next);
  }

  // SCREEN 8: Sleep & Cortisol (Multi-select)
  function renderSleepCortisol() {
    const options = [
      { ico: 'moon', value: 'Waking up at 2–3 AM wired', label: 'Waking up at 2–3 AM feeling wired', sub: 'Classic overnight cortisol surge' },
      { ico: 'coffee', value: 'Need coffee just to function', label: 'Need coffee just to function in the morning', sub: 'Heavy mornings even after 7 hours in bed' },
      { ico: 'flame', value: 'Hot flashes / night sweats', label: 'Hot flashes or night sweats', sub: 'Interrupts deep overnight recovery' },
      { ico: 'clock', value: 'Afternoon crash', label: 'Afternoon energy crash', sub: 'Brain fog and slump between 2 and 4 PM' },
    ];

    stageEl.innerHTML = `
      <section class="screen">
        <span class="eyebrow">Step 5 · Nights &amp; Mornings</span>
        <h2 class="h2">Do any of these sound like your <em>nights or mornings?</em></h2>
        <p class="lead">Select all that apply. Overnight cortisol is the hidden driver behind afternoon belly bloat.</p>

        <div class="options-list">
          ${options.map(opt => {
            const sel = state.sleep.includes(opt.value);
            return `
              <button type="button" class="option-card multi ${opt.ico ? 'has-visual' : ''} ${sel ? 'selected' : ''}" data-val="${escapeHtml(opt.value)}">
                ${opt.ico && window.FFV ? FFV.oi(opt.ico) : ''}
                <div class="option-content">
                  <span class="option-label">${escapeHtml(opt.label)}</span>
                  <span class="option-sub">${escapeHtml(opt.sub)}</span>
                </div>
                <span class="option-check">${CHECK_SVG}</span>
              </button>
            `;
          }).join('')}
        </div>

        <button type="button" class="btn-primary mt-4" id="btn-continue">
          <span>Continue</span> ${ARROW_SVG}
        </button>
      </section>
    `;

    stageEl.querySelectorAll('.option-card').forEach(card => {
      card.addEventListener('click', () => {
        const val = card.dataset.val;
        if (state.sleep.includes(val)) {
          state.sleep = state.sleep.filter(v => v !== val);
          card.classList.remove('selected');
        } else {
          state.sleep.push(val);
          card.classList.add('selected');
        }
      });
    });

    document.getElementById('btn-continue').addEventListener('click', next);
  }

  // SCREEN 9: Practical Kitchen Preferences (with real POV protein skillet photo)
  function renderKitchen() {
    const options = [
      { ico: 'list', value: '5 ingredients or less', label: '5 ingredients or less', sub: 'No long shopping lists or obscure powders' },
      { ico: 'timer', value: 'Ready in under 10 minutes', label: 'Ready in under 10 minutes', sub: 'One pan or one bowl, minimal cleanup' },
      { ico: 'cart', value: 'Regular grocery store (Walmart / Trader Joe\'s / Aldi)', label: 'Regular grocery store ingredients', sub: 'Walmart, Trader Joe’s, Aldi, or Kroger' },
      { ico: 'bowl', value: 'I hate complicated cooking', label: 'I hate complicated cooking', sub: 'Just tell me what to toss together and press play' },
    ];

    stageEl.innerHTML = `
      <section class="screen">
        <span class="eyebrow">Step 6 · Your Kitchen Reality</span>
        <h2 class="h2">What matters most to you <em>in the kitchen?</em></h2>

        <div class="editorial-photo food-crop">
          <img src="/assets/recipe-protein-skillet.webp" alt="One-pan savory high-protein dinner cooking on the stove" loading="lazy" decoding="async" />
          <span class="photo-caption">Real Flat &amp; Full 10-Min Savory Skillet</span>
        </div>

        <div class="options-list">
          ${options.map(opt => {
            const sel = state.kitchen.includes(opt.value);
            return `
              <button type="button" class="option-card multi has-visual ${sel ? 'selected' : ''}" data-val="${escapeHtml(opt.value)}">
                ${window.FFV ? FFV.oi(opt.ico) : ''}
                <div class="option-content">
                  <span class="option-label">${escapeHtml(opt.label)}</span>
                  <span class="option-sub">${escapeHtml(opt.sub)}</span>
                </div>
                <span class="option-check">${CHECK_SVG}</span>
              </button>
            `;
          }).join('')}
        </div>

        <button type="button" class="btn-primary mt-4" id="btn-continue">
          <span>Continue</span> ${ARROW_SVG}
        </button>
      </section>
    `;

    stageEl.querySelectorAll('.option-card').forEach(card => {
      card.addEventListener('click', () => {
        const val = card.dataset.val;
        if (state.kitchen.includes(val)) {
          state.kitchen = state.kitchen.filter(v => v !== val);
          card.classList.remove('selected');
        } else {
          state.kitchen.push(val);
          card.classList.add('selected');
        }
      });
    });

    document.getElementById('btn-continue').addEventListener('click', next);
  }

  // SCREEN 10: Ingredient Exclusions Chips
  function renderExclusions() {
    const chips = [
      'None — I eat everything',
      'Dairy',
      'Shellfish',
      'Eggs',
      'Red Meat',
      'Gluten',
      'Soy',
      'Tree Nuts',
      'Spicy Foods'
    ];

    stageEl.innerHTML = `
      <section class="screen">
        <span class="eyebrow">Step 7 · Custom Menu Filter</span>
        <h2 class="h2">Any ingredients you’d like us to <em>leave out?</em></h2>
        <p class="lead">Tap any foods you avoid or don’t enjoy — we’ll swap them out of your 21-day video recipes automatically.</p>

        <div class="chip-grid">
          ${chips.map(c => {
            const sel = state.exclusions.includes(c);
            const ic = window.FFV ? FFV.chipIcon(c) : '';
            return `<button type="button" class="chip-btn has-icon ${sel ? 'selected' : ''}" data-chip="${escapeHtml(c)}">${ic}<span>${escapeHtml(c)}</span></button>`;
          }).join('')}
        </div>

        <div class="insight-card sage-tint mt-4">
          <p class="small-note" style="color: var(--sage); font-weight: 600;">Every recipe in the 21-Day Flat &amp; Calm Reset includes 1-tap grocery swaps so you never waste food or buy specialty items.</p>
        </div>

        <button type="button" class="btn-primary mt-4" id="btn-continue">
          <span>Build around my preferences</span> ${ARROW_SVG}
        </button>
      </section>
    `;

    stageEl.querySelectorAll('.chip-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const val = btn.dataset.chip;
        if (val === 'None — I eat everything') {
          state.exclusions = [val];
        } else {
          state.exclusions = state.exclusions.filter(x => x !== 'None — I eat everything');
          if (state.exclusions.includes(val)) {
            state.exclusions = state.exclusions.filter(x => x !== val);
          } else {
            state.exclusions.push(val);
          }
          if (state.exclusions.length === 0) state.exclusions = ['None — I eat everything'];
        }
        renderExclusions();
      });
    });

    document.getElementById('btn-continue').addEventListener('click', next);
  }

  // SCREEN 11: Imperial / Metric Height & Weight + Dynamic Gentle BMI Card
  function renderHeightWeight() {
    const bmi = calcBmi();
    const meta = bmiMeta(bmi);

    stageEl.innerHTML = `
      <section class="screen">
        <span class="eyebrow">Step 8 · Your Baseline</span>
        <h2 class="h2">What’s your height and <em>current weight?</em></h2>
        <p class="lead">This only scales your protein portions and 21-day pace. Nothing here gets a verdict attached to it.</p>

        <div class="unit-toggle" role="tablist" aria-label="Measurement units">
          <button type="button" class="unit-btn ${state.unit === 'imperial' ? 'active' : ''}" data-unit="imperial">Imperial (ft / lbs)</button>
          <button type="button" class="unit-btn ${state.unit === 'metric' ? 'active' : ''}" data-unit="metric">Metric (cm / kg)</button>
        </div>

        ${state.unit === 'imperial' ? `
          <div class="bio-row">
            <div class="field-group">
              <label class="field-label" for="inp-ft">Height (ft)</label>
              <div class="input-wrap num-wrap"><button type="button" class="step-btn" data-step="inp-ft" data-d="-1" aria-label="Decrease">−</button><input id="inp-ft" type="number" inputmode="numeric" min="4" max="6" class="input-field" value="${state.heightFt}" /><span class="input-unit">ft</span><button type="button" class="step-btn plus" data-step="inp-ft" data-d="1" aria-label="Increase">+</button></div>
            </div>
            <div class="field-group">
              <label class="field-label" for="inp-in">Height (in)</label>
              <div class="input-wrap num-wrap"><button type="button" class="step-btn" data-step="inp-in" data-d="-1" aria-label="Decrease">−</button><input id="inp-in" type="number" inputmode="numeric" min="0" max="11" class="input-field" value="${state.heightIn}" /><span class="input-unit">in</span><button type="button" class="step-btn plus" data-step="inp-in" data-d="1" aria-label="Increase">+</button></div>
            </div>
          </div>
          <div class="field-group">
            <label class="field-label" for="inp-lbs">Current weight</label>
            <div class="input-wrap num-wrap"><button type="button" class="step-btn" data-step="inp-lbs" data-d="-1" aria-label="Decrease">−</button><input id="inp-lbs" type="number" inputmode="numeric" min="85" max="420" class="input-field" value="${state.weightLbs}" /><span class="input-unit">lbs</span><button type="button" class="step-btn plus" data-step="inp-lbs" data-d="1" aria-label="Increase">+</button></div>
          </div>
        ` : `
          <div class="bio-row">
            <div class="field-group">
              <label class="field-label" for="inp-cm">Height</label>
              <div class="input-wrap num-wrap"><button type="button" class="step-btn" data-step="inp-cm" data-d="-1" aria-label="Decrease">−</button><input id="inp-cm" type="number" inputmode="numeric" min="130" max="205" class="input-field" value="${state.heightCm}" /><span class="input-unit">cm</span><button type="button" class="step-btn plus" data-step="inp-cm" data-d="1" aria-label="Increase">+</button></div>
            </div>
            <div class="field-group">
              <label class="field-label" for="inp-kg">Current weight</label>
              <div class="input-wrap num-wrap"><button type="button" class="step-btn" data-step="inp-kg" data-d="-1" aria-label="Decrease">−</button><input id="inp-kg" type="number" inputmode="numeric" min="40" max="190" class="input-field" value="${state.weightKg}" /><span class="input-unit">kg</span><button type="button" class="step-btn plus" data-step="inp-kg" data-d="1" aria-label="Increase">+</button></div>
            </div>
          </div>
        `}

        <div class="bmi-card" id="bmi-card">
          <div class="bmi-header"><div class="bmi-top"><strong id="bmi-num" class="bmi-big">${bmi}</strong><div style="display:flex;flex-direction:column;gap:6px;align-items:flex-start"><span class="field-label">Hormonal Baseline · BMI</span><span class="bmi-badge" id="bmi-label">${escapeHtml(meta.label)}</span></div></div></div>
          <div class="bmi-bar">
            <div class="bmi-marker" id="bmi-marker" style="left: ${meta.pct}%;"></div>
          </div>
          <div class="bmi-scale"><span>Lean</span><span>Balanced</span><span>Storage</span><span>Protective</span></div>
          <p class="small-note" id="bmi-note">${escapeHtml(meta.note)}</p>
        </div>

        <button type="button" class="btn-primary mt-4" id="btn-continue">
          <span>Continue</span> ${ARROW_SVG}
        </button>
      </section>
    `;

    function refreshBmiDom() {
      const b = calcBmi();
      const m = bmiMeta(b);
      document.getElementById('bmi-num').textContent = String(b);
      document.getElementById('bmi-label').textContent = m.label;
      const mk = document.getElementById('bmi-marker');
      mk.style.left = `${m.pct}%`;
      mk.classList.remove('pulse'); void mk.offsetWidth; mk.classList.add('pulse');
      document.getElementById('bmi-note').textContent = m.note;
    }

    stageEl.querySelectorAll('.unit-btn').forEach(b => {
      b.addEventListener('click', () => {
        const nextUnit = b.dataset.unit;
        if (nextUnit !== state.unit) {
          if (nextUnit === 'metric') {
            state.heightCm = Math.round(getHeightInches() * 2.54);
            state.weightKg = Math.round(state.weightLbs / 2.20462);
            state.goalKg = Math.round(state.goalLbs / 2.20462);
          } else {
            const totalIn = Math.round(state.heightCm / 2.54);
            state.heightFt = Math.floor(totalIn / 12);
            state.heightIn = totalIn % 12;
            state.weightLbs = Math.round(state.weightKg * 2.20462);
            state.goalLbs = Math.round(state.goalKg * 2.20462);
          }
          state.unit = nextUnit;
          renderHeightWeight();
        }
      });
    });

    const ft = document.getElementById('inp-ft');
    const inch = document.getElementById('inp-in');
    const lbs = document.getElementById('inp-lbs');
    const cm = document.getElementById('inp-cm');
    const kg = document.getElementById('inp-kg');

    if (ft) ft.addEventListener('input', () => { state.heightFt = Number(ft.value) || 5; refreshBmiDom(); });
    if (inch) inch.addEventListener('input', () => { state.heightIn = Number(inch.value) || 0; refreshBmiDom(); });
    if (lbs) lbs.addEventListener('input', () => { state.weightLbs = Number(lbs.value) || 150; refreshBmiDom(); });
    if (cm) cm.addEventListener('input', () => { state.heightCm = Number(cm.value) || 165; refreshBmiDom(); });
    if (kg) kg.addEventListener('input', () => { state.weightKg = Number(kg.value) || 70; refreshBmiDom(); });

    document.getElementById('btn-continue').addEventListener('click', next);
  }

  // SCREEN 12: Goal Weight (Brooke P37 gentle feedback)
  function renderGoalWeight() {
    const unitLabel = state.unit === 'imperial' ? 'lbs' : 'kg';
    const current = state.unit === 'imperial' ? state.weightLbs : state.weightKg;
    const goalVal = state.unit === 'imperial' ? state.goalLbs : state.goalKg;

    function getGoalFeedback(cur, gol) {
      const diff = Math.max(0, cur - gol);
      const pct = cur > 0 ? Math.round((diff / cur) * 100) : 0;
      if (diff <= 0) {
        return {
          title: 'Maintenance & Flat-Belly Focus',
          body: 'You’re happy near your current weight — so we’ll focus 100% on eliminating post-meal bloating, steady energy, and peaceful nights.'
        };
      }
      if (pct > 10) {
        const firstStage = Math.round(cur * 0.10);
        return {
          title: `A meaningful goal (${diff} ${unitLabel}) — we’ll take it in calm stages`,
          body: `Steady beats punishing every time. We’ll start by calming belly inflammation in 21 days and guiding your first steady ${firstStage} ${unitLabel} milestone without crash dieting.`
        };
      }
      return {
        title: `That’s a very realistic target (${diff} ${unitLabel})`,
        body: 'Gentle, savory 5-ingredient meals plus 10-minute daily calm rituals are designed specifically to help your body release this steadily and keep it off.'
      };
    }

    const fb = getGoalFeedback(current, goalVal);

    stageEl.innerHTML = `
      <section class="screen">
        <span class="eyebrow">Step 9 · Your Comfortable Goal</span>
        <h2 class="h2">Where would you feel <em>most at home</em> in your body?</h2>
        <p class="lead">Enter the weight where your clothes fit comfortably and your energy feels light.</p>

        <div class="field-group">
          <label class="field-label" for="inp-goal">Goal weight (${unitLabel})</label>
          <div class="input-wrap num-wrap"><button type="button" class="step-btn" data-step="inp-goal" data-d="-1" aria-label="Decrease">−</button><input id="inp-goal" type="number" inputmode="numeric" class="input-field" value="${goalVal}" /><span class="input-unit">${unitLabel}</span><button type="button" class="step-btn plus" data-step="inp-goal" data-d="1" aria-label="Increase">+</button></div>
        </div>

        <div class="insight-card sage-tint" id="goal-fb">
          <strong style="color: var(--sage); font-size: 0.92rem;" id="goal-fb-title">${escapeHtml(fb.title)}</strong>
          <p class="small-note" style="color: var(--ink-secondary);" id="goal-fb-body">${escapeHtml(fb.body)}</p>
        </div>

        <button type="button" class="btn-primary mt-4" id="btn-continue">
          <span>See my 21-day projection</span> ${ARROW_SVG}
        </button>
      </section>
    `;

    const inp = document.getElementById('inp-goal');
    inp.addEventListener('input', () => {
      const v = Number(inp.value) || current;
      if (state.unit === 'imperial') state.goalLbs = v;
      else state.goalKg = v;
      const f = getGoalFeedback(current, v);
      document.getElementById('goal-fb-title').textContent = f.title;
      document.getElementById('goal-fb-body').textContent = f.body;
    });

    document.getElementById('btn-continue').addEventListener('click', next);
  }

  // SCREEN 13: Animated SVG Projection Curve (21 Days / 6 Weeks)
  function renderProjection() {
    const unitLabel = state.unit === 'imperial' ? 'lbs' : 'kg';
    const cur = state.unit === 'imperial' ? state.weightLbs : state.weightKg;
    const goal = state.unit === 'imperial' ? state.goalLbs : state.goalKg;
    const totalDrop = Math.max(4, Math.min(cur - goal, state.unit === 'imperial' ? 18 : 8));
    const day21Weight = Math.max(goal, Math.round(cur - totalDrop * 0.45));
    const week6Weight = Math.max(goal, Math.round(cur - totalDrop * 0.85));

    stageEl.innerHTML = `
      <section class="screen">
        <span class="eyebrow sage">Your Personalized Trajectory</span>
        <h2 class="h1">Your <em>21-Day Flat &amp; Calm</em> projection is ready.</h2>
        <p class="lead">By calming post-meal bloat first, most women feel their waistband loosen in Week 1 — before steady fat release follows.</p>

        ${FFV.projectionChart({ unit: unitLabel, cur, day21: day21Weight, week6: week6Weight, dates: [formatFutureDate(0), formatFutureDate(7), formatFutureDate(21), formatFutureDate(42)] })}

        ${window.FFV ? '<div class="visual-block"><span class="eyebrow sage">Your 21-day menu · Week 1</span>' + FFV.mealGrid() + '</div>' : ''}

        <p class="small-note text-center">Illustrative pacing based on consistent 5-ingredient savory meals and 10-minute calm routines. Individual results vary.</p>

        <button type="button" class="btn-primary" id="btn-continue">
          <span>Build my 21-day plan</span> ${ARROW_SVG}
        </button>
      </section>
    `;


    document.getElementById('btn-continue').addEventListener('click', next);
  }

  // SCREEN 14: Building Your 21-Day Plan (0-100% + 2 Yes/No Micro-Modals)
  function renderBuilding() {
    stageEl.innerHTML = `
      <section class="screen">
        <span class="eyebrow sage">Personalizing Your Protocol</span>
        <h2 class="h2 text-center">Building your <em>21-Day Flat &amp; Calm</em> plan…</h2>

        ${window.FFV ? FFV.phoneMock(phoneArgs('b')) : ''}

        <div class="builder-ring-wrap">
          <div class="builder-pct" id="builder-pct">0%</div>
          <div class="builder-bar-track">
            <div class="builder-bar-fill" id="builder-fill"></div>
          </div>
        </div>

        <div class="builder-steps">
          <div class="builder-step active" id="bstep-1">
            <span>1. Post-Meal Bloat Profile</span>
            <span class="b-status">Analyzing…</span>
          </div>
          <div class="builder-step" id="bstep-2">
            <span>2. Cortisol &amp; Sleep Window</span>
            <span class="b-status">Queued</span>
          </div>
          <div class="builder-step" id="bstep-3">
            <span>3. 5-Ingredient Savory Swaps</span>
            <span class="b-status">Queued</span>
          </div>
        </div>

        <div class="review-card mt-4">
          <div class="review-stars" aria-label="5 out of 5 stars">★★★★★</div>
          <p class="review-quote">“I used to feel six months pregnant after lunch and raid the pantry at 9 PM. Three savory 5-ingredient lunches in, my jeans buttoned comfortably and my evenings finally felt quiet.”</p>
          <span class="review-author">— Susan R., 56 · Preview Reader Feedback (Illustrative)</span>
        </div>
      </section>
    `;

    let pct = 0;
    let asked1 = false;
    let asked2 = false;
    let paused = false;

    const pctEl = document.getElementById('builder-pct');
    const fillEl = document.getElementById('builder-fill');
    const s1 = document.getElementById('bstep-1');
    const s2 = document.getElementById('bstep-2');
    const s3 = document.getElementById('bstep-3');

    function openMicroModal(eyebrow, q, sub, key) {
      paused = true;
      document.getElementById('modal-eyebrow').textContent = eyebrow;
      document.getElementById('modal-q-title').textContent = q;
      document.getElementById('modal-q-sub').textContent = sub;
      builderModal.hidden = false;

      const btns = builderModal.querySelectorAll('.modal-choice');
      btns.forEach(btn => {
        const clone = btn.cloneNode(true);
        btn.parentNode.replaceChild(clone, btn);
        clone.addEventListener('click', () => {
          state.modalAnswers[key] = clone.dataset.choice;
          builderModal.hidden = true;
          paused = false;
        });
      });
    }

    state.builderTimer = setInterval(() => {
      if (paused) return;
      pct += 2;
      if (pct > 100) pct = 100;

      if (pctEl) pctEl.textContent = `${pct}%`;
      if (fillEl) fillEl.style.width = `${pct}%`;

      if (pct >= 34 && s1) {
        s1.classList.remove('active'); s1.classList.add('done');
        s1.querySelector('.b-status').textContent = 'Done';
        s2.classList.add('active');
        s2.querySelector('.b-status').textContent = 'Analyzing…';
      }
      if (pct === 38 && !asked1) {
        asked1 = true;
        openMicroModal(
          'Question 1 of 2',
          'Do you prefer savory breakfasts over sweet smoothies or oatmeal?',
          'Savory mornings flatten blood-sugar spikes and keep 3 PM cravings quiet.',
          'morningRitual'
        );
      }
      if (pct >= 70 && s2) {
        s2.classList.remove('active'); s2.classList.add('done');
        s2.querySelector('.b-status').textContent = 'Done';
        s3.classList.add('active');
        s3.querySelector('.b-status').textContent = 'Selecting…';
      }
      if (pct === 74 && !asked2) {
        asked2 = true;
        openMicroModal(
          'Question 2 of 2',
          'Would a 1-tap weekly supermarket list save you time?',
          'Sorted by regular grocery aisle — Walmart, Trader Joe’s, or Aldi.',
          'groceryList'
        );
      }
      if (pct >= 100) {
        s3.classList.remove('active'); s3.classList.add('done');
        s3.querySelector('.b-status').textContent = 'Ready';
        clearInterval(state.builderTimer);
        state.builderTimer = null;
        setTimeout(() => {
          if (SCREENS[state.index].id === 'building') next();
        }, 450);
      }
    }, 65);
  }

  // SCREEN 15: Email Capture
  function renderEmail() {
    stageEl.innerHTML = `
      <section class="screen">
        <span class="eyebrow sage">Plan Complete</span>
        <h2 class="h1">Your 21-Day Flat &amp; Calm Plan is Ready.</h2>
        <p class="lead">Where should we send your personalized profile and unlocked 5-ingredient recipe preview?</p>

        <div class="editorial-photo email-cafe-frame">
          <img src="/assets/claire-cafe-v10.webp?v=10" alt="Claire Monroe smiling with her morning coffee" loading="lazy" decoding="async" />
          <span class="photo-caption">100% private · Zero spam · Unsubscribe anytime</span>
        </div>

        <form id="email-form" class="screen" style="gap: 12px;" novalidate>
          <div class="field-group">
            <label class="field-label" for="inp-email">Your best email address</label>
            <input id="inp-email" type="email" autocomplete="email" placeholder="you@example.com" class="input-field text-input" value="${escapeHtml(state.email)}" required />
          </div>
          <p class="small-note" id="email-error" style="color: var(--terracotta); display: none;">Please enter a valid email address, or tap “Skip for preview” below.</p>
          <button type="submit" class="btn-primary">
            <span>See My 21-Day Plan &amp; Free Recipe</span> ${ARROW_SVG}
          </button>
        </form>

        <div class="text-center">
          <button type="button" class="btn-ghost-link" id="btn-skip-email">Skip for preview →</button>
        </div>
      </section>
    `;

    document.getElementById('email-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const val = document.getElementById('inp-email').value.trim();
      if (!val || !val.includes('@') || !val.includes('.')) {
        document.getElementById('email-error').style.display = 'block';
        return;
      }
      state.email = val; if (window.FFT) FFT.email();
      next();
    });

    document.getElementById('btn-skip-email').addEventListener('click', next);
  }

  // SCREEN 16: Transparent High-Converting Paywall ($9.90/mo)
  function renderPaywall() {
    const sleepSummary = state.sleep.length ? state.sleep[0] : '2–3 AM cortisol spikes';
    const kitchenSummary = state.kitchen.length ? state.kitchen[0] : '5 ingredients or less';
    const exclusionsText = state.exclusions.join(', ');

    const faqs = [
      {
        q: 'How does the $9.90/month membership work — can I really cancel anytime?',
        a: 'You pay $9.90/month for full access to the 21-Day Flat & Calm Reset Web-App. No hidden $38.95 charges, no long-term lock-in, and you can cancel anytime with one email.'
      },
      {
        q: 'Are these boring static PDFs or real step-by-step video recipes?',
        a: 'Every recipe comes with a short, calm step-by-step video right inside your phone Web-App — plus a 1-tap grocery checklist so you can cook in under 10 minutes without guessing.'
      },
      {
        q: 'I hate complicated cooking. Will I need specialty health-food store items?',
        a: 'Never. Every meal uses 5 everyday ingredients or fewer from Walmart, Trader Joe’s, Aldi, or your regular supermarket — tailored around your exclusions (' + exclusionsText + ').'
      },
      {
        q: 'How does the 30-Day No-Questions-Asked Guarantee work?',
        a: 'Try the recipes and 10-minute daily calm rituals for a full 30 days. If your belly doesn’t feel lighter and your evenings calmer, email us once and we refund 100% — no hoops, no glitch screenshots required.'
      }
    ];

    stageEl.innerHTML = `
      <section class="screen" style="gap: 18px;">
        <!-- Discreet Offer Timer -->
        <div class="timer-banner">
          <span class="timer-banner-left"><span class="timer-dot" aria-hidden="true"></span><span>$9.90/mo Launch Rate Reserved</span></span>
          <span class="timer-clock" id="offer-clock">14:52</span>
        </div>

        <!-- Header -->
        ${FFV.paywallHero({ decade: escapeHtml(state.decade), stage: escapeHtml(state.stage), kitchen: escapeHtml(kitchenSummary) })}

        ${window.FFV ? FFV.nowVsDay21(state.belly) : ''}

        <!-- Transparent Pricing Box (Moved immediately below Now vs Day 21 Goal for instant mobile access) -->
        <div class="offer-box" id="offer-box">
          <div class="offer-top-row">
            <span class="eyebrow sage" style="margin: 0;">Complete 21-Day Web-App</span>
            <span class="discount-pill">Cancel Anytime</span>
          </div>

          <div class="price-row">
            <span class="price-now">$9.90</span>
            <span class="price-term">/ month · Cancel anytime</span>
          </div>

          <ul class="shield-list">
            <li class="shield-item">
              <span class="shield-icon">${CHECK_SVG}</span>
              <span><strong>Simple $9.90/Month Membership — Cancel Anytime</strong> (no surprise $38.95 charges)</span>
            </li>
            <li class="shield-item">
              <span class="shield-icon">${CHECK_SVG}</span>
              <span><strong>Instant Access to Step-by-Step Video Recipes</strong> (not boring static PDFs)</span>
            </li>
            <li class="shield-item">
              <span class="shield-icon">${CHECK_SVG}</span>
              <span><strong>21-Day Flat &amp; Calm Menu + 1-Tap Supermarket List</strong> (filtered for: ${escapeHtml(exclusionsText)})</span>
            </li>
            <li class="shield-item">
              <span class="shield-icon">${CHECK_SVG}</span>
              <span><strong>30-Day No-Questions-Asked Guarantee</strong> — love how your belly feels or pay $0</span>
            </li>
          </ul>

          <button type="button" class="btn-primary btn-terracotta" id="btn-unlock-cta">
            <span>Unlock My 21-Day Flat &amp; Calm Plan — $9.90/mo</span>
          </button>

          <p class="small-note text-center">Instant Web-App access on iPhone, Android &amp; Desktop · $9.90/month · Cancel anytime in 1 click</p>
        </div>

        <!-- Personalized Before vs After 21 Days -->
        <div class="ba-grid">
          <div class="ba-col">
            <span class="ba-tag">Today (Your Answers)</span>
            <ul class="ba-list">
              <li>• ${escapeHtml(state.postMeal)}</li>
              <li>• Food noise: ${escapeHtml(state.foodNoise)}</li>
              <li>• Nights: ${escapeHtml(sleepSummary)}</li>
              <li>• Tried: ${escapeHtml(state.falseVillain)}</li>
            </ul>
          </div>
          <div class="ba-col after">
            <span class="ba-tag">After 21 Days</span>
            <ul class="ba-list">
              <li>✓ Flat, comfortable belly after meals</li>
              <li>✓ Quiet evenings without white-knuckling</li>
              <li>✓ Deeper sleep &amp; steadier 3 PM energy</li>
              <li>✓ 5-ingredient meals in ≤10 minutes</li>
            </ul>
          </div>
        </div>

        ${window.FFV ? FFV.phoneMock(phoneArgs('p')) : ''}

        <!-- Unlocked Interactive Recipe Preview (Anti-App-Store-Complaint Weapon) -->
        <div class="recipe-preview-card">
          <div class="recipe-preview-top">
            <img src="/assets/recipe-shrimp-bowl-v8.webp?v=9" alt="5-Minute Lemon Herb Shrimp and Avocado Flat-Belly Bowl" loading="lazy" decoding="async" />
            <span class="recipe-unlocked-pill">Unlocked Free Preview Recipe #1</span>
          </div>
          <div class="recipe-preview-body">
            <span class="eyebrow sage">Try Before You Pay · Flat-Belly Plate</span>
            <h3 class="h2" style="font-size: 1.2rem;">5-Minute Lemon Herb Shrimp &amp; Avocado Bowl</h3>
            <div class="recipe-macros">
              <span class="macro-chip">34g Protein</span>
              <span class="macro-chip">5 Ingredients</span>
              <span class="macro-chip">Ready in 7 min</span>
              <span class="macro-chip">Anti-Bloat</span>
            </div>
            <button type="button" class="recipe-toggle-btn" id="btn-recipe-toggle" aria-expanded="${state.recipeOpen}">
              <span>${state.recipeOpen ? 'Hide ingredients & 3-step method' : 'See ingredients & 3-step method'}</span>
              <span>${state.recipeOpen ? '−' : '+'}</span>
            </button>
            <div class="recipe-details" id="recipe-details" ${state.recipeOpen ? '' : 'hidden'}>
              <div>
                <strong>5 Supermarket Ingredients:</strong>
                <ul>
                  <li>6 oz peeled wild shrimp (or rotisserie chicken if avoiding shellfish)</li>
                  <li>1/2 ripe avocado, sliced</li>
                  <li>2 cups crisp baby cucumber &amp; arugula</li>
                  <li>1 tbsp extra-virgin olive oil + fresh lemon squeeze</li>
                  <li>Pinch of sea salt &amp; fresh dill or dried oregano</li>
                </ul>
              </div>
              <div>
                <strong>3-Step Calm Method (Under 7 Minutes):</strong>
                <ol>
                  <li>Warm olive oil in a skillet over medium heat; sear shrimp 2 minutes per side with sea salt and herbs.</li>
                  <li>Layer arugula, sliced cucumber, and avocado in a shallow bowl (gentle fiber that won’t ferment or bloat).</li>
                  <li>Top with warm shrimp and fresh lemon juice. Eat slowly — 34g savory protein quiets afternoon food noise for 4+ hours.</li>
                </ol>
              </div>
            </div>
          </div>
        </div>

        <!-- Compare cards -->
        <div>
          <h3 class="h2" style="font-size: 1.25rem; margin-bottom: 12px;">Why women 45+ switch to Flat &amp; Full</h3>
          ${FFV.compareCards()}
        </div>

        <!-- FAQ Accordion -->
        <div>
          <h3 class="h2" style="font-size: 1.15rem; margin-bottom: 10px;">Common Questions</h3>
          <div class="faq-list">
            ${faqs.map((f, i) => `
              <div class="faq-item">
                <button type="button" class="faq-q" data-faq="${i}" aria-expanded="${state.openFaq === i}">
                  <span>${escapeHtml(f.q)}</span>
                  <span>${state.openFaq === i ? '−' : '+'}</span>
                </button>
                <div class="faq-a" ${state.openFaq === i ? '' : 'hidden'}>${escapeHtml(f.a)}</div>
              </div>
            `).join('')}
          </div>
        </div>

        <!-- Bottom Repeat CTA -->
        <button type="button" class="btn-primary btn-terracotta" id="btn-unlock-cta-bottom">
          <span>Unlock My 21-Day Plan — $9.90/mo</span> ${ARROW_SVG}
        </button>
      </section>
    `;

    // Recipe toggle
    document.getElementById('btn-recipe-toggle').addEventListener('click', () => {
      state.recipeOpen = !state.recipeOpen;
      const details = document.getElementById('recipe-details');
      const btn = document.getElementById('btn-recipe-toggle');
      details.hidden = !state.recipeOpen;
      btn.setAttribute('aria-expanded', String(state.recipeOpen));
      btn.firstElementChild.textContent = state.recipeOpen ? 'Hide ingredients & 3-step method' : 'See ingredients & 3-step method';
      btn.lastElementChild.textContent = state.recipeOpen ? '−' : '+';
    });

    // FAQ toggles
    stageEl.querySelectorAll('.faq-q').forEach(qBtn => {
      qBtn.addEventListener('click', () => {
        const idx = Number(qBtn.dataset.faq);
        state.openFaq = state.openFaq === idx ? -1 : idx;
        stageEl.querySelectorAll('.faq-item').forEach((item, i) => {
          const open = state.openFaq === i;
          item.querySelector('.faq-a').hidden = !open;
          item.querySelector('.faq-q').setAttribute('aria-expanded', String(open));
          item.querySelector('.faq-q').lastElementChild.textContent = open ? '−' : '+';
        });
      });
    });

    // Countdown timer
    const clockEl = document.getElementById('offer-clock');
    function tickClock() {
      if (state.timerSeconds > 0) state.timerSeconds -= 1;
      const m = String(Math.floor(state.timerSeconds / 60)).padStart(2, '0');
      const s = String(state.timerSeconds % 60).padStart(2, '0');
      if (clockEl) clockEl.textContent = `${m}:${s}`;
    }
    tickClock();
    state.timerInterval = setInterval(tickClock, 1000);

    // Unlock CTA -> Live Stripe Checkout (Flat & Full $9.90/mo)
    const STRIPE_CHECKOUT_URL = 'https://buy.stripe.com/4gM8wQ9Rl8F59Zica44Vy01';
    function goToStripeCheckout(btnPos) {
      if (window.FFT) FFT.checkout(btnPos);
      const u = new URL(STRIPE_CHECKOUT_URL);
      u.searchParams.set('locale', 'en');
      if (state.email && state.email.includes('@')) {
        u.searchParams.set('prefilled_email', state.email.trim());
      }
      const sid = sessionStorage.getItem('ff_sid') || localStorage.getItem('ff_vid') || '';
      if (sid) u.searchParams.set('client_reference_id', sid);
      window.location.href = u.toString();
    }
    document.getElementById('btn-unlock-cta').addEventListener('click', () => goToStripeCheckout('main'));
    document.getElementById('btn-unlock-cta-bottom').addEventListener('click', () => goToStripeCheckout('bottom'));
  }

  // SCREEN 17: Thank You + 1-Click Upsell Bridge (SodaTide / Morning Metabolic Ritual)
  function renderThankYou() {
    stageEl.innerHTML = `
      <section class="screen" style="gap: 18px;">
        <div class="success-banner">
          <span class="eyebrow" style="color: #D8EAE0;">Order Preview Confirmed · $9.90/mo</span>
          <h1 class="h2">You’re in! Your 21-Day Flat &amp; Calm Reset is unlocked.</h1>
          <p>Before you start Day 1, Claire recorded one optional 30-second morning add-on for women who want faster relief between meals.</p>
        </div>

        <!-- Upsell Bridge Skeleton (SodaTide / Morning Metabolic Ritual) -->
        <div class="upsell-bridge">
          <span class="eyebrow">Optional 1-Click Add-On · Between-Meal Support</span>
          <h2 class="h2" style="font-size: 1.3rem;">Add the <em>Morning Metabolic Ritual</em> (SodaTide Partner Offer)</h2>
          <p class="lead">Your 5-ingredient savory recipes calm bloat at mealtime. Many women in their ${escapeHtml(state.decade)} pair them with this 30-second morning ritual to keep afternoon cravings and water retention quiet between meals.</p>

          <ul class="shield-list">
            <li class="shield-item">
              <span class="shield-icon">${CHECK_SVG}</span>
              <span>Takes 30 seconds before breakfast — pairs seamlessly with your 21-Day menu</span>
            </li>
            <li class="shield-item">
              <span class="shield-icon">${CHECK_SVG}</span>
              <span>Designed for women 45+ dealing with stubborn midsection puffiness</span>
            </li>
            <li class="shield-item">
              <span class="shield-icon">${CHECK_SVG}</span>
              <span>Ready to plug affiliate checkout URL (<code>#sodatide-affiliate-link</code>)</span>
            </li>
          </ul>

          <a href="#sodatide-affiliate-link" class="btn-primary btn-terracotta" id="btn-upsell-bridge" style="text-decoration: none;">
            <span>See the 30-Second Morning Ritual →</span>
          </a>
          <p class="small-note text-center" id="upsell-toast" style="display: none; color: var(--sage); font-weight: 600;">Upsell bridge slot ready — replace #sodatide-affiliate-link with the live SodaTide affiliate URL.</p>
        </div>

        <div class="text-center">
          <button type="button" class="btn-ghost-link" id="btn-restart-quiz">← Restart Assessment from Screen 1</button>
        </div>
      </section>
    `;

    document.getElementById('btn-upsell-bridge').addEventListener('click', (e) => {
      e.preventDefault();
      document.getElementById('upsell-toast').style.display = 'block';
    });

    document.getElementById('btn-restart-quiz').addEventListener('click', () => goTo(0));
  }

  /* ========================================================================
     Gustavo Preview Jump Menu
     ======================================================================== */
  function renderJumpList() {
    jumpList.innerHTML = SCREENS.map((s, i) => `
      <button type="button" class="jump-item ${i === state.index ? 'current' : ''}" data-jump="${i}">
        <span>${escapeHtml(s.title)}</span>
        <span style="font-size: 0.72rem; color: var(--ink-muted);">${escapeHtml(s.phase)}</span>
      </button>
    `).join('');

    jumpList.querySelectorAll('.jump-item').forEach(btn => {
      btn.addEventListener('click', () => {
        jumpOverlay.hidden = true;
        goTo(Number(btn.dataset.jump));
      });
    });
  }

  btnJumpToggle.addEventListener('click', () => {
    renderJumpList();
    jumpOverlay.hidden = false;
  });

  btnJumpClose.addEventListener('click', () => {
    jumpOverlay.hidden = true;
  });

  jumpOverlay.addEventListener('click', (e) => {
    if (e.target === jumpOverlay) jumpOverlay.hidden = true;
  });

  jumpOverlay.querySelectorAll('.jump-pill').forEach(pill => {
    pill.addEventListener('click', () => {
      jumpOverlay.hidden = true;
      goTo(Number(pill.dataset.jump));
    });
  });

  stageEl.addEventListener('click', (e) => {
    const b = e.target.closest('.step-btn');
    if (!b) return;
    const i = document.getElementById(b.dataset.step);
    if (!i) return;
    const min = i.min !== '' ? Number(i.min) : -Infinity;
    const max = i.max !== '' ? Number(i.max) : Infinity;
    const v = Math.max(min, Math.min(max, (Number(i.value) || 0) + Number(b.dataset.d)));
    i.value = v;
    i.dispatchEvent(new Event('input', { bubbles: true }));
  });

  btnBack.addEventListener('click', prev);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !jumpOverlay.hidden) {
      jumpOverlay.hidden = true;
    }
  });

  // Pre-warm upcoming WebP assets during idle time for instant screen transitions
  const idlePreload = window.requestIdleCallback || ((cb) => setTimeout(cb, 900));
  idlePreload(() => {
    ['/assets/claire-kitchen.webp', '/assets/claire-brand-perfil.webp', '/assets/recipe-protein-skillet.webp', '/assets/claire-cafe.webp', '/assets/recipe-shrimp-bowl.webp'].forEach((src) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = src;
    });
  });

  // URL parameter support (?screen=paywall or ?screen=16)
  const params = new URLSearchParams(window.location.search);
  const startParam = params.get('screen');
  if (startParam) {
    const byId = SCREENS.findIndex(s => s.id === startParam);
    if (byId >= 0) {
      state.index = byId;
    } else {
      const num = parseInt(startParam, 10);
      if (!Number.isNaN(num) && num >= 1 && num <= SCREENS.length) {
        state.index = num - 1;
      }
    }
  }

  // Initial render
  updateChrome();
  renderScreen();
})();
