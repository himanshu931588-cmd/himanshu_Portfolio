/**
 * HIMANSHU MISHRA — CINEMATIC PORTFOLIO ENGINE
 * Architecture:
 * 0. Minimalist Boot & SVG Header Reveal
 * 1. Hero Atmospheric Embers & Cursor Volumetric Canvas (DPR-aware)
 * 2. Web Audio API Cinematic Synthesizer
 * 3. Scroll Choreography (Header glass, Progress bar, Hero parallax, Reveals)
 * 4. Cursor Spotlights & 3D Perspective Tilt
 * 5. Scene 03: Chrono Time Machine Engine (2024–2029) with rail progress + keys
 * 6. Modals, Bookshelf Lightbox & Live Vero Forensics Simulator
 * 7. Copy Email Toast & Navigation Spy
 */

// --- 0. Minimalist Boot & Asset Preloader ---
function initBootSequence() {
  const bootVeil = document.getElementById('bootVeil');
  const bootFill = document.getElementById('bootFill');
  const bootPercent = document.getElementById('bootPercent');

  if (!bootVeil || !bootFill) return;

  let progress = 0;
  const targetDuration = 420; // ms
  const interval = 24;
  const step = 100 / (targetDuration / interval);

  const timer = setInterval(() => {
    progress += step;
    if (progress >= 100) {
      progress = 100;
      clearInterval(timer);
      bootFill.style.width = '100%';
      if (bootPercent) bootPercent.textContent = '100%';

      setTimeout(() => {
        bootVeil.classList.add('boot-hidden');
        document.body.classList.add('is-ready');
        const rule = document.getElementById('hdrRulePath');
        if (rule) rule.style.strokeDashoffset = '0';
      }, 180);
    } else {
      const pct = Math.floor(progress);
      bootFill.style.width = `${pct}%`;
      if (bootPercent) bootPercent.textContent = `${pct}%`;
    }
  }, interval);
}

// --- 1. Hero Atmospheric Embers & Volumetric Light Canvas ---
function initHeroCanvas() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let width = 0;
  let height = 0;
  let dpr = 1;
  let isActive = true;
  let particles = [];
  const particleCount = window.innerWidth < 768 ? 42 : 78;

  const mouse = {
    x: window.innerWidth / 2,
    y: window.innerHeight / 2,
    tx: window.innerWidth / 2,
    ty: window.innerHeight / 2
  };

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener('resize', resize, { passive: true });

  window.addEventListener('mousemove', (e) => {
    mouse.tx = e.clientX;
    mouse.ty = e.clientY;
  }, { passive: true });

  document.addEventListener('visibilitychange', () => {
    isActive = !document.hidden;
    if (isActive) requestAnimationFrame(render);
  });

  class Ember {
    constructor() {
      this.reset(true);
    }

    reset(initial = false) {
      this.x = Math.random() * width;
      this.y = initial ? Math.random() * height : height + 14;
      this.size = Math.random() * 2.1 + 0.55;
      this.speedY = Math.random() * 0.68 + 0.22;
      this.speedX = (Math.random() - 0.5) * 0.36;
      this.driftPhase = Math.random() * Math.PI * 2;
      this.opacity = Math.random() * 0.65 + 0.2;
      this.hue = Math.random() > 0.38 ? 0 : 35; // Crimson or Champagne Amber
      this.life = Math.random() * 260 + 120;
      this.age = 0;
    }

    update() {
      this.age++;
      this.driftPhase += 0.015;
      this.y -= this.speedY;
      this.x += this.speedX + Math.sin(this.driftPhase) * 0.18;

      const dx = this.x - mouse.x;
      const dy = this.y - mouse.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 170 && dist > 1) {
        const push = (1 - dist / 170) * 0.7;
        this.x += (dx / dist) * push;
        this.y += (dy / dist) * push;
      }

      if (this.y < -20 || this.age > this.life) {
        this.reset();
      }
    }

    draw() {
      const fade = Math.sin(Math.min(1, this.age / 25) * (Math.PI / 2)) *
                   Math.max(0, 1 - Math.max(0, (this.age - (this.life - 40)) / 40));
      const a = this.opacity * fade;
      if (a <= 0.01) return;

      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = this.hue === 0
        ? `rgba(255, 59, 63, ${a})`
        : `rgba(245, 165, 74, ${a * 0.9})`;
      ctx.shadowBlur = this.size * 5.5;
      ctx.shadowColor = this.hue === 0
        ? 'rgba(223, 29, 34, 0.85)'
        : 'rgba(245, 165, 74, 0.75)';
      ctx.fill();
    }
  }

  for (let i = 0; i < particleCount; i++) {
    particles.push(new Ember());
  }

  function render() {
    if (!isActive) return;

    mouse.x += (mouse.tx - mouse.x) * 0.05;
    mouse.y += (mouse.ty - mouse.y) * 0.05;

    ctx.clearRect(0, 0, width, height);

    // Subtle volumetric ambient light following cursor
    const cursorGlow = ctx.createRadialGradient(
      mouse.x, mouse.y, 10,
      mouse.x, mouse.y, Math.max(width, height) * 0.34
    );
    cursorGlow.addColorStop(0, 'rgba(223, 29, 34, 0.085)');
    cursorGlow.addColorStop(0.55, 'rgba(245, 165, 74, 0.025)');
    cursorGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = cursorGlow;
    ctx.fillRect(0, 0, width, height);

    // Only paint full embers when hero is visible on screen
    if (window.scrollY < window.innerHeight * 1.15) {
      for (const p of particles) {
        p.update();
        p.draw();
      }
      ctx.shadowBlur = 0;
    }

    requestAnimationFrame(render);
  }

  requestAnimationFrame(render);
}

