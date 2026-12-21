# XREAL One Pro: Technik, Grenzen und Ideen für eigene Features

Stand der Recherche: 2026-12-21. Reiner Recherchebericht, nichts wurde installiert, geflasht oder an der Brille
ausprobiert. Die Rohnotizen der fünf Rechercheagenten liegen in `notizen/`.

Kennzeichnung der Belege:

| Label | Bedeutung |
|---|---|
| [OFFIZIELL] | von XREAL (oder Gesetz/Hersteller der Gegenstelle) dokumentiert |
| [COMMUNITY] | von Dritten nachgewiesen (Code, Messung, Test, Presse); das Modell steht jeweils dabei |
| [EXPERIMENTELL] | machbar, aber mit der One Pro unerprobt |
| [HYPOTHESE] | begründete Annahme ohne Nachweis |

Links mit dem Zusatz "nicht geprüft" stammen nur aus Suchtreffern oder waren nicht abrufbar. Viele Protokolldetails
wurden an der XREAL One oder der XREAL 1S gemessen, die denselben X1-Chip haben. Für die One Pro sind sie plausibel,
aber erst an der eigenen Brille bestätigt.

## 1. Kurzfazit

- Die One Pro ist im Kern ein USB-C-Monitor (2× Sony Micro-OLED 1080p, bis 120 Hz, 57° Sichtfeld), der 3DoF,
  raumfestes Bild und Ultrawide im eigenen X1-Chip rechnet. Am Mac mini läuft sie ohne Zusatzsoftware.
- Offiziell gibt es für Mac und PC keine Programmierschnittstelle. Das XREAL SDK läuft nur auf Android (Beam Pro,
  einige Samsung-Geräte), Nebula ist eingestellt.
- Inoffiziell meldet sich die Brille als USB-Netzwerkgerät und liefert rohe IMU-Daten (Port 52998) sowie einen
  Steuerkanal für Helligkeit, Dimmer, 3D-Modus und Tasten (Port 52999). An der One Pro ist das durch mehrere
  Community-Projekte belegt, kann aber mit jedem Firmware-Update brechen.
- Offen sind vor allem: ob die Mikrofone am Mac als Eingang erscheinen, welche Steuerbefehle die aktuelle
  One-Pro-Firmware annimmt, der genaue Firmware-Stand und ob es ein Magnetometer gibt.
- Eigene Firmware ist nicht realistisch: laut der einzigen Analyse (an der One) signiert, kein dokumentierter
  Rettungsweg, Garantieausschluss. Für fast alle Vorhaben reicht die Host-Seite.
- Die drei vielversprechendsten Projekte: (1) ein schwarzes HUD am Mac mini, das Telegram-Bot, Jarvis und Home
  Assistant anzeigt (Ideen 1, 16, 18, 39); (2) ein eigener IMU-Leser für macOS als Basis für Kopfgesten und
  Haltungswächter (Ideen 7, 8, 37); (3) ein kleines Steuerwerkzeug über Port 52999 für Szenen, Tasten und
  Trage-Erkennung (Ideen 5, 29, 30, 31).

## 2. Phase 1: Ergebnisse der Recherche

### 2.1 Technische Architektur

