import json,sys
for s in open(sys.argv[1]):
 if s.startswith('RESULTS '):
  q=json.loads(s[8:])['results'];print(len(q),[t for t in q if not t[1]])
 if s.startswith('extended '):
  d=json.loads(s[9:]);print([r[:6] for r in d['birds']],d['stages'],d['rest'],d['pending'],d['seals']);print('paths',sum(r[1] for r in d['walk']),[r for r in d['walk'] if r[2]],'dead',len(d['death']),[r for r in d['death']if not r[2]])
