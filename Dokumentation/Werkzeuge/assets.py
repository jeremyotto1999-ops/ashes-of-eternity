import zipfile,io,subprocess,shutil,csv,pathlib
from pathlib import Path
z=zipfile.ZipFile('../inputs/AOE AS 2.zip')
a=zipfile.ZipFile(io.BytesIO(z.read(next(i for i in z.namelist() if 'free-weapons.zip' in i))))
p=Path('game/assets/760');p.mkdir(exist_ok=True,parents=True)
c='Ashes of Eternity · 7600\nWolf, Stag | Quaternius · Animated Animal Pack · CC0 · selected clips, scaled in runtime\n'
for i in ['Wolf','Stag']:shutil.copyfile('src/'+i+'.glb',p/(i+'.glb'))
for q in csv.reader(a.read('dark-fantasy-armory-weapons/CONTENTS.csv').decode().splitlines()):
 if q[0].split('/')[-1] in ('staff_mage','staff_forest','iron_halberd','iron_battleaxe','staff_necromancer','shield_knight','scythe_demon'):
  name=q[0].split('/')[-1]+'.glb';shutil.copyfile('src/'+name,p/name)
  c+=' | '.join([name,*q[-3:],'CC BY 4.0 · scaled and mounted in game'])+'\n'
c+='https://creativecommons.org/licenses/by/4.0/\nhttps://creativecommons.org/publicdomain/zero/1.0/\n'
Path('game/vhal-credits.txt').write_text(next(q for q in open('src/dark-fantasy-characters-free-models.zipCREDITS.txt') if 'overlord:' in q)+'https://creativecommons.org/licenses/by/4.0/ · scaled and re-cut animation intervals\n')
z=zipfile.ZipFile('../inputs/AOE AS7.zip')
a=zipfile.ZipFile(io.BytesIO(z.read('SS_Monster_Growls_Grunts_CC0.zip')))
for j,k in [('04','hound'),('07','hart'),('13','vow')]:
 n=f'SS_Monster_Growls_Grunts_CC0/Monster_Growls_Grunts_{j}.wav'
 src=a.read(n)
 subprocess.run(['ffmpeg','-loglevel','error','-y','-i','pipe:0','-ac','1','-ar','24000','-af','silenceremove=start_periods=1:start_threshold=-49dB,afade=t=out:st=1.15:d=0.25','-t','1.4','-b:a','80k',f'game/audio61/{k}760.mp3'],input=src,check=True)
 c+=f'{k}760.mp3 | {n} · CC0 · shortened, mono, encoded to MP3\n'
(p/'CREDITS.txt').write_text(c)
