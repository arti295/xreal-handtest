import { test } from 'node:test';
import assert from 'node:assert/strict';
import { median, evaluate, toCsv } from '../js/evaluate.js';

const run = (o) => ({ n: 1, source: 'hand', mode: 'abs', hand: 'right', gain: 5, smooth: 5, pinch: 5, tsize: 36, totalMs: 3000, meanMs: 1000, medianMs: 1000, misses: 0, times: [1000, 1000, 1000], ...o });
const mouse = (o) => run({ source: 'mouse', times: [500, 500, 500], ...o });
const three = (r) => [r, r, r];

test('Median bei gerader, ungerader und leerer Liste', () => {
  assert.equal(median([3, 100, 1]), 3);
  assert.equal(median([4, 1, 3, 2]), 2.5);
  assert.equal(median([]), null);
});

test('Genau doppelte Maus-Zeit ohne Fehlgriff ist alltagstauglich', () => {
  const row = evaluate([...three(run()), ...three(mouse())]).find((r) => r.variant === 'abs');
  assert.equal(row.ratio, 2);
  assert.equal(row.verdict, 'ok');
  assert.equal(row.preliminary, false);
});

test('Zu langsam und zu viele Fehlgriffe werden getrennt gemeldet', () => {
  const verdict = (o) => evaluate([...three(run(o)), ...three(mouse())]).find((r) => r.variant === 'abs').verdict;
  assert.equal(verdict({ times: [1100] }), 'slow');
  assert.equal(verdict({ misses: 1 }), 'misses');
  assert.equal(verdict({ times: [1100], misses: 1 }), 'slow-and-misses');
});

test('Maus zählt nur bei gleicher Zielgröße, weniger als drei Läufe sind vorläufig', () => {
  const other = evaluate([run(), mouse({ tsize: 24 })]).find((r) => r.variant === 'abs');
  assert.equal(other.verdict, 'no-mouse');
  const few = evaluate([run(), ...three(mouse())]).find((r) => r.variant === 'abs');
  assert.equal(few.verdict, 'ok');
  assert.equal(few.preliminary, true);
});

test('Nur die letzten drei Läufe mit den neuesten Einstellungen zählen', () => {
  const row = evaluate([run({ gain: 7 }), run({ gain: 7 }), run({ gain: 5, times: [9000] }), run({ gain: 7 }), run({ gain: 7, times: [9000], misses: 9 })])[0];
  assert.equal(row.count, 3);
  assert.equal(row.medianMs, 1000);
  assert.equal(row.misses, 0);
});

test('Alte Läufe ohne Einzelzeiten stören die Auswertung nicht', () => {
  assert.equal(evaluate([run({ times: undefined })]).length, 0);
});

test('CSV: älteste zuerst, Dezimalkomma, gleiche Spaltenzahl, Armmüdigkeit nur bei der Hand', () => {
  const lines = toCsv([run({ n: 2, fps: 29.46, rate: 0.975, inferMs: 12 }), mouse({ n: 1 })], { abs: 4 }).trim().split('\r\n').map((l) => l.split(';'));
  assert.equal(lines.length, 3);
  assert.ok(lines.every((l) => l.length === lines[0].length));
  const col = (name) => lines[0].indexOf(name);
  assert.equal(lines[1][0], '1');
  assert.equal(lines[1][col('Armmüdigkeit 1-10')], '');
  assert.equal(lines[1][col('Bilder/s')], '');
  assert.equal(lines[2][col('Bilder/s')], '29,5');
  assert.equal(lines[2][col('Hand erkannt %')], '97,5');
  assert.equal(lines[2][col('Armmüdigkeit 1-10')], '4');
});
