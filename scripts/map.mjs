import fs from "node:fs";
import {
  geoConicConformal,
  geoPath,
  geoGraticule,
  group,
  rollups,
  extent,
  range,
} from "d3";
import { merge, feature, neighbors } from "topojson-client";
import { topology } from "topojson-server";
import { presimplify, simplify } from "topojson-simplify";
import {
  districts,
  india,
  placed,
  read,
  points,
  foreign,
  events,
  summary,
  provinces,
  region,
  slug,
  people,
} from "./records.mjs";
const save = (file, data) =>
  fs.writeFileSync("public/" + file + ".json", JSON.stringify(data));
fs.mkdirSync("public/maps", { recursive: true });
const { land, border } = read("geo/base");
const proj = geoConicConformal()
  .rotate([-80, 0])
  .parallels([12, 32])
  .fitExtent(
    [
      [38, 15],
      [922, 735],
    ],
    land,
  );
const path = geoPath(proj).digits(1);
const indiaLand = merge(india, india.objects.districts.geometries);
const stateMap = group(
  india.objects.districts.geometries,
  (d) => d.properties.state,
);
const raw = feature(india, india.objects.districts).features;
const all = raw.concat(foreign),
  adj = neighbors(india.objects.districts.geometries);
const keyed = group(placed, (p) => p.district_key);
const count = (a) =>
  rollups(
    a,
    (d) => d.length,
    (d) => d,
  ).sort((a, b) => b[1] - a[1]);
const rows = districts.map((d, i) => {
  const ps = keyed.get(d.key) || [];
  const x = raw.findIndex((f) => f.properties.key === d.key);
  return {
    ...d,
    state: region(d),
    near: x < 0 ? [] : adj[x].map((a) => raw[a].properties.key),
    moves: count(ps.flatMap((p) => p.movements)),
    years: Object.fromEntries(count(ps.flatMap((p) => [...new Set(p.years)]))),
    decades: Object.fromEntries(
      count(
        ps.flatMap((p) => [
          ...new Set(
            p.years
              .filter((y) => y >= 1857 && y <= 1947)
              .map((y) => Math.floor(y / 10) * 10),
          ),
        ]),
      ),
    ),
  };
});
const states = [];
for (const [state, features] of group(all, (d) => d.properties.state)) {
  const t = stateMap.has(state)
    ? merge(india, stateMap.get(state))
    : { type: "FeatureCollection", features };
  const list = features.concat(
    points.filter((p) => p.properties.state === state),
  );
  const topo = topology(
    { districts: { type: "FeatureCollection", features: list } },
    1e5,
  );
  save("maps/" + slug(state), topo);
  states.push({
    state,
    slug: slug(state),
    center: path.centroid(t),
    bounds: path.bounds(t),
    d: stateMap.has(state) ? path(t) : null,
  });
}
const reduced = simplify(presimplify(india), 0.0012);
const lite = group(
  reduced.objects.districts.geometries,
  (f) => f.properties.state,
);
for (const s of states) if (s.d) s.d = path(merge(reduced, lite.get(s.state)));
const ft = topology(
  { districts: { type: "FeatureCollection", features: foreign } },
  1e5,
);
const light = simplify(presimplify(ft), 0.0006);
const coarse = feature(reduced, reduced.objects.districts).features.concat(
  feature(light, light.objects.districts).features.map((f, i) => {
    const [x, y] = path.centroid(f);
    return x >= 0 && x <= 960 && y >= 0 && y <= 750 ? f : foreign[i];
  }),
  points,
);
const format = (f) => ({
  key: f.properties.key,
  state: f.properties.state,
  name: f.properties.name,
  d: f.geometry.type === "Point" ? null : path(f),
  center: path.centroid(f),
});
const grid = geoGraticule()
  .extent([
    [49, -1],
    [111, 46],
  ])
  .step([5, 5])();
const bars = Object.fromEntries(
  count(placed.flatMap((p) => [...new Set(p.years)])),
);
save("overview", {
  states,
  rows,
  shapes: coarse.map(format),
  proj: { scale: proj.scale(), translate: proj.translate() },
  land: path(land),
  border: path(border),
  india: path(indiaLand),
  grid: path(grid),
  bars,
  events: events.map(({ people, link_pattern, unlink_pattern, ...e }) => ({
    ...e,
    center: proj([e.lon, e.lat]),
    count: people.length,
  })),
  summary,
  provinces: Object.entries(provinces).map(([name, p]) => ({
    name,
    count: p.length,
  })),
  moves: count(people.flatMap((p) => p.movements)),
});
save(
  "lookup",
  people.map((p) => [
    p.id,
    p.name,
    p.district_key,
    p.province || null,
    p.father,
    p.place_as_written,
    p.matched_place,
    p.old_district,
    p.alt_names.join(" ") + (p.id === "P1-II-52-242" ? " Banga Lyallpur" : ""),
  ]),
);
console.log(
  "Bounds",
  path.bounds(land),
  "keys",
  coarse.filter((d) => d.properties.key).length,
);
