# Änderungen

## Aktueller Hauptbranch (0.2.1)

- Mini-Zeitraffer: Vollständige MP4 prüfen, vorübergehende Ladefehler automatisch bis zu 45 Sekunden erneut versuchen und Ladehinweis anzeigen. Keine Anpassungen an Allsky erforderlich.
- Versionsnummer in der Kopfzeile, aktualisierte Frontend-Cache-Kennung.
- Das bestehende Release 0.2.1 bleibt unverändert.

## 0.2.1 (23.12.2026)

Snapshot des aktuellen auf HA getesteten Wetterblick.

- SKYCAM-Kameragehäuse, animierte Blende, Liveanzeige, Kompass, Zeitraffer mit Aufnahmezeit und Bedienung am Smartphone.
- Wartungsmodus mit geschlossenem Objektiv, deaktiviertem Live-Zustand und automatischer Rückkehr nach Empfang frischer Daten.
- Nächste Stunden auf der Übersicht, Radar, Astronomie, erweiterte Wetterdarstellung und Archiv.
- Zugriff für angemeldete Benutzer unter Beachtung der HA-Leserechte.
- Keine persönlichen Entitätszuordnungen, Zugangsdaten, Archivbilder oder Verlaufsdaten im Repository.


## 0.2.0

Erster Stand für GitHub und den Home Assistant Marketplace.

- Eigener Seitenleisteneintrag **Wetterblick** nach der Einrichtung, ohne zusätzliche Dashboard-Karten.
- Kompakte Wetterübersicht mit 24-Stunden- und 7-Tage-Verläufen, Archiv, lokaler Prognose und abschaltbaren Wetteranimationen.
- Eigener Allsky-Reiter für HA-Kamerabilder und vorhandene Zeitraffer. Lokale HA-Medien funktionieren ohne separaten Allsky-Video-Proxy; ein bereits eingerichteter Proxy bleibt nutzbar.
- Keine Änderung an der Wetterstation, an vorhandenen Dashboards oder an Automationen.

Voraussetzung: Home Assistant 2026.12.2 oder neuer.
