from pathlib import Path
import zipfile,hashlib,shutil,json
d=Path('D');g=Path('game')
manifest=json.loads((d/'Manifest_SHA256_0009.json').read_text())
for name in 'audit.py make.py slots.js style.css blood.js places.js sites.js visibility.js split.py optimize.cjs inventory.py scan.py package.py speed.cjs raw.cjs frames.cjs tests.js extended.cjs extended.js zoo.cjs touch.cjs integration.cjs menu.cjs rig.js core.cjs cast-test.js more.cjs confirm.cjs visual.cjs'.split():shutil.copy(name,d/'Werkzeuge'/name)
for name in 'meshes.json before.log after.log scan.log confirm.log lastcore.log menu.log finalQA.log integration.log raw.log raw2.log visual3.log play.jpg select.jpg small.jpg'.split():shutil.copy(name,d/'QA'/name)
for delta in [True,False]:
 fn=Path('out')/('AOE_Ergaenzung_0009_v0.78.0_RC.zip' if delta else 'AOE_v0.78.0_Blut_und_Geluebde_RC.zip')
 entries=manifest['Spielupdate' if delta else 'Endstand']
 prefix='Spielupdate/' if delta else ''
 with zipfile.ZipFile(fn,'w',8,compresslevel=3,allowZip64=True) as a:
  for f in entries:a.write(g/f,prefix+f)
  for f in d.rglob('*'):
   if f.is_file():a.write(f,'Dokumentation/'+str(f.relative_to(d)))
 with zipfile.ZipFile(fn) as a:
  assert len(a.namelist())==len(set(a.namelist()))
  mapping=manifest['Basisdateien'].copy() if delta else {}
  if delta:
   for q in manifest['Entfallen']:mapping.pop(q)
  for f in a.namelist():
   b=a.read(f)
   if f.startswith('Dokumentation/'):assert b==(d/f.split('/',1)[1]).read_bytes()
   else:mapping[f[len(prefix):]]=hashlib.sha256(b).hexdigest()
  assert mapping==manifest['Endstand']
 print('verified',fn,fn.stat().st_size,hashlib.sha256(fn.read_bytes()).hexdigest(),flush=True)