// --- 2. Web Audio API Cinematic Synthesizer ---
class CinematicSoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.droneGain = null;
    this.droneOsc = null;
  }

  init() {
    if (this.ctx) return;
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    this.ctx = new AudioContext();
  }

  toggle() {
    this.init();
    if (!this.ctx) return false;
    if (this.ctx.state === 'suspended') this.ctx.resume();

    this.enabled = !this.enabled;
    if (this.enabled) {
      this.startAmbientDrone();
      this.playChime(440, 0.08, 0.22);
    } else {
      this.stopAmbientDrone();
    }
    return this.enabled;
  }

  startAmbientDrone() {
    if (!this.ctx || this.droneGain) return;
    try {
      const osc = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      this.droneGain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(55, this.ctx.currentTime);
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(55.4, this.ctx.currentTime);

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(135, this.ctx.currentTime);

      this.droneGain.gain.setValueAtTime(0, this.ctx.currentTime);
      this.droneGain.gain.linearRampToValueAtTime(0.04, this.ctx.currentTime + 2.5);

      osc.connect(filter);
      osc2.connect(filter);
      filter.connect(this.droneGain);
      this.droneGain.connect(this.ctx.destination);

      osc.start();
      osc2.start();
      this.droneOsc = [osc, osc2];
    } catch {
      // Ignore audio errors on restricted environments
    }
  }

  stopAmbientDrone() {
    if (this.droneGain && this.ctx) {
      this.droneGain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 0.65);
      const oscToStop = this.droneOsc;
      this.droneOsc = null;
      this.droneGain = null;
      setTimeout(() => {
        if (oscToStop) {
          oscToStop.forEach((o) => {
            try { o.stop(); } catch { /* noop */ }
          });
        }
      }, 700);
    }
  }

  playClick() {
    if (!this.enabled || !this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1180, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(320, this.ctx.currentTime + 0.032);
      gain.gain.setValueAtTime(0.022, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + 0.032);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.032);
    } catch { /* noop */ }
  }

  playChime(freq = 660, vol = 0.038, duration = 0.36) {
    if (!this.enabled || !this.ctx) return;
    try {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
      gain.gain.setValueAtTime(vol, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, this.ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + duration);
    } catch { /* noop */ }
  }
}

const audio = new CinematicSoundEngine();

