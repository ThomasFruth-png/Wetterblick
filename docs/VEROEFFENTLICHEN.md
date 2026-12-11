# Wetterblick veröffentlichen

## 1. GitHub-Repository anlegen

Lege ein **öffentliches, leeres** Repository `ThomasFruth-png/Wetterblick` an. Entpacke die Dateien so, dass `README.md`, `hacs.json`, `custom_components/` und `.github/` direkt im Repository liegen. Kein einzelnes ZIP als Projektdatei hochladen und den versteckten Ordner `.github` nicht weglassen.

    git init -b main
    git add .
    git commit -m "Release Wetterblick 0.2.0"
    git remote add origin https://github.com/ThomasFruth-png/Wetterblick.git
    git push -u origin main

Aktiviere GitHub Issues und ergänze die Repository-Beschreibung (z. B. „Wetterstation, Vorhersage und Allsky für Home Assistant“) sowie die Topics `home-assistant`, `weather`, `allsky` und `hacs`. Falls du das Repository anders nennst, passe die Links in `README.md` und dem Integrations-Manifest an.

## 2. Release veröffentlichen und installieren

Auf GitHub **Releases → Draft a new release** öffnen. Tag **`0.2.0`** anlegen, auf `main` zeigen lassen, den Text aus [CHANGELOG.md](../CHANGELOG.md) verwenden und den Release veröffentlichen. Das Manifest enthält dieselbe Version. **Kein zusätzliches ZIP-Asset nötig:** Der Marketplace lädt den Ordner `custom_components/wetterblick/` aus dem veröffentlichten Repository.

In HA **Einstellungen → Marketplace → Über Link hinzufügen** und das Repository auswählen. Nach **Installieren → Einrichten** erscheint **Wetterblick** in der Seitenleiste. Bei der Ersteinrichtung brauchst du mindestens einen Außentemperatur-Sensor.

## 3. Optional: allgemein im Katalog auffindbar werden

Ein GitHub-Release macht Wetterblick nicht automatisch für alle suchbar. Für die allgemeine Listung verlangt der [offizielle Katalogleitfaden](https://contributors.home-assistant.io/marketplace/guides/catalog/) einen Pull Request an [hacs/default](https://github.com/hacs/default), einen veröffentlichten Release und grüne **HACS**- und **hassfest**-Prüfungen ohne Ausnahmen. Der Workflow ist enthalten; seine Ergebnisse erscheinen nach dem Upload unter **Actions**. Reiche den Pull Request erst ein, wenn die jeweils aktuellen Anforderungen erfüllt sind. Bis zur Aufnahme funktioniert der direkte Repo-Link.

## Prüfungen lokal wiederholen

Mit einer Python-Umgebung für HA Core 2026.12.2 und dessen Laufzeitabhängigkeiten: `python tests/ha_backend_smoke.py`. Der Test nutzt ein temporäres HA, synthetische Quellen sowie ein lokales Repository-Archiv. Es wird nichts auf GitHub veröffentlicht und kein bestehendes Home Assistant verändert.

Browser-Tests: Python-Pakete `playwright` und `Pillow`, Chromium und FFmpeg. Setze bei Bedarf `CHROMIUM_PATH` und `WETTERBLICK_CHROMIUM` auf die ausführbare Chromium-Datei. Starte `tests/test_assembled.py`, `tests/test_frontend.py` und `tests/test_skymedia_browser.py`.
