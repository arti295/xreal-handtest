// Reine Gesten-Logik ohne DOM, damit sie sich in Node testen lässt.

import { median } from './evaluate.js';

export const LM = {
  WRIST: 0, THUMB_TIP: 4,
  INDEX_MCP: 5, INDEX_PIP: 6, INDEX_TIP: 8,
  MIDDLE_MCP: 9, MIDDLE_PIP: 10, MIDDLE_TIP: 12,
  RING_MCP: 13, RING_PIP: 14, RING_TIP: 16,
  PINKY_MCP: 17, PINKY_PIP: 18, PINKY_TIP: 20,
};

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

// One-Euro-Filter (Casiez, Roussel, Vogel 2012): wenig Zittern in Ruhe, wenig Verzögerung bei schneller Bewegung.
function alpha(cutoff, dt) {
  const tau = 1 / (2 * Math.PI * cutoff);
  return 1 / (1 + tau / dt);
}

export class OneEuro {
  constructor({ minCutoff = 1, beta = 0.007, dCutoff = 1 } = {}) {
    this.set({ minCutoff, beta, dCutoff });
    this.reset();
  }
  set({ minCutoff, beta, dCutoff }) {
    if (minCutoff !== undefined) this.minCutoff = minCutoff;
    if (beta !== undefined) this.beta = beta;
    if (dCutoff !== undefined) this.dCutoff = dCutoff;
  }
  reset() { this.x = null; this.dx = 0; this.t = null; }
  filter(x, tSec) {
    if (this.x === null || this.t === null || tSec <= this.t) {
      this.x = x; this.t = tSec; this.dx = 0;
      return x;
    }
    const dt = tSec - this.t;
    this.t = tSec;
    const rawDx = (x - this.x) / dt;
    this.dx = this.dx + alpha(this.dCutoff, dt) * (rawDx - this.dx);
    const cutoff = this.minCutoff + this.beta * Math.abs(this.dx);
    this.x = this.x + alpha(cutoff, dt) * (x - this.x);
    return this.x;
  }
}

export class OneEuro2D {
  constructor(opts) { this.fx = new OneEuro(opts); this.fy = new OneEuro(opts); }
  set(opts) { this.fx.set(opts); this.fy.set(opts); }
  reset() { this.fx.reset(); this.fy.reset(); }
  filter(p, tSec) { return { x: this.fx.filter(p.x, tSec), y: this.fy.filter(p.y, tSec) }; }
}

// Glättung 0 (keine) bis 10 (stark). Gefiltert wird in Einheiten von 1/1000 Bildbreite.
export function smoothingParams(level) {
  const l = clamp(Number(level), 0, 10);
  if (l === 0) return { minCutoff: 1000, beta: 0, dCutoff: 1 };
  return { minCutoff: 6 * Math.pow(0.3 / 6, l / 10), beta: 0.006, dCutoff: 1 };
}

// Pinch-Schwelle 1 (fest drücken) bis 10 (löst früh aus). Werte relativ zur Handgröße.
export function pinchThresholds(level) {
  const l = clamp(Number(level), 1, 10);
  const on = 0.16 + l * 0.025;
  return { on, off: on + 0.14 };
}

// Cursor-Empfindlichkeit 1 bis 10.
export function cursorGain(level, relative) {
  const l = clamp(Number(level), 1, 10);
  return relative ? 1 + l * 0.3 : 1 + l * 0.15;
}

export function dist(a, b, aspect = 1) {
  return Math.hypot((a.x - b.x) * aspect, a.y - b.y);
}

export function handScale(lm, aspect = 1) {
  return Math.max(1e-6, dist(lm[LM.WRIST], lm[LM.MIDDLE_MCP], aspect));
}

export function pinchRatio(lm, aspect = 1) {
  return dist(lm[LM.THUMB_TIP], lm[LM.INDEX_TIP], aspect) / handScale(lm, aspect);
}

// Handflächenmitte: bleibt beim Pinchen fast still, anders als die Fingerspitzen.
export function palmPoint(lm) {
  const ids = [LM.WRIST, LM.INDEX_MCP, LM.MIDDLE_MCP, LM.RING_MCP, LM.PINKY_MCP];
  let x = 0, y = 0;
  for (const i of ids) { x += lm[i].x; y += lm[i].y; }
  return { x: x / ids.length, y: y / ids.length };
}

// Das Kamerabild ist ungespiegelt; der Bildschirm zeigt es wie einen Spiegel.
export function mirror(p) { return { x: 1 - p.x, y: p.y }; }

