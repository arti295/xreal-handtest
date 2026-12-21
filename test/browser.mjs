// Browser-Prüfung ohne echte Kamera: Chromium mit Fake-Kamera, künstliche Handpunkte, Maus-Zielübung.
// Aufruf: node test/browser.mjs <playwright-pfad> <url> <screenshot-ordner>
import { createRequire } from 'node:module';
const [pwPath, url, shots] = process.argv.slice(2);
const { chromium } = createRequire(import.meta.url)(pwPath);

const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  args: ['--use-fake-ui-for-media-stream', '--use-fake-device-for-media-stream'],
});
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
const errors = [];
page.on('console', (m) => { if (m.type() === 'error' && !/^INFO:/.test(m.text())) errors.push(`console: ${m.text()}`); });
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
const ok = (cond, msg) => { console.log(`${cond ? 'OK  ' : 'FAIL'} ${msg}`); if (!cond) process.exitCode = 1; };

await page.goto(url, { waitUntil: 'load' });
await page.waitForTimeout(800);
await page.screenshot({ path: `${shots}/1-start.png` });
ok(await page.locator('#panel-help').isVisible(), 'Anleitung sichtbar beim Start');
ok((await page.locator('.win').count()) === 4, 'vier Fenster');

// Künstliche Hand: Handfläche an Position (x,y) im ungespiegelten Kamerabild.
const handAt = (x, y, pinch) => {
  const lm = Array.from({ length: 21 }, () => ({ x, y, z: 0 }));
  lm[0] = { x, y: y + 0.2, z: 0 };
  [[5, -0.06], [9, -0.02], [13, 0.02], [17, 0.06]].forEach(([m, dx]) => {
    lm[m] = { x: x + dx, y: y - 0.05, z: 0 };
    lm[m + 1] = { x: x + dx, y: y - 0.12, z: 0 };
    lm[m + 2] = { x: x + dx, y: y - 0.17, z: 0 };
    lm[m + 3] = { x: x + dx, y: y - 0.21, z: 0 };
  });
  lm[4] = pinch ? { x: lm[8].x + 0.005, y: lm[8].y + 0.005, z: 0 } : { x: x - 0.2, y, z: 0 };
  return { landmarks: [lm], handedness: [[{ categoryName: 'Left', score: 0.95, index: 0 }]] };
};

// Hand-Pfad: Fenster "Notizen" greifen und verschieben.
const win = page.locator('.win').first();
const before = await win.boundingBox();
const winCenter = { x: before.x + before.width / 2, y: before.y + 30 };
// absolute Abbildung umkehren: Gain bei Stufe 5 = 1,75, Mitte (0.5, 0.55), gespiegelt.
const toCam = (px, py) => {
  const nx = px / 1920, ny = py / 1080;
  return { x: 1 - ((nx - 0.5) / 1.75 + 0.5), y: (ny - 0.5) / 1.75 + 0.55 };
};
let t = 1000;
const feed = async (p, pinch, n = 1) => { for (let i = 0; i < n; i++) { t += 33; await page.evaluate(([r, tt]) => window.handtest.feed(r, tt), [handAt(p.x, p.y, pinch), t]); } };
const c0 = toCam(winCenter.x, winCenter.y);
await feed(c0, false, 40);
const st0 = await page.evaluate(() => window.handtest.state());
ok(Math.abs(st0.cur.x - winCenter.x) < 25 && Math.abs(st0.cur.y - winCenter.y) < 25, `Cursor folgt der Hand (${st0.cur.x.toFixed(0)}, ${st0.cur.y.toFixed(0)})`);
await feed(c0, true, 4);
ok((await page.evaluate(() => window.handtest.state())).grab === 'win', 'Pinch greift das Fenster');
for (let k = 1; k <= 30; k++) await feed(toCam(winCenter.x + k * 10, winCenter.y + k * 5), true, 1);
await feed(toCam(winCenter.x + 300, winCenter.y + 150), true, 20);
await feed(toCam(winCenter.x + 300, winCenter.y + 150), false, 4);
const after = await win.boundingBox();
ok(after.x - before.x > 200 && after.y - before.y > 90, `Fenster verschoben um ${Math.round(after.x - before.x)}, ${Math.round(after.y - before.y)} px`);
ok((await page.evaluate(() => window.handtest.state())).grab === null, 'Pinch lösen lässt los');

// Pinch-Klick auf "Antippen".
const btn = page.locator('[data-count]');
const bb = await btn.boundingBox();
const cb = toCam(bb.x + bb.width / 2, bb.y + bb.height / 2);
await feed(cb, false, 30);
await feed(cb, true, 4);
await feed(cb, false, 4);
ok((await page.locator('[data-count-out]').textContent()) === '1', 'Pinch-Klick zählt einen Treffer');

// Wischen nach rechts fokussiert ein Fenster.
await feed({ x: 0.6, y: 0.5 }, false, 30);
for (let k = 0; k < 8; k++) await feed({ x: 0.6 - k * 0.05, y: 0.5 }, false, 1);
ok((await page.evaluate(() => window.handtest.state())).focusIndex >= 0, 'Wischen fokussiert ein Fenster');
await page.screenshot({ path: `${shots}/2-hand.png` });

// Maus-Vergleich und Zielübung.
await page.click('#btn-settings');
await page.check('input[name=source][value=mouse]');
ok((await page.evaluate(() => window.handtest.state())).settings.source === 'mouse', 'Eingabe auf Maus umgestellt');
await page.screenshot({ path: `${shots}/3-settings.png` });
await page.click('#btn-drill');
await page.click('#btn-drill-start');
await page.mouse.click(5, 300);
for (let i = 0; i < 10; i++) {
  const tb = await page.locator('#target').boundingBox();
  await page.mouse.move(tb.x + tb.width / 2, tb.y + tb.height / 2);
  await page.mouse.down(); await page.mouse.up();
  await page.waitForTimeout(30);
}
await page.waitForTimeout(200);
const rows = await page.locator('#runs tbody tr').count();
ok(rows === 1, 'Zielübung ergibt eine Ergebniszeile');
const missCell = await page.locator('#runs tbody tr td').nth(5).textContent();
ok(missCell === '1', `Fehlgriff gezählt (${missCell})`);
await page.screenshot({ path: `${shots}/4-results.png` });

// Echte Kamera-Pipeline mit Fake-Kamera und MediaPipe vom CDN.
await page.click('#btn-settings');
await page.check('input[name=source][value=hand]');
await page.click('#btn-camera');
try {
  await page.waitForFunction(() => /Kamera stoppen/.test(document.querySelector('#btn-camera').textContent) || document.querySelector('#status').dataset.tone === 'error', null, { timeout: 60000 });
} catch { /* unten gemeldet */ }
await page.waitForTimeout(22000);
const status = await page.locator('#status').textContent();
const fps = await page.locator('#m-fps').textContent();
ok(/Kamera stoppen/.test(await page.locator('#btn-camera').textContent()), `Kamera und Modell laufen (Status: ${status}, Bilder/s: ${fps})`);
const fpsNum = Number(fps.replace(',', '.')) || 0;
const del = (await page.evaluate(() => window.handtest.state())).delegate;
ok(fpsNum >= 5, `flüssig genug nach Auto-Umschaltung (Rechenweg: ${del}, Bilder/s: ${fps})`);
await page.screenshot({ path: `${shots}/5-camera.png` });

ok(errors.length === 0, `keine Konsolenfehler${errors.length ? `: ${errors.join(' | ')}` : ''}`);
await browser.close();
