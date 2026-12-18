from shapely import union_all,orient_polygons
from shapely.geometry import shape,mapping,MultiPolygon
import json
def load(f):return [shape(i['geometry']).buffer(0) for i in json.load(open(f+'.json'))['features']]
ind=union_all(load('../raw/india'))
pk=union_all(load('data/geo/pakistan'))
bd=union_all(load('data/geo/bangladesh'))
geo=union_all([ind,pk,bd])
# Close sub-district boundary seams for the overview background only.
land=MultiPolygon([g if g.area<.01 else type(g)(g.exterior) for g in geo.geoms if g.area>.00001]).buffer(0)
border=ind.boundary.intersection(pk.union(bd).buffer(.105))
json.dump({'land':mapping(orient_polygons(land.simplify(.007),exterior_cw=True)),'border':mapping(border.simplify(.004))},open('data/geo/base.json','w'),separators=(',',':'))