function setupAudioControls() {
  const soundBtn = document.getElementById('soundToggle');
  const soundIcon = document.getElementById('soundIcon');
  if (!soundBtn || !soundIcon) return;

  soundBtn.addEventListener('click', () => {
    const isOn = audio.toggle();
    soundBtn.classList.toggle('is-active', isOn);
    soundBtn.setAttribute('aria-pressed', String(isOn));
    soundIcon.className = isOn ? 'fa-solid fa-volume-high' : 'fa-solid fa-volume-xmark';
  });

  document.querySelectorAll('a, button, .chrono-node, .tech-monolith-card').forEach((el) => {
    el.addEventListener('mouseenter', () => audio.playClick());
  });
}

// --- 3. Scroll Choreography (Progress, Header Glass, Parallax, Reveals) ---
function initScrollChoreography() {
  const hdr = document.getElementById('hdr');
  const progressBar = document.getElementById('scrollProgress');
  const heroStage = document.getElementById('heroStage');
  const heroComp = document.getElementById('heroComposition');
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function updateScrollEffects() {
    const y = window.scrollY;
    const vh = window.innerHeight || 1;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);

    if (hdr) hdr.classList.toggle('is-scrolled', y > 36);
    if (progressBar) {
      progressBar.style.width = `${Math.min(100, (y / maxScroll) * 100)}%`;
    }

    if (!prefersReduced && heroStage && heroComp) {
      const t = Math.min(1, y / vh);
      heroComp.style.transform = `translate3d(0, ${t * -46}px, 0) scale(${1 - t * 0.045})`;
      heroStage.style.opacity = `${Math.max(0.15, 1 - t * 0.9)}`;
    }
  }

  window.addEventListener('scroll', updateScrollEffects, { passive: true });
  updateScrollEffects();

  // Scroll-Reveal Observer
  const revealEls = document.querySelectorAll('.reveal');
  if (prefersReduced || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  // Stagger siblings gently inside grids
  document.querySelectorAll('.universe-grid .reveal, .projects-cinematic-grid .reveal').forEach((card, i) => {
    card.style.transitionDelay = `${Math.min((i % 4) * 40, 120)}ms`;
  });

  revealEls.forEach((el) => observer.observe(el));
}

// --- 4. Cursor Spotlights & 3D Perspective Tilt ---
function initSpotlightsAndTilt() {
  const isTouch = window.matchMedia('(hover: none)').matches;
  if (isTouch) return;

  // Tech monolith cards: 3D tilt + spotlight
  document.querySelectorAll('.tech-monolith-card[data-tilt]').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const cx = rect.width / 2;
      const cy = rect.height / 2;

      const rotX = ((y - cy) / cy) * -7;
      const rotY = ((x - cx) / cx) * 7;

      card.style.setProperty('--mx', `${x}px`);
      card.style.setProperty('--my', `${y}px`);
      card.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-4px) scale3d(1.018, 1.018, 1.018)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });

  // Project cards: radial cursor spotlight
  document.querySelectorAll('.proj-frame[data-spotlight]').forEach((card) => {
    card.addEventListener('mousemove', (e) => {
      const rect = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
      card.style.setProperty('--my', `${e.clientY - rect.top}px`);
    });
  });
}

// --- 5. Scene 03: Chrono Time Machine Engine ---
const CHRONO_YEARS = ['2024', '2025', '2026', '2027', '2028', '2029'];