export function isOpenHand(lm, aspect = 1) {
  const fingers = [
    [LM.INDEX_PIP, LM.INDEX_TIP], [LM.MIDDLE_PIP, LM.MIDDLE_TIP],
    [LM.RING_PIP, LM.RING_TIP], [LM.PINKY_PIP, LM.PINKY_TIP],
  ];
  const w = lm[LM.WRIST];
  const extended = fingers.every(([pip, tip]) => dist(lm[tip], w, aspect) > dist(lm[pip], w, aspect) * 1.12);
  return extended && pinchRatio(lm, aspect) > 0.75;
}

// MediaPipe nimmt ein gespiegeltes Selfie-Bild an. Wir geben das rohe Kamerabild hinein,
// daher ist das Label vertauscht: "Left" ist die rechte Hand der Person.
export function personHand(label) {
  if (label === 'Left') return 'right';
  if (label === 'Right') return 'left';
  return null;
}

// Wählt die Hand nach Einstellung ('right' | 'left' | 'any'). Gibt den Index oder -1 zurück.
export function pickHand(handedness, pref) {
  if (!handedness || handedness.length === 0) return -1;
  if (pref === 'any') {
    let best = 0, bestScore = -1;
    handedness.forEach((h, i) => { const s = h?.[0]?.score ?? 0; if (s > bestScore) { bestScore = s; best = i; } });
    return best;
  }
  return handedness.findIndex((h) => personHand(h?.[0]?.categoryName) === pref);
}

// Pinch mit Hysterese und Bildentprellung: an unter "on", aus erst über "off".
export class PinchDetector {
  constructor({ on = 0.285, off = 0.425, framesOn = 2, framesOff = 2 } = {}) {
    this.on = on; this.off = off; this.framesOn = framesOn; this.framesOff = framesOff;
    this.reset();
  }
  setThresholds({ on, off }) { this.on = on; this.off = off; }
  reset() { this.pinched = false; this.count = 0; }
  update(ratio) {
    const want = this.pinched ? ratio < this.off : ratio < this.on;
    if (want === this.pinched) { this.count = 0; return { pinched: this.pinched, change: null }; }
    this.count += 1;
    if (this.count >= (want ? this.framesOn : this.framesOff)) {
      this.pinched = want; this.count = 0;
      return { pinched: want, change: want ? 'down' : 'up' };
    }
    return { pinched: this.pinched, change: null };
  }
  // Hand verschwunden: ein gehaltener Pinch endet.
  lost() {
    const was = this.pinched;
    this.reset();
    return was ? 'up' : null;
  }
}

// Schnelles waagerechtes Wischen in Bildschirmrichtung (x schon gespiegelt).
export class SwipeDetector {
  constructor({ minDx = 0.2, maxMs = 300, cooldownMs = 800 } = {}) {
    this.minDx = minDx; this.maxMs = maxMs; this.cooldownMs = cooldownMs;
    this.hist = []; this.until = 0;
  }
  reset() { this.hist = []; }
  update(p, tMs, enabled = true) {
    if (!enabled) { this.hist = []; return null; }
    this.hist.push({ x: p.x, y: p.y, t: tMs });
    while (this.hist.length && tMs - this.hist[0].t > this.maxMs) this.hist.shift();
    if (tMs < this.until || this.hist.length < 3) return null;
    const first = this.hist[0];
    const dx = p.x - first.x, dy = p.y - first.y;
    if (Math.abs(dx) >= this.minDx && Math.abs(dy) < Math.abs(dx) * 0.6) {
      this.hist = []; this.until = tMs + this.cooldownMs;
      return dx > 0 ? 'right' : 'left';
    }
    return null;
  }
}

// Meldet einmal true, wenn die Bedingung so lange ruhig gehalten wurde.
export class HoldStillDetector {
  constructor({ holdMs = 600, maxMove = 0.025 } = {}) {
    this.holdMs = holdMs; this.maxMove = maxMove; this.reset();
  }
  reset() { this.start = null; this.anchor = null; this.fired = false; }
  update(active, p, tMs) {
    if (!active) { this.reset(); return false; }
    if (!this.anchor || Math.hypot(p.x - this.anchor.x, p.y - this.anchor.y) > this.maxMove) {
      this.anchor = { x: p.x, y: p.y }; this.start = tMs; this.fired = false;
      return false;
    }
    if (!this.fired && tMs - this.start >= this.holdMs) { this.fired = true; return true; }
    return false;
  }
}

