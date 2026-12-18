"""Optional independent text-overlap check. Reads local volumes only, prints counts and record IDs."""
import json,glob,collections,subprocess,re,sys,os
D=sys.argv[1] if len(sys.argv)>1 else '../upload'
files=glob.glob(D+'/Martyrs_Vol*pdf')+glob.glob(D+'/Volume 5*pdf')
assert len(files)==7
ps=sum([json.load(open(f))['people'] for f in glob.glob('data/public/states/*.json')],[])+sum(json.load(open('data/public/province_lists.json')).values(),[])
def words(s):return re.findall(r'[a-z0-9]+',s.lower())
def grams(s,n=16):
 w=words(s)
 for i in range(len(w)-n+1):yield tuple(w[i:i+n])
candidates=collections.defaultdict(list)
for p in ps:
 for field in ['father','place_as_written','old_district','name','unit','rank']:
  for g in grams(p.get(field) or ''):candidates[g].append((p['id'],field))
print('Records',len(ps),'unique 16-word field windows',len(candidates))
hits=set()
for f in files:
 s=subprocess.check_output(['pdftotext','-raw',f,'-']).decode()
 for g in grams(s):
  if g in candidates:hits.update(candidates[g])
print('Verbatim matches for manual review, including addresses',sorted(hits))
