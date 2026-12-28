/**
 * HIMANSHU MISHRA — CINEMATIC PORTFOLIO ENGINE
 * Architecture:
 * 0. Boot & Readiness Preloader
 * 1. Hero Atmospheric Embers Canvas (Sprite-Cached, DPR-Aware, Viewport-Paused)
 * 2. Web Audio API Cinematic Synthesizer (Race-Safe)
 * 3. Scene 02: 3D Perspective Tilt + Cursor Spotlight + Synaptic Canvas
 * 4. Scene 03: Chrono Time Machine Engine (2024–2029, Keyboard Accessible)
 * 5. Scene 04 & 05: Accessible Modal System + Vero Simulator + Copy Email
 * 6. Scroll Progress, Hero Parallax, Scroll-Reveal & Scroll-Spy Navigation
 */

import { AIPlayground } from './playground.js';
import { NeuralCanvas } from './neural-canvas.js';

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// --- 0. Minimalist Boot & Readiness Preloader ---
function initBootSequence() {
  const bootVeil = document.getElementById('bootVeil');
  const bootFill = document.getElementById('bootFill');
  const bootPercent = document.getElementById('bootPercent');

  const finishBoot = () => {
    document.body.classList.add('is-ready');
    if (bootVeil) {
      bootVeil.classList.add('boot-hidden');
    }
  };

  if (!bootVeil || !bootFill || prefersReducedMotion) {
    finishBoot();
    return;
  }

  let pageLoaded = document.readyState === 'complete';
  window.addEventListener('load', () => {
    pageLoaded = true;
  }, { once: true });

  const start = performance.now();
  const minDuration = 360;
  const maxDuration = 950;

  function tick(now) {
    const elapsed = now - start;
    const targetProgress = Math.min(100, (elapsed / minDuration) * 100);
    const displayProgress = pageLoaded || elapsed >= maxDuration
      ? targetProgress
      : Math.min(92, targetProgress);

    const rounded = Math.floor(displayProgress);
    bootFill.style.width = `${rounded}%`;
    if (bootPercent) bootPercent.textContent = `${rounded}%`;

    if (displayProgress >= 100) {
      setTimeout(finishBoot, 140);
      return;
    }

    requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

// --- 1. Hero Atmospheric Embers Canvas (Sprite-Cached for 60fps) ---
function createEmberSprite(rgb, glowRgb) {
  const size = 48;
  const off = document.createElement('canvas');
  off.width = size;
  off.height = size;
  const c = off.getContext('2d');
  const half = size / 2;

  const grad = c.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, `rgba(${rgb}, 1)`);
  grad.addColorStop(0.28, `rgba(${glowRgb}, 0.65)`);
  grad.addColorStop(1, `rgba(${glowRgb}, 0)`);

  c.fillStyle = grad;
  c.beginPath();
  c.arc(half, half, half, 0, Math.PI * 2);
  c.fill();
  return off;
}

function initHeroCanvas() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const crimsonSprite = createEmberSprite('255, 110, 90', '222, 27, 28');
  const amberSprite = createEmberSprite('255, 220, 150', '255, 160, 60');

  let width = 0;
  let height = 0;
  let bgGradient = null;
  let rafId = null;
  let resizeTimer = null;
  let isTabActive = !document.hidden;
  let isHeroVisible = true;

  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };

  function buildGradient() {
    bgGradient = ctx.createRadialGradient(
      width * 0.5,
      height * 0.46,
      20,
      width * 0.5,
      height * 0.46,
      Math.max(width, height) * 0.52
    );
    bgGradient.addColorStop(0, 'rgba(222, 27, 28, 0.2)');
    bgGradient.addColorStop(0.45, 'rgba(18, 10, 12, 0.55)');
    bgGradient.addColorStop(1, 'rgba(0, 0, 0, 0.96)');
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    if (mouse.tx === 0 && mouse.ty === 0) {
      mouse.x = mouse.tx = width / 2;
      mouse.y = mouse.ty = height / 2;
    }

    buildGradient();
  }

  class Ember {
    constructor() {
      this.reset(true);
    }

    reset(initial = false) {
      this.x = Math.random() * width;
      this.y = initial ? Math.random() * height : height + 12;
      this.size = Math.random() * 2.2 + 0.8;
      this.spriteSize = this.size * 10;
      this.speedY = Math.random() * 0.65 + 0.22;
      this.speedX = (Math.random() - 0.5) * 0.35;
      this.opacity = Math.random() * 0.68 + 0.24;
      this.isCrimson = Math.random() > 0.38;
      this.life = Math.random() * 220 + 120;
      this.age = 0;
    }

    update() {
      this.age++;
      this.y -= this.speedY;
      this.x += this.speedX;

      const dx = this.x - mouse.x;
      const dy = this.y - mouse.y;
      const distSq = dx * dx + dy * dy;
      if (distSq < 180 * 180 && distSq > 1) {
        const dist = Math.sqrt(distSq);
        this.x += (dx / dist) * 0.55;
        this.y += (dy / dist) * 0.55;
      }

      if (this.y < -24 || this.age > this.life) {
        this.reset();
      }
    }

    draw() {
      const sprite = this.isCrimson ? crimsonSprite : amberSprite;
      const lifeFade = Math.min(1, this.age / 25, (this.life - this.age) / 35);
      ctx.globalAlpha = Math.max(0, this.opacity * lifeFade);
      const half = this.spriteSize / 2;
      ctx.drawImage(sprite, this.x - half, this.y - half, this.spriteSize, this.spriteSize);
    }
  }

  resize();
  const particleCount = width < 768 ? 42 : 70;
  const particles = Array.from({ length: particleCount }, () => new Ember());

  function drawFrame() {
    mouse.x += (mouse.tx - mouse.x) * 0.06;
    mouse.y += (mouse.ty - mouse.y) * 0.06;

    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, width, height);

    for (const p of particles) {
      if (!prefersReducedMotion) p.update();
      p.draw();
    }
    ctx.globalAlpha = 1;
  }

  function render() {
    if (!isTabActive || !isHeroVisible || prefersReducedMotion) {
      rafId = null;
      return;
    }
    drawFrame();
    rafId = requestAnimationFrame(render);
  }

  function syncLoop() {
    if (prefersReducedMotion) return;
    if (isTabActive && isHeroVisible) {
      if (!rafId) rafId = requestAnimationFrame(render);
    } else if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      resize();
      if (prefersReducedMotion || !isHeroVisible) drawFrame();
    }, 150);
  }, { passive: true });

  window.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    mouse.tx = e.clientX;
    mouse.ty = e.clientY;
  }, { passive: true });

  document.addEventListener('visibilitychange', () => {
    isTabActive = !document.hidden;
    syncLoop();
  });

  drawFrame();
  if (!prefersReducedMotion) {
    rafId = requestAnimationFrame(render);
  }

  return {
    setHeroVisibility(visible) {
      isHeroVisible = visible;
      syncLoop();
    }
  };
}

