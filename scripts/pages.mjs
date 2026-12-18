import fs from "node:fs";
import {
  group,
  geoPath,
  geoConicConformal,
  geoContains,
  scaleThreshold,
  rollups,
} from "d3";
import { feature } from "topojson-client";
import {
  districts,
  india,
  placed,
  listed,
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
import { Resvg } from "@resvg/resvg-js";
const load = (f) => JSON.parse(fs.readFileSync(f));
const o = load("public/overview.json"),
  en = load("i18n/en.json"),
  hi = load("i18n/hi.json"),
  descriptions = load("scripts/descriptions.json");
// Display-only fixes for column splits checked against 1-II, pp. 348–349.
const ranks = {
  PB24: [null, "3rd Guerrilla Regiment"],
  PB25: ["Naik", "Unit 50"],
  PB57: ["Under Officer", null],
  PB58: [null, null],
  PB59: [null, null],
  PB72: ["2nd Lieutenant", null],
  PB74: ["Havildar", "Ipoh Training Centre"],
  PB78: ["Havildar", "Unit 50"],
  PB80: ["Havildar", "1st Guerrilla Regiment"],
};
const service = (p) => ranks[p.id] || [p.rank, p.unit];
const host = (
  process.env.SITE_URL ||
  (process.env.VERCEL_URL ? "https://" + process.env.VERCEL_URL : "")
).replace(/\/$/, "");
const template = fs
  .readFileSync("dist/index.html", "utf8")
  .replace(/<meta property="og:[^>]*>/g, "");
const assets = template.match(
  /<script[^>]*><\/script>\s*<link rel="stylesheet"[^>]*>/,
)[0];
const fmt = (n) => n.toLocaleString("en-US");
const esc = (x) =>
  String(x ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const T = (k) => {
  if (!en[k] || !hi[k]) throw Error(k);
  return `<span class="tr" lang="en">${esc(en[k])}</span><span class="tr" lang="hi">${esc(hi[k])}</span>`;
};
const place = (name) =>
  `<span class="tr" lang="en">Martyrs of ${esc(name)}</span><span class="tr" lang="hi">${esc(name)} के शहीद</span>`;
const url = (type, id) => "/" + type + (id ? "/" + id : "") + "/";
const a = (u, v, c = "") => `<a class="${c}" href="${esc(u)}">${v}</a>`;
const roll = (items) => '<ul class="roll">' + items.join("") + "</ul>";
const item = (u, v, r = "") =>
  `<li>${a(u, '<span class="name">' + v + "</span><small>" + r + "</small>")}</li>`;
const peopleBy = group(placed, (p) => p.district_key),
  index = new Map(people.map((p) => [p.id, p]));
const rows = Object.fromEntries(o.rows.map((d) => [d.key, d]));
const sorted = (arr) =>
  [...arr].sort(
    (a, b) =>
      a.name.localeCompare(b.name) || String(a.id).localeCompare(String(b.id)),
  );
const dr = (d) =>
  item(
    url("district", d.key),
    esc(d.name),
    esc(d.state) + " · " + fmt(d.count),
  );
const pr = (p) =>
  item(
    url("person", p.id),
    esc(p.name),
    esc(p.district || p.province) +
      (p.list_reason
        ? "<br>" +
          T(p.list_reason === "place_not_identified" ? "unknown" : "missing")
        : "") +
      (p.listed_in === "Appendix B"
        ? "<br>" +
          T("appB") +
          " " +
          service(p)
            .map((x) => (x ? esc(x) : T("unavailable")))
            .join(" · ")
        : ""),
  );
const mr = ([m, c]) => item(url("movement", slug(m)), esc(m), fmt(c));
const provItems = (names) =>
  roll(
    names.map((name) =>
      item(url("province", slug(name)), esc(name), fmt(provinces[name].length)),
    ),
  );
const h2 = (k) => "<h2>" + T(k) + "</h2>",
  p = (k) => "<p>" + T(k) + "</p>";
const split = (body, viz) =>
  '<div class="split"><div>' + body + "</div>" + viz + "</div>";
const crumb = (links) =>
  '<div class="crumbs">' +
  [a("/", T("atlas")), ...links].join(" / ") +
  "</div>";
const header =
  '<header><a class="brand" href="/">Freedom Martyrs Atlas</a></header>';
const footer =
  "<footer>" +
  a("/about/", T("info")) +
  "<span>Dictionary of Martyrs · ICHR &amp; Ministry of Culture</span>" +
  a("/search/", T("searchPage")) +
  "</footer>";
const image = (id) => host + "/share/" + id + ".png";
const og = (title, u, id) =>
  `<meta property="og:title" content="${esc(title)}"><meta property="og:type" content="website"><meta property="og:url" content="${host + u}"><meta property="og:image" content="${image(id || "atlas")}"><meta property="og:description" content="Freedom Martyrs Atlas · 1857–1947">`;
let count = 0;
function write(u, title, body, id = "", print = "", cls = "") {
  const f = u === "/404/" ? "dist/404.html" : "dist" + u + "index.html";
  fs.mkdirSync(f.slice(0, f.lastIndexOf("/")), { recursive: true });
  fs.writeFileSync(
    f,
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)} · Freedom Martyrs Atlas</title>${og(title, u, id)}${assets}</head><body class="${cls}"><a class="skip" href="#content">${T("skipContent")}</a>${header}<main class="sheet" id="content">${body}</main>${footer}${print}</body></html>`,
  );
  count++;
}
fs.writeFileSync(
  "dist/index.html",
  template.replace("</head>", og("Freedom Martyrs Atlas", "/") + "</head>"),
);
fs.mkdirSync("dist/timeline", { recursive: true });
fs.writeFileSync(
  "dist/timeline/index.html",
  template.replace("</head>", og("Timeline", "/timeline/") + "</head>"),
);
const shapes = feature(india, india.objects.districts).features.concat(
  foreign,
  points,
);
const keyed = new Map(
  shapes.filter((f) => f.properties.key).map((f) => [f.properties.key, f]),
);
const national = geoConicConformal()
  .rotate([-80, 0])
  .parallels([12, 32])
  .scale(o.proj.scale)
  .translate(o.proj.translate);
const nat = geoPath(national),
  color = scaleThreshold(
    [1, 5, 10, 25, 50, 100],
    [
      "#e0e4e3",
      "#f3dcd0",
      "#eab9a5",
      "#dc8c74",
      "#be5846",
      "#98322e",
      "#611e29",
    ],
  );
const point = (xy, r = 9) =>
  `<circle cx="${xy[0]}" cy="${xy[1]}" r="${r}" fill="#882e2a" stroke="#fff" stroke-width="2"/>`;
const svg = (body, box = "0 0 960 750", cls = "") =>
  `<svg aria-hidden="true" class="${cls}" viewBox="${box}" xmlns="http://www.w3.org/2000/svg">${body}</svg>`;
const figure = (body, caption) =>
  `<figure class="viz">${body}<figcaption>${caption}</figcaption></figure>`;
const districtMap = (d, ps) => {
  const f = keyed.get(d.key);
  let g =
    f.geometry.type === "Point"
      ? {
          type: "FeatureCollection",
          features: shapes.filter((f) => f.properties.state === d.state),
        }
      : f;
  const projection = geoConicConformal()
      .rotate([-80, 0])
      .parallels([12, 32])
      .fitExtent(
        [
          [20, 15],
          [460, 315],
        ],
        g,
      ),
    path = geoPath(projection).digits(1);
  let pts = new Set(),
    dots = "";
  for (const x of ps) {
    if (
      !["town", "village"].includes(x.match_method) ||
      f.geometry.type === "Point" ||
      auditFlags.has(x.id)
    )
      continue;
    const xy = [x.lon, x.lat],
      key = xy.join(",");
    if (pts.has(key) || !geoContains(f, xy)) continue;
    pts.add(key);
    dots += point(projection(xy), 4.5);
  }
  if (f.geometry.type === "Point")
    dots = point(projection(f.geometry.coordinates), 6);
  return figure(
    svg(
      `<path d="${path(g)}" fill="#ced9dc" stroke="#546973" stroke-width="1.1"/>` +
        dots,
      "0 0 480 330",
    ) + `<img class="locator" alt="" src="/loc/${d.key}.svg">`,
    f.geometry.type === "Point"
      ? T("point")
      : pts.size
        ? T("villages") + " · " + pts.size
        : ps.length
          ? T("noHomes")
          : T("mapped"),
  );
};
const base = `<path d="${o.land}" fill="#ccd8da" stroke="#476170" stroke-width="2"/><path d="${o.border}" stroke="#182f3e" stroke-width="2" stroke-dasharray="2 4" fill="none"/>`;
const nationalMap = (xy, cap) =>
  figure(svg(base + point(national(xy), 13)), cap);
const paint = (features, counts, wide = false) => {
  const fc = { type: "FeatureCollection", features };
  const path = wide
    ? nat
    : geoPath(
        geoConicConformal()
          .rotate([-80, 0])
          .parallels([12, 32])
          .fitExtent(
            [
              [15, 15],
              [585, 405],
            ],
            fc,
          ),
      );
  let body = wide ? base : "";
  for (const f of features) {
    const key = f.properties.key,
      n = counts.get(key) || 0;
    if (wide && !n) continue;
    body +=
      f.geometry.type === "Point"
        ? point(path.centroid(f), 6)
        : `<path d="${path.digits(1)(f)}" stroke="white" stroke-width=".6" fill="${color(n)}"/>`;
  }
  if (wide)
    body += `<path d="${o.border}" fill="none" stroke="#182f3e" stroke-width="2" stroke-dasharray="2 4"/>`;
  return figure(svg(body, wide ? "0 0 960 750" : "0 0 600 420"), T("mapKey"));
};
const counts = (ps) =>
  new Map(
    rollups(
      ps.filter((p) => p.district_key),
      (p) => p.length,
      (p) => p.district_key,
    ),
  );
const related = {
  "Punjab (undivided)": [
    "Punjab",
    "Haryana",
    "Chandigarh",
    "Himachal Pradesh",
    "Pakistan",
    "Delhi",
  ],
  Oudh: ["Uttar Pradesh"],
  "North-Western Provinces": ["Uttar Pradesh", "Uttarakhand"],
  "United Provinces": ["Uttar Pradesh", "Uttarakhand"],
  "Bombay Presidency": ["Maharashtra", "Gujarat", "Karnataka", "Pakistan"],
  "Bengal (undivided)": [
    "West Bengal",
    "Bangladesh",
    "Bihar",
    "Odisha",
    "Jharkhand",
  ],
  "Central Provinces and Central India": [
    "Madhya Pradesh",
    "Chhattisgarh",
    "Maharashtra",
  ],
  Rajputana: ["Rajasthan"],
  Sind: ["Pakistan"],
};
const associations = (state) =>
  Object.keys(provinces).filter(
    (k) =>
      k.includes(state) ||
      related[k]?.includes(state) ||
      (state === "West Bengal" && k.startsWith("Bengal,")) ||
      (k.includes("North-East") &&
        [
          "Meghalaya",
          "Mizoram",
          "Tripura",
          "Arunachal Pradesh",
          "Manipur",
          "Nagaland",
          "Sikkim",
        ].includes(state)) ||
      (state === "Jammu and Kashmir" && k.includes("Jammu & Kashmir")),
  );
const states = group(o.rows, (d) => d.state);
const stateLink = (state) => a(url("state", slug(state)), esc(state));
const baseList = (name, arr) => crumb([]) + "<h1>" + T(name) + "</h1>" + arr;
write(
  "/districts/",
  "Districts",
  baseList(
    "districts",
    "<p>" +
      fmt(o.rows.length) +
      " · " +
      a("/provinces/", T("provinces")) +
      "</p>" +
      h2("byState") +
      roll(
        [...states]
          .sort()
          .map(([s, ds]) =>
            item(
              url("state", slug(s)),
              esc(s),
              ds.length + " · " + fmt(ds.reduce((a, d) => a + d.count, 0)),
            ),
          ),
      ) +
      h2("districts") +
      roll(sorted(o.rows).map(dr)),
  ),
);
write(
  "/provinces/",
  "Province lists",
  baseList(
    "provinces",
    "<p>" +
      fmt(listed.length) +
      " · " +
      T("listed") +
      "</p>" +
      provItems(Object.keys(provinces).sort()),
  ),
);
write("/movements/", "Movements", baseList("movements", roll(o.moves.map(mr))));
write(
  "/events/",
  "Events",
  baseList(
    "events",
    roll(events.map((e) => item(url("event", e.id), e.name, e.date))),
  ),
);
for (const [state, ds] of states) {
  const ps = ds.flatMap((d) => peopleBy.get(d.key) || []),
    ms = rollups(
      ps.flatMap((p) => p.movements),
      (m) => m.length,
      (m) => m,
    ).sort((a, b) => b[1] - a[1]);
  const relatedNames = associations(state).filter((p) => p !== state);
  const body =
    crumb([a("/districts/", T("districts"))]) +
    split(
      "<h1>" +
        esc(state) +
        '</h1><p class="lead">' +
        fmt(ps.length) +
        " · " +
        T("placed") +
        "</p><p>" +
        ds.length +
        " · " +
        T("districts") +
        "</p>",
      paint(
        shapes.filter((f) => f.properties.state === state),
        counts(ps),
      ),
    ) +
    h2("districts") +
    roll(sorted(ds).map(dr)) +
    (ms.length ? h2("movements") + roll(ms.map(mr)) : "") +
    h2("missing") +
    (provinces[state]
      ? roll(sorted(provinces[state]).map(pr))
      : "<p>0 · " + T("listed") + "</p>") +
    (relatedNames.length ? h2("related") + provItems(relatedNames) : "");
  write(url("state", slug(state)), state, body);
}
for (const [name, ps] of Object.entries(provinces)) {
  write(
    url("province", slug(name)),
    name,
    crumb([a("/provinces/", T("provinces"))]) +
      "<h1>" +
      esc(name) +
      "</h1>" +
      h2("missing") +
      "<p>" +
      fmt(ps.length) +
      " · " +
      T("listed") +
      "</p>" +
      roll(sorted(ps).map(pr)),
  );
}
for (const e of events) {
  const toll = (k) =>
    a(
      e["killed_" + k + "_url"],
      (e.id === "jallianwala-bagh" && k === "max" ? T("over") + " " : "") +
        e["killed_" + k],
    ) +
    " (" +
    esc(e["killed_" + k + "_source"]) +
    ")";
  write(
    url("event", e.id),
    e.name,
    crumb([a("/events/", T("events"))]) +
      split(
        "<h1>" +
          esc(e.name) +
          '</h1><p class="lead">' +
          e.date +
          '</p><p lang="en">' +
          esc(e.what) +
          "</p>" +
          h2("deaths") +
          "<p>" +
          toll("min") +
          " – " +
          toll("max") +
          "</p>",
        nationalMap(
          [e.lon, e.lat],
          esc(e.place) +
            (e.coords_note === "approximate" ? " · " + T("approx") : ""),
        ),
      ) +
      h2("linked") +
      "<p>" +
      e.people.length +
      "</p>" +
      roll(sorted(e.people.map((id) => index.get(id))).map(pr)),
  );
}
for (const [m, num] of o.moves) {
  const ps = people.filter((p) => p.movements.includes(m)),
    years = [...new Set(ps.flatMap((p) => p.years))].sort();
  const ina = m === "Indian National Army";
  const body =
    crumb([a("/movements/", T("movements"))]) +
    split(
      "<h1>" +
        (ina ? T("ina") : esc(m)) +
        '</h1><p class="lead">' +
        fmt(num) +
        " · " +
        T("linked") +
        '</p><p lang="en">' +
        esc(descriptions[m]) +
        "</p><details><summary>" +
        T("range") +
        "</summary>" +
        years.join(", ") +
        "</details>",
      paint(shapes, counts(ps), true),
    ) +
    (ina
      ? h2("appB") +
        roll(sorted(ps.filter((p) => p.listed_in === "Appendix B")).map(pr))
      : "") +
    h2("roll") +
    roll(
      sorted(ps.filter((p) => !ina || p.listed_in !== "Appendix B")).map(pr),
    );
  write(url("movement", slug(m)), ina ? en.ina : m, body);
  if (ina) write("/ina/", en.ina, body);
}
const auditFlags = new Set(
  fs
    .readFileSync("evidence/coordinates.csv", "utf8")
    .split("\n")
    .filter((s) => s.includes("different district"))
    .map((s) => s.split(",")[0])
    .concat(["P1-II-52-242"]),
);
const catalogue = new Map();
for (const [key, list] of peopleBy) {
  const ps = sorted(list);
  ps.forEach((p, i) => catalogue.set(p.id, [ps[i - 1], ps[i + 1]]));
}
const field = (k, value) =>
  value ? "<dt>" + T(k) + "</dt><dd>" + value + "</dd>" : "";
const citations = (x) =>
  x.sources
    .map((s) => {
      const text =
        "Dictionary of Martyrs, Vol. " + esc(s.volume) + ", p. " + esc(s.page);
      return String(s.volume) === "5" || !x.source_page
        ? text
        : a(x.source_page, text);
    })
    .join("<br>");
const how = (x) => {
  if (x.id === "P1-II-52-242") return T("conflict");
  if (x.list_reason)
    return T(x.list_reason === "no_district_recorded" ? "missing" : "unknown");
  if (x.match_method === "event_place") return T("eventPlace");
  if (x.match_method === "old_district_hq")
    return (
      T("hq") +
      (x.old_district ? " (" + esc(x.old_district) + ")" : "") +
      '<span class="tr" lang="en">; </span><span class="tr" lang="hi">। </span>' +
      T("shown")
    );
  return T("homePlace") + ": " + esc(x.matched_place) + ", " + esc(x.district);
};
for (const x of people) {
  const d = rows[x.district_key];
  const parent = d
    ? a(url("district", d.key), esc(d.name))
    : a(url("province", slug(x.province)), esc(x.province));
  const [prev, next] = catalogue.get(x.id) || [];
  const badge =
    x.listed_in === "Entry"
      ? ""
      : "<p>" + T(x.listed_in === "Appendix B" ? "appB" : "appA") + "</p>";
  const warning = auditFlags.has(x.id)
    ? '<p class="muted">' + T("review") + "</p>"
    : "";
  const text =
    "<h1>" +
    esc(x.name) +
    "</h1>" +
    badge +
    '<p class="lead">' +
    how(x) +
    "</p>" +
    warning;
  const loc = d
    ? figure(
        `<img width="350" height="270" style="width:100%;object-fit:contain" alt="" src="/loc/${d.key}.svg">`,
        esc(d.name) + " · " + esc(d.state),
      )
    : "";
  const body =
    crumb([d ? stateLink(d.state) : a("/provinces/", T("provinces")), parent]) +
    (d ? split(text, loc) : text) +
    h2("details") +
    "<dl>" +
    field("alternate", esc(x.alt_names.join(", "))) +
    field(
      "relative",
      x.father ? esc([x.relation, x.father].filter(Boolean).join(" ")) : "",
    ) +
    field("place", esc(x.place_as_written)) +
    field(d ? "present" : "provinces", parent) +
    field("years", esc(x.years.join(", "))) +
    field("fate", esc(x.fate)) +
    (x.listed_in === "Appendix B"
      ? field("rank", esc(service(x)[0]) || T("unavailable")) +
        field("unit", esc(service(x)[1]) || T("unavailable"))
      : "") +
    field(
      "movements",
      x.movements.map((m) => a(url("movement", slug(m)), esc(m))).join(" · "),
    ) +
    "</dl>" +
    h2("sourceLabel") +
    '<p id="citation">' +
    citations(x) +
    '</p><button class="chip" id="copy">' +
    T("copy") +
    '</button><div class="pages">' +
    (prev
      ? a(url("person", prev.id), "← " + T("previous") + " · " + esc(prev.name))
      : "") +
    (next
      ? a(url("person", next.id), T("next") + " · " + esc(next.name) + " →")
      : "") +
    "</div>";
  write(url("person", x.id), x.name, body, d?.key);
}
console.log("Generated records", count);
const eras = Array.from({ length: 10 }, (_, i) => 1850 + 10 * i);
const select = (label, key, values) =>
  "<label>" +
  T(label) +
  '<select name="' +
  key +
  '"><option value="">' +
  T("allx") +
  "</option>" +
  values
    .map(
      (v) =>
        '<option value="' +
        esc(v) +
        '">' +
        esc(key === "era" ? Math.max(1857, v) : v) +
        (key === "era" ? "–" + Math.min(1947, v + 9) : "") +
        "</option>",
    )
    .join("") +
  "</select></label>";
const dirs = ["loc", "share"];
for (const sub of dirs) fs.mkdirSync("dist/" + sub, { recursive: true });
const fontFiles = fs
  .readdirSync("fonts")
  .filter((s) => s.endsWith("ttf"))
  .map((s) => "fonts/" + s);
const face = {
  fontFiles,
  loadSystemFonts: false,
  defaultFontFamily: "Tiro Devanagari Hindi",
};
const imageMap = new Resvg(svg(base), { fitTo: { mode: "width", value: 490 } })
  .render()
  .asPng()
  .toString("base64");
function share(id, title, num, xy) {
  const size = Math.min(70, 1060 / title.length);
  const markup = `<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink"><rect width="1200" height="630" fill="#f5f6f4"/><path d="M64 112H1136" stroke="#889ba4"/><g fill="#182f3e" font-family="Tiro Devanagari Hindi"><text x="64" y="82" font-size="32">Freedom Martyrs Atlas</text><text x="954" y="82" font-size="31">1857–1947</text><text x="64" y="305" font-size="${size}">${esc(title)}</text><text x="64" y="406" font-size="46" fill="#882e2a">${fmt(num)} ${num === 1 ? "martyr" : "martyrs"}</text></g><image x="663" y="158" width="490" height="383" xlink:href="data:image/png;base64,${imageMap}"/>${xy ? point([663 + (xy[0] * 490) / 960, 158 + (xy[1] * 383) / 750], 9) : ""}</svg>`;
  fs.writeFileSync(
    "dist/share/" + id + ".png",
    new Resvg(markup, { font: face }).render().asPng(),
  );
}
share("atlas", "India’s freedom struggle", people.length);
for (const d of o.rows) {
  const ps = sorted(peopleBy.get(d.key) || []),
    f = keyed.get(d.key),
    xy = nat.centroid(f);
  fs.writeFileSync("dist/loc/" + d.key + ".svg", svg(base + point(xy, 14)));
  if (
    !process.env.REUSE_SHARE ||
    !fs.existsSync("dist/share/" + d.key + ".png")
  )
    share(d.key, d.name, d.count, xy);
  const ev = events.filter(
    (e) => e.district === d.name && e.country === d.country,
  );
  let body = crumb([a("/districts/", T("districts")), stateLink(d.state)]);
  const peak = Math.max(1, ...Object.values(d.decades));
  const bars =
    '<div class="chron">' +
    eras
      .map(
        (y) =>
          `<div><span>${d.decades[y] || 0}</span><i style="height:${Math.max(1, (60 * (d.decades[y] || 0)) / peak)}px"></i><span>${Math.max(1857, y)}</span></div>`,
      )
      .join("") +
    "</div>";
  body += split(
    "<h1>" +
      place(d.name) +
      '</h1><p class="lead">' +
      fmt(d.count) +
      " · " +
      esc(d.state) +
      "</p>" +
      (ps.length
        ? h2("eraTitle") +
          bars +
          "<small>" +
          T("yearsHint") +
          " " +
          T("note") +
          "</small>"
        : p("empty")),
    districtMap(d, ps),
  );
  body +=
    '<div class="inline"><button class="chip" id="print">' +
    T("print") +
    "</button>" +
    ev.map((e) => a(url("event", e.id), e.name)).join("") +
    "</div>";
  const fates = [...new Set(ps.map((p) => p.fate).filter(Boolean))].sort();
  body +=
    '<form id="filters" class="filters" ' +
    (ps.length ? "" : "hidden") +
    ">" +
    select(
      "era",
      "era",
      eras.filter((y) => d.decades[y]),
    ) +
    select(
      "movement",
      "movement",
      d.moves.map((m) => m[0]),
    ) +
    select("fate", "fate", fates) +
    "<label>" +
    T("sort") +
    '<select name="sort"><option value="">' +
    T("name") +
    '</option><option value="year">' +
    T("yearsLabel") +
    '</option></select></label><button class="link" type="button" id="clear">' +
    T("filters") +
    "</button></form>";
  body +=
    "<h2>" +
    T("roll") +
    ' · <span id="hits" aria-live="polite">' +
    ps.length +
    '</span></h2><p id="nohits" hidden>' +
    T("none") +
    '</p><ul class="roll" id="names">' +
    ps
      .map((x) => {
        const periods = [
          ...new Set(
            x.years
              .filter((y) => y >= 1857 && y <= 1947)
              .map((y) => Math.floor(y / 10) * 10),
          ),
        ];
        return `<li data-era="${periods.join("|")}" data-movement="${esc(x.movements.join("|"))}" data-fate="${esc(x.fate)}" data-year="${Math.min(...x.years, 9999)}">${a(url("person", x.id), '<span class="name">' + esc(x.name) + "</span><small>" + esc(x.matched_place || "") + "<br>" + esc(x.years.join(", ")) + "</small>")}</li>`;
      })
      .join("") +
    "</ul>";
  if (d.near.length)
    body += h2("neighbours") + roll(d.near.map((k) => dr(rows[k])));
  body +=
    '<div class="pages">' +
    stateLink(d.state) +
    a("/districts/", T("districts")) +
    "</div>";
  const print =
    '<div class="printOnly"><h2>' +
    place(d.name) +
    "</h2><p>Freedom Martyrs Atlas · " +
    esc(d.state) +
    " · 1857–1947 · Dictionary of Martyrs, ICHR &amp; Ministry of Culture</p>" +
    (ps.length ? "" : p("empty")) +
    '<div id="printRoll"></div></div>';
  write(
    url("district", d.key),
    "Martyrs of " + d.name,
    body,
    d.key,
    print,
    "district",
  );
}
const coverage = fs
  .readFileSync("docs/COVERAGE.md", "utf8")
  .split("\n")
  .filter((x) => /^\| [1-5]/.test(x))
  .slice(0, 5)
  .map((x) => x.split("|").map((v) => v.trim()));
const table =
  "<table><thead><tr><th>" +
  T("volume") +
  "</th><th>" +
  T("named") +
  "</th><th>" +
  T("release") +
  "</th></tr></thead><tbody>" +
  coverage
    .map(
      (c) =>
        "<tr><td>" +
        c[1].slice(0, 1) +
        "</td><td>" +
        c[3].split(" ")[0] +
        "</td><td>&gt; " +
        c[4].split(" ").pop() +
        "</td></tr>",
    )
    .join("") +
  "</tbody></table>";
const method = baseList(
  "info",
  h2("scope") +
    p("scopeText") +
    '<p class="lead">' +
    fmt(summary.total) +
    " · " +
    fmt(summary.placed) +
    " " +
    T("placed") +
    " · " +
    fmt(summary.province_lists) +
    " " +
    T("listed") +
    "</p>" +
    table +
    p("coverText") +
    "<p>" +
    T("mainEntries") +
    " · " +
    fmt(people.filter((x) => x.listed_in === "Entry").length) +
    "<br>" +
    T("appA") +
    " · " +
    people.filter((x) => x.listed_in === "Appendix A").length +
    "<br>" +
    T("appB") +
    " · " +
    people.filter((x) => x.listed_in === "Appendix B").length +
    "</p>" +
    "<p>" +
    a("https://www.pmindia.gov.in/?p=5668191", "PM India · 7 March 2019") +
    "</p>" +
    h2("methods") +
    p("methodText") +
    "<p>" +
    fmt(summary.by_reason.no_district_recorded) +
    " · " +
    T("missing") +
    "<br>" +
    fmt(summary.by_reason.place_not_identified) +
    " · " +
    T("unknown") +
    "</p>" +
    p("geoText") +
    h2("accuracy") +
    p("auditText") +
    p("partial") +
    p("note") +
    h2("rights") +
    p("notice") +
    "<p>" +
    a(people[0].source_page, "Dictionary of Martyrs · Ministry of Culture") +
    "</p><p>" +
    a(
      "https://github.com/yashveeeeeeer/india-geodata",
      "LGD &amp; Survey of India via india-geodata · CC0",
    ) +
    "<br>" +
    a("https://www.geonames.org/", "GeoNames · CC BY 4.0") +
    "<br>" +
    a(
      "https://www.geoboundaries.org/",
      "geoBoundaries · PAK 2019 (public domain) · BGD 2020 (BBS / OCHA ROAP, CC BY 3.0 IGO)",
    ) +
    "</p>",
);
write("/about/", "About and method", method);
write(
  "/search/",
  "Search",
  baseList(
    "searchPage",
    "<p><label>" +
      T("search") +
      '<br><input id="global" type="search"></label></p><p id="found" role="status"></p><ul class="roll" id="searchList"></ul>',
  ),
);
write("/404/", "404", baseList("lost", "<p>" + a("/", T("top")) + "</p>"));
console.log("Rendered", count, "detail and directory pages");
