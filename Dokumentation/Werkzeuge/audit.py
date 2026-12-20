from pathlib import Path
import hashlib,zipfile,io,json,re,struct,csv,collections
from concurrent.futures import ThreadPoolExecutor
r=list(csv.DictReader(open(next(Path('base/Dokumentation').glob('*.csv')),encoding='utf-8-sig'),delimiter=';'))
d=Path('audit');d.mkdir(exist_ok=True)
for path in ('sounds','pool','tex'):Path(path).mkdir(exist_ok=True)
def h(b):return hashlib.sha256(b).hexdigest()
idx={a['sha256'] for a in r}
def handle(f):
 if (d/(f.stem+'.json')).exists():return
 res=[];sig=h(f.read_bytes())
 def walk(arc,p):
  with zipfile.ZipFile(arc) as z:
   for file in z.infolist():
    if file.is_dir():continue
    name=Path(file.filename).name; data=z.read(file);k=h(data)
    path=p+'!/'+file.filename;rec=[path,k,len(data),k in idx];res.append(rec)
    if name.lower().endswith('.zip') and data[:2]==b'PK':walk(io.BytesIO(data),path)
    elif data[:4]==b'glTF':
     a=json.loads(data[20:20+struct.unpack('<I',data[12:16])[0]])
     rec+= [len(a.get('meshes',[])),len(a.get('skins',[])),[j.get('name') for j in a.get('animations',[])]]
     if re.search('UAL.?.Standard|monk|priest|skeleton_lord|bishop|cultist|knight|bell.glb|scroll|robe|paladin',name,re.I):Path('pool',name).write_bytes(data)
    elif re.search(r'\.(?:ogg|mp3|wav|m4a|flac)$',name,re.I):Path('sounds',k[:14]+Path(name).suffix).write_bytes(data)
    elif re.search(r'(rough_linen|rusty_metal).*diff.*jpg',name,re.I):Path('tex',name).write_bytes(data)
 walk(f,f.name)
 (d/(f.stem+'.json')).write_text(json.dumps(res,ensure_ascii=False))
 print(f.name,len(res),sum(t[3] for t in res),'indexArchive',sig in idx,flush=True)
files=[p for p in Path('inputs').glob('*.zip') if p.name.startswith(('AOE AS','Audio','AOE_Backup_02'))]
with ThreadPoolExecutor(3) as e:list(e.map(handle,files))
