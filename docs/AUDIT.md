# Placement audit

Each round draws placed martyrs at random and checks, by hand, the dictionary's address against the present-day district given. Failures are fixed with a test that reproduces them before the next round.

| Round | Sample | Wrong | Correct | Main causes fixed afterwards |
|---|---|---|---|---|
| 1 | 100 (seed 42) | 8 | 92% | neighbour-district towns, state names read as towns, Bombay point, Pakistan/Bangladesh district check, place words skipped |
| 2 | 100 (seed 42, new run) | 10 | 90% | bracketed modern names, state named in entry, sub-divisions, old names (Nimar, Kanod), village next door |
| 3 | 100 (seed 42, new run) | 5–6 | 94–95% | unflagged places searched in India first, Malabar taluks, "distt," typo |
| 4 | 100 (seed 2026, unseen) | 3 | 97% | "in Tamluk" phrase, first extra word after a labelled village |

| Formal | 200 (seed 42) | 5 before fixes, 3 after | 97.5% → **98.5%** | "v. Tangail of distt. Mymensingh" (town in a split district), "Mughalpura, Delhi" (Delhi locality matched a Haryana village) |

The three remaining failures in the formal sample are places whose present-day district differs from the one the entry names: Umbergaon (entry: Thane; now Valsad, Gujarat), Hindaun (entry: now Sawai Madhopur; now Karauli), Chuadanga (entry: Nadia; now in Bangladesh). The atlas follows the entry and the old-district rule; these are listed as known limits. Because fixes were made after reading the formal sample, the figure is slightly optimistic; round 4 (unseen sample, 97%) is the independent estimate.

Known limits: a Delhi locality not found in the place list is placed at Delhi (Central district); GeoNames' point for Shahdara falls in New Delhi district.
The formal 200-entry audit (seed 42, target 98%) is repeated after the review list is cleared.
