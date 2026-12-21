import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  OneEuro, smoothingParams, pinchThresholds, PinchDetector, SwipeDetector, HoldStillDetector,
  absoluteMap, RelativeCursor, RateMeter, TargetRun, pickHand, personHand, palmPoint, pinchRatio, isOpenHand, mirror,
} from '../js/gestures.js';

// Einfache Modellhand: Handgelenk unten, Finger nach oben.
function hand({ pinch = false, open = true } = {}) {
  const lm = Array.from({ length: 21 }, () => ({ x: 0.5, y: 0.5, z: 0 }));
  lm[0] = { x: 0.5, y: 0.8, z: 0 };
  const cols = { 5: 0.44, 9: 0.5, 13: 0.56, 17: 0.62 };
  for (const [mcp, x] of Object.entries(cols)) {
    const m = Number(mcp);
    lm[m] = { x, y: 0.6, z: 0 };
    lm[m + 1] = { x, y: open ? 0.5 : 0.62, z: 0 };
    lm[m + 2] = { x, y: open ? 0.45 : 0.66, z: 0 };
    lm[m + 3] = { x, y: open ? 0.4 : 0.68, z: 0 };
  }
  lm[4] = pinch ? { x: 0.445, y: 0.41, z: 0 } : { x: 0.3, y: 0.6, z: 0 };
  return lm;
}

test('One-Euro dämpft Rauschen in Ruhe', () => {
  const f = new OneEuro(smoothingParams(5));
  let maxDev = 0;
  for (let i = 0; i < 120; i++) {
    const noisy = 500 + (i % 2 ? 4 : -4);
    const y = f.filter(noisy, i / 30);
    if (i > 30) maxDev = Math.max(maxDev, Math.abs(y - 500));
  }
  assert.ok(maxDev < 2, `Abweichung ${maxDev}`);
});

test('Glättung 0 reicht den Wert fast unverändert durch', () => {
  const f = new OneEuro(smoothingParams(0));
  f.filter(0, 0);
  assert.ok(Math.abs(f.filter(100, 1 / 30) - 100) < 1);
});

test('Pinch-Hysterese flackert nicht an der Schwelle', () => {
  const th = pinchThresholds(5);
  const p = new PinchDetector({ ...th, framesOn: 2, framesOff: 2 });
  const changes = [];
  const seq = [0.6, 0.6, 0.2, 0.2, 0.3, 0.2, 0.3, 0.35, 0.3, 0.6, 0.6, 0.6];
  for (const r of seq) { const u = p.update(r); if (u.change) changes.push(u.change); }
  assert.deepEqual(changes, ['down', 'up']);
});

test('Einzelner Ausreißer löst keinen Pinch aus', () => {
  const p = new PinchDetector(pinchThresholds(5));
  const changes = [0.6, 0.1, 0.6, 0.6].map((r) => p.update(r).change).filter(Boolean);
  assert.deepEqual(changes, []);
});

test('Hand weg beendet gehaltenen Pinch', () => {
  const p = new PinchDetector(pinchThresholds(5));
  p.update(0.1); p.update(0.1);
  assert.equal(p.lost(), 'up');
  assert.equal(p.lost(), null);
});

test('Pinch-Verhältnis und offene Hand aus Landmarken', () => {
  assert.ok(pinchRatio(hand({ pinch: true })) < 0.2);
  assert.ok(pinchRatio(hand({ pinch: false })) > 0.75);
  assert.equal(isOpenHand(hand({ open: true })), true);
  assert.equal(isOpenHand(hand({ open: false })), false);
  assert.equal(isOpenHand(hand({ open: true, pinch: true })), false);
});

test('Handfläche bleibt beim Pinch gleich', () => {
  const a = palmPoint(hand({ pinch: false })), b = palmPoint(hand({ pinch: true }));
  assert.deepEqual(a, b);
});

