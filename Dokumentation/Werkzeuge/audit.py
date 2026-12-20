from pathlib import Path
import json,csv,hashlib,re,collections
d=Path('base/Dokumentation')
rows=list(csv.DictReader(next(d.glob('*.csv')).open(encoding='utf-8-sig'),delimiter=';'))
if __name__=='__main__':
 h=lambda b:hashlib.sha256(b).hexdigest()
 m=json.loads(next(d.glob('Manifest*')).read_text())['Endstand']
 print('verified',len(m),all(h((Path('base')/k).read_bytes())==v for k,v in m.items()))
 print(len(rows),collections.Counter(r['status'] for r in rows))
 print([(a,b) for a,b in collections.Counter(r['pfad'].split('!')[0] for r in rows).most_common(27)])
 print(collections.Counter(r['pfad'].split('!')[1].lstrip('/') if '!' in r['pfad'] else r['pfad'].split('/')[0] for r in rows if r['format'].lower() in ('.glb','.fbx','.gltf')).most_common(38))
 Path('old.mjs').write_text(re.search(r'<script type="module">(.*?)</script>',Path('base/index.html').read_text(),re.S)[1])