// --- 2. Web Audio API Cinematic Synthesizer (Race-Safe) ---
class CinematicSoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = false;
    this.droneGain = null;
    this.droneOsc = null;
    this.droneStopTimer = null;
  }

  init() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
  }

  toggle() {
    this.init();
    if (!this.ctx) return false;

    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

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
    if (!this.ctx) return;
    clearTimeout(this.droneStopTimer);

    if (this.droneGain) {
      const now = this.ctx.currentTime;
      this.droneGain.gain.cancelScheduledValues(now);
      this.droneGain.gain.setTargetAtTime(0.04, now, 0.5);
      return;
    }

    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const osc2 = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(55, now);
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(55.5, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(140, now);

      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.04, now + 2.4);

      osc.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start();
      osc2.start();
      this.droneOsc = [osc, osc2];
      this.droneGain = gain;
    } catch {
      // Gracefully ignore blocked autoplay / audio context errors
    }
  }

  stopAmbientDrone() {
    if (!this.droneGain || !this.ctx) return;
    const now = this.ctx.currentTime;
    const gainToStop = this.droneGain;
    const oscsToStop = this.droneOsc;

    gainToStop.gain.cancelScheduledValues(now);
    gainToStop.gain.setValueAtTime(gainToStop.gain.value, now);
    gainToStop.gain.linearRampToValueAtTime(0, now + 0.65);

    clearTimeout(this.droneStopTimer);
    this.droneStopTimer = setTimeout(() => {
      if (this.enabled) return;
      if (oscsToStop) {
        oscsToStop.forEach((o) => {
          try { o.stop(); } catch { /* already stopped */ }
        });
      }
      if (this.droneGain === gainToStop) {
        this.droneGain = null;
        this.droneOsc = null;
      }
    }, 750);
  }

  playClick() {
    if (!this.enabled || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1200, now);
      osc.frequency.exponentialRampToValueAtTime(300, now + 0.035);

      gain.gain.setValueAtTime(0.022, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.035);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + 0.04);
    } catch {
      // ignore transient audio errors
    }
  }

  playChime(freq = 660, vol = 0.04, duration = 0.35) {
    if (!this.enabled || !this.ctx) return;
    try {
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(vol, now);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    } catch {
      // ignore transient audio errors
    }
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

  if (window.matchMedia('(pointer: fine)').matches) {
    document.addEventListener('pointerenter', (e) => {
      if (e.target instanceof Element && e.target.matches('a, button, .tech-monolith-card')) {
        audio.playClick();
      }
    }, true);
  }
}

