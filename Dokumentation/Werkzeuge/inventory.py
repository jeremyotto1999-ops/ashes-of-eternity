from audit import *
import shutil
g=Path('game');p=d;d=Path('D');h=lambda v:hashlib.sha256(v).hexdigest()
def out(k,o):(d/k).write_text(json.dumps(o,indent=2,ensure_ascii=False))
m=json.loads(Path('base/ASSET_MANIFEST.json').read_text())
omit=[m['models'].pop(n) for n in m['private_test_only']]
for n in ['780/weglicht','780/staff_magma','worldquality/v0730/models/deadTree']:
 m['models'][Path(n).name+'.glb']='assets/'+n+'.glb'
m['private_test_only']=[]
(g/'ASSET_MANIFEST.json').write_text(json.dumps(m,indent=2,ensure_ascii=False)+'\n')
(g/'START_WINDOWS.cmd').write_bytes(Path('base/START_WINDOWS.cmd').read_bytes().replace(b'v0770',b'v0780'))
refs=list(m['models'].values())+[x for a in m['audio'].values() for x in a]
M=json.loads((p/'Manifest_SHA256_0008.json').read_text())['Endstand']
N={f.relative_to(g).as_posix():h(f.read_bytes()) for f in sorted(g.rglob('*')) if f.is_file() and 'Dokumentation' not in f.parts and f.relative_to(g).as_posix() not in omit}
assert all(k in N for k in refs)
delta={k:v for k,v in N.items() if M.get(k)!=v}
assert M.keys()-N.keys()==set(omit)
s=(g/'index.html').read_text()
assert all(Path(n).name not in s for n in omit)
print(len(M),len(N),list(delta))
out('Manifest_SHA256_0009.json',dict(Basisarchiv='fd0783e8eae3f5e16ed6da9081f964ee4929512fae31ef94c3e1e594ca302960',Basisdateien=M,Endstand=N,Spielupdate=delta,Entfallen=omit))
for n in ['Lore_Bible_v1.1_Originalseite.md','Quest_Die_letzte_Ueberfahrt.md']:shutil.copy(p/n,d/n)
for r in rows:
 if r['sha256']==N['assets/780/staff_magma.glb'] and r['name']=='staff_magma.glb':r.update(status='Bereits im Spiel integriert',nachweis='7800 · assets/780/staff_magma.glb · SHA-256 identisch',lizenz='Helyeouka · CC BY 4.0 · CREDITS_v0780.md')
 if r['name']=='Lantern_Wall.gltf':r.update(status='Bereits im Spiel integriert',nachweis='Quelle für assets/780/weglicht.glb · bearbeiteter Blender-Export',lizenz='Quaternius · CC0')
 if r['name'] in [Path(n).name for n in omit]:r.update(status='Vorhanden, aber noch nicht integriert',nachweis='7800 ausgelassen · privat markiert, nicht für Veröffentlichung freigegeben')
 if r['name']=='ranger-combat.glb':r.update(status='Bereits im Spiel integriert',nachweis='Spielmodell Saren aus früherem Spielbestand. Rechte separat klären.')
for n in ['assets/780/weglicht.glb']:
 rows.append(dict(pfad='Build7800/'+n,name=Path(n).name,format='.glb',bytes=(g/n).stat().st_size,sha256=N[n],typ='Modell/Export',status='Bereits im Spiel integriert',nachweis='Handlaterne Jorin · Blender',details='ohne Halter, Karten bis 512 px',lizenz='Quaternius · CC0'))
with (d/'AOE_Asset-Inventar_v0.78.0.csv').open('w',encoding='utf-8-sig',newline='') as f:
 w=csv.DictWriter(f,fieldnames=rows[0].keys(),delimiter=';');w.writeheader();w.writerows(rows)
out('Inventar_Statistik.json',dict(Zeilen=len(rows),Kategorien=collections.Counter(r['status'] for r in rows),ManifestReferenzen=len(refs),Fehlende=[k for k in refs if k not in N]))
for f in ['core','world','game/index']:print(f,h(Path(f+'.html').read_bytes())[:13])