const CHRONO_DATA = {
  '2024': {
    badge: 'FOUNDATIONAL ARCHITECTURE // 2024',
    title: 'Algorithmic Foundations & Low-Level Systems',
    body: 'Commenced intensive deep dive into computational systems, mastery of Python algorithmic paradigms, data structures, Linux system internals, and clean architectural design patterns. Laid the rigorous foundation for scalable cloud and AI systems.',
    chips: ['Python 3', 'Data Structures', 'Linux Internals', 'OOP Design']
  },
  '2025': {
    badge: 'CLOUD & SECURITY ADVANCEMENT // 2025',
    title: 'Cloud Infrastructure & BaseGuard Defense',
    body: 'Expanded focus into distributed cloud architecture and automated policy enforcement. Architected BaseGuard to vet IAM privileges and prevent security drift across containerized Docker workflows; actively contributed to open-source software.',
    chips: ['Cloud Architecture', 'BaseGuard', 'Docker Containers', 'IAM Governance']
  },
  '2026': {
    badge: 'NATIONAL RECOGNITION & APPLIED AI // 2026',
    title: 'National Science Award & Real-World AI Systems',
    body: 'Secured 2nd Position at National Science Day 2026 (Tech Sci Nova) with project Digital Rakshak alongside teammates Vaidehi Gupta and Shubham Kumar Singh. Engineered the Vero real-time digital content authenticity analyzer and satellite-guided KrishiAlert.',
    chips: ['National Award Winner', 'Vero AI Forensics', 'KrishiAlert Telemetry', 'PyTorch / OpenCV'],
    award: true
  },
  '2027': {
    badge: 'DISTRIBUTED INTELLIGENCE // 2027',
    title: 'Distributed Cloud Scale & Intelligent Systems',
    body: 'Expanding architectures toward high-throughput distributed microservices, multi-cloud resilience, and autonomous AI verification pipelines. Actively participating in national hackathons and developer summits.',
    chips: ['Distributed Computing', 'Autonomous Agents', 'Kubernetes Clusters', 'System Resilience']
  },
  '2028': {
    badge: 'ENTERPRISE ARCHITECTURE // 2028',
    title: 'Enterprise Systems & Research Innovation',
    body: 'Spearheading advanced cloud research and deep-tech prototypes with measurable societal and enterprise impact. Focusing on robust security pipelines and applied ML deployment across heterogeneous clouds.',
    chips: ['Enterprise Cloud', 'Research Papers', 'Security Audits', 'Scale Engineering']
  },
  '2029': {
    badge: 'GRADUATION & LEADERSHIP // 2029',
    title: 'B.Tech CSE Graduation & Future Trajectory',
    body: 'Completing B.Tech Computer Science & Engineering degree (2025–2029). Stepping into industry leadership as a seasoned Cloud Architect and AI/ML Engineer dedicated to building transformative digital products.',
    chips: ['B.Tech CSE Graduate', 'Cloud Leadership', 'Global Innovation', 'Production AI']
  }
};

