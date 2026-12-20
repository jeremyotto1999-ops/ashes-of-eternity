import subprocess,pathlib,numpy as np,glob,concurrent.futures as c,json
d={a[1][:14]:a[0].split('/')[-1] for f in glob.glob('audit/*.json') for a in json.load(open(f))}
def info(p):
 a=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',str(p),'-ac','1','-ar','11025','-f','f32le','-'],capture_output=True).stdout,dtype='float32')
 if len(a)==0:return [p.name,'decode error']
 return [p.name,d.get(p.stem,p.name),round(len(a)/11025,3),float(np.abs(a).max()),float(np.mean(a*a)**.5)]
with c.ThreadPoolExecutor(4) as q:
 arr=list(q.map(info,sorted(pathlib.Path('sounds').glob('*'))));json.dump(arr,open('soundscan.json','w'));print(len(arr),sum(len(v)<3 for v in arr))
