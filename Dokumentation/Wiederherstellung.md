# Ergänzung 0007 · Wiederherstellung

Die Vollversion wird allein verwendet. Die Ergänzung ist ein eigenständiges Delta für das vollständige bisherige Spielverzeichnis 7500. Ältere Sicherungen behalten. Eine Kopie des vollständigen Verzeichnisses 7500 verwenden, den Inhalt von Spielupdate in dessen Stamm übernehmen und mit Manifest_SHA256_0007.json vergleichen. Ohne vollständiges Ausgangsverzeichnis die neue Vollversion verwenden. Die 0006 allein war ebenfalls ein Delta. Spielstände liegen im Browser und werden von keiner dieser ZIPs gesichert.

## Nach dem Abbruch
- Bestätigte Eingangsdatei ist index.html mit 9692127adc51c2d0925beefccaee7a9cf0e54dfbd8debaef2e4d0c00cc076e28. Die Kopien im lokalen 7500-Build und im vollständigen Git-Stand stimmen überein. Historische Git-ZIPs wurden nicht als Laufzeitdateien übernommen.
- 01. Der neu erzeugte Zwischenstand stimmte bytegenau mit der liegen gebliebenen index.html überein. SHA-256 824856d2db337944a613d1eada9ee4386d6d8ecbe9c795434c96b6959662452a. Weltkorrekturen, Figuren und Kampf vorhanden. Quest fehlte. Das Delta wurde intern gespeichert, Test-ZIP fehlerfrei gelesen.
- 02. Quest, Startkorrektur, angepasste Spawnposition und Haupttests. SHA-256 0a634f36588620a511557cd77b33cf68facbef58b01103062e433167d2ace371. Zweiter interner Prüfpunkt. Die nachfolgenden Korrekturen waren noch offen.
- 03. Endkorrekturen an Todesframes, Begegnungsplätzen, Audio und Zielbindung. SHA-256 5eba7124de7341e56dd7f011a974483a7492e8ec13f51965412c261257dbc083. Reproduzierbar aus dem Original. Die Dateiliste aller Änderungen steht unter Spielupdate im Manifest. Die Projektdateien dieser Fassung sind in Ergänzung 0007 enthalten. Interne Zwischenstände sind temporär und für die Wiederherstellung der fertigen Version nicht nötig.
- Den nächsten Arbeitsschritt mit dem Vollbuild oder der geprüften Wiederherstellung starten. Aktuell offen sind die Punkte aus QA.md und die Geräteabnahme von M6. Keine Veröffentlichung vorgenommen.

Die Kandidaten wurden aus einer separaten Kopie aufgebaut. Der Entwicklergenerator in Werkzeuge liest full/index.html und schreibt game/index.html. Er setzt die übrigen Laufzeitdateien aus dem Paket voraus. Er darf nicht auf seiner eigenen Ausgabe erneut als Eingabestand laufen.
