# Sicherung 0009
Die Vollversion 7800 funktioniert eigenständig. Die alternative Ergänzung baut auf der Vollversion 7700 auf. Beide Ausgangsarchive unverändert aufbewahren. In einer frischen Kopie die Dateien aus Spielupdate relativ zum Stamm einfügen. Den Ordner Dokumentation aus 0009 anstelle der alten Dokumentation verwenden. Für einen exakten Vergleich die folgenden Dateien in der neuen Kopie außerhalb des Spielverzeichnisses aufbewahren.

- assets/models/forged-iron-lantern.glb
- assets/models/standing-dead-512.glb
- assets/models/ruin-archway.glb

Das Manifest enthält 408 Eingangsdateien, 7 geänderte oder zusätzliche Pfade und 3 Auslassungen. Am Ende müssen 409 Dateien außerhalb der Dokumentation übereinstimmen. Zur Kontrolle im Spielordner bei vorhandenem Python 3 den Befehl `python Dokumentation/Werkzeuge/verify.py` ausführen. Der Prüfer verändert keine Dateien. Alte Spielstände verbleiben im Browser. Der alte Build verwendet seine ursprünglichen Schlüssel.

## Gespeicherte Arbeitsstände
Präfix der jeweiligen SHA-256-Prüfsumme von index.html

- Basis 7700 in unveränderter Vollsicherung, vollständige Werte im Manifest.
- cf1d6b730b3bb · A, Saren und Speicherplätze, zusätzlich als früher Notfallpatch gesichert.
- bce1b5f4d82f7 · B, Architektur, Sicht, Seelenhunger und erste Regression. Interner Arbeitsstand.
- 735944d0298ea · C, Licht, Kapellenrand, Zielanzeige, Sprint und Rücksetzen bei Gebietswechsel.
- f76ddaabe3ce1 · D, identisches Spielskript mit korrigierter Titellage bei gleichzeitiger Beute. Auslieferungsstand.

Für die Fortsetzung nur D und die zugehörigen Unterlagen verwenden. Die Zwischenstände sind nicht als Kopien im Paket enthalten. Die Testskripte sind Entwicklungswerkzeuge. Sie erwarten unter anderem Node, Playwright, Chromium und eine Arbeitskopie in einer separaten Testumgebung. Für den Spielbetrieb sind sie nicht erforderlich.