// Absoluter Cursor: Handposition im Bild entspricht der Bildschirmposition.
export function absoluteMap(p, gain, center = { x: 0.5, y: 0.55 }) {
  return {
    x: clamp((p.x - center.x) * gain + 0.5, 0, 1),
    y: clamp((p.y - center.y) * gain + 0.5, 0, 1),
  };
}

// Relativer Cursor (Hände-auf-Tisch): nur die Bewegung zählt, mit Beschleunigung.
// Verschwindet die Hand, bleibt der Cursor stehen (wie Maus anheben).
export class RelativeCursor {
  constructor() { this.last = null; }
  reset() { this.last = null; }
  update(p, tMs, gain, cur, w, h) {
    if (!this.last) { this.last = { x: p.x, y: p.y, t: tMs }; return { x: cur.x, y: cur.y }; }
    const dt = Math.max(1, tMs - this.last.t) / 1000;
    const dx = p.x - this.last.x, dy = p.y - this.last.y;
    this.last = { x: p.x, y: p.y, t: tMs };
    const speed = Math.hypot(dx, dy) / dt;
    const accel = 0.7 + 2.3 * Math.min(1, speed / 0.8);
    const k = gain * accel;
    return {
      x: clamp(cur.x + dx * w * k, 0, w),
      y: clamp(cur.y + dy * w * k, 0, h),
    };
  }
}

// FPS und Erkennungsrate über ein gleitendes Zeitfenster.
export class RateMeter {
  constructor(windowMs = 2000) { this.windowMs = windowMs; this.samples = []; }
  reset() { this.samples = []; }
  push(tMs, found, inferMs = 0) {
    this.samples.push({ t: tMs, found, inferMs });
    while (this.samples.length && tMs - this.samples[0].t > this.windowMs) this.samples.shift();
  }
  fps() {
    const s = this.samples;
    if (s.length < 2) return 0;
    const span = s[s.length - 1].t - s[0].t;
    return span > 0 ? ((s.length - 1) * 1000) / span : 0;
  }
  rate() {
    if (!this.samples.length) return 0;
    return this.samples.filter((s) => s.found).length / this.samples.length;
  }
  inferMs() {
    if (!this.samples.length) return 0;
    return this.samples.reduce((a, s) => a + s.inferMs, 0) / this.samples.length;
  }
}

// Zielübung: Ziele nacheinander anpinchen. Ein Pinch daneben zählt als Fehlgriff.
export class TargetRun {
  constructor({ count = 10, w, h, radius = 36, margin = 80, rnd = Math.random } = {}) {
    this.count = count; this.w = w; this.h = h; this.radius = radius; this.margin = margin; this.rnd = rnd;
    this.targets = []; this.times = []; this.misses = 0; this.index = 0; this.startT = null; this.lastT = null; this.endT = null;
    this.generate();
  }
  generate() {
    const minGap = Math.min(this.w, this.h) * 0.25;
    const m = this.margin + this.radius;
    let prev = null;
    for (let i = 0; i < this.count; i++) {
      let p, tries = 0;
      do {
        p = { x: m + this.rnd() * Math.max(1, this.w - 2 * m), y: m + this.rnd() * Math.max(1, this.h - 2 * m) };
        tries += 1;
      } while (prev && Math.hypot(p.x - prev.x, p.y - prev.y) < minGap && tries < 50);
      this.targets.push(p); prev = p;
    }
  }
  start(tMs) { this.startT = tMs; this.lastT = tMs; }
  get done() { return this.index >= this.count; }
  current() { return this.done ? null : { ...this.targets[this.index], r: this.radius, n: this.index + 1 }; }
  pinch(x, y, tMs) {
    if (this.done || this.startT === null) return null;
    const t = this.targets[this.index];
    if (Math.hypot(x - t.x, y - t.y) <= this.radius) {
      this.times.push(tMs - this.lastT);
      this.lastT = tMs; this.index += 1;
      if (this.done) { this.endT = tMs; return 'done'; }
      return 'hit';
    }
    this.misses += 1;
    return 'miss';
  }
  summary() {
    const total = (this.endT ?? this.lastT) - this.startT;
    const n = this.times.length;
    return {
      hits: n,
      misses: this.misses,
      totalMs: total,
      times: [...this.times],
      medianMs: median(this.times) ?? 0,
      meanMs: n ? this.times.reduce((a, b) => a + b, 0) / n : 0,
      accuracy: n + this.misses ? n / (n + this.misses) : 0,
    };
  }
}
