<img src="docs/img/wetterblick.svg" alt="" width="68" height="68" align="left">

# Wetterblick

**Deine Wetterstation und Himmelskamera, direkt in der Home-Assistant-Seitenleiste.**

Von [Thomas Fruth](https://github.com/ThomasFruth-png). Eine unabhängige Community-Integration.

<!-- ha-marketplace:exclude-start -->
[![Wetterblick im Home Assistant Marketplace öffnen](https://my.home-assistant.io/badges/marketplace_repository.svg)](https://my.home-assistant.io/redirect/marketplace_repository/?owner=ThomasFruth-png&repository=Wetterblick&category=integration)
<!-- ha-marketplace:exclude-end -->

![Wetterblick-Übersicht mit Beispieldaten](docs/img/uebersicht.webp)

- **Übersicht:** Messwerte, Zeitstempel und dezente Wetteranimationen hinter den Kacheln. Ein Klick öffnet den Verlauf der jeweiligen Messgröße für **24 Stunden** oder **7 Tage**.
- **Archiv:** Datum und Messgröße wählen. Es zeigt vorhandene Recorder-Daten und lässt Messlücken sichtbar.
- **Vorhersage:** Stunden und Tage aus der Wetter-Entität für deinen Standort. Die Wetterstation selbst liefert die Messwerte, nicht die Prognose.
- **Allsky:** Aktuelles Bild deiner HA-Kamera. Mini-, Tag-, Nacht- und letzter Zeitraffer lassen sich je nach verfügbaren Quellen abspielen. Videos starten nicht automatisch.

[Verlaufsansicht](docs/img/verlauf.webp) · [Allsky-Ansicht](docs/img/allsky.webp)

<!-- ha-marketplace:exclude-start -->
## Installation im Marketplace

Voraussetzung: **Home Assistant 2026.12.2 oder neuer**, Admin-Zugang und mindestens ein vorhandener Außentemperatur-Sensor. Ein Ecowitt-Modell ist nicht vorgeschrieben.

1. **Einstellungen → Marketplace** öffnen. Ist Wetterblick noch nicht gelistet, **Über Link hinzufügen** wählen und `https://github.com/ThomasFruth-png/Wetterblick` als **Integration** eintragen. Das Hinzufügen eigener Repositories setzt laut [HA-Dokumentation](https://www.home-assistant.io/integrations/marketplace/#custom-repositories) eine GitHub-Verbindung im Marketplace voraus.
2. **Installieren**, dann **Einrichten**. Falls der Knopf nicht angezeigt wird: **Einstellungen → Geräte & Dienste → Integration hinzufügen → Wetterblick**.
3. Außentemperatur auswählen. Weitere Messwerte, Wetter-Entität und Allsky-Kamera sind optional. Nach dem Speichern erscheint **Wetterblick** automatisch links bei Administratoren. Es ist keine manuelle Dashboard-Karte und keine YAML-Konfiguration nötig.

Eine frische Marketplace-Installation kann ohne Neustart eingerichtet werden. Für ein Update einer bereits geladenen Version meldet Home Assistant den nötigen Neustart. Die gewählten Quellen lassen sich später in **Geräte & Dienste → Wetterblick → Neu konfigurieren** ändern.
<!-- ha-marketplace:exclude-end -->

### Allsky und Zeitraffer

- **Kamerabild:** Wähle eine vorhandene `camera.*`-Entität, die in HA bereits ein Bild liefert. Wetterblick ruft nur Standbilder ab, keinen Dauerstream.
- **Lokale Videos:** Lege deine vorhandenen MP4-, M4V- oder WebM-Dateien in **Medien → Meine Medien** ab. Trage unter **Zeitraffer aus lokalen Medien** die relativen Pfade ein, etwa `allsky/latest.mp4` oder `allsky/mini.mp4`. Für automatisch aktuelle Videos muss dein Allsky-System oder ein bestehender Kopierjob die Dateien dort aktualisieren. Wetterblick erzeugt und kopiert selbst keine Videos. Für iPhones empfiehlt sich MP4 mit H.264.
- **Bestehende Allsky-Video-Anbindung:** Wer den authentifizierten Allsky-Video-Proxy mit `/api/allsky_video/daily` und `/api/allsky_video/mini` bereits eingerichtet hat, kann ihn stattdessen aktivieren. Der Proxy ist nicht Teil dieses Repositories. Eine eingetragene lokale Datei hat für ihren jeweiligen Reiter Vorrang.

### Daten und Zugriff

Wetterblick nutzt vorhandene Entitäten und legt keinen zweiten Hardware-Abfrager an. Verläufe brauchen Home Assistants Recorder und dessen Aufbewahrungszeit; nicht erfasste Messwerte werden nicht ergänzt. Wetteranimationen lassen sich pro Browser abstellen und beachten die Einstellung „Bewegung reduzieren“.

Das Panel ist auf HA-Administratoren beschränkt. Es gibt keine zusätzlichen Cloud-Dienste, keine öffentlichen Kameralinks und keine Änderungen an deiner Hardware oder Automationen. Beim Entfernen bleiben die vorhandenen Sensoren, deren Verlauf, deine Kamera und andere Dashboards bestehen.

<!-- ha-marketplace:exclude-start -->
<details>
<summary>Manuelle Installation ohne Marketplace</summary>

Kopiere nur `custom_components/wetterblick` in das gleichnamige Verzeichnis deiner HA-Konfiguration, starte HA Core neu und füge die Integration unter **Geräte & Dienste** hinzu. Keine vorhandene YAML-Datei überschreiben.

</details>

Für Maintainer: [Veröffentlichungsleitfaden](docs/VEROEFFENTLICHEN.md). Die Ansicht ist auf Deutsch; der Einrichtungsdialog ist auf Deutsch und Englisch verfügbar.
<!-- ha-marketplace:exclude-end -->

Die Screenshots sind mit Beispieldaten aufgenommen. Einrichtung, Seitenleiste und authentifizierte lokale Medien wurden auf einer Testinstanz mit Home Assistant 2026.12.2 geprüft. Die Wiedergabe über den individuellen Fernzugriff hängt von der jeweiligen Installation ab.
