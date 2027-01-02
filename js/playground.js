/**
 * Vero Digital Content Authenticity Analyzer Simulation
 * Inspired by Himanshu Mishra's flagship project 'Vero' (@himanshu931588-cmd).
 * Provides safe, in-browser tokenization, heuristic attention scoring,
 * softmax classification, and entity extraction using safe DOM APIs.
 */

export class AIPlayground {
  constructor() {
    this.inputArea = document.getElementById('demo-input');
    this.runBtn = document.getElementById('run-inference-btn');
    this.tokensDisplay = document.getElementById('tokens-display');
    this.presetChips = document.querySelectorAll('.chip-btn');

    this.sentimentIcon = document.getElementById('sentiment-icon');
    this.sentimentLabel = document.getElementById('sentiment-label');
    this.sentimentConfidence = document.getElementById('sentiment-confidence');

    this.barPositive = document.getElementById('bar-positive');
    this.barNeutral = document.getElementById('bar-neutral');
    this.barNegative = document.getElementById('bar-negative');

    this.scorePositive = document.getElementById('score-positive');
    this.scoreNeutral = document.getElementById('score-neutral');
    this.scoreNegative = document.getElementById('score-negative');

    this.entitiesTags = document.getElementById('entities-tags');
    this.timeBadge = document.getElementById('inference-time-badge');

    this.isScanning = false;
    this.scanTimer = null;

    this.authenticMarkers = new Set([
      'confirmed', 'official', 'verified', 'authentic', 'valid', 'satellite', 'sensors',
      'krishialert', 'equipment', 'dispatch', 'audit', 'genuine', 'human', 'session',
      'reduction', 'secure', 'ground', 'precision', 'balance', 'approved', 'telemetry'
    ]);

    this.syntheticMarkers = new Set([
      'fake', 'synthetic', 'leak', 'deepfake', 'generated', 'urgent', 'crashed',
      'artifacts', 'manipulated', 'hallucination', 'anomaly', 'spoofed', 'altered',
      'tampered', 'glitch', 'bot', 'unauthorized', 'clone', 'voice'
    ]);

    this.forensicEntities = [
      'krishialert', 'vero', 'satellite', 'sensors', 'telemetry', 'atm', 'python',
      'deepfake', 'authenticity', 'synthetic', 'forensics', 'tensorflow', 'pytorch',
      'firebase', 'supabase', 'dispatch', 'bot'
    ];

    this.init();
  }

  init() {
    if (!this.inputArea || !this.runBtn) return;

    const activeChip = document.querySelector('.chip-btn.active');
    if (activeChip && activeChip.dataset.sample) {
      this.inputArea.value = activeChip.dataset.sample;
    }

    this.runBtn.addEventListener('click', () => this.runScanWithFeedback());

    this.presetChips.forEach((chip) => {
      chip.addEventListener('click', () => {
        this.presetChips.forEach((c) => c.classList.remove('active'));
        chip.classList.add('active');
        if (chip.dataset.sample) {
          this.inputArea.value = chip.dataset.sample;
        }
        this.analyzeText();
      });
    });

    this.inputArea.addEventListener('input', () => {
      this.presetChips.forEach((c) => c.classList.remove('active'));
    });

    // Run initial analysis so the modal opens pre-populated
    this.analyzeText();
  }

  runScanWithFeedback() {
    if (this.isScanning) return;

    const rawText = this.inputArea.value.trim();
    if (!rawText) {
      this.inputArea.focus();
      this.setLatencyBadge('Enter sample text');
      return;
    }

    this.isScanning = true;
    this.runBtn.disabled = true;
    this.runBtn.replaceChildren(
      this.createIcon('fa-solid fa-spinner fa-spin'),
      document.createTextNode(' Analyzing Latent Tokens...')
    );

    clearTimeout(this.scanTimer);
    this.scanTimer = setTimeout(() => {
      this.analyzeText();
      this.runBtn.disabled = false;
      this.isScanning = false;
      this.runBtn.replaceChildren(
        this.createIcon('fa-solid fa-bolt'),
        document.createTextNode(' Run Forensic Scan')
      );
    }, 320);
  }

  createIcon(className) {
    const icon = document.createElement('i');
    icon.className = className;
    icon.setAttribute('aria-hidden', 'true');
    return icon;
  }

  setLatencyBadge(text) {
    if (!this.timeBadge) return;
    this.timeBadge.replaceChildren(
      this.createIcon('fa-solid fa-stopwatch'),
      document.createTextNode(` ${text}`)
    );
  }

  analyzeText() {
    const rawText = this.inputArea.value.trim();
    if (!rawText) return;

    const start = performance.now();
    const scores = this.calculateAuthenticity(rawText);
    this.renderTokens(rawText);
    this.renderScores(scores);
    this.extractEntities(rawText);
    const elapsed = (performance.now() - start + 0.4).toFixed(1);

    this.setLatencyBadge(`${elapsed} ms`);
  }