// --- 3. Scene 02: 3D Perspective Tilt + Cursor Spotlight ---
function init3DTilt() {
  if (prefersReducedMotion || !window.matchMedia('(pointer: fine)').matches) return;

  const cards = document.querySelectorAll('.tech-monolith-card[data-tilt]');
  cards.forEach((card) => {
    card.addEventListener('pointerenter', () => {
      card.classList.add('is-tilting');
    });

    card.addEventListener('pointermove', (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const cx = rect.width / 2;
      const cy = rect.height / 2;

      const rotX = ((y - cy) / cy) * -7.5;
      const rotY = ((x - cx) / cx) * 7.5;

      card.style.setProperty('--mx', `${x.toFixed(1)}px`);
      card.style.setProperty('--my', `${y.toFixed(1)}px`);
      card.style.transform = `perspective(850px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translateY(-4px)`;
    });

    card.addEventListener('pointerleave', () => {
      card.classList.remove('is-tilting');
      card.style.transform = '';
    });
  });
}

// --- 4. Scene 03: Chrono Time Machine Engine ---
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
    body: 'Secured 2nd Position at National Science Day 2026 (Tech Sci Nova) with project Digital Rakshak alongside team members Vaidehi Gupta and Shubham Kumar Singh. Engineered the Vero real-time digital content authenticity analyzer and satellite-guided KrishiAlert.',
    chips: ['National Award Winner', 'Vero AI Forensics', 'KrishiAlert Telemetry', 'PyTorch / OpenCV']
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
  const progressBar = document.getElementById('chronoRailProgress');
  const card = document.getElementById('chronoCard');
  const badgeEl = document.getElementById('chronoBadge');
  const titleEl = document.getElementById('chronoCardTitle');
  const bodyEl = document.getElementById('chronoCardBody');
  const metaEl = document.getElementById('chronoCardMeta');

  if (!rail || !card || !badgeEl || !titleEl || !bodyEl || !metaEl) return;

  const nodes = Array.from(rail.querySelectorAll('.chrono-node'));
  let switchTimer = null;

  function updateProgress(index) {
    if (!progressBar || nodes.length <= 1) return;
    const ratio = index / (nodes.length - 1);
    progressBar.style.transform = `translateY(-50%) scaleX(${ratio})`;
  }

  function setYear(year, shouldFocus = false) {
    const data = CHRONO_DATA[year];
    if (!data) return;

    const activeIdx = nodes.findIndex((n) => n.dataset.year === year);
    nodes.forEach((n, idx) => {
      const isActive = idx === activeIdx;
      n.classList.toggle('is-active', isActive);
      n.setAttribute('aria-selected', String(isActive));
      n.tabIndex = isActive ? 0 : -1;
      if (isActive && shouldFocus) n.focus();
    });

    updateProgress(Math.max(0, activeIdx));
    audio.playChime(720 + Math.max(0, activeIdx) * 35, 0.04, 0.28);

    card.classList.add('is-switching');
    clearTimeout(switchTimer);
    switchTimer = setTimeout(() => {
      const icon = document.createElement('i');
      icon.className = 'fa-solid fa-clock-rotate-left';
      icon.setAttribute('aria-hidden', 'true');
      const label = document.createElement('span');
      label.textContent = data.badge;
      badgeEl.replaceChildren(icon, document.createTextNode(' '), label);

      titleEl.textContent = data.title;
      bodyEl.textContent = data.body;

      const chips = data.chips.map((text) => {
        const chip = document.createElement('span');
        chip.className = 'chrono-chip';
        chip.textContent = text;
        return chip;
      });
      metaEl.replaceChildren(...chips);

      card.classList.remove('is-switching');
    }, 150);
  }

  nodes.forEach((node, idx) => {
    node.tabIndex = node.classList.contains('is-active') ? 0 : -1;

    node.addEventListener('click', () => {
      setYear(node.dataset.year);
    });

    node.addEventListener('keydown', (e) => {
      let nextIdx = -1;
      if (e.key === 'ArrowRight') nextIdx = (idx + 1) % nodes.length;
      else if (e.key === 'ArrowLeft') nextIdx = (idx - 1 + nodes.length) % nodes.length;
      else if (e.key === 'Home') nextIdx = 0;
      else if (e.key === 'End') nextIdx = nodes.length - 1;

      if (nextIdx >= 0) {
        e.preventDefault();
        setYear(nodes[nextIdx].dataset.year, true);
      }
    });
  });

  updateProgress(0);
}

