from pathlib import Path
import csv,hashlib,json,shutil,collections
h=lambda b:hashlib.sha256(b).hexdigest()
g=Path('game');p=Path('base/Dokumentation');d=Path('D')
def out(k,o):(d/k).write_text(json.dumps(o,indent=2,ensure_ascii=False))
m=json.loads((g/'ASSET_MANIFEST.json').read_text())
for n in ['Deer','Fox']:
 m['models'][n+'.glb']='assets/760/'+n+'.glb'
(g/'ASSET_MANIFEST.json').write_text(json.dumps(m,indent=2,ensure_ascii=False)+'\n')
refs=list(m['models'].values())+[x for a in m['audio'].values() for x in a]
print('references',len(refs),[k for k in refs if not (g/k).is_file()][:8])
(g/'CREDITS_v0770.md').write_text('''# Spuren im Hain · 7700
Deer.glb und Fox.glb aus Animated Animal Pack von Quaternius. Quelle AOE AS5.zip / Animated Animal Pack-glb.zip. CC0 1.0 gemäß Projektinventar 0003 und 0007. https://creativecommons.org/publicdomain/zero/1.0/
Unveränderte Dateien, Größe und Animationen zur Laufzeit gewählt. Wolf und Stag bleiben aus Build 7600, siehe assets/760/CREDITS.txt. Rascheln und Zweig aus der bestehenden Audiothek. Alle früheren Quellenangaben gelten weiter. Die im ursprünglichen ASSET_MANIFEST.json unter private_test_only aufgeführten Dateien nur für private Tests verwenden.
''')
(g/'00_START_v0770.md').write_text((Path('base')/'00_START_v0760.md').read_text().replace('Die verstummte Wacht','Spuren im Hain').replace('0.76.0','0.77.0').replace('Build 7600','Build 7700').replace('0007','0008').replace('Dies ist die aktuelle Anleitung.', 'Für den privaten Playtest. 00_START_v0760.md ist historisch.'))
(g/'00_START_v0760.md').write_text('Historische Anleitung 7600. Für Build 7700 bitte 00_START_v0770.md öffnen.\n\n'+Path('base/00_START_v0760.md').read_text())
(g/'START_WINDOWS.cmd').write_bytes(Path('base/START_WINDOWS.cmd').read_bytes().replace(b'v0760',b'v0770'))
rows=list(csv.DictReader(next(p.glob('*.csv')).open(encoding='utf-8-sig'),delimiter=';'))
for n in ['Deer','Fox']:
 f=g/'assets/760'/(n+'.glb');r=next(r for r in rows if r['sha256']==h(f.read_bytes()) and 'AOE AS5' in r['pfad'])
 print(r['name'],r['status'])
 r.update(status='Bereits im Spiel integriert',nachweis='7700 · '+str(f.relative_to(g))+' · SHA-256 identisch',details=r['details']+' | Laufzeitmodell, friedliches Wild, fünf Clips aktiv. Unveränderte Quelldatei.')
with (d/'AOE_Asset-Inventar_v0.77.0.csv').open('w',encoding='utf-8-sig',newline='') as f:
 w=csv.DictWriter(f,fieldnames=rows[0].keys(),delimiter=';');w.writeheader();w.writerows(rows)
out('Inventar_Statistik.json',dict(Zeilen=len(rows),Kategorien=collections.Counter(r['status'] for r in rows),ManifestReferenzen=len(refs),Fehlende=[k for k in refs if not (g/k).is_file()]))
M=json.loads((p/'Manifest_SHA256_0007.json').read_text())['Endstand']
N={f.relative_to(g).as_posix():h(f.read_bytes()) for f in sorted(g.rglob('*')) if f.is_file() and 'Dokumentation' not in f.parts}
delta={k:v for k,v in N.items() if M.get(k)!=v}
assert not M.keys()-N.keys()
print(len(M),len(N),list(delta))
out('Manifest_SHA256_0008.json',dict(Basisarchiv='70217997ec0301a008263485e3ddeae66ad1741c1e0dfc9ae35a4ec3d5f962b8',Basisdateien=M,Endstand=N,Spielupdate=delta))
for n in ['Lore_Bible_v1.1_Originalseite.md','Quest_Die_letzte_Ueberfahrt.md']:shutil.copy(p/n,d/n)
q=d/'Quest_Die_letzte_Ueberfahrt.md'
q.write_text(q.read_text().replace('Ausweichen der letzten.', 'Ausweichen und Pause schließen ohne Auswahl. Escape oder × schließen ebenfalls ohne Auswahl. Bereits bestätigte Schritte bleiben erhalten.'))
for f in ['jorin','combat','wildlife','level','final']:print(f,h(Path(f+'.html').read_bytes())[:13])
