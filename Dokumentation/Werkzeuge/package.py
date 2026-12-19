from pathlib import Path
import zipfile,hashlib,shutil,json
d=Path('D');g=Path('game')
manifest=json.loads((d/'Manifest_SHA256_0008.json').read_text())
for name in 'audit.py make.py check.sh inventory.py package.py perf.js fauna.js level.js level.css speed.cjs raw.cjs tests.js extended.cjs extended.js zoo.cjs touch.cjs integration.cjs menu.cjs measure.cjs bench.cjs qa750.cjs qa_logic750.cjs rig.js'.split():shutil.copy(name,d/'Werkzeuge'/name)
for name in 'diff.json logic.json old2.log touch2.log menu2.log bench.log finalQA.log integration.log raw.log measure.log menu667.jpg menu896.jpg'.split():shutil.copy(name,d/'QA'/name)
for delta in [True,False]:
 fn=Path('out')/('AOE_Ergaenzung_0008_v0.77.0_RC.zip' if delta else 'AOE_v0.77.0_Spuren_im_Hain_RC.zip')
 entries=manifest['Spielupdate' if delta else 'Endstand']
 prefix='Spielupdate/' if delta else ''
 with zipfile.ZipFile(fn,'w',8,compresslevel=3,allowZip64=True) as a:
  for f in entries:a.write(g/f,prefix+f)
  for f in d.rglob('*'):
   if f.is_file():a.write(f,'Dokumentation/'+str(f.relative_to(d)))
 with zipfile.ZipFile(fn) as a:
  assert len(a.namelist())==len(set(a.namelist()))
  mapping=manifest['Basisdateien'].copy() if delta else {}
  for f in a.namelist():
   b=a.read(f)
   if f.startswith('Dokumentation/'):assert b==(d/f.split('/',1)[1]).read_bytes()
   else:mapping[f[len(prefix):]]=hashlib.sha256(b).hexdigest()
  assert mapping==manifest['Endstand']
 print('verified',fn,fn.stat().st_size,hashlib.sha256(fn.read_bytes()).hexdigest(),flush=True)