| Merkmal | XREAL One Pro | Label, Quelle |
|---|---|---|
| Optik | "X Prism" (Flat-Prism), 57° Sichtfeld (FOV) | [OFFIZIELL] [Produktseite](https://www.xreal.com/one-pro) |
| Displays | Sony 0,55" Micro-OLED je Auge, 1920×1080, max. 120 Hz | [OFFIZIELL] [Spec-Seite](https://tutorials.xreal.com/docs/glasses/one-series/spec) |
| Helligkeit | 700 nits (Herstellerangabe) | [OFFIZIELL] [Spec-Seite](https://tutorials.xreal.com/docs/glasses/one-series/spec) |
| Dimmung | elektrochrom, 3 Stufen (Theater/Shade/Clear) | [OFFIZIELL] [Spec-Seite](https://tutorials.xreal.com/docs/glasses/one-series/spec) |
| IPD | Hardware-Größen M 57–66 mm und L 66–75 mm, dazu Software-IPD | [OFFIZIELL] [Produktseite](https://www.xreal.com/one-pro) |
| Chip | X1 (Co-Prozessor in der Brille) | [OFFIZIELL] [Spec-Seite](https://tutorials.xreal.com/docs/glasses/one-series/spec) |
| Tracking | 3DoF nativ, 6DoF nur mit XREAL Eye | [OFFIZIELL] [Spec-Seite](https://tutorials.xreal.com/docs/glasses/one-series/spec) |
| Audio | "Sound by Bose", zwei Lautsprecher | [OFFIZIELL] [SDK-Doku](https://docs.xreal.com/XREALDevices/XREAL%20Glasses) |
| Gewicht | 87 g | [OFFIZIELL] [Spec-Seite](https://tutorials.xreal.com/docs/glasses/one-series/spec) |
| Strom | kein Akku, Host liefert 5 V/1 A | [OFFIZIELL] [Anschlussanleitung](https://tutorials.xreal.com/docs/glasses/one-series/first-use/connect-device/) |

IPD ist der Augenabstand, 3DoF (drei Freiheitsgrade) erfasst nur die Kopfdrehung, 6DoF zusätzlich die Position im Raum.

#### Optik

- XREAL nennt eine Flat-Prism-Optik mit 57° FOV und "11mm thin plane", 40,9 % dünner als Birdbath; die One hat eine Birdbath-Optik mit 50° [OFFIZIELL] ([Pressemitteilung 2024-12-04](https://www.prnewswire.com/news-releases/introducing-xreal-one-series-worlds-first-cinematic-ar-glasses-with-x1-independent-spatial-computing-chip-for-complete-spatial-screen-control-302322181.html)). Eine spätere Pressemitteilung soll "44 % dünner" nennen, ein japanischer Bericht "44 % leichter"; beides nur indirekt bzw. als Suchtreffer bekannt ([newswire, nicht geprüft](https://www.newswire.ca/news-releases/xreal-one-pro-begins-general-availability-as-company-expands-ar-glasses-capabilities-with-modular-camera-876835935.html)). Der Widerspruch ist ungeklärt.
- Karl Guttag nennt den Lichtweg "a slightly more complex version of a birdbath" (Birdbath plus Totalreflexion im Prisma) und misst ca. 22 % Durchlässigkeit für Umgebungslicht im hellsten Zustand, etwa wie eine dunkle Sonnenbrille [COMMUNITY, One Pro, Kurztest vor Auslieferung] ([KGOnTech](https://kguttag.com/2025/02/24/xreal-one-pro-optics-and-its-connections-to-ant-reality-and-google/)).
- "Auto Transparency" passt die Dimmung an Lichtänderungen an [OFFIZIELL] ([OSD-Übersicht](https://tutorials.xreal.com/docs/glasses/one-series/osd/osd-intro)).
- Winkelauflösung ca. 34 Pixel pro Grad ist nur eine Rechnung (1920 px / 57°) [HYPOTHESE] ([vrarwiki](https://vrarwiki.com/wiki/XREAL_One_Pro)).

#### Displays

- Notebookcheck nennt neben 700 nits auch "Max 5,000 nits" ([Notebookcheck](https://www.notebookcheck.net/Xreal-One-Pro-AR-glasses-review-A-giant-external-display-wherever-you-go.1194048.0.html)), vermutlich die Panel-Helligkeit vor der Optik [HYPOTHESE]. Maßgeblich ist die Herstellerangabe 700 nits.
- Farbraum und PWM-Frequenz der One Pro: nicht belegt. 240 Hz PWM plus DC-Dimming wurden an der One gemessen [COMMUNITY, One] ([Android Central](https://www.androidcentral.com/gaming/virtual-reality/xreal-one-review)).

#### Sensoren, Audio, Mikrofone

- SDK-Doku: IMU ja, RGB-Kamera nur abnehmbar (Eye), keine Graustufenkameras, "Dual Speakers, 4 Microphones" [OFFIZIELL] ([SDK-Doku](https://docs.xreal.com/XREALDevices/XREAL%20Glasses)). Die Pressemitteilung nennt ein 4-Mikrofon-Layout mit Nah- und Fernfeld-Algorithmen. Die offizielle Spec-Seite listet für die One Pro dagegen keine Mikrofone, nur für die 1S ([Spec-Seite](https://tutorials.xreal.com/docs/glasses/one-series/spec)). Dass die Mikrofone per USB als Eingang am Mac erscheinen: nicht belegt. Die 1S zeigt unter Linux ein 2-Kanal-Mikrofon per UAC [COMMUNITY, 1S] ([findings.md](https://raw.githubusercontent.com/kevindurb/xreal-linux/main/docs/findings.md)).
- IMU-Typ, Näherungs- und Umgebungslichtsensor: nicht belegt. Magnetometer: widersprüchlich (xrealOneDeviceKit: keins; an der 1S Datensätze Typ 0x04 mit ca. 400 Hz) [COMMUNITY] ([imu_protocol_xo.c](https://raw.githubusercontent.com/wheaney/xrealOneDeviceKit/main/src/imu_protocol_xo.c), [findings.md](https://raw.githubusercontent.com/kevindurb/xreal-linux/main/docs/findings.md)).

#### Tasten

Laut [Kurzanleitung](https://tutorials.xreal.com/docs/glasses/one-series/quick-guide) [OFFIZIELL]:

- X-Taste: Klick schaltet Follow/Anchor, lang drücken zentriert neu, Doppelklick öffnet das OSD (On-Screen-Menü der Brille).
- Wippe +/−: Quick Panel für Helligkeit, Lautstärke, Dimmung.
- Quick Button: für Einzel-, Lang- und Doppelklick frei belegbar, z.B. Foto/Video mit Eye. Seit der Firmware vom Juli 2026 auch Side-View-Kurzbefehl [COMMUNITY, Presse] ([iPhone in Canada](https://www.iphoneincanada.ca/2026/07/23/xreal-one-pro-firmware-update-adds-90fps-ultrawide-mode-and-better-controls/)).
- Konfiguration der Tasten über eine Host-API: nicht belegt.

#### XREAL Eye

- Steckkamera an der Nasenbrücke, 1,35 g, 12-MP-Sensor, Fotos bis 2016×1512, Video 1600×1200 mit 30/60 fps, kein Akku, Speicher 2 GB in der Brille [OFFIZIELL] ([Eye-Spec](https://tutorials.xreal.com/docs/accessories/eye/spec)). Presseangaben wie 1080p60 oder "4K60" widersprechen dem ([Android Central](https://www.androidcentral.com/gaming/virtual-reality/xreal-one-pro-and-xreal-eye-deliver-a-new-vision-for-smart-glasses)).
- Schaltet Spatial Anchor (6DoF), Foto/Video und experimentelle Handgesten frei [OFFIZIELL] ([Gesten](https://tutorials.xreal.com/docs/glasses/one-series/gesture/before-you-begin/)).
- Am Host ist nur der Dateiexport dokumentiert [OFFIZIELL] ([Dateiverwaltung](https://tutorials.xreal.com/docs/accessories/eye/how-to-use/capture-and-file-management)). Ein Live-Bild per USB (UVC, also als Webcam) ist nicht belegt; an der 1S fehlt ein UVC-Interface [COMMUNITY, 1S] ([findings.md](https://raw.githubusercontent.com/kevindurb/xreal-linux/main/docs/findings.md)).

#### Gewicht, Strom

87 g [OFFIZIELL]. Leistungsaufnahme in Watt: nicht belegt; 5 V/1 A ist eine Mindestanforderung an den Host, kein Messwert. Die Brille wird schnell warm, eine Temperaturmessung gibt es nicht [COMMUNITY, One Pro] ([Notebookcheck](https://www.notebookcheck.net/Xreal-One-Pro-AR-glasses-review-A-giant-external-display-wherever-you-go.1194048.0.html)).

#### Abgrenzung zu anderen Modellen

| | One | One Pro | Air 2 Ultra | 1S | 1 Pro+ |
|---|---|---|---|---|---|
| Optik | Birdbath | Flat-Prism | Birdbath (nicht bestätigt) | nicht geprüft | wie One Pro |
| FOV | 50° | 57° | 52° | 52° | 57° |
| Auflösung/Auge | 1920×1080 | 1920×1080 | 1920×1080 | 1920×1200 | 1920×1080 |
| Helligkeit | 600 nits | 700 nits | 500 nits (nur Suchtreffer) | 700 nits | 1200 nits |
| Chip | X1 | X1 | kein X1, Host rechnet | X1 | X1 |
| Tracking | 3DoF, 6DoF mit Eye | 3DoF, 6DoF mit Eye | 6DoF über 2 Graustufenkameras | 3DoF | 3DoF, 6DoF mit Eye |
| Gewicht | 82 g bzw. 84 g | 87 g | ca. 80 g | nicht geprüft | nicht angegeben |

Quellen: [SDK-Doku](https://docs.xreal.com/XREALDevices/XREAL%20Glasses), [Spec-Seite](https://tutorials.xreal.com/docs/glasses/one-series/spec) [OFFIZIELL]; 1S: [Android Central](https://www.androidcentral.com/gaming/virtual-reality/xreal-1s-brings-1200p-visuals-and-a-lower-price-to-the-best-ar-glasses), 1 Pro+: [Road to VR](https://roadtovr.com/?p=233098) [COMMUNITY, Presse]. Das Gewicht der One ist offiziell widersprüchlich (82 g Spec-Seite, 84 g Pressemitteilung).

- Grundunterschied: Air-Modelle schicken IMU-Daten an den Host, der den Raum rendert; die One-Serie erledigt 3DoF, Anchor und Reprojektion im X1 ohne Host-App [OFFIZIELL/COMMUNITY] ([vrarwiki](https://vrarwiki.com/wiki/XREAL_One_Pro)).
- 1 Pro+ (Oktober 2026) ist ein Hardware-Refresh der One Pro mit 1200 nits, AI HDR und REAL 3D mit 60 fps, sonst gleiche Optik, gleicher Chip, gleiches FOV [COMMUNITY, Presse] ([Road to VR](https://roadtovr.com/?p=233098)).
- XREAL Aura ist ein anderes Gerät: Android XR, Brille plus Rechen-Puck, 70° FOV [COMMUNITY, Presse] ([vr.org](https://vr.org/articles/xreal-aura-first-software-update-no-version-number-chrome-pwas-2026)).

Offen: Mikrofonanzahl und USB-Mikrofon an der One Pro, Magnetometer, IMU-Modell, Farbraum, PWM, Leistungsaufnahme, Optik-Kennzahl 40,9 % gegen 44 %.

### 2.2 Offizielle Software, Firmware und SDK

#### Update-Weg

- Versionsanzeige im OSD: X-Taste doppelt, "Others", "Version". Update über einen Windows- oder Mac-Rechner mit Chrome auf [xreal.com/ota](https://www.xreal.com/ota/): "Connect", Gerät im Browser-Dialog wählen, "Update Now", ca. 5 Minuten [OFFIZIELL] ([OSD "Other"](https://tutorials.xreal.com/docs/glasses/one-series/osd/other), [FAQ](https://tutorials.xreal.com/docs/glasses/one-series/faq)).
- Alternativ erkennt eine Beam Pro im WLAN Updates beim Anstecken [OFFIZIELL] ([FAQ](https://tutorials.xreal.com/docs/glasses/one-series/faq)).
- Die OTA-Seite zeigt keine Versionsnummern, kein Changelog, keine Downgrade-Auswahl [OFFIZIELL] ([OTA-Seite](https://www.xreal.com/ota)). Offizieller Downgrade- oder Recovery-Weg: nicht belegt. Die Geräteauswahl im Browser spricht für WebUSB oder WebHID [HYPOTHESE].

#### Firmware-Stand

- Gesichert ist der Build `15.1.03.442_20260722_15.A.01.097_20250430_1.9.0.20260721194602` ("1.9.0"), Bericht vom 2026-07-23: weniger Lag in Anchor/Follow, 90 fps Eingang im 21:9-Ultrawide, Side-View-Taste, REAL-3D-Fehlerbehebungen [COMMUNITY, Presse] ([iPhone in Canada](https://www.iphoneincanada.ca/2026/07/23/xreal-one-pro-firmware-update-adds-90fps-ultrawide-mode-and-better-controls/)).
- Eine "One Firmware v2.1.0" vom 2026-11-23 (REAL 3D mit 60 fps, Movie/Reading-Modi, Side View mit acht Positionen) steht nur in einem inoffiziellen Feed und ist nicht bestätigt [COMMUNITY] ([rentingxr-Feed](https://rentingxr-website.pages.dev/xreal/)). Angekündigt war ein solches Update für November 2026 ([iTechPost](https://www.itechpost.com/articles/237586/20261016/xreal-one-pro-ar-glasses-boost-brightness-71-new-upgrades.htm)). Ob REAL 3D auf der One Pro dann mit 60 fps läuft, ist nicht belegt; Presse nennt für die One Pro 30 fps.
- Offizielle Release Notes für One/One Pro wurden nicht gefunden. Den tatsächlichen Stand an der eigenen Brille ablesen.

#### Nebula

- "Nebula will no longer be maintained", stattdessen ControlGlasses auf Android-Handys und MyGlasses auf der Beam Pro [OFFIZIELL] ([SDK 3.0.0 Release Notes](<https://docs.xreal.com/Release Note/XREAL SDK 3.0.0>)).
- Produktseite und Anschlussanleitung der One Pro nennen weder Nebula noch eine App [OFFIZIELL] ([Anschlussanleitung](https://tutorials.xreal.com/docs/glasses/one-series/first-use/connect-device)).
- Widerspruch: Die XR-Streaming-Doku setzt weiterhin ein "Nebula-compatible Android phone" voraus [OFFIZIELL] ([XR Streaming](<https://docs.xreal.com/Tools/XR Streaming>)). Eine offizielle Einstellungsmeldung für Nebula for Mac/Windows ist nicht belegt.

#### XREAL SDK (früher NRSDK)

| Version | Datum | Relevanz für One Series | Quelle |
|---|---|---|---|
| NRSDK 2.4.0 | ohne Datum | "Compatibility with XREAL One Series" | [Downloads](https://developer.xreal.com/download) |
| 3.0.0 | 2025-03-20 | Umstieg auf Unity XR Plugin, Eye-Unterstützung | [Release Notes](<https://docs.xreal.com/Release Note/XREAL SDK 3.0.0>) |
| 3.1.0 | 2025-11-25 | 6DoF für "One series with XREAL Eye" | [Release Notes](<https://docs.xreal.com/Release Note/XREAL SDK 3.1.0>) |
| 3.1.9 Preview | 2026-11-19 | nur Android-16-Kompatibilität, nicht voll getestet | [Release Notes](https://docs.xreal.com/release-notes/xreal-sdk-3-1-9-preview) |

Alle [OFFIZIELL].

- Hosts: nur Android, Beam Pro und Samsung-Flaggschiffe ab S24; Mac und Windows nur als Build-Rechner, kein iOS [OFFIZIELL] ([Getting Started](<https://docs.xreal.com/Getting Started with XREAL SDK>)).
- Die Doku widerspricht sich: Die Kompatibilitätstabelle gibt für "One Series (with RGB Camera)" 6DoF an, aber Hand-, Plane-, Image-Tracking, Depth Mesh und Spatial Anchor "No" ([Compatibility](https://docs.xreal.com/XREALDevices/Compatibility)); "Getting Started" nennt die One Series reine 3DoF-Brille. Die One Pro ist nicht einzeln genannt.
- RGB-Kamera: nur das Eye an der One-Serie, Format YUV_420_888, keine Angabe zu Auflösung oder Bildrate [OFFIZIELL] ([Access RGB Camera](<https://docs.xreal.com/Camera/Access RGB Camera>)).
- Lizenz: Download nur mit Zustimmung zu den "XREAL APIs Terms of Service" ([nicht geprüft](https://www.xreal.com/terms-of-service)) und Offenlegung der SDK-Datenverarbeitung in der eigenen App; eine Lizenz auf docs.xreal.com gibt es nicht [OFFIZIELL] ([Downloads](https://developer.xreal.com/download)).
- Enterprise SDK: seit NRSDK 2.3.0 auf Antrag für "Enterprise partners", mit APIs für Graukamera, IMU und Brillensteuerung; Plattform und One-Pro-Unterstützung nicht angegeben [OFFIZIELL] ([Downloads](https://developer.xreal.com/download)).
- Eine offiziell dokumentierte Host-Schnittstelle für Mac/PC (IMU, Tasten, Helligkeit) gibt es nicht.

#### Android XR

Android XR läuft auf der XREAL Aura mit eigenem Puck [OFFIZIELL] ([Google-Blog](https://blog.google/products-and-platforms/platforms/android/xreal-aura/)). Dass die One Pro Android XR bekommt, ist nicht belegt.

Die Beam Pro ist ein Android-Rechner mit zwei USB-C-Ports, der der One Pro laut Hersteller 3DoF-Erlebnisse, automatische Updates und Mixed-Reality-Aufnahmen mit dem Eye liefert ([Beam Pro](https://www.xreal.com/beampro)); Details stehen im eigenen Abschnitt.

Offen: aktueller Firmware-Stand (v2.1.0 unbestätigt), Changelog, Downgrade, Technik des Updaters, tatsächlicher Funktionsumfang des SDK mit One Pro und Eye, Inhalt des Enterprise SDK.

### 2.3 USB-C: Video, Daten, Strom, Kompatibilität

#### Grundanforderung

Der Host muss über USB-C ein DisplayPort-Signal ausgeben (DP Alt Mode, die alternative Belegung der USB-C-Leitungen für Video) und 5 V/1 A liefern [OFFIZIELL] ([Anschlussanleitung](https://tutorials.xreal.com/docs/glasses/one-series/first-use/connect-device)).

#### Videomodi

- Ultrawide in 16:18, 21:9 und 32:9 ist ein echter breiterer Modus: Der Host muss das breite Signal ausgeben, die Brille muss als erweiterter (nicht gespiegelter) Bildschirm laufen. 21:9 ist kompatibler als 32:9. Pixelmaße für die One Pro nennt XREAL nicht [OFFIZIELL] ([Ultrawide](https://tutorials.xreal.com/docs/glasses/one-series/osd/ultrawide-mode)).
- Welche Modi der Host sieht, legt die EDID fest (Datenblock, mit dem ein Bildschirm dem Host seine Auflösungen meldet). Gemessen nur an der 1S: im 2D-Modus 8 Modi, darunter 1920×1200 und 1920×1080 mit je 60/90/120 Hz; Ultrawide 32:9 und Full SBS je ein Modus 3840×1080; beim Moduswechsel trennt die Videoverbindung ca. 1,7–1,8 s [COMMUNITY, 1S] ([findings.md](https://raw.githubusercontent.com/kevindurb/xreal-linux/main/docs/findings.md)). Für die One Pro ist die EDID nicht belegt.

#### Bildwiederholraten

- 120 Hz seit Firmware 20250113 (One und One Pro) an kompatiblen Hosts, nur ohne Stabilizer [COMMUNITY, Presse] ([Mixed](https://mixed-news.com/en/xreal-one-gets-120-hz-support-with-major-firmware-update/)). Laut Suchtreffer intern feste 90 Hz und im Ultrawide damals nur 60 Hz Host-Ausgang ([Reddit-Mirror, nicht geprüft](https://nyc1.lr.ggtyler.dev/r/Xreal/comments/1i0b4qk/xreal_one_20250113_firmware_released)).
- Seit Juli 2026 90 fps Eingang im 21:9-Ultrawide [COMMUNITY, Presse, One Pro] ([iPhone in Canada](https://www.iphoneincanada.ca/2026/07/23/xreal-one-pro-firmware-update-adds-90fps-ultrawide-mode-and-better-controls/)). Die Rate im 32:9 danach ist unklar.
- Samsung DeX liefert im Wesentlichen nur 60 Hz [COMMUNITY, One Pro an Galaxy Z Flip7] ([smhn.info](https://smhn.info/202509-galaxy-z-flip7-xreal-one-review)).
- 120 Hz am Mac: nicht belegt.

#### 3D-SBS

SBS (Side-by-Side) heißt: linkes und rechtes Bild liegen nebeneinander in einem Frame. Aktivierung im OSD unter Spatial Screen, 3D Mode: Half SBS (1920×1080, gestaucht) oder Full SBS (3840×1080) [OFFIZIELL] ([3D-Modus](https://tutorials.xreal.com/docs/glasses/one-series/osd/3d-mode/)). Widerspruch: Ein Benutzerhandbuch sagt, 3D gehe nur in 16:9 ([User Guide](https://us.shop.xreal.com/blogs/buying-guide/user-guide_xreal-one-series)), die Ultrawide-Seite nennt 3D im Ultrawide für die 1S. Bildrate im 3D-Modus: nicht dokumentiert. Umschalten vom Host aus wurde nur an der 1S gezeigt (Befehl über TCP-Port 52999) [COMMUNITY, 1S] ([findings.md](https://raw.githubusercontent.com/kevindurb/xreal-linux/main/docs/findings.md)).

#### Audio

UAC (USB Audio Class, Ton als USB-Audiogerät) oder DP-Audio (Ton im DisplayPort-Strom) sind im OSD umschaltbar. HDMI-Quellen brauchen DP-Modus; am Mac und unter Windows das Ausgabegerät "XREAL One" wählen; häufiges Umschalten kann die Displayleistung beeinträchtigen [OFFIZIELL] ([Sound-Seite](https://tutorials.xreal.com/docs/glasses/one-series/troubleshooting/sound-issues)). Im DP-Modus gibt es keinen Lautstärkeregler am Host [OFFIZIELL] ([User Guide](https://us.shop.xreal.com/blogs/buying-guide/user-guide_xreal-one-series)).

#### Strom und Adapter

- Kein Akku, Kabel ab bedeutet Brille aus. Laufzeit am vollen Handy 4–6 h laut Hersteller [OFFIZIELL] ([User Guide](https://us.shop.xreal.com/blogs/buying-guide/user-guide_xreal-one-series)). Ein Wattwert ist nicht belegt.
- XREAL Hub: gleichzeitig laden (bis 45 W) und Video bis 120 Hz durchleiten [OFFIZIELL] ([Hub-Ratgeber](https://us.shop.xreal.com/blogs/guides/switch-rog-ally-travel-gaming-display-us)). Ob der Hub den USB-Datenkanal durchreicht, ist nicht belegt.
- HDMI-zu-USB-C-Adapter (aktiv, meist bestromt) sind der offizielle Weg für Konsolen und HDMI-PCs [OFFIZIELL] ([Anschlussanleitung](https://tutorials.xreal.com/docs/glasses/one-series/first-use/connect-device)). Darüber gibt es sehr wahrscheinlich keinen USB-Datenkanal, also weder UAC noch IMU [HYPOTHESE].

#### USB-Datenkanal (kurz)

Neben dem Video meldet sich die Brille als USB-Gerät. XREAL bestätigt nur, dass es einen OSD-Schalter "TCP/IP" gibt, der die Erkennung als Netzwerkgerät abschaltet [OFFIZIELL] ([TCP/IP](https://tutorials.xreal.com/docs/glasses/one-series/osd/tcp-ip)). Linux-Treiber führen die One Pro mit eigenen Produkt-IDs (0x0435/0x0436) [COMMUNITY, One Pro] ([XRLinuxDriver](https://raw.githubusercontent.com/wheaney/XRLinuxDriver/main/src/devices/xreal.c)); die vollständige Interface-Liste wurde nur an der 1S gemessen. Protokolldetails stehen in Abschnitt 2.6.

#### Kompatibilität

| Gerät | Anschluss | Status | Beleg |
|---|---|---|---|
| Mac mini | Thunderbolt-Ports hinten | offiziell genannt ("select desktops such as Mac mini"); Front-USB-C hat laut Apple keine Displayfunktion | [OFFIZIELL] [Anschlussanleitung](https://tutorials.xreal.com/docs/glasses/one-series/first-use/connect-device), [Apple](https://www.apple.com/mac-mini/specs/) |
| Mac (Apple Silicon) | USB-C/Thunderbolt | geht, Ultrawide ja; Hz und HiDPI nicht belegt | [OFFIZIELL] [Ultrawide](https://tutorials.xreal.com/docs/glasses/one-series/osd/ultrawide-mode) |
| Windows-PC | USB-C mit DP oder HDMI-Adapter | geht | [OFFIZIELL] [Anschlussanleitung](https://tutorials.xreal.com/docs/glasses/one-series/first-use/connect-device) |
| Linux / Steam Deck | USB-C mit DP | Video geht; Purism L5 mit EDID-Fehler (One) | [COMMUNITY] [XRLinuxDriver](https://github.com/wheaney/XRLinuxDriver), [Purism](https://forums.puri.sm/t/xreal-one-on-l5/28668) |
| Android mit DP Alt Mode | direkt | geht; Ultrawide nur mit DeX/Huawei-Desktop | [OFFIZIELL] [Ultrawide](https://tutorials.xreal.com/docs/glasses/one-series/osd/ultrawide-mode) |
| iPhone 15/16/17 (USB-C) | direkt | geht, kein Ultrawide, iPhone 16E ausgenommen | [OFFIZIELL] [User Guide](https://us.shop.xreal.com/blogs/buying-guide/user-guide_xreal-one-series) |
| iPad Pro (USB-C) | direkt | geht, mit Ultrawide | [OFFIZIELL] [Anschlussanleitung](https://tutorials.xreal.com/docs/glasses/one-series/first-use/connect-device) |
| Switch / OLED | XREAL Hub + Netzteil | geht | [OFFIZIELL] [Hub-Ratgeber](https://us.shop.xreal.com/blogs/guides/switch-rog-ally-travel-gaming-display-us) |
| PS5 / Xbox | HDMI-zu-USB-C-Adapter | geht, Audio im DP-Modus | [OFFIZIELL] [Anschlussanleitung](https://tutorials.xreal.com/docs/glasses/one-series/first-use/connect-device) |
| Raspberry Pi 4/5 | HDMI-zu-USB-C-Adapter | Pi direkt nicht nachgewiesen; uConsole mit One Pro funktioniert | [COMMUNITY] [ClockworkPi-Forum](https://forum.clockworkpi.com/t/xreal-one-pros-with-uconsole-lots-of-cables-but-functional/22726) |

Offen: EDID und Interface-Liste der One Pro, 120 Hz und HiDPI am Mac, 32:9-Rate, 3D im Ultrawide, Datenkanal durch den Hub, Leistungsaufnahme, Kabellänge und Verlängerung.

### 2.4 Der X1-Chip

#### Was er macht

- XREAL beschreibt den X1 als "independent spatial computing co-processor", der Raumbildschirme mit 3DoF (Anchor) ohne Host-App ermöglicht [OFFIZIELL] ([Pressemitteilung](https://www.prnewswire.com/news-releases/introducing-xreal-one-series-worlds-first-cinematic-ar-glasses-with-x1-independent-spatial-computing-chip-for-complete-spatial-screen-control-302322181.html)).
- Laut Produktseite verkürzt er den Datenpfad von 6 Knoten und 5 Übertragungsstrecken auf 3 und 2, interpoliert Frames bis 120 fps; Modi Follow (0DoF, Bild hängt am Kopf) und Anchor (3DoF, mit Eye 6DoF) [OFFIZIELL] ([Produktseite](https://www.xreal.com/one-pro)).
- Im OSD laufen außerdem Bildgröße und -abstand, Ultrawide, 3D-Modus, Side View, Farbtemperatur und Sensorkalibrierung über die Brille [OFFIZIELL] ([OSD-Übersicht](https://tutorials.xreal.com/docs/glasses/one-series/osd/osd-intro)).
- Stabilizer: algorithmische Echtzeit-Kompensation der Bildposition; ausgeschaltet läuft das Bild "as if it were a direct connection" [OFFIZIELL] ([Stabilizer](https://tutorials.xreal.com/docs/glasses/one-series/osd/stabilizer/)).

#### Latenz

Motion-to-Photon (M2P, Zeit von der Kopfbewegung bis zum angepassten Bild) "~3ms at 120Hz" gegenüber 20–30 ms bei Softwarelösungen. Das ist eine Herstellerangabe auf Basis "XREAL lab data"; eine unabhängige Messung ist nicht belegt [OFFIZIELL] ([Produktseite](https://www.xreal.com/one-pro)).

#### NPU und REAL 3D

- Der X1 enthält eine NPU (Recheneinheit für neuronale Netze). REAL 3D wandelt 2D-Inhalte per Tiefenschätzung in Echtzeit in 3D um und läuft auf dieser NPU in der Brille [OFFIZIELL] ([XREAL-Blog](https://xreal.com/blog/how-we-built-real-3d-en)).
- Höhere Stufen ("Enhanced", "Furious") erhöhen Verbrauch und Wärme und verursachen gelegentlich Frame-Drops; nicht für Text gedacht [OFFIZIELL] ([REAL 3D](https://tutorials.xreal.com/docs/glasses/one-series/osd/real-3d)).
- REAL 3D auf der One Pro bis 30 fps, auf der 1 Pro+ bis 60 fps [COMMUNITY, Presse] ([Road to VR](https://roadtovr.com/?p=233098)).

#### Was über die Architektur bekannt ist

- 16 nm bei TSMC, Mehrkernarchitektur, nur aus einem Suchtreffer zu einem kostenpflichtigen Teardown [COMMUNITY] ([Yole, nicht geprüft](https://www.yolegroup.com/product/report/xreal---x1-processor-mcu/)).
- Laut MoguraVR ist der X1 ein angepasster bestehender Chipsatz, nicht komplett eigenentwickelt [COMMUNITY] ([MoguraVR](https://www.moguravr.com/xreal-chipset/)). Das widerspricht der Darstellung als Eigenentwicklung.
- 2 GB interner Speicher in der Brille, dokumentiert für Eye-Aufnahmen [OFFIZIELL] ([Eye-Spec](https://tutorials.xreal.com/docs/accessories/eye/spec)).
- Kernzahl, Takt, Arbeitsspeicher, Befehlssatz: nicht belegt.

#### Grenzen

- Helligkeit: Mit aktivem Stabilizer (Standard in Follow) oder in Anchor wird die Helligkeit begrenzt. Nur mit Stabilizer aus ist "Increase Brightness" verfügbar, Follow hat dann 12 statt 8 Stufen [OFFIZIELL] ([Stabilizer](https://tutorials.xreal.com/docs/glasses/one-series/osd/stabilizer/)). Ein Grund wird nicht genannt; denkbar sind kürzere Leuchtdauer oder Thermik [HYPOTHESE].
- Was dem Host entzogen ist: Anchor, Reprojektion und Sensorfusion laufen in der Brille. Der Host bekommt offiziell keine Lagedaten; die Brille ist für ihn ein Monitor [OFFIZIELL] ([Anschlussanleitung](https://tutorials.xreal.com/docs/glasses/one-series/first-use/connect-device)). Wer selbst Head-Tracking am Host rechnen will, muss die Brillenfunktionen abschalten; XRLinuxDriver verlangt "Disable stabilizer/anchor features on glasses" [COMMUNITY, One Pro] ([XRLinuxDriver](https://github.com/wheaney/XRLinuxDriver)).
- 6DoF mit Eye entsteht in der Brille; dem Mac wird 6DoF nicht bereitgestellt (laut README des [AR Workspace Manager](https://github.com/dripster82/ar_workspace_manager_for_xreal)) [COMMUNITY, One Pro].
- Ob Helligkeit und Stabilizer vom Host aus setzbar sind, ist widersprüchlich: an der One Pro (FW 1.8.1) und der One berichtet, an der 1S und im AR Workspace Manager verneint; vermutlich firmware- oder modellabhängig [HYPOTHESE].

Offen: Chiparchitektur, unabhängige Latenzmessung, Grund der Helligkeitsbegrenzung, Host-Steuerbarkeit von Helligkeit und Stabilizer, REAL-3D-Bildrate auf der One Pro nach dem Herbst-Update.

### 2.5 Integration in Betriebssysteme

#### Grundprinzip

Anchor, Ultrawide, Follow, Side View und REAL 3D laufen im X1, unabhängig vom Host. Der Host rendert nur in die gemeldete Auflösung [COMMUNITY, 1S] ([Mixed](https://mixed-news.com/en/xreal-linux-1s-3dof-steamvr-headset-steam-deck/)). Mehrere unabhängige virtuelle Monitore brauchen Host-Software; XREAL selbst schreibt: "Multiple independent virtual monitors depend on the exact compatible software and host" [OFFIZIELL] ([XREAL-Ratgeber, behandelt 1S/1 Pro+](https://us.shop.xreal.com/blogs/guides/what-devices-let-you-expand-a-single-laptop-into-multiple-floating-virtual-screens-for-remote)).

#### macOS und Mac mini

Was ohne zusätzliche Software geht:

- Anschluss: Mac mini direkt, an den hinteren Thunderbolt-Ports [OFFIZIELL] ([Anschlussanleitung](https://tutorials.xreal.com/docs/glasses/one-series/first-use/connect-device), [Apple](https://www.apple.com/mac-mini/specs/)).
- Ultrawide 21:9 und 32:9 werden am Mac unterstützt, die Brille muss in den Displayeinstellungen als erweiterter Bildschirm eingerichtet sein [OFFIZIELL] ([Ultrawide](https://tutorials.xreal.com/docs/glasses/one-series/osd/ultrawide-mode)).
- Ton: Ausgabegerät "XREAL One" wählen [OFFIZIELL] ([Sound-Seite](https://tutorials.xreal.com/docs/glasses/one-series/troubleshooting/sound-issues)). Ob die Mikrofone als Eingabegerät erscheinen, ist nicht belegt; prüfbar unter Systemeinstellungen, Ton, Eingabe.
- 3D-SBS laut XREAL auch am Mac [OFFIZIELL] ([3D-Modus](https://tutorials.xreal.com/docs/glasses/one-series/osd/3d-mode/)). Widerspruch: Ein Testbericht meldet, am Mac sei der 3D-Modus nicht verfügbar gewesen und Half Width habe "kein Videosignal" geliefert [COMMUNITY] ([36Kr, nicht geprüft](https://eu.36kr.com/en/p/3394504308021635)).
- Eye-Aufnahmen: Exportmodus, am Mac erscheint ein Laufwerk "XREAL" [OFFIZIELL] ([Dateiverwaltung](https://tutorials.xreal.com/docs/accessories/eye/how-to-use/capture-and-file-management)).
- Firmware-Updates per Chrome über xreal.com/ota [OFFIZIELL] ([OSD "Other"](https://tutorials.xreal.com/docs/glasses/one-series/osd/other)).
- Bei Mac-Ruhezustand schaltet die Brille mangels Signal ab; die One läuft am Mac ohne App [COMMUNITY, One] ([Mac Fan, nicht geprüft](https://macfan.book.mynavi.jp/article/37220)).

Was Host-Software braucht oder fehlt:

- Nebula for Mac unterstützte ohnehin nur Air/Light, nicht die One-Serie ([gsmarena, nicht geprüft](https://m.gsmarena.com/xreal_updates_its_nebula_for_mac_app_with_virtual_display_and_virtual_cinema_support-amp-59096.php)); das SDK gibt Nebula auf [OFFIZIELL] ([Downloads](https://developer.xreal.com/download)).
- Mehrere virtuelle Monitore: Es gibt junge Community-Projekte mit One-Pro-Angabe im README, AR Workspace Manager (macOS 14+, PolyForm Noncommercial, letzter Push 2026-11-03) und xr-shell (2026-11-19), aber keine offizielle und keine nachweislich ausgereifte Lösung [COMMUNITY, Reifegrad ungeprüft]. Quellen: [AR Workspace Manager](https://github.com/dripster82/ar_workspace_manager_for_xreal), [xr-shell](https://github.com/r4dical-admin/xr-shell); siehe Abschnitt 2.8. Die Behauptung einer Bestenliste, Nebula habe an einem MacBook Pro mit One Pro drei Monitore erzeugt, ist unglaubwürdig ([acfc.org, nicht geprüft](https://acfc.org/?p=33117)).
- Ohne Head-Tracking möglich: Brille in 32:9 betreiben und mit BetterDisplay oder einer Fensterverwaltung kacheln [EXPERIMENTELL]; BetterDisplay mit One Pro ist nicht belegt ([BetterDisplay-Wiki, nicht geprüft](https://github.com/waydabber/BetterDisplay/wiki/Fully-scalable-HiDPI-desktop)).
- IMU-Daten, Tasten, Helligkeit: keine offizielle Mac-Schnittstelle; Zugriff nur über das undokumentierte USB-Netzwerk [COMMUNITY], Details in Abschnitt 2.6.

#### Windows

- Die One wird ohne App als externer Monitor erkannt [COMMUNITY, One] ([ITmedia, nicht geprüft](https://www.itmedia.co.jp/pcuser/articles/2506/09/news055.html)); Ultrawide wird unterstützt [OFFIZIELL].
- Multi-Monitor-Software (Spacetop, Lenovo Virtual Display Manager u.a.) mit der One Pro: nicht belegt. Windows Central behauptet es, der Artikeltext war nicht lesbar.

#### Linux

- XRLinuxDriver unterstützt One, One Pro und 1S (x86_64, ARM64), vom Entwickler aber "nicht empfohlen" (Grund nicht angegeben) [COMMUNITY, One Pro] ([XRLinuxDriver](https://github.com/wheaney/XRLinuxDriver)).
- Breezy Desktop liefert virtuelle Monitore unter KDE Plasma 6 oder GNOME 45–51 (nur Wayland), kostenpflichtig ab 10 USD/Jahr [COMMUNITY] ([breezy-desktop](https://github.com/wheaney/breezy-desktop)).

#### Android

- Direkt per USB-C mit DP Alt Mode; Ultrawide nur im Desktop-Modus (DeX, Huawei) [OFFIZIELL] ([Ultrawide](https://tutorials.xreal.com/docs/glasses/one-series/osd/ultrawide-mode)).
- Eigene AR-Apps nur mit XREAL SDK auf Beam Pro oder Samsung-Flaggschiffen, Steuer-App ControlGlasses bzw. MyGlasses [OFFIZIELL] ([SDK 3.1.0](<https://docs.xreal.com/Release Note/XREAL SDK 3.1.0>)).
- Manche Geräte erkennen die Brille als Netzwerkadapter und verlieren den Internetzugang; Abhilfe ist der OSD-Schalter "TCP/IP" [OFFIZIELL] ([TCP/IP](https://tutorials.xreal.com/docs/glasses/one-series/osd/tcp-ip)).

#### iOS und iPadOS

- iPhone 15/16/17 direkt, ohne Ultrawide; iPad unterstützt Ultrawide [OFFIZIELL] ([Ultrawide](https://tutorials.xreal.com/docs/glasses/one-series/osd/ultrawide-mode)).
- Das iPhone spiegelt nur; erweitern kann nur iPadOS mit Stage Manager [COMMUNITY] ([Apple-Forum, nicht geprüft](https://developer.apple.com/forums/thread/773838)).
- Kein XREAL SDK für iOS [OFFIZIELL] ([Getting Started](<https://docs.xreal.com/Getting Started with XREAL SDK>)).

Offen: Mikrofon als Mac-Eingang, 120 Hz und HiDPI am Mac, 3D am Mac (widersprüchlich), Reifegrad der Mac-Multimonitor-Projekte, Windows-Multimonitor mit One Pro, Grund für die Nicht-Empfehlung im XRLinuxDriver.

### 2.6 Schnittstellen und Protokolle

Für Mac oder PC gibt es keine offiziell dokumentierte Schnittstelle zu IMU, Tasten, Helligkeit oder Display-Modi. Das XREAL SDK läuft nur auf Android-Hosts [OFFIZIELL] ([Getting Started](<https://docs.xreal.com/Getting Started with XREAL SDK>)); IMU- und Steuer-APIs gibt es nur im Enterprise SDK auf Antrag, ohne Angabe zu Plattform und One Pro [OFFIZIELL] ([Download-Seite](https://developer.xreal.com/download)). Alles Weitere ist Reverse Engineering der Community und kann mit jedem Firmware-Update brechen [COMMUNITY] ([georgehorrell](https://github.com/georgehorrell/xreal-one-cli)).

Netzwerk statt HID: Die Air-Modelle nutzen USB-HID (Human Interface Device, die USB-Klasse für Tastaturen, Mäuse und einfache Datenkanäle). Die One-Serie liefert die IMU (Inertial Measurement Unit: Gyroskop und Beschleunigungssensor) dagegen über ein USB-Netzwerk; im Linux-Treiber steht `use_hid_transport = false` für One, One Pro und 1S [COMMUNITY, Code] ([xreal.c](https://raw.githubusercontent.com/wheaney/XRLinuxDriver/main/src/devices/xreal.c)). Reine Air-Projekte sind für die One Pro unbrauchbar [COMMUNITY] ([XRealDesk](https://github.com/PlunderStruck/XRealDesk)). USB-Kennung: Vendor 0x3318, One Pro 0x0435/0x0436, One 0x0437/0x0438, 1S 0x043e/0x043d [COMMUNITY, Code] ([xreal.c](https://raw.githubusercontent.com/wheaney/XRLinuxDriver/main/src/devices/xreal.c)).

Offizieller Schalter: XREAL bestätigt nur, dass sich die One-Serie als Netzwerkgerät meldet. Eine versteckte Developer-Seite (X doppelt → Other → "Serial Number" → X 5 s halten) hat den Schalter "TCP/IP"; aus heißt: kein Netzwerkgerät mehr, gedacht für Handys und TV-Boxen. Adressen und Ports nennt XREAL nicht [OFFIZIELL] ([TCP/IP-Seite](https://tutorials.xreal.com/docs/glasses/one-series/osd/tcp-ip)). Dass der IMU-Stream dann wegfällt, ist nicht belegt [HYPOTHESE].

USB-Interfaces, nur an der 1S gemessen (bcdDevice 4.09): USB 2.0, 9 Interfaces: Vendor-HID (stumm), CDC-NCM, CDC-ECM, USB-Audio mit 2-Kanal-Mikrofon, HID für Tasten; kein UVC (USB-Kameraklasse) [COMMUNITY, 1S] ([findings.md](https://raw.githubusercontent.com/kevindurb/xreal-linux/main/docs/findings.md)). NCM und ECM sind USB-Klassen, mit denen sich ein Gerät als Netzwerkkarte ausgibt. Die Brille verteilt per DHCP Adressen: NCM Brille 169.254.2.1 / Host 169.254.2.10, ECM Brille 169.254.1.1 / Host 169.254.1.10 [COMMUNITY, 1S] (ebd.). An der One Pro ist der Host 169.254.2.10 unter Windows belegt [COMMUNITY, One Pro] ([Aloim](https://github.com/Aloim/Grayscale-Feed-Xreal-One-Pro-Eye-Windows-Nebula-Beta-needed-)); die vollständige Interface-Liste der One Pro ist nicht belegt.

| Port | Funktion | belegt an Modell/Firmware | Quelle |
|---|---|---|---|
| 52990–52995 | nehmen Verbindungen an, senden nichts [COMMUNITY] | 1S | [findings.md](https://raw.githubusercontent.com/kevindurb/xreal-linux/main/docs/findings.md) |
| 52996 | 38-Byte-Zeitstempel ca. 120/s, als Display-Timing gedeutet [HYPOTHESE]; "metadata" [COMMUNITY] | 1S; One Pro (Nebula-Beta-FW) | [findings.md](https://raw.githubusercontent.com/kevindurb/xreal-linux/main/docs/findings.md), [Aloim](https://github.com/Aloim/Grayscale-Feed-Xreal-One-Pro-Eye-Windows-Nebula-Beta-needed-) |
| 52997 | Eye-Kamerabilder, nur in bestimmten Modi [COMMUNITY]; Widerspruch: "Secondary RPC/service interface" | 1S; One Pro; One FW 1.9.0 | [findings.md](https://raw.githubusercontent.com/kevindurb/xreal-linux/main/docs/findings.md), [Aloim](https://github.com/Aloim/Grayscale-Feed-Xreal-One-Pro-Eye-Windows-Nebula-Beta-needed-), [GarfDev](https://raw.githubusercontent.com/GarfDev/xreal-one-control-panel/main/docs/REVERSE_ENGINEERING.md) |
| 52998 | IMU-Stream, sendet sofort, nur lesen [COMMUNITY] | One Pro; One; 1S | [SamiMitwalli](https://github.com/SamiMitwalli/One-Pro-IMU-Retriever-Demo), [lib.rs](https://raw.githubusercontent.com/rohitsangwan01/xreal_one_driver/main/src/lib.rs) |
| 52999 | Steuerkanal, Anfrage/Antwort und Events [COMMUNITY] | One Pro FW 1.8.1; One FW 1.9.0/1.9.1; 1S | [georgehorrell](https://github.com/georgehorrell/xreal-one-cli), [BRIEF.md](https://raw.githubusercontent.com/jerryfane/xreal-spatial-desk/main/BRIEF.md) |

Transport ist TCP, durch mehrere Codequellen belegt [COMMUNITY] ([lib.rs](https://raw.githubusercontent.com/rohitsangwan01/xreal_one_driver/main/src/lib.rs)); die UDP-Angabe von LP-Research ist eine Einzelmeinung ([LP-Research](https://susi.lp-research.com/docs/imu)).

IMU-Paketformat: 134 Byte, Magic `28 36 00 00 00 80`, Zeitstempel u64 (Nanosekunden) bei Offset 14, Record-Typ bei Offset 30. Typ 0x0B mit ca. 1000 Hz: ab Offset 34 Gyro x/y/z (rad/s) und Beschleunigung x/y/z (m/s²) als float. Typ 0x04 mit 400 Hz: vermutlich Magnetometer. Zusammen ca. 1400 Datensätze/s [COMMUNITY, 1S] ([findings.md](https://raw.githubusercontent.com/kevindurb/xreal-linux/main/docs/findings.md)); gleiche Offsets an der One FW 1.9.1 [COMMUNITY, One] ([BRIEF.md](https://raw.githubusercontent.com/jerryfane/xreal-spatial-desk/main/BRIEF.md)); ca. 1000 Hz an der One Pro [COMMUNITY, One Pro] ([SamiMitwalli](https://github.com/SamiMitwalli/One-Pro-IMU-Retriever-Demo)).

Die Werte sind roh und unkalibriert, eine fertige Orientierung aus der Brille ist nicht belegt. Der Host muss selbst eine Sensorfusion rechnen, also aus Gyro und Beschleunigung eine stabile Lage bestimmen (z.B. Madgwick-Filter) [COMMUNITY] ([xreal-parallax](https://github.com/darrylhuffman/xreal-parallax)). Gemessene Yaw-Drift nach Fusion: ca. 2,15°/min [COMMUNITY, 1S] ([findings.md](https://raw.githubusercontent.com/kevindurb/xreal-linux/main/docs/findings.md)).

Widersprüche [COMMUNITY]:
- Magnetometer: "XO protocol doesn't provide mag" ([imu_protocol_xo.c](https://raw.githubusercontent.com/wheaney/xrealOneDeviceKit/main/src/imu_protocol_xo.c)) gegen Magnetometer-Stream an 1S und One Pro ([georgehorrell](https://github.com/georgehorrell/xreal-one-cli)).
- IMU-Neigung One Pro: 35° ([xreal.c](https://raw.githubusercontent.com/wheaney/XRLinuxDriver/main/src/devices/xreal.c)) gegen 30° ([LP-Research](https://susi.lp-research.com/docs/imu)).
- Achsenvorzeichen unterscheiden sich je Projekt ([BRIEF.md](https://raw.githubusercontent.com/jerryfane/xreal-spatial-desk/main/BRIEF.md)).

Steuerkanal 52999: Rahmen `magic | length | payload`, Requests mit Transaction-ID, protobuf-artige Nutzdaten [COMMUNITY, One FW 1.9.0] ([GarfDev](https://raw.githubusercontent.com/GarfDev/xreal-one-control-panel/main/docs/REVERSE_ENGINEERING.md)). Belegte Befehle:
- One Pro FW 1.8.1: Dimmer, Helligkeit 0–9, Eingabemodus, Szenenmodus, Firmware-/Seriennummer, Factory-Config, Tasten-Events; EDID setzen abgelehnt [COMMUNITY, One Pro] ([georgehorrell](https://github.com/georgehorrell/xreal-one-cli)).
- One FW 1.9.1: SBS `0x2822`, nicht über Neustecken gespeichert; Events Taste `0x272E`, Tragen `0x273D` [COMMUNITY, One] ([BRIEF.md](https://raw.githubusercontent.com/jerryfane/xreal-spatial-desk/main/BRIEF.md)).
- One FW 1.9.0: UltraWide, Recenter, Spatial-Modus, Bildschirmabstand, Stabilizer [COMMUNITY, One] ([GarfDev](https://raw.githubusercontent.com/GarfDev/xreal-one-control-panel/main/docs/REVERSE_ENGINEERING.md)).
- 1S: SBS per `NRDpSetInputMode` [COMMUNITY, 1S] ([findings.md](https://raw.githubusercontent.com/kevindurb/xreal-linux/main/docs/findings.md)).

Ob Helligkeit und Stabilizer vom Host setzbar sind, ist widersprüchlich: ja bei georgehorrell (One Pro FW 1.8.1) und GarfDev (One), nein bei AR Workspace Manager und kevindurb (1S) [COMMUNITY] ([AR Workspace Manager](https://github.com/dripster82/ar_workspace_manager_for_xreal)); vermutlich firmware- oder modellabhängig [HYPOTHESE].

Nach außen gibt die Brille also rohe IMU, Tasten- und Trage-Events, einige Display-Einstellungen und Factory-Kalibrierung als JSON [COMMUNITY] ([BRIEF.md](https://raw.githubusercontent.com/jerryfane/xreal-spatial-desk/main/BRIEF.md)). Nicht nach außen: fertige Pose, 6DoF des Eye ([AR Workspace Manager](https://github.com/dripster82/ar_workspace_manager_for_xreal), One Pro), UVC-Kamerabild (1S) [COMMUNITY].

Offen: Interface-Liste und EDID der One Pro, Adresse .1.1 oder .2.1, Magnetometer, Host-Steuerung von Helligkeit/Stabilizer, Ports 52996/52997, Verhalten bei TCP/IP aus.

### 2.7 Beam und Beam Pro

Die ältere Beam (ohne Pro) wurde nicht recherchiert; dazu ist nichts belegt.

Die Beam Pro ist ein Android-Gerät im Handyformat: Snapdragon (Modell nicht genannt), bis 256 GB, 5G-Variante, 6,5-Zoll-Touchdisplay, zwei 50-MP-Kameras für 3D, zwei USB-C-Ports, Wi-Fi 6, Bluetooth 5.2, Google Play [OFFIZIELL] ([Beam-Pro-Seite](https://www.xreal.com/beampro)). Notebookcheck nennt 4-nm-Snapdragon, bis 8 GB RAM, 4.300 mAh und "Nebula OS based on Android 14" [COMMUNITY, Presse 2024] ([Notebookcheck](https://www.notebookcheck.net/XREAL-Beam-Pro-debuts-as-Android-phone-like-spatial-computing-terminal-for-AR-glasses.842555.0.html)). "Snapdragon 6 Gen 1" steht nur in Suchtreffern (nicht geprüft).

Mit der One Pro belegt:
- 3DoF-Erlebnisse [OFFIZIELL] ([Beam-Pro-Seite](https://www.xreal.com/beampro)).
- Automatisches Firmware-Update im WLAN [OFFIZIELL] ([FAQ](https://tutorials.xreal.com/docs/glasses/one-series/faq)).
- Mixed-Reality-Aufnahme mit XREAL Eye, nur mit Beam Pro [OFFIZIELL] ([Anleitung](https://tutorials.xreal.com/docs/accessories/eye/how-to-use/mixed-reality-recording)).
- 6DoF mit Eye über SDK 3.1.0 und MyGlasses 1.11.0 [OFFIZIELL] ([SDK 3.1.0](https://docs.xreal.com/Release%20Note/XREAL%20SDK%203.1.0)).

Nicht möglich: Hand-, Plane-, Image-Tracking, Depth Mesh und Spatial Anchor im SDK sind für die One Series "No" [OFFIZIELL] ([Compatibility](https://docs.xreal.com/XREALDevices/Compatibility)).

Widersprüche: Die Beam-Pro-Seite nennt für die One Pro nur 3DoF, die SDK-Doku 6DoF mit Eye. Ob die Beam Pro für Eye-6DoF nötig ist: laut XREAL-Statement an UploadVR nein [COMMUNITY, Presse] ([UploadVR](https://uploadvr.com/xreal-one-glasses-become-6dof-with-xreal-eye-camera-xreal-beam-pro)), laut Eye-Produktseite ja ([xreal.com/eye](https://www.xreal.com/eye), nicht geprüft).

Entwicklermodus: ohne angeschlossene Brille in MyGlasses zehnmal auf das Brillen-Symbol tippen. ADB (Android Debug Bridge, Kommandozeilenwerkzeug zum Installieren und Debuggen von Apps) geht per WLAN mit `adb tcpip 5555` [OFFIZIELL] ([SDK-FAQ](<https://docs.xreal.com/Frequently Asked Questions>)). Ein Nutzer berichtet, Unity habe die Beam Pro per USB nicht erkannt ([Forum](https://community.xreal.com/t/unity-cannot-see-beam-pro/6341), nicht geprüft).

Eignung: Die Beam Pro ist neben Samsung-Flaggschiffen der einzige offizielle SDK-Testhost [OFFIZIELL] ([Compatibility](https://docs.xreal.com/XREALDevices/Compatibility)). Das SDK ist Unity-basiert; die Doku nennt drei abweichende Unity-Versionsangaben [OFFIZIELL] ([Upgrade Playbook](<https://docs.xreal.com/Release Note/SDK Upgrade Playbook>)). Die jüngste Version 3.1.9 Preview (2026-11-19) betrifft nur Android 16 und ist nicht voll getestet [OFFIZIELL] ([SDK 3.1.9](https://docs.xreal.com/release-notes/xreal-sdk-3-1-9-preview)). Normale Android-Apps, etwa ein eigener Assistent, dürften wie auf jedem Android-Gerät laufen [HYPOTHESE] ([Beam-Pro-Seite](https://www.xreal.com/beampro)). Nebula ist laut SDK 3.0.0 "no longer maintained" [OFFIZIELL] ([SDK 3.0.0](<https://docs.xreal.com/Release Note/XREAL SDK 3.0.0>)), die CloudXR-Doku setzt es noch voraus [OFFIZIELL] ([XR Streaming](<https://docs.xreal.com/Tools/XR Streaming>)): Widerspruch.

Offen: SoC und aktuelle Android-Version, Eye-6DoF ohne Beam Pro, Eye-Kamerazugriff aus normalen Apps.

### 2.8 Community-Projekte

Alle Tabellenangaben [COMMUNITY], Quelle ist das verlinkte Repository, Aktivität laut GitHub-API oder Release am 2026-12-21. "ja" nur bei ausdrücklichem Test an der One Pro; reine README-Nennung steht als "nicht belegt (README)".

| Projekt | Zweck | Plattform | Lizenz | letzte Aktivität | One Pro | Beleg |
|---|---|---|---|---|---|---|
| [XRLinuxDriver](https://github.com/wheaney/XRLinuxDriver) | Kopfbewegung → Maus, Pose für Breezy | Linux x86_64/ARM64 | GPL-3.0 | v2.12.2, 2026-12-16 | ja (Auflagen) | PIDs, Pitch-PR #101; Autor rät ab |
| [breezy-desktop](https://github.com/wheaney/breezy-desktop) | virtuelle Displays | Linux | GPL-3.0, Pro kostenpflichtig | v2.13.1, 2026-12-09 | ja, über XRLinuxDriver | Brillen-Stabilisierung aus |
| [decky-XRGaming](https://github.com/wheaney/decky-XRGaming) | Steam-Deck-Plugin | SteamOS | GPL-3.0 | nicht abgelesen | teilweise (indirekt) | verweist auf XRLinuxDriver |
| [xrealOneDeviceKit](https://github.com/wheaney/xrealOneDeviceKit) | One-Ethernet-Protokoll | C, Linux | nicht angegeben | nicht abgelesen | teilweise | nennt nur One |
| [xreal_one_driver](https://github.com/rohitsangwan01/xreal_one_driver) | IMU lesen | Rust, Linux | MIT | 2025-09-27 | nicht belegt | nennt nur One |
| [nrealAirLinuxDriver](https://gitlab.com/TheJackiMonster/nrealAirLinuxDriver) | Air-HID-Bibliothek | Linux | MIT | 2026-02-26 (nicht geprüft) | nein | nennt One nicht |
| [ar-drivers-rs](https://github.com/badicsalex/ar-drivers-rs) | Rust-SDK AR-Brillen | Linux/Windows | MIT | 2026-05-14 | nein | nur Air-Familie |
| [One-Pro-IMU-Retriever-Demo](https://github.com/SamiMitwalli/One-Pro-IMU-Retriever-Demo) | Head-Tracking-Demo | Python, auch macOS | MIT | 2025-08-13 | ja | "tested it only on XReal One Pro" |
| [xreal-one-cli](https://github.com/georgehorrell/xreal-one-cli) | CLI Dimmer, Helligkeit, SBS, Sensoren | Python, macOS | MIT | 2026-08-30 | ja | FW 1.8.1; Autor: "100% AI slop" |
| [xreal-one-control-panel](https://github.com/GarfDev/xreal-one-control-panel) | macOS-App, Firmware-Analyse | macOS, Electron | MIT | 2026-08-04 | nicht belegt | nur One |
| [xreal-spatial-desk](https://github.com/jerryfane/xreal-spatial-desk) | Protokoll-Brief für Mac-Multi-Screen | macOS Swift | MIT | 2026-11-15 | nicht belegt | One FW 1.9.1, App fehlt |
| [xreal-linux](https://github.com/kevindurb/xreal-linux) | 1S als SteamVR-Headset | Linux | keine | 2026-10-12 | nicht belegt | nur 1S |
| [AR Workspace Manager](https://github.com/dripster82/ar_workspace_manager_for_xreal) | virtuelle macOS-Displays mit Head-Tracking | macOS 14+ | PolyForm Noncommercial | 2026-11-03 | ja | Neigungskorrektur, Eye-6DoF nicht am Host |
| [xr-shell](https://github.com/r4dical-admin/xr-shell) | räumliche macOS-Shell | macOS, Electron | keine | 2026-11-19 | ja | One Pro über TCP 52998 |
| [xreal-parallax](https://github.com/darrylhuffman/xreal-parallax) | bis 4 virtuelle Monitore | Windows | README MIT, API keine | 2026-09-29 | nicht belegt (README) | Aufnahme noch Testmuster |
| [displayxr-glasses-plugin](https://github.com/DisplayXR/displayxr-glasses-plugin) | virtueller Bildschirm | Windows | Apache-2.0 | 2026-12-16 | teilweise | "One Pro PID unconfirmed" |
| [Screen-XREAL-1S](https://github.com/nikryden/Screen-XREAL-1S) | Multi-Monitor | Windows 11 | MIT | 2026-12-16 | nicht belegt | nur 1S |
| [Grayscale-Feed One Pro Eye](https://github.com/Aloim/Grayscale-Feed-Xreal-One-Pro-Eye-Windows-Nebula-Beta-needed-) | Eye-Graubild, IMU | Windows, Python | keine | 2026-01-04 | ja (Eye, Nebula-Beta-FW) | Ports 52996–52999 |
| [XREAL-Beat-Saber-Clone](https://github.com/dictovod/XREAL-Beat-Saber-Clone) | Spiel per IMU | Windows | MIT | nicht abgelesen | nicht belegt (README) | TCP 52998 |
| [NeoXR](https://github.com/NeoXR-app/NeoXR) | Videoplayer mit Head-Tracking | Android 8+ | GPL-3.0 | 2026-11-09 | nicht belegt (README) | One/One Pro genannt |
| [vr2xr](https://github.com/skarian/vr2xr) | VR-SBS-Player | Android 13+ | MIT | nicht abgelesen | nicht belegt (README) | One/One Pro genannt |
| [vr2sbs](https://github.com/hywsaber/vr2sbs) | Fork von vr2xr | Android 13+ | nicht eindeutig | nicht abgelesen | nicht belegt (README) | beide IPs |
| [AR-Pacesetter PR #17](https://github.com/luqhardy/AR-Pacesetter---Unity/pull/17) | iPhone liest IMU | iOS/Unity | nicht geprüft | 2026-10-27 | nicht belegt | One, iPhone ungetestet |
| [opentrack #2133](https://github.com/opentrack/opentrack/issues/2133) | geplanter Tracker | Windows/Linux | nicht geprüft | 2026-05-29 | nicht belegt | nur One S getestet |
| [LP-Research FusionHub](https://susi.lp-research.com/docs/imu) | kommerzielle Sensorfusion | kommerziell | proprietär | nicht datiert | nicht belegt (Doku) | Subtyp `xreal_one_pro` |
| [PhoenixHeadTracker](https://github.com/iVideoGameBoss/PhoenixHeadTracker) | Head-Tracking | Windows | GPL-3.0 | nicht abgelesen | nein | nur Air über HID |
| [OpenVR-xrealAirGlassesHMD](https://github.com/wheaney/OpenVR-xrealAirGlassesHMD) | OpenVR-Treiber | Linux | nicht abgelesen | nicht abgelesen | nein | nur Air |
| [XRealDesk](https://github.com/PlunderStruck/XRealDesk) | Mac-Multi-Monitor | macOS 14+ | MIT | nicht abgelesen | nein | "unsupported" |
| [Mac-XR-Display](https://github.com/smootht2000/Mac-XR-Display) | Fork von XRealDesk | macOS 14+ | MIT | nicht abgelesen | nein | "not supported" |
| [Monado](https://gitlab.freedesktop.org/monado/monado) (nicht geprüft) | OpenXR-Runtime | Linux | BSL (nicht geprüft) | nicht abgelesen | nicht belegt | nur Air-Treiber |
| [xfake](https://github.com/jlupini/xfake) (nicht geprüft, 404) | HiDPI-Spiegelung | macOS | unbekannt | unbekannt | nicht belegt | nur Suchtreffer |
| [vr2xr-pc](https://github.com/f1nal-b0ss/vr2xr-pc) (nicht geprüft, 404) | VR-Video am PC | PC | unbekannt | unbekannt | nicht belegt | nur Suchtreffer |
| [xreal-anchor-mac](https://github.com/BigBundit/xreal-anchor-mac) (nicht geprüft) | 3DoF-Anker | macOS | unbekannt | unbekannt | vermutlich nein | nennt Air |

Nicht gefunden: Godot-Plugin, PyPI-/npm-Pakete, WebHID/WebUSB-Umsetzung, Monado-Treiber für die One-Serie [COMMUNITY] ([Topic-Seite](https://github.com/topics/xreal-one)).

Einordnung für den Mac: An der One Pro getestet und direkt nutzbar sind AR Workspace Manager (nur nichtkommerzielle Lizenz) und xr-shell; beide sind jung und im Reifegrad ungeprüft. Als Basis für eigene Werkzeuge eignen sich xreal-one-cli (Python ohne Abhängigkeiten, One Pro FW 1.8.1) und die IMU-Demo von SamiMitwalli. Die gründlichsten Protokollnotizen (GarfDev, jerryfane, kevindurb) stammen von One und 1S und sind an der eigenen Brille nachzuprüfen. Die ausgereifteste Lösung, XRLinuxDriver mit Breezy Desktop, gibt es nur für Linux.

Offen: Aktivitätsdatum bei acht Repos, Verhalten der README-Projekte an einer echten One Pro.

### 2.9 Eigene Software, externe Hardware und KI

HUD und Overlay:
- Die Brille ist am Mac mini ein normaler externer Monitor [OFFIZIELL] ([Verbindungsanleitung](https://tutorials.xreal.com/docs/glasses/one-series/first-use/connect-device)). Ein Vollbildfenster mit schwarzem Hintergrund und heller Schrift, im Anchor-Modus fixiert, ergibt ein HUD [EXPERIMENTELL]. Dass Schwarz durchsichtig wirkt, folgt aus dem additiven Optikprinzip, steht aber nicht wörtlich in den Quellen [HYPOTHESE]. Im hellsten Zustand kommen nur ca. 22 % Umgebungslicht durch [COMMUNITY, One Pro] ([Guttag](https://kguttag.com/2025/02/24/xreal-one-pro-optics-and-its-connections-to-ant-reality-and-google/)).
- Teleprompter Textream (MIT, macOS 15+); Test mit XREAL nicht belegt [COMMUNITY] ([README](https://raw.githubusercontent.com/f/textream/master/README.md)).
- Ultrawide 21:9/32:9 rechnet die Brille, der Mac gibt nur die breitere Auflösung aus [OFFIZIELL] ([Ultrawide](https://tutorials.xreal.com/docs/glasses/one-series/osd/ultrawide-mode)). Mehrere unabhängige virtuelle Monitore brauchen Host-Software [OFFIZIELL] ([Ratgeber](https://us.shop.xreal.com/blogs/guides/what-devices-let-you-expand-a-single-laptop-into-multiple-floating-virtual-screens-for-remote)). Am Mac gibt es dafür junge Community-Projekte mit One-Pro-Angabe, aber keine offizielle und keine nachweislich ausgereifte Lösung [COMMUNITY] ([AR Workspace Manager](https://github.com/dripster82/ar_workspace_manager_for_xreal)). BetterDisplay mit One Pro: nicht belegt. Breezy Box ist ein unfertiges Hardware-Dock [EXPERIMENTELL] ([breezy-box](https://github.com/wheaney/breezy-box)).

Mikrofon: Die SDK-Doku nennt "4 Microphones" für die One Pro [OFFIZIELL] ([SDK-Glasses](https://docs.xreal.com/XREALDevices/XREAL%20Glasses)), die Spec-Seite listet keine [OFFIZIELL] ([Spec](https://tutorials.xreal.com/docs/glasses/one-series/spec)): Widerspruch. Als USB-Eingang (UAC, USB Audio Class) am Mac ist das Mikrofon der One Pro nicht belegt; die 1S zeigt unter Linux ein 2-Kanal-Mikrofon [COMMUNITY, 1S] ([findings.md](https://raw.githubusercontent.com/kevindurb/xreal-linux/main/docs/findings.md)).

Kamera (nur mit XREAL Eye):
- Live-Bild nur über das XREAL SDK auf Android, Format YUV_420_888 [OFFIZIELL] ([Access RGB Camera](<https://docs.xreal.com/Camera/Access RGB Camera>)).
- Am Mac nur Dateiexport, Brille als Laufwerk "XREAL" [OFFIZIELL] ([Dateiverwaltung](https://tutorials.xreal.com/docs/accessories/eye/how-to-use/capture-and-file-management)).
- Webcam per UVC nicht belegt; die 1S hat kein UVC-Interface [COMMUNITY, 1S] ([findings.md](https://raw.githubusercontent.com/kevindurb/xreal-linux/main/docs/findings.md)).
- Graubild 512×378 unter Windows, nur mit Nebula-Beta-Firmware und Spatial Anchor [COMMUNITY, One Pro] ([Aloim](https://github.com/Aloim/Grayscale-Feed-Xreal-One-Pro-Eye-Windows-Nebula-Beta-needed-)).
- Experimentelle Gestensteuerung mit Eye, Maus-/Tastensignale an den Host [OFFIZIELL] ([Gesture](https://tutorials.xreal.com/docs/glasses/one-series/gesture/before-you-begin/)).

KI von XREAL: Für die One Pro ist keine KI-Assistenz belegt. Einzige belegte NPU-Funktion ist REAL 3D (Echtzeit-2D-zu-3D) [OFFIZIELL] ([XREAL-Blog](https://xreal.com/blog/how-we-built-real-3d-en)). Angekündigte "multimodal AI" für das Eye: Auslieferung nicht belegt ([Newswire](https://www.newswire.ca/news-releases/xreal-one-pro-begins-general-availability-as-company-expands-ar-glasses-capabilities-with-modular-camera-876835935.html), nicht geprüft); die Eye-FAQ nennt keine KI [OFFIZIELL] ([Eye-FAQ](https://tutorials.xreal.com/docs/accessories/eye/faq)). Android XR gehört zum separaten Produkt AURA mit Rechen-Puck, nicht zur One Pro [OFFIZIELL] ([Google-Blog](https://blog.google/products-and-platforms/platforms/android/xreal-aura/)).

KI-Projekte: Kein Open-Source-Projekt verbindet One oder One Pro nachweislich mit einem LLM. XRAI Glass (Untertitel, ChatGPT-Assistent) nennt XREAL Air, nicht One/One Pro [COMMUNITY] ([App Store](https://apps.apple.com/us/app/xrai-glass/id6447922836)). Kamera-zu-LLM ginge über eine Android-App mit XREAL SDK [EXPERIMENTELL] ([Access RGB Camera](<https://docs.xreal.com/Camera/Access RGB Camera>)).

Externe Hardware:
- ESP32: kein Projekt gefunden; als Videoquelle ungeeignet, sinnvoll nur als Bluetooth-Eingabe am Host [HYPOTHESE].
- Raspberry Pi: direkt nicht nachgewiesen. Belegt ist eine uConsole mit One Pro über Mini-HDMI und HDMI-zu-USB-C-Kabel [COMMUNITY, One Pro] ([ClockworkPi-Forum](https://forum.clockworkpi.com/t/xreal-one-pros-with-uconsole-lots-of-cables-but-functional/22726)). Über HDMI fehlt der USB-Datenkanal, also kein IMU [HYPOTHESE]. XRLinuxDriver läuft auf ARM64 [COMMUNITY] ([XRLinuxDriver](https://github.com/wheaney/XRLinuxDriver)).
- Eingabe: Ringmaus nicht belegt; jede am Host funktionierende Bluetooth-Eingabe sollte gehen [HYPOTHESE]. Brillentasten erscheinen an der 1S als HID [COMMUNITY, 1S] ([MIXED](https://mixed-news.com/en/xreal-linux-1s-3dof-steamvr-headset-steam-deck/)) und an der One als Events auf 52999 [COMMUNITY, One] ([BRIEF.md](https://raw.githubusercontent.com/jerryfane/xreal-spatial-desk/main/BRIEF.md)).
- XREAL Hub: Laden plus Video bis 120 Hz [OFFIZIELL] ([Hub-Ratgeber](https://us.shop.xreal.com/blogs/guides/switch-rog-ally-travel-gaming-display-us)); Durchleitung des Datenkanals nicht belegt.
- Tracking: 6DoF offiziell nur mit Eye und SDK auf Android [OFFIZIELL] ([SDK 3.1.0](https://docs.xreal.com/Release%20Note/XREAL%20SDK%203.1.0)). Unter Linux ergänzt OpenTrack NeuralNet per Webcam die Position; mit One Pro nicht getestet [EXPERIMENTELL] ([Anleitung](https://xrlinuxdriver.readthedocs.io/en/latest/6dof-from-3dof-opentrack-neuralnet/)). Lighthouse oder externe IMU: nicht belegt.

Offen: Mikrofon am Mac, Eye als Webcam, Hub-Durchleitung, Pi direkt, jede KI-Integration an der One Pro selbst.

### 2.10 Firmware-Modifikation: Machbarkeit und Risiken

Risikobewertung, keine Anleitung.

Offizieller Weg: Updates über xreal.com/ota in Chrome an Mac oder Windows, alternativ über die Beam Pro [OFFIZIELL] ([OSD-Seite](https://tutorials.xreal.com/docs/glasses/one-series/osd/other)). Die Seite zeigt weder Versionsnummern noch Changelog noch Versionsauswahl [OFFIZIELL] ([OTA](https://www.xreal.com/ota)). Gesichert ist Build 15.1.03.442_20260722 ("1.9.0") [COMMUNITY, Presse] ([iPhone in Canada](https://www.iphoneincanada.ca/2026/07/23/xreal-one-pro-firmware-update-adds-90fps-ultrawide-mode-and-better-controls/)); "v2.1.0 vom 2026-11-23" steht nur in einem inoffiziellen Feed, nicht bestätigt [COMMUNITY] ([rentingxr](https://rentingxr-website.pages.dev/xreal/)). Offizielle Release Notes fehlen. Die eigene Version steht im OSD unter Others → Version.

Öffentliche Analyse: Es gibt genau eine, und sie betrifft die XREAL One FW 1.9.0. Beschrieben sind ein signierter Artosyn-"OTRA"-Container mit Embedded Linux und RSA-Prüfung im Update-Tool, ein proprietärer DSP-Teil und ein "Pilot"-Teil, der nur verschleiert ist [COMMUNITY, One] ([FIRMWARE_CAPABILITIES.md](https://raw.githubusercontent.com/GarfDev/xreal-one-control-panel/main/docs/FIRMWARE_CAPABILITIES.md)). Die Verschleierung bedeutet nicht, dass die Brille ein verändertes Image annimmt; der Autor nennt die Akzeptanz auf Hardware unbewiesen. ADB und Debug-Dienste sind im Image vorhanden, auf Verkaufsgeräten laut Autor geschlossen (ebd.). Für die One Pro gibt es keine veröffentlichte Analyse. Secure Boot im X1 ist nicht belegt; Teardowns sind kostenpflichtig ([TechInsights](https://electronics360.globalspec.com/article/23177/techinsights-teardown-xreal-one-pro), nicht geprüft). Ein erfolgreich geflashtes modifiziertes Image ist nirgends nachgewiesen, Custom Firmware nicht gefunden.

Downgrade, Recovery, Brick:
- Kein offizieller Downgrade-Weg [OFFIZIELL] ([FAQ](https://tutorials.xreal.com/docs/glasses/one-series/faq)).
- Ältere Firmware kam nur unbeabsichtigt zurück, als eine Beam Pro eine gespeicherte Vorversion aufspielte ([Reddit-Mirror](https://nyc1.lr.ggtyler.dev/r/Xreal/comments/1i0b4qk/xreal_one_20250113_firmware_released), nicht geprüft). Links zu älteren One-Builds und ein One-Pro-Rollback sind nur als Suchtreffer bekannt ([Reddit-Mirror](https://lr.eu.psf.lt/r/Xreal/comments/1l66854/auto_transparency_not_working_on_latest_firmware), nicht geprüft).
- Keine offizielle Recovery-Prozedur. Brick-Berichte nach Updates gibt es nur für ältere Modelle (Air 2 Pro, Light, Air), nicht übertragbar ([Forum](https://community.xreal.com/t/dp-firmware-failed-and-now-i-can-t-use-my-air-2-pro-glasses-with-beam-or-nebula-app/5940), nicht geprüft). Für die One Pro: keiner gefunden.
- Der mehrteilige Versionsstring deutet auf mehrere Flash-Ziele; ein Abbruch könnte Teile inkonsistent hinterlassen [HYPOTHESE]. GarfDev warnt vor Flashen ohne Recovery-Weg [COMMUNITY, One] ([FIRMWARE_CAPABILITIES.md](https://raw.githubusercontent.com/GarfDev/xreal-one-control-panel/main/docs/FIRMWARE_CAPABILITIES.md)).

Garantie: Die US-Herstellergarantie (1 Jahr, Stand April 2024) schließt "flashing privately by persons not authorized by XREAL" und "reverse engineered, decompiled, and disassembled" aus [OFFIZIELL] ([Warranty Policy](https://us.shop.xreal.com/pages/warranty-policy)). Eine EU-Fassung wurde nicht geprüft. Ob XREAL das Lesen offener Ports als Reverse Engineering wertet, ist offen.

Recht in Deutschland/EU (allgemeine Einordnung, keine Rechtsberatung):
- Gewährleistung richtet sich gegen den Verkäufer, Beweislastumkehr im ersten Jahr [OFFIZIELL, Gesetz] ([§ 477 BGB](https://www.gesetze-im-internet.de/bgb/__477.html)); ein selbst durch Flashen verursachter Defekt ist kein Mangel bei Übergabe [HYPOTHESE].
- Wer ein bereitgestelltes Update nicht installiert, kann für allein dadurch entstandene Mängel keine Haftung verlangen [OFFIZIELL, Gesetz] ([§ 475b BGB](https://www.gesetze-im-internet.de/bgb/__475b.html)).
- Berechtigte Nutzer dürfen ein Programm beobachten und testen ([§ 69d UrhG](https://www.gesetze-im-internet.de/urhg/__69d.html)) und unter engen Bedingungen für Interoperabilität dekompilieren ([§ 69e UrhG](https://www.gesetze-im-internet.de/urhg/__69e.html)) [OFFIZIELL, Gesetz].
- Ein eigener Mac-Treiber ist der Kernfall der Interoperabilität; die Garantieklausel dürfte diese Rechte nicht aushebeln (§ 69g UrhG, nicht geprüft), die freiwillige Garantie aber an Bedingungen knüpfen [HYPOTHESE]. Fremde Firmware zu flashen ist kein Interoperabilitätsfall [HYPOTHESE].

| Vorhaben | Machbarkeit | Risiko | Label |
|---|---|---|---|
| Offizielle Updates | hoch | gering, Abbruch vermeiden | [OFFIZIELL] |
| Downgrade auf ältere offizielle Version | unklar | mittel | [COMMUNITY], nicht geprüft |
| IMU/Tasten über USB-Netzwerk lesen | hoch | gering, kein Schreiben in den Flash | [COMMUNITY] |
| Eigene oder veränderte Firmware | an der One Pro nicht belegt | sehr hoch: Brick, Garantieverlust | [HYPOTHESE] |

Gesamteinschätzung: Eigene Firmware ist derzeit nicht realistisch (Ideenliste Nr. 36, Schwierigkeit 10). Der Nutzen ist gering, solange die Host-Schnittstellen aus 2.6 reichen.

Offen: Signierung und Secure Boot der One Pro, Übertragbarkeit der One-Analyse, offizielle Recovery, EU-Garantiefassung, Wortlaut § 69g UrhG.

## 3. Phase 2: Feature-Ideen

44 Ideen in sieben Kategorien: A Display/AR-Erlebnis, B Tracking/Spatial, C AI/Assistenz, D Produktivität,
E Eigene Software/Hacks/Hardware, F Komfort/Alltag, G Weitere.

Wie bewertet wurde:

- Sofort umsetzbar: braucht nur die Bildausgabe oder fertige Werkzeuge, kein undokumentiertes Protokoll.
- Mit zusätzlicher Hardware: braucht ein Gerät, von dem nicht bekannt ist, ob es vorhanden ist (Mikrofon, XREAL Eye,
  Beam Pro, Linux-Rechner, ESP32, Raspberry Pi).
- Experimentell: nutzt das undokumentierte USB-Netzwerk über ein fertiges, an der One Pro getestetes
  Community-Werkzeug, oder liest nur den IMU-Strom.
- Reverse Engineering erforderlich: braucht eine eigene Umsetzung des Steuerprotokolls oder Befunde, die bisher nur an
  One oder 1S vorliegen.
- Aktuell nicht realistisch: nach heutigem Stand kein gangbarer Weg.
- Schwierigkeit: 1–2 Konfiguration fertiger Werkzeuge, 3–4 kleines eigenes Skript, 5–6 eigenes Programm mit
  undokumentierter Schnittstelle oder mehreren Bausteinen, 7–8 größere Eigenentwicklung (Rendering, Sensorfusion,
  Unity/Android), 9–10 Forschung oder Eingriff in die Firmware.
- Aufwand: grobe Schätzung für einen ersten brauchbaren Stand, nicht für ein fertiges Produkt.

Für alle Ideen gilt: Die Brille dunkelt deutlich ab und ist kein Medizinprodukt. Gedacht ist an Fortbildung,
Simulation, Büro, Bereitschaftszimmer und Zuhause, nicht an die Patientenversorgung. Patientendaten gehen an keinen
Cloud-Dienst. Sicherheitsfreigaben des Bots (SEND, ENTSPERREN) bleiben getippt.

### 3.1 Gesamttabelle

| Nr | Name | Kat. | Label | Schw. | Aufwand | Nutzen |
|---|---|---|---|---|---|---|
| 1 | Schwarzes Vollbild-HUD am Mac | A | Sofort umsetzbar | 3 | 1–2 Tage | Infos im Blickfeld, Umgebung bleibt sichtbar; Basis für 16, 18, 39 |
| 2 | Teleprompter für Vorträge | A | Sofort umsetzbar | 2 | 2–4 Std. | freies Vortragen mit Text vor Augen |
| 3 | Ultrawide-Arbeitsprofile am Mac | A | Sofort umsetzbar | 3 | 1 Tag | passendes Fenster-Layout je Aufgabe auf Knopfdruck |
| 4 | Automatische 3D-SBS-Umschaltung | A | Reverse Engineering erforderlich | 6 | 3–5 Tage | 3D-Filme ohne Menübedienung |
| 5 | Szenen-Schalter Kino/Lesen/Arbeiten | A | Experimentell | 4 | 1–2 Tage | Dimmer und Helligkeit mit einem Befehl |
| 6 | Diagnose-Protokoll der eigenen One Pro | A | Sofort umsetzbar | 2 | 2–4 Std. | klärt die offenen Fragen dieses Berichts |
| 7 | IMU-Leser für macOS | B | Experimentell | 5 | 2–4 Tage | Grundlage für alle Tracking-Ideen am Mac |
| 8 | Kopfgesten als Ja/Nein | B | Experimentell | 6 | 1 Woche | freihändiges Bestätigen unkritischer Rückfragen |
| 9 | Kopf-Maus | B | Experimentell | 6 | 1 Woche | Zeigersteuerung ohne Hände |
| 10 | AR Workspace Manager / xr-shell erproben | B | Experimentell | 2 | 2–4 Std. | mehrere virtuelle Monitore am Mac ohne Eigenbau testen |
| 11 | Eigene raumfeste virtuelle Monitore | B | Reverse Engineering erforderlich | 9 | 4–8 Wochen | Ersatz für Nebula nach eigenen Vorstellungen |
| 12 | IMU-Logger und Drift-Benchmark | B | Experimentell | 4 | 1–2 Tage | Messwerte zu Drift und Rauschen der eigenen Brille |
| 13 | Magnetometer-Driftkorrektur | B | Reverse Engineering erforderlich | 8 | 2–3 Wochen | stabiler Gierwinkel über längere Zeit |
| 14 | Webcam-6DoF mit OpenTrack (Linux) | B | Mit zusätzlicher Hardware | 5 | 1–2 Wochen | Vor- und Zurücklehnen wirkt auf das Bild |
| 15 | 6DoF-Infotafeln mit Eye und SDK | B | Mit zusätzlicher Hardware | 8 | 3–4 Wochen | Tafeln, die an einem Ort im Raum stehen |
| 16 | Telegram-Bot-HUD | C | Sofort umsetzbar | 4 | 2–3 Tage | Bot-Antworten, Termine, Erinnerungen ohne Handy |
| 17 | Live-Untertitel und Übersetzung | C | Mit zusätzlicher Hardware | 5 | 3–5 Tage | Webinare und Gespräche mit lokalem Untertitel |
| 18 | Jarvis mit Bildausgabe | C | Sofort umsetzbar | 5 | 3–5 Tage | Sprachassistent antwortet auch als Text und Liste |
| 19 | Brillenmikrofone als Diktier-Eingang | C | Experimentell | 2 | 0,5–1 Tag | kein Extra-Mikrofon am Mac mini nötig, falls es geht |
| 20 | Eye-Foto-Ablage mit OCR und Claude | C | Mit zusätzlicher Hardware | 4 | 1–2 Tage | Fotografiertes wird automatisch zu Text |
| 21 | Live-Kamera-zu-LLM | C | Mit zusätzlicher Hardware | 8 | 3–4 Wochen | Assistent sieht, was man sieht |
| 22 | KI-Assistent auf der Beam Pro | C | Mit zusätzlicher Hardware | 6 | 1–2 Wochen | mobiler Assistent ohne Mac |
| 23 | "Frag Claude zum Bildschirm" per Taste | C | Reverse Engineering erforderlich | 6 | 1 Woche | Erklärung zum Bildschirminhalt per Tastendruck |
| 24 | 32:9-Arbeitsplatz am Mac mini | D | Sofort umsetzbar | 2 | 2–4 Std. | drei Fenster nebeneinander statt einem Monitor |
| 25 | Lese-Arbeitsplatz Fachliteratur | D | Sofort umsetzbar | 3 | 1 Tag | PDF und Notizen nebeneinander |
| 26 | Checklisten- und Lernkarten-HUD | D | Sofort umsetzbar | 3 | 1–2 Tage | Lernen und Simulationstraining mit freien Händen |
| 27 | Privater Bildschirm unterwegs | D | Sofort umsetzbar | 1 | 1 Std. | großer Bildschirm im Bereitschaftszimmer und auf Reisen |
| 28 | Fokus-Timer mit Dimmer-Kopplung | D | Experimentell | 4 | 1–2 Tage | Arbeits- und Pausenphasen werden spürbar |
| 29 | Menüleisten-Steuertool für den Mac | E | Reverse Engineering erforderlich | 6 | 1–2 Wochen | Brille vom Mac aus einstellen |
| 30 | Trage-Erkennung als Auslöser | E | Reverse Engineering erforderlich | 5 | 2–4 Tage | Mac sperrt, Medien pausieren beim Absetzen |
| 31 | Brillentasten als Makrotasten | E | Reverse Engineering erforderlich | 5 | 3–5 Tage | eigene Kurzbefehle an der Brille |
| 32 | ESP32-BLE-Fußschalter oder -Knopf | E | Mit zusätzlicher Hardware | 3 | 1–2 Tage | Blättern im HUD ohne Hände, ohne Eingriff in die Brille |
| 33 | Raspberry Pi 5 als tragbarer Host | E | Mit zusätzlicher Hardware | 5 | 2–4 Tage | kleine feste Anzeige ohne Mac |
| 34 | Linux-Mini-PC mit Breezy Desktop | E | Mit zusätzlicher Hardware | 4 | 3–5 Tage | derzeit reifste Lösung für mehrere virtuelle Monitore |
| 35 | Eye-Kamerastream am Host für eigenes 6DoF | E | Aktuell nicht realistisch | 9 | offen | wäre Positions-Tracking am Mac |
| 36 | Eigene oder veränderte Firmware | E | Aktuell nicht realistisch | 10 | offen | gering, Host-Schnittstellen reichen |
| 37 | Haltungs- und Nackenwächter | F | Experimentell | 5 | 3–5 Tage | Hinweis bei langer Kopfneigung |
| 38 | Tragezeit- und Pausen-Protokoll | F | Experimentell | 4 | 1–2 Tage | Überblick über Nutzung, Pausen-Erinnerung |
| 39 | Home-Assistant-Statuskacheln | F | Sofort umsetzbar | 3 | 1–2 Tage | Tür, Paket, Timer im Blickfeld |
| 40 | Firmware-Journal und Update-Checkliste | F | Sofort umsetzbar | 2 | 2–4 Std. | nachvollziehen, welches Update was verändert hat |
| 41 | Mixed-Reality-Lehrvideos | G | Mit zusätzlicher Hardware | 2 | 0,5 Tag | Lehrmaterial aus der Ich-Perspektive |
| 42 | Head-Tracking für Simulatoren und SteamVR | G | Experimentell | 4 | 2–4 Tage | Umsehen im Cockpit, 3DoF-VR |
| 43 | Smart-Home-Kopfzeiger | G | Experimentell | 7 | 2–3 Wochen | Gerät ansehen und schalten |
| 44 | One-Pro-Messdaten an die Community | G | Sofort umsetzbar | 3 | 1–2 Tage | schließt die One-Pro-Lücke in den Projekten |

Vier Bewertungen wurden nach der Gegenprüfung durch die Schreib-Agenten angepasst: Idee 10 ist "Experimentell" statt
"Sofort umsetzbar" (hängt am undokumentierten Port), Idee 17 braucht ein Mikrofon (der Mac mini hat keins), die
Ideen 14, 34 und 42 sind leichter als zuerst angesetzt (fertige Werkzeuge), Idee 43 dauert wegen der Gierdrift länger.

### 3.2 Steckbriefe

#### 1. Schwarzes Vollbild-HUD am Mac (Kiosk-Webseite, Schwarz = durchsichtig)
- Kategorie: A Display/AR-Erlebnis
- Label: Sofort umsetzbar
- Beschreibung: Eine lokale Webseite mit schwarzem Hintergrund läuft im Vollbild auf der Brille, die am Mac mini als zweiter Bildschirm hängt. Sichtbar sind nur helle Elemente wie Uhrzeit, Text oder Kacheln, der Rest wirkt durchsichtig. Die Seite dient als Grundlage für die Ideen 16 bis 18.
- Nutzen: Artem bekommt am Schreibtisch eine schwebende Infofläche, ohne den Hauptmonitor zu belegen. Inhalte lassen sich später ohne neue Technik austauschen.
- Funktionsweise: Ein Browser zeigt die Seite im Kiosk-Modus auf dem Brillen-Bildschirm, der Anchor-Modus des X1 hält die Fläche im Raum fest [OFFIZIELL, One-Serie inkl. One Pro]. Tragende Annahme ist, dass schwarze OLED-Pixel kein Licht abgeben und deshalb durchsichtig wirken [HYPOTHESE, aus dem Optical-See-Through-Prinzip abgeleitet, an der One Pro nicht ausdrücklich beschrieben]. Der Dimmer steht auf Clear.
- Machbarkeit: Die Bildausgabe am Mac mini ist offiziell belegt (Thunderbolt-Ports hinten, nicht die vorderen USB-C-Buchsen). Wie brauchbar die Durchsicht bei höchstens etwa 22 % Lichtdurchlass ist, zeigt erst die eigene Brille.
- Hardware: nur Brille und Mac mini
- Software: Browser im Kiosk-Modus, HTML/CSS/JavaScript, optional ein kleiner Python-Webserver
- Entwicklungswerkzeuge: Texteditor, Python
- Schwierigkeit: 3/10
- Aufwand: 1–2 Tage
- Risiken und Einschränkungen: Das HUD gibt es nur am Platz des Mac mini. Wegen der starken Abdunklung nicht zum Herumlaufen und nicht für die Patientenversorgung; ein Forenbeitrag nennt die Durchsicht "so bad".
- Selbst entwickelbar: ja, reine Webseite ohne Brillenprotokoll
- Externe Geräte oder Entwickler nötig: nein
- Quellen: [Guttag zur One-Pro-Optik](https://kguttag.com/2025/02/24/xreal-one-pro-optics-and-its-connections-to-ant-reality-and-google/), [XREAL Connect Device](https://tutorials.xreal.com/docs/glasses/one-series/first-use/connect-device/), [Apple Mac mini Specs](https://www.apple.com/mac-mini/specs/), [Tom's-Hardware-Forum (nicht geprüft)](https://forums.tomshardware.com/threads/xreal-one-pro-review-segment-leading-ar-glasses-with-6dof-support-%E2%80%94-but-high-price-limits-appeal.3881495)

#### 2. Teleprompter für Vorträge und Fortbildungen (z.B. Textream)
- Kategorie: A Display/AR-Erlebnis
- Label: Sofort umsetzbar
- Beschreibung: Eine fertige Teleprompter-App zeigt den Vortragstext im Vollbild auf der Brille. Textream ist Open Source und kann den Text per Spracherkennung mitlaufen lassen. Eigene Entwicklung ist nicht nötig.
- Nutzen: Artem kann Fortbildungsvorträge oder Lehrvideos üben und aufnehmen, ohne auf ein Blatt oder einen zweiten Monitor zu schauen.
- Funktionsweise: Textream (MIT, macOS 15+) zeigt den Text im Vollbild auf einem externen Bildschirm und verfolgt die gesprochenen Wörter über die macOS-Spracherkennung [COMMUNITY, README gelesen; ein Test mit einer XREAL-Brille ist nicht belegt]. Die Brille ist für den Mac ein normaler externer Monitor [OFFIZIELL, One-Serie]. Schwarzer Hintergrund mit heller Schrift hält die Umgebung sichtbar.
- Machbarkeit: Die Bildausgabe ist gesichert. Zu prüfen sind die macOS-Version des Mac mini (Textream braucht 15+), die Lesbarkeit kleiner Schrift und ob die Wortverfolgung mit dem verfügbaren Mikrofon funktioniert.
- Hardware: Brille und Mac mini; für die Wortverfolgung ein Mikrofon, da der Mac mini keins eingebaut hat. Für Vorträge vor Ort ist ein mobiler Mac nötig (ob vorhanden, ist unbekannt).
- Software: Textream; Alternativen GlassCue, Prompton, Aira (nur aus App-Store-Treffern bekannt)
- Entwicklungswerkzeuge: keine
- Schwierigkeit: 2/10
- Aufwand: 2–4 Std.
- Risiken und Einschränkungen: Am Mac mini bleibt der Einsatz auf Probe und Aufnahme am Schreibtisch beschränkt. Vor Publikum dunkelt die Brille die Sicht ab; nicht für die Patientenversorgung.
- Selbst entwickelbar: ja, nur Einrichtung
- Externe Geräte oder Entwickler nötig: nein, eventuell ein Mikrofon
- Quellen: [Textream README](https://raw.githubusercontent.com/f/textream/master/README.md), [XREAL Connect Device](https://tutorials.xreal.com/docs/glasses/one-series/first-use/connect-device/), [GlassCue (nicht geprüft)](https://apps.apple.com/us/app/glasscue/id6762025186?mt=12)

#### 3. Ultrawide-Arbeitsprofile am Mac (21:9/32:9, Fenster-Layouts je Aufgabe)
- Kategorie: A Display/AR-Erlebnis
- Label: Sofort umsetzbar
- Beschreibung: Die Brille läuft im eingebauten UltraWide-Modus als breiter Monitor am Mac mini. Für typische Aufgaben wie Literatur, Dienstplanung oder Schreiben gibt es feste Fensteranordnungen, die sich per Tastenkürzel oder Skript abrufen lassen.
- Nutzen: Artem hat mehrere Programme nebeneinander im Blick, ohne zusätzliche Monitore zu kaufen, und wechselt mit einem Kürzel zwischen Arbeitsaufteilungen.
- Funktionsweise: UltraWide (16:18, 21:9, 32:9) wird im OSD gewählt, der Mac muss die Brille als erweiterten, nicht gespiegelten Bildschirm führen [OFFIZIELL, One-Serie, Mac genannt]. Die Brille meldet dann eine eigene EDID mit 3840×1080 [COMMUNITY, nur an der 1S gemessen]. Fenster kachelt ein Werkzeug wie Rectangle; BetterDisplay kann eine virtuelle HiDPI-Fläche erzeugen [EXPERIMENTELL, mit One Pro nicht belegt].
- Machbarkeit: UltraWide am Mac ist offiziell. Welche Auflösungen und Bildraten der Mac mini an der One Pro anbietet und ob HiDPI geht, ist nicht belegt und muss geprüft werden; 21:9 gilt als kompatibler als 32:9, seit der Firmware vom Juli 2026 mit 90 fps.
- Hardware: nur Brille und Mac mini
- Software: Rectangle, BetterDisplay, AppleScript oder macOS-Kurzbefehle für die Profile
- Entwicklungswerkzeuge: Skripteditor
- Schwierigkeit: 3/10
- Aufwand: 1 Tag
- Risiken und Einschränkungen: Bei 32:9 an einer 1080p-Fläche wird Text am Rand klein. Ein Firmware-Update kann Modi ändern; mehrere unabhängige Monitore entstehen so nicht.
- Selbst entwickelbar: ja
- Externe Geräte oder Entwickler nötig: nein
- Quellen: [XREAL UltraWide Mode](https://tutorials.xreal.com/docs/glasses/one-series/osd/ultrawide-mode), [kevindurb findings (1S)](https://raw.githubusercontent.com/kevindurb/xreal-linux/main/docs/findings.md), [BetterDisplay Wiki (nicht geprüft)](https://github.com/waydabber/BetterDisplay/wiki/Fully-scalable-HiDPI-desktop), [iPhone in Canada zur Firmware Juli 2026](https://www.iphoneincanada.ca/2026/07/23/xreal-one-pro-firmware-update-adds-90fps-ultrawide-mode-and-better-controls/)

#### 4. Automatische 3D-SBS-Umschaltung beim Start eines 3D-Videos (Port 52999)
- Kategorie: A Display/AR-Erlebnis
- Label: Reverse Engineering erforderlich
- Beschreibung: Ein kleines Mac-Programm erkennt, dass ein Side-by-Side-Video startet, und schaltet die Brille per Befehl in den Full-SBS-Modus. Nach dem Video schaltet es zurück auf 2D.
- Nutzen: Artem muss für 3D-Filme nicht mehr durch das OSD-Menü navigieren.
- Funktionsweise: Über den Steuerport 52999 (TCP über USB-Netzwerk, Brille 169.254.2.1) geht ein Setter für den Eingabemodus, Befehl 0x2822 mit Wert 1 für SBS 3840×1080; Antwort nach 50–80 ms, danach meldet sich der Bildschirm nach etwa 2 s mit neuer EDID [COMMUNITY, an der One FW 1.9.1 belegt]. georgehorrell nennt den Eingabemodus auch für die One Pro FW 1.8.1, an der 1S heißt der Befehl NRDpSetInputMode [COMMUNITY]. Den Auslöser liefert z.B. ein Dateinamen-Muster oder der aktive Player.
- Machbarkeit: Der Befehl ist mehrfach dokumentiert, aber nicht offiziell und nicht über ein Abstecken hinweg dauerhaft. Ob der Mac den SBS-Modus sauber übernimmt, ist offen; ein Snippet berichtet "kein Videosignal" im Half-Width-Modus am Mac.
- Hardware: nur Brille und Mac mini
- Software: Python, xreal-one-cli als Vorlage
- Entwicklungswerkzeuge: Python oder Swift
- Schwierigkeit: 6/10
- Aufwand: 3–5 Tage
- Risiken und Einschränkungen: Kann mit jedem Firmware-Update brechen. Der OSD-Schalter "TCP/IP" muss an sein.
- Selbst entwickelbar: ja, auf Basis veröffentlichter Protokollnotizen
- Externe Geräte oder Entwickler nötig: nein
- Quellen: [jerryfane BRIEF.md](https://raw.githubusercontent.com/jerryfane/xreal-spatial-desk/main/BRIEF.md), [georgehorrell/xreal-one-cli](https://github.com/georgehorrell/xreal-one-cli), [kevindurb findings (1S)](https://raw.githubusercontent.com/kevindurb/xreal-linux/main/docs/findings.md), [XREAL 3D Mode](https://tutorials.xreal.com/docs/glasses/one-series/osd/3d-mode/)

#### 5. Szenen-Schalter Kino/Lesen/Arbeiten (Dimmer + Helligkeit per Skript)
- Kategorie: A Display/AR-Erlebnis
- Label: Experimentell
- Beschreibung: Ein Skript setzt mit einem Aufruf mehrere Brilleneinstellungen auf einmal, etwa Kino mit voll abgedunkeltem Dimmer und hoher Helligkeit oder Arbeiten mit Clear und mittlerer Helligkeit. Aufrufbar per Tastenkürzel oder aus anderen Skripten.
- Nutzen: Artem wechselt zwischen Film, Lesen und Arbeit ohne Menübedienung an der Brille.
- Funktionsweise: Über Port 52999 werden Dimmer (0/1/2) und Helligkeit (0–9) gesetzt [COMMUNITY, georgehorrell an der One Pro FW 1.8.1]. Die Rahmung ist Magic, Länge, Transaction-ID und ein protobuf-artiger Body [COMMUNITY, One und One Pro]. Ob die Helligkeit vom Host setzbar ist, ist widersprüchlich: AR Workspace Manager und die 1S-Messung verneinen es, GarfDev (One FW 1.9.0) bejaht [HYPOTHESE: firmware- oder modellabhängig].
- Machbarkeit: Gesichert ist nur, dass ein Projekt das an einer One Pro mit FW 1.8.1 getan hat. Ob es mit der eigenen, wahrscheinlich neueren Firmware geht, ist der erste Test.
- Hardware: nur Brille und Mac mini
- Software: Python, xreal-one-cli, macOS-Kurzbefehle
- Entwicklungswerkzeuge: Python
- Schwierigkeit: 4/10
- Aufwand: 1–2 Tage
- Risiken und Einschränkungen: Kann bei jedem Firmware-Update brechen. Der Autor von xreal-one-cli nennt seinen Code "100% AI slop", also vor Nutzung lesen. Anchor und Stabilizer begrenzen die Helligkeit ohnehin.
- Selbst entwickelbar: ja, wenn die Befehle an der eigenen Firmware antworten
- Externe Geräte oder Entwickler nötig: nein
- Quellen: [georgehorrell/xreal-one-cli](https://github.com/georgehorrell/xreal-one-cli), [GarfDev REVERSE_ENGINEERING.md](https://raw.githubusercontent.com/GarfDev/xreal-one-control-panel/main/docs/REVERSE_ENGINEERING.md), [AR Workspace Manager](https://github.com/dripster82/ar_workspace_manager_for_xreal), [XREAL Stabilizer](https://tutorials.xreal.com/docs/glasses/one-series/osd/stabilizer/)

#### 6. Diagnose-Protokoll der eigenen One Pro (USB-Interfaces, EDID, Ports)
- Kategorie: A Display/AR-Erlebnis
- Label: Sofort umsetzbar
- Beschreibung: Ein einmaliger, rein lesender Bestandsaufnahme-Lauf am Mac mini: welche USB-Interfaces, Netzwerkschnittstellen, Audiogeräte und Bildschirmmodi die eigene Brille meldet, plus Firmware-Version aus dem OSD. Das Ergebnis landet in einer Textdatei.
- Nutzen: Artem klärt mit wenigen Befehlen, welche Community-Befunde von One und 1S für seine One Pro gelten, bevor er Zeit in die Ideen 4 bis 13 steckt.
- Funktionsweise: Standard-Werkzeuge listen USB-Gerät und Interfaces (erwartet Vendor 0x3318, Product 0x0435 oder 0x0436 [COMMUNITY, XRLinuxDriver-Code]), Netzwerkadressen 169.254.1.x und 169.254.2.x, Audio-Eingänge und angebotene Auflösungen je OSD-Modus. Ein Verbindungstest auf die Ports 52990 bis 52999 zeigt, welche offen sind. Die Vergleichswerte (9 Interfaces, NCM, ECM, UAC, HID) stammen von der 1S [COMMUNITY]; den Netzwerkmodus bestätigt XREAL nur über den Schalter "TCP/IP" [OFFIZIELL].
- Machbarkeit: Lesen ist risikoarm und an jedem Mac machbar. Was herauskommt, ist genau die offene Frage.
- Hardware: nur Brille und Mac mini
- Software: system_profiler, ioreg, ifconfig, nc, Python
- Entwicklungswerkzeuge: Terminal, Python
- Schwierigkeit: 2/10
- Aufwand: 2–4 Std.
- Risiken und Einschränkungen: Nur lesen, nichts an die Ports senden. Ergebnis gilt nur für die aktuelle Firmware und ist bei Updates zu wiederholen.
- Selbst entwickelbar: ja
- Externe Geräte oder Entwickler nötig: nein
- Quellen: [kevindurb findings (1S)](https://raw.githubusercontent.com/kevindurb/xreal-linux/main/docs/findings.md), [XREAL TCP/IP](https://tutorials.xreal.com/docs/glasses/one-series/osd/tcp-ip), [XRLinuxDriver xreal.c](https://raw.githubusercontent.com/wheaney/XRLinuxDriver/main/src/devices/xreal.c), [XREAL OSD Other](https://tutorials.xreal.com/docs/glasses/one-series/osd/other)

#### 7. IMU-Leser für macOS (TCP 52998, Sensorfusion)
- Kategorie: B Tracking/Spatial
- Label: Experimentell
- Beschreibung: Ein kleines Programm liest die rohen Bewegungsdaten der Brille am Mac mini und berechnet daraus die Kopfausrichtung. Es ist die Basis für Kopfgesten, Kopf-Maus, Logger und Haltungsideen.
- Nutzen: Artem hat einen eigenen, verständlichen Datenzugang zur Kopfbewegung, auf dem er weitere Funktionen aufbauen kann.
- Funktionsweise: Der Mac öffnet eine TCP-Verbindung zu 169.254.2.1:52998 (Ausweichadresse 169.254.1.1); die Brille sendet ohne Handshake 134-Byte-Datensätze mit Magic 28 36, Typ 0x0B mit etwa 1000 Hz liefert Gyro und Beschleunigung als Float ab Offset 34 [COMMUNITY]. An der One Pro getestet sind SamiMitwalli (Python, etwa 1000 Hz) und xr-shell; die genauen Offsets und Typen sind an 1S und One vermessen. Die Fusion übernimmt ein Komplementär- oder Madgwick-Filter; die Montageneigung der One Pro wird mit 35° (XRLinuxDriver) oder 30° (FusionHub) angegeben.
- Machbarkeit: Mehrere unabhängige Quellen belegen den Strom, eine davon an der One Pro. Achsenvorzeichen, Neigungswinkel und Adresse an der eigenen Brille prüfen.
- Hardware: nur Brille und Mac mini
- Software: Python, Vorlage One-Pro-IMU-Retriever-Demo
- Entwicklungswerkzeuge: Python, optional Swift
- Schwierigkeit: 5/10
- Aufwand: 2–4 Tage
- Risiken und Einschränkungen: Undokumentiert, kann mit einem Firmware-Update wegfallen. Für Host-Tracking Follow-Modus und Stabilizer aus, sonst doppelte Nachführung.
- Selbst entwickelbar: ja
- Externe Geräte oder Entwickler nötig: nein
- Quellen: [SamiMitwalli/One-Pro-IMU-Retriever-Demo](https://github.com/SamiMitwalli/One-Pro-IMU-Retriever-Demo), [xreal_one_driver lib.rs](https://raw.githubusercontent.com/rohitsangwan01/xreal_one_driver/main/src/lib.rs), [kevindurb findings (1S)](https://raw.githubusercontent.com/kevindurb/xreal-linux/main/docs/findings.md), [XRLinuxDriver xreal.c](https://raw.githubusercontent.com/wheaney/XRLinuxDriver/main/src/devices/xreal.c)

#### 8. Kopfgesten Nicken/Schütteln als Ja/Nein-Eingabe
- Kategorie: B Tracking/Spatial
- Label: Experimentell
- Beschreibung: Aus den Gyro-Daten der Brille erkennt ein Programm Nicken als Ja und Kopfschütteln als Nein. Die Geste löst am Mac einfache Bestätigungen aus, etwa im HUD einen Hinweis wegklicken oder die nächste Lernkarte zeigen.
- Nutzen: Artem kann am Schreibtisch kleine Rückfragen beantworten, ohne die Hände von Tastatur oder Unterlagen zu nehmen.
- Funktionsweise: Der IMU-Leser aus Idee 7 liefert Drehraten; Nicken zeigt sich als schnelle Schwingung um die Querachse, Schütteln um die Hochachse, erkannt über Schwellen und Zeitfenster. Tragende Annahme ist der rohe 1-kHz-Strom über Port 52998 [COMMUNITY, an der One Pro durch SamiMitwalli belegt; Datensatzaufbau an 1S und One vermessen]. Achsenkonventionen widersprechen sich zwischen Projekten und müssen selbst bestimmt werden.
- Machbarkeit: Der Datenzugang ist belegt, die Gestenerkennung ist eigene Arbeit. Fehlauslösungen bei normalen Kopfbewegungen muss man an der eigenen Brille austesten.
- Hardware: nur Brille und Mac mini
- Software: Python, IMU-Leser aus Idee 7
- Entwicklungswerkzeuge: Python
- Schwierigkeit: 6/10
- Aufwand: 1 Woche
- Risiken und Einschränkungen: Nur für unkritische Bestätigungen. Sicherheitsfreigaben des Bots wie SEND und ENTSPERREN bleiben getippte Eingaben. Bricht, wenn ein Firmware-Update den IMU-Strom ändert.
- Selbst entwickelbar: ja
- Externe Geräte oder Entwickler nötig: nein
- Quellen: [SamiMitwalli/One-Pro-IMU-Retriever-Demo](https://github.com/SamiMitwalli/One-Pro-IMU-Retriever-Demo), [kevindurb findings (1S)](https://raw.githubusercontent.com/kevindurb/xreal-linux/main/docs/findings.md), [xreal-parallax](https://github.com/darrylhuffman/xreal-parallax)

#### 9. Kopf-Maus (Zeiger folgt der Kopfdrehung)
- Kategorie: B Tracking/Spatial
- Label: Experimentell
- Beschreibung: Der Mauszeiger am Mac folgt der Kopfdrehung: nach links schauen bewegt den Zeiger nach links, nach oben schauen nach oben. Klicks kommen weiter von Maus, Tastatur oder einem Knopf.
- Nutzen: Auf breiten Ultrawide-Flächen findet Artem den Zeiger schneller; zudem eine Eingabe, wenn die Hände gerade belegt sind.
- Funktionsweise: Der IMU-Leser aus Idee 7 liefert Gier- und Nickwinkel, ein Programm rechnet sie relativ zu einer Nullstellung in Zeigerkoordinaten um und setzt den Zeiger über macOS-Ereignisse, was die Bedienungshilfen-Freigabe braucht. Unter Linux macht XRLinuxDriver genau das (Kopfbewegung zu Maus) und unterstützt die One Pro [COMMUNITY, inklusive One-Pro-Pitch-Korrektur]. Am Mac ist die tragende Annahme wieder der Strom über Port 52998 [COMMUNITY, an der One Pro belegt].
- Machbarkeit: Die Bausteine sind bekannt. Glättung, Totzone und Drift-Rücksetzung sind die eigentliche Arbeit und müssen am Gerät abgestimmt werden.
- Hardware: nur Brille und Mac mini
- Software: Python oder Swift, IMU-Leser aus Idee 7
- Entwicklungswerkzeuge: Xcode oder Python
- Schwierigkeit: 6/10
- Aufwand: 1 Woche
- Risiken und Einschränkungen: Gyro-Drift lässt den Zeiger wandern, daher eine Taste zum Neu-Zentrieren vorsehen. Die Projekte empfehlen für Host-Tracking Follow-Modus und Stabilizer aus. Kann mit Firmware-Updates brechen.
- Selbst entwickelbar: ja
- Externe Geräte oder Entwickler nötig: nein
- Quellen: [XRLinuxDriver](https://github.com/wheaney/XRLinuxDriver), [SamiMitwalli/One-Pro-IMU-Retriever-Demo](https://github.com/SamiMitwalli/One-Pro-IMU-Retriever-Demo), [xr-shell](https://github.com/r4dical-admin/xr-shell)

#### 10. AR Workspace Manager / xr-shell am Mac erproben (fertige Community-Lösung)
- Kategorie: B Tracking/Spatial
- Label: Experimentell
- Beschreibung: Zwei junge Community-Projekte bringen kopfgeführte Arbeitsflächen auf den Mac. AR Workspace Manager erzeugt echte virtuelle macOS-Bildschirme, xr-shell ist eine experimentelle räumliche Oberfläche.
- Nutzen: Artem sieht in wenigen Stunden, ob mehrere virtuelle Monitore für seine Arbeit taugen, bevor er etwas selbst baut.
- Funktionsweise: Beide lesen die IMU über Port 52998 per USB-Ethernet und rendern auf dem Mac; die Brille läuft dafür im Follow-Modus, damit nicht doppelt nachgeführt wird [COMMUNITY]. Das README von AR Workspace Manager nennt die One Pro ausdrücklich, mit automatischer Neigungskorrektur; die 6DoF des Eye werden dem Host nicht bereitgestellt, das Tracking bleibt 3DoF. xr-shell nennt "One Pro USB-Ethernet discovery on TCP port 52998". Beide sind an der One Pro getestet [COMMUNITY], Reifegrad ungeprüft.
- Machbarkeit: Für beide liegt eine One-Pro-Angabe vor, offizielle Unterstützung gibt es nicht. Ob sie mit der eigenen Firmware laufen, zeigt erst der Test; im Entwicklermenü muss Ethernet/TCP-IP an sein.
- Hardware: nur Brille und Mac mini
- Software: AR Workspace Manager (macOS 14+, Swift und C), xr-shell (Electron)
- Entwicklungswerkzeuge: Xcode, Node.js zum Bauen aus dem Quelltext
- Schwierigkeit: 2/10
- Aufwand: 2–4 Std.
- Risiken und Einschränkungen: AR Workspace Manager steht unter PolyForm Noncommercial (privat erlaubt, nicht kommerziell), xr-shell hat keine Lizenzangabe. Beide hängen am undokumentierten Protokoll und können mit Firmware-Updates ausfallen.
- Selbst entwickelbar: nicht nötig, fertige Werkzeuge
- Externe Geräte oder Entwickler nötig: nein
- Quellen: [AR Workspace Manager](https://github.com/dripster82/ar_workspace_manager_for_xreal), [xr-shell](https://github.com/r4dical-admin/xr-shell)

#### 11. Eigene raumfeste virtuelle Monitore auf dem Mac
- Kategorie: B Tracking/Spatial
- Label: Reverse Engineering erforderlich
- Beschreibung: Eine eigene Mac-App erzeugt mehrere virtuelle Bildschirme und zeichnet sie so auf die Brille, dass sie bei Kopfdrehung an ihrem Platz im Raum bleiben. Das ist das, was AR Workspace Manager versucht, nur selbst gebaut und auf Artems Arbeitsweise zugeschnitten.
- Nutzen: Artem könnte z.B. Mail, Literatur und Bot-Ausgabe auf drei feste Positionen verteilen und die Anordnung selbst bestimmen.
- Funktionsweise: Virtuelle macOS-Displays werden erzeugt und laufend aufgenommen, eine Render-Schleife zeichnet sie abhängig von der Kopfausrichtung aus Idee 7 auf den Brillen-Bildschirm; die Brille steht in Follow mit Stabilizer aus. Tragende Annahme ist der rohe IMU-Strom über Port 52998 [COMMUNITY, an der One Pro belegt]; eine fertige Orientierung liefert die Brille nicht. Der X1 erreicht laut Hersteller 3 ms Motion-to-Photon, ein Host-Renderer liegt deutlich darüber [OFFIZIELL für den X1-Wert].
- Machbarkeit: Dass es grundsätzlich geht, zeigen AR Workspace Manager (macOS, One Pro) und xreal-parallax (Windows). Latenz, Drift und Bildqualität einer Eigenentwicklung sind offen; nur 3DoF, da 6DoF dem Mac nicht bereitgestellt wird.
- Hardware: nur Brille und Mac mini
- Software: Swift, Metal, IMU-Leser aus Idee 7
- Entwicklungswerkzeuge: Xcode
- Schwierigkeit: 9/10
- Aufwand: 4–8 Wochen
- Risiken und Einschränkungen: Hoher Aufwand für etwas, das ein fertiges Projekt teilweise kann; dessen Code ist nur nicht kommerziell nutzbar (PolyForm Noncommercial). Bricht bei Firmware-Updates.
- Selbst entwickelbar: teilweise, für einen erfahrenen Swift-/Grafikentwickler realistisch
- Externe Geräte oder Entwickler nötig: nein, Grafikprogrammier-Erfahrung hilfreich
- Quellen: [AR Workspace Manager](https://github.com/dripster82/ar_workspace_manager_for_xreal), [xreal-parallax](https://github.com/darrylhuffman/xreal-parallax), [XREAL One Pro Produktseite](https://www.xreal.com/one-pro), [XREAL-Ratgeber virtuelle Bildschirme](https://us.shop.xreal.com/blogs/guides/what-devices-let-you-expand-a-single-laptop-into-multiple-floating-virtual-screens-for-remote)

#### 12. IMU-Logger und Drift-Benchmark
- Kategorie: B Tracking/Spatial
- Label: Experimentell
- Beschreibung: Ein Skript zeichnet den IMU-Strom der eigenen Brille mit Zeitstempeln in eine Datei auf und wertet ihn aus: Gyro-Ruhewert, Rauschen, Datenrate und Gierdrift pro Minute nach der Fusion.
- Nutzen: Artem weiß danach, wie stabil seine Brille für Kopf-Maus, Gesten oder Haltungsideen ist, und hat Messdaten, die er an Community-Projekte weitergeben kann (Idee 44).
- Funktionsweise: Der IMU-Leser aus Idee 7 schreibt alle Datensätze als CSV, auch die Typ-0x04-Sätze. Die Auswertung bestimmt den Bias im Ruhezustand (an der One 0,007 bis 0,014 rad/s gemessen) und die Gierdrift über mehrere Minuten (an der 1S etwa 2,15°/min) [COMMUNITY, Vergleichswerte von One und 1S, nicht von der One Pro]. Eine Messung im kalten und warmen Zustand zeigt die Temperaturabhängigkeit.
- Machbarkeit: Mit funktionierendem IMU-Leser einfach. Die Zeitstempel gelten laut einem Treiber als "apparently inconsistent", das ist an der eigenen Brille zu prüfen.
- Hardware: nur Brille und Mac mini
- Software: Python mit Standardbibliotheken für CSV und Auswertung
- Entwicklungswerkzeuge: Python
- Schwierigkeit: 4/10
- Aufwand: 1–2 Tage
- Risiken und Einschränkungen: Ergebnisse gelten nur für die aktuelle Firmware. Keine Schreibbefehle an die Brille nötig, also kein Risiko für das Gerät.
- Selbst entwickelbar: ja
- Externe Geräte oder Entwickler nötig: nein
- Quellen: [kevindurb findings (1S)](https://raw.githubusercontent.com/kevindurb/xreal-linux/main/docs/findings.md), [xrealOneDeviceKit imu_protocol_xo.c](https://raw.githubusercontent.com/wheaney/xrealOneDeviceKit/main/src/imu_protocol_xo.c), [SamiMitwalli/One-Pro-IMU-Retriever-Demo](https://github.com/SamiMitwalli/One-Pro-IMU-Retriever-Demo)

#### 13. Magnetometer-gestützte Yaw-Drift-Korrektur
- Kategorie: B Tracking/Spatial
- Label: Reverse Engineering erforderlich
- Beschreibung: Die Gierdrift der reinen Gyro-Fusion soll mit dem Magnetometer der Brille ausgeglichen werden, so wie ein Kompass die Richtung stützt. Dazu müssen die Magnetometer-Daten erst entschlüsselt und kalibriert werden.
- Nutzen: Kopf-Maus, virtuelle Monitore und Haltungsauswertung würden über längere Zeit nicht wegwandern.
- Funktionsweise: Im IMU-Strom liegen Datensätze vom Typ 0x04 mit genau 400 Hz, darin ein Vektor ab Offset 58 und eine Konstante 25.0 bei Offset 70 [COMMUNITY, an der 1S gemessen; an der One als "possibly magnetometer, not decoded"]. Diese Werte werden gegen Hart- und Weicheisenfehler kalibriert und in einen 9-Achsen-Filter eingespeist. Ob die One Pro ein Magnetometer liefert, ist offen: xrealOneDeviceKit sagt nein, georgehorrell nennt für die One Pro einen Magnetometer-Strom.
- Machbarkeit: An der 1S konvergierte die Kalibrierung nicht. Zuerst mit Idee 12 prüfen, ob die eigene Brille überhaupt brauchbare 0x04-Daten sendet.
- Hardware: nur Brille und Mac mini
- Software: Python, IMU-Leser aus Idee 7
- Entwicklungswerkzeuge: Python
- Schwierigkeit: 8/10
- Aufwand: 2–3 Wochen
- Risiken und Einschränkungen: Metall am Schreibtisch und Elektronik stören Magnetometer. Möglicherweise ist das Vorhaben an der One Pro gar nicht machbar; bricht bei Firmware-Änderungen.
- Selbst entwickelbar: teilweise, Sensorfusion-Kenntnisse nötig
- Externe Geräte oder Entwickler nötig: nein
- Quellen: [kevindurb findings (1S)](https://raw.githubusercontent.com/kevindurb/xreal-linux/main/docs/findings.md), [xrealOneDeviceKit imu_protocol_xo.c](https://raw.githubusercontent.com/wheaney/xrealOneDeviceKit/main/src/imu_protocol_xo.c), [georgehorrell/xreal-one-cli](https://github.com/georgehorrell/xreal-one-cli), [jerryfane BRIEF.md](https://raw.githubusercontent.com/jerryfane/xreal-spatial-desk/main/BRIEF.md)

#### 14. Webcam-6DoF mit OpenTrack NeuralNet (Linux)
- Kategorie: B Tracking/Spatial
- Label: Mit zusätzlicher Hardware
- Beschreibung: Eine Webcam schätzt die Kopfposition, die Brille liefert die Ausrichtung, zusammen ergibt sich Positions- und Drehverfolgung. Virtuelle Bildschirme in Breezy Desktop bleiben dann auch beim Vorbeugen oder Zurücklehnen stehen.
- Nutzen: Artem kann sich am Schreibtisch näher an einen virtuellen Bildschirm lehnen, um Details zu lesen, ohne die Brille selbst zu ändern.
- Funktionsweise: OpenTrack mit dem NeuralNet-Tracker schätzt aus dem Webcam-Bild die Position, ein Listener in XRLinuxDriver verbindet sie mit der Brillen-Orientierung für Breezy Desktop; laut Doku für "any supported 3DoF glasses", nur unter Linux [COMMUNITY]. XRLinuxDriver unterstützt die One Pro (mit Pitch-Korrektur), die Kombination mit der Webcam ist an der One Pro nicht ausdrücklich getestet [EXPERIMENTELL].
- Machbarkeit: Alle Bausteine existieren, Genauigkeitsangaben fehlen. Der Entwickler von XRLinuxDriver unterstützt die One-Serie, empfiehlt sie aber nicht, Grund unbekannt.
- Hardware: Brille, Linux-Rechner mit USB-C-DisplayPort-Ausgang (x86_64 oder ARM64), Webcam. Ob ein Linux-Rechner vorhanden ist, ist unbekannt; der Mac mini kommt dafür nicht in Frage.
- Software: XRLinuxDriver, OpenTrack, Breezy Desktop (GNOME oder KDE Plasma 6 unter Wayland)
- Entwicklungswerkzeuge: keine, nur Linux-Konfiguration
- Schwierigkeit: 5/10
- Aufwand: 1–2 Wochen
- Risiken und Einschränkungen: Breezy-Funktionen mit 6DoF sind kostenpflichtig (Pro ab 2 USD/Monat), XRLinuxDriver und Breezy stehen unter GPL-3.0. Stabilizer und Anchor der Brille müssen aus sein; Firmware-Updates können den Treiber brechen.
- Selbst entwickelbar: ja, als Einrichtung fertiger Werkzeuge
- Externe Geräte oder Entwickler nötig: Linux-Rechner und Webcam
- Quellen: [XRLinuxDriver 6DoF per OpenTrack NeuralNet](https://xrlinuxdriver.readthedocs.io/en/latest/6dof-from-3dof-opentrack-neuralnet/), [XRLinuxDriver](https://github.com/wheaney/XRLinuxDriver), [breezy-desktop](https://github.com/wheaney/breezy-desktop)

#### 15. Ortsfeste 6DoF-Infotafeln mit XREAL Eye und SDK 3.1 (Android)
- Kategorie: B Tracking/Spatial
- Label: Mit zusätzlicher Hardware
- Beschreibung: Eine Unity-App auf Android platziert Texttafeln an festen Stellen im Raum, etwa Ablaufschritte an verschiedenen Stationen eines Übungsraums. Mit dem XREAL Eye bleibt die Tafel stehen, auch wenn man sich bewegt.
- Nutzen: Für Simulationstraining oder Lernstationen zu Hause könnte Artem Inhalte an Orte binden, statt sie nur im Blickfeld zu haben.
- Funktionsweise: Das XREAL SDK 3.1.0 bringt 6DoF-Tracking für die One-Serie mit Eye, getestet auf Beam Pro und Samsung S25 [OFFIZIELL, One-Serie mit Eye, One Pro nicht einzeln genannt]. Die Kompatibilitätstabelle führt für die One-Serie Spatial Anchor, Plane und Image Tracking als "No"; die Tafeln lassen sich also nur relativ zum Startpunkt der Sitzung platzieren, nicht dauerhaft verankern [OFFIZIELL]. Das Tracking beruht auf einer einzigen Kamera.
- Machbarkeit: 6DoF ist offiziell, aber laut Presse schwach bei wenig Licht und beim Verlassen und Wiederbetreten des Raums. Ob eine Beam Pro nötig ist, ist widersprüchlich; die Unity-Versionsangaben ebenfalls.
- Hardware: Brille, XREAL Eye, Beam Pro oder Samsung Galaxy S24/S25 (ob vorhanden, ist unbekannt)
- Software: XREAL SDK 3.1.x, Unity, ControlGlasses oder MyGlasses
- Entwicklungswerkzeuge: Unity, Android Studio, adb
- Schwierigkeit: 8/10
- Aufwand: 3–4 Wochen
- Risiken und Einschränkungen: Nur für Simulation und Fortbildung, nicht in der Patientenversorgung. SDK-Nutzungsbedingungen von XREAL gelten; Samsung-Hosts außer S24/S25 sind ungetestet.
- Selbst entwickelbar: teilweise, Unity- und Android-Erfahrung nötig
- Externe Geräte oder Entwickler nötig: XREAL Eye und Android-Host
- Quellen: [XREAL SDK 3.1.0 Release Note](https://docs.xreal.com/Release%20Note/XREAL%20SDK%203.1.0), [XREAL Compatibility](https://docs.xreal.com/XREALDevices/Compatibility), [UploadVR zu 6DoF mit Eye](https://uploadvr.com/xreal-one-glasses-become-6dof-with-xreal-eye-camera-xreal-beam-pro)

#### 16. Telegram-Bot-HUD (Claude-Antworten, Termine, Erinnerungen)
- Kategorie: C AI/Assistenz
- Label: Sofort umsetzbar
- Beschreibung: Die HUD-Seite aus Idee 1 zeigt, was der Claude-Telegram-Bot auf dem Mac mini ohnehin erzeugt: die letzte Antwort, die nächsten Termine und offene Erinnerungen. Eine Fernsteuerung der Brille ist dafür nicht nötig.
- Nutzen: Artem sieht am Schreibtisch Bot-Antworten und Tagesübersicht, ohne das Handy zu entsperren.
- Funktionsweise: Der Bot oder ein kleines Begleitskript schreibt nach jeder Antwort eine lokale Datei, z.B. JSON mit Antworttext, Erinnerungen und Kalenderauszug. Ein lokaler Python-Webserver stellt sie bereit, die Kiosk-Seite auf der Brille lädt sie alle paar Sekunden neu. Tragend sind nur die Monitorfunktion der Brille [OFFIZIELL, One-Serie] und die Durchsicht bei schwarzem Hintergrund [HYPOTHESE, physikalisch begründet].
- Machbarkeit: Kein undokumentiertes Protokoll im Spiel, alles läuft auf dem Mac. Zu prüfen sind Lesbarkeit und eine sinnvolle Textmenge pro Anzeige.
- Hardware: nur Brille und Mac mini
- Software: Python, Browser im Kiosk-Modus, der vorhandene Telegram-Bot
- Entwicklungswerkzeuge: Python, Texteditor
- Schwierigkeit: 4/10
- Aufwand: 2–3 Tage
- Risiken und Einschränkungen: Am Bot-Code nur mit Bedacht ändern, die bestehende Freigabe-Logik (SEND, ENTSPERREN) bleibt unberührt und getippt. Keine Patientendaten über den Bot, da er einen Cloud-Dienst nutzt. Nur am Platz des Mac mini nutzbar.
- Selbst entwickelbar: ja
- Externe Geräte oder Entwickler nötig: nein
- Quellen: [XREAL Connect Device](https://tutorials.xreal.com/docs/glasses/one-series/first-use/connect-device/), [Guttag zur One-Pro-Optik](https://kguttag.com/2025/02/24/xreal-one-pro-optics-and-its-connections-to-ant-reality-and-google/), [XREAL OSD-Übersicht](https://tutorials.xreal.com/docs/glasses/one-series/osd/osd-intro)

#### 17. Live-Untertitel und Übersetzung (lokales Whisper, Text-HUD)
- Kategorie: C AI/Assistenz
- Label: Mit zusätzlicher Hardware
- Beschreibung: Ein lokales Whisper-Modell auf dem Mac mini wandelt Sprache fortlaufend in Text um und zeigt ihn als Untertitel auf der Brille. Optional wird übersetzt, etwa bei englischsprachigen Online-Fortbildungen.
- Nutzen: Artem kann Webinare oder Videokonferenzen mit Untertiteln verfolgen, ohne dass Audio in eine Cloud geht.
- Funktionsweise: Audio vom Mikrofon oder vom Systemton wird in kurzen Abschnitten an Whisper gegeben, der Text erscheint auf der Kiosk-Seite aus Idee 1. Whisper kann selbst ins Englische übersetzen, andere Zielsprachen brauchen ein weiteres Modell. Tragend ist die Monitorfunktion der Brille [OFFIZIELL]; vergleichbare Untertitel-Apps wie XRAI Glass nennen die One Pro nicht namentlich [COMMUNITY], ein Whisper-Untertitelprojekt gibt es nur für die Aura-Brille.
- Machbarkeit: Technisch Standard. Zu prüfen sind Verzögerung und Erkennungsqualität auf dem eigenen Mac mini, dessen Chip nicht bekannt ist.
- Hardware: Brille, Mac mini, Mikrofon (der Mac mini hat keins eingebaut; die Brillenmikrofone nur, falls Idee 19 positiv ausfällt). Für Systemton reicht der Mac.
- Software: Whisper, Python, Browser im Kiosk-Modus
- Entwicklungswerkzeuge: Python
- Schwierigkeit: 5/10
- Aufwand: 3–5 Tage
- Risiken und Einschränkungen: Keine Gespräche mit Patienten oder über Patienten transkribieren. Wer andere Personen aufzeichnet, muss deren Einverständnis beachten. Stationär am Mac mini, nicht mobil.
- Selbst entwickelbar: ja
- Externe Geräte oder Entwickler nötig: nein, eventuell ein USB-Mikrofon
- Quellen: [XRAI Glass im App Store](https://apps.apple.com/us/app/xrai-glass/id6447922836), [Qualcomm aura-translator (nicht geprüft)](https://www.qualcomm.com/developer/project/aura-translator), [XREAL Connect Device](https://tutorials.xreal.com/docs/glasses/one-series/first-use/connect-device/)

#### 18. Jarvis mit Bildausgabe (Sprachassistent zeigt Antworten in der Brille)
- Kategorie: C AI/Assistenz
- Label: Sofort umsetzbar
- Beschreibung: Artems Sprachassistent Jarvis auf Home-Assistant-Basis antwortet zusätzlich mit Text oder Kacheln auf der Brille. Längere Antworten wie Listen oder Zahlen sind so lesbar statt nur hörbar.
- Nutzen: Artem kann bei Jarvis-Antworten nachlesen und Statuswerte sehen, während er am Mac arbeitet.
- Funktionsweise: Jarvis schreibt die letzte Antwort in eine Home-Assistant-Entität, ein Dashboard oder die HUD-Seite aus Idee 1 zeigt sie im Kiosk-Browser auf dem Brillen-Bildschirm am Mac mini. Die Brille braucht dafür keine eigene Schnittstelle, sie ist nur Monitor [OFFIZIELL, One-Serie]. Die Sprachein- und -ausgabe bleibt bei der vorhandenen Jarvis-Hardware.
- Machbarkeit: Gesichert, sobald Jarvis seine Antworten als Text in Home Assistant ablegt. Die Lesbarkeit eines Home-Assistant-Dashboards auf dunklem Hintergrund ist zu prüfen.
- Hardware: Brille, Mac mini, vorhandene Jarvis-/Home-Assistant-Installation
- Software: Home Assistant, Browser im Kiosk-Modus, optional Python
- Entwicklungswerkzeuge: Home-Assistant-Konfiguration (YAML), Python
- Schwierigkeit: 5/10
- Aufwand: 3–5 Tage
- Risiken und Einschränkungen: Nur am Platz des Mac mini; für unterwegs bräuchte es ein Smartphone als Host. Keine Patientendaten in Jarvis, falls dort Cloud-Dienste im Spiel sind.
- Selbst entwickelbar: ja
- Externe Geräte oder Entwickler nötig: nein
- Quellen: [XREAL Connect Device](https://tutorials.xreal.com/docs/glasses/one-series/first-use/connect-device/), [Guttag zur One-Pro-Optik](https://kguttag.com/2025/02/24/xreal-one-pro-optics-and-its-connections-to-ant-reality-and-google/)

#### 19. Brillenmikrofone als Diktier-Eingang
- Kategorie: C AI/Assistenz
- Label: Experimentell
- Beschreibung: Geprüft wird, ob die Mikrofone der One Pro am Mac mini als Audio-Eingang erscheinen. Wenn ja, dienen sie für macOS-Diktat, Whisper und Sprachnachrichten an den Bot.
- Nutzen: Der Mac mini hat kein eingebautes Mikrofon; die Brille könnte diese Lücke ohne zusätzliches Gerät schließen.
- Funktionsweise: Im Audio-Modus UAC (nicht DP) sollte die Brille ein USB-Audio-Gerät mit Eingang melden; Prüfweg: Systemeinstellungen, Ton, Eingabe. An der 1S zeigt Linux einen 2-Kanal-Mikrofon-Eingang per UAC [COMMUNITY, nur 1S]. Für die One Pro nennt die SDK-Doku 4 Mikrofone [OFFIZIELL], die offizielle Spec-Seite keine; als USB-Eingang am Mac ist das für die One Pro nicht belegt [HYPOTHESE].
- Machbarkeit: Ein Test von wenigen Minuten klärt die Frage. Fällt er negativ aus, ist die Idee ohne Firmware-Eingriff erledigt.
- Hardware: nur Brille und Mac mini
- Software: macOS-Diktat, optional Whisper
- Entwicklungswerkzeuge: keine
- Schwierigkeit: 2/10
- Aufwand: 0,5–1 Tag
- Risiken und Einschränkungen: XREAL rät, nicht häufig zwischen UAC und DP umzuschalten. Ein Hub reicht den USB-Datenkanal womöglich nicht durch. Keine Diktate mit Patientendaten an Cloud-Dienste.
- Selbst entwickelbar: ja, reiner Test
- Externe Geräte oder Entwickler nötig: nein
- Quellen: [XREAL Sound Issues](https://tutorials.xreal.com/docs/glasses/one-series/troubleshooting/sound-issues), [XREAL SDK Geräteübersicht](https://docs.xreal.com/XREALDevices/XREAL%20Glasses), [kevindurb findings (1S)](https://raw.githubusercontent.com/kevindurb/xreal-linux/main/docs/findings.md), [XREAL One Series Spec](https://tutorials.xreal.com/docs/glasses/one-series/spec)

#### 20. Eye-Foto-Ablage mit OCR und Claude-Auswertung
- Kategorie: C AI/Assistenz
- Label: Mit zusätzlicher Hardware
- Beschreibung: Mit dem XREAL Eye fotografiert Artem per Quick Button z.B. eine Folie, ein Whiteboard oder eine Buchseite. Am Mac werden die Fotos abgeholt, per Texterkennung gelesen und auf Wunsch von Claude zusammengefasst.
- Nutzen: Notizen aus Fortbildungen oder Fachliteratur landen ohne Abtippen als durchsuchbarer Text auf dem Mac.
- Funktionsweise: Das Eye speichert Fotos (JPG bis 2016×1512) im 2-GB-Speicher der Brille; über "My, XREAL Eye, Export Photos/Videos" erscheint am Mac ein Laufwerk "XREAL" mit den Dateien unter XREAL/DCIM/ [OFFIZIELL, One-Serie mit Eye]. Ein Skript erkennt das Laufwerk, kopiert neue Bilder, führt OCR aus und übergibt den Text an Claude oder den Bot. Ein Live-Kamerabild am Mac gibt es nicht, nur den Dateiexport.
- Machbarkeit: Der Exportweg ist offiziell dokumentiert. Zu prüfen ist, ob der Export-Modus die Bildanzeige unterbricht und wie gut die Texterkennung bei dieser Auflösung ist.
- Hardware: Brille, XREAL Eye (ob vorhanden, ist unbekannt), Mac mini
- Software: Python, OCR über das macOS-Vision-Framework oder Tesseract, Claude bzw. der Telegram-Bot
- Entwicklungswerkzeuge: Python oder Swift
- Schwierigkeit: 4/10
- Aufwand: 1–2 Tage
- Risiken und Einschränkungen: Keine Fotos von Patienten, Akten oder Monitoren mit Patientendaten, da die Auswertung über einen Cloud-Dienst läuft. Fotografieren anderer Personen nur mit Einverständnis.
- Selbst entwickelbar: ja
- Externe Geräte oder Entwickler nötig: XREAL Eye
- Quellen: [XREAL Eye Capture and File Management](https://tutorials.xreal.com/docs/accessories/eye/how-to-use/capture-and-file-management), [XREAL Eye Spec](https://tutorials.xreal.com/docs/accessories/eye/spec)

#### 21. Live-Kamera-zu-LLM (Unity/Android-App mit Eye)
- Kategorie: C AI/Assistenz
- Label: Mit zusätzlicher Hardware
- Beschreibung: Eine eigene Android-App greift das Live-Bild des XREAL Eye ab, schickt auf Knopfdruck ein Einzelbild an ein Sprachmodell und zeigt die Antwort in der Brille. Ähnlich wie "Was sehe ich hier?" bei kamerafähigen KI-Brillen.
- Nutzen: Artem könnte Geräte, Beschriftungen oder Textstellen im Blickfeld erklären lassen, etwa zu Hause oder im Simulationstraining.
- Funktionsweise: Das XREAL SDK erlaubt den RGB-Kamerazugriff nur für das Eye an der One-Serie, Format YUV_420_888 über GetYUVFormatTextures [OFFIZIELL, One-Serie mit Eye]. Die App läuft in Unity auf Beam Pro oder Samsung S24/S25, wandelt ein Bild in JPEG und sendet es an eine LLM-API; die Antwort erscheint als Textfeld. Am Mac gibt es keinen Live-Kamerazugriff, an der 1S fehlt ein UVC-Gerät [COMMUNITY, 1S].
- Machbarkeit: Der Kamerazugriff ist offiziell, aber ohne Angabe von Auflösung und Bildrate. Unter Android 16 braucht die App die Kamera-Berechtigung; die SDK-Version 3.1.9 dafür ist nur ein Preview.
- Hardware: Brille, XREAL Eye, Beam Pro oder Samsung Galaxy S24/S25 (Besitz unbekannt)
- Software: XREAL SDK 3.x, Unity, ControlGlasses oder MyGlasses, eine LLM-API wie Claude
- Entwicklungswerkzeuge: Unity, Android Studio, adb
- Schwierigkeit: 8/10
- Aufwand: 3–4 Wochen
- Risiken und Einschränkungen: Kamerabilder gehen an einen Cloud-Dienst, daher nicht in der Klinik und nie mit Patienten im Bild. XREAL-SDK-Nutzungsbedingungen verlangen einen Hinweis auf die Datenverarbeitung.
- Selbst entwickelbar: teilweise, Unity- und Android-Erfahrung nötig
- Externe Geräte oder Entwickler nötig: XREAL Eye und Android-Host
- Quellen: [XREAL Access RGB Camera](https://docs.xreal.com/Camera/Access%20RGB%20Camera), [XREAL Getting Started](https://docs.xreal.com/Getting%20Started%20with%20XREAL%20SDK), [XREAL SDK 3.1.9 Preview](https://docs.xreal.com/release-notes/xreal-sdk-3-1-9-preview), [XREAL FAQ](https://docs.xreal.com/Frequently%20Asked%20Questions)

#### 22. KI-Assistent als Android-App auf der Beam Pro
- Kategorie: C AI/Assistenz
- Label: Mit zusätzlicher Hardware
- Beschreibung: Eine einfache Android-App auf der Beam Pro nimmt Sprache über das Gerät auf, fragt Claude oder den Telegram-Bot auf dem Mac und zeigt die Antwort als Fenster in der Brille. Die Beam Pro ist dabei der mobile Rechner.
- Nutzen: Artem hätte einen Assistenten in der Brille auch abseits des Mac mini, etwa im Bereitschaftszimmer oder unterwegs.
- Funktionsweise: Die Beam Pro läuft mit einem Android-basierten nebulaOS (2024 Android 14), hat Google Play, zwei USB-C-Ports, Kameras und WLAN [OFFIZIELL und COMMUNITY]. Eigene APKs lassen sich per adb installieren, die Beam Pro ist offizieller SDK-Testhost [OFFIZIELL]. Dass eine normale 2D-App ohne XREAL SDK als Fenster in der Brille erscheint, ist plausibel, aber nicht belegt [HYPOTHESE].
- Machbarkeit: Gesichert sind Sideloading und Android-Basis. Zu prüfen ist, wie 2D-Apps in der Brille dargestellt werden und ob Mikrofon und Netz wie bei einem Handy funktionieren.
- Hardware: Brille und Beam Pro (Besitz unbekannt); ein Android-Smartphone mit DisplayPort-Ausgang wäre die Alternative
- Software: Android-App mit Spracherkennung, Claude-API oder Verbindung zum Bot
- Entwicklungswerkzeuge: Android Studio, Kotlin, adb
- Schwierigkeit: 6/10
- Aufwand: 1–2 Wochen
- Risiken und Einschränkungen: Keine Patientendaten an die Cloud. Spricht die App mit dem Bot, darf sie keine Freigaben wie SEND auslösen.
- Selbst entwickelbar: ja, mit Android-Grundkenntnissen
- Externe Geräte oder Entwickler nötig: Beam Pro
- Quellen: [XREAL Beam Pro](https://www.xreal.com/beampro), [XREAL Getting Started](https://docs.xreal.com/Getting%20Started%20with%20XREAL%20SDK), [Notebookcheck zur Beam Pro](https://www.notebookcheck.net/XREAL-Beam-Pro-debuts-as-Android-phone-like-spatial-computing-terminal-for-AR-glasses.842555.0.html)

#### 23. "Frag Claude zum Bildschirm" per Brillentaste (Screenshot an Claude)
- Kategorie: C AI/Assistenz
- Label: Reverse Engineering erforderlich
- Beschreibung: Ein Druck auf eine Brillentaste löst am Mac mini einen Screenshot des Brillenbildschirms aus, der mit einer festen Frage an Claude geht. Die Antwort kommt im Telegram-Chat oder als Text-HUD in der Brille zurück.
- Nutzen: Artem kann sich beim Lesen von Fachtexten, Fehlermeldungen oder Formularen etwas erklären lassen, ohne zur Tastatur zu greifen.
- Funktionsweise: Ein Hintergrunddienst hält eine TCP-Verbindung zum Steuerkanal 169.254.2.1:52999 und wartet auf das Tasten-Event 0x272E (Keys 2 und 3, Zustand down/up). Tasten-Events sind für die One Pro bei georgehorrell (FW 1.8.1) genannt, die Event-Struktur ist an der One (jerryfane, FW 1.9.1) beschrieben [COMMUNITY]. Bei einem Event ruft der Dienst `screencapture` auf und übergibt das Bild an den Bot. Die 1S meldet Tasten zusätzlich als HID-Interface (kevindurb); an der One Pro ist das nicht belegt.
- Machbarkeit: Screenshot und Claude-Aufruf sind Standard. Ob die One Pro mit aktueller Firmware die Tasten-Events liefert und ob dieselbe Taste zugleich eine OSD-Funktion auslöst, muss an der eigenen Brille geprüft werden.
- Hardware: nur Brille und Mac mini
- Software: Python (Sockets aus der Standardbibliothek, Vorlage xreal-one-cli), macOS `screencapture`, vorhandener Telegram-Bot bzw. Claude-API
- Entwicklungswerkzeuge: Python, Terminal
- Schwierigkeit: 6/10
- Aufwand: 1 Woche
- Risiken und Einschränkungen: Der Screenshot geht an einen Cloud-Dienst; deshalb nur verwenden, wenn keine Patientendaten, Befunde oder Klinik-Software auf dem Bildschirm sind. Das Protokoll ist undokumentiert und kann mit jedem Firmware-Update brechen.
- Selbst entwickelbar: ja, ein Python-Dienst auf Basis veröffentlichter Protokollnotizen
- Externe Geräte oder Entwickler nötig: nein
- Quellen: [xreal-one-cli](https://github.com/georgehorrell/xreal-one-cli), [jerryfane BRIEF.md](https://raw.githubusercontent.com/jerryfane/xreal-spatial-desk/main/BRIEF.md), [kevindurb findings.md](https://raw.githubusercontent.com/kevindurb/xreal-linux/main/docs/findings.md)

#### 24. 32:9-Arbeitsplatz am Mac mini mit Fenster-Kacheln
- Kategorie: D Produktivität
- Label: Sofort umsetzbar
- Beschreibung: Die Brille läuft im eingebauten UltraWide-Modus als breiter Einzelmonitor am Mac mini. Ein Fenstermanager teilt die Fläche in feste Bereiche, etwa Mail, Kalender und Browser nebeneinander.
- Nutzen: Artem bekommt einen großen Schreibtisch für Büroarbeit, Dienstplanung oder Recherche, ohne zusätzlichen Monitor, auch im Bereitschaftszimmer mit einem Mac.
- Funktionsweise: Im OSD (X doppelt, Spatial Screen, UltraWide) wird 21:9 oder 32:9 gewählt; der Mac muss die Brille als erweiterten, nicht gespiegelten Bildschirm führen [OFFIZIELL, One-Serie]. Die Brille meldet dann einen breiten Modus, an der 1S gemessen 3840×1080 [COMMUNITY, 1S]. Anchor hält die Fläche im Raum, Fensterkacheln übernimmt Rectangle, für HiDPI-Skalierung kommt BetterDisplay in Frage.
- Machbarkeit: Ultrawide am Mac ist offiziell unterstützt. Welche Auflösung und Bildrate die One Pro am Mac mini anbietet und ob HiDPI sauber läuft, ist nicht belegt und an der eigenen Brille abzulesen.
- Hardware: nur Brille und Mac mini (Anschluss an einem der hinteren Thunderbolt-Ports, die vorderen USB-C-Buchsen geben kein Bild aus)
- Software: macOS-Bildschirmeinstellungen, Rectangle, optional BetterDisplay
- Entwicklungswerkzeuge: keine
- Schwierigkeit: 2/10
- Aufwand: 2–4 Std.
- Risiken und Einschränkungen: 32:9 ist laut XREAL die anspruchsvollere Variante, 21:9 ist kompatibler. BetterDisplay mit der One Pro ist nicht nachgewiesen. Lange Sitzungen können wegen Wärme und Gewicht anstrengen.
- Selbst entwickelbar: ja, reine Konfiguration
- Externe Geräte oder Entwickler nötig: nein
- Quellen: [XREAL UltraWide-Modus](https://tutorials.xreal.com/docs/glasses/one-series/osd/ultrawide-mode), [XREAL Connect Device](https://tutorials.xreal.com/docs/glasses/one-series/first-use/connect-device), [Apple Mac mini Specs](https://www.apple.com/mac-mini/specs/), [BetterDisplay HiDPI](https://github.com/waydabber/BetterDisplay/wiki/Fully-scalable-HiDPI-desktop) (nicht geprüft)

#### 25. Lese-Arbeitsplatz Fachliteratur (PDF links, Claude-Notizen rechts)
- Kategorie: D Produktivität
- Label: Sofort umsetzbar
- Beschreibung: Ein festes Fensterlayout auf der breiten Brillenfläche zeigt links ein Fachartikel-PDF oder eine Leitlinie, rechts ein Notizfenster oder eine Claude-Sitzung für Zusammenfassungen und Rückfragen.
- Nutzen: Artem kann Leitlinien und Studien für Fortbildungen oder Facharztvorbereitung durcharbeiten und Notizen danebenführen, ohne zwischen Fenstern zu wechseln.
- Funktionsweise: Grundlage ist der UltraWide-Modus (21:9 oder 32:9) am Mac mit erweitertem Desktop [OFFIZIELL, One-Serie]. Rectangle legt PDF-Betrachter und Notiz- bzw. Claude-Fenster auf feste Hälften. Für Text kann im OSD "Text Enhancement" helfen [OFFIZIELL]. Die Lesbarkeit hängt an etwa 34 Pixeln pro Grad, einer eigenen Rechnung [HYPOTHESE].
- Machbarkeit: Layout und Programme sind gesichert. Ob kleiner Fließtext bei der tatsächlich angebotenen Auflösung über längere Zeit angenehm lesbar ist, muss Artem an der eigenen Brille testen.
- Hardware: nur Brille und Mac mini
- Software: PDF-Betrachter (z.B. Vorschau), Rectangle, Notiz-App oder Claude im Browser
- Entwicklungswerkzeuge: keine
- Schwierigkeit: 3/10
- Aufwand: 1 Tag
- Risiken und Einschränkungen: Bei IPD unter 57 mm berichtet Notebookcheck Fokusprobleme bei Text und schnellere Ermüdung; die passende Hardware-Größe (M oder L) ist wichtig. An Claude gehen nur Fachtexte, keine Patientendaten.
- Selbst entwickelbar: ja, Konfiguration und einfache Layout-Vorlagen
- Externe Geräte oder Entwickler nötig: nein
- Quellen: [XREAL UltraWide-Modus](https://tutorials.xreal.com/docs/glasses/one-series/osd/ultrawide-mode), [XREAL OSD-Übersicht](https://tutorials.xreal.com/docs/glasses/one-series/osd/osd-intro), [Notebookcheck-Test](https://www.notebookcheck.net/Xreal-One-Pro-AR-glasses-review-A-giant-external-display-wherever-you-go.1194048.0.html)

#### 26. Checklisten- und Lernkarten-HUD für Fortbildung und Simulation
- Kategorie: D Produktivität
- Label: Sofort umsetzbar
- Beschreibung: Eine lokale Webseite zeigt auf schwarzem Hintergrund Checklisten-Schritte oder Lernkarten, etwa Algorithmen für Notfallszenarien. Weitergeschaltet wird per Tastatur oder Zusatzknopf.
- Nutzen: Artem kann Simulationstrainings und Fortbildungen mit eingeblendeten Abläufen üben und Lernkarten zu Hause durchgehen, ohne Papier oder Tablet in der Hand.
- Funktionsweise: Die Brille ist zweiter Bildschirm am Mac; ein Browser im Kiosk-Modus zeigt die Seite im Vollbild, Anchor fixiert sie im Raum [OFFIZIELL]. Schwarze Pixel bleiben dunkel, sodass nur Schrift sichtbar ist; das folgt aus dem optischen Durchsichtprinzip [HYPOTHESE, physikalisch begründet]. Die Inhalte liegen als JSON oder Markdown lokal vor; Weiterschalten über Pfeiltasten oder einen BLE-Knopf (Idee 32).
- Machbarkeit: Reine Display-Ausgabe, gesichert. Wie gut Text vor hellem Hintergrund im Simulationsraum lesbar ist, muss vor Ort geprüft werden.
- Hardware: nur Brille und Mac mini (für Simulation außer Haus ein mobiler Mac oder ein anderer Host mit DP-Ausgang)
- Software: Browser im Kiosk-Modus, HTML/JavaScript, optional Python für einen lokalen Webserver
- Entwicklungswerkzeuge: Texteditor, Browser-Entwicklerwerkzeuge
- Schwierigkeit: 3/10
- Aufwand: 1–2 Tage
- Risiken und Einschränkungen: Die Brille lässt höchstens etwa 22 % Umgebungslicht durch und ist kein Medizinprodukt; nur für Simulation und Fortbildung, nicht in der Patientenversorgung. Inhalte vorher fachlich prüfen.
- Selbst entwickelbar: ja, kleine Web-App
- Externe Geräte oder Entwickler nötig: nein
- Quellen: [Guttag zur Optik](https://kguttag.com/2025/02/24/xreal-one-pro-optics-and-its-connections-to-ant-reality-and-google/), [XREAL OSD-Übersicht](https://tutorials.xreal.com/docs/glasses/one-series/osd/osd-intro)

#### 27. Privater Bildschirm unterwegs (Handy/DeX/iPhone im Bereitschaftszimmer)
- Kategorie: D Produktivität
- Label: Sofort umsetzbar
- Beschreibung: Die Brille wird direkt per USB-C an ein Smartphone angeschlossen und dient als großer, für Umstehende nicht einsehbarer Bildschirm für Video, Lesen oder Mails.
- Nutzen: Im Bereitschaftszimmer oder auf Reisen hat Artem einen großen Bildschirm ohne Laptop, und andere sehen nicht mit.
- Funktionsweise: Das Handy muss DisplayPort über USB-C liefern und 5 V/1 A bereitstellen [OFFIZIELL]. iPhone 15/16/17 spiegeln nur, ohne UltraWide; das iPhone 16E ist ausgenommen [OFFIZIELL]. Android-Handys mit DP-Ausgang gehen direkt; mit Samsung DeX gibt es einen Desktop und 21:9, laut Test an einem Z Flip7 aber nur etwa 60 Hz [COMMUNITY, One Pro]. Lightning-iPhones brauchen den XREAL Adapter plus Apples Lightning-AV-Adapter.
- Machbarkeit: Offiziell dokumentiert. Zu prüfen ist nur, ob Artems Handy DP-Ausgabe kann; seine Plattform ist unbekannt.
- Hardware: Brille und ein Smartphone mit USB-C-DP-Ausgang (Voraussetzung, Besitz unbekannt)
- Software: keine; optional Samsung DeX
- Entwicklungswerkzeuge: keine
- Schwierigkeit: 1/10
- Aufwand: 1 Std.
- Risiken und Einschränkungen: Die Brille zieht den Handy-Akku leer (offiziell 4–6 h). Manche Android-Geräte erkennen die Brille als Netzwerkadapter und verlieren den Internetzugang; dann im Entwicklermenü "TCP/IP" abschalten. Nicht während Bereitschaftsalarmen tragen, die volle Sicht erfordern.
- Selbst entwickelbar: ja, keine Entwicklung nötig
- Externe Geräte oder Entwickler nötig: Smartphone mit DP-Alt-Mode
- Quellen: [XREAL Connect Device](https://tutorials.xreal.com/docs/glasses/one-series/first-use/connect-device), [XREAL User Guide](https://us.shop.xreal.com/blogs/buying-guide/user-guide_xreal-one-series), [smhn.info Z Flip7](https://smhn.info/202509-galaxy-z-flip7-xreal-one-review), [XREAL TCP/IP](https://tutorials.xreal.com/docs/glasses/one-series/osd/tcp-ip)

#### 28. Fokus-Timer mit Dimmer-Kopplung
- Kategorie: D Produktivität
- Label: Experimentell
- Beschreibung: Ein Timer am Mac schaltet zu Beginn einer Fokusphase den elektrochromen Dimmer auf dunkel und in der Pause auf durchsichtig. Optional erscheint der Restzeitbalken im HUD.
- Nutzen: Artem schirmt sich beim Lernen oder Schreiben optisch ab und wird zur Pause sanft in die Umgebung zurückgeholt, ohne Tasten an der Brille.
- Funktionsweise: Ein Python-Skript sendet über den Steuerkanal TCP 52999 einen Integer-Setter für den Dimmer (Stufen 0/1/2). Diese Funktion ist bei xreal-one-cli an der One Pro mit FW 1.8.1 getestet [COMMUNITY, One Pro]; das Framing (Magic, Länge, Transaction-ID, protobuf-artiger Body) ist zusätzlich an der One beschrieben (jerryfane, GarfDev). Der Timer selbst ist ein einfacher Zeitgeber, der Statusbalken eine Kiosk-Webseite.
- Machbarkeit: Belegt nur für FW 1.8.1; ob der Befehl auf der aktuellen Firmware der eigenen Brille noch angenommen wird, muss geprüft werden. Fällt er weg, bleibt ein reiner Bildschirm-Timer.
- Hardware: nur Brille und Mac mini
- Software: Python 3 (Standardbibliothek), xreal-one-cli als Vorlage, optional Browser im Kiosk-Modus
- Entwicklungswerkzeuge: Python, Terminal
- Schwierigkeit: 4/10
- Aufwand: 1–2 Tage
- Risiken und Einschränkungen: Undokumentiertes Protokoll, kann mit jedem Firmware-Update brechen. Der Autor von xreal-one-cli bezeichnet seinen Code selbst als ungeprüft KI-generiert. Wenn "TCP/IP" im Entwicklermenü abgeschaltet ist, ist der Kanal vermutlich nicht erreichbar.
- Selbst entwickelbar: ja, kleines Skript
- Externe Geräte oder Entwickler nötig: nein
- Quellen: [xreal-one-cli](https://github.com/georgehorrell/xreal-one-cli), [jerryfane BRIEF.md](https://raw.githubusercontent.com/jerryfane/xreal-spatial-desk/main/BRIEF.md), [GarfDev REVERSE_ENGINEERING.md](https://raw.githubusercontent.com/GarfDev/xreal-one-control-panel/main/docs/REVERSE_ENGINEERING.md)

#### 29. Menüleisten-Steuertool für den Mac (Helligkeit, Dimmer, SBS über 52999)
- Kategorie: E Eigene Software/Hacks/Hardware
- Label: Reverse Engineering erforderlich
- Beschreibung: Eine kleine macOS-Menüleisten-App steuert Helligkeit, Dimmer und 3D-SBS-Modus der Brille per Mausklick und zeigt Firmware-Version und Verbindungsstatus.
- Nutzen: Artem muss nicht mehr durch das OSD-Menü der Brille navigieren und kann die Steuerung später an Skripte, Kurzbefehle oder Jarvis anbinden.
- Funktionsweise: Die App spricht den Steuerkanal TCP 169.254.2.1:52999 mit Magic, Länge und Transaction-ID an. Dimmer und Helligkeit (0–9) sind bei xreal-one-cli an der One Pro mit FW 1.8.1 getestet [COMMUNITY, One Pro]; der SBS-Befehl 0x2822 ist an der One mit FW 1.9.1 gemessen (jerryfane), weitere Befehle wie Spatial-Modus oder Recenter nur an der One mit FW 1.9.0 (GarfDev) [COMMUNITY, One]. Nach dem SBS-Wechsel meldet sich das Display nach etwa 2 s mit neuer EDID neu an.
- Machbarkeit: Das Framing ist durch mehrere Quellen belegt. Welche Befehle die eigene One Pro auf ihrer Firmware annimmt, muss einzeln geprüft werden; zur Helligkeit gibt es widersprüchliche Angaben.
- Hardware: nur Brille und Mac mini
- Software: Swift mit SwiftUI (MenuBarExtra) oder Python, Network-Framework für TCP
- Entwicklungswerkzeuge: Xcode
- Schwierigkeit: 6/10
- Aufwand: 1–2 Wochen
- Risiken und Einschränkungen: Bricht möglicherweise bei jedem Firmware-Update. Factory-Config- oder EDID-Setter nicht anfassen; EDID-Set wurde auf 1.8.1 abgelehnt. Der SBS-Zustand übersteht kein Ab- und Anstecken.
- Selbst entwickelbar: ja, mit Swift-Grundkenntnissen
- Externe Geräte oder Entwickler nötig: nein
- Quellen: [xreal-one-cli](https://github.com/georgehorrell/xreal-one-cli), [jerryfane BRIEF.md](https://raw.githubusercontent.com/jerryfane/xreal-spatial-desk/main/BRIEF.md), [GarfDev REVERSE_ENGINEERING.md](https://raw.githubusercontent.com/GarfDev/xreal-one-control-panel/main/docs/REVERSE_ENGINEERING.md)

#### 30. Trage-Erkennung als Auslöser (Mac sperren, Medien pausieren, HA-Szene)
- Kategorie: E Eigene Software/Hacks/Hardware
- Label: Reverse Engineering erforderlich
- Beschreibung: Ein Hintergrunddienst erkennt, ob die Brille auf- oder abgesetzt wird, und löst Aktionen aus: Mac sperren, Wiedergabe pausieren, eine Home-Assistant-Szene schalten.
- Nutzen: Absetzen pausiert den Film und sperrt den Mac, Aufsetzen dimmt das Licht im Arbeitszimmer, ohne dass Artem etwas bedienen muss.
- Funktionsweise: Der Dienst liest unaufgeforderte Events auf TCP 52999. Das Trage-Event 0x273D (`18 01` auf, `18 02` ab) ist nur an der One beschrieben und dort aus dem Timing gedeutet (jerryfane) [COMMUNITY, One]. Für die One Pro ist es nicht belegt, ebenso wenig ein Näherungssensor. Bei einem Event ruft das Skript macOS-Befehle zum Sperren bzw. Pausieren und die REST-API von Home Assistant auf.
- Machbarkeit: Die Aktionen sind Standard. Ob die One Pro dieses Event sendet und ob es zuverlässig ist, muss an der eigenen Brille protokolliert werden, bevor man darauf aufbaut.
- Hardware: nur Brille und Mac mini; Home Assistant ist vorhanden
- Software: Python, Home Assistant (REST-API mit Token), macOS-Bordmittel zum Sperren und zur Mediensteuerung
- Entwicklungswerkzeuge: Python, Terminal
- Schwierigkeit: 5/10
- Aufwand: 2–4 Tage
- Risiken und Einschränkungen: Undokumentiertes Event, kann mit Firmware-Updates entfallen. Schläft der Mac, schaltet die Brille das Bild ab, das Event kommt dann nicht an. Sperren nur als Komfort, nicht als Sicherheitsfunktion verstehen.
- Selbst entwickelbar: ja, sobald das Event an der eigenen Brille nachgewiesen ist
- Externe Geräte oder Entwickler nötig: nein
- Quellen: [jerryfane BRIEF.md](https://raw.githubusercontent.com/jerryfane/xreal-spatial-desk/main/BRIEF.md), [xreal-one-cli](https://github.com/georgehorrell/xreal-one-cli)

#### 31. Brillentasten als frei belegbare Makrotasten
- Kategorie: E Eigene Software/Hacks/Hardware
- Label: Reverse Engineering erforderlich
- Beschreibung: Die Tasten am rechten Bügel lösen am Mac eigene Aktionen aus, etwa "nächste Folie", "Diktat starten" oder "Bot-Antwort vorlesen", statt nur Brillenfunktionen.
- Nutzen: Artem hat drei Eingabetasten direkt am Kopf, nützlich bei Vorträgen, beim Teleprompter oder beim Checklisten-HUD.
- Funktionsweise: Ein Dienst liest auf TCP 52999 das Tasten-Event 0x272E (Key, Zustand down/up) [COMMUNITY, One: jerryfane]. xreal-one-cli nennt für die One Pro mit FW 1.8.1 Tasten-Events und einen Szenenmodus, der die Brillentasten an- und abschaltet [COMMUNITY, One Pro]. An der 1S erscheinen die Tasten außerdem als HID-Interface für Maus/Consumer/System-Control (kevindurb). Der Dienst bildet Tasten und Klickmuster auf Tastenkürzel oder Skripte ab.
- Machbarkeit: Belegt ist, dass Tasten-Events am Host ankommen. Ob sich die eingebauten OSD-Funktionen dabei abschalten lassen und welche Tasten der Host sieht, muss an der eigenen Brille geprüft werden.
- Hardware: nur Brille und Mac mini
- Software: Python (Socket, Tastenkürzel über macOS-Bordmittel) oder Swift
- Entwicklungswerkzeuge: Python oder Xcode
- Schwierigkeit: 5/10
- Aufwand: 3–5 Tage
- Risiken und Einschränkungen: Doppelbelegung mit X-Taste, Wippe und Quick Button kann Fehlbedienung des OSD auslösen. Undokumentiert, kann mit Firmware-Updates brechen. Sicherheitsrelevante Bot-Freigaben wie SEND oder ENTSPERREN bleiben getippte Eingaben.
- Selbst entwickelbar: ja
- Externe Geräte oder Entwickler nötig: nein
- Quellen: [jerryfane BRIEF.md](https://raw.githubusercontent.com/jerryfane/xreal-spatial-desk/main/BRIEF.md), [xreal-one-cli](https://github.com/georgehorrell/xreal-one-cli), [kevindurb findings.md](https://raw.githubusercontent.com/kevindurb/xreal-linux/main/docs/findings.md), [XREAL Quick Guide](https://tutorials.xreal.com/docs/glasses/one-series/quick-guide)

#### 32. ESP32-BLE-Fußschalter oder -Knopf als Eingabe
- Kategorie: E Eigene Software/Hacks/Hardware
- Label: Mit zusätzlicher Hardware
- Beschreibung: Ein ESP32 mit Taster oder Fußschalter meldet sich per Bluetooth Low Energy als Tastatur am Mac und sendet frei gewählte Tasten.
- Nutzen: Artem kann Teleprompter, Checklisten-HUD oder Lernkarten freihändig weiterschalten, ohne auf undokumentierte Brillenschnittstellen angewiesen zu sein.
- Funktionsweise: Der ESP32 läuft als BLE-HID-Gerät und wird am Mac wie eine Bluetooth-Tastatur gekoppelt. Die Brille ist dabei reines Display; jede am Host funktionierende Bluetooth-Eingabe wirkt auch für die Brilleninhalte [HYPOTHESE, folgt aus der Display-Architektur, an keinem Modell eigens getestet]. Ein Projekt mit ESP32 und One oder One Pro wurde nicht gefunden; ein ESP32 kann keine Videoquelle sein.
- Machbarkeit: Die Brille spielt technisch keine Rolle, daher wenig Unsicherheit. Zu prüfen sind nur Kopplung und Latenz am eigenen Mac.
- Hardware: Brille, Mac mini, ESP32-Board, Taster oder Fußschalter, Gehäuse, USB-Netzteil oder Akku
- Software: ESP-IDF mit BLE-HID-Beispiel, macOS-Bluetooth
- Entwicklungswerkzeuge: ESP-IDF, Lötkolben
- Schwierigkeit: 3/10
- Aufwand: 1–2 Tage
- Risiken und Einschränkungen: Selbstbau-Elektronik ist nicht für OP oder Patientenumgebung zugelassen; nur zu Hause, im Büro oder in der Simulation. Bluetooth-Kopplung kann gelegentlich abreißen.
- Selbst entwickelbar: ja, Standardprojekt
- Externe Geräte oder Entwickler nötig: ESP32 und Schalter (Bauteile), kein Entwickler
- Quellen: keine XREAL-spezifische Quelle; Einordnung aus Notiz 05 (Teil D1/D2), Display-Anforderung: [XREAL Connect Device](https://tutorials.xreal.com/docs/glasses/one-series/first-use/connect-device)

#### 33. Raspberry Pi 5 als tragbarer Host (HDMI-auf-USB-C-Adapter)
- Kategorie: E Eigene Software/Hacks/Hardware
- Label: Mit zusätzlicher Hardware
- Beschreibung: Ein Raspberry Pi 5 mit Akku dient als kleiner, mobiler Rechner für die Brille, angeschlossen über einen aktiven HDMI-auf-USB-C-Adapter, etwa für ein eigenes HUD unterwegs.
- Nutzen: Artem hätte einen frei programmierbaren Taschen-Host für Kiosk-Anzeigen oder Lernkarten, unabhängig von Mac und Handy.
- Funktionsweise: Der Pi gibt das Bild über Micro-HDMI aus, ein bestromter HDMI-zu-USB-C-Adapter speist die Brille. Ein uConsole (ClockworkPi) mit One Pro über HDMI-zu-USB-C-Splitterkabel und Mini-HDMI-Adapter ist als funktionierend berichtet [COMMUNITY, One Pro]; ein Pi 5 direkt ist nicht belegt [EXPERIMENTELL]. Über HDMI fehlt sehr wahrscheinlich der USB-Datenkanal, also kein IMU-Stream und kein USB-Audio [HYPOTHESE].
- Machbarkeit: Die Bildausgabe über HDMI-Adapter ist offiziell vorgesehen. Ob ein konkreter Adapter am Pi 5 mit genug Strom ein stabiles Bild liefert, muss getestet werden.
- Hardware: Raspberry Pi 5, aktiver HDMI-zu-USB-C-Adapter mit 5-V-Einspeisung, Micro-HDMI-Kabel, Powerbank
- Software: Raspberry Pi OS (Linux), Browser im Kiosk-Modus oder Python
- Entwicklungswerkzeuge: Python, SSH vom Mac
- Schwierigkeit: 5/10
- Aufwand: 2–4 Tage
- Risiken und Einschränkungen: Viele Adapter arbeiten nur in eine Richtung oder brauchen externe 5 V, sonst kein Bild. Kabelsalat und Akkulaufzeit begrenzen die Mobilität. Ein Air-Nutzer berichtete früher, dass ein Pi 4 nicht funktionierte.
- Selbst entwickelbar: ja, Hardware-Kombination und Linux-Konfiguration
- Externe Geräte oder Entwickler nötig: Raspberry Pi 5 und Adapter
- Quellen: [ClockworkPi-Forum uConsole](https://forum.clockworkpi.com/t/xreal-one-pros-with-uconsole-lots-of-cables-but-functional/22726), [XREAL Connect Device](https://tutorials.xreal.com/docs/glasses/one-series/first-use/connect-device), [XRLinuxDriver](https://github.com/wheaney/XRLinuxDriver)

#### 34. Linux-Mini-PC mit Breezy Desktop (mehrere virtuelle Monitore)
- Kategorie: E Eigene Software/Hacks/Hardware
- Label: Mit zusätzlicher Hardware
- Beschreibung: Ein Linux-Mini-PC mit USB-C-DP-Ausgang betreibt XRLinuxDriver und Breezy Desktop. Damit stehen mehrere virtuelle Monitore im Raum, die über die Kopfbewegung angesteuert werden.
- Nutzen: Artem bekäme echte Mehrschirm-Arbeitsplätze im Raum, was am Mac derzeit nur mit jungen Community-Projekten geht.
- Funktionsweise: XRLinuxDriver liest die IMU der One-Serie über das USB-Netzwerk und korrigiert bei der One Pro eine IMU-Neigung von 35° [COMMUNITY, One Pro: Pitch-PR und PIDs 0435/0436]. Breezy Desktop rendert virtuelle Displays unter GNOME 45–51 oder KDE Plasma 6, nur unter Wayland. In der Brille müssen Stabilizer und Anchor aus sein (Follow), sonst wird doppelt getrackt.
- Machbarkeit: One Pro ist offiziell im Treiber gelistet, der Entwickler empfiehlt die One-Serie aber nicht (Daumen runter, Grund nicht angegeben). Stabilität und Drift sind am eigenen Aufbau zu prüfen.
- Hardware: Brille und Linux-Mini-PC mit USB-C-DP-Ausgang (Voraussetzung, Besitz unbekannt)
- Software: Linux mit GNOME oder KDE Plasma 6 (Wayland), XRLinuxDriver, Breezy Desktop
- Entwicklungswerkzeuge: Terminal, Paketverwaltung
- Schwierigkeit: 4/10
- Aufwand: 3–5 Tage
- Risiken und Einschränkungen: GPL-3.0; Productivity-Funktionen kostenpflichtig (Basic 10 USD/Jahr oder 25 USD einmalig, 2 Monate Test). Treiber verlangt neueste Firmware und kann nach Updates hinterherhinken. Kein macOS.
- Selbst entwickelbar: ja, Installation und Konfiguration
- Externe Geräte oder Entwickler nötig: Linux-Rechner
- Quellen: [XRLinuxDriver](https://github.com/wheaney/XRLinuxDriver), [breezy-desktop](https://github.com/wheaney/breezy-desktop), [XRLinuxDriver xreal.c](https://raw.githubusercontent.com/wheaney/XRLinuxDriver/main/src/devices/xreal.c)

#### 35. Eye-Kamerastream am Host für eigenes 6DoF/SLAM
- Kategorie: E Eigene Software/Hacks/Hardware
- Label: Aktuell nicht realistisch
- Beschreibung: Ziel wäre, das Kamerabild des XREAL Eye live am Mac oder PC zu empfangen und daraus eine eigene Positionsverfolgung (6DoF/SLAM) zu rechnen. Der Steckbrief bewertet, warum das derzeit nicht trägt.
- Nutzen: Raumfeste Inhalte am Mac mit echter Positionsverfolgung wären der Schritt über 3DoF hinaus; derzeit ist der Nutzen wegen fehlender Grundlage aber nur theoretisch.
- Funktionsweise: Port 52997 liefert Graustufenbilder 512×378 mit 4 Bit. Aloim hat das an der One Pro mit Eye gezeigt, aber nur mit Nebula-Beta-Firmware und aktivem Spatial Anchor [COMMUNITY, One Pro]. An der 1S kam der Stream nur im Anchor-Modus mit 15 fps zuverlässig, vom Host gestartet lieferte er nur 4 Frames (kevindurb) [COMMUNITY, 1S]. Einen UVC-Webcam-Knoten gibt es nicht; das Eye-6DoF wird dem Mac nicht bereitgestellt (AR Workspace Manager).
- Machbarkeit: Nicht realistisch, weil der Stream nur unter Beta-Firmware nachgewiesen ist, abbricht und kein reguläres Bild liefert. Belegte Wege zum Ziel: 6DoF mit Eye über XREAL SDK 3.1 auf Android (Idee 15) oder Webcam-6DoF mit OpenTrack unter Linux (Idee 14).
- Hardware: Brille, XREAL Eye (Voraussetzung, Besitz unbekannt), Mac oder Windows-PC
- Software: für den belegten Ersatzweg XREAL SDK 3.1 mit Unity auf Beam Pro oder Samsung-Flaggschiff
- Entwicklungswerkzeuge: entfällt für den Host-Stream; Ersatzweg Unity, Android Studio
- Schwierigkeit: 9/10
- Aufwand: offen
- Risiken und Einschränkungen: Beta-Firmware ist nicht regulär verfügbar, und ein Firmware-Update kann den Weg schließen. Eigenes monokulares SLAM auf 4-Bit-Bildern ist Forschungsarbeit.
- Selbst entwickelbar: nein, es fehlt eine stabile Datenquelle
- Externe Geräte oder Entwickler nötig: XREAL Eye; für den Ersatzweg Beam Pro oder Samsung-Handy
- Quellen: [Aloim Grayscale-Feed](https://github.com/Aloim/Grayscale-Feed-Xreal-One-Pro-Eye-Windows-Nebula-Beta-needed-), [kevindurb findings.md](https://raw.githubusercontent.com/kevindurb/xreal-linux/main/docs/findings.md), [AR Workspace Manager](https://github.com/dripster82/ar_workspace_manager_for_xreal), [XREAL SDK 3.1.0](https://docs.xreal.com/Release%20Note/XREAL%20SDK%203.1.0)

#### 36. Eigene oder veränderte Firmware
- Kategorie: E Eigene Software/Hacks/Hardware
- Label: Aktuell nicht realistisch
- Beschreibung: Gemeint ist, die Software im X1 der Brille zu ersetzen oder zu verändern, etwa um gesperrte Funktionen freizuschalten. Der Steckbrief ist eine Risiko- und Machbarkeitsbewertung, keine Anleitung.
- Nutzen: Theoretisch voller Zugriff auf Sensoren und Darstellung; praktisch erreicht Artem die meisten Ziele über die Host-Schnittstellen ohne Eingriff.
- Funktionsweise: Die einzige veröffentlichte Analyse betrifft die XREAL One mit FW 1.9.0: Der Hauptteil steckt in einem signierten Artosyn-"OTRA"-Container, das Update-Tool prüft eine RSA-Signatur [COMMUNITY, One, GarfDev]. Für die One Pro gibt es keine Analyse. Ein erfolgreich geflashtes verändertes Image ist nirgends nachgewiesen; dass ein Teil nur XOR-verschleiert ist, heißt nicht, dass die Brille ein verändertes Image annimmt. Debug-Zugänge sind laut Autor auf Retail-Geräten geschlossen.
- Machbarkeit: Nicht realistisch. Es gibt keinen dokumentierten Recovery-Weg und keinen offiziellen Downgrade; ein Fehlversuch kann die Brille dauerhaft unbrauchbar machen.
- Hardware: entfällt
- Software: entfällt; belegter Ersatzweg sind offizielle Updates über xreal.com/ota und die Steuerung über Port 52999 (Ideen 29 bis 31)
- Entwicklungswerkzeuge: entfällt
- Schwierigkeit: 10/10
- Aufwand: offen
- Risiken und Einschränkungen: Die XREAL-Garantie schließt privates Flashen und Reverse Engineering ausdrücklich aus. Fremde Firmware fällt nicht unter die Interoperabilitätsausnahme des § 69e UrhG. Brick-Risiko hoch, Nutzen gering.
- Selbst entwickelbar: nein, Signaturprüfung und fehlende Recovery
- Externe Geräte oder Entwickler nötig: entfällt
- Quellen: [GarfDev FIRMWARE_CAPABILITIES.md](https://raw.githubusercontent.com/GarfDev/xreal-one-control-panel/main/docs/FIRMWARE_CAPABILITIES.md), [XREAL Warranty Policy](https://us.shop.xreal.com/pages/warranty-policy), [§ 69e UrhG](https://www.gesetze-im-internet.de/urhg/__69e.html)

#### 37. Haltungs- und Nackenwächter aus dem Neigungswinkel
- Kategorie: F Komfort/Alltag
- Label: Experimentell
- Beschreibung: Ein Dienst am Mac berechnet aus dem Beschleunigungssensor der Brille die Kopfneigung und meldet, wenn der Kopf über längere Zeit stark nach vorn geneigt ist.
- Nutzen: Bei langen Lese- oder Schreibsitzungen mit der Brille erinnert der Mac Artem an eine aufrechte Haltung, bevor Nackenbeschwerden entstehen.
- Funktionsweise: Ein Python-Skript liest den IMU-Stream auf TCP 169.254.2.1:52998 (Gyro und Beschleunigung, ca. 1000 Hz) [COMMUNITY, One Pro: SamiMitwalli-Demo]. Aus dem Schwerkraftvektor ergibt sich der Nickwinkel; die Einbauneigung des Sensors wird abgezogen, für die One Pro 35° laut XRLinuxDriver, 30° laut FusionHub. Ein gleitender Mittelwert mit Zeitschwelle löst eine macOS-Mitteilung aus.
- Machbarkeit: Der IMU-Stream ist an der One Pro nachgewiesen. Die richtige Neigungskorrektur und die Achsenrichtung müssen an der eigenen Brille kalibriert werden, die Quellen widersprechen sich.
- Hardware: nur Brille und Mac mini
- Software: Python mit NumPy, macOS-Mitteilungen
- Entwicklungswerkzeuge: Python
- Schwierigkeit: 5/10
- Aufwand: 3–5 Tage
- Risiken und Einschränkungen: Kein Medizinprodukt, nur Komfortfunktion. Undokumentiertes Protokoll, kann mit Firmware-Updates brechen. Ohne Tragedetektion misst der Dienst auch, wenn die Brille auf dem Tisch liegt.
- Selbst entwickelbar: ja
- Externe Geräte oder Entwickler nötig: nein
- Quellen: [One-Pro-IMU-Retriever-Demo](https://github.com/SamiMitwalli/One-Pro-IMU-Retriever-Demo), [XRLinuxDriver xreal.c](https://raw.githubusercontent.com/wheaney/XRLinuxDriver/main/src/devices/xreal.c), [LP-Research FusionHub](https://susi.lp-research.com/docs/imu)

#### 38. Tragezeit- und Pausen-Protokoll
- Kategorie: F Komfort/Alltag
- Label: Experimentell
- Beschreibung: Ein Dienst protokolliert, wann und wie lange die Brille getragen wird, und schlägt nach festen Intervallen eine Augenpause vor. Eine Tageszusammenfassung kann der Telegram-Bot liefern.
- Nutzen: Artem sieht, wie viel Zeit er wirklich mit der Brille verbringt, und bekommt Pausen vorgeschlagen, bevor die Augen ermüden.
- Funktionsweise: Erste Quelle ist das Trage-Event 0x273D auf TCP 52999, das nur an der One beschrieben ist (jerryfane) [COMMUNITY, One]. Als Rückfallweg dient eine Bewegungsheuristik aus dem IMU-Stream auf 52998 (an der One Pro nachgewiesen): Liegt die Brille still, bleiben Gyro-Werte nahe am Ruhe-Bias. Der Dienst schreibt Beginn und Ende in eine CSV-Datei und schickt Hinweise als macOS-Mitteilung.
- Machbarkeit: Der IMU-Rückfallweg ist an der One Pro belegt, das Trage-Event nicht. Die Schwelle zwischen "liegt still" und "ruhiger Kopf" muss an der eigenen Brille bestimmt werden.
- Hardware: nur Brille und Mac mini
- Software: Python, CSV, optional vorhandener Telegram-Bot für die Tageszusammenfassung
- Entwicklungswerkzeuge: Python
- Schwierigkeit: 4/10
- Aufwand: 1–2 Tage
- Risiken und Einschränkungen: Undokumentierte Schnittstelle, kann mit Firmware-Updates brechen. Die Heuristik kann ruhiges Lesen als "abgesetzt" werten. Die Daten bleiben lokal.
- Selbst entwickelbar: ja
- Externe Geräte oder Entwickler nötig: nein
- Quellen: [jerryfane BRIEF.md](https://raw.githubusercontent.com/jerryfane/xreal-spatial-desk/main/BRIEF.md), [One-Pro-IMU-Retriever-Demo](https://github.com/SamiMitwalli/One-Pro-IMU-Retriever-Demo), [kevindurb findings.md](https://raw.githubusercontent.com/kevindurb/xreal-linux/main/docs/findings.md)

#### 39. Home-Assistant-Statuskacheln (Tür, Paket, Timer)
- Kategorie: F Komfort/Alltag
- Label: Sofort umsetzbar
- Beschreibung: Ein schmales Home-Assistant-Dashboard mit dunklem Hintergrund läuft am Rand der Brillenfläche und zeigt Türstatus, Paketmeldungen, Timer oder Waschmaschine.
- Nutzen: Artem sieht beim Filmschauen oder Arbeiten mit der Brille, was zu Hause passiert, ohne Handy oder Jarvis zu fragen.
- Funktionsweise: Home Assistant liefert ein eigenes Dashboard mit schwarzem Theme; ein Browser im Kiosk-Modus zeigt es auf der Brille am Mac, im UltraWide-Modus z.B. als schmaler Streifen neben dem Arbeitsfenster [OFFIZIELL für UltraWide am Mac, One-Serie]. Schwarz bleibt dunkel, nur die Kacheln leuchten [HYPOTHESE, physikalisch begründet]. Es wird nur das Display genutzt, keine Brillenschnittstelle.
- Machbarkeit: Gesichert, Home Assistant läuft bereits. Zu prüfen ist nur, welche Kachelgröße bei der eigenen Brille gut lesbar ist.
- Hardware: nur Brille und Mac mini; Home Assistant ist vorhanden
- Software: Home Assistant (Dashboard, Theme), Browser im Kiosk-Modus, optional Rectangle
- Entwicklungswerkzeuge: Home-Assistant-Dashboard-Editor (YAML)
- Schwierigkeit: 3/10
- Aufwand: 1–2 Tage
- Risiken und Einschränkungen: Läuft nur, solange die Brille am Mac hängt. Bleibt im lokalen Netz, keine Cloud nötig. Keine Steuerung sicherheitskritischer Geräte über diese Ansicht ohne Bestätigung.
- Selbst entwickelbar: ja, Konfiguration
- Externe Geräte oder Entwickler nötig: nein
- Quellen: [XREAL UltraWide-Modus](https://tutorials.xreal.com/docs/glasses/one-series/osd/ultrawide-mode), [Guttag zur Optik](https://kguttag.com/2025/02/24/xreal-one-pro-optics-and-its-connections-to-ant-reality-and-google/)

#### 40. Firmware-Journal und Update-Checkliste
- Kategorie: F Komfort/Alltag
- Label: Sofort umsetzbar
- Beschreibung: Eine kleine Datei hält Firmware-Stand, Datum und beobachtete Änderungen der eigenen Brille fest, dazu eine feste Checkliste für jedes Update.
- Nutzen: Artem weiß vor jedem Update, welche eigenen Skripte und Community-Werkzeuge danach geprüft werden müssen, und kann Änderungen später zuordnen.
- Funktionsweise: Die Version wird im OSD abgelesen (X doppelt, Others, Version) [OFFIZIELL]. Updates laufen nur über xreal.com/ota in Chrome an Mac oder Windows, etwa 5 Minuten, ohne Versionsauswahl, Changelog oder Downgrade [OFFIZIELL]. Bekannt sind der Build 15.1.03.442_20260722 ("1.9.0") aus der Presse [COMMUNITY]; "v2.1.0 vom 2026-11-23" steht nur in einem inoffiziellen Feed und gilt als nicht bestätigt. Die Checkliste prüft vorher und nachher IMU-Port, Steuerbefehle, TCP/IP-Schalter und Ultrawide.
- Machbarkeit: Vollständig gesichert, reine Dokumentation.
- Hardware: nur Brille und Mac mini
- Software: Texteditor oder Markdown-Datei, Chrome für das Update
- Entwicklungswerkzeuge: keine
- Schwierigkeit: 2/10
- Aufwand: 2–4 Std.
- Risiken und Einschränkungen: Ein Update lässt sich nach heutigem Stand nicht offiziell zurücknehmen und kann Community-Schnittstellen brechen. Update nicht abbrechen und nur mit stabilem Kabel durchführen.
- Selbst entwickelbar: ja
- Externe Geräte oder Entwickler nötig: nein
- Quellen: [XREAL OSD Other](https://tutorials.xreal.com/docs/glasses/one-series/osd/other), [XREAL OTA](https://www.xreal.com/ota/), [iPhone in Canada, Firmware Juli 2026](https://www.iphoneincanada.ca/2026/07/23/xreal-one-pro-firmware-update-adds-90fps-ultrawide-mode-and-better-controls/), [inoffizieller Firmware-Feed](https://rentingxr-website.pages.dev/xreal/)

#### 41. Mixed-Reality-Lehrvideos (Beam Pro + Eye)
- Kategorie: G Weitere
- Label: Mit zusätzlicher Hardware
- Beschreibung: Mit Beam Pro und XREAL Eye lassen sich Videos aufnehmen, die das virtuelle Brillenbild mit der realen Umgebung überlagern, etwa für Lehrvideos zu einem Simulationsaufbau.
- Nutzen: Artem kann zeigen, wie ein Checklisten-HUD oder Lernmaterial in der Brille aussieht, und das in Fortbildungen vorführen.
- Funktionsweise: Die Mixed-Reality-Aufnahme ist offiziell nur mit Beam Pro, aktueller Systemversion, aktueller "My Glasses"-App, aktueller Brillen-Firmware und angestecktem Eye möglich [OFFIZIELL, One-Serie]. Gestartet wird über das Dropdown in nebulaOS oder den Quick Button; DRM-Inhalte werden nicht aufgenommen. Das Eye nimmt Video mit 1600×1200 bei 30 oder 60 fps auf.
- Machbarkeit: Herstellerfunktion, gesichert, sofern Beam Pro und Eye vorhanden sind.
- Hardware: Brille, Beam Pro und XREAL Eye (Voraussetzungen, Besitz unbekannt)
- Software: nebulaOS auf der Beam Pro, My Glasses, aktuelle Firmware
- Entwicklungswerkzeuge: keine; Schnitt mit einem Standard-Videoprogramm
- Schwierigkeit: 2/10
- Aufwand: 0,5 Tag
- Risiken und Einschränkungen: Keine Patienten, Patientendaten oder Kollegen ohne Einwilligung im Bild; Aufnahmen nur in Simulation oder Schulungsraum. Monokulares Tracking kann verrutschen. Auf der Beam-Pro-Seite ist für die One Pro nur 3DoF angegeben.
- Selbst entwickelbar: ja, keine Entwicklung nötig
- Externe Geräte oder Entwickler nötig: Beam Pro und XREAL Eye
- Quellen: [XREAL Mixed-Reality-Recording](https://tutorials.xreal.com/docs/accessories/eye/how-to-use/mixed-reality-recording), [XREAL Eye Spec](https://tutorials.xreal.com/docs/accessories/eye/spec), [XREAL Beam Pro](https://www.xreal.com/beampro)

#### 42. Head-Tracking für Simulatoren und SteamVR-3DoF (Linux/Windows)
- Kategorie: G Weitere
- Label: Experimentell
- Beschreibung: Die Kopfbewegung der Brille steuert in Flug- oder Fahrsimulatoren die Blickrichtung oder macht die Brille unter SteamVR zu einem einfachen 3DoF-Headset.
- Nutzen: Für Artem eine Freizeitanwendung, die vorhandene Community-Treiber nutzt und als Einstieg in die IMU-Schnittstelle taugt.
- Funktionsweise: Unter Linux setzt XRLinuxDriver die IMU in Maus- oder Joystick-Bewegung um; die One Pro ist dort gelistet, inklusive eigener Pitch-Korrektur [COMMUNITY, One Pro]. SteamVR-3DoF bietet xreal-linux, getestet nur an der 1S [COMMUNITY, 1S]. Für opentrack gibt es einen geplanten Tracker "xreal-one", getestet nur an der One S. Die Brille muss in Follow mit abgeschaltetem Stabilizer laufen.
- Machbarkeit: XRLinuxDriver-Weg ist an der One Pro belegt. SteamVR und opentrack sind an anderen Modellen gemessen und an der eigenen Brille zu prüfen; Achsenvorzeichen und Drift sind je nach Quelle unterschiedlich.
- Hardware: Brille und Linux- oder Windows-Rechner mit USB-C-DP-Ausgang (Voraussetzung, Besitz unbekannt)
- Software: XRLinuxDriver, xreal-linux mit SteamVR, opentrack
- Entwicklungswerkzeuge: Terminal; für Anpassungen Python oder Rust
- Schwierigkeit: 4/10
- Aufwand: 2–4 Tage
- Risiken und Einschränkungen: Yaw-Drift von etwa 2°/min (an der 1S gemessen) stört bei längeren Sitzungen. XRLinuxDriver steht unter GPL-3.0, xreal-linux hat keine Lizenzangabe. Firmware-Updates können die Treiber brechen.
- Selbst entwickelbar: ja, überwiegend Konfiguration vorhandener Treiber
- Externe Geräte oder Entwickler nötig: Linux- oder Windows-Rechner
- Quellen: [XRLinuxDriver](https://github.com/wheaney/XRLinuxDriver), [xreal-linux](https://github.com/kevindurb/xreal-linux), [opentrack Issue #2133](https://github.com/opentrack/opentrack/issues/2133), [MIXED zu xreal-linux](https://mixed-news.com/en/xreal-linux-1s-3dof-steamvr-headset-steam-deck/)

#### 43. Smart-Home-Kopfzeiger (Blickrichtung wählt Home-Assistant-Gerät)
- Kategorie: G Weitere
- Label: Experimentell
- Beschreibung: Der Mac ermittelt aus der Kopfdrehung, in welche Richtung Artem schaut, und ordnet dieser Richtung ein Home-Assistant-Gerät zu, etwa Stehlampe oder Rollladen. Eine Taste oder ein Sprachbefehl schaltet dann genau dieses Gerät.
- Nutzen: Am Schreibtisch kann Artem Geräte im Raum durch Hinschauen auswählen und mit einem Klick schalten, ohne Namen nennen zu müssen.
- Funktionsweise: Ein Dienst fusioniert Gyro und Beschleunigung aus TCP 52998 zu einer Orientierung, etwa mit einem Komplementärfilter wie in der SamiMitwalli-Demo [COMMUNITY, One Pro]. Beim Einrichten blickt Artem jedes Gerät an und speichert den Gierwinkel. Gemeint ist die Kopfrichtung, Augen-Tracking hat die Brille nicht. Ob ein Magnetometer eine absolute Richtung liefern kann, ist offen; ohne es driftet der Gierwinkel (an der 1S etwa 2°/min).
- Machbarkeit: Orientierung aus der IMU ist an der One Pro belegt. Ob die Zuordnung nach Minuten noch stimmt, hängt an der Drift und muss an der eigenen Brille getestet werden; häufiges Neuzentrieren ist wahrscheinlich.
- Hardware: nur Brille und Mac mini; Home Assistant ist vorhanden
- Software: Python mit NumPy, Home Assistant (REST-API), optional Jarvis für die Bestätigung
- Entwicklungswerkzeuge: Python
- Schwierigkeit: 7/10
- Aufwand: 2–3 Wochen
- Risiken und Einschränkungen: Nur für unkritische Geräte wie Licht, nicht für Türschlösser oder Alarmanlagen. Funktioniert nur am Kabel des Mac, also im Arbeitszimmer. Undokumentiertes Protokoll.
- Selbst entwickelbar: ja, mit Aufwand bei der Driftkorrektur
- Externe Geräte oder Entwickler nötig: nein
- Quellen: [One-Pro-IMU-Retriever-Demo](https://github.com/SamiMitwalli/One-Pro-IMU-Retriever-Demo), [kevindurb findings.md](https://raw.githubusercontent.com/kevindurb/xreal-linux/main/docs/findings.md), [xrealOneDeviceKit](https://github.com/wheaney/xrealOneDeviceKit)

#### 44. One-Pro-Messdaten dokumentieren und an Community-Projekte zurückgeben
- Kategorie: G Weitere
- Label: Sofort umsetzbar
- Beschreibung: Artem misst an seiner eigenen One Pro die Angaben, die bisher nur an One oder 1S belegt sind, und stellt sie den Projekten als Issue oder Notiz zur Verfügung.
- Nutzen: Viele offene Fragen dieses Berichts werden für die eigene Brille geklärt, und Projekte wie DisplayXR oder opentrack bekommen fehlende One-Pro-Daten.
- Funktionsweise: Mit macOS-Bordmitteln (Systeminformationen, `ioreg`, Netzwerkeinstellungen) werden USB-Interfaces, Product-ID (laut XRLinuxDriver 0x0435/0x0436), Link-Local-Adressen und angebotene Bildschirmmodi abgelesen und mit den 1S-Messungen von kevindurb verglichen [COMMUNITY, 1S]. Zusätzlich wird geprüft, ob am Mac ein Mikrofon-Eingang erscheint. Alles wird mit Firmware-Version festgehalten; geschrieben wird nichts an die Brille.
- Machbarkeit: Ablesen per Bordmittel ist gesichert. Welche Werte die One Pro liefert, ist genau der offene Punkt.
- Hardware: nur Brille und Mac mini
- Software: macOS-Systeminformationen, Terminal, Texteditor, GitHub-Konto
- Entwicklungswerkzeuge: Terminal
- Schwierigkeit: 3/10
- Aufwand: 1–2 Tage
- Risiken und Einschränkungen: Seriennummer und Factory-Config nicht öffentlich posten. Nur lesen, keine Steuerbefehle oder EDID-Setter ausprobieren. Ob XREAL schon das Auslesen als Reverse Engineering im Sinne der Garantie wertet, ist offen.
- Selbst entwickelbar: ja
- Externe Geräte oder Entwickler nötig: nein
- Quellen: [kevindurb findings.md](https://raw.githubusercontent.com/kevindurb/xreal-linux/main/docs/findings.md), [XRLinuxDriver xreal.c](https://raw.githubusercontent.com/wheaney/XRLinuxDriver/main/src/devices/xreal.c), [displayxr-glasses-plugin](https://github.com/DisplayXR/displayxr-glasses-plugin), [opentrack Issue #2133](https://github.com/opentrack/opentrack/issues/2133)

## 4. Priorisierte Top 10

Gewichtet nach Nutzen für Artem, Aufwand und Risiko. Ideen ohne undokumentiertes Protokoll stehen vorn, weil sie kein
Firmware-Update zerstören kann. Was ein Gerät voraussetzt, dessen Vorhandensein unbekannt ist (Eye, Beam Pro,
Linux-Rechner), steht nicht in der Liste.

| Rang | Idee | Nutzen | Aufwand | Risiko | Begründung |
|---|---|---|---|---|---|
| 1 | 6 Diagnose-Protokoll | hoch | 2–4 Std. | keins | Liest nur aus, was die eigene Brille am Mac meldet (USB-Interfaces, Videomodi, Mikrofon ja/nein, Firmware-Version, erreichbare Ports). Damit entscheidet sich, welche der übrigen Ideen überhaupt tragen. |
| 2 | 24 32:9-Arbeitsplatz | hoch | 2–4 Std. | keins | Offiziell unterstützt, sofort spürbarer Gewinn am Mac mini. |
| 3 | 1 Schwarzes HUD | hoch | 1–2 Tage | keins | Reine Bildausgabe. Einmal gebaut, ist es die Anzeige für Bot, Jarvis und Home Assistant. |
| 4 | 16 Telegram-Bot-HUD | hoch | 2–3 Tage | gering | Nutzt den vorhandenen Bot; Termine, Erinnerungen und Antworten erscheinen in der Brille. Auf Datenschutz bei Mail-Inhalten achten. |
| 5 | 39 Home-Assistant-Kacheln, danach 18 Jarvis mit Bildausgabe | mittel bis hoch | 1–2 bzw. 3–5 Tage | gering | Gleiche HUD-Basis, vorhandene Infrastruktur. |
| 6 | 10 AR Workspace Manager / xr-shell erproben | mittel | 2–4 Std. | gering | Zeigt billig, ob raumfeste Mehrfach-Monitore am Mac den Aufwand lohnen. Lizenz nur für private Nutzung. |
| 7 | 7 IMU-Leser für macOS | mittel, als Basis hoch | 2–4 Tage | gering | Nur lesender Zugriff, an der One Pro durch mehrere Projekte belegt. Voraussetzung für 8, 9, 12, 37, 43. |
| 8 | 5 Szenen-Schalter | mittel | 1–2 Tage | mittel | Fertiges CLI, an der One Pro mit Firmware 1.8.1 getestet. Ob die aktuelle Firmware die Befehle noch annimmt, klärt Rang 1. |
| 9 | 30 Trage-Erkennung | mittel | 2–4 Tage | mittel | Kleiner, alltagstauglicher Nutzen (Mac sperren, Medien pausieren); die Deutung der Events ist bisher nur aus dem Zeitverhalten geschlossen. |
| 10 | 8 Kopfgesten Ja/Nein | mittel | 1 Woche | gering | Baut auf Rang 7 auf, braucht Feinabstimmung gegen Fehlauslösungen. Nur für unkritische Bestätigungen. |

Nebenbei mitnehmen, weil fast ohne Aufwand: Idee 2 (Teleprompter), Idee 19 (Mikrofon-Test, fällt bei Rang 1 mit ab),
Idee 40 (Firmware-Journal vor dem nächsten Update anlegen).

Bewusst nicht in der Liste: Idee 36 (eigene Firmware) und Idee 35 (Eye-Kamerastream am Host). Beide sind nach
heutigem Stand nicht realistisch, und der Schaden bei einem Fehlversuch an der Firmware wäre eine unbrauchbare Brille
ohne Garantie.

Empfehlung für den Einstieg, in dieser Reihenfolge:

1. Firmware-Version an der Brille ablesen und notieren (X doppelt drücken, Others, Version). Vor dem nächsten Update
   prüfen, ob die Community-Projekte die neue Version schon unterstützen.
2. Einen halben Tag Diagnose (Idee 6): was meldet die One Pro am Mac mini, erscheint ein Mikrofon, ist das
   USB-Netzwerk da, antworten die Ports 52998 und 52999. Das ist reines Auslesen.
3. 32:9-Arbeitsplatz einrichten (Idee 24) und das schwarze HUD bauen (Idee 1), dann den Bot anschließen (Idee 16).
4. Erst danach in das undokumentierte Protokoll einsteigen: IMU-Leser (Idee 7), Szenen-Schalter (Idee 5).

## 5. Offene Fragen an Artem

1. Welches Smartphone nutzt du (iPhone ab 15 mit USB-C, Samsung mit DeX, anderes Android)? Davon hängen Idee 27 und
   alle Android-Wege ab.
2. Hast du eine Beam Pro? Ohne sie entfallen die Ideen 22 und 41, und das XREAL SDK braucht ein Samsung S24/S25.
3. Hast du das XREAL Eye, oder kommt die Anschaffung in Frage? Betrifft die Ideen 15, 20, 21, 41.
4. Welche Firmware-Version zeigt die Brille an? Der Stand zwischen Juli und Dezember 2026 ließ sich nicht
   offiziell belegen.
5. Welcher Mac mini ist es (Chip, macOS-Version)? Wichtig für lokales Whisper (Idee 17) und für AR Workspace
   Manager (macOS 14 oder neuer).
6. Gibt es einen Linux- oder Windows-Rechner, oder wäre ein kleiner Linux-PC denkbar? Linux hat mit Breezy Desktop
   die reifste Lösung für mehrere virtuelle Monitore.
7. Welches Budget ist für Zusatzhardware vorgesehen (Mikrofon, ESP32, Raspberry Pi, Eye, Beam Pro)?
8. Wie wichtig ist die Garantie? Der Zugriff auf die offenen Netzwerk-Ports ist nur lesend bzw. nutzt Befehle, die
   die Brille selbst anbietet; die Garantiebedingungen schließen "Reverse Engineering" aber pauschal aus.
9. Wo soll die Brille hauptsächlich laufen: am Schreibtisch zu Hause, im Bereitschaftszimmer, unterwegs? Das
   entscheidet zwischen Mac-Lösungen und mobilen Lösungen.
10. Soll ein Teil davon später in der Klinik für Fortbildung oder Simulation genutzt werden? Dann vorher klären, was
    die Klinik zu privaten Geräten und Kameras (Eye) erlaubt.

## 6. Quellenverzeichnis

Zusammengeführt aus den Recherche-Notizen 01–05 (Stand 2026-12-21), dedupliziert. Wurde eine URL in mindestens einer Notiz geöffnet, steht sie in ihrer Sachgruppe; wurde sie in keiner Notiz geöffnet oder war sie nicht abrufbar, steht sie in der Schlussgruppe.

### Offizielle Quellen (XREAL, Google, Apple)

XREAL Webseiten und Shop:
- One-Pro-Produktseite: https://www.xreal.com/one-pro
- Beam-Pro-Produktseite: https://www.xreal.com/beampro
- Offizieller Web-Updater (OTA): https://www.xreal.com/ota
- Blog zu REAL 3D: https://xreal.com/blog/how-we-built-real-3d-en
- Pressemitteilung One-Serie 2024: https://www.prnewswire.com/news-releases/introducing-xreal-one-series-worlds-first-cinematic-ar-glasses-with-x1-independent-spatial-computing-chip-for-complete-spatial-screen-control-302322181.html
- User Guide One Series: https://us.shop.xreal.com/blogs/buying-guide/user-guide_xreal-one-series
- Hub-Ratgeber Switch/ROG Ally: https://us.shop.xreal.com/blogs/guides/switch-rog-ally-travel-gaming-display-us
- Ratgeber mehrere virtuelle Bildschirme: https://us.shop.xreal.com/blogs/guides/what-devices-let-you-expand-a-single-laptop-into-multiple-floating-virtual-screens-for-remote

XREAL Tutorials:
- Technische Daten One-Serie: https://tutorials.xreal.com/docs/glasses/one-series/spec
- Kurzanleitung Tasten: https://tutorials.xreal.com/docs/glasses/one-series/quick-guide
- FAQ One-Serie: https://tutorials.xreal.com/docs/glasses/one-series/faq
- Geräte anschließen: https://tutorials.xreal.com/docs/glasses/one-series/first-use/connect-device
- OSD-Übersicht: https://tutorials.xreal.com/docs/glasses/one-series/osd/osd-intro
- OSD Others, Firmware-Version: https://tutorials.xreal.com/docs/glasses/one-series/osd/other
- OSD TCP/IP-Schalter: https://tutorials.xreal.com/docs/glasses/one-series/osd/tcp-ip
- OSD Ultrawide-Modus: https://tutorials.xreal.com/docs/glasses/one-series/osd/ultrawide-mode
- OSD 3D-Modus: https://tutorials.xreal.com/docs/glasses/one-series/osd/3d-mode/
- OSD Stabilizer: https://tutorials.xreal.com/docs/glasses/one-series/osd/stabilizer/
- OSD REAL 3D: https://tutorials.xreal.com/docs/glasses/one-series/osd/real-3d
- Gestensteuerung, Voraussetzungen: https://tutorials.xreal.com/docs/glasses/one-series/gesture/before-you-begin/
- Audio-Fehlerbehebung: https://tutorials.xreal.com/docs/glasses/one-series/troubleshooting/sound-issues
- XREAL Eye Datenblatt: https://tutorials.xreal.com/docs/accessories/eye/spec
- XREAL Eye FAQ: https://tutorials.xreal.com/docs/accessories/eye/faq
- Eye Foto- und Dateiexport: https://tutorials.xreal.com/docs/accessories/eye/how-to-use/capture-and-file-management
- Eye Mixed-Reality-Aufnahme: https://tutorials.xreal.com/docs/accessories/eye/how-to-use/mixed-reality-recording

XREAL SDK und Entwicklerportal:
- SDK-Dokumentation Startseite: https://docs.xreal.com/
- Liste der Release Notes: https://docs.xreal.com/category/release-note
- SDK 3.1.9 Preview: https://docs.xreal.com/release-notes/xreal-sdk-3-1-9-preview
- SDK 3.1.0 Release Notes: https://docs.xreal.com/Release%20Note/XREAL%20SDK%203.1.0
- SDK 3.0.0 Release Notes: https://docs.xreal.com/Release Note/XREAL SDK 3.0.0
- SDK Upgrade Playbook: https://docs.xreal.com/Release Note/SDK Upgrade Playbook
- Getting Started mit SDK: https://docs.xreal.com/Getting Started with XREAL SDK
- SDK-Kompatibilitätstabelle: https://docs.xreal.com/XREALDevices/Compatibility
- SDK-Geräteübersicht Brillen: https://docs.xreal.com/XREALDevices/XREAL%20Glasses
- Kategorie XREAL-Geräte: https://docs.xreal.com/category/xreal-devices
- SDK-FAQ: https://docs.xreal.com/Frequently Asked Questions
- SDK Kamera-Übersicht: https://docs.xreal.com/Camera/Camera
- SDK RGB-Kamerazugriff: https://docs.xreal.com/Camera/Access RGB Camera
- SDK Plane Detection: https://docs.xreal.com/Plane Detection
- SDK Eingabe und Interaktion: https://docs.xreal.com/category/input-and-interactions
- SDK Hand Tracking: https://docs.xreal.com/Input and Interactions/Hand Tracking
- ControlGlasses-Dokumentation: https://docs.xreal.com/Tools/ControlGlasses
- XR Streaming/CloudXR: https://docs.xreal.com/Tools/XR Streaming
- SDK-Downloads und Nutzungsbedingungen: https://developer.xreal.com/download
- XREAL-GitHub-Organisation nreal-ai: https://github.com/nreal-ai

Google und weitere Hersteller:
- Google-Blog zu XREAL AURA: https://blog.google/products-and-platforms/platforms/android/xreal-aura/
- Android Developers Blog, Wired XR: https://android-developers.googleblog.com/2025/12/start-building-for-glasses-new-devices.html
- Unity-Blog Android-XR-Brillen: https://unity.com/blog/unity-android-xr-wired-glasses-support

Apple:
- Mac mini Technische Daten: https://www.apple.com/mac-mini/specs/

### Code und Repositories

wheaney (XRLinuxDriver, Breezy):
- XRLinuxDriver Repository: https://github.com/wheaney/XRLinuxDriver
- XRLinuxDriver Releases (API): https://api.github.com/repos/wheaney/XRLinuxDriver/releases?per_page=5
- XRLinuxDriver Dateibaum (API): https://api.github.com/repos/wheaney/XRLinuxDriver/git/trees/main?recursive=1
- XRLinuxDriver Submodule: https://raw.githubusercontent.com/wheaney/XRLinuxDriver/main/.gitmodules
- XRLinuxDriver Gerätetabelle xreal.c: https://raw.githubusercontent.com/wheaney/XRLinuxDriver/main/src/devices/xreal.c
- XRLinuxDriver Issue-Suche One Pro: https://api.github.com/search/issues?q=repo:wheaney/XRLinuxDriver+%22One+Pro%22
- XRLinuxDriver Commit-Suche: https://api.github.com/search/commits?q=repo:wheaney/XRLinuxDriver+xreal+one
- XRLinuxDriver Issue 98: https://github.com/wheaney/XRLinuxDriver/issues/98
- XRLinuxDriver Module-Verzeichnis: https://github.com/wheaney/XRLinuxDriver/tree/main/modules
- Anleitung Webcam-6DoF OpenTrack: https://xrlinuxdriver.readthedocs.io/en/latest/6dof-from-3dof-opentrack-neuralnet/
- breezy-desktop Repository: https://github.com/wheaney/breezy-desktop
- breezy-desktop Releases (API): https://api.github.com/repos/wheaney/breezy-desktop/releases?per_page=3
- Breezy Box (Work in Progress): https://github.com/wheaney/breezy-box
- decky-XRGaming Plugin: https://github.com/wheaney/decky-XRGaming
- xrealOneDeviceKit Repository: https://github.com/wheaney/xrealOneDeviceKit
- xrealOneDeviceKit IMU-Protokoll: https://raw.githubusercontent.com/wheaney/xrealOneDeviceKit/main/src/imu_protocol_xo.c
- OpenVR-Treiber für Air: https://github.com/wheaney/OpenVR-xrealAirGlassesHMD

Protokoll und Reverse Engineering:
- xreal_one_driver (Rust): https://github.com/rohitsangwan01/xreal_one_driver
- xreal_one_driver Quellcode lib.rs: https://raw.githubusercontent.com/rohitsangwan01/xreal_one_driver/main/src/lib.rs
- xreal-linux (1S): https://github.com/kevindurb/xreal-linux
- xreal-linux Messbefunde findings.md: https://raw.githubusercontent.com/kevindurb/xreal-linux/main/docs/findings.md
- xreal-one-control-panel (GarfDev): https://github.com/GarfDev/xreal-one-control-panel
- GarfDev Reverse-Engineering-Doku: https://raw.githubusercontent.com/GarfDev/xreal-one-control-panel/main/docs/REVERSE_ENGINEERING.md
- GarfDev Firmware-Analyse: https://raw.githubusercontent.com/GarfDev/xreal-one-control-panel/main/docs/FIRMWARE_CAPABILITIES.md
- xreal-spatial-desk (jerryfane): https://github.com/jerryfane/xreal-spatial-desk
- jerryfane Protokoll-Brief: https://raw.githubusercontent.com/jerryfane/xreal-spatial-desk/main/BRIEF.md
- xreal-one-cli (georgehorrell): https://github.com/georgehorrell/xreal-one-cli
- One-Pro-IMU-Retriever-Demo: https://github.com/SamiMitwalli/One-Pro-IMU-Retriever-Demo
- Eye-Graubild-Stream (Aloim): https://github.com/Aloim/Grayscale-Feed-Xreal-One-Pro-Eye-Windows-Nebula-Beta-needed-
- nrealAirLinuxDriver (GitLab): https://gitlab.com/TheJackiMonster/nrealAirLinuxDriver
- ar-drivers-rs (Rust-SDK): https://github.com/badicsalex/ar-drivers-rs
- opentrack Issue xreal-one: https://github.com/opentrack/opentrack/issues/2133

Anwendungen und Demos:
- AR Workspace Manager (macOS): https://github.com/dripster82/ar_workspace_manager_for_xreal
- xr-shell (macOS): https://github.com/r4dical-admin/xr-shell
- xreal-parallax (Windows): https://github.com/darrylhuffman/xreal-parallax
- DisplayXR Glasses-Plugin: https://github.com/DisplayXR/displayxr-glasses-plugin
- Screen-XREAL-1S (Windows): https://github.com/nikryden/Screen-XREAL-1S
- XRealDesk (macOS, nur Air): https://github.com/PlunderStruck/XRealDesk
- Mac-XR-Display (nur Air): https://github.com/smootht2000/Mac-XR-Display
- PhoenixHeadTracker (nur Air): https://github.com/iVideoGameBoss/PhoenixHeadTracker
- bevy-xreal-ar-demo (nur Air): https://github.com/SimDoes/bevy-xreal-ar-demo
- NeoXR Android-Videoplayer: https://github.com/NeoXR-app/NeoXR
- vr2xr Android-Player: https://github.com/skarian/vr2xr
- vr2sbs Fork: https://github.com/hywsaber/vr2sbs
- XREAL-Beat-Saber-Clone: https://github.com/dictovod/XREAL-Beat-Saber-Clone
- AR-Pacesetter Pull Request 17: https://github.com/luqhardy/AR-Pacesetter---Unity/pull/17
- GitHub-Topic xreal-one: https://github.com/topics/xreal-one
- Textream Teleprompter README: https://raw.githubusercontent.com/f/textream/master/README.md

### Presse und Tests

- iPhone in Canada, Firmware Juli 2026: https://www.iphoneincanada.ca/2026/07/23/xreal-one-pro-firmware-update-adds-90fps-ultrawide-mode-and-better-controls/
- iTechPost, 1 Pro+ und Updates: https://www.itechpost.com/articles/237586/20261016/xreal-one-pro-ar-glasses-boost-brightness-71-new-upgrades.htm
- Notebookcheck One-Pro-Test: https://www.notebookcheck.net/Xreal-One-Pro-AR-glasses-review-A-giant-external-display-wherever-you-go.1194048.0.html
- Notebookcheck Beam-Pro-Vorstellung: https://www.notebookcheck.net/XREAL-Beam-Pro-debuts-as-Android-phone-like-spatial-computing-terminal-for-AR-glasses.842555.0.html
- Android Central, nebulaOS 2.0: https://www.androidcentral.com/gaming/virtual-reality/xreals-nebulaOS-2-0-update-for-the-beam-pro-is-crucial-this-is-what-the-huge-patch-brings
- Android Central, XREAL-One-Test: https://www.androidcentral.com/gaming/virtual-reality/xreal-one-review
- Android Central, One Pro und Eye: https://www.androidcentral.com/gaming/virtual-reality/xreal-one-pro-and-xreal-eye-deliver-a-new-vision-for-smart-glasses
- Android Central, XREAL 1S: https://www.androidcentral.com/gaming/virtual-reality/xreal-1s-brings-1200p-visuals-and-a-lower-price-to-the-best-ar-glasses
- Android Central, 1 Pro+: https://androidcentral.com/wearables/xreal-launches-1-pro-plus
- MIXED, 120-Hz-Firmware One: https://mixed-news.com/en/xreal-one-gets-120-hz-support-with-major-firmware-update/
- MIXED, xreal-linux für 1S: https://mixed-news.com/en/xreal-linux-1s-3dof-steamvr-headset-steam-deck/
- MIXED, Eye-Marktstart: https://mixed-news.com/en/xreal-eye-launch/
- vr.org, erstes AURA-Update: https://vr.org/articles/xreal-aura-first-software-update-no-version-number-chrome-pwas-2026
- Road to VR, 1 Pro+: https://roadtovr.com/?p=233098
- UploadVR, Eye und 6DoF: https://uploadvr.com/xreal-one-glasses-become-6dof-with-xreal-eye-camera-xreal-beam-pro
- MoguraVR, X1-Chipsatz: https://www.moguravr.com/xreal-chipset/
- Karl Guttag, One-Pro-Optik: https://kguttag.com/2025/02/24/xreal-one-pro-optics-and-its-connections-to-ant-reality-and-google/
- 9to5Mac, One mit iPad Pro: https://9to5mac.com/2025/07/02/xreal-one-ar-glasses-review-versatile-with-m4-ipad-pro/
- smhn.info, Galaxy Z Flip7: https://smhn.info/202509-galaxy-z-flip7-xreal-one-review
- 4Gamer, Neo-Ankündigung: https://www.4gamer.net/games/740/G074096/20250624026/

### Foren, Wikis, Sonstiges

- VRAR-Wiki One Pro: https://vrarwiki.com/wiki/XREAL_One_Pro
- Purism-Forum, One am L5: https://forums.puri.sm/t/xreal-one-on-l5/28668
- Purism-Forum, Einzelbeitrag: https://forums.puri.sm/t/xreal-one-on-l5/28668/2
- ClockworkPi-Forum, uConsole mit One Pro: https://forum.clockworkpi.com/t/xreal-one-pros-with-uconsole-lots-of-cables-but-functional/22726
- iDevice, Kompatibilitätsliste: https://idevice.com/smart-glasses/xreal-one-pro/roadmap/works-with
- CABLETIME, Switch 2 (Händler): https://cabletimetech.com/blogs/knowledge/i-tested-nintendo-switch-2-with-xreal-one-heres-the-setup-that-actually-worked
- LP-Research FusionHub IMU-Doku: https://susi.lp-research.com/docs/imu
- Inoffizieller Firmware-Feed: https://rentingxr-website.pages.dev/xreal/
- XRAI Glass im App Store: https://apps.apple.com/us/app/xrai-glass/id6447922836
- XRAI Updater AR One: https://docs.xrai.glass/glasses/update-ar-one

### Recht

- XREAL Garantiebedingungen (US): https://us.shop.xreal.com/pages/warranty-policy
- § 477 BGB Beweislastumkehr: https://www.gesetze-im-internet.de/bgb/__477.html
- § 475b BGB Aktualisierungspflicht: https://www.gesetze-im-internet.de/bgb/__475b.html
- § 69d UrhG Nutzerhandlungen: https://www.gesetze-im-internet.de/urhg/__69d.html
- § 69e UrhG Dekompilierung: https://www.gesetze-im-internet.de/urhg/__69e.html

### Nicht geprüft (nur Suchtreffer oder nicht abrufbar)

XREAL und Hersteller:
- XREAL Eye Produktseite: https://www.xreal.com/eye
- XREAL AURA Produktseite: https://www.xreal.com/aura
- Blog 1S und Neo (404): https://www.xreal.com/blog/1s&neo-release-en
- XREAL Nutzungsbedingungen: https://www.xreal.com/terms-of-service
- XREAL Kontaktformular (nur verlinkt): https://www.xreal.com/contact-us/
- Shop One Pro (429): https://us.shop.xreal.com/products/xreal-one-pro
- Shop Beam Pro (429): https://us.shop.xreal.com/products/xreal-beam-pro
- Shop XREAL Hub (429): https://us.shop.xreal.com/products/xreal-hub
- Shop XREAL Adapter EU (429): https://eu.shop.xreal.com/products/xreal-adapter
- Shop XREAL Adapter UK (404): https://uk.shop.xreal.com/products/xreal-adapter
- Shop Korrekturgläser One Pro: https://us.shop.xreal.com/products/xreal-one-pro-prescription-lens
- Shop Korrekturgläser 1 Pro+: https://us.shop.xreal.com/products/xreal-1-pro-plus-prescription-lenses
- Shop-Ratgeber Steam Deck: https://us.shop.xreal.com/blogs/guides/steam-deck-on-a-wearable-display-check-small-text-and-power-under-load
- EU-Rückgaberichtlinie: https://eu.shop.xreal.com/pages/return-refund-policy
- Tutorial Switch-Anschluss: https://tutorials.xreal.com/docs/glasses/one-series/troubleshooting/switch-connect
- SDK Release Note NRSDK 2.4.0 (404): https://docs.xreal.com/Release Note/NRSDK 2.4.0
- SDK Getting Started alt (404): https://docs.xreal.com/Getting Started
- SDK RGBCamera alt (404): https://docs.xreal.com/Camera/RGBCamera
- NRSDK API-Referenz: https://developer.xreal.com/reference/nrsdk/overview
- XREAL Discord: https://discord.com/invite/jZ5MqFe9t4
- Nebula im Play Store (404): https://play.google.com/store/apps/details?id=ai.nreal.nebula.universal
- XREAL-App im CN-App-Store: https://apps.apple.com/cn/app/id1633432948
- Angebliches One-Pro-Handbuch (PDF): https://ae01.alicdn.com/kf/S8a283ae1e196454d8ef5d26b6bd77f09r.pdf
- Pressemitteilung Marktstart One Pro: https://www.newswire.ca/news-releases/xreal-one-pro-begins-general-availability-as-company-expands-ar-glasses-capabilities-with-modular-camera-876835935.html
- Pressemitteilung AAP 2024: https://www.aap.com.au/aapreleases/cision20241204ae68820
- VITURE Glasses-SDK: https://www.viture.com/developer/glasses-sdk/glasses
- VITURE SpaceWalker für Mac: https://academy.viture.com/xr_glasses/spacewalker_mac
- Apple-Entwicklerforum iPhone-Display: https://developer.apple.com/forums/thread/773838
- Qualcomm aura-translator: https://www.qualcomm.com/developer/project/aura-translator

XREAL-Community-Forum (DNS nicht erreichbar):
- Nebula Windows/Mac entfernt: https://community.xreal.com/t/nebula-for-windows-and-mac-removed-from-homepage-that-means-you-need-to-refund/5311
- Nebula für Mac defekt: https://community.xreal.com/t/for-quite-some-time-nebula-for-mac-isn-t-working-let-s-go-open-source/6612
- Eigene APKs auf Beam Pro: https://community.xreal.com/t/how-can-i-upload-custom-apks-development-builds-to-beam-pro-for-air-2-ultra/6138
- Unity erkennt Beam Pro nicht: https://community.xreal.com/t/unity-cannot-see-beam-pro/6341
- IMU-Daten der Air: https://community.xreal.com/t/how-can-i-get-dof-sensor-data-from-air-on-mac-win-android-ipados/4866
- IMU als Joystick: https://community.xreal.com/t/imu-as-joystick/6272
- Downgrade Nreal Air: https://community.xreal.com/t/how-could-i-downgrade-nreal-air-firmware/2424
- Firmware-Archiv Air: https://community.xreal.com/t/firmware-update-archive/3606
- DP-Firmware Air 2 Pro fehlgeschlagen: https://community.xreal.com/t/dp-firmware-failed-and-now-i-can-t-use-my-air-2-pro-glasses-with-beam-or-nebula-app/5940
- Light nach Update defekt: https://community.xreal.com/t/reinstall-firmware-on-lights/4545
- Air 1 Ein/Aus-Schleife: https://community.xreal.com/t/xreal-air-1-off-on-loop/6791
- macOS-AR-Desktop Betatest: https://community.xreal.com/t/macos-ar-desktop-environment-app-looking-for-beta-testers/5270
- Light-Kamera am Mac: https://community.xreal.com/t/using-rgb-camera-on-a-laptop-mac-or-other/2061
- Mini-PCs mit Air: https://community.xreal.com/t/minipcs-that-can-use-nreal-airs-for-a-display/3447
- Kaufberatung Beam Pro: https://community.xreal.com/t/should-i-buy-the-xreal-beam-pro/5991

Reddit-Spiegel und andere Foren:
- One-Firmware 20250113: https://nyc1.lr.ggtyler.dev/r/Xreal/comments/1i0b4qk/xreal_one_20250113_firmware_released
- One-Firmware 1.4.0: https://pol1.lr.ggtyler.dev/r/Xreal/comments/1k0ajv8/xreal_one_new_firmware_update140
- One-Firmware April 2025: https://pol1.lr.ggtyler.dev/r/Xreal/comments/1jqdyk4/xreal_one_new_firmware_update
- Auto-Transparenz nach Update: https://lr.eu.psf.lt/r/Xreal/comments/1l66854/auto_transparency_not_working_on_latest_firmware
- Firmware schaltet 6DoF frei: https://r.darklab.sh/r/Xreal/comments/1kvv46v/xreal_one_one_pro_firmware_updateunlocks_6dof/mud668i/?context=3
- Cyberdeck mit Pi 5: https://redlib.hyperreal.coffee/r/cyberDeck/comments/1jlhj18/my_first_cyberdeck
- GrapheneOS-Forum USB-C-Video: https://discuss.grapheneos.org/d/22449-any-devices-that-support-usb-c-video-and-audio-output
- Tom's-Hardware-Forum One Pro: https://forums.tomshardware.com/threads/xreal-one-pro-review-segment-leading-ar-glasses-with-6dof-support-%E2%80%94-but-high-price-limits-appeal.3881495
- Scrapbox-Notiz XREAL One: https://scrapbox.io/shimizukawa/XREAL_One
- dev.to Erfahrungsbericht: https://dev.to/leeca/ok-xreal-blow-me-away-j2k
- BetterDisplay-Wiki HiDPI: https://github.com/waydabber/BetterDisplay/wiki/Fully-scalable-HiDPI-desktop

Repositories:
- xfake (404): https://github.com/jlupini/xfake
- vr2xr-pc (404): https://github.com/f1nal-b0ss/vr2xr-pc
- xreal-anchor-mac: https://github.com/BigBundit/xreal-anchor-mac
- vr2xr-neo: https://github.com/NeoNatural/vr2xr-neo
- OpenGlasses: https://github.com/straff2002/OpenGlasses
- Monado-Projekt: https://gitlab.freedesktop.org/monado/monado
- Monado Merge Request 1798: https://gitlab.freedesktop.org/monado/monado/merge_requests/1798
- relatedrepos zu SamiMitwalli: https://relatedrepos.com/gh/SamiMitwalli/One-Pro-IMU-Retriever-Demo

Presse, Tests, Händler, Analysen:
- Tom's Hardware One-Pro-Test: https://www.tomshardware.com/peripherals/wearable-tech/xreal-one-pro-review
- Tom's Hardware UK One-Pro-Test: https://www.tomshardware.com/uk/peripherals/wearable-tech/xreal-one-pro-review
- Tom's Guide One-Pro-Test: https://www.tomsguide.com/computing/vr-ar/smart-glasses/xreal-one-pro-ar-glasses-review
- Tom's Guide 1S-Test: https://www.tomsguide.com/computing/smart-glasses/xreal-1s-review
- Tom's Guide Beam-Pro-Test: https://www.tomsguide.com/computing/vr-ar/xreal-beam-pro-review
- Tom's Guide Switch-2-Port: https://www.tomsguide.com/computing/smart-glasses/confirmed-nintendo-switch-2-usb-c-port-does-not-support-ar-glasses
- Tom's Guide Neo gestoppt: https://www.tomsguide.com/computing/smart-glasses/xreal-axes-its-nintendo-switch-glasses-adapter-indefinitely-so-ive-tested-the-best-alternative-you-should-use-instead
- Windows Central One-Pro-Test: https://windowscentral.com/accessories/wearable-tech/xreal-one-pro-review
- Windows Central One-Serie: https://www.windowscentral.com/gaming/virtual-reality/the-new-xreal-ar-glasses-are-what-microsoft-hololens-shouldve-been-on-board-spatial-computing-takes-the-new-xreal-ar-one-and-one-pro-to-the-next-level
- Windows Central Beam-Sideloading: https://www.windowscentral.com/accessories/how-to-sideload-apps-onto-the-xreal-beam
- AppleInsider One-Pro-Test (403): https://appleinsider.com/articles/26/02/05/xreal-one-pro-review-fancy-smart-glasses-you-can-use-with-your-iphone
- PhoneArena One Pro und Eye (403): https://www.phonearena.com/reviews/xreal-one-pro-and-eye-review_id7419
- PhoneArena REAL-3D-Update: https://www.phonearena.com/news/xreal-one-pro-ar-glasses-sale-real-3d-update-launch_id177501
- MoguraVR Update Januar: https://www.moguravr.com/xreal-one-series-upgrade-jan-23/
- Road to VR 1 Pro+: https://roadtovr.com/xreal-1-pro-plus-release-date-price/
- vr.org 1 Pro+: https://vr.org/articles/xreal-1-pro-plus-599-brightness-x1-chip-unchanged-2026
- vr.org Project Aura I/O: https://vr.org/articles/xreal-project-aura-google-io-2026
- Android Central Aura und Eye: https://www.androidcentral.com/gaming/virtual-reality/xreal-project-aura-google-io-2025-xreal-eye
- 9to5Google AURA-Rabatt: https://9to5google.com/2026/10/28/xreal-aura-is-coming-in-november-with-a-special-200-off-launch-discount/
- Engadget Aura Hands-on: https://engadget.com/2177998/android-xr-xreal-project-aura-hands-on/
- UploadVR Spacetop Windows: https://www.uploadvr.com/spacetop-for-windows-xreal-air-2-ultra-spatial-computing/
- GSMArena Beam Pro: https://www.gsmarena.com/xreal_unveils_androidpowered_beam_pro_with_3d_cameras-news-63078.php
- GSMArena Nebula für Mac: https://m.gsmarena.com/xreal_updates_its_nebula_for_mac_app_with_virtual_display_and_virtual_cinema_support-amp-59096.php
- GSMArena Air 2 Ultra: https://m.gsmarena.com/xreal_air_2_ultra_announced_with_6dof_tracking_wider_field_of_view-news-61147.php
- Android Authority Air 2 Ultra: https://www.androidauthority.com/xreal-air-2-ultra-3400002/
- Stealth Optional Air 2 Ultra: https://stealthoptional.com/tech/xreal-air-2-ultra/
- Impress Watch Air 2 Ultra: https://www.watch.impress.co.jp/docs/news/1559243.html
- ITmedia Mobile One Pro: https://www.itmedia.co.jp/mobile/articles/2507/02/news099.html
- ITmedia PC USER One: https://www.itmedia.co.jp/pcuser/articles/2506/09/news055.html
- Mac Fan One am Mac: https://macfan.book.mynavi.jp/article/37220
- Mac Fan Eye-Fotos: https://macfan.book.mynavi.jp/article/57110/
- 36Kr-Test: https://eu.36kr.com/en/p/3394504308021635
- GamesBeat Eye: https://gamesbeat.com/?p=296583
- Impulse Gamer One-Pro-Test: https://www.impulsegamer.com/xreal-one-pro-review-the-matrix-meets-reality/
- TechYorker Leistungsaufnahme: https://techyorker.com/?p=448125
- Bestenliste acfc: https://acfc.org/?p=33117
- SiliconANGLE Neo-Hub: https://siliconangle.com/2026/01/04/xreal-releases-new-ar-glasses-power-hub-transform-work-entertainment/
- AOL Neo eingestellt (404): https://www.aol.com/articles/xreal-discontinues-never-released-nintendo-190500782.html
- 3DNews Neo eingestellt (401): https://3dnews.ru/1137983/xreal-ne-vipustit-obeshchanniy-adapter-neo-dlya-nintendo-switch-to-chto-poluchilos-ne-sootvetstvuet-standartam
- Best Buy XREAL Hub: https://www.bestbuy.com/product/xreal-hub-power-adapter-for-ar-glasses-45w-fast-charging-1080p-120hz-display-passthrough-for-iphone-16-15-steam-rog-switch-black/CZTVG228KL
- Best Buy XREAL Eye: https://www.bestbuy.com/product/eye-detachable-camera-for-ar-glasses-12mp-1080p-60fps-video-6-dof-for-xreal-one-and-xreal-one-pro-black/CZTVG22G83
- B&H XREAL Hub: https://www.bhphotovideo.com/c/product/1914291-REG/xreal_xrea_hub_hub.html
- B&H XREAL Neo: https://www.bhphotovideo.com/c/product/1943348-REG/xreal_xreal_neo_neo.html
- TechInsights-Teardown One Pro (403): https://electronics360.globalspec.com/article/23177/techinsights-teardown-xreal-one-pro
- Yole-Bericht X1 (403): https://www.yolegroup.com/product/report/xreal---x1-processor-mcu/
- App Store GlassCue: https://apps.apple.com/us/app/glasscue/id6762025186?mt=12
- App Store Prompton: https://apps.apple.com/us/app/prompton/id6477892304
- App Store Aira: https://apps.apple.com/app/id6762571829
- XRAI-Doku XREAL (404): https://docs.xrai.glass/glasses/xreal
