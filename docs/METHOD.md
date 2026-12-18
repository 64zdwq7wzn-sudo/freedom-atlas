# Method

How the Freedom Martyrs Atlas turns the official dictionary into a district map. Everything here is reproducible with `make pipeline`.

## Scope

Martyrs only: people the *Dictionary of Martyrs: India's Freedom Struggle (1857–1947)* lists, defined there as those who died or were killed in action or in detention, or were executed, while taking part in the freedom struggle. Freedom fighters who survived are out of scope.

## 1. Reading the volumes (`atlas/extract.py`, `atlas/parse.py`)

- All seven PDFs have a text layer; no OCR is needed.
- Each page is read in two columns. An entry starts where a bold name sits at the column's left edge (x = 108 or 315 pt). Running heads (above y = 112 pt) are dropped.
- The body runs from the first entry after the abbreviations to the bibliography or Appendix A.
- From each entry the parser takes: name (with "alias" forms), father, mother or husband (s/o, d/o, w/o), the address as written, village, police station, tehsil or taluk, old district, province or state, "now in Pakistan/Bangladesh" flags, "(now …)" present-day names, years, and fate (hanged, killed in firing, died in jail, killed in action, executed, blown from a cannon, killed, died).
- Checks: every bold name is one entry; names run alphabetically in every part.
- Appendix A and B tables (Vol. 1 Part II) are read row by row, with ditto marks resolved.

## 2. One record per person (`atlas/dedupe.py`, `data/manual/duplicates.csv`)

Entries are merged only where a reader has compared both entries and recorded the verdict in `data/manual/duplicates.csv` (columns a, b, decision `same` or `different`, reason). No rule merges on its own: an earlier name-and-father rule joined Ganda Singh s/o Sham Singh (Jallianwala Bagh, 1919) with Ganda Singh s/o Hukam Singh (Nankana Sahib, 1921), so it was withdrawn.

`candidates()` and the review scan propose pairs with alike names plus agreeing evidence: father (given name compared, not only "Singh"), mother, army number, birth year, age, village, or an exact date that few entries share. A pair is rejected when the evidence conflicts: different fathers, different hanging dates, or deaths in different years or events. Common names at mass events (Jallianwala Bagh, Nankana Sahib, Delhi 1857) are not merged on a shared date alone.

Result: 81 pairs confirmed as one person (within a part and across volumes), 18 confirmed as different people. Each merged person keeps every spelling (`alt_names`) and every page (`sources`). Where two entries for one person disagree (Aziz Shah: killed 1931 or 1939), both pages stay cited.

## 3. Places (`atlas/gazetteer.py`)

One place list of 2.07 million names:
- Survey of India village points (576,430 villages);
- GeoNames towns and villages for India, Pakistan and Bangladesh, with alternate and historical names (Lyallpur, Montgomery, Campbellpur, Cawnpore);
- centres of the 785 present-day districts in the Local Government Directory (LGD) boundaries.
Curated tables in `data/manual/`: `old_districts.csv` (British-era districts and taluks to their headquarters town, e.g. Malabar → Kozhikode, Ernad → Manjeri) and `city_points.csv` (Bombay → the old city in Mumbai City district).

## 4. Locating each martyr (`atlas/locate.py`)

Order of trust:

1. **Village or town named in the entry**, searched within the region the entry names (old provinces map to present states, e.g. North-Western Provinces → Uttar Pradesh and Uttarakhand). Places without a "now in Pakistan/Bangladesh" flag are searched in India first.
2. Where an old district is named, the place must lie within 100 km of that district's headquarters, preferably inside the same present-day district. A neighbouring district is accepted for a village within 40 km, or a town within 100 km, because districts have split since 1947. Never across an international border.
3. Police station, tehsil and every other place word in the address are tried in turn.
4. **Old district only**: the martyr is placed at the old district's headquarters, and the person page says so.
5. **Event place**: if no home can be found, the place where the entry says they fought or died, only inside their own region, and labelled "home not recorded".
6. Otherwise the martyr goes on the province list.

Old British spellings (Humeerpoor, Ghazeepoor, Allygurh, Furruckabad) are matched by a consonant key plus a similarity check. Names in brackets ("Bijnaur [Bijnor]", "Saugor (Sagar)") are all tried. State and province names are never taken for towns.

The point is then placed in a present-day district by point-in-polygon on the LGD boundaries, which follow the official map: Mirpur and Muzaffarabad lie in Jammu and Kashmir, and Gilgit-Baltistan and Aksai Chin in Ladakh. In Pakistan and Bangladesh the point is placed by point-in-polygon on the geoBoundaries ADM2 district boundaries (`data/geo/raw/gb/`, CC BY 4.0); only a point outside every polygon falls back to the GeoNames district or the nearest district centre within 100 km.

## 5. Not placed

- **District not recorded** (1,675): the entry gives no home, or only a province ("Resident of Punjab").
- **Place not identified** (552): the entry names a place that no list can identify or tell apart.
Both appear on their province's list. No district is invented.

## 6. Events (`data/manual/events.csv`)

Jallianwala Bagh (13 April 1919) and Qissa Khwani Bazaar (23 April 1930), each with the range of published death tolls and the source of each figure. Martyrs are linked to an event by the wording of their entry, or for Qissa Khwani by Appendix A.

## 7. Accuracy

Four audit rounds and a formal 200-martyr audit (seed 42): 98.5% correct after fixes; 97% on an unseen sample. See `AUDIT.md`. Every error found was reproduced by a test before it was fixed (128 tests).

## Copyright

The volumes are © ICHR and the Ministry of Culture. The atlas publishes only facts (name, father, place as written, district, years, fate, movement) and the volume and page. Entry text never leaves `data/private/`, and a test checks the public files for it.
