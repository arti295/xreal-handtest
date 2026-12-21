import * as G from './gestures.js';
import { evaluate, toCsv, RUNS_NEEDED } from './evaluate.js';

const VISION = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
const MODEL = 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';
const KEY_SETTINGS = 'handtest.settings.v1';
const KEY_RUNS = 'handtest.runs.v1';
const KEY_FATIGUE = 'handtest.fatigue.v1';
const DRILL_COUNT = 10;

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

const el = {
  desk: $('#desk'), cursor: $('#cursor'), status: $('#status'), toast: $('#toast'),
  video: $('#video'), canvas: $('#overlay'), preview: $('#preview'),
  fps: $('#m-fps'), rate: $('#m-rate'), infer: $('#m-infer'),
  btnCamera: $('#btn-camera'), btnFull: $('#btn-full'),
  form: $('#settings'), hud: $('#hud'), hudN: $('#hud-n'), hudMiss: $('#hud-miss'),
  target: $('#target'), targetN: $('#target-n'),
  runs: $('#runs'), runsEmpty: $('#results-empty'),
  evalBox: $('#eval'), evalTable: $('#eval-table'), btnExport: $('#btn-drill-export'),
};

/* ---------- Einstellungen ---------- */

const DEFAULTS = { source: 'hand', hand: 'right', mode: 'abs', gain: 5, smooth: 5, pinch: 5, swipe: true, preview: true, tsize: 36 };

function readStore(key, fallback) {
  try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch { return fallback; }
}
function writeStore(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* privater Modus: nur im Speicher */ }
}

const settings = { ...DEFAULTS, ...readStore(KEY_SETTINGS, {}) };

function settingsToForm() {
  for (const [k, v] of Object.entries(settings)) {
    const inputs = $$(`input[name="${k}"]`);
    for (const i of inputs) {
      if (i.type === 'radio') i.checked = String(v) === i.value;
      else if (i.type === 'checkbox') i.checked = Boolean(v);
      else i.value = v;
    }
    const out = $(`output[data-out="${k}"]`);
    if (out) out.textContent = v;
  }
}

function formToSettings() {
  for (const k of Object.keys(DEFAULTS)) {
    const inputs = $$(`input[name="${k}"]`);
    if (!inputs.length) continue;
    const first = inputs[0];
    if (first.type === 'radio') {
      const c = inputs.find((i) => i.checked);
      if (c) settings[k] = typeof DEFAULTS[k] === 'number' ? Number(c.value) : c.value;
    } else if (first.type === 'checkbox') settings[k] = first.checked;
    else settings[k] = Number(first.value);
    const out = $(`output[data-out="${k}"]`);
    if (out) out.textContent = settings[k];
  }
  writeStore(KEY_SETTINGS, settings);
  applySettings();
}

function applySettings() {
  filter.set(G.smoothingParams(settings.smooth));
  pinch.setThresholds(G.pinchThresholds(settings.pinch));
  el.preview.hidden = !(settings.preview && running);
  document.body.dataset.source = settings.source;
  if (settings.source === 'mouse') { pinch.reset(); }
  rel.reset();
}

/* ---------- Zustand ---------- */

const filter = new G.OneEuro2D(G.smoothingParams(settings.smooth));
const pinch = new G.PinchDetector(G.pinchThresholds(settings.pinch));
const swipe = new G.SwipeDetector();
const still = new G.HoldStillDetector({ holdMs: 650 });
const rel = new G.RelativeCursor();
const meter = new G.RateMeter(2000);
const runMeter = new G.RateMeter(Infinity); // Messwerte über einen ganzen Durchgang

const cur = { x: innerWidth / 2, y: innerHeight / 2, close: 0, pinched: false, seen: false };
let landmarker = null;
let stream = null;
let running = false;
let lastVideoTime = -1;
let lastSeen = 0;
let grab = null;
let hovered = null;
let run = null;

/* ---------- Fenster ---------- */

const wins = $$('.win');
const pos = new Map();
let focusIndex = -1;

function deskRect() { return el.desk.getBoundingClientRect(); }

