"""Run optionally from repository root with original files in ../raw. Rebuild India using scripts/india.mjs first."""
from shapely.geometry import shape,mapping,Point,Polygon,MultiPolygon
from shapely import make_valid,union_all,prepare,orient_polygons,coverage_simplify
import json,glob,csv,collections,os
R='../raw/'
def load(f):return json.load(open(R+f))
def polygons(g):
 if g.geom_type=='Polygon':return [g] if not g.is_empty else []
 return sum([polygons(x) for x in getattr(g,'geoms',[])],[])
def clean(g):return g if g.is_valid and g.geom_type in ("Polygon","MultiPolygon") else g.buffer(0)
india=union_all([clean(shape(f['geometry'])) for f in load('india.json')['features']])
prepare(india)
for n,p in [('Gilgit',(74.3,35.92)),('Mirpur',(73.75,33.15)),('Muzaffarabad',(73.47,34.37)),('Shaksgam',(76.41987,36.11126)),('Aksai Chin',(79.25,35.1))]:print(n,india.covers(Point(*p)),flush=True)
alias={'Shekhupura':'Sheikhpura','Karachi South':'Karachi','Musa Khel':'Musakhel','Harīpur':'Haripur','Lower Kohistan':'Kohistan','Malakand Protected Area':'Malakand','Qila Abdullah':'Qilla Abdullah','Chapai Nababganj':'Nawabganj','Brahmanbaria':'Brahamanbaria','Kishoregonj':'Kishoreganj','Cumilla':'Comilla'}
coarse={'Karachi South','Lower Kohistan'}
out=csv.writer(open('data/crosswalk_pk_bd.csv','w'));out.writerow(['key','district','shapeName','status'])
log=csv.writer(open('evidence/coordinates.csv','w'));log.writerow(['ID','key','expected','containing_shape','result'])
stats={}
for code,name in [('PAK','pakistan'),('BGD','bangladesh')]:
 shapes={f['properties']['shapeName']:clean(shape(f['geometry'])) for f in load('geoBoundaries-'+code+'-ADM2.geojson')['features']}
 people=load('private/states/'+name+'.json')['people']
 mapping_key={};keys={};stats[code]=collections.Counter()
 for x in load('private/districts.json'):
  if x['country']!=people[0]['country']:continue
  d=x['name'].removesuffix(' District')
  a=alias.get(d,d);status='unmatched' if a not in shapes else 'broader' if d in coarse else 'matched'
  out.writerow([x['key'],x['name'],a if a in shapes else '',status]);keys[x['key']]=a
  if status=='matched':mapping_key[a]=x['key']
  else:print(x['key'],status)
 for g in shapes.values():prepare(g)
 for x in people:
  p=Point(x['lon'],x['lat']);a=keys[x['district_key']];hits=[n for n,g in shapes.items() if g.covers(p)]
  status='India overlap' if india.covers(p) else 'outside' if not hits else 'unmatched' if a not in shapes else 'different district' if a not in hits else 'broader' if a not in mapping_key else 'match'
  stats[code][status]+=1
  log.writerow([x['id'],x['district_key'],a,'|'.join(hits),status])
 print(code,stats[code],flush=True)
 geos=list(shapes.values())
 if code=='BGD': geos=coverage_simplify(geos,0.006)
 fs=[]
 for n,g in zip(shapes,geos):
  if n in ['Shigar','Azad Kashmir','Diamer','Ghizer','Hunza','Gilgit','Nagar','Astore','Kharmang','Skardu','Ghanche']:continue
  g=clean(g.difference(india))
  if g.is_empty: continue
  fs.append(dict(type='Feature',properties=dict(name=n,key=mapping_key.get(n),state=name.title()),geometry=mapping(orient_polygons(g,exterior_cw=True))))
 json.dump(dict(type='FeatureCollection',features=fs),open('data/geo/'+name+'.json','w'),separators=(',',':'))
json.dump(stats,open('evidence/geo.json','w'),indent=2)
