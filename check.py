# Run from the app folder: python tools/check.py
import csv,json,glob,os,re,sys
bad=[]
rows={r['id']:r for r in csv.DictReader(open('data/content.csv',encoding='utf-8'))}
J={'head'}|{s+j for s in ('l_','r_') for j in ('sh','el','wr','hip','kn','an')}
moves={}
for f in glob.glob('exercises/*.json'):
    try:
        e=json.load(open(f,encoding='utf-8'));i=e['id'];moves[i]=e
        if os.path.basename(f)!=i+'.json': bad.append(f+': file name and id differ')
        if e['view'] not in ('side','front','top'): bad.append(i+': wrong view')
        if any(set(k['joints'])!=J for k in e['keys']): bad.append(i+': joints do not match the contract')
    except Exception as x: bad.append(f+': '+repr(x))
for i,r in rows.items():
    if r['status']=='approved' and not (r['approved_by'] and r['approved_on']): bad.append(i+': approved without physio and date')
    if r['status']=='approved' and i not in moves: bad.append(i+': approved but no animation')
for f in re.findall(r'"([\w./-]+\.(?:js|html|json))"',open('sw.js').read()):
    if not os.path.exists(f): bad.append('sw.js lists a missing file: '+f)
print('Words:',len(rows),' Animations:',len(moves),' Matched:',len(set(rows)&set(moves)))
print('\n'.join(bad) or 'ALL GOOD');sys.exit(bool(bad))