function layoutWindows() {
  const r = deskRect();
  const w = wins[0]?.offsetWidth || 300;
  const gap = 32;
  const x0 = Math.max(24, Math.min(r.width * 0.05, 80));
  const y0 = Math.max(24, r.height * 0.06);
  const y1 = Math.max(y0 + 200, r.height * 0.48);
  const spots = [[x0, y0], [x0 + w + gap, y0 + 24], [x0, y1], [x0 + w + gap, y1 + 24]];
  wins.forEach((win, i) => setPos(win, spots[i][0], spots[i][1]));
}

function setPos(win, x, y) {
  const r = deskRect();
  const cx = Math.min(Math.max(0, x), Math.max(0, r.width - win.offsetWidth));
  const cy = Math.min(Math.max(0, y), Math.max(0, r.height - 56));
  pos.set(win, { x: cx, y: cy });
  win.style.setProperty('--x', `${cx}px`);
  win.style.setProperty('--y', `${cy}px`);
}

function bringToFront(win) {
  const order = wins.slice().sort((a, b) => (Number(a.style.zIndex) || 0) - (Number(b.style.zIndex) || 0)).filter((w) => w !== win);
  order.push(win);
  order.forEach((w, i) => { w.style.zIndex = String(i + 1); });
}

function focusWin(i, announce = true) {
  wins.forEach((w) => w.classList.remove('is-focus'));
  focusIndex = i;
  if (i < 0) return;
  const w = wins[i];
  w.classList.add('is-focus');
  bringToFront(w);
  if (announce) toast(`Fenster: ${w.querySelector('.win__title').textContent}`);
}

function cycleFocus(dir) {
  const n = wins.length;
  const start = focusIndex < 0 ? (dir > 0 ? -1 : 0) : focusIndex;
  focusWin((start + dir + n) % n);
}

function release() {
  if (grab) endGrab();
  focusWin(-1, false);
  toast('Losgelassen');
}

/* ---------- Gemeinsame Zeiger-Logik für Hand und Maus ---------- */

const HOVERABLE = 'button, .seg label, .range, .check';

function targetAt(x, y) {
  const node = document.elementFromPoint(x, y);
  return node && !node.closest('.cursor') ? node : null;
}

function updateHover(x, y) {
  if (settings.source !== 'hand') { setHover(null); return; }
  const node = targetAt(x, y);
  setHover(node ? node.closest(HOVERABLE) : null);
}
function setHover(node) {
  if (hovered === node) return;
  hovered?.classList.remove('is-hover');
  hovered = node;
  hovered?.classList.add('is-hover');
}

function pointerDown(x, y, source) {
  if (run) { drillPinch(x, y); return; }
  const node = targetAt(x, y);
  if (!node) return;
  if (source === 'hand') {
    const range = node.closest('.range')?.querySelector('input[type="range"]');
    if (range) { grab = { kind: 'range', el: range }; setRange(range, x); return; }
    const press = node.closest('button, .seg label, .check');
    if (press) { grab = { kind: 'press', el: press }; press.classList.add('is-press'); return; }
  }
  const win = node.closest('.win');
  if (win && !(source === 'mouse' && node.closest('button'))) {
    const i = wins.indexOf(win);
    if (i !== focusIndex) focusWin(i, false); else bringToFront(win);
    const p = pos.get(win) || { x: 0, y: 0 };
    grab = { kind: 'win', el: win, sx: x, sy: y, px: p.x, py: p.y, moved: false };
  }
}

function pointerMove(x, y) {
  updateHover(x, y);
  if (!grab) return;
  if (grab.kind === 'win') {
    const dx = x - grab.sx, dy = y - grab.sy;
    if (!grab.moved && Math.hypot(dx, dy) > 6) { grab.moved = true; grab.el.classList.add('is-drag'); }
    if (grab.moved) setPos(grab.el, grab.px + dx, grab.py + dy);
  } else if (grab.kind === 'range') {
    setRange(grab.el, x);
  }
}

