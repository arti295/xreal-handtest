# Handtest für die XREAL One Pro

Kleiner Browser-Test: Lassen sich Fenster mit der Hand steuern, wenn die Brille am MacBook hängt und die eingebaute Kamera die Hand sieht?

## Aufruf

1. Brille per USB-C anschließen, unter Systemeinstellungen > Displays als Bildschirm nutzen (Spiegeln ist am einfachsten).
2. https://arti295.github.io/xreal-handtest/ in Safari öffnen, Fenster auf die Brille ziehen, Vollbild.
3. „Kamera starten“ und den Zugriff erlauben. Hand etwa 40 bis 60 cm vor die Kamera halten.

Lokal geht es auch, aber nur über einen Webserver auf `localhost` (die Kamera braucht https oder localhost), z. B. `python3 -m http.server` im Projektordner und dann `http://localhost:8000`.

## Gesten

| Geste | Wirkung |
|---|---|
| Daumen an Zeigefinger (Pinch) | greifen, klicken |
| Pinch halten und bewegen | Fenster verschieben |
| Schnell nach links oder rechts wischen | nächstes Fenster |
| Offene Hand kurz ruhig halten | alles loslassen |

## Tisch-Modus

In den Einstellungen unter „Cursor“ „Auf dem Tisch“ wählen. Der Cursor bewegt sich dann relativ, wie bei einem Trackpad: Die Hand bleibt auf oder knapp über dem Tisch, das Display etwas nach hinten neigen, damit sie im Bild ist. Das schont die Arme bei längerem Arbeiten.

## Zielübung

Zehn Ziele erscheinen nacheinander und werden per Pinch getroffen. Gemessen werden Gesamtzeit, Zeit pro Ziel und Fehlgriffe (Pinch daneben). Die Einstellungen werden mitgeschrieben, so lassen sich „In der Luft“, „Auf dem Tisch“ und „Maus zum Vergleich“ direkt nebeneinanderstellen.

## Datenschutz

Das Kamerabild bleibt lokal. Die Handerkennung (MediaPipe Hand Landmarker) läuft im Browser; aus dem Netz geladen werden nur Programmcode, Handmodell und Schriften. Übungsergebnisse liegen nur im Speicher dieses Browsers.

## Tests

`node --test test/gestures.test.mjs` prüft die Gestenlogik ohne Kamera.

## Weiterarbeiten am Mac Neo

```
git clone https://github.com/arti295/xreal-handtest
cd xreal-handtest
claude
```

Claude Code liest beim Start `CLAUDE.md` (Ziel, Stand, Regeln, nächste Schritte). Die Seite lokal starten:

```
python3 -m http.server 8000
```

und im Browser http://localhost:8000 öffnen.

Hintergrund in `docs/`: `handtracking-bericht.md` (Handtracking-Optionen, Empfehlung zur XREAL Eye), `xreal-kurzfassung.md` (Kurzfassung des XREAL-One-Pro-Berichts) und `xreal-bericht-gesamt.md` (vollständiger Bericht).
