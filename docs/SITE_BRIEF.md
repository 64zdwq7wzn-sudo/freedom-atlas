# Website brief: Freedom Martyrs Atlas

Everything the website build (plan Tasks 6–8) needs. Data contract: `DATA.md`. Method page content: `METHOD.md`, `COVERAGE.md`, `AUDIT.md`, `SOURCES.md`.

## Purpose

A free, searchable map of undivided India that answers: **who from my district gave their life for India's freedom between 1857 and 1947?** Martyrs only. It celebrates them district by district; no page frames India or its government negatively.

## Pages

| Page | Content |
|---|---|
| Home | Map of undivided India shaded by martyrs per present-day district; search by name, village or district; hover shows district name and count; click opens the district |
| District | "Martyrs of <district>": count; list with filters for era (1857–1947 by decade), movement and fate; small map of home points; events in the district; neighbouring districts; prints on one A4 sheet |
| State / UT | Its districts with counts; the state's martyrs by movement; its "District not recorded in the official dictionary" list |
| Province lists | Historical provinces (Punjab (undivided), Oudh, North-Western Provinces, Bombay Presidency, Bengal (undivided), Pakistan (since 1947), …), each list linked from the related states |
| Person | Name, father, place as written, district and how it was placed (wording in `DATA.md`), years, fate, movements, source volume and page with a link to the Ministry of Culture page |
| Event | Jallianwala Bagh and Qissa Khwani Bazaar: what happened, date, the range of published tolls with each source, linked martyrs |
| Movements | One page per movement tag |
| INA | "INA martyrs as named in the Dictionary of Martyrs", including Appendix B ("reported missing") |
| Timeline | Martyrs by year on the map, 1857–1947 |
| About and method | Sources, scope (martyrs only), copyright rule, matching method, accuracy, known limits, coverage table |

## Map rules (owner's decisions)

- Base: undivided India as of 1947 as one land.
- Present-day international borders: thin dotted lines with quiet labels "Pakistan since 1947" and "East Pakistan 1947, Bangladesh since 1971".
- India's own boundary as on the Government of India's official map: Gilgit-Baltistan, Pakistan-occupied Kashmir, Aksai Chin and the Shaksgam Valley inside India. The LGD district layer already follows this (Mirpur and Muzaffarabad in Jammu and Kashmir; Gilgit-Baltistan and Aksai Chin in Ladakh).
- Zoom: India → state → district. Places in Pakistan and Bangladesh use those countries' present districts, with the old name alongside (Lyallpur shown as Faisalabad).
- One "Events" tab lists movements, risings and the two firings (Jallianwala Bagh, Qissa Khwani Bazaar). The firings keep map markers; their pages add the date, place and published death tolls with sources. No separate events tab.

## Copy rules

- Never show dictionary entry text; facts and page references only.
- Name places as the entry does, then the present-day name.
- Every unplaced martyr is listed, with the honest reason; no district is guessed.
- Interface text in English and Hindi.

## Quality bar

Phones (320 px) to desktop; no axe accessibility violations; keyboard use; reduced motion respected; one A4 print for a district page; load map and people per state, not all at once.

## Data still needed for the build

1. **District shapes for display**: simplify `cleaned-LGD_Districts.parquet` (785 districts, CC0) into per-state TopoJSON.
2. **Pakistan and Bangladesh district shapes**: geoBoundaries is unreachable from the workspace (Git LFS). Options: the owner downloads geoBoundaries ADM2 for PAK and BGD (open licence) and uploads them, or another open source is found.
3. **1947 undivided-India outline and present-day international borders**: build the outline by merging India (LGD), Pakistan and Bangladesh shapes; borders as the shared edges.
4. **Hindi interface strings**: to be written in the build.
