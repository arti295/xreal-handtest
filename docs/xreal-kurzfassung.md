# XREAL One Pro: Kurzfassung des Gesamtberichts

Stand der Recherche: 21.12.2026. Kurzfassung von `xreal-bericht-gesamt.md` (dort alle Details, Widersprüche und das vollständige Quellenverzeichnis). Nichts davon wurde an der Brille ausprobiert.

Labels wie im Gesamtbericht:

| Label | Bedeutung |
|---|---|
| [OFFIZIELL] | von XREAL (oder Gesetz/Hersteller der Gegenstelle) dokumentiert |
| [COMMUNITY] | von Dritten nachgewiesen (Code, Messung, Test, Presse); oft an One oder 1S gemessen, nicht an der One Pro |
| [EXPERIMENTELL] | machbar, aber mit der One Pro unerprobt |
| [HYPOTHESE] | begründete Annahme ohne Nachweis |

## 1. Kernaussagen

- Die One Pro ist im Kern ein USB-C-Monitor (2× Sony Micro-OLED 1080p, bis 120 Hz, 57° Sichtfeld), der 3DoF, raumfestes Bild und Ultrawide im eigenen X1-Chip rechnet. Am Mac läuft sie ohne Zusatzsoftware.
- Für Mac und PC gibt es keine offizielle Programmierschnittstelle. Das XREAL SDK läuft nur auf Android (Beam Pro, einige Samsung-Geräte), Nebula ist eingestellt.
- Inoffiziell meldet sich die Brille als USB-Netzwerkgerät und liefert rohe IMU-Daten (TCP-Port 52998) und einen Steuerkanal (TCP-Port 52999). An der One Pro durch Community-Projekte belegt, kann mit jedem Firmware-Update brechen.
- Eigene Firmware ist nicht realistisch: laut der einzigen Analyse (an der One) signiert, kein dokumentierter Rettungsweg, Garantieausschluss.
- Für Handsteuerung relevant: Die Brille hat keine eigene Kamera. Gesten gibt es nur mit der XREAL Eye und nur experimentell (siehe `handtracking-bericht.md`).

## 2. Architektur