function pointerUp(x, y, source) {
  if (!grab) return;
  if (grab.kind === 'press' && source === 'hand') {
    const node = targetAt(x, y);
    if (node && grab.el.contains(node)) grab.el.click();
  }
  endGrab();
}

function endGrab() {
  if (!grab) return;
  grab.el.classList.remove('is-press', 'is-drag');
  grab = null;
}

function setRange(input, x) {
  const r = input.getBoundingClientRect();
  const min = Number(input.min), max = Number(input.max), step = Number(input.step) || 1;
  const t = Math.min(1, Math.max(0, (x - r.left) / r.width));
  const v = Math.round((min + t * (max - min)) / step) * step;
  if (Number(input.value) !== v) {
    input.value = v;
    input.dispatchEvent(new Event('input', { bubbles: true }));
  }
}

/* ---------- Cursor ---------- */

function renderCursor() {
  const c = el.cursor;
  c.hidden = false;
  c.style.setProperty('--cx', `${cur.x}px`);
  c.style.setProperty('--cy', `${cur.y}px`);
  c.style.setProperty('--close', cur.close.toFixed(3));
  c.classList.toggle('is-pinch', cur.pinched);
  c.classList.toggle('is-lost', !cur.seen);
}

/* ---------- Hand-Ergebnis verarbeiten ---------- */

function onResult(res, t, inferMs) {
  const hands = res?.handedness ?? res?.handednesses ?? [];
  const idx = settings.source === 'hand' ? G.pickHand(hands, settings.hand) : -1;
  const found = idx >= 0 && res.landmarks?.[idx];
  meter.push(t, Boolean(found), inferMs);
  if (run && settings.source === 'hand') runMeter.push(t, Boolean(found), inferMs);
  drawPreview(res, idx);
  if (settings.source !== 'hand') return;
  if (!found) { handLost(); return; }

  lastSeen = t;
  const lm = res.landmarks[idx];
  const aspect = (el.video.videoWidth || 640) / (el.video.videoHeight || 480);
  const palm = G.mirror(G.palmPoint(lm));
  const f = filter.filter({ x: palm.x * 1000, y: palm.y * 1000 }, t / 1000);
  const fp = { x: f.x / 1000, y: f.y / 1000 };
  const W = innerWidth, H = innerHeight;
  const relative = settings.mode === 'rel';
  const gain = G.cursorGain(settings.gain, relative);
  if (relative) {
    const n = rel.update(fp, t, gain, cur, W, H);
    cur.x = n.x; cur.y = n.y;
  } else {
    const m = G.absoluteMap(fp, gain);
    cur.x = m.x * W; cur.y = m.y * H;
  }

  const ratio = G.pinchRatio(lm, aspect);
  const th = G.pinchThresholds(settings.pinch);
  cur.close = Math.min(1, Math.max(0, (th.off - ratio) / (th.off - 0.05)));
  cur.seen = true;

  pointerMove(cur.x, cur.y);
  const u = pinch.update(ratio);
  cur.pinched = u.pinched;
  if (u.change === 'down') pointerDown(cur.x, cur.y, 'hand');
  if (u.change === 'up') pointerUp(cur.x, cur.y, 'hand');

  const s = swipe.update(palm, t, settings.swipe && !u.pinched && !run && !grab);
  if (s) cycleFocus(s === 'right' ? 1 : -1);

  if (still.update(G.isOpenHand(lm, aspect) && !u.pinched && !run, palm, t)) release();

  renderCursor();
}

function handLost() {
  filter.reset(); rel.reset(); swipe.reset(); still.reset();
  if (pinch.lost() === 'up') pointerUp(cur.x, cur.y, 'hand');
  cur.pinched = false; cur.close = 0; cur.seen = false;
  setHover(null);
  if (!el.cursor.hidden) renderCursor();
}

/* ---------- Kamera und Modell ---------- */

// Rechenweg: GPU ist auf Apple-Silicon meist schnell, auf älteren Intel-Macs aber oft viel langsamer als CPU.
// ?rechner=cpu oder ?rechner=gpu erzwingt einen Weg, sonst startet GPU und wechselt bei Langsamkeit auf CPU.
const forced = (new URLSearchParams(location.search).get('rechner') || '').toUpperCase();
let delegate = forced === 'CPU' ? 'CPU' : 'GPU';
let vision = null;
let slow = [];
let switching = false;
let swapping = false; // während des Wechsels keine Erkennung, damit das neue Modell schnell lädt

