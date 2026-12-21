# Handtest für die XREAL One Pro

Arbeitsanweisungen für Claude Code in diesem Repo (Remote: https://github.com/arti295/xreal-handtest, Seite: https://arti295.github.io/xreal-handtest/).

## Ziel

Artem besitzt eine XREAL One Pro (AR-Brille, X1-Chip, 3DoF, keine eigene Kamera). Die XREAL Eye (Steckkamera) hat er nicht gekauft (Stand 21.12.2026). Frage des Projekts: Lassen sich Fenster per Hand steuern, wenn die Brille als Bildschirm am MacBook ("Mac Neo") hängt und die eingebaute Kamera des MacBooks die Hand sieht? Die Brille ist dabei nur Bildschirm.

## Stand (21.12.2026)

Fertig:
- Browser-Test (`index.html`, `js/`, `css/`): Handerkennung mit MediaPipe Hand Landmarker im Browser (tasks-vision 0.10.14 und Modell von CDN geladen), Kamerabild bleibt lokal.
- Gesten: Pinch greift/klickt, Pinch halten und bewegen verschiebt Fenster, schnelles Wischen wechselt das Fenster, offene Hand ruhig halten lässt los.
- Cursor-Modi "In der Luft" (absolut) und "Auf dem Tisch" (relativ wie Trackpad), Eingabe "Maus zum Vergleich".
- Einstellungen: Hand, Empfindlichkeit, Glättung (One-Euro-Filter), Pinch-Schwelle, Wischen, Kamera-Vorschau. Gespeichert in localStorage.
- Zielübung: 10 Ziele, misst Gesamtzeit, Median pro Ziel, Fehlgriffe, bei der Hand auch Bilder/s, Erkennungsrate und Rechenzeit über den Lauf; Ergebnisse mit den Einstellungen in localStorage.
- Auswertung "Hand gegen Maus" je Zielgröße nach der Faustregel (letzte drei Läufe mit gleichen Einstellungen), Armmüdigkeit je Cursor-Modus, CSV-Export.
- Messanzeige: Bilder pro Sekunde, Erkennungsrate, Rechenzeit.

Getestet:
- Offline-Tests: 22 von 22 bestanden (15 Gestenlogik, 7 Auswertung). Auf dem Neo ist kein Node installiert, dort liefen sie im Browser mit nachgebildetem `node:test`/`assert`.
- Zielübung mit Auswertung und Export am Neo im Browser mit künstlicher Maus und künstlichen Handpunkten durchgespielt.
- `test/browser.mjs` wurde auf dem Entwicklungsrechner mit Chrome-Fake-Kamera und künstlichen Handpunkten gefahren (Greifen, Verschieben, Pinch-Klick, Wischen, Maus-Zielübung, Kamera-Pipeline). Braucht Playwright, das hier nicht installiert ist; nur nach Artems Okay einrichten.

Nicht getestet:
- Mit echter Hand, echter Kamera und Brille am Neo. Das ist der nächste Schritt.

## Dateien

| Pfad | Inhalt |
|---|---|
| `index.html` | Seite mit vier Testfenstern, Einstellungen, Zielübung, Anleitung |
| `js/app.js` | Kamera, MediaPipe, Cursor, Greifen/Verschieben, Zielübung, Speichern; `window.handtest` als Testschnittstelle (`feed`, `state`) |
| `js/gestures.js` | reine Gestenlogik ohne DOM: OneEuro, PinchDetector, SwipeDetector, HoldStillDetector, absoluteMap, RelativeCursor, RateMeter, TargetRun |
| `js/evaluate.js` | reine Auswertung ohne DOM: median, evaluate (Hand gegen Maus), toCsv |
| `css/` | `tokens.css`, `base.css`, `app.css` (dunkles Design, auf der Brille wirkt Schwarz durchsichtig) |
| `test/gestures.test.mjs` | Offline-Tests der Gestenlogik (node:test, keine Pakete nötig) |
| `test/evaluate.test.mjs` | Offline-Tests der Auswertung |
| `test/browser.mjs` | Browser-Prüfung mit Playwright und Chrome-Fake-Kamera: `node test/browser.mjs <playwright-pfad> <url> <screenshot-ordner>` |
| `docs/handtracking-bericht.md` | Handtracking-Optionen (XREAL Eye, SDK, MediaPipe am Mac, Leap, Mudra, Ergonomie) mit Empfehlung |
| `docs/xreal-kurzfassung.md` | Kurzfassung des XREAL-One-Pro-Berichts |
| `docs/xreal-bericht-gesamt.md` | vollständiger XREAL-One-Pro-Bericht (ca. 186 KB, nur bei Bedarf gezielt lesen) |

## Testen

1. Offline: `node --test test/*.test.mjs` (Node ab 18, keine Pakete nötig; auf dem Neo fehlt Node).
2. Lokal: `python3 -m http.server 8000` im Repo-Ordner, dann http://localhost:8000 öffnen.
3. Die Kamera geht nur über https oder localhost, nicht über `file://` und nicht über eine LAN-IP mit http.
4. Online: https://arti295.github.io/xreal-handtest/ (GitHub Pages aus `main`).
5. Mit Brille: per USB-C anschließen, unter Systemeinstellungen > Displays als Bildschirm nutzen (Spiegeln ist am einfachsten), Seite in Safari auf die Brille ziehen, Vollbild, "Kamera starten", Hand 40 bis 60 cm vor die Kamera.

## Regeln (von Artem)

- Keine Firmware- oder Systemänderung an der Brille oder am Neo.
- Nichts installieren (auch keine pip-, brew- oder npm-Pakete) ohne Artems ausdrückliches Okay. Vorher sagen, was und warum.
- Nichts Destruktives. Reversible Lösungen bevorzugen.
- Fakten und Hypothesen trennen (in den Berichten: [F] Fakt mit Quelle, [C] Community/Test, [H] eigene Einschätzung).
- Keine erfundenen Schnittstellen, Gesten, Firmware-Funktionen oder Quellen. Was sich nicht belegen lässt, als offen kennzeichnen.
- Keine Geheimnisse, Tokens, E-Mail-Adressen oder privaten Daten ins Repo.
- Antworten auf Deutsch, kurz, Kernaussage zuerst.

## Nächste Schritte

1. Browser-Test mit Brille am Neo: Zielübung je drei Durchgänge "In der Luft", "Auf dem Tisch" und "Maus zum Vergleich", Zielgröße Mittel und Klein. Vergleichen: Zeit pro Ziel (Median) im Verhältnis zur Maus, Fehlgriffe pro Lauf, Erkennungsrate, Bilder/s, Rechenzeit, Armmüdigkeit nach 5 Minuten (1 bis 10). Faustregel [H]: höchstens doppelte Maus-Zeit pro Ziel und weniger als ein Fehlgriff pro Lauf = alltagstauglich.
2. Bei gutem Ergebnis: echte macOS-Fenster per Python + MediaPipe steuern (Cursor bewegen, klicken, Fenster ziehen). Braucht die Freigabe unter Bedienungshilfen (und Kamera) in den Systemeinstellungen, die Artem selbst erteilt. Python-Pakete (z. B. mediapipe, opencv) nur nach Artems Okay installieren, bevorzugt in einer venv im Projektordner, damit es rückstandslos entfernbar bleibt.
3. Entscheidung XREAL Eye anhand von `docs/handtracking-bericht.md` und den Testergebnissen: Eye-Gesten sind laut XREAL experimentell und verlangen den Arm in Brust- bis Kopfhöhe; bei brauchbarem Tisch-Modus eher Armband (Mudra Link) prüfen.