| Merkmal | One Pro | Label, Quelle |
|---|---|---|
| Optik | "X Prism" (Flat-Prism), 57° FOV | [OFFIZIELL] [Produktseite](https://www.xreal.com/one-pro) |
| Displays | Sony 0,55" Micro-OLED je Auge, 1920×1080, max. 120 Hz | [OFFIZIELL] [Spec-Seite](https://tutorials.xreal.com/docs/glasses/one-series/spec) |
| Helligkeit | 700 nits | [OFFIZIELL] [Spec-Seite](https://tutorials.xreal.com/docs/glasses/one-series/spec) |
| Dimmung | elektrochrom, 3 Stufen | [OFFIZIELL] [Spec-Seite](https://tutorials.xreal.com/docs/glasses/one-series/spec) |
| Chip | X1 (Co-Prozessor in der Brille) | [OFFIZIELL] [Spec-Seite](https://tutorials.xreal.com/docs/glasses/one-series/spec) |
| Tracking | 3DoF nativ, 6DoF nur mit XREAL Eye | [OFFIZIELL] [Spec-Seite](https://tutorials.xreal.com/docs/glasses/one-series/spec) |
| Gewicht, Strom | 87 g, kein Akku, Host liefert 5 V/1 A | [OFFIZIELL] [Anschlussanleitung](https://tutorials.xreal.com/docs/glasses/one-series/first-use/connect-device/) |

- X1: Follow (Bild hängt am Kopf) und Anchor (3DoF, mit Eye 6DoF) laufen in der Brille, ebenso Ultrawide, 3D-Modus, Side View, Stabilizer. Motion-to-Photon "~3ms at 120Hz" ist Herstellerangabe ohne unabhängige Messung [OFFIZIELL] ([Produktseite](https://www.xreal.com/one-pro)).
- Die NPU im X1 wird belegt nur für REAL 3D (2D-zu-3D) genutzt [OFFIZIELL] ([XREAL-Blog](https://xreal.com/blog/how-we-built-real-3d-en)).
- Der Host bekommt offiziell keine Lagedaten, für ihn ist die Brille ein Monitor [OFFIZIELL] ([Anschlussanleitung](https://tutorials.xreal.com/docs/glasses/one-series/first-use/connect-device)).
- Optik: ca. 22 % Durchlässigkeit für Umgebungslicht im hellsten Zustand [COMMUNITY, One Pro] ([KGOnTech](https://kguttag.com/2025/02/24/xreal-one-pro-optics-and-its-connections-to-ant-reality-and-google/)). Dass Schwarz durchsichtig wirkt, folgt aus dem additiven Prinzip [HYPOTHESE].
- XREAL Eye: Steckkamera, 12 MP, Video 1600×1200 mit 30/60 fps [OFFIZIELL] ([Eye-Spec](https://tutorials.xreal.com/docs/accessories/eye/spec)). Am Mac nur Dateiexport als Laufwerk [OFFIZIELL] ([Dateiverwaltung](https://tutorials.xreal.com/docs/accessories/eye/how-to-use/capture-and-file-management)); Live-Bild als Webcam (UVC) nicht belegt.
- Mikrofone: SDK-Doku nennt 4 [OFFIZIELL] ([SDK-Doku](https://docs.xreal.com/XREALDevices/XREAL%20Glasses)), die Spec-Seite keine. Ob sie am Mac als Eingang erscheinen: nicht belegt.

## 3. Anschluss und Betriebssysteme

- Host braucht USB-C mit DisplayPort Alt Mode und 5 V/1 A [OFFIZIELL] ([Anschlussanleitung](https://tutorials.xreal.com/docs/glasses/one-series/first-use/connect-device)).
- Ultrawide 21:9 und 32:9 am Mac, Brille als erweiterter (nicht gespiegelter) Bildschirm [OFFIZIELL] ([Ultrawide](https://tutorials.xreal.com/docs/glasses/one-series/osd/ultrawide-mode)). 120 Hz und HiDPI am Mac: nicht belegt.
- Ton am Mac: Ausgabegerät "XREAL One" [OFFIZIELL] ([Sound-Seite](https://tutorials.xreal.com/docs/glasses/one-series/troubleshooting/sound-issues)).
- Firmware-Update nur über Chrome auf [xreal.com/ota](https://www.xreal.com/ota/) oder Beam Pro; keine Versionsnummern, kein Changelog, kein Downgrade [OFFIZIELL] ([OSD "Other"](https://tutorials.xreal.com/docs/glasses/one-series/osd/other)). Gesichert ist Build "1.9.0" vom Juli 2026 [COMMUNITY, Presse] ([iPhone in Canada](https://www.iphoneincanada.ca/2026/07/23/xreal-one-pro-firmware-update-adds-90fps-ultrawide-mode-and-better-controls/)).
- iPhone 15/16/17 direkt ohne Ultrawide, iPad mit Ultrawide, Android mit DP Alt Mode, Windows direkt, Linux mit Treibern [OFFIZIELL/COMMUNITY], Tabelle im Gesamtbericht Abschnitt 2.3.

## 4. Schnittstellen

Offiziell:
- Keine Host-Schnittstelle für Mac/PC (IMU, Tasten, Helligkeit) [OFFIZIELL] ([Getting Started](<https://docs.xreal.com/Getting Started with XREAL SDK>)).
- XREAL SDK 3.x: Unity, nur Android-Hosts. 3.1.0 bringt 6DoF für "One series with XREAL Eye" [OFFIZIELL] ([SDK 3.1.0](<https://docs.xreal.com/Release Note/XREAL SDK 3.1.0>)). Hand-, Plane-, Image-Tracking und Spatial Anchor stehen für die One Series auf "No" [OFFIZIELL] ([Compatibility](https://docs.xreal.com/XREALDevices/Compatibility)).
- RGB-Kamera nur mit Eye, Format YUV_420_888 [OFFIZIELL] ([Access RGB Camera](<https://docs.xreal.com/Camera/Access RGB Camera>)).
- Enterprise SDK mit IMU- und Steuer-APIs nur auf Antrag [OFFIZIELL] ([Downloads](https://developer.xreal.com/download)).
- OSD-Schalter "TCP/IP" schaltet die Erkennung als Netzwerkgerät ab [OFFIZIELL] ([TCP/IP](https://tutorials.xreal.com/docs/glasses/one-series/osd/tcp-ip)).

Inoffiziell (Reverse Engineering) [COMMUNITY]:
- USB-Netzwerk (CDC-NCM/ECM), Brille per DHCP z. B. 169.254.2.1, Host 169.254.2.10 (gemessen an der 1S) ([findings.md](https://raw.githubusercontent.com/kevindurb/xreal-linux/main/docs/findings.md)).
- Port 52998: IMU-Stream, ca. 1000 Hz an der One Pro, 134-Byte-Pakete mit Gyro und Beschleunigung, roh und unkalibriert ([SamiMitwalli](https://github.com/SamiMitwalli/One-Pro-IMU-Retriever-Demo)). Sensorfusion muss der Host rechnen; Yaw-Drift nach Fusion ca. 2,15°/min (1S).
- Port 52999: Steuerkanal. An der One Pro (FW 1.8.1) belegt: Dimmer, Helligkeit, Eingabemodus, Szenenmodus, Firmware-/Seriennummer, Tasten-Events ([xreal-one-cli](https://github.com/georgehorrell/xreal-one-cli)). An der One zusätzlich SBS, Trage-Event, Ultrawide, Recenter ([BRIEF.md](https://raw.githubusercontent.com/jerryfane/xreal-spatial-desk/main/BRIEF.md), [GarfDev](https://raw.githubusercontent.com/GarfDev/xreal-one-control-panel/main/docs/REVERSE_ENGINEERING.md)).
- USB-Kennung: Vendor 0x3318, One Pro 0x0435/0x0436 ([xreal.c](https://raw.githubusercontent.com/wheaney/XRLinuxDriver/main/src/devices/xreal.c)).
- Nicht nach außen: fertige Pose, 6DoF des Eye, UVC-Kamerabild.

## 5. Lösungen getrennt nach Herkunft

Offiziell:
- Brille als Monitor am Mac, Ultrawide 21:9/32:9, Follow/Anchor/Side View im X1 [OFFIZIELL].
- XREAL Eye mit experimenteller Gestensteuerung, schickt Maus- und Tastensignale an den Host [OFFIZIELL] ([Gesten](https://tutorials.xreal.com/docs/glasses/one-series/gesture/before-you-begin/)).
- Beam Pro: 3DoF, Firmware-Updates, Mixed-Reality-Aufnahmen mit Eye, SDK-Testhost [OFFIZIELL] ([Beam Pro](https://www.xreal.com/beampro)).

Experimentell (machbar, mit One Pro unerprobt):
- Schwarzes Vollbild-HUD als Webseite/Fenster [EXPERIMENTELL].
- 32:9-Fenster kacheln mit Fensterverwaltung [EXPERIMENTELL].
- Webcam-6DoF mit OpenTrack NeuralNet unter Linux [EXPERIMENTELL] ([Anleitung](https://xrlinuxdriver.readthedocs.io/en/latest/6dof-from-3dof-opentrack-neuralnet/)).
- Handsteuerung über die Mac-Kamera mit MediaPipe: das ist dieses Repo [EXPERIMENTELL].

Community (an der One Pro getestet, Reifegrad ungeprüft):
- [AR Workspace Manager](https://github.com/dripster82/ar_workspace_manager_for_xreal): virtuelle macOS-Displays mit Head-Tracking, macOS 14+, PolyForm Noncommercial.
- [xr-shell](https://github.com/r4dical-admin/xr-shell): räumliche macOS-Shell über TCP 52998.
- [xreal-one-cli](https://github.com/georgehorrell/xreal-one-cli): Python-CLI für Dimmer, Helligkeit, Sensoren (FW 1.8.1).
- [One-Pro-IMU-Retriever-Demo](https://github.com/SamiMitwalli/One-Pro-IMU-Retriever-Demo): Head-Tracking-Demo in Python, auch macOS.
- [XRLinuxDriver](https://github.com/wheaney/XRLinuxDriver) mit [breezy-desktop](https://github.com/wheaney/breezy-desktop): reifste Lösung für virtuelle Monitore, nur Linux; Autor rät für die One-Serie ab.
- Reine Air-Projekte (HID statt Netzwerk) sind für die One Pro unbrauchbar, z. B. [XRealDesk](https://github.com/PlunderStruck/XRealDesk).

## 6. Top 10 aus dem Bericht

Gewichtet nach Nutzen, Aufwand und Risiko. Ideen 16, 18 und 39 bauen auf Diensten auf, die nur auf Artems Mac mini laufen; am Neo nicht relevant.

| Rang | Idee | Label | Aufwand | Risiko |
|---|---|---|---|---|
| 1 | 6 Diagnose-Protokoll der eigenen One Pro (USB-Interfaces, Videomodi, Mikrofon, Firmware, Ports) | Sofort umsetzbar | 2–4 Std. | keins |
| 2 | 24 32:9-Arbeitsplatz mit Fenster-Kacheln | Sofort umsetzbar | 2–4 Std. | keins |
| 3 | 1 Schwarzes Vollbild-HUD am Mac | Sofort umsetzbar | 1–2 Tage | keins |
| 4 | 16 Telegram-Bot-HUD | Sofort umsetzbar | 2–3 Tage | gering |
| 5 | 39 Home-Assistant-Kacheln, danach 18 Jarvis mit Bildausgabe | Sofort umsetzbar | 1–2 bzw. 3–5 Tage | gering |
| 6 | 10 AR Workspace Manager / xr-shell erproben | Experimentell | 2–4 Std. | gering |
| 7 | 7 IMU-Leser für macOS (TCP 52998) | Experimentell | 2–4 Tage | gering |
| 8 | 5 Szenen-Schalter Kino/Lesen/Arbeiten (Dimmer, Helligkeit) | Experimentell | 1–2 Tage | mittel |
| 9 | 30 Trage-Erkennung als Auslöser | Reverse Engineering erforderlich | 2–4 Tage | mittel |
| 10 | 8 Kopfgesten Nicken/Schütteln als Ja/Nein | Experimentell | 1 Woche | gering |

Bewusst nicht in der Liste: eigene Firmware (Idee 36) und Eye-Kamerastream am Host (Idee 35), beide aktuell nicht realistisch.

Einstieg laut Bericht: Firmware-Version im OSD ablesen (X doppelt, Others, Version), dann Diagnose (nur auslesen), dann 32:9 und HUD, erst danach das undokumentierte Protokoll.

## 7. Firmware und Risiko

- Eine öffentliche Firmware-Analyse gibt es nur für die One FW 1.9.0: signierter Container, RSA-Prüfung, ADB auf Verkaufsgeräten geschlossen [COMMUNITY, One] ([FIRMWARE_CAPABILITIES.md](https://raw.githubusercontent.com/GarfDev/xreal-one-control-panel/main/docs/FIRMWARE_CAPABILITIES.md)).
- Kein offizieller Downgrade- oder Recovery-Weg [OFFIZIELL] ([FAQ](https://tutorials.xreal.com/docs/glasses/one-series/faq)).
- Garantie schließt privates Flashen und Reverse Engineering aus [OFFIZIELL] ([Warranty Policy](https://us.shop.xreal.com/pages/warranty-policy)).
- IMU und Tasten nur lesen: Risiko gering, kein Schreiben in den Flash [COMMUNITY]. Projektregel: keine Firmware-Änderung.

## 8. Offene Punkte

EDID und USB-Interface-Liste der One Pro, Mikrofon als Mac-Eingang, 120 Hz/HiDPI am Mac, aktueller Firmware-Stand (v2.1.0 unbestätigt), Magnetometer ja/nein, Host-Steuerbarkeit von Helligkeit und Stabilizer mit aktueller Firmware.