async function makeLandmarker(d) {
  if (!vision) {
    const { FilesetResolver, HandLandmarker } = await import(`${VISION}/vision_bundle.mjs`);
    vision = { HandLandmarker, fileset: await FilesetResolver.forVisionTasks(`${VISION}/wasm`) };
  }
  return vision.HandLandmarker.createFromOptions(vision.fileset, {
    baseOptions: { modelAssetPath: MODEL, delegate: d },
    runningMode: 'VIDEO',
    numHands: 2,
    minHandDetectionConfidence: 0.5,
    minHandPresenceConfidence: 0.5,
    minTrackingConfidence: 0.5,
  });
}

async function createLandmarker() {
  try {
    return await makeLandmarker(delegate);
  } catch (e) {
    if (delegate === 'CPU') throw e;
    delegate = 'CPU';
    return makeLandmarker('CPU');
  }
}

// Nach dem Einschwingen: liegt die Rechenzeit auf der GPU dauerhaft über 60 ms, auf CPU umstellen.
function checkSpeed(inferMs) {
  if (delegate !== 'GPU' || forced === 'GPU' || switching) return;
  slow.push(inferMs);
  if (slow.length < 8) return; // 3 Bilder Anlauf, dann Median aus 5
  const recent = slow.slice(-5).sort((a, b) => a - b);
  slow = [];
  if (recent[2] <= 60) { switching = true; return; } // schnell genug, nicht weiter prüfen
  switching = true;
  swapping = true;
  setStatus('Grafikkarte zu langsam, wechsle auf Prozessor …');
  makeLandmarker('CPU').then((lm) => {
    const old = landmarker;
    landmarker = lm;
    delegate = 'CPU';
    lastVideoTime = -1;
    meter.reset();
    old?.close?.();
    setStatus('Kamera läuft (Prozessor). Hand vor die Kamera halten.');
  }).catch((e) => console.warn('CPU-Wechsel fehlgeschlagen', e)).finally(() => { swapping = false; });
}

function cameraError(e) {
  const name = e?.name || '';
  if (name === 'NotAllowedError') return 'Kamera nicht erlaubt. In Safari unter Einstellungen für diese Website die Kamera erlauben und neu laden.';
  if (name === 'NotFoundError' || name === 'OverconstrainedError') return 'Keine Kamera gefunden. Ist der Mac zugeklappt? Die eingebaute Kamera muss frei sein.';
  if (name === 'SecurityError') return 'Kamera durch Browser-Einstellungen gesperrt. In Safari die Kamera für diese Website erlauben.';
  if (name === 'NotReadableError') return 'Die Kamera wird gerade von einer anderen App benutzt.';
  return null;
}

async function startCamera() {
  if (running) { stopCamera(); return; }
  if (!window.isSecureContext || !navigator.mediaDevices?.getUserMedia) {
    setStatus('Kamera geht nur über https. Bitte die Seite über ihre https-Adresse öffnen.', 'error');
    return;
  }
  el.btnCamera.disabled = true;
  el.btnCamera.textContent = 'Lädt …';
  setStatus('Kamera und Handmodell werden geladen …');
  try {
    const camP = navigator.mediaDevices.getUserMedia({
      video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }, audio: false,
    });
    const modelP = landmarker ? Promise.resolve(landmarker) : createLandmarker();
    modelP.catch(() => {}); // Fehler wird unten ausgewertet; verhindert unbehandelte Ablehnung, falls die Kamera zuerst scheitert
    stream = await camP;
    el.video.srcObject = stream;
    await el.video.play();
    try {
      landmarker = await modelP;
    } catch (e) {
      stopStream();
      throw Object.assign(new Error('model'), { model: true, cause: e });
    }
    running = true;
    lastVideoTime = -1;
    meter.reset();
    el.btnCamera.textContent = 'Kamera stoppen';
    el.btnCamera.setAttribute('aria-pressed', 'true');
    el.preview.hidden = !settings.preview;
    setStatus('Kamera läuft. Brille anschließen, Seite im Vollbild, dann Hand vor die Kamera halten.');
    requestAnimationFrame(tick);
  } catch (e) {
    const msg = e?.model
      ? 'Das Handmodell konnte nicht geladen werden. Internetverbindung prüfen und noch einmal starten.'
      : cameraError(e) || `Kamera ließ sich nicht starten (${e?.name || 'unbekannter Fehler'}).`;
    setStatus(msg, 'error');
    el.btnCamera.textContent = 'Kamera starten';
    el.btnCamera.setAttribute('aria-pressed', 'false');
  } finally {
    el.btnCamera.disabled = false;
  }
}

