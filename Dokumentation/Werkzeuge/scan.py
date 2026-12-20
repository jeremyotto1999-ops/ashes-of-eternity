from audit import *
M=json.load(open('D/Manifest_SHA256_0009.json'))['Endstand']
s=open('game/index.html').read()
a=set(q.removeprefix('./') for q in re.findall(r"""['"`]{1}((?:\./)?[\w/ .()\-]+\.(?:png|webp|jpg|jpeg|glb|gltf|bin|js|mp3|wav|woff2|ogg|ttf))['"`]""",s,re.I))
print('literal',len(a),[q for q in sorted(a-M.keys()) if not any(k.endswith('/'+q) for k in M)])
import urllib.parse as u
q=[]
for k in M:
 if k.endswith('.gltf'):
  b=json.load(open('game/'+k))
  for g in b.get('buffers',[])+b.get('images',[]):
   if 'uri' in g and not g['uri'].startswith('data:'):q.append(str(Path(k).parent/u.unquote(g['uri'])))
print('gltf',len(q),set(q)-M.keys())
import struct
for k in M:
 if k.endswith('.glb'):
  data=open('game/'+k,'rb').read()
  sig,v,n=struct.unpack('<4sII',data[:12])
  assert sig==b'glTF' and n==len(data) and v==2,k
  size=struct.unpack('<I',data[12:16])[0]
  j=json.loads(data[20:20+size])
print('glb',len([k for k in M if k.endswith('.glb')]))
