# Ashes of Eternity · Stability & Recovery
**v0.80.1 RC · Build 8001 · 20.12.2026 · Ergänzung 0012**

## Welche Datei brauche ich?

- **Vollpaket** für eine saubere Installation. Bei fehlenden Figuren oder unvollständigem Upload ist das der sicherste Weg.
- **Ergänzung 0012** für die Sicherungskette. Den Inhalt von Spielupdate/ über eine Kopie der vollständigen 8000-Installation legen, Dokumentation/ zusammenführen. Keine weiteren Zwischenversionen nötig. Das Vollpaket enthält das Ergebnis bereits.
- **Einzelne HTML** nur für einen nachweislich vollständigen 8000-Spielordner. In index.html umbenennen. Die Datei allein enthält nicht alle Modelle und Töne.

## Installation und Rückkehr

1. Original-ZIP und bisherigen Git-Commit behalten. Für eine lokale Probe in einen neuen Ordner entpacken und START_WINDOWS.cmd mit Python 3 starten. Alternativ im Spielordner mit Python 3 den Befehl `python3 -m http.server 8760 --bind 127.0.0.1` ausführen und http://127.0.0.1:8760/ öffnen. Die HTML braucht HTTP.
2. Optional prüfen mit `python3 Dokumentation/Werkzeuge/verify.py`. Erwartet werden 432 übereinstimmende Dateien. Unter Windows ggf. py -3 statt python3 verwenden. Zeilenenden beim Kopieren beibehalten.
3. Für GitHub Desktop zuerst einen Testzweig anlegen. Den entpackten Spielinhalt in den bisherigen Spielordner kopieren. index.html muss neben engine/, assets/ und den GLB-Dateien liegen. Verzeichnisnamen und Großschreibung exakt erhalten. Die private Dokumentation außerhalb des öffentlich ausgelieferten Ordners aufbewahren. Änderungen prüfen, committen und in das berechtigte Repository übertragen. Kein neuer öffentlicher Upload mit ungeklärten Altquellen. Ein privates Repository garantiert keinen Zugriffsschutz für Pages.
4. Bei einer vorhandenen zulässigen Pages-Umgebung den getesteten Stand über die bisherige Veröffentlichungsquelle bereitstellen. Auf dem bisherigen iPhone und in demselben Safari-Profil die bisherige URL öffnen. Bei altem Titel Tab neu öffnen und einmal ?build=8001 an die Spieladresse anhängen. **Websitedaten nicht löschen.** Titel auf BUILD 8001 prüfen und **Fortsetzen** wählen. Neues Spiel kann den Platz der Figur überschreiben. Ein lokaler Test hat einen eigenen Speicher.
5. Für den Rückfall den Update-Commit rückgängig machen oder die vollständige 8000-Kopie wiederherstellen. ZIP und Git sichern keine Safari-Spielstände. Die frühere 7900-ZIP bleibt zusätzlich verfügbar, sie kennt spätere Änderungen möglicherweise nicht.

## iPhone · Abnahme in Safari

- [ ] Vorher Klasse, Stufe, Asche, Ausrüstung, Queststand und aktuelle Gestalt notieren. Fortsetzen und Werte vergleichen. Neue Spiele nur in einem separaten Testprofil anlegen.
- [ ] Friedhof, Wächterhaus und Kapelle aus beiden Richtungen passieren. Blick auf die Figur, Dachrückkehr und Außenmauern prüfen. Krypta, Oren, Tafel und Rückgabe prüfen.
- [ ] Mit TEST AUS spielen. Koloss mit Haut und Bewegung sichtbar? Garran vor Balken und erstem Angriff sichtbar, treffbar und nach Tod bzw. Rast wieder im richtigen Zustand?
- [ ] Garran regulär besiegen. Kein Siegel von Garran. Tor durchqueren, rasten und neu laden. Kapitel II zu Fuß einschließlich Brücke und Seitenwegen prüfen.
- [ ] Alle sechs Abschnitte, acht Feuer, Tiere, Jorin und beide Dialogausgänge auf getrennten Testreisen prüfen. Gestorbene Gegner dürfen nicht sofort wieder aufstehen.
- [ ] Am letzten Feuer weiter zum Heiligtum. Ilar mit beiden Klassen prüfen. Sieg, einmalige Belohnung, G1 oder S1 am Feuer wählen. Schild/Konter bzw. Lanze/Rückruf testen. Tod, Rast, Neuladen und Rückverwandlung prüfen.
- [ ] Unentdecktes Feuer mit „Vorschau“ getrennt besuchen. Ilar vor seinem regulären Sieg testen. Zurück zu einem entdeckten Feuer. Der Vorschaufortschritt darf nicht in der Reise stehen.
- [ ] Saren beim Gehen, Rennen und nach dem Zaubern beobachten. Lautstärke, Touch-Flächen und Kamerasicht prüfen. Je einen kalten und warmen Start und eine längere Sitzung mit mehreren Gestaltwechseln vergleichen. Auffälligkeiten mit Build, Gerät, iOS, Ort und voriger Aktion festhalten.

## Übergabe für den nächsten Chat

Ausschließlich Stabilisierung bis zur Abnahme. Keine Lore-, Gebiets-, Belohnungs- oder Schwierigkeitsänderungen. Projektindex.md, Reparaturen.md, QA.md, Roadmap.md und Manifest_SHA256_0012.json lesen. Vor weiteren Änderungen den vorliegenden Stand sichern. Den tatsächlichen Gerätebefund gegen den lokalen Nachweis abgleichen. Unentdeckte Ziele der Entwicklerreise sind am Zusatz „Vorschau“ erkennbar. Dauerhafte Fortschritte auf regulär erreichten Wegen erspielen. Die Siegel gehören ausschließlich zum vorgesehenen Bossfortschritt. G1 und S1 sowie ihre bestehenden Mechaniken bleiben verbindlich. Keine zusätzlichen Assets für 8001. Bei erneutem Ausfall zuerst konkreten Dateinamen, Antwortstatus, Titelversion und Prüfsumme abgleichen.