test('Wischen erkannt, langsame Bewegung nicht', () => {
  const s = new SwipeDetector();
  let r = null;
  for (let i = 0; i <= 6; i++) r = s.update({ x: 0.3 + i * 0.05, y: 0.5 }, i * 33) || r;
  assert.equal(r, 'right');
  const slow = new SwipeDetector();
  let r2 = null;
  for (let i = 0; i <= 60; i++) r2 = slow.update({ x: 0.3 + i * 0.006, y: 0.5 }, i * 33) || r2;
  assert.equal(r2, null);
});

test('Wischen hat Abklingzeit', () => {
  const s = new SwipeDetector({ cooldownMs: 800 });
  const hits = [];
  for (let i = 0; i <= 20; i++) { const r = s.update({ x: (i % 10) * 0.06, y: 0.5 }, i * 33); if (r) hits.push(i); }
  assert.equal(hits.length, 1);
});

test('Offene Hand ruhig halten meldet einmal', () => {
  const d = new HoldStillDetector({ holdMs: 600 });
  const fired = [];
  for (let i = 0; i < 40; i++) if (d.update(true, { x: 0.5, y: 0.5 }, i * 33)) fired.push(i);
  assert.equal(fired.length, 1);
});

test('Spiegelung und absolute Abbildung', () => {
  assert.equal(mirror({ x: 0.2, y: 0.3 }).x, 0.8);
  const c = absoluteMap({ x: 0.5, y: 0.55 }, 2);
  assert.deepEqual(c, { x: 0.5, y: 0.5 });
  assert.equal(absoluteMap({ x: 0.99, y: 0.5 }, 2).x, 1);
});

test('Relativer Cursor bewegt sich nur mit der Hand und bleibt im Bild', () => {
  const r = new RelativeCursor();
  let cur = { x: 100, y: 100 };
  cur = r.update({ x: 0.5, y: 0.5 }, 0, 2, cur, 1000, 800);
  assert.deepEqual(cur, { x: 100, y: 100 });
  cur = r.update({ x: 0.52, y: 0.5 }, 33, 2, cur, 1000, 800);
  assert.ok(cur.x > 100);
  cur = r.update({ x: 0.0, y: 0.5 }, 66, 2, cur, 1000, 800);
  assert.equal(cur.x, 0);
});

test('Hand-Auswahl dreht das MediaPipe-Label um', () => {
  assert.equal(personHand('Left'), 'right');
  const hd = [[{ categoryName: 'Right', score: 0.9 }], [{ categoryName: 'Left', score: 0.8 }]];
  assert.equal(pickHand(hd, 'right'), 1);
  assert.equal(pickHand(hd, 'left'), 0);
  assert.equal(pickHand(hd, 'any'), 0);
  assert.equal(pickHand([], 'any'), -1);
});

test('FPS und Erkennungsrate', () => {
  const m = new RateMeter(2000);
  for (let i = 0; i < 31; i++) m.push(i * 33.33, i % 2 === 0, 10);
  assert.ok(Math.abs(m.fps() - 30) < 0.5);
  assert.ok(Math.abs(m.rate() - 16 / 31) < 1e-9);
  assert.equal(m.inferMs(), 10);
});

test('Zielübung zählt Treffer, Fehlgriffe und Zeit', () => {
  let seed = 1;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const run = new TargetRun({ count: 3, w: 1200, h: 800, rnd });
  run.start(0);
  let t = 0;
  assert.equal(run.pinch(0, 0, (t += 100)), 'miss');
  for (let i = 0; i < 3; i++) {
    const c = run.current();
    const r = run.pinch(c.x + 5, c.y, (t += 500));
    assert.equal(r, i === 2 ? 'done' : 'hit');
  }
  const s = run.summary();
  assert.equal(s.hits, 3);
  assert.equal(s.misses, 1);
  assert.equal(s.totalMs, 1600);
  assert.deepEqual(s.times, [600, 500, 500]);
  assert.equal(s.medianMs, 500);
  assert.equal(s.accuracy, 0.75);
  for (const p of run.targets) {
    assert.ok(p.x >= 116 && p.x <= 1084 && p.y >= 116 && p.y <= 684);
  }
});