function initChronoEngine() {
  const rail = document.getElementById('chronoRail');
  const railFill = document.getElementById('chronoRailFill');
  const prevBtn = document.getElementById('chronoPrev');
  const nextBtn = document.getElementById('chronoNext');
  const card = document.getElementById('chronoCard');
  const badgeEl = document.getElementById('chronoBadge');
  const titleEl = document.getElementById('chronoCardTitle');
  const bodyEl = document.getElementById('chronoCardBody');
  const metaEl = document.getElementById('chronoCardMeta');
  const watermarkEl = document.getElementById('chronoWatermark');
  const stepEl = document.getElementById('chronoStepCount');

  if (!rail || !card) return;

  const nodes = Array.from(rail.querySelectorAll('.chrono-node'));
  let activeIndex = 0;

  function setYearByIndex(idx, playSound = true) {
    if (idx < 0 || idx >= CHRONO_YEARS.length) return;
    activeIndex = idx;
    const year = CHRONO_YEARS[idx];
    const data = CHRONO_DATA[year];
    if (!data) return;

    const pct = (idx / (CHRONO_YEARS.length - 1)) * 100;
    if (railFill) railFill.style.width = `${pct}%`;

    nodes.forEach((n, i) => {
      const isActive = i === idx;
      n.classList.toggle('is-active', isActive);
      n.classList.toggle('is-passed', i < idx);
      n.setAttribute('aria-selected', String(isActive));
    });

    if (prevBtn) prevBtn.disabled = idx === 0;
    if (nextBtn) nextBtn.disabled = idx === CHRONO_YEARS.length - 1;

    if (playSound) audio.playChime(data.award ? 820 : 660 + idx * 35, 0.045, 0.34);

    card.style.opacity = '0.32';
    card.style.transform = 'translateY(10px)';

    setTimeout(() => {
      if (badgeEl) {
        badgeEl.innerHTML = `<i class="fa-solid ${data.award ? 'fa-trophy' : 'fa-clock-rotate-left'}"></i> <span>${data.badge}</span>`;
      }
      if (titleEl) titleEl.textContent = data.title;
      if (bodyEl) bodyEl.textContent = data.body;
      if (metaEl) metaEl.innerHTML = data.chips.map((c) => `<span class="chrono-chip">${c}</span>`).join('');
      if (watermarkEl) watermarkEl.textContent = year;
      if (stepEl) stepEl.textContent = `0${idx + 1} / 0${CHRONO_YEARS.length}`;
      card.classList.toggle('is-award-year', Boolean(data.award));

      card.style.opacity = '1';
      card.style.transform = 'translateY(0)';
    }, 145);
  }

  nodes.forEach((n, i) => {
    n.addEventListener('click', () => setYearByIndex(i));
  });

  if (prevBtn) prevBtn.addEventListener('click', () => setYearByIndex(activeIndex - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => setYearByIndex(activeIndex + 1));

  // Keyboard arrows when chrono section is in view
  const chronoSec = document.getElementById('chrono');
  window.addEventListener('keydown', (e) => {
    if (!chronoSec) return;
    const tag = (e.target && e.target.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    const rect = chronoSec.getBoundingClientRect();
    const inView = rect.top < window.innerHeight * 0.65 && rect.bottom > window.innerHeight * 0.35;
    if (!inView) return;

    if (e.key === 'ArrowRight') setYearByIndex(activeIndex + 1);
    if (e.key === 'ArrowLeft') setYearByIndex(activeIndex - 1);
  });

  // Set initial state
  setYearByIndex(0, false);
}

// --- 6. Modals, Bookshelf Lightbox & Vero Forensics Simulator ---
const VERO_AUTH_WORDS = new Set([
  'confirmed', 'official', 'verified', 'authentic', 'valid', 'satellite', 'sensors',
  'krishialert', 'equipment', 'dispatch', 'audit', 'genuine', 'human', 'session',
  'reduction', 'secure', 'ground', 'precision', 'balance', 'approved', 'report', 'telemetry'
]);

const VERO_SYNTH_WORDS = new Set([
  'fake', 'synthetic', 'leak', 'deepfake', 'generated', 'urgent', 'crashed',
  'artifacts', 'manipulated', 'hallucination', 'anomaly', 'spoofed', 'altered',
  'tampered', 'glitch', 'bot', 'unauthorized', 'clone'
]);

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, (ch) => (
    { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]
  ));
}

