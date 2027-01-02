/**
 * Neural Network / Synaptic Constellation Canvas
 * Subtle, viewport-aware background visualization for Scene 02 (The Technical Universe).
 * Automatically pauses when off-screen or when the tab is hidden.
 */

export class NeuralCanvas {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    if (!this.canvas) return;

    this.ctx = this.canvas.getContext('2d');
    if (!this.ctx) return;

    this.container = this.canvas.parentElement || document.body;
    this.particles = [];
    this.mouse = { x: null, y: null, radius: 150 };
    this.isTabActive = !document.hidden;
    this.isInView = false;
    this.prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.animationFrameId = null;
    this.resizeTimer = null;

    this.maxDistance = 140;
    this.baseParticleCount = 52;
    this.width = 0;
    this.height = 0;

    this.init();
  }

  init() {
    this.resize();
    this.bindEvents();
    this.drawFrame();

    if (!this.prefersReducedMotion && 'IntersectionObserver' in window) {
      this.observer = new IntersectionObserver(
        (entries) => {
          this.isInView = entries[0]?.isIntersecting ?? false;
          this.syncLoop();
        },
        { rootMargin: '120px 0px' }
      );
      this.observer.observe(this.container);
    }
  }

  resize() {
    const rect = this.container.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = Math.max(1, rect.width);
    this.height = Math.max(1, rect.height);

    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    this.canvas.style.width = `${this.width}px`;
    this.canvas.style.height = `${this.height}px`;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const screenArea = (this.width * this.height) / (1920 * 1080);
    const count = Math.round(this.baseParticleCount * Math.max(0.45, Math.min(1.25, screenArea)));

    if (this.particles.length === 0 || Math.abs(this.particles.length - count) > 12) {
      this.createParticles(count);
    }
  }

  createParticles(count = this.baseParticleCount) {
    this.particles = Array.from({ length: count }, () => ({
      x: Math.random() * this.width,
      y: Math.random() * this.height,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      radius: Math.random() * 1.6 + 1.1,
      isHub: Math.random() > 0.82
    }));
  }

  bindEvents() {
    window.addEventListener('resize', () => {
      clearTimeout(this.resizeTimer);
      this.resizeTimer = setTimeout(() => {
        this.resize();
        if (this.prefersReducedMotion || !this.isInView) {
          this.drawFrame();
        }
      }, 160);
    }, { passive: true });

    this.container.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const rect = this.container.getBoundingClientRect();
      this.mouse.x = e.clientX - rect.left;
      this.mouse.y = e.clientY - rect.top;
    }, { passive: true });

    this.container.addEventListener('pointerleave', () => {
      this.mouse.x = null;
      this.mouse.y = null;
    });

    document.addEventListener('visibilitychange', () => {
      this.isTabActive = !document.hidden;
      this.syncLoop();
    });
  }

  syncLoop() {
    if (this.prefersReducedMotion) return;
    if (this.isTabActive && this.isInView) {
      if (!this.animationFrameId) {
        this.animate();
      }
    } else if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  drawFrame() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.width, this.height);

    const len = this.particles.length;
    for (let i = 0; i < len; i++) {
      const p = this.particles[i];

      if (!this.prefersReducedMotion) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0 || p.x > this.width) p.vx *= -1;
        if (p.y < 0 || p.y > this.height) p.vy *= -1;
      }

      if (this.mouse.x !== null && this.mouse.y !== null) {
        const dx = p.x - this.mouse.x;
        const dy = p.y - this.mouse.y;
        const dist = Math.hypot(dx, dy);

        if (dist < this.mouse.radius) {
          const force = (1 - dist / this.mouse.radius) * 0.025;
          p.x += dx * force;
          p.y += dy * force;

          ctx.strokeStyle = `rgba(222, 27, 28, ${(1 - dist / this.mouse.radius) * 0.55})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(this.mouse.x, this.mouse.y);
          ctx.stroke();
        }
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.isHub ? p.radius * 1.45 : p.radius, 0, Math.PI * 2);
      ctx.fillStyle = p.isHub ? 'rgba(255, 68, 68, 0.9)' : 'rgba(235, 235, 240, 0.6)';
      ctx.fill();

      for (let j = i + 1; j < len; j++) {
        const p2 = this.particles[j];
        const dx = p.x - p2.x;
        const dy = p.y - p2.y;
        const dist = Math.hypot(dx, dy);

        if (dist < this.maxDistance) {
          const alpha = (1 - dist / this.maxDistance) * 0.3;
          ctx.strokeStyle = p.isHub && p2.isHub
            ? `rgba(222, 27, 28, ${alpha * 1.4})`
            : `rgba(235, 235, 240, ${alpha})`;
          ctx.lineWidth = p.isHub && p2.isHub ? 1.2 : 0.75;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        }
      }
    }
  }

  animate() {
    if (!this.isTabActive || !this.isInView || this.prefersReducedMotion) {
      this.animationFrameId = null;
      return;
    }

    this.drawFrame();
    this.animationFrameId = requestAnimationFrame(() => this.animate());
  }
}
