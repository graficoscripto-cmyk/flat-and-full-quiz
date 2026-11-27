/* ==========================================================================
   Flat & Full: The 21-Day Flat & Calm Reset
   17-Screen Interactive Quiz, Personalization Engine & Preview Jump Menu
   ========================================================================== */

(() => {
  'use strict';

  const SCREENS = [
    { id: 'hero',           title: '1. Hero + Decade',                phase: 'Start here' },
    { id: 'decade-welcome', title: '2. Claire Welcome (Dynamic)',     phase: 'Your decade' },
    { id: 'stage',          title: '3. Hormonal Stage',               phase: 'Your body' },
    { id: 'post-meal',      title: '4. Post-Meal Bloat',              phase: 'Digestion' },
    { id: 'food-noise',     title: '5. Food Noise Window',            phase: 'Cravings' },
    { id: 'false-villain',  title: '6. False Villain Myth',           phase: 'What you were told' },
    { id: 'absolution',     title: '7. Cortisol Absolution (SVG)',    phase: 'The real reason' },
    { id: 'sleep-cortisol', title: '8. Sleep & 2 or 3 AM Cortisol',      phase: 'Nights and mornings' },
    { id: 'kitchen',        title: '9. Practical Kitchen',            phase: 'Your kitchen' },
    { id: 'exclusions',     title: '10. Ingredient Exclusions',       phase: 'Foods to skip' },
    { id: 'height-weight',  title: '11. Height, Weight & BMI',        phase: 'Your starting point' },
    { id: 'goal-weight',    title: '12. Goal Weight (empty + live feedback)', phase: 'Your goal' },
    { id: 'spin-impact',    title: '13. SPIN: Flat morning, bloated evening', phase: 'Your afternoons' },
    { id: 'spin-future',    title: '14. SPIN: Hiding in loose clothes',  phase: 'Your clothes' },
    { id: 'spin-hope',      title: '15. SPIN: Cortisol + first win',     phase: 'Your first win' },
    { id: 'projection',     title: '16. 21-Day / 6-Week Curve',       phase: 'Your projection' },
    { id: 'building',       title: '17. Building Your Plan (0 to 100%)', phase: 'Building your plan' },
    { id: 'email',          title: '18. Name + Email',                phase: 'Almost ready' },
    { id: 'paywall',        title: '19. Paywall (3 plans)',          phase: 'Your 21-day plan' },
    { id: 'thank-you',      title: '20. Thank You + Upsell Bridge',   phase: 'Welcome' },
  ];

  const IDX = (id) => SCREENS.findIndex(s => s.id === id);
  const PAYWALL_IDX = IDX('paywall');
  const LAST_QUIZ_IDX = IDX('email');

  const CHECK_SVG = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"/></svg>`;
  const ARROW_SVG = `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14"/><path d="M12 5l7 7-7 7"/></svg>`;
  const CHEVRON_SVG = `<svg class="decade-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18l6-6-6-6"/></svg>`;

  const state = {
    index: 0,
    decade: '50s',
    decadeLabel: '50s (50 to 59)',
    stage: 'Menopause or postmenopause',
    belly: 'bloated',
    postMeal: 'Flat in the morning, bloated and tight after I eat',
    foodNoise: 'After dinner watching TV',
    falseVillain: [],
    spinImpact: '',
    spinFuture: '',
    spinHope: '',
    firstName: '',
    sleep: ['Waking up at 2 or 3 AM wide awake', 'Afternoon crash'],
    kitchen: ['5 ingredients or less', 'Ready in under 10 minutes'],
    exclusions: ['I eat everything'],
    unit: 'imperial', // 'imperial' | 'metric'
    heightFt: 5,
    heightIn: 5,
    heightCm: 165,
    weightLbs: 168,
    weightKg: 76,
    goalLbs: null,
    goalKg: 67,
    email: '',
    selectedPlan: '3m',
    modalAnswers: { morningRitual: null, groceryList: null },
    recipeOpen: false,
    openFaq: 0,
    timerSeconds: 14 * 60 + 52,
    timerInterval: null,
    builderTimer: null,
  };

  // DOM refs
  const DEBUG_UI = /[?&](debug|preview)=1/.test(location.search);
  if (DEBUG_UI) document.body.classList.add('debug');
  else { const jb = document.getElementById('btn-jump-toggle'); if (jb) jb.hidden = true; }
  const topbarEl = document.getElementById('topbar');
  const stageEl = document.getElementById('stage');
  const btnBack = document.getElementById('btn-back');
  const progressWrap = document.getElementById('progress-wrap');
  const progressFill = document.getElementById('progress-fill');
  const progressPhase = document.getElementById('progress-phase');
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

  // Review-style rating bar: 5 white stars in green squares (no third-party brand name)
  const STAR_PATH = 'M12 2.8l2.7 5.9 6.4.7-4.8 4.3 1.4 6.3L12 16.8 6.3 20l1.4-6.3L2.9 9.4l6.4-.7z';
  function ratingStars(size) {
    const s = size || 20;
    return `<span class="rv-stars" aria-hidden="true">${[0, 1, 2, 3, 4].map(() => `<span class="rv-sq" style="width:${s}px;height:${s}px"><svg viewBox="0 0 24 24" width="${Math.round(s * 0.74)}" height="${Math.round(s * 0.74)}"><path d="${STAR_PATH}" fill="#fff"/></svg></span>`).join('')}</span>`;
  }
  function ratingBar(score, text, extraClass) {
    return `<div class="rv-bar ${extraClass || ''}" role="img" aria-label="Rated ${score} out of 5. ${escapeHtml(text)}">
      <div class="rv-top">${ratingStars(20)}<strong class="rv-score">${score}</strong><span class="rv-of">out of 5</span></div>
      <p class="rv-text">${escapeHtml(text)}</p>
    </div>`;
  }

  function getWeightLbs() {
    return state.unit === 'imperial' ? Number(state.weightLbs || 168) : Math.round(Number(state.weightKg || 76) * 2.20462);
  }

  function getGoalLbs() {
    return state.unit === 'imperial' ? Number(state.goalLbs || (state.weightLbs - 20)) : Math.round(Number(state.goalKg || 67) * 2.20462);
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
        label: 'Lean range · Bloat and calm focus',
        note: 'Your plan focuses on calming bloat after meals, keeping afternoon energy steady and eating enough. No restriction.',
        pct: 14
      };
    }
    if (bmi < 25) {
      return {
        label: 'Balanced range · Midsection reset',
        note: 'Even at a healthy weight, lower estrogen can push inflammation and water retention to your belly. Savory 5-ingredient meals help calm that down quickly.',
        pct: 38
      };
    }
    if (bmi < 30) {
      return {
        label: 'Hormonal storage pattern',
        note: 'This is common after 45. Cortisol tells your middle to hold on. Steadier blood sugar and calmer evenings help your body let go, without 1,200-calorie dieting.',
        pct: 66
      };
    }
    return {
      label: 'Protective storage mode',
      note: 'Your body has been protecting you through a lot of hormonal change. We set a gentle pace with small 10-minute steps you can repeat.',
      pct: 86
    };
  }

  function formatFutureDate(daysAhead) {
    const d = new Date();
    d.setDate(d.getDate() + daysAhead);
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  }

  const STAGE_ICO = (p) => '<span class="opt-icon">' + (window.FFV ? FFV.icon(p) : '') + '</span>';
  const POSTMEAL_BELLY = { 'Flat in the morning, bloated and tight after I eat': 'bloated', 'Heavy and sluggish': 'cortisol', 'Hungry again an hour later': 'curvy' };
  function phoneArgs(uid) {
    const unit = state.unit === 'imperial' ? 'lbs' : 'kg';
    const cur = state.unit === 'imperial' ? state.weightLbs : state.weightKg;
    const goal = getGoalLbs();
    const drop = Math.max(4, Math.min(cur - goal, state.unit === 'imperial' ? 18 : 8));
    return { unit, start: cur, goal, current: Math.max(goal, Math.round(cur - drop * 0.45)), uid };
  }
  let paywallObserver = null;

  function clearTimers() {
    if (state.builderTimer) {
      clearTimeout(state.builderTimer);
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
    const pwTop = document.getElementById('pw-topbar');
    if (pwTop) pwTop.remove();
    document.body.classList.remove('has-pw-topbar');
    builderModal.hidden = true;
  }

  function updateChrome() {
    const idx = state.index;
    const scr = SCREENS[idx];
    if (topbarEl) topbarEl.hidden = idx >= PAYWALL_IDX;

    btnBack.hidden = idx === 0;

    if (idx === 0 || idx >= PAYWALL_IDX) {
      progressWrap.hidden = true;
    } else {
      progressWrap.hidden = false;
      const pct = Math.round((idx / LAST_QUIZ_IDX) * 100);
      if (window.gsap && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        gsap.to(progressFill, { width: `${pct}%`, duration: 0.35, ease: 'power2.out' });
      } else {
        progressFill.style.width = `${pct}%`;
      }
      progressRole.setAttribute('aria-valuenow', String(pct));
      progressPhase.textContent = scr.phase;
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
      case 'spin-impact':    renderSpinImpact(); break;
      case 'spin-future':    renderSpinFuture(); break;
      case 'spin-hope':      renderSpinHope(); break;
      case 'projection':     renderProjection(); break;
      case 'building':       renderBuilding(); break;
      case 'email':          renderEmail(); break;
      case 'paywall':        renderPaywall(); break;
      case 'thank-you':      renderThankYou(); break;
    }
    animateEntrance();
    if (window.FFV) FFV.animate(stageEl);
  }

  // SCREEN 1: Compact Claire card + Question 1 (decade) above the fold
  function renderHero() {
    stageEl.innerHTML = `
      <section class="screen hero-screen">
        <div class="hero-card hero-compact">
          <div class="hero-media">
            <img src="/assets/quiz-v2/claire-hero-v9.webp?v=9" alt="Claire Monroe, 53, in her kitchen with a savory bowl" loading="eager" fetchpriority="high" decoding="async" />
          </div>
          <div class="hero-body">
            <span class="eyebrow">The 21-Day Flat &amp; Calm Reset</span>
            <p class="hero-quote">“I stopped starving myself, and <span class="highlight">my menopause belly finally went down.</span>”</p>
            <span class="hero-by">Claire Monroe, 53</span>
          </div>
        </div>

        ${ratingBar('4.9', '2,400+ women 45+ tried the 21-day recipe reset', 'rv-boxed')}

        <div class="q1-head">
          <h1 class="q1-title">Which decade are you in?</h1>
          <p class="q1-sub">Your recipes change a little for each one.</p>
        </div>

        <div class="decade-grid">
          <button type="button" class="decade-btn" data-decade="40s" data-label="40s (40 to 49)">
            <div class="decade-btn-footer">
              <div class="decade-btn-text"><span class="d-main">40s</span><span class="d-sub">Ages 40 to 49</span></div>
              ${CHEVRON_SVG}
            </div>
          </button>
          <button type="button" class="decade-btn" data-decade="50s" data-label="50s (50 to 59)">
            <div class="decade-btn-footer">
              <div class="decade-btn-text"><span class="d-main">50s</span><span class="d-sub">Ages 50 to 59</span></div>
              ${CHEVRON_SVG}
            </div>
          </button>
          <button type="button" class="decade-btn" data-decade="60s" data-label="60s (60 to 69)">
            <div class="decade-btn-footer">
              <div class="decade-btn-text"><span class="d-main">60s</span><span class="d-sub">Ages 60 to 69</span></div>
              ${CHEVRON_SVG}
            </div>
          </button>
          <button type="button" class="decade-btn" data-decade="70+" data-label="70+">
            <div class="decade-btn-footer">
              <div class="decade-btn-text"><span class="d-main">70+</span><span class="d-sub">70 and up</span></div>
              ${CHEVRON_SVG}
            </div>
          </button>
        </div>

        <div class="trust-micro-row">
          <span class="trust-micro-item">${CHECK_SVG} 2-minute quiz</span>
          <span class="trust-micro-item">${CHECK_SVG} Personalized to your stage</span>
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
        <span class="eyebrow sage">Made for your ${escapeHtml(state.decade)}</span>
        <h2 class="h1">Women ${escapeHtml(decadePhrase)} are calming bloat and food noise in <em>10 minutes a day.</em></h2>

        <div class="editorial-photo portrait-crop">
          <img src="/assets/quiz-v2/claire-sofa-v8.webp?v=8" alt="Claire Monroe welcoming you from her living-room sofa" loading="eager" decoding="async" />
          <span class="photo-caption">Claire Monroe, 53 · Santa Barbara</span>
        </div>

        <div class="insight-card">
          <p class="callout-quote">“At 51 I could eat a plain salad and look six months pregnant by 4 PM. What finally helped was real, savory food that let my body calm down.”</p>
          <p class="lead">Answer a few quick questions about your bloating, your cravings and how you like to cook, so your 21 days of recipes fit your real life.</p>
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
      eyebrow: 'Step 1 · Your hormones',
      title: 'Which stage describes your body <em>right now?</em>',
      subtitle: 'This tells us how much protein and fiber to build in, and how to set up your evenings.',
      stateKey: 'stage',
      options: [
        { visual: window.FFV && FFV.oi('peri'), value: 'Perimenopause', label: 'Perimenopause', sub: 'My cycles are changing, my middle got softer fast and my energy is all over the place' },
        { visual: window.FFV && FFV.oi('moon'), value: 'Menopause or postmenopause', label: 'Menopause or postmenopause', sub: 'Lower estrogen, a belly that won’t budge and lighter sleep' },
        { visual: window.FFV && FFV.oi('trend'), value: 'Coming off a GLP-1', label: 'Coming off a GLP-1 medication', sub: 'I want to keep food noise quiet without starving myself' },
        { visual: window.FFV && FFV.oi('belly'), value: 'Stubborn hormonal belly', label: 'Stubborn hormonal belly', sub: 'I’m doing everything “right” and my waist won’t change' },
      ]
    });
  }

  // SCREEN 4: Post-Meal Bloat
  function renderPostMeal() {
    renderSingleSelect({
      eyebrow: 'Step 2 · Digestion',
      title: 'How does your stomach usually feel <em>30 to 60 minutes</em> after a normal meal?',
      subtitle: 'Pick the one that sounds most like your afternoons.',
      stateKey: 'postMeal',
      cardClass: 'has-silhouette',
      onPick: (v) => { state.belly = POSTMEAL_BELLY[v] || 'bloated'; },
      options: [
        { visual: window.FFV && FFV.bellyThumb('bloated'), value: 'Flat in the morning, bloated and tight after I eat', label: 'Flat in the morning, bloated and tight after I eat', sub: 'My waistband feels tight by late afternoon' },
        { visual: window.FFV && FFV.bellyThumb('cortisol'), value: 'Heavy and sluggish', label: 'Heavy and sluggish', sub: 'Food just sits there and I can’t focus' },
        { visual: window.FFV && FFV.bellyThumb('curvy'), value: 'Hungry again an hour later', label: 'Hungry again an hour later', sub: 'Even after a “healthy” light meal' },
      ]
    });
  }

  // SCREEN 5: Food Noise
  function renderFoodNoise() {
    renderSingleSelect({
      eyebrow: 'Step 3 · Cravings',
      title: 'When do <em>food noise</em> and the urge to snack hit you hardest?',
      subtitle: 'No judgment here. After 45, cravings have a lot to do with your hormones.',
      stateKey: 'foodNoise',
      options: [
        { visual: window.FFV && FFV.oi('battery'), value: '3 or 4 PM crash', label: 'The 3 or 4 PM crash', sub: 'I go looking for coffee or something crunchy or sweet to get through it' },
        { visual: window.FFV && FFV.oi('tv'), value: 'After dinner watching TV', label: 'After dinner watching TV', sub: 'I already ate dinner and the kitchen keeps calling me' },
        { visual: window.FFV && FFV.oi('waves'), value: 'All day long', label: 'All day, and I’m tired of fighting it', sub: 'I think about what I should or shouldn’t eat all day' },
      ]
    });
  }

  // SCREEN 6: False Villain Myth (Brooke P12)
  function renderFalseVillain() {
    const options = [
      { ico: 'shoe', value: 'More cardio', label: 'More cardio and longer workouts', sub: 'Pushing through even when my joints ache' },
      { ico: 'plate', value: 'Eating less (1,200 calories)', label: 'Eating less, around 1,200 calories a day', sub: 'Skipped meals, dry salads and always being hungry' },
      { ico: 'lock', value: 'More willpower', label: 'More willpower and discipline', sub: 'Starting over every Monday after a bad night' },
    ];
    const ALL = options.map(o => o.value);
    if (!Array.isArray(state.falseVillain)) state.falseVillain = [];

    stageEl.innerHTML = `
      <section class="screen">
        <span class="eyebrow">Step 4 · What you’ve tried</span>
        <h2 class="h2">What have you been told to do about your <em>menopause belly?</em></h2>
        <p class="lead">Pick every one you’ve tried.</p>
        <div class="options-list">
          ${options.map(opt => `
            <button type="button" class="option-card multi has-visual ${state.falseVillain.includes(opt.value) ? 'selected' : ''}" data-val="${escapeHtml(opt.value)}">
              ${window.FFV ? FFV.oi(opt.ico) : ''}
              <div class="option-content">
                <span class="option-label">${escapeHtml(opt.label)}</span>
                <span class="option-sub">${escapeHtml(opt.sub)}</span>
              </div>
              <span class="option-check">${CHECK_SVG}</span>
            </button>`).join('')}
          <button type="button" class="option-card all-of-these has-visual" id="btn-all-three">
            ${window.FFV ? FFV.oi('layers') : ''}
            <div class="option-content">
              <span class="option-label">Honestly, all of these</span>
              <span class="option-sub">I’ve been told to try harder at everything</span>
            </div>
            <span class="option-check">${CHECK_SVG}</span>
          </button>
        </div>
        <button type="button" class="btn-primary mt-4" id="btn-continue" ${state.falseVillain.length ? '' : 'disabled'}>
          <span>Continue</span> ${ARROW_SVG}
        </button>
      </section>
    `;
    const btn = document.getElementById('btn-continue');
    const allBtn = document.getElementById('btn-all-three');
    function sync() {
      stageEl.querySelectorAll('.option-card[data-val]').forEach(c => c.classList.toggle('selected', state.falseVillain.includes(c.dataset.val)));
      allBtn.classList.toggle('selected', ALL.every(v => state.falseVillain.includes(v)));
      btn.disabled = state.falseVillain.length === 0;
    }
    stageEl.querySelectorAll('.option-card[data-val]').forEach(card => {
      card.addEventListener('click', () => {
        const v = card.dataset.val;
        state.falseVillain = state.falseVillain.includes(v) ? state.falseVillain.filter(x => x !== v) : state.falseVillain.concat(v);
        sync();
      });
    });
    allBtn.addEventListener('click', () => {
      state.falseVillain = ALL.every(v => state.falseVillain.includes(v)) ? [] : ALL.slice();
      sync();
    });
    btn.addEventListener('click', () => { if (state.falseVillain.length) next(); });
  }

  // SCREEN 7: Dynamic Absolution + Animated Cortisol vs Calm SVG (Brooke P13/P15)
  function renderAbsolution() {
    const headlineMap = {
      'More cardio': 'All that extra cardio was keeping your body in <em>stress storage mode.</em>',
      'Eating less (1,200 calories)': 'Eating 1,200 calories a day was keeping your body in <em>stress storage mode.</em>',
      'More willpower': 'Your willpower was fine. Your body was stuck in <em>stress storage mode.</em>',
      'All three': 'Trying harder is what kept your body in <em>stress storage mode.</em>'
    };

    stageEl.innerHTML = `
      <section class="screen">
        <span class="eyebrow sage">The Real Reason</span>
        <h2 class="h1">${(state.falseVillain.length === 1 && headlineMap[state.falseVillain[0]]) || headlineMap['All three']}</h2>
        <p class="lead">After 45, lower estrogen leaves you with less of a buffer against stress. Strict diets and skipped meals push <strong>cortisol</strong> up, and high cortisol tells your middle to hold on to water and belly fat. It also makes evening cravings louder.</p>

        <div class="absolution-photo"><img src="/assets/quiz-v2/claire-absolution-v8.webp?v=8" alt="Claire Monroe in her bright home setting" loading="eager" decoding="async" /></div>

        ${window.FFV ? FFV.curveCompare() : ''}
        <div class="author-strip">
          <img class="author-avatar" src="/assets/claire-brand-perfil.webp?v=8" alt="Claire Monroe" loading="lazy" decoding="async" />
          <div class="author-meta">
            <span class="author-name">Claire Monroe’s rule</span>
            <span class="author-role">“Once my body stopped feeling stressed, my belly stopped holding on.”</span>
          </div>
        </div>

        <button type="button" class="btn-primary" id="btn-continue">
          <span>That explains a lot</span> ${ARROW_SVG}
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
      { ico: 'moon', value: 'Waking up at 2 or 3 AM wide awake', label: 'Waking up at 2 or 3 AM wide awake', sub: 'A classic nighttime cortisol spike' },
      { ico: 'coffee', value: 'Need coffee just to function', label: 'I need coffee just to function in the morning', sub: 'Mornings feel heavy even after 7 hours in bed' },
      { ico: 'flame', value: 'Hot flashes / night sweats', label: 'Hot flashes or night sweats', sub: 'They keep waking me up at night' },
      { ico: 'clock', value: 'Afternoon crash', label: 'Afternoon energy crash', sub: 'Brain fog and a slump between 2 and 4 PM' },
    ];

    stageEl.innerHTML = `
      <section class="screen">
        <span class="eyebrow">Step 5 · Nights and mornings</span>
        <h2 class="h2">Do any of these sound like your <em>nights or mornings?</em></h2>
        <p class="lead">Pick all that apply. High cortisol at night is a big reason for belly bloat the next afternoon.</p>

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
      { ico: 'list', value: '5 ingredients or less', label: '5 ingredients or less', sub: 'No long shopping lists or weird powders' },
      { ico: 'timer', value: 'Ready in under 10 minutes', label: 'Ready in under 10 minutes', sub: 'One pan or one bowl, easy cleanup' },
      { ico: 'cart', value: 'Regular grocery store ingredients', label: 'Regular grocery store ingredients', sub: 'Walmart, Trader Joe’s, Aldi or Kroger' },
      { ico: 'bowl', value: 'I hate complicated cooking', label: 'I hate complicated cooking', sub: 'Just tell me what to throw together' },
    ];

    stageEl.innerHTML = `
      <section class="screen">
        <span class="eyebrow">Step 6 · Your kitchen</span>
        <h2 class="h2">What matters most to you <em>in the kitchen?</em></h2>

        <div class="editorial-photo food-crop">
          <img src="/assets/recipe-protein-skillet.webp" alt="One-pan savory high-protein dinner cooking on the stove" loading="lazy" decoding="async" />
          <span class="photo-caption">A real Flat &amp; Full 10-minute savory skillet</span>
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
      'I eat everything',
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
        <span class="eyebrow">Step 7 · Foods to skip</span>
        <h2 class="h2">Any ingredients you want us to <em>leave out?</em></h2>
        <p class="lead">Tap anything you avoid or don’t like, and we’ll swap it out of your 21 days of video recipes.</p>

        <div class="chip-grid">
          ${chips.map(c => {
            const sel = state.exclusions.includes(c);
            const ic = window.FFV ? FFV.chipIcon(c) : '';
            return `<button type="button" class="chip-btn has-icon ${sel ? 'selected' : ''}" data-chip="${escapeHtml(c)}">${ic}<span>${escapeHtml(c)}</span></button>`;
          }).join('')}
        </div>

        <div class="insight-card sage-tint mt-4">
          <p class="small-note" style="color: var(--sage); font-weight: 600;">Every recipe in the reset comes with 1-tap grocery swaps, so you won’t waste food or hunt for specialty items.</p>
        </div>

        <button type="button" class="btn-primary mt-4" id="btn-continue">
          <span>Build around my preferences</span> ${ARROW_SVG}
        </button>
      </section>
    `;

    stageEl.querySelectorAll('.chip-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const val = btn.dataset.chip;
        if (val === 'I eat everything') {
          state.exclusions = [val];
        } else {
          state.exclusions = state.exclusions.filter(x => x !== 'I eat everything');
          if (state.exclusions.includes(val)) {
            state.exclusions = state.exclusions.filter(x => x !== val);
          } else {
            state.exclusions.push(val);
          }
          if (state.exclusions.length === 0) state.exclusions = ['I eat everything'];
        }
        renderExclusions();
      });
    });

    document.getElementById('btn-continue').addEventListener('click', next);
  }

  // SCREEN 11: Imperial / Metric Height & Weight + Dynamic Gentle BMI Card
  function renderHeightWeight() {
    state.unit = 'imperial'; // US audience: ft, in and lbs only
    const bmi = calcBmi();
    const meta = bmiMeta(bmi);

    stageEl.innerHTML = `
      <section class="screen hw-screen">
        <span class="eyebrow">Step 8 · Your starting point</span>
        <h2 class="h2">What’s your height and <em>current weight?</em></h2>
        <p class="lead">We use this to size your portions and set your pace. No judgment on any number.</p>

        <div class="hw-grid">
          <div class="field-group hw-field">
            <label class="field-label" for="inp-ft">Height (ft)</label>
            <div class="input-wrap num-wrap"><button type="button" class="step-btn" data-step="inp-ft" data-d="-1" aria-label="Decrease feet">−</button><input id="inp-ft" type="number" inputmode="numeric" min="4" max="6" class="input-field" value="${state.heightFt}" /><button type="button" class="step-btn plus" data-step="inp-ft" data-d="1" aria-label="Increase feet">+</button></div>
          </div>
          <div class="field-group hw-field">
            <label class="field-label" for="inp-in">Height (in)</label>
            <div class="input-wrap num-wrap"><button type="button" class="step-btn" data-step="inp-in" data-d="-1" aria-label="Decrease inches">−</button><input id="inp-in" type="number" inputmode="numeric" min="0" max="11" class="input-field" value="${state.heightIn}" /><button type="button" class="step-btn plus" data-step="inp-in" data-d="1" aria-label="Increase inches">+</button></div>
          </div>
          <div class="field-group hw-field hw-weight">
            <label class="field-label" for="inp-lbs">Current weight (lbs)</label>
            <div class="input-wrap num-wrap"><button type="button" class="step-btn" data-step="inp-lbs" data-d="-1" aria-label="Decrease weight">−</button><input id="inp-lbs" type="number" inputmode="numeric" min="85" max="420" class="input-field" value="${state.weightLbs}" /><span class="input-unit">lbs</span><button type="button" class="step-btn plus" data-step="inp-lbs" data-d="1" aria-label="Increase weight">+</button></div>
          </div>
        </div>

        <div class="bmi-card" id="bmi-card">
          <div class="bmi-header"><div class="bmi-top"><strong id="bmi-num" class="bmi-big">${bmi}</strong><div style="display:flex;flex-direction:column;gap:6px;align-items:flex-start"><span class="field-label">Your BMI</span><span class="bmi-badge" id="bmi-label">${escapeHtml(meta.label)}</span></div></div></div>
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

    const ft = document.getElementById('inp-ft');
    const inch = document.getElementById('inp-in');
    const lbs = document.getElementById('inp-lbs');

    if (ft) ft.addEventListener('input', () => { state.heightFt = Number(ft.value) || 5; refreshBmiDom(); });
    if (inch) inch.addEventListener('input', () => { state.heightIn = Number(inch.value) || 0; refreshBmiDom(); });
    if (lbs) lbs.addEventListener('input', () => { state.weightLbs = Number(lbs.value) || 150; refreshBmiDom(); });

    document.getElementById('btn-continue').addEventListener('click', next);
  }

  // SCREEN 12: Goal Weight (starts empty, feedback appears after she types)
  function renderGoalWeight() {
    const current = Number(state.weightLbs) || 168;
    const inches = getHeightInches();
    const minHealthy = Math.ceil((18.5 * inches * inches) / 703);
    const has = Number(state.goalLbs) >= 85;

    function feedback(goal) {
      const diff = current - goal;
      const lo = Math.max(1, Math.ceil(diff / 2)), hi = Math.max(2, Math.ceil(diff / 1));
      if (goal < minHealthy) {
        return { tone: 'warn', title: 'Let’s aim a little higher', body: `For your height, about ${minHealthy} lbs is the low end of a healthy range. We’ll set your plan to get you there safely.` };
      }
      if (diff <= 0) {
        return { tone: 'ok', title: 'Got it. We’ll focus on a flatter, calmer belly', body: 'You’re close to where you want to be, so your plan targets bloating after meals, steady energy and better sleep.' };
      }
      if (diff <= 15) {
        return { tone: 'ok', title: `${diff} lbs is very doable`, body: `At a steady 1 to 2 lbs a week, that’s about ${lo} to ${hi} weeks, eating real meals the whole time. No starving required.` };
      }
      if (diff <= Math.round(current * 0.2)) {
        return { tone: 'ok', title: `${diff} lbs is a realistic goal`, body: `At a steady 1 to 2 lbs a week, that’s about ${lo} to ${hi} weeks. You’ll eat real, savory food the whole way.` };
      }
      const first = Math.round(current * 0.1);
      return { tone: 'ok', title: `${diff} lbs is a big goal, and you can get there in stages`, body: `We’ll start with your first ${first} lbs at a steady 1 to 2 lbs a week, eating real food the whole way.` };
    }

    stageEl.innerHTML = `
      <section class="screen">
        <span class="eyebrow">Step 9 · Your goal</span>
        <h2 class="h2">What’s your <em>goal weight?</em></h2>
        <p class="lead">Pick the weight where your clothes fit comfortably and you feel light. Today you’re at ${current} lbs.</p>

        <div class="field-group goal-field">
          <label class="field-label" for="inp-goal">Goal weight (lbs)</label>
          <div class="input-wrap num-wrap"><button type="button" class="step-btn" data-step="inp-goal" data-d="-1" aria-label="Decrease">−</button><input id="inp-goal" type="number" inputmode="numeric" min="85" max="420" data-base="${current}" placeholder="Type it" class="input-field" value="${has ? state.goalLbs : ''}" /><span class="input-unit">lbs</span><button type="button" class="step-btn plus" data-step="inp-goal" data-d="1" aria-label="Increase">+</button></div>
        </div>

        <div class="goal-fb" id="goal-fb" aria-live="polite">
          <span class="goal-fb-ico" aria-hidden="true">${CHECK_SVG}</span>
          <div><strong id="goal-fb-title"></strong><p id="goal-fb-body"></p></div>
        </div>

        <button type="button" class="btn-primary mt-4" id="btn-continue" ${has ? '' : 'disabled'}>
          <span>Continue</span> ${ARROW_SVG}
        </button>
      </section>
    `;

    const inp = document.getElementById('inp-goal');
    const box = document.getElementById('goal-fb');
    const btn = document.getElementById('btn-continue');
    function update() {
      const v = Math.round(Number(inp.value));
      const valid = inp.value !== '' && v >= 85 && v <= 420;
      state.goalLbs = valid ? v : null;
      btn.disabled = !valid;
      if (!valid) { box.classList.remove('show'); return; }
      const f = feedback(v);
      document.getElementById('goal-fb-title').textContent = f.title;
      document.getElementById('goal-fb-body').textContent = f.body;
      box.classList.toggle('warn', f.tone === 'warn');
      box.classList.add('show');
    }
    inp.addEventListener('input', update);
    if (has) update();
    btn.addEventListener('click', () => { if (state.goalLbs) next(); });
  }

  // SCREENS 13 to 15: three short questions (problem, implication, need)
  function renderSpinImpact() {
    renderSingleSelect({
      eyebrow: 'Step 10 · Your afternoons',
      title: 'Do you wake up with a fairly <em>flat stomach</em>, then feel tight and bloated by the afternoon or evening?',
      stateKey: 'spinImpact',
      options: [
        { visual: window.FFV && FFV.oi('timer'), value: 'Tight pants by 5 PM', label: 'Yes, by 5 PM my pants feel tight', sub: 'It gets worse as the day goes on' },
        { visual: window.FFV && FFV.oi('plate'), value: 'Even with light meals', label: 'Yes, even when I eat small, light meals', sub: 'It doesn’t seem to matter what I eat' },
        { visual: window.FFV && FFV.oi('belly'), value: 'Bloated all day', label: 'My belly feels heavy and bloated all day', sub: 'Morning, afternoon and night' },
      ]
    });
  }

  function renderSpinFuture() {
    renderSingleSelect({
      eyebrow: 'Step 11 · Your clothes',
      title: 'How often do you pick <em>loose clothes</em> to hide your middle?',
      stateKey: 'spinFuture',
      options: [
        { visual: window.FFV && FFV.oi('layers'), value: 'Almost every day', label: 'Almost every day', sub: 'My fitted clothes just stay in the closet' },
        { visual: window.FFV && FFV.oi('dress'), value: 'Often when going out', label: 'Often, especially when I go out', sub: 'Seeing friends, dinners, family events' },
        { visual: window.FFV && FFV.oi('belly'), value: 'On bad bloating days', label: 'Only on bad bloating days', sub: 'Some days I can wear what I want' },
        { visual: window.FFV && FFV.oi('none'), value: 'Rarely', label: 'Rarely', sub: 'I mostly wear what I like' },
      ]
    });
  }

  function renderSpinHope() {
    renderSingleSelect({
      eyebrow: 'Step 12 · Your first win',
      title: 'What would you like to feel <em>first?</em>',
      subtitle: 'Good to know: cutting calories hard after 45 can raise cortisol, and high cortisol makes your belly hold on to water and fat. Your plan uses real, filling food instead.',
      stateKey: 'spinHope',
      options: [
        { visual: window.FFV && FFV.oi('belly'), value: 'A flat, comfortable stomach', label: 'A flat, comfortable stomach', sub: 'Even after lunch and dinner' },
        { visual: window.FFV && FFV.oi('jeans'), value: 'Clothes that fit again', label: 'My favorite clothes fitting again', sub: 'No more hiding my middle' },
        { visual: window.FFV && FFV.oi('moon'), value: 'Quiet evenings', label: 'Quiet evenings', sub: 'No more trips to the pantry after dinner' },
        { visual: window.FFV && FFV.oi('coffee'), value: 'Steady energy', label: 'Steady energy', sub: 'No more 3 PM crash' },
      ]
    });
  }


  function spinHopeCard() {
    const map = {
      'A flat, comfortable stomach': {
        title: 'Your first goal: a flat, comfortable stomach',
        body: 'When evening cortisol drops and digestion calms down, trapped water and post-meal puffiness are usually the first things to ease. Feeling comfortable after dinner is realistic in 21 days.'
      },
      'Clothes that fit again': {
        title: 'Your first goal: clothes that fit again',
        body: 'That tight waistband mostly comes from inflammation and water retention around your middle. Warm, savory meals help calm cortisol so your waist softens first.'
      },
      'Quiet evenings': {
        title: 'Your first goal: quiet evenings',
        body: 'Late-night cravings are rarely about willpower. With enough protein and savory fat at dinner, blood sugar stays steady and the 9 PM pantry pull quiets down.'
      },
      'Steady energy': {
        title: 'Your first goal: steady energy',
        body: 'The 3 PM slump hits when light meals spike and drop your blood sugar. Savory 5-ingredient meals keep fuel even from morning to night without extra coffee.'
      }
    };
    const m = map[state.spinHope] || {
      title: 'Your 21-day reset focus',
      body: 'Calming cortisol and post-meal bloating lets your middle relax first, so steady progress feels natural instead of exhausting.'
    };
    return `<div class="spin-hope-card">
      <span class="spin-hope-ico" aria-hidden="true">${CHECK_SVG}</span>
      <div><strong>${escapeHtml(m.title)}</strong><p>${escapeHtml(m.body)}</p></div>
    </div>`;
  }

  // SCREEN 13: Animated SVG Projection Curve (21 Days / 6 Weeks)
  function renderProjection() {
    const unitLabel = state.unit === 'imperial' ? 'lbs' : 'kg';
    const cur = state.unit === 'imperial' ? state.weightLbs : state.weightKg;
    const goal = getGoalLbs();
    const totalDrop = Math.max(4, Math.min(cur - goal, state.unit === 'imperial' ? 18 : 8));
    const day21Weight = Math.max(goal, Math.round(cur - totalDrop * 0.45));
    const week6Weight = Math.max(goal, Math.round(cur - totalDrop * 0.85));

    stageEl.innerHTML = `
      <section class="screen">
        ${spinHopeCard()}
        <span class="eyebrow sage">Your projection</span>
        <h2 class="h1">Your <em>21-Day Flat &amp; Calm</em> projection is ready.</h2>
        <p class="lead">Most women feel their waistband loosen in the first week as the bloating calms down. Steady fat loss comes after that.</p>

        ${FFV.projectionChart({ unit: unitLabel, cur, day21: day21Weight, week6: week6Weight, dates: [formatFutureDate(0), formatFutureDate(7), formatFutureDate(21), formatFutureDate(42)] })}

        ${window.FFV ? '<div class="visual-block"><span class="eyebrow sage">Your 21-day menu · Week 1</span>' + FFV.mealGrid() + '</div>' : ''}

        <p class="small-note text-center">Illustrative pace if you stick with the 5-ingredient savory meals and the 10-minute routines. Individual results vary.</p>

        <button type="button" class="btn-primary" id="btn-continue">
          <span>Build my 21-day plan</span> ${ARROW_SVG}
        </button>
      </section>
    `;


    document.getElementById('btn-continue').addEventListener('click', next);
  }

  // Placeholder reviews (illustrative). Swap in real testimonials here: set photo to a local path such as /assets/reviews/name.webp,
  // and before/after to image paths when you have permission to use them.
  const REVIEWS = [
    { title: 'My jeans button again', text: 'I used to look six months pregnant after lunch and raid the pantry at 9 PM. Three lunches in, my jeans buttoned easily and my evenings were finally quiet.', name: 'Susan R., 56', initials: 'SR', tone: 'a', photo: null, before: null, after: null },
    { title: 'Real food, not sad salads', text: 'Eggs, steak, shrimp. Actual meals that take me about ten minutes. I’m not digging through the pantry at 3 PM anymore.', name: 'Linda M., 61', initials: 'LM', tone: 'b', photo: null, before: null, after: null },
    { title: 'Simple enough that I stuck with it', text: 'Five ingredients is the only reason I kept going. I shop at Aldi and everything is there. The bloating after dinner was the first thing to go.', name: 'Karen T., 49', initials: 'KT', tone: 'c', photo: null, before: null, after: null },
    { title: 'I sleep through the night more', text: 'The evening routine is short and I actually do it. I still wake up sometimes, but not every night at 3 AM like before.', name: 'Debra L., 58', initials: 'DL', tone: 'a', photo: null, before: null, after: null },
    { title: 'Worth it for the grocery list alone', text: 'I open the list at the store and I’m done in 20 minutes. My husband eats the same meals and doesn’t know they’re “diet” food.', name: 'Patricia W., 64', initials: 'PW', tone: 'b', photo: null, before: null, after: null },
  ];
  function reviewAvatar(r) {
    return r.photo
      ? `<img class="rv-avatar" src="${r.photo}" alt="${escapeHtml(r.name)}" loading="lazy" decoding="async" />`
      : `<span class="rv-avatar rv-initials tone-${r.tone}" aria-hidden="true">${escapeHtml(r.initials)}</span>`;
  }
  function reviewCard(r, extra) {
    const ba = r.before && r.after
      ? `<div class="rv-ba"><figure><img src="${r.before}" alt="Before" loading="lazy" /><figcaption>Before</figcaption></figure><figure><img src="${r.after}" alt="After" loading="lazy" /><figcaption>After</figcaption></figure></div>`
      : '';
    return `<article class="review-card rv-card ${extra || ''}">
      ${ba}
      <div class="rv-card-top">${reviewAvatar(r)}<div class="rv-who"><span class="review-author">${escapeHtml(r.name)}</span>${ratingStars(14)}</div></div>
      <h4 class="rv-title">${escapeHtml(r.title)}</h4>
      <p class="review-quote">“${escapeHtml(r.text)}”</p>
    </article>`;
  }

  // SCREEN 17: Building Your 21-Day Plan (circular progress + 2 questions in one modal)
  function renderBuilding() {
    const R = 54, C = +(2 * Math.PI * R).toFixed(1);
    stageEl.innerHTML = `
      <section class="screen">
        <span class="eyebrow sage">Personalizing your plan</span>
        <h2 class="h2 text-center">Building your <em>21-Day Flat &amp; Calm</em> plan…</h2>

        <div class="build-ring" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" id="build-ring">
          <svg viewBox="0 0 132 132" width="132" height="132" aria-hidden="true">
            <circle cx="66" cy="66" r="${R}" fill="none" stroke="#E7F6EC" stroke-width="10"/>
            <circle id="build-arc" cx="66" cy="66" r="${R}" fill="none" stroke="#16A34A" stroke-width="10" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C}" transform="rotate(-90 66 66)"/>
          </svg>
          <span class="build-pct" id="builder-pct">0%</span>
        </div>

        <div class="builder-steps">
          <div class="builder-step active" id="bstep-1"><span>1. Bloating after meals</span><span class="b-status">Analyzing…</span></div>
          <div class="builder-step" id="bstep-2"><span>2. Cortisol and sleep</span><span class="b-status">Queued</span></div>
          <div class="builder-step" id="bstep-3"><span>3. 5-ingredient savory swaps</span><span class="b-status">Queued</span></div>
        </div>

        <div class="build-cta-wrap" id="build-cta-wrap" hidden>
          <button type="button" class="btn-primary btn-pulse" id="btn-building-continue">
            <span>See my personalized plan</span> ${ARROW_SVG}
          </button>
          <p class="small-note text-center">Read what women say below, then tap whenever you’re ready.</p>
        </div>

        <div class="rv-list mt-4">
          <div class="rv-list-head">${ratingStars(18)}<span><strong>4.9</strong> out of 5 from women 45+</span></div>
          ${REVIEWS.slice(0, 3).map(r => reviewCard(r)).join('')}
          <p class="small-note text-center">Illustrative reader feedback. Individual results vary.</p>
        </div>
      </section>
    `;

    let pct = 0, asked = false, paused = false;
    const pctEl = document.getElementById('builder-pct');
    const arc = document.getElementById('build-arc');
    const ring = document.getElementById('build-ring');
    const s1 = document.getElementById('bstep-1'), s2 = document.getElementById('bstep-2'), s3 = document.getElementById('bstep-3');

    const QUESTIONS = [
      { key: 'morningRitual', q: 'Do you prefer a savory breakfast over sweet smoothies or oatmeal?', sub: 'A savory breakfast keeps your blood sugar steadier, so the 3 PM cravings stay quiet.' },
      { key: 'groceryList', q: 'Would a 1-tap weekly grocery list save you time?', sub: 'Sorted by aisle for Walmart, Trader Joe’s or Aldi.' },
    ];
    function askQuestions(done) {
      paused = true;
      let page = 0;
      const pager = document.getElementById('modal-pager');
      function show() {
        const qq = QUESTIONS[page];
        document.getElementById('modal-eyebrow').textContent = 'Quick check to fine-tune your plan';
        document.getElementById('modal-q-title').textContent = qq.q;
        document.getElementById('modal-q-sub').textContent = qq.sub;
        pager.querySelectorAll('.pg-dot').forEach((d, i) => d.classList.toggle('on', i <= page));
        document.getElementById('modal-page').textContent = `${page + 1} of ${QUESTIONS.length}`;
        const card = builderModal.querySelector('.modal-card');
        card.classList.remove('swap'); void card.offsetWidth; card.classList.add('swap');
      }
      builderModal.querySelectorAll('.modal-choice').forEach(btn => {
        const clone = btn.cloneNode(true);
        btn.parentNode.replaceChild(clone, btn);
        clone.addEventListener('click', () => {
          state.modalAnswers[QUESTIONS[page].key] = clone.dataset.choice;
          page += 1;
          if (page < QUESTIONS.length) { show(); return; }
          builderModal.hidden = true;
          paused = false;
          done();
        });
      });
      show();
      builderModal.hidden = false;
    }

    function setStep(el, cls, label) { el.classList.remove('active'); el.classList.add(cls); el.querySelector('.b-status').textContent = label; }
    const buildCtaWrap = document.getElementById('build-cta-wrap');
    const buildContinueBtn = document.getElementById('btn-building-continue');
    if (buildContinueBtn) buildContinueBtn.addEventListener('click', next);
    function tick() {
      if (SCREENS[state.index].id !== 'building') return;
      state.builderTimer = setTimeout(tick, pct >= 38 ? 90 : 60);
      if (paused) return;
      pct = Math.min(100, pct + 2);
      pctEl.textContent = `${pct}%`;
      arc.setAttribute('stroke-dashoffset', String(C * (1 - pct / 100)));
      ring.setAttribute('aria-valuenow', String(pct));
      if (pct === 34) { setStep(s1, 'done', 'Done'); s2.classList.add('active'); s2.querySelector('.b-status').textContent = 'Analyzing…'; }
      if (pct === 38 && !asked) { asked = true; askQuestions(() => {}); }
      if (pct === 70) { setStep(s2, 'done', 'Done'); s3.classList.add('active'); s3.querySelector('.b-status').textContent = 'Selecting…'; }
      if (pct >= 100) {
        setStep(s3, 'done', 'Ready');
        clearTimeout(state.builderTimer);
        if (buildCtaWrap) buildCtaWrap.hidden = false;
      }
    }
    state.builderTimer = setTimeout(tick, 60);
  }

  // SCREEN 18: First name + email (no skip)
  function renderEmail() {
    stageEl.innerHTML = `
      <section class="screen">
        <span class="eyebrow sage">Plan complete</span>
        <h2 class="h1">Your 21-Day Flat &amp; Calm plan is ready.</h2>
        <p class="lead">Where should we send it?</p>

        <form id="email-form" class="screen email-form" style="gap: 12px;" novalidate>
          <div class="field-group">
            <label class="field-label" for="inp-name">First name</label>
            <input id="inp-name" type="text" autocomplete="given-name" autocapitalize="words" placeholder="Your first name" class="input-field text-input" value="${escapeHtml(state.firstName)}" maxlength="30" required />
          </div>
          <div class="field-group">
            <label class="field-label" for="inp-email">Email</label>
            <input id="inp-email" type="email" autocomplete="email" inputmode="email" placeholder="you@example.com" class="input-field text-input" value="${escapeHtml(state.email)}" required />
          </div>
          <p class="small-note" id="email-error" style="color: var(--terracotta); display: none;"></p>
          <button type="submit" class="btn-primary">
            <span>See my plan</span> ${ARROW_SVG}
          </button>
          <p class="small-note text-center">Private · No spam · Unsubscribe anytime</p>
        </form>
      </section>
    `;

    document.getElementById('email-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('inp-name').value.trim().split(/\s+/)[0] || '';
      const val = document.getElementById('inp-email').value.trim();
      const err = document.getElementById('email-error');
      if (!name) { err.textContent = 'Please add your first name.'; err.style.display = 'block'; return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val)) { err.textContent = 'Please enter a valid email.'; err.style.display = 'block'; return; }
      state.firstName = (name.charAt(0).toUpperCase() + name.slice(1)).slice(0, 30);
      state.email = val; if (window.FFT) FFT.email();
      next();
    });
  }

  // Stripe checkout: 3 plans with anchoring.
  // 1 Month is live; 3 Months and 6 Months stay safely guarded until their Stripe Payment Link URLs are filled below.
  const STRIPE_CHECKOUT_URL = 'https://buy.stripe.com/4gM8wQ9Rl8F59Zica44Vy01';
  const PLANS = [
    {
      id: '1m',
      label: '1 Month',
      badge: null,
      badgeCls: '',
      billed: '$9.90 / month',
      perMo: '$9.90/mo',
      perWk: '$2.28/wk',
      oldMo: null,
      url: STRIPE_CHECKOUT_URL,
    },
    {
      id: '3m',
      label: '3 Months',
      badge: 'Most Popular',
      badgeCls: 'popular',
      billed: '$24.99 every 3 months',
      perMo: '~$8.33/mo',
      perWk: '~$1.92/wk',
      oldMo: '$9.90',
      url: '', // Pending Stripe Payment Link for 3 Months ($24.99 / 3 mos)
    },
    {
      id: '6m',
      label: '6 Months',
      badge: 'Best Value',
      badgeCls: 'best',
      billed: '$32.99 every 6 months',
      perMo: '~$5.50/mo',
      perWk: '~$1.27/wk',
      oldMo: '$9.90',
      url: '', // Pending Stripe Payment Link for 6 Months ($32.99 / 6 mos)
    },
  ];

  const WYG_ICON = {
    video: '<path d="M4 6h11a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1z"/><path d="M16 10l5-3v10l-5-3"/>',
    five: '<circle cx="12" cy="12" r="9"/><path d="M14.5 8h-4l-.5 4h2.5a2 2 0 0 1 0 4H10"/>',
    cart: '<path d="M3 4h2l2.4 11h10.2L20 8H6.2"/><circle cx="9" cy="19" r="1.4"/><circle cx="17" cy="19" r="1.4"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
    heart: '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  };
  const wygIco = (k) => `<span class="wyg-ico" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${WYG_ICON[k]}</svg></span>`;

  // SCREEN 19: Paywall
  function renderPaywall() {
    const name = escapeHtml(state.firstName || '');
    const exclusionsText = state.exclusions.join(', ');
    const faqs = [
      { q: 'Can I really cancel anytime?', a: 'Yes. Every plan is flexible with no long-term lock-in. Cancel with one email and you won’t be charged again.' },
      { q: 'Are the recipes videos or PDFs?', a: 'Short step-by-step videos inside the web app, plus a 1-tap grocery list. Most take under 10 minutes.' },
      { q: 'Will I need special ingredients?', a: 'No. Every meal uses 5 everyday ingredients or fewer from a regular supermarket, without the foods you asked us to skip (' + exclusionsText + ').' },
      { q: 'How does the 30-day guarantee work?', a: 'Try it for 30 days. If your belly doesn’t feel lighter and your evenings calmer, email us and we’ll refund 100%.' },
    ];
    const wyg = [
      { ico: 'video', t: '21 days of video recipes', s: 'Cook along in about 10 minutes, start to finish' },
      { ico: 'five', t: '5 ingredients or fewer', s: 'All from Walmart, Aldi or Trader Joe’s' },
      { ico: 'cart', t: '1-tap grocery list', s: 'Your whole week, sorted by aisle' },
      { ico: 'moon', t: '10-minute evening routine', s: 'Helps quiet the late-night cravings' },
      { ico: 'heart', t: 'Feel good getting dressed', s: 'Less bloating after meals, more confidence in your clothes' },
    ];
    const hope = state.spinHope ? `Your first win: <strong>${escapeHtml(state.spinHope.toLowerCase())}</strong>` : '';

    function offerMarkup(pos) {
      const boxId = pos === 'bottom' ? 'offer-box-bottom' : 'offer-box';
      const ctaId = pos === 'bottom' ? 'btn-unlock-cta-bottom' : 'btn-unlock-cta';
      const pendingId = `offer-pending-${pos}`;
      return `
        <div class="offer-box" id="${boxId}">
          <div class="offer-top-row">
            <span class="eyebrow sage" style="margin: 0;">${name ? `${name}’s 21-day plan` : 'Your 21-day plan'}</span>
            <span class="discount-pill">Cancel anytime</span>
          </div>
          <p class="offer-sub">Choose your plan. Full access to all 21 days of video recipes and routines.</p>
          <div class="plan-list" role="radiogroup" aria-label="Choose your plan">
            ${PLANS.map(p => {
              const sel = state.selectedPlan === p.id;
              return `<button type="button" class="plan-card ${sel ? 'selected' : ''}" data-plan="${p.id}" role="radio" aria-checked="${sel}">
                <div class="plan-left">
                  <span class="plan-radio" aria-hidden="true">${CHECK_SVG}</span>
                  <div class="plan-info">
                    <div class="plan-title-row">
                      <span class="plan-name">${escapeHtml(p.label)}</span>
                      ${p.badge ? `<span class="plan-badge ${p.badgeCls}">${escapeHtml(p.badge)}</span>` : ''}
                    </div>
                    <span class="plan-billed">${escapeHtml(p.billed)}</span>
                  </div>
                </div>
                <div class="plan-right">
                  <div class="plan-price-row">
                    ${p.oldMo ? `<span class="plan-old">${escapeHtml(p.oldMo)}</span>` : ''}
                    <span class="plan-mo">${escapeHtml(p.perMo)}</span>
                  </div>
                  <span class="plan-wk">${escapeHtml(p.perWk)}</span>
                </div>
              </button>`;
            }).join('')}
          </div>
          <ul class="shield-list">
            <li class="shield-item"><span class="shield-icon">${CHECK_SVG}</span><span>Made for women in their ${escapeHtml(state.decade)}, ${escapeHtml(state.stage.toLowerCase())}</span></li>
            <li class="shield-item"><span class="shield-icon">${CHECK_SVG}</span><span>No surprise charges. Cancel with one email.</span></li>
            <li class="shield-item"><span class="shield-icon">${CHECK_SVG}</span><span>30-day money-back guarantee</span></li>
          </ul>
          <div class="offer-pending" id="${pendingId}" hidden>
            <span id="${pendingId}-txt"></span>
            <button type="button" class="offer-pending-btn" data-pick-1m="${pos}">Switch to 1 Month ($9.90/mo)</button>
          </div>
          <button type="button" class="btn-primary btn-terracotta" id="${ctaId}">
            <span>Get my 21-day plan</span> ${ARROW_SVG}
          </button>
          <p class="small-note text-center">Works on iPhone, Android and computer</p>
        </div>
      `;
    }

    stageEl.innerHTML = `
      <section class="screen pw-screen">
        <!-- 1. Now vs Day 21 -->
        ${window.FFV ? FFV.nowVsDay21(state.belly, {
          eyebrow: 'Your plan is ready',
          title: name ? `${name}, here’s your Day 21 goal` : 'Here’s your Day 21 goal',
          sub: hope
        }) : ''}

        <!-- 2. Offer / checkout -->
        ${offerMarkup('main')}

        <!-- 3. What you get -->
        <div class="wyg">
          <h3 class="h2 pw-h">What you get</h3>
          ${window.FFV ? FFV.phoneMock(phoneArgs('p')) : ''}
          <ul class="wyg-list">
            ${wyg.map(w => `<li>${wygIco(w.ico)}<div><b>${w.t}</b><span class="wyg-desc">${w.s}</span></div></li>`).join('')}
          </ul>

          <div class="recipe-preview-card">
            <div class="recipe-preview-top">
              <img src="/assets/recipe-shrimp-bowl-v8.webp?v=9" alt="5-minute lemon herb shrimp and avocado bowl" loading="lazy" decoding="async" />
              <span class="recipe-unlocked-pill">Free preview recipe #1</span>
            </div>
            <div class="recipe-preview-body">
              <span class="eyebrow sage">Try it before you pay</span>
              <h3 class="h2" style="font-size: 1.15rem;">5-Minute Lemon Herb Shrimp &amp; Avocado Bowl</h3>
              <div class="recipe-macros">
                <span class="macro-chip">34g protein</span>
                <span class="macro-chip">5 ingredients</span>
                <span class="macro-chip">Ready in 7 min</span>
              </div>
              <button type="button" class="recipe-toggle-btn" id="btn-recipe-toggle" aria-expanded="${state.recipeOpen}">
                <span>${state.recipeOpen ? 'Hide ingredients and steps' : 'See ingredients and steps'}</span>
                <span>${state.recipeOpen ? '−' : '+'}</span>
              </button>
              <div class="recipe-details" id="recipe-details" ${state.recipeOpen ? '' : 'hidden'}>
                <div>
                  <strong>5 ingredients from any supermarket:</strong>
                  <ul>
                    <li>6 oz peeled wild shrimp (or rotisserie chicken if you skip shellfish)</li>
                    <li>1/2 ripe avocado, sliced</li>
                    <li>2 cups baby cucumber and arugula</li>
                    <li>1 tbsp extra virgin olive oil and a squeeze of lemon</li>
                    <li>A pinch of sea salt with fresh dill or dried oregano</li>
                  </ul>
                </div>
                <div>
                  <strong>3 steps, under 7 minutes:</strong>
                  <ol>
                    <li>Warm the olive oil in a skillet over medium heat. Sear the shrimp 2 minutes per side with the salt and herbs.</li>
                    <li>Layer the arugula, cucumber and avocado in a shallow bowl.</li>
                    <li>Top with the warm shrimp and lemon juice. Eat slowly.</li>
                  </ol>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 4. Reviews carousel -->
        <div class="tcar-wrap">
          <h3 class="h2 pw-h">What women are saying</h3>
          ${ratingBar('4.9', '2,400+ women 45+ tried the 21-day recipe reset', 'rv-boxed')}
          <div class="tcar" id="tcar" tabindex="0" aria-label="Reviews">
            ${REVIEWS.map(r => reviewCard(r, 'tcar-item')).join('')}
          </div>
          <div class="tcar-dots" id="tcar-dots">${REVIEWS.map((_, i) => `<span class="${i === 0 ? 'on' : ''}"></span>`).join('')}</div>
          <p class="small-note text-center">Illustrative reader feedback. Individual results vary.</p>
        </div>

        <!-- 5. FAQ -->
        <div>
          <h3 class="h2 pw-h">Questions</h3>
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

        <!-- 6. Final Offer Repeat -->
        <div class="final-offer-wrap">
          <div class="final-offer-head">
            <h3 class="h2">${name ? `${name}, ready` : 'Ready'} to start <em>Day 1?</em></h3>
            <p class="lead">Pick your plan below. Covered by our 30-day money-back guarantee.</p>
          </div>
          ${offerMarkup('bottom')}
        </div>
      </section>
    `;

    // Sync plan selection across both top and bottom offer boxes
    function selectPlan(planId) {
      state.selectedPlan = planId;
      stageEl.querySelectorAll('.plan-card').forEach(c => {
        const active = c.dataset.plan === planId;
        c.classList.toggle('selected', active);
        c.setAttribute('aria-checked', String(active));
      });
      stageEl.querySelectorAll('.offer-pending').forEach(el => { el.hidden = true; });
    }
    stageEl.querySelectorAll('.plan-card').forEach(card => {
      card.addEventListener('click', () => selectPlan(card.dataset.plan));
    });
    stageEl.querySelectorAll('[data-pick-1m]').forEach(btn => {
      btn.addEventListener('click', () => selectPlan('1m'));
    });

    // Fixed top banner: countdown + CTA only (no price)
    const bar = document.createElement('div');
    bar.id = 'pw-topbar';
    bar.className = 'pw-topbar';
    bar.innerHTML = `<div class="pw-topbar-inner"><div class="pw-timer"><small>Your plan is reserved for</small><b id="offer-clock">14:52</b></div><button type="button" class="pw-topbar-cta" id="btn-topbar-cta">Get my plan</button></div>`;
    document.body.appendChild(bar);
    document.body.classList.add('has-pw-topbar');
    document.getElementById('btn-topbar-cta').addEventListener('click', () => {
      if (window.FFT) FFT.checkout('topbar');
      const box = document.getElementById('offer-box');
      const y = box.getBoundingClientRect().top + window.scrollY - 76;
      window.scrollTo({ top: y, behavior: 'smooth' });
    });

    // Recipe toggle
    document.getElementById('btn-recipe-toggle').addEventListener('click', () => {
      state.recipeOpen = !state.recipeOpen;
      const details = document.getElementById('recipe-details');
      const btn = document.getElementById('btn-recipe-toggle');
      details.hidden = !state.recipeOpen;
      btn.setAttribute('aria-expanded', String(state.recipeOpen));
      btn.firstElementChild.textContent = state.recipeOpen ? 'Hide ingredients and steps' : 'See ingredients and steps';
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

    // Carousel dots
    const car = document.getElementById('tcar');
    const dots = document.querySelectorAll('#tcar-dots span');
    car.addEventListener('scroll', () => {
      const items = car.querySelectorAll('.tcar-item');
      const w = items[0] ? items[0].getBoundingClientRect().width + 12 : 1;
      const i = Math.min(items.length - 1, Math.round(car.scrollLeft / w));
      dots.forEach((d, k) => d.classList.toggle('on', k === i));
    }, { passive: true });

    // Countdown
    const clockEl = document.getElementById('offer-clock');
    function tickClock() {
      if (state.timerSeconds > 0) state.timerSeconds -= 1;
      const m = String(Math.floor(state.timerSeconds / 60)).padStart(2, '0');
      const sec = String(state.timerSeconds % 60).padStart(2, '0');
      if (clockEl) clockEl.textContent = `${m}:${sec}`;
    }
    tickClock();
    state.timerInterval = setInterval(tickClock, 1000);

    function goToStripeCheckout(btnPos) {
      if (window.FFT) FFT.checkout(btnPos);
      const plan = PLANS.find(p => p.id === state.selectedPlan) || PLANS[0];
      if (!plan || !plan.url) {
        const box = document.getElementById(`offer-pending-${btnPos}`);
        const txt = document.getElementById(`offer-pending-${btnPos}-txt`);
        if (box && txt) {
          txt.textContent = `The ${plan ? plan.label : 'selected'} checkout link is being finalized. You can start today with the 1 Month plan ($9.90/mo).`;
          box.hidden = false;
        }
        return;
      }
      const u = new URL(plan.url);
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
          <span class="eyebrow" style="color: #D8EAE0;">Order confirmed</span>
          <h1 class="h2">${state.firstName ? escapeHtml(state.firstName) + ', you’re in!' : 'You’re in!'} Your 21-Day Flat &amp; Calm Reset is unlocked.</h1>
          <p>Before you start Day 1, Claire recorded an optional 30-second morning add-on for women who want extra help between meals.</p>
        </div>

        <!-- Upsell Bridge Skeleton (SodaTide / Morning Metabolic Ritual) -->
        <div class="upsell-bridge">
          <span class="eyebrow">Optional add-on · Between meals</span>
          <h2 class="h2" style="font-size: 1.3rem;">Add the <em>Morning Metabolic Ritual</em> (SodaTide partner offer)</h2>
          <p class="lead">Your savory recipes help with bloating at mealtime. Many women in their ${escapeHtml(state.decade)} add this 30-second morning ritual to keep afternoon cravings and water retention down between meals.</p>

          <ul class="shield-list">
            <li class="shield-item">
              <span class="shield-icon">${CHECK_SVG}</span>
              <span>Takes 30 seconds before breakfast and fits with your 21-day menu</span>
            </li>
            <li class="shield-item">
              <span class="shield-icon">${CHECK_SVG}</span>
              <span>Made for women 45+ dealing with stubborn puffiness around the middle</span>
            </li>
            <li class="shield-item">
              <span class="shield-icon">${CHECK_SVG}</span>
              <span>Ready to plug affiliate checkout URL (<code>#sodatide-affiliate-link</code>)</span>
            </li>
          </ul>

          <a href="#sodatide-affiliate-link" class="btn-primary btn-terracotta" id="btn-upsell-bridge" style="text-decoration: none;">
            <span>See the 30-second morning ritual</span>
          </a>
          <p class="small-note text-center" id="upsell-toast" style="display: none; color: var(--sage); font-weight: 600;">Upsell bridge slot ready. Replace #sodatide-affiliate-link with the live SodaTide affiliate URL.</p>
        </div>

        <div class="text-center">
          <button type="button" class="btn-ghost-link" id="btn-restart-quiz">Restart the quiz</button>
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
      const j = pill.dataset.jump;
      goTo(/^\d+$/.test(j) ? Number(j) : IDX(j));
    });
  });

  stageEl.addEventListener('click', (e) => {
    const b = e.target.closest('.step-btn');
    if (!b) return;
    const i = document.getElementById(b.dataset.step);
    if (!i) return;
    const min = i.min !== '' ? Number(i.min) : -Infinity;
    const max = i.max !== '' ? Number(i.max) : Infinity;
    const base = i.value === '' ? Number(i.dataset.base || 0) : Number(i.value);
    const v = Math.max(min, Math.min(max, base + Number(b.dataset.d)));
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