// --- 5. Accessible Modal Manager ---
function initModals() {
  const FOCUSABLE = 'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';
  let activeModal = null;
  let lastFocused = null;

  function openModal(modal, trigger) {
    if (!modal) return;
    if (activeModal) closeModal(activeModal, false);

    lastFocused = trigger || document.activeElement;
    activeModal = modal;
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    audio.playChime(520, 0.04, 0.25);

    const focusTarget = modal.querySelector('.modal-close-btn') || modal.querySelector(FOCUSABLE);
    if (focusTarget) {
      requestAnimationFrame(() => focusTarget.focus());
    }
  }

  function closeModal(modal, restoreFocus = true) {
    if (!modal) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (activeModal === modal) activeModal = null;

    if (restoreFocus && lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
      lastFocused = null;
    }
  }

  const bindings = [
    { triggerId: 'viewCertBtn', modalId: 'certModal' },
    { triggerId: 'bookshelfModalTrigger', modalId: 'bookshelfModal' },
    { triggerId: 'openVeroDemo', modalId: 'veroModal' }
  ];

  bindings.forEach(({ triggerId, modalId }) => {
    const trigger = document.getElementById(triggerId);
    const modal = document.getElementById(modalId);
    if (trigger && modal) {
      trigger.addEventListener('click', () => openModal(modal, trigger));
    }
  });

  document.querySelectorAll('.cinematic-modal').forEach((modal) => {
    modal.querySelectorAll('[data-close-modal]').forEach((closer) => {
      closer.addEventListener('click', () => closeModal(modal));
    });
  });

  document.addEventListener('keydown', (e) => {
    if (!activeModal) return;

    if (e.key === 'Escape') {
      e.preventDefault();
      closeModal(activeModal);
      return;
    }

    if (e.key === 'Tab') {
      const items = Array.from(activeModal.querySelectorAll(FOCUSABLE))
        .filter((el) => el.offsetParent !== null);
      if (items.length === 0) return;

      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });
}

// --- 5b. One-Click Email Copy ---
function initCopyEmail() {
  const btn = document.getElementById('copyEmailBtn');
  const label = document.getElementById('copyEmailLabel');
  if (!btn || !label) return;

  let resetTimer = null;

  btn.addEventListener('click', async () => {
    const email = btn.dataset.email || 'himanshu931588@gmail.com';
    let copied = false;

    try {
      await navigator.clipboard.writeText(email);
      copied = true;
    } catch {
      const helper = document.createElement('textarea');
      helper.value = email;
      helper.setAttribute('readonly', '');
      helper.style.position = 'fixed';
      helper.style.opacity = '0';
      document.body.appendChild(helper);
      helper.select();
      try {
        copied = document.execCommand('copy');
      } catch {
        copied = false;
      }
      document.body.removeChild(helper);
    }

    if (copied) {
      btn.classList.add('is-copied');
      label.textContent = 'Email Copied';
      const icon = btn.querySelector('i');
      if (icon) icon.className = 'fa-solid fa-check';
      audio.playChime(880, 0.04, 0.2);
    } else {
      label.textContent = email;
    }

    clearTimeout(resetTimer);
    resetTimer = setTimeout(() => {
      btn.classList.remove('is-copied');
      label.textContent = 'Copy Email';
      const icon = btn.querySelector('i');
      if (icon) icon.className = 'fa-regular fa-copy';
    }, 2200);
  });
}

// --- 6. Navigation, Mobile Drawer, Scroll Progress & Hero Parallax ---
function initNavigation(heroController) {
  const hdr = document.getElementById('hdr');
  const heroStage = document.getElementById('heroStage');
  const progressBar = document.getElementById('scrollProgress');
  const burgerBtn = document.getElementById('burgerBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const mobileLinks = document.querySelectorAll('.mobile-nav-link');
  const desktopLinks = document.querySelectorAll('.hdr__nav a');

  function setDrawerOpen(open) {
    if (!burgerBtn || !mobileDrawer) return;
    mobileDrawer.classList.toggle('is-open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    burgerBtn.setAttribute('aria-expanded', String(open));
  }

  if (burgerBtn && mobileDrawer) {
    burgerBtn.addEventListener('click', () => {
      setDrawerOpen(!mobileDrawer.classList.contains('is-open'));
      audio.playClick();
    });

    mobileLinks.forEach((link) => {
      link.addEventListener('click', () => setDrawerOpen(false));
    });

    document.addEventListener('click', (e) => {
      if (
        mobileDrawer.classList.contains('is-open') &&
        !mobileDrawer.contains(e.target) &&
        !burgerBtn.contains(e.target)
      ) {
        setDrawerOpen(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
        setDrawerOpen(false);
        burgerBtn.focus();
      }
    });
  }

  function setActiveLink(id) {
    desktopLinks.forEach((a) => {
      a.classList.toggle('is-active', a.getAttribute('href') === `#${id}`);
    });
    mobileLinks.forEach((a) => {
      a.classList.toggle('is-active', a.getAttribute('href') === `#${id}`);
    });
  }

  // Smooth rAF-throttled scroll handler for header, progress bar, and hero recede
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;

    requestAnimationFrame(() => {
      const y = window.scrollY;
      const vh = window.innerHeight || 1;
      const docHeight = Math.max(1, document.documentElement.scrollHeight - vh);
      const scrollRatio = Math.max(0, Math.min(1, y / docHeight));

      if (hdr) hdr.classList.toggle('is-scrolled', y > 24);
      if (progressBar) progressBar.style.transform = `scaleX(${scrollRatio.toFixed(4)})`;

      const heroVisible = y < vh * 1.08;
      if (heroController) heroController.setHeroVisibility(heroVisible);

      if (heroStage && !prefersReducedMotion) {
        const heroProgress = Math.max(0, Math.min(1, y / vh));
        heroStage.style.opacity = String((1 - heroProgress * 0.72).toFixed(3));
        heroStage.style.transform = `scale(${(1 - heroProgress * 0.045).toFixed(4)})`;
      }

      if (y < vh * 0.45) {
        setActiveLink('top');
      } else if (y + vh >= document.documentElement.scrollHeight - 40) {
        setActiveLink('fin');
      }

      ticking = false;
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Zero-thrash IntersectionObserver for scroll-spy nav highlighting
  const trackedSections = document.querySelectorAll('#universe, #chrono, #projects, #story, #fin');
  if ('IntersectionObserver' in window && trackedSections.length > 0) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        if (window.scrollY < (window.innerHeight || 1) * 0.45) return;
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) {
          setActiveLink(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -45% 0px', threshold: [0.1, 0.35, 0.6] }
    );
    trackedSections.forEach((sec) => spyObserver.observe(sec));
  }
}

// --- 7. Staggered Scroll-Reveal Choreography ---
function initScrollReveal() {
  const targets = document.querySelectorAll('[data-reveal]');
  if (targets.length === 0) return;

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    targets.forEach((el) => el.classList.add('is-revealed'));
    return;
  }

  // Assign subtle stagger delays for sibling cards inside grids
  document.querySelectorAll('.universe-grid, .projects-cinematic-grid').forEach((grid) => {
    grid.querySelectorAll('[data-reveal]').forEach((card, idx) => {
      card.style.setProperty('--reveal-delay', `${Math.min(idx * 55, 330)}ms`);
    });
  });

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  targets.forEach((el) => observer.observe(el));
}

// --- Initialize App ---
document.addEventListener('DOMContentLoaded', () => {
  initBootSequence();
  const heroController = initHeroCanvas();
  setupAudioControls();
  init3DTilt();
  initChronoEngine();
  initModals();
  initCopyEmail();
  initNavigation(heroController);
  initScrollReveal();

  new AIPlayground();
  new NeuralCanvas('neural-canvas');
});
