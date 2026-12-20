import hashlib, json
from pathlib import Path
d=Path(__file__).resolve().parents[1]
m=json.loads((d/'Manifest_SHA256_0011.json').read_text(encoding='utf8'))
bad=[n for n,h in m['Endstand'].items() if not (d.parent/n).is_file() or hashlib.sha256((d.parent/n).read_bytes()).hexdigest()!=h]
print('Fehlend oder abweichend',bad)
print('Nicht mehr benötigt, noch vorhanden',[n for n in m['Entfallen'] if (d.parent/n).exists()])
if bad: raise SystemExit(1)
print(len(m['Endstand']),'Spieldateien stimmen mit Build 8000 überein.')
