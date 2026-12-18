import fs from "node:fs";
import { feature } from "topojson-client";
let t = JSON.parse(
  fs.readFileSync("data/public/map/districts-india.topo.json"),
);
fs.writeFileSync(
  "../raw/india.json",
  JSON.stringify(feature(t, t.objects.districts)),
);