  calculateAuthenticity(text) {
    const lower = text.toLowerCase();
    const words = lower.match(/\b[a-z0-9_-]+\b/g) || [];
    let authScore = 0;
    let synthScore = 0;

    for (const word of words) {
      if (this.authenticMarkers.has(word)) authScore += 2.1;
      if (this.syntheticMarkers.has(word)) synthScore += 2.3;
    }

    if (lower.includes('krishialert') || lower.includes('satellite')) authScore += 1.6;
    if (lower.includes('deepfake') || lower.includes('synthetic artifacts')) synthScore += 2.4;

    const rawAuth = 0.25 + authScore;
    const rawSynth = 0.25 + synthScore;
    const rawNeu = authScore === 0 && synthScore === 0 ? 2.6 : 0.6;

    const maxLogit = Math.max(rawAuth, rawSynth, rawNeu);
    const expAuth = Math.exp(rawAuth - maxLogit);
    const expSynth = Math.exp(rawSynth - maxLogit);
    const expNeu = Math.exp(rawNeu - maxLogit);
    const sumExp = expAuth + expSynth + expNeu;

    return {
      authentic: Math.min(99.6, Math.max(0.4, (expAuth / sumExp) * 100)),
      synthetic: Math.min(99.6, Math.max(0.4, (expSynth / sumExp) * 100)),
      neutral: Math.min(99.6, Math.max(0.4, (expNeu / sumExp) * 100))
    };
  }

  renderScores({ authentic, synthetic, neutral }) {
    const authStr = `${authentic.toFixed(1)}%`;
    const neuStr = `${neutral.toFixed(1)}%`;
    const synthStr = `${synthetic.toFixed(1)}%`;

    if (this.scorePositive) this.scorePositive.textContent = authStr;
    if (this.scoreNeutral) this.scoreNeutral.textContent = neuStr;
    if (this.scoreNegative) this.scoreNegative.textContent = synthStr;

    if (this.barPositive) this.barPositive.style.width = authStr;
    if (this.barNeutral) this.barNeutral.style.width = neuStr;
    if (this.barNegative) this.barNegative.style.width = synthStr;

    if (!this.sentimentLabel || !this.sentimentConfidence || !this.sentimentIcon) return;

    this.sentimentIcon.classList.remove('is-synth', 'is-neutral');

    if (authentic >= synthetic && authentic >= neutral) {
      this.sentimentLabel.textContent = 'Authentic & Verified Content';
      this.sentimentConfidence.textContent = authStr;
      this.sentimentIcon.replaceChildren(this.createIcon('fa-solid fa-shield-halved'));
    } else if (synthetic > authentic && synthetic >= neutral) {
      this.sentimentLabel.textContent = 'Synthetic / Deepfake Signal Detected';
      this.sentimentConfidence.textContent = synthStr;
      this.sentimentIcon.classList.add('is-synth');
      this.sentimentIcon.replaceChildren(this.createIcon('fa-solid fa-triangle-exclamation'));
    } else {
      this.sentimentLabel.textContent = 'Unverified / Neutral Context';
      this.sentimentConfidence.textContent = neuStr;
      this.sentimentIcon.classList.add('is-neutral');
      this.sentimentIcon.replaceChildren(this.createIcon('fa-solid fa-circle-info'));
    }
  }

  createTokenPill(label, weight, variant = '') {
    const pill = document.createElement('span');
    pill.className = variant ? `token-pill ${variant}` : 'token-pill';

    const weightSpan = document.createElement('span');
    weightSpan.className = 'attn-weight';
    weightSpan.textContent = weight;

    pill.append(document.createTextNode(`${label} `), weightSpan);
    return pill;
  }

  // Deterministic pseudo-weight per word so repeated scans stay consistent
  tokenWeight(word, isImportant) {
    let hash = 0;
    for (let i = 0; i < word.length; i++) {
      hash = (hash * 31 + word.charCodeAt(i)) & 0xffff;
    }
    const norm = (hash % 100) / 100;
    return (isImportant ? 0.76 + norm * 0.22 : 0.14 + norm * 0.28).toFixed(2);
  }

  renderTokens(text) {
    if (!this.tokensDisplay) return;
    const frag = document.createDocumentFragment();
    frag.appendChild(this.createTokenPill('[CLS]', '0.94', 'is-special'));

    const words = text.split(/\s+/).slice(0, 18);
    for (const word of words) {
      if (!word) continue;
      const clean = word.replace(/[^a-zA-Z0-9%_-]/g, '').toLowerCase();
      const isImportant =
        this.authenticMarkers.has(clean) ||
        this.syntheticMarkers.has(clean) ||
        this.forensicEntities.includes(clean);

      frag.appendChild(
        this.createTokenPill(
          word,
          this.tokenWeight(clean || word, isImportant),
          isImportant ? 'is-important' : ''
        )
      );
    }

    frag.appendChild(this.createTokenPill('[SEP]', '0.89', 'is-special'));
    this.tokensDisplay.replaceChildren(frag);
  }

  extractEntities(text) {
    if (!this.entitiesTags) return;
    const found = new Map();
    const lower = text.toLowerCase();

    for (const entity of this.forensicEntities) {
      if (lower.includes(entity)) {
        found.set(entity, { text: entity, type: 'entity-ai' });
      }
    }

    const metricMatches = text.match(/(\d+(\.\d+)?(%|ms|fps|gb|x|k))/gi);
    if (metricMatches) {
      for (const metric of metricMatches.slice(0, 4)) {
        found.set(metric.toLowerCase(), { text: metric, type: 'entity-metric' });
      }
    }

    if (found.size === 0) {
      found.set('forensic-stream', { text: 'forensic-stream', type: 'entity-sys' });
    }

    const frag = document.createDocumentFragment();
    for (const item of found.values()) {
      const tag = document.createElement('span');
      tag.className = `entity-tag ${item.type}`;
      tag.textContent = item.text;
      frag.appendChild(tag);
    }

    this.entitiesTags.replaceChildren(frag);
  }
}
