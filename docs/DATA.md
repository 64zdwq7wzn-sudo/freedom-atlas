# Public data (website input)

Built by `make export` into `data/public/`. UTF-8 JSON. No entry text from the dictionary appears in any file.

## Map file: `districts-india.topo.json`

TopoJSON object `districts`, 785 features, properties `key`, `name`, `state`. From the LGD boundaries (CC0), simplified with shared borders kept and Lakshadweep's islands retained. Follows the official boundary of India. For drawing only; placements are already computed.

## `summary.json`

`total`, `placed`, `province_lists`, `by_method`, `by_reason`, `districts_with_martyrs`, `districts_total`.

## `districts.json` — one row per present-day district

| Field | Meaning |
|---|---|
| `key` | `IN-<LGD code>`; `IN-mirpur` and `IN-muzaffarabad` (no LGD code); `PK-<slug>` / `BD-<slug>`. Same key as the map file's `key` property |
| `code` | LGD district code (India), else null |
| `name`, `state`, `country` | present-day names; `country` is IN, PK or BD |
| `count` | martyrs placed in the district (0 allowed: every Indian district has a page) |

## `states/<state-slug>.json` — `{ "state": ..., "people": [person, ...] }`

One file per Indian state or union territory with martyrs, plus `pakistan.json` and `bangladesh.json`.

### Person

| Field | Meaning |
|---|---|
| `id` | stable ID (`P<volume>-<pdf page>-<n>`, `PA<n>` Appendix A, `PB<n>` Appendix B) |
| `name`, `alt_names` | name as in the dictionary; other spellings of a merged person |
| `relation`, `father` | `s/o`, `d/o` or `w/o` and the name |
| `place_as_written` | the address as the dictionary gives it |
| `old_district` | district named in the entry (British-era name kept) |
| `district`, `state`, `country` | present-day district it is placed in |
| `district_key` | joins to `districts.json` `key` and the map file |
| `lat`, `lon` | point used (4 decimals) |
| `match_method` | `village`, `town`, `old_district_hq`, `event_place` (see wording below) |
| `matched_place` | the gazetteer place matched |
| `years` | years mentioned (1850–1949) |
| `fate` | hanged, killed in firing, died in jail, killed in action, executed, blown from a cannon, killed, died, missing presumed killed, reported missing, or null |
| `movements` | tags: Uprising of 1857, Kuka Movement, Ghadar Movement, Jallianwala Bagh, Non-Cooperation Movement, Malabar Rebellion 1921, Civil Disobedience Movement, Individual Satyagraha, Quit India Movement, Indian National Army, Royal Indian Navy Revolt 1946, Praja Mandal / States People, Revolutionary Movement, Tribal and Peasant Risings |
| `listed_in` | `Entry`, `Appendix A` or `Appendix B` |
| `rank`, `unit` | Appendix B (INA) only |
| `sources` | `[{volume, page}]` printed page numbers |
| `source_page` | Ministry of Culture page that hosts the volumes |

Wording for `match_method` on a person page:
- `village` / `town`: "Home: <matched_place>, <district>"
- `old_district_hq`: "The entry names only the old district (<old_district>); shown at its headquarters"
- `event_place`: "Home not recorded; shown where the entry says they fought or died"

## `province_lists.json` — `{ "<province or region>": [person + list_reason + province], ... }`

Martyrs not placed on a district (owner's decision, 18 December 2026). Location fields are null. `list_reason`: `no_district_recorded` or `place_not_identified`. Province labels are historical where the entry gives one (Punjab (undivided), Oudh, North-Western Provinces, Bombay Presidency, Bengal (undivided), Pakistan (since 1947), …), else the volume's region.

## `search.json`

`[{id, n: name, a: alt names, d: district, s: state or province, c: country, f: father}]` for all 12,977 martyrs.

## `events.json`

`id`, `name`, `date`, `place`, `district`, `state`, `country`, `lat`, `lon`, `coords_note`, `what` (one sentence written for the atlas), `killed_min` + `killed_min_source` + `killed_min_url`, `killed_max` + source + URL, `people` (IDs of linked martyrs).