function stopStream() {
  stream?.getTracks().forEach((tr) => tr.stop());
  stream = null;
  el.video.srcObject = null;
}

function stopCamera() {
  running = false;
  stopStream();
  handLost();
  el.preview.hidden = true;
  el.btnCamera.textContent = 'Kamera starten';
  el.btnCamera.setAttribute('aria-pressed', 'false');
  setStatus('Kamera aus');
  if (settings.source === 'hand') el.cursor.hidden = true;
}

function tick() {
  if (!running) return;
  const v = el.video;
  if (!swapping && v.readyState >= 2 && v.currentTime !== lastVideoTime) {
    lastVideoTime = v.currentTime;
    const t0 = performance.now();
    let res = null;
    try { res = landmarker.detectForVideo(v, t0); } catch { res = null; }
    const ms = performance.now() - t0;
    onResult(res, t0, ms);
    checkSpeed(ms);
  }
  requestAnimationFrame(tick);
}

/* ---------- Vorschau ---------- */

const BONES = [[0, 1], [1, 2], [2, 3], [3, 4], [0, 5], [5, 6], [6, 7], [7, 8], [5, 9], [9, 10], [10, 11], [11, 12],
  [9, 13], [13, 14], [14, 15], [15, 16], [13, 17], [17, 18], [18, 19], [19, 20], [0, 17]];
const ctx = el.canvas.getContext('2d');
const css = getComputedStyle(document.documentElement);
const tone = (name) => css.getPropertyValue(name).trim();

function drawPreview(res, idx) {
  if (el.preview.hidden || !ctx) return;
  const { width: w, height: h } = el.canvas;
  const v = el.video;
  ctx.save();
  ctx.translate(w, 0);
  ctx.scale(-1, 1);
  if (v.readyState >= 2) ctx.drawImage(v, 0, 0, w, h);
  ctx.restore();
  const all = res?.landmarks || [];
  all.forEach((lm, i) => {
    const color = i === idx ? tone('--color-accent') : tone('--color-muted');
    ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = 2;
    const px = (p) => [(1 - p.x) * w, p.y * h];
    ctx.beginPath();
    for (const [a, b] of BONES) { const [x1, y1] = px(lm[a]); const [x2, y2] = px(lm[b]); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); }
    ctx.stroke();
    for (const p of lm) { const [x, y] = px(p); ctx.beginPath(); ctx.arc(x, y, 2.5, 0, Math.PI * 2); ctx.fill(); }
  });
}

/* ---------- Messwerte und Status ---------- */

const nf0 = new Intl.NumberFormat('de-DE', { maximumFractionDigits: 0 });
const nf1 = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const nf2 = new Intl.NumberFormat('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

function setStatus(text, kind) {
  el.status.textContent = text;
  if (kind) el.status.dataset.tone = kind; else delete el.status.dataset.tone;
}

setInterval(() => {
  if (!running) { el.fps.textContent = 'aus'; el.rate.textContent = 'aus'; el.infer.textContent = 'aus'; return; }
  el.fps.textContent = nf0.format(meter.fps());
  el.rate.textContent = `${nf0.format(meter.rate() * 100)} %`;
  el.infer.textContent = `${nf0.format(meter.inferMs())} ms`;
  if (settings.source !== 'hand') { setStatus('Maus-Vergleich aktiv. Die Kamera misst weiter.'); return; }
  const handName = { right: 'rechte Hand', left: 'linke Hand', any: 'eine Hand' }[settings.hand];
  if (performance.now() - lastSeen > 600) setStatus(`Keine ${handName === 'eine Hand' ? 'Hand' : handName} im Bild.`);
  else setStatus(`${handName[0].toUpperCase()}${handName.slice(1)} erkannt.`);
}, 300);

let toastTimer = 0;
function toast(text) {
  el.toast.textContent = text;
  el.toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.toast.hidden = true; }, 1600);
}

