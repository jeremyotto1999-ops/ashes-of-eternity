import numpy as np, json,heapq,math,os
from scipy.ndimage import distance_transform_edt
s=open('small').read();d=json.load(open('dump.json'))['updated']
obs=d['obstacles']+json.load(open('before-obstacles.json'))
if os.path.exists('extra.json'):obs+=json.load(open('extra.json'))
r=4; X,Z=np.ogrid[0:321*r,0:100*r];X=X/r;Z=Z/r-50
good=abs(Z)<=np.where((X>=74)&(X<122),12,24)
def smooth(t):
 t=np.clip(t/7,0,1);return t*t*(3-2*t)
for p in json.loads(s.split('const pockets750=')[1].split(';')[0]):
 good|=(p['side']*Z>0)&(abs(Z)<24+p['depth']*smooth(X-p['a'])*smooth(p['b']-X))
for o in obs:
 if o['x'] in [179,215,221,263,269,305] and abs(o['z']) in [6.8,10] and o['w'] in [5.8,2.6]: continue
 if o.get('disabled') or (o['x'],o['z']) in [(47,-34),(288,-34),(65,-29),(106,17),(160,-29),(207,29)]:continue
 w=o['w']/2+o.get('margin',.25)+.12;h=o['d']/2+o.get('margin',.25)+.12
 a,b=o['x'],o['z']+50;good[max(0,math.ceil((a-w)*r)):int((a+w)*r)+1,max(0,math.ceil((b-h)*r)):int((b+h)*r)+1]=False
good[0,:]=False;good[-1,:]=False
ds=distance_transform_edt(good)/r
def to(p):return round(p[0]*r),round((50+p[1])*r)
def fr(p):return [p[0]/r,p[1]/r-50]
def nearest(p):
 x,y=to(p)
 return min(((i,j)for i in range(x-24,x+25) for j in range(y-24,y+25) if ds[i,j]>.48),key=lambda q:math.dist(q,(x,y))+max(0,.84-ds[q])*4)
def seg(a,b):
 if a==b:return [a]
 h=[(0,0,a)];dist={a:0};path={}
 while h:
  _,c,t=heapq.heappop(h)
  if t==b:break
  if c>dist[t]:continue
  for i,j in [(0,1),(0,-1),(1,0),(-1,0),(1,1),(1,-1),(-1,1),(-1,-1)]:
   u=(t[0]+i,t[1]+j)
   if not good[u] or not (good[t[0],u[1]] and good[u[0],t[1]]):continue
   n=c+math.hypot(i,j)*(1+max(0,1.35-ds[u])**2*2.7)
   if n<dist.get(u,1e9):dist[u]=n;path[u]=t;heapq.heappush(h,(n+math.dist(u,b),n,u))
 if b not in path:print("island",fr(a),fr(b));return [a,b]
 arr=[b]
 while arr[-1]!=a:arr.append(path[arr[-1]])
 arr.reverse()
 def clear(a,b,w):
  n=math.ceil(math.dist(a,b)*2)
  return all(ds[round(a[0]+(b[0]-a[0])*k/n),round(a[1]+(b[1]-a[1])*k/n)]>=w for k in range(n+1))
 out=[a];i=0
 while i+1<len(arr):
  w=min(.78,ds[arr[i]],ds[b]);i=next((k for k in range(len(arr)-1,i+1,-1) if clear(arr[i],arr[k],w)),i+1);out.append(arr[i])
 return out
routes=[]
r0=d['routes750']
legacy=json.loads(s.split('const wqBranches730=')[1].split(';')[0])[:8]
r0[5][1]=[[49,36],[48,27],[42,24],[42,13],[48,9],[48,1]]
r0[6][1]=[[41,34],[42,24]]
r0[3][1]=[[36,-31],[40,-26],[46,-27],[51,-26],[57,-31]]
r0[1][1]=[[58,-4],[61,-14],[63,-22],[57,-31],[52,-34],[49,-34]]
r0[4][1]+=[[67,0]]
r0[7][1]=[[76,0],[82,5.5],[94,5.5],[108,5.5],[118,3],[120,0]]
r0[14][1][0]=[221,3]
r0[18][1][0]=[269,4];r0[18][1].insert(1,[269,14]);r0[18][1].insert(2,[280,17])
for i in [0,1,4,8,9,11,12,13,14,15,18]:r0[i][1].insert(0,[r0[i][1][0][0],0])
for i in [8,9,10,11,12,13,14,16,18]:r0[i][1].append([r0[i][1][-1][0],0])
for sector,pts in r0+list(zip([1,1,1,1,3,3,4,4],legacy)):
 ps=list(map(nearest,pts));rr=[ps[0]]
 for a,b in zip(ps,ps[1:]):rr+=seg(a,b)[1:]
 for i in range(len(rr)-3,-1,-1):
  if i+2<len(rr) and math.dist(rr[i],rr[i+2])<max(math.dist(rr[i],rr[i+1]),math.dist(rr[i+2],rr[i+1]))*.62 and len(seg(rr[i],rr[i+2]))<=2:del rr[i+1]
 routes.append([sector,list(map(fr,rr))])
json.dump(routes,open('routes.json','w'),separators=(',',':'))
print('route waypoints',list(map(lambda x:len(x[1]),routes)))
