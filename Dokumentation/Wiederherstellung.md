# Wiederherstellung 0010

Vollpaket 7900 direkt in einen leeren Ordner entpacken. Alternativ die unveränderte Vollversion AOE_v0.78.0_Blut_und_Geluebde_RC.zip verwenden. SHA-256 des Ausgangsarchivs

    920eefa484a013121ae117629af3b4756660161e8b2b76a10ad5212950865976

1. 7800 in einen neuen Ordner entpacken und den alten Ordner Dokumentation zur Seite legen. Das Originalarchiv unverändert behalten.
2. Aus der Ergänzung den **Inhalt** von Spielupdate in den neuen Spielstamm kopieren. Das Überschreiben der geänderten Dateien nur in dieser Kopie zulassen. Keine Spieldatei entfällt.
3. Die neue Dokumentation daneben einfügen. Im Spielstamm mit Python 3 prüfen.

    python Dokumentation/Werkzeuge/verify.py

Sollwert sind 426 Dateien. Das Manifest enthält Basisdateien, geänderte und neue Pfade und den Endstand. Die Hashwerte betreffen die Spielverteilung einschließlich der Startdateien und Credits. Die Dokumentation liegt separat im ZIP. Weder der alte Quellbestand noch Videos oder persönliche Spielstände sind nochmals eingepackt.