/* ---------- Zielübung ---------- */

function startDrill() {
  openPanel(null);
  endGrab();
  focusWin(-1, false);
  const r = deskRect();
  run = new G.TargetRun({ count: DRILL_COUNT, w: r.width, h: r.height, radius: settings.tsize, margin: 48 });
  el.desk.classList.add('is-drill');
  el.hud.hidden = false;
  el.hudMiss.textContent = '0';
  showTarget();
  runMeter.reset();
  run.start(performance.now());
}

function showTarget() {
  const c = run.current();
  if (!c) return;
  el.target.hidden = false;
  el.target.style.setProperty('--tx', `${c.x}px`);
  el.target.style.setProperty('--ty', `${c.y}px`);
  el.target.style.setProperty('--r', `${c.r}px`);
  el.targetN.textContent = c.n;
  el.hudN.textContent = c.n;
}

function drillPinch(x, y) {
  const r = deskRect();
  const out = run.pinch(x - r.left, y - r.top, performance.now());
  if (out === 'miss') {
    el.hudMiss.textContent = run.misses;
    el.target.classList.remove('is-miss');
    void el.target.offsetWidth;
    el.target.classList.add('is-miss');
  } else if (out === 'hit') {
    showTarget();
  } else if (out === 'done') {
    finishDrill();
  }
}

function finishDrill() {
  const s = run.summary();
  const runs = readStore(KEY_RUNS, []);
  const n = (runs[0]?.n || 0) + 1;
  runs.unshift({
    n, source: settings.source, mode: settings.mode, hand: settings.hand,
    gain: settings.gain, smooth: settings.smooth, pinch: settings.pinch, tsize: settings.tsize,
    totalMs: s.totalMs, meanMs: s.meanMs, medianMs: s.medianMs, times: s.times, misses: s.misses,
    at: new Date().toISOString(), area: `${Math.round(run.w)}x${Math.round(run.h)}`,
    ...(settings.source === 'hand' && {
      fps: runMeter.fps(), rate: runMeter.rate(), inferMs: runMeter.inferMs(), delegate,
    }),
  });
  writeStore(KEY_RUNS, runs.slice(0, 40));
  stopDrill();
  renderRuns();
  openPanel('drill');
  toast(`Fertig: ${nf1.format(s.totalMs / 1000)} s, ${s.misses} Fehlgriffe`);
}

function stopDrill() {
  run = null;
  el.desk.classList.remove('is-drill');
  el.hud.hidden = true;
  el.target.hidden = true;
}

const SIZE_NAME = { 24: 'klein', 36: 'mittel', 52: 'groß' };

