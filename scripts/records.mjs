import fs from "node:fs";
export const read = (path) =>
  JSON.parse(fs.readFileSync("data/" + path + ".json", "utf8"));
export const districts = read("public/districts"),
  summary = read("public/summary"),
  events = read("public/events"),
  provinces = read("public/province_lists"),
  india = read("public/map/districts-india.topo");
export const region = (d) =>
  d.state || (d.country === "PK" ? "Pakistan" : "Bangladesh");
export const slug = (s) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
export const placed = fs
  .readdirSync("data/public/states")
  .filter((f) => f.endsWith(".json"))
  .flatMap((f) => read("public/states/" + f.slice(0, -5)).people);
export const listed = Object.values(provinces).flat(),
  people = placed.concat(listed);
export const foreign = ["pakistan", "bangladesh"].flatMap(
  (s) => read("geo/" + s).features,
);
export const points = districts
  .filter(
    (d) =>
      d.country !== "IN" && !foreign.some((f) => f.properties.key === d.key),
  )
  .map((d) => {
    const coords = placed.filter((p) => p.district_key === d.key);
    const p = coords.sort(
      (a, b) =>
        coords.filter((x) => x.lat === b.lat && x.lon === b.lon).length -
        coords.filter((x) => x.lat === a.lat && x.lon === a.lon).length,
    )[0];
    return {
      type: "Feature",
      properties: { key: d.key, state: region(d), name: d.name },
      geometry: { type: "Point", coordinates: [p.lon, p.lat] },
    };
  });
