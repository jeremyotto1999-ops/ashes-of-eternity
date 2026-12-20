from pathlib import Path
import struct,json,urllib.parse
root=Path(__file__).resolve().parents[2]
files={str(p.relative_to(root)) for p in root.rglob('*') if p.is_file() and 'Dokumentation' not in p.parts}
refs=0
for name in sorted(files):
 if not name.lower().endswith(('.glb','.gltf')):continue
 path=root/name;b=path.read_bytes()
 if name.endswith('.gltf'):q=json.loads(b)
 else:
  assert struct.unpack_from('<4sII',b)==(b'glTF',2,len(b)),name
  q=json.loads(b[20:20+struct.unpack_from('<I',b,12)[0]])
 for item in q.get('buffers',[])+q.get('images',[]):
  u=item.get('uri','')
  if u and not u.startswith('data:'):
   ref=str((path.parent/urllib.parse.unquote(u)).resolve().relative_to(root))
   assert ref in files,ref
   refs+=1
 if path.stem in ('Stag','Wolf','Deer','Fox'):
  print(name,len(q.get('materials',[])),len(q.get('images',[])),[m.get('pbrMetallicRoughness',{}).get('baseColorFactor') for m in q.get('materials',[])][:3])
print(sum(n.endswith('.glb') for n in files),'GLB',refs,'externe Bild-/Pufferverweise')
def paths(o):
 if isinstance(o,str):yield o
 elif isinstance(o,dict):
  for v in o.values():yield from paths(v)
 elif isinstance(o,list):
  for v in o:yield from paths(v)
manifest=list(paths(json.loads((root/'ASSET_MANIFEST.json').read_text())))
for path in manifest:assert path.removeprefix('./') in files,path
print(len(manifest),'Manifestpfade vorhanden')
