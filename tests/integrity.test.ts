import requireFS from "node:fs";
import { test, expect } from "vitest";
import { geoContains } from "d3";
import { feature, merge } from "topojson-client";
import {
  read,
  districts,
  summary,
  events,
  placed,
  listed,
  people,
  foreign,
  india,
  points,
} from "../scripts/records.mjs";
const keys = (rows: any[]) => new Set(rows.map((d) => d.key));
const ins = india.objects.districts.geometries;
test("Summary and all district counts", () => {
  expect(summary).toMatchObject({
    total: 12913,
    placed: 10700,
    province_lists: 2213,
    districts_total: 856,
    districts_with_martyrs: 513,
  });
  expect([
    people.length,
    placed.length,
    listed.length,
    districts.length,
    districts.filter((d) => d.count).length,
  ]).toEqual([
    summary.total,
    summary.placed,
    summary.province_lists,
    summary.districts_total,
    summary.districts_with_martyrs,
  ]);
  const sums = Object.groupBy(placed, (p: any) => p.district_key);
  expect(
    districts.filter((d) => d.count !== (sums[d.key]?.length || 0)),
  ).toEqual([]);
  for (const [k, n] of Object.entries(summary.by_method))
    expect(people.filter((p) => p.match_method === k).length).toBe(n);
  for (const [k, n] of Object.entries(summary.by_reason))
    expect(listed.filter((p) => p.list_reason === k).length).toBe(n);
});
test("Stable unique IDs, search, events and citations", () => {
  const ids = new Set(people.map((p) => p.id));
  expect(ids.size).toBe(people.length);
  expect(new Set(read("public/search").map((p) => p.id))).toEqual(ids);
  expect(events.flatMap((e) => e.people).filter((i) => !ids.has(i))).toEqual(
    [],
  );
  expect(people.filter((x) => !x.sources.length)).toEqual([]);
});
test("Every key has a feature or explicit point fallback", () => {
  expect(ins.length).toBe(785);
  expect(keys(ins.map((i) => i.properties))).toEqual(
    keys(districts.filter((d) => d.country === "IN")),
  );
  const mapKeys = keys(
    [...ins, ...foreign, ...points]
      .map((f) => f.properties)
      .filter((p) => p.key),
  );
  expect(mapKeys).toEqual(keys(districts));
  expect(placed.filter((p) => !mapKeys.has(p.district_key))).toEqual([]);
  expect(
    listed.filter(
      (p) => p.lat != null || p.lon != null || p.district_key != null,
    ),
  ).toEqual([]);
});
test("Official India outline and district fill contain control points. Foreign layers exclude them", () => {
  const outline = merge(india, ins);
  const north = feature(india, india.objects.districts).features.filter((f) =>
    ["Jammu and Kashmir", "Ladakh"].includes(f.properties.state),
  );
  for (const xy of [
    [74.3, 35.92],
    [73.75, 33.15],
    [73.47, 34.37],
    [76.41987, 36.11126],
    [79.25, 35.1],
  ]) {
    expect(geoContains(outline, xy)).toBe(true);
    expect(north.some((f) => geoContains(f, xy))).toBe(true);
    expect(foreign.some((f) => geoContains(f, xy))).toBe(false);
  }
});
test("No narrative fields, long paragraphs or known leakage in distributed records", () => {
  expect(
    people
      .filter(
        (p) =>
          Object.keys(p).some((k) => /bio|text|story|narrative/.test(k)) ||
          [p.father, p.place_as_written, p.old_district].some(
            (v) =>
              typeof v === "string" &&
              (v.length > 125 ||
                /\b(he|she|joined|participated|arrested|became|fought|was|were|him|they|suffered|detained|sentenced)\b/i.test(
                  v,
                )),
          ),
      )
      .map((p) => p.id),
  ).toEqual([]);
});
test("No simplified polygon in the national drawing wraps around the globe", () => {
  const data = JSON.parse(
    requireFS.readFileSync("public/overview.json", "utf8"),
  );
  expect(
    data.shapes
      .filter(
        (f) =>
          !f.center.every(Number.isFinite) ||
          f.center[0] < 0 ||
          f.center[0] > 960 ||
          f.center[1] < 0 ||
          f.center[1] > 750,
      )
      .map((f) => f.name),
  ).toEqual([]);
});

test("Each firing is an entry in the Events list with the same martyrs", () => {
  for (const e of events) {
    const tagged = people.filter((p) => p.movements.includes(e.name)).map((p) => p.id);
    expect(tagged.sort()).toEqual([...e.people].sort());
  }
  expect(events.map((e) => e.name)).toEqual(["Jallianwala Bagh", "Qissa Khwani Bazaar"]);
  const d = JSON.parse(requireFS.readFileSync("scripts/descriptions.json", "utf8"));
  for (const e of events) expect(d[e.name]).toBeTruthy();
});
