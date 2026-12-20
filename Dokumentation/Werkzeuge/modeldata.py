from pathlib import Path
import json,struct,shutil
out=Path('rc/assets/800');out.mkdir(exist_ok=True)
for a in Path('baked').glob('*.json'):
 d=json.loads(a.read_text());n=a.stem
 ori=Path('base/assets/790')/a.name;clips=json.loads(ori.read_text())
 for k in ['Consume']+({'strong_knight':['Sword_Regular_A','Sword_Regular_B','Sword_Regular_C'],'paladin':['Sword_Regular_A','Sword_Regular_B','Sword_Regular_C','Shield_OneShot','Sword_Block','Idle_Shield_Loop'],'skeleton_lord':['Sword_Regular_C','Melee_Hook','OverhandThrow'],'cultist_tpose':['OverhandThrow','Idle_Lantern_Loop']}[n]):clips[k]=d[k]
 if n in ['strong_knight','paladin']:clips['Sword_Attack']=clips.pop('Sword_Regular_C')
 if n=='paladin':
  clips['Guard79']=clips.pop('Sword_Block');clips['Reply79']=clips.pop('Shield_OneShot')
 if n=='cultist_tpose':clips['Release80']=clips.pop('OverhandThrow')
 Path('rc/assets/790',a.name).write_text(json.dumps(clips,separators=(',',':')))
# extract selected components from the original multi-building GLB
with open('pool/GothicLikeStructures.glb','rb') as f:
 f.seek(12);size=struct.unpack('<I',f.read(4))[0];f.read(4);j=json.loads(f.read(size));f.read(8);raw=f.read()
items=['Wall_Window_Rose','Wall_Window_G_D','Post_B_6m','Post_B_Cap']
dst=dict(asset={'version':'2.0','copyright':'loafbrr, Gothic-Like Structures (CC0)'},nodes=[],meshes=[],accessors=[],bufferViews=[],materials=[],scene=0,scenes=[{'nodes':list(range(len(items)))}]);buf=bytearray();mapped={}
def mv(typ,i):
 if (typ,i) in mapped:return mapped[typ,i]
 v=j[typ][i].copy()
 if typ=='accessors':v['bufferView']=mv('bufferViews',v['bufferView'])
 if typ=='bufferViews':
  off=v.get('byteOffset',0);v['byteOffset']=len(buf);buf.extend(raw[off:off+v['byteLength']]);buf.extend(bytes((-len(buf))%4))
 if typ=='materials':v.pop('extensions',None);v.pop('alphaMode',None)
 idx=len(dst[typ]);mapped[typ,i]=idx;dst[typ].append(v);return idx
for i,n in enumerate(items):
 o=next(a for a in j['meshes'] if a['name']==n);dst['nodes'].append(dict(name=n,mesh=i));dst['meshes'].append(o)
 for p in o['primitives']:
  p['material']=mv('materials',p['material']);p['indices']=mv('accessors',p['indices']);p['attributes']={k:mv('accessors',v) for k,v in p['attributes'].items() if k in ['POSITION','NORMAL','TEXCOORD_0']}
 acc=dst['accessors'][o['primitives'][0]['attributes']['POSITION']];print(n,acc['min'],acc['max'])
dst['buffers']=[dict(byteLength=len(buf))]
s=json.dumps(dst,separators=(',',':')).encode();s+=b' '*(-len(s)%4)
(out/'choir.glb').write_bytes(struct.pack('<4sIII4s',b'glTF',2,len(s)+len(buf)+28,len(s),b'JSON')+s+struct.pack('<I4s',len(buf),b'BIN\0')+buf)
for n in ('Bell.glb','candles.glb'):shutil.copy('pool/'+n,out/n)