function renderRuns() {
  const runs = readStore(KEY_RUNS, []);
  const body = el.runs.tBodies[0];
  body.replaceChildren();
  el.runs.hidden = runs.length === 0;
  el.runsEmpty.hidden = runs.length > 0;
  el.btnExport.disabled = runs.length === 0;
  renderEval(runs);
  const best = runs.reduce((b, r) => (b === null || r.totalMs < b.totalMs ? r : b), null);
  for (const r of runs) {
    const tr = document.createElement('tr');
    if (runs.length > 1 && r === best) tr.classList.add('is-best');
    const input = r.source === 'mouse' ? 'Maus' : `Hand, ${r.mode === 'rel' ? 'Tisch' : 'Luft'}`;
    const conf = r.source === 'mouse'
      ? `Ziele ${SIZE_NAME[r.tsize] || r.tsize}`
      : `Empf. ${r.gain}, Glättung ${r.smooth}, Pinch ${r.pinch}, Ziele ${SIZE_NAME[r.tsize] || r.tsize}`;
    const cells = [
      [String(r.n), ''], [input, ''], [conf, ''],
      [`${nf1.format(r.totalMs / 1000)} s`, 'num'], [seconds(r.medianMs), 'num'], [String(r.misses), 'num'],
    ];
    for (const [text, cls] of cells) {
      const td = document.createElement('td');
      td.textContent = text;
      if (cls) td.className = cls;
      tr.append(td);
    }
    if (r.fps !== undefined) {
      addMeta(tr.cells[2], `${nf0.format(r.fps)} Bilder/s, Hand erkannt ${nf0.format(r.rate * 100)} %, Rechenzeit ${nf0.format(r.inferMs)} ms`);
    }
    body.append(tr);
  }
}

function seconds(ms) { return Number.isFinite(ms) ? `${nf2.format(ms / 1000)} s` : '–'; }

function addMeta(cell, text, tone) {
  const span = document.createElement('span');
  span.className = 'runs__meta';
  span.textContent = text;
  if (tone) span.dataset.tone = tone;
  cell.append(span);
}

/* ---------- Auswertung Hand gegen Maus ---------- */

const VARIANT_NAME = { mouse: 'Maus', abs: 'Luft', rel: 'Tisch' };
const VERDICT = {
  ok: 'alltagstauglich',
  slow: 'zu langsam',
  misses: 'zu viele Fehlgriffe',
  'slow-and-misses': 'zu langsam, zu viele Fehlgriffe',
  'no-mouse': 'Maus-Läufe in dieser Zielgröße fehlen',
};

function renderEval(runs) {
  const rows = evaluate(runs);
  el.evalBox.hidden = rows.length === 0;
  const body = el.evalTable.tBodies[0];
  body.replaceChildren();
  for (const r of rows) {
    const tr = body.insertRow();
    const cells = [
      `${VARIANT_NAME[r.variant]}, ${SIZE_NAME[r.tsize] || r.tsize}`, seconds(r.medianMs),
      r.ratio === null ? '–' : `${nf2.format(r.ratio)}-fach`, nf1.format(r.misses),
    ];
    cells.forEach((text, i) => {
      const td = tr.insertCell();
      td.textContent = text;
      if (i) td.className = 'num';
    });
    const count = `${r.count} von ${RUNS_NEEDED} Läufen`;
    if (r.verdict === null) { addMeta(tr.cells[0], count); continue; }
    const early = r.preliminary && r.verdict !== 'no-mouse' ? 'vorläufig ' : '';
    addMeta(tr.cells[0], `${early}${VERDICT[r.verdict]}`, r.verdict === 'ok' ? 'ok' : r.verdict === 'no-mouse' ? '' : 'error');
    addMeta(tr.cells[0], count);
  }
}

/* ---------- Armmüdigkeit und Export ---------- */

const fatigueInputs = $$('input[data-fatigue]');

function renderFatigue() {
  const saved = readStore(KEY_FATIGUE, {});
  for (const i of fatigueInputs) {
    const v = saved[i.dataset.fatigue] || 0;
    i.value = v;
    $(`output[data-fatigue-out="${i.dataset.fatigue}"]`).textContent = v || 'offen';
    i.setAttribute('aria-valuetext', v ? String(v) : 'offen');
  }
}

for (const i of fatigueInputs) {
  i.addEventListener('input', () => {
    writeStore(KEY_FATIGUE, { ...readStore(KEY_FATIGUE, {}), [i.dataset.fatigue]: Number(i.value) });
    renderFatigue();
  });
}

