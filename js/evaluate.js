// Auswertung der Zielübung ohne DOM: Median, Vergleich Hand gegen Maus, CSV.

export const RUNS_NEEDED = 3;
// Faustregel aus docs/handtracking-bericht.md (eigene Einschätzung, kein Messstandard).
export const MAX_RATIO = 2;
export const MAX_MISSES = 1;

export function median(values) {
  if (!values.length) return null;
  const s = [...values].sort((a, b) => a - b);
  const m = Math.floor(s.length / 2);
  return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
}

const usable = (r) => Array.isArray(r.times) && r.times.length > 0;
const setup = (r) => (r.source === 'mouse' ? 'mouse' : [r.mode, r.hand, r.gain, r.smooth, r.pinch].join('/'));

// Die letzten drei Läufe mit denselben Einstellungen wie der neueste. runs: neuester zuerst.
function summarize(runs) {
  if (!runs.length) return null;
  const same = runs.filter((r) => setup(r) === setup(runs[0])).slice(0, RUNS_NEEDED);
  return {
    count: same.length,
    medianMs: median(same.flatMap((r) => r.times)),
    misses: same.reduce((a, r) => a + r.misses, 0) / same.length,
  };
}

// Eine Zeile pro Variante und Zielgröße, die Maus derselben Zielgröße ist der Maßstab.
export function evaluate(runs) {
  const good = runs.filter(usable);
  const sizes = [...new Set(good.map((r) => r.tsize))].sort((a, b) => b - a);
  const rows = [];
  for (const tsize of sizes) {
    const of = (test) => summarize(good.filter((r) => r.tsize === tsize && test(r)));
    const mouse = of((r) => r.source === 'mouse');
    if (mouse) rows.push({ variant: 'mouse', tsize, ...mouse, ratio: null, verdict: null, preliminary: mouse.count < RUNS_NEEDED });
    for (const mode of ['abs', 'rel']) {
      const hand = of((r) => r.source === 'hand' && r.mode === mode);
      if (!hand) continue;
      const ratio = mouse && mouse.medianMs > 0 ? hand.medianMs / mouse.medianMs : null;
      let verdict = 'no-mouse';
      if (ratio !== null) {
        const slow = ratio > MAX_RATIO, sloppy = hand.misses >= MAX_MISSES;
        verdict = slow && sloppy ? 'slow-and-misses' : slow ? 'slow' : sloppy ? 'misses' : 'ok';
      }
      rows.push({
        variant: mode, tsize, ...hand, ratio, verdict,
        preliminary: hand.count < RUNS_NEEDED || !mouse || mouse.count < RUNS_NEEDED,
      });
    }
  }
  return rows;
}

const num = (v, digits = 0) => (Number.isFinite(v) ? v.toFixed(digits).replace('.', ',') : '');

// Semikolon und Dezimalkomma, damit Numbers und Excel die Datei bei deutschem Format direkt lesen.
export function toCsv(runs, fatigue = {}) {
  const head = ['Nr', 'Zeitpunkt', 'Eingabe', 'Cursor', 'Hand', 'Zielradius px', 'Empfindlichkeit', 'Glättung', 'Pinch',
    'Gesamt ms', 'Median pro Ziel ms', 'Mittel pro Ziel ms', 'Fehlgriffe', 'Bilder/s', 'Hand erkannt %', 'Rechenzeit ms',
    'Rechenweg', 'Übungsfläche px', 'Armmüdigkeit 1-10', 'Zeiten ms'];
  const lines = [...runs].reverse().map((r) => {
    const hand = r.source === 'hand';
    return [r.n, r.at ?? '', hand ? 'Hand' : 'Maus', hand ? (r.mode === 'rel' ? 'Tisch' : 'Luft') : '',
      hand ? { right: 'rechts', left: 'links', any: 'egal' }[r.hand] ?? '' : '', r.tsize,
      hand ? r.gain : '', hand ? r.smooth : '', hand ? r.pinch : '',
      num(r.totalMs), num(r.medianMs), num(r.meanMs), r.misses,
      num(r.fps, 1), num(r.rate * 100, 1), num(r.inferMs, 1), r.delegate ?? '', r.area ?? '',
      hand ? fatigue[r.mode] || '' : '', (r.times ?? []).map((t) => Math.round(t)).join(' ')].join(';');
  });
  return [head.join(';'), ...lines].join('\r\n') + '\r\n';
}