function initModals() {
  let lastTrigger = null;

  function openModal(modal) {
    if (!modal) return;
    lastTrigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    modal.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    const closeBtn = modal.querySelector('.modal-close-btn');
    if (closeBtn) closeBtn.focus();
    audio.playChime(520, 0.04, 0.28);
  }

  function closeModal(modal) {
    if (!modal || !modal.classList.contains('is-open')) return;
    modal.classList.remove('is-open');
    document.body.style.overflow = '';
    if (lastTrigger) {
      lastTrigger.focus();
      lastTrigger = null;
    }
  }

  // Certificate Modal
  const certModal = document.getElementById('certModal');
  document.getElementById('viewCertBtn')?.addEventListener('click', () => openModal(certModal));
  document.getElementById('closeCertBtn')?.addEventListener('click', () => closeModal(certModal));
  document.getElementById('certModalBackdrop')?.addEventListener('click', () => closeModal(certModal));

  // Bookshelf Lightbox Modal
  const bookshelfModal = document.getElementById('bookshelfModal');
  document.getElementById('bookshelfModalTrigger')?.addEventListener('click', () => openModal(bookshelfModal));
  document.getElementById('closeBookshelfBtn')?.addEventListener('click', () => closeModal(bookshelfModal));
  document.getElementById('bookshelfModalBackdrop')?.addEventListener('click', () => closeModal(bookshelfModal));

  // Vero Forensics Simulator Modal
  const veroModal = document.getElementById('veroModal');
  const veroInput = document.getElementById('veroInput');
  const runVeroScanBtn = document.getElementById('runVeroScanBtn');
  const veroVerdict = document.getElementById('veroVerdict');
  const veroConfidence = document.getElementById('veroConfidence');
  const veroMeterFill = document.getElementById('veroMeterFill');
  const veroTokens = document.getElementById('veroTokens');
  const veroSummary = document.getElementById('veroSummary');
  const presetChips = document.querySelectorAll('.vero-preset-chip');

  function runVeroAnalysis(instant = false) {
    if (!veroInput) return;
    const raw = veroInput.value.trim();
    if (!raw) return;

    const execute = () => {
      const words = raw.toLowerCase().match(/\b[a-z0-9_-]+\b/g) || [];
      let authScore = 0;
      let synthScore = 0;

      words.forEach((w) => {
        if (VERO_AUTH_WORDS.has(w)) authScore += 1.6;
        if (VERO_SYNTH_WORDS.has(w)) synthScore += 2.0;
      });

      const expAuth = Math.exp(0.2 + authScore);
      const expSynth = Math.exp(0.2 + synthScore);
      const expNeu = Math.exp(authScore === 0 && synthScore === 0 ? 2.4 : 0.45);
      const sum = expAuth + expSynth + expNeu;

      const pAuth = (expAuth / sum) * 100;
      const pSynth = (expSynth / sum) * 100;
      const pNeu = (expNeu / sum) * 100;

      // Render attention tokens
      if (veroTokens) {
        const displayWords = raw.split(/\s+/).slice(0, 14);
        veroTokens.innerHTML = displayWords.map((word) => {
          const clean = word.toLowerCase().replace(/[^a-z0-9_-]/g, '');
          const isSynth = VERO_SYNTH_WORDS.has(clean);
          const isAuth = VERO_AUTH_WORDS.has(clean);
          const cls = isSynth ? 'is-flagged' : isAuth ? 'is-hot' : '';
          const weight = (isSynth || isAuth ? 0.78 + (clean.length % 19) * 0.01 : 0.14 + (clean.length % 14) * 0.02).toFixed(2);
          return `<span class="vero-token-pill ${cls}">${escapeHtml(word)} <span class="vero-token-score">${weight}</span></span>`;
        }).join('');
      }

      if (veroMeterFill) veroMeterFill.classList.remove('is-warn', 'is-neu');
      if (veroVerdict) veroVerdict.classList.remove('vero-verdict--ok', 'vero-verdict--warn', 'vero-verdict--neu');

      if (pSynth > pAuth && pSynth >= pNeu) {
        const conf = Math.min(99.2, Math.max(62, pSynth)).toFixed(1);
        veroVerdict.textContent = 'SYNTHETIC ARTIFACT DETECTED';
        veroVerdict.classList.add('vero-verdict--warn');
        veroConfidence.textContent = `${conf}%`;
        veroMeterFill.style.width = `${conf}%`;
        veroMeterFill.classList.add('is-warn');
        veroSummary.textContent = 'Elevated burst anomalies and synthetic trigger tokens detected across the semantic attention layer.';
      } else if (pAuth >= pSynth && pAuth >= pNeu) {
        const conf = Math.min(99.4, Math.max(68, pAuth)).toFixed(1);
        veroVerdict.textContent = 'AUTHENTIC & VERIFIED';
        veroVerdict.classList.add('vero-verdict--ok');
        veroConfidence.textContent = `${conf}%`;
        veroMeterFill.style.width = `${conf}%`;
        veroSummary.textContent = 'Latent token density matches grounded telemetry and organic human linguistic patterns.';
      } else {
        const conf = Math.min(94.0, Math.max(55, pNeu)).toFixed(1);
        veroVerdict.textContent = 'NEUTRAL / UNVERIFIED CONTEXT';
        veroVerdict.classList.add('vero-verdict--neu');
        veroConfidence.textContent = `${conf}%`;
        veroMeterFill.style.width = `${conf}%`;
        veroMeterFill.classList.add('is-neu');
        veroSummary.textContent = 'No strong synthetic or verified-source markers identified. Additional context recommended.';
      }
    };

    if (instant) {
      execute();
      return;
    }

    audio.playChime(860, 0.045, 0.2);
    if (runVeroScanBtn) {
      runVeroScanBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Analyzing Latent Tokens...';
      runVeroScanBtn.disabled = true;
    }

    setTimeout(() => {
      execute();
      if (runVeroScanBtn) {
        runVeroScanBtn.innerHTML = '<i class="fa-solid fa-bolt"></i> Run Forensic Scan';
        runVeroScanBtn.disabled = false;
      }
    }, 480);
  }

  document.getElementById('openVeroDemo')?.addEventListener('click', () => {
    openModal(veroModal);
    runVeroAnalysis(true);
  });
  document.getElementById('closeVeroBtn')?.addEventListener('click', () => closeModal(veroModal));
  document.getElementById('veroModalBackdrop')?.addEventListener('click', () => closeModal(veroModal));
  runVeroScanBtn?.addEventListener('click', () => runVeroAnalysis(false));

  presetChips.forEach((chip) => {
    chip.addEventListener('click', () => {
      presetChips.forEach((c) => c.classList.remove('is-active'));
      chip.classList.add('is-active');
      if (veroInput) veroInput.value = chip.dataset.sample || '';
      runVeroAnalysis(false);
    });
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal(certModal);
      closeModal(bookshelfModal);
      closeModal(veroModal);
    }
  });
}

