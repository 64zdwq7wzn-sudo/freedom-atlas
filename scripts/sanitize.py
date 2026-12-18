"""Build a separate distribution copy. Never copy the source search index."""
import re,glob,json,os,shutil,csv,collections
R='../raw/private/'
D='data/public/'
os.makedirs(D+'states',exist_ok=True)
shutil.copytree(R+'map',D+'map',dirs_exist_ok=True)
for f in ['events','districts','summary']:shutil.copy(R+f+'.json',D)
report=csv.writer(open('evidence/field-review.csv','w'));report.writerow(['id','field','action'])
def save(f,v):json.dump(v,open(D+f,'w'),ensure_ascii=False,separators=(',',':'))
def stop(x):
 return re.split(r'''(?i)\b(?:he|she|they|his|who|her|their|daughter|husband|parents|father|mother|son|and a|and an|and the|and connected|and belonging|and took|and participated|and had|involved|was|were|did|took|together|became|joined|fought|came|died|killed|actively|participated|associated|underwent|member|offered|led|belonged|working|worked|born|during|against|arrested|at the|having|along with|engaged|served|a resident|a student|played|partook|activist|movement|freedom|in the year|then a|at an|known as|aged|rebel|martyr|the atrocities|the son|the daughter|peasant|professi\w*|by caste|a follower|s/o|w/o|d/o|resident of|had|according|inspired|enrolled|one of|till|attended|educated|a soldier|sentenced|supported|struggle|instigated|protested|executed|congress|uprising|revolutionary|volunteer|activ\w*|arrest\w*|organis\w*|agitation|protest\w*|sacrificed|popularly|imprison\w*|struck|suffered|resisted|looted|charged|satyagraha|belonging|revolt|employed|rebelled|veteran)\b|;|[“”]|\d{4}|(?<=[a-z]{6})\.\s''',x,1)[0].rstrip(' ,;-')
idx=[]
def safe(x):
 for k in ('father','place_as_written','old_district'):
  v=x.get(k)
  if not v:continue
  a=stop(v)
  if k!='father' and re.search(r'\b(?:ardent|army|aroused|away|become|beedi|bidi|boy|but|community|coolie|cousin|cultivator|domestic|driver|early|editor|factory|family|farmer|fourth|group|head|independent|inhabitants|joining|leader|left|lost|loyal|man|married|mazdur|merchant|mill|millworker|occupation|officer|participant|passed|petty|primary|religious|royal|ruler|ruling|school|servant|service|seven|seventh|speech|standard|studied|subject|tailor|teacher|teenager|tenant|tenantcultivator|that|there|trade|tribal|tribe|truck|well|went|whose|worker|years)\b',a):
   a=''
  if k=='father' and re.search(r'\b(?:clan|from|hailed|uncle)\b',a):a='' 
  if k=='father':
   a=re.split(r',|(?<=[a-z])\.|\(|:|\b(?:a|an|of|the|in|at|by|and later)\b',a)[0].strip()
   if len(a)>48 or len(a.split())>7 or re.search(r'\d|[^\w\s’\'./-]',a):a=''
  elif len(a)>125 or (k=='old_district' and len(a)>56):a=''
  a=re.sub(r'[, ]+\b(and|in|with|to|a|for|the|of|on|as)$','',a).strip(' ,')
  if v!=a:report.writerow([x['id'],k,'prefix' if a else 'withheld'])
  x[k]=a or None
 idx.append(dict(id=x['id'],n=x['name'],a=x['alt_names'],d=x['district'],s=x.get('province') or x.get('state'),c=x['country'],f=x['father']))
 return x
for path in sorted(glob.glob(R+'states/*.json')):
 g=json.load(open(path));g['people']=list(map(safe,g['people']));save(path[len(R):],g)
pl=json.load(open(R+'province_lists.json'))
for k in pl:pl[k]=list(map(safe,pl[k]))
save('province_lists.json',pl);save('search.json',idx)
print(len(idx))
