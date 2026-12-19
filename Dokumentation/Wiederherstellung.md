# Sicherung 0008
Die Vollversion ist selbstständig. Die alternative Ergänzung benötigt die vollständige entpackte 7600-Fassung von Die verstummte Wacht. In einer Kopie die Dateien unter Spielupdate in den Stamm legen und Dokumentation aus 0008 als aktuellen Dokumentationsordner verwenden. Den alten Ordner getrennt behalten. Manifest_SHA256_0008.json enthält die Prüfsummen der 404 Eingangsdateien, der acht geänderten oder neuen Pfade und der 408 Enddateien. Dokumentation ist separat. Keine Videos, übrigen Assetarchive oder Zwischenversionen im Delta. Spielstände liegen im Browserprofil. Bei Rückkehr zu 7600 auch den gesicherten Browserstand verwenden, da ältere Builds neuere Zusatzinformationen nicht zwingend behalten.

## Interne Kontrollpunkte
SHA-256-Präfixe der gespeicherten index.html-Dateien in Reihenfolge
- ffa5d91aca2d4 · Dialogkorrektur und beide Touch-Zweige. Separater Notfallpatch für 7600, im Gesamtstand enthalten.
- 59af5d65f9a56 · Kollisionszellen und Gruppentakt. 30.000 Vergleichspunkte.
- 0e13f761ffd9b · Tierverhalten, zusätzliche Dateien Deer.glb und Fox.glb. Kampftest und Fluchtläufe.
- c8ba756d90711 · Menü und Texte. Layout und Aufwertungen geprüft.
- 156a891abcec3 · Auslieferungsstand. Voller Hash im Endmanifest. Für weitere Arbeiten diesen Stand und die komplette Dokumentation verwenden.

Werkzeuge enthält Entwicklungsquellen, keine zum Start benötigten Programme. Die Arbeitskopien der Zwischenstände sind temporär. Dauerhafte Wiederaufnahme mit der Vollversion oder dem Delta und 7600. make.py erzeugt die HTML-Datei aus base/index.html und den benachbarten JS- und CSS-Quellen bei vorhandenem Ordner game. audit.py benötigt zusätzlich AS5. Die Tests verwenden Node, Playwright und eine lokale Chromium-Binärdatei. Pfade beziehen sich auf das Arbeitsverzeichnis des Builds. Das Paketierskript dokumentiert den damaligen Prüflauf und benötigt dessen Arbeitsdateien.
