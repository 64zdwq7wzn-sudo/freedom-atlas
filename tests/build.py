import glob,os,json,re,collections,html,gzip
from pathlib import Path
D=Path('dist')
ds=json.load(open('data/public/districts.json'))
ids=json.load(open('data/public/search.json'))
assert {x['key'] for x in ds}=={f.name for f in (D/'district').iterdir()}
assert {x['id'] for x in ids}=={f.name for f in (D/'person').iterdir()}
filelist=list(D.rglob('*.html'));links=set(); missing=[]; match=collections.Counter()
for f in filelist:
 text=f.read_text()
 assert 'property="og:title"' in text and 'property="og:image"' in text
 for link in re.findall(r'(?:src|href)="(/[^"]*)"',text):links.add(html.unescape(link).split('?')[0])
 assert not re.search(r'\b(lorem|TODO|placeholder|text_private|entry_text)\b',text,re.I),str(f)
for l in links:
 if not Path('dist'+l+('index.html' if l.endswith('/') else '')).exists():missing.append(l)
print(len(filelist),'HTML files,',len(links),'distinct internal links, missing:',missing[:15])
assert not missing
for f in D.rglob('*'):
 if not f.is_file():continue
 assert f.suffix not in ('.pdf','.txt','.md','.zip','.py')
 if f.suffix in ('.html','.js','.css','.json'):
  s=f.read_text()
  assert 'text_private' not in s and 'entry_text' not in s and 'text_raw' not in s
  for phrase in ['his early education at home','the atrocities of the Mewar police','The people of Yorav','Judl. Deptt (Delhi Div)','the frenzied communal rioters']:
   assert phrase not in s
  match.update(re.findall(r'\b(?:lorem|TODO|placeholder)\b',s,re.I))
print('Build word scan including native input attribute and CSS selectors',dict(match))
print('Images',len(list((D/'share').glob('*.png'))))
size=sum(len(gzip.compress(f.read_bytes())) for f in (D/'assets').glob('*.js'));print('JS gzip bytes',size);assert size<300000
