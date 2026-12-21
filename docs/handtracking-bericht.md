# Handtracking für die XREAL One Pro: Bericht

Stand 21.12.2026. Kennzeichnung: [F] Fakt mit Quelle, [C] Community- oder Testbericht, [H] eigene Einschätzung.

## 1. XREAL Eye mit eingebauter Gestensteuerung

- [F] Die Gestensteuerung braucht die XREAL Eye, eine RGB-Kamera, die in die Mitte des Brillengestells gesteckt wird. Sie ist ab Werk aus und wird im OSD unter Additional > Lab > Gesture Controls eingeschaltet. ([before you begin](https://tutorials.xreal.com/docs/glasses/one-series/gesture/before-you-begin), [FAQ](https://tutorials.xreal.com/docs/glasses/one-series/gesture/faq))
- [F] XREAL nennt die Funktion ausdrücklich experimentell: „Gesture control is currently experimental“. Gesten können sich je nach Firmware ändern. (ebd.)
- [F] Die Brille schickt die Gesten als Maus- und Tastensignal an das angeschlossene Gerät. Laut XREAL geht das mit Android, iPhone/iPad oder einem „computer with DP input“, also auch mit einem Mac über USB-C. Unter macOS/Windows funktionieren im Handrücken-Menü nur Scrollen, Blättern und Wiedergabe, Zurück und Letzte Apps nicht. (ebd.)
- [F] Pinch heißt: Fingerspitzen unter etwa 2,2 cm, rund 300 ms halten. Hände vor dem Körper zwischen Brust- und Kopfhöhe, nicht auf den Beinen. Alle 20 bis 30 Minuten Pause. Nicht zusammen mit dem 3D-Modus nutzbar. Gegenlicht und Dunkelheit führen zum Verlust der Hand. ([Tipps](https://tutorials.xreal.com/docs/glasses/one-series/gesture/tips-and-precautions))
- [F] Die Eye kostet 99 USD und ist vor allem für 6DoF und Fotos/Videos gedacht. ([Android Central](https://www.androidcentral.com/gaming/virtual-reality/xreal-one-pro-and-xreal-eye-deliver-a-new-vision-for-smart-glasses), [Best Buy](https://www.bestbuy.com/product/eye-detachable-camera-for-ar-glasses-12mp-1080p-60fps-video-6-dof-for-xreal-one-and-xreal-one-pro-black/CZTVG22G83))
- [C] Laut einer Fremdseite kam die Funktion mit Firmware 1.9.1 (August 2026); eine offizielle Bestätigung dafür habe ich nicht gefunden. ([wornxr](https://wornxr.com/hubs/xreal-firmware))
- [C] Expert Reviews: Die Arme ermüden schnell, weil die Hand direkt vors Gesicht muss, und rät von der Eye für Gesten ab. Tom's Hardware kritisiert die Bildqualität der Eye. ([Expert Reviews](https://www.expertreviews.co.uk/beauty-wellness/wearables/x-real-one-pro-plus-review-the-most-advanced-ar-display-glasses), [Tom's Hardware](https://www.tomshardware.com/uk/peripherals/wearable-tech/xreal-one-pro-review))

## 2. XREAL SDK (für eigene Apps)

- [F] Das SDK hat eine Hand-Tracking-Schnittstelle (seit 3.0 auf Basis von XR Interaction Toolkit / XR Hands), die die Kamera(s) am Gerät nutzt. RGB-Kamera-Zugriff gibt es für die One-Serie nur mit der Eye. SDK 3.1.0 bringt 6DoF für One + Eye. ([Hand Tracking](https://docs.xreal.com/Input%20and%20Interactions/Hand%20Tracking), [RGB Camera](https://docs.xreal.com/Camera/Access%20RGB%20Camera), [SDK 3.1.0](https://docs.xreal.com/Release%20Note/XREAL%20SDK%203.1.0), [Kompatibilität](https://docs.xreal.com/XREALDevices/Compatibility))
- [H] Ob das SDK-Handtracking auf One + Eye offiziell unterstützt ist, ließ sich nicht klären. Es läuft ohnehin nur in Android-Apps (Beam Pro, Android-Handy), nicht am Mac.

## 3. Mac mit eingebauter Kamera und MediaPipe (der eigene Handtest)

- [F] Der MediaPipe Hand Landmarker läuft im Browser. `detectForVideo` blockiert den Hauptthread, eine GPU-Option gibt es. Offizielle Latenzwerte fürs Web hat Google nicht veröffentlicht. ([Google-Doku](https://developers.google.com/edge/mediapipe/solutions/vision/hand_landmarker/web_js))
- [H] Die Mac-Kamera schaut von vorn auf die Hand, nicht vom Kopf aus. Die Hand kann damit tiefer bleiben (Tisch-Modus), das ist ergonomisch besser als bei der Eye. Dafür hängt alles davon ab, wie das Display geneigt ist. Die Latenz misst der Test selbst (Anzeige „Rechenzeit“ und „Bilder pro Sekunde“).

## 4. Alternativen

- Ultraleap Leap Motion Controller 2: [F] offiziell macOS ab 11 ([Ultraleap](https://www.ultraleap.com/product/leap-2/)). [H] Wie gut die Software auf aktuellen Macs gepflegt ist, ist offen; vor dem Kauf auf der Download-Seite nachsehen.
- Mudra Link (EMG-Armband): [F] meldet sich als Bluetooth-Maus, unter den unterstützten Geräten steht die XREAL Beam Pro. Preis je nach Quelle 349 bis 499 USD. ([MIXED](https://mixed-news.com/en/mudra-link-499-emg-wristband-bluetooth-hid-xreal-rokid/), [UploadVR](https://uploadvr.com/mudra-link-is-a-200-meta-neural-wristband-alternative-for-any-device))
- Meta Neural Band: [F] funktioniert bisher nur mit der Meta Ray-Ban Display und wird nicht einzeln verkauft. Zur CES 2026 gab es nur Prototypen für andere Geräte. ([Meta CES 2026](https://www.meta.com/blog/ces-2026-meta-ray-ban-display-teleprompter-emg-handwriting-garmin-unified-cabin-university-of-utah-tetraski/)) Für Artem also derzeit nicht nutzbar.
- Ring-Controller: [C] KiWear (Kickstarter 299 USD) hat einen Maus-Modus, ist aber auf ein Handy angewiesen und lief nicht mit jeder Brille. Mit XREAL ist er nicht bestätigt. ([UploadVR](https://www.uploadvr.com/kiwear-ring-is-an-intriguing-answer-to-xrs-portable-input-problem/), [vr.org](https://vr.org/articles/kiwear-ring-299-gesture-control-index-finger-2026))

## 5. Ergonomie

- [F] „Gorilla Arm“ ist gut belegt: Consumed Endurance (CHI 2014) und NICER (2024) messen, wie schnell die Arme bei Gesten in der Luft ermüden. ([CE-Paper](https://www.lri.fr/~anab/teaching/evaluation/papers/consumed-endurance.pdf), [NICER](https://arxiv.org/html/2406.08875v1), [Purdue](https://research.purdue.edu/news/study-researches-gorilla-arm-fatigue-in-mid-air-computer-usage/))
- [H] Für Fenstersteuerung über längere Zeit ist alles mit gehobenem Arm (Eye, „In der Luft“) nur kurz angenehm. Tisch-Gesten, Armband oder Trackpad schonen die Arme.

## 6. Empfehlung

1. Zuerst den kostenlosen Handtest am Mac machen: drei Durchgänge der Zielübung je Variante („Maus“, „In der Luft“, „Auf dem Tisch“), Zielgröße Mittel und Klein.
2. Die XREAL Eye lohnt sich nur bedingt. Für Gesten ist sie offiziell experimentell, verlangt den Arm in Brust- bis Kopfhöhe und wird in Tests kritisch gesehen. Interessant wird sie, wenn Artem ohnehin 6DoF, Fotos oder SDK-Experimente will; für 99 USD ist sie dann ein vertretbarer Versuch, mit Rückgaberecht kaufen.
3. Wenn Handsteuerung im Alltag das Ziel ist und die Tisch-Variante im Test brauchbar wirkt, als Nächstes eher ein Armband (Mudra Link) prüfen als die Eye. Die Leap 2 nur, wenn die macOS-Software aktuell ist.

Messwerte, die beim Vergleich zählen:
- Zeit pro Ziel (Median aus drei Läufen) im Verhältnis zur Maus
- Fehlgriffe pro Lauf, besonders bei kleinen Zielen
- Erkennungsrate („Hand erkannt“) und Bilder pro Sekunde, Rechenzeit in ms
- subjektiv: Armmüdigkeit nach 5 Minuten auf einer Skala von 1 bis 10

Faustregel [H]: Liegt die Zeit pro Ziel bei höchstens dem Doppelten der Maus und gibt es weniger als einen Fehlgriff pro Lauf, ist Handsteuerung alltagstauglich.
