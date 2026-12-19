from pathlib import Path
import csv,hashlib,json,zipfile,collections,struct,io,re
p=Path('base/Dokumentation')
h=lambda b:hashlib.sha256(b).hexdigest()
M=json.loads(next(p.glob('Manifest*')).read_text())['Endstand']
print(len(M),all(h((Path('base')/k).read_bytes())==v for k,v in M.items()))
s=Path('base/index.html').read_text()
Path('old.mjs').write_text(re.search(r'<script type="module">(.*?)</script>',s,re.S)[1])
rows=list(csv.DictReader(next(p.glob('*.csv')).open(encoding='utf-8-sig'),delimiter=';'))
print(len(rows),collections.Counter(r['status'] for r in rows))
for r in rows:
 if re.search('^(Deer|Wolf|Stag|Rabbit|Fox).glb$',r['name'],re.I):print(r['pfad'],r['lizenz'])
with zipfile.ZipFile('backup/AOE AS5.zip') as z:
 for n in z.namelist():
  if 'glb.zip' in n.lower():
   with zipfile.ZipFile(io.BytesIO(z.read(n))) as a:
    for m in a.namelist():
     if m.split('/')[-1] in ['Deer.glb','Wolf.glb','Stag.glb','Rabbit.glb','Fox.glb']:
      b=a.read(m);print(m,len(b),h(b) in {r['sha256'] for r in rows},[c['name'] for c in json.loads(b[20:20+struct.unpack_from('<I',b,12)[0]])['animations']]);Path(m.split('/')[-1]).write_bytes(b)