function exportRuns() {
  // BOM, damit Excel die Umlaute richtig liest.
  const blob = new Blob(['\uFEFF', toCsv(readStore(KEY_RUNS, []), readStore(KEY_FATIGUE, {}))], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `handtest-${new Date().toLocaleDateString('sv-SE')}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

/* ---------- Panels, Knöpfe, Tastatur ---------- */

const PANELS = { help: $('#panel-help'), settings: $('#panel-settings'), drill: $('#panel-drill') };
const PANEL_BTNS = { help: $('#btn-help'), settings: $('#btn-settings'), drill: $('#btn-drill') };

function openPanel(name) {
  for (const [k, p] of Object.entries(PANELS)) {
    const on = k === name;
    p.hidden = !on;
    PANEL_BTNS[k].setAttribute('aria-expanded', String(on));
  }
}
for (const [k, b] of Object.entries(PANEL_BTNS)) {
  b.addEventListener('click', () => {
    if (run) stopDrill();
    openPanel(PANELS[k].hidden ? k : null);
  });
}

el.btnCamera.addEventListener('click', startCamera);
el.btnFull.addEventListener('click', () => {
  const d = document;
  if (d.fullscreenElement || d.webkitFullscreenElement) (d.exitFullscreen || d.webkitExitFullscreen)?.call(d);
  else {
    const root = d.documentElement;
    (root.requestFullscreen || root.webkitRequestFullscreen)?.call(root);
  }
});
$('#btn-drill-start').addEventListener('click', startDrill);
$('#btn-drill-clear').addEventListener('click', () => { writeStore(KEY_RUNS, []); writeStore(KEY_FATIGUE, {}); renderRuns(); renderFatigue(); toast('Liste geleert'); });

el.btnExport.addEventListener('click', exportRuns);

el.form.addEventListener('input', formToSettings);
el.form.addEventListener('change', formToSettings);
for (const i of $$('input[name="tsize"]')) i.addEventListener('change', formToSettings);

$$('[data-count]').forEach((b) => b.addEventListener('click', () => {
  const out = b.closest('.win').querySelector('[data-count-out]');
  out.textContent = String(Number(out.textContent) + 1);
}));
$$('.choices').forEach((g) => g.addEventListener('click', (e) => {
  const chip = e.target.closest('.chip');
  if (!chip) return;
  for (const c of g.querySelectorAll('.chip')) c.setAttribute('aria-pressed', String(c === chip));
}));

document.addEventListener('keydown', (e) => {
  const typing = e.target.closest?.('input, textarea, select');
  if (e.key === 'Escape') {
    if (run) { stopDrill(); toast('Übung abgebrochen'); } else openPanel(null);
    return;
  }
  if (typing) return;
  if (e.key === 'ArrowRight') cycleFocus(1);
  if (e.key === 'ArrowLeft') cycleFocus(-1);
});

// Maus als Vergleich: gleicher Cursor, Klick statt Pinch, Pfeiltasten statt Wischen.
document.addEventListener('pointermove', (e) => {
  if (settings.source !== 'mouse') return;
  cur.x = e.clientX; cur.y = e.clientY; cur.seen = true; cur.close = cur.pinched ? 1 : 0;
  pointerMove(cur.x, cur.y);
  renderCursor();
});
document.addEventListener('pointerdown', (e) => {
  if (settings.source !== 'mouse' || e.button !== 0) return;
  if (!el.desk.contains(e.target) || e.target.closest('.panel')) return;
  cur.pinched = true; renderCursor();
  pointerDown(e.clientX, e.clientY, 'mouse');
});
document.addEventListener('pointerup', (e) => {
  if (settings.source !== 'mouse') return;
  cur.pinched = false; renderCursor();
  pointerUp(e.clientX, e.clientY, 'mouse');
});

let resizeTimer = 0;
addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => { for (const w of wins) { const p = pos.get(w); if (p) setPos(w, p.x, p.y); } }, 100);
});

/* ---------- Start ---------- */

settingsToForm();
applySettings();
layoutWindows();
renderRuns();
renderFatigue();

// Für automatische Tests ohne Kamera: künstliche Handergebnisse einspeisen.
window.handtest = {
  feed: (res, t = performance.now()) => onResult(res, t, 0),
  state: () => ({ cur: { ...cur }, focusIndex, grab: grab?.kind || null, drill: Boolean(run), settings: { ...settings }, delegate }),
};