// --- 7. Copy Email Toast & Navigation Spy ---
function showToast(message) {
  const toast = document.getElementById('toastBanner');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => {
    toast.classList.remove('is-visible');
  }, 2600);
}

function initCopyEmail() {
  const btn = document.getElementById('copyEmailBtn');
  if (!btn) return;
  const email = 'himanshu931588@gmail.com';

  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(email);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = email;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    audio.playChime(780, 0.04, 0.25);
    showToast(`Copied to clipboard: ${email}`);
  });
}

function initBackToTop() {
  const btn = document.getElementById('backToTop');
  if (!btn) return;

  const toggle = () => {
    btn.classList.toggle('is-visible', window.scrollY > window.innerHeight * 0.65);
  };

  window.addEventListener('scroll', toggle, { passive: true });
  toggle();

  btn.addEventListener('click', () => {
    audio.playChime(580, 0.035, 0.22);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

function initNavigation() {
  const burgerBtn = document.getElementById('burgerBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');

  if (burgerBtn && mobileDrawer) {
    burgerBtn.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.toggle('is-open');
      burgerBtn.setAttribute('aria-expanded', String(isOpen));
      audio.playClick();
    });

    mobileLinks.forEach((link) => {
      link.addEventListener('click', () => {
        mobileDrawer.classList.remove('is-open');
        burgerBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  const spyTargets = ['universe', 'chrono', 'projects', 'story', 'fin']
    .map((id) => document.getElementById(id))
    .filter(Boolean);
  const sceneIndexMap = {
    heroStage: '01/06',
    universe: '02/06',
    chrono: '03/06',
    projects: '04/06',
    story: '05/06',
    fin: '06/06'
  };
  const sceneCounter = document.getElementById('sceneCounter');
  const navLinks = document.querySelectorAll('.hdr__nav a');

  function updateActiveLink() {
    let current = 'heroStage';
    const triggerY = window.innerHeight * 0.38;

    spyTargets.forEach((sec) => {
      const rect = sec.getBoundingClientRect();
      if (rect.top <= triggerY) {
        current = sec.id;
      }
    });

    if (sceneCounter && sceneIndexMap[current]) {
      sceneCounter.textContent = sceneIndexMap[current];
    }

    navLinks.forEach((a) => {
      a.classList.toggle('is-active', a.getAttribute('href') === `#${current}`);
    });
  }

  window.addEventListener('scroll', updateActiveLink, { passive: true });
  updateActiveLink();
}

// --- Initialize App ---
document.addEventListener('DOMContentLoaded', () => {
  initBootSequence();
  initHeroCanvas();
  setupAudioControls();
  initScrollChoreography();
  initSpotlightsAndTilt();
  initChronoEngine();
  initModals();
  initCopyEmail();
  initBackToTop();
  initNavigation();
});
