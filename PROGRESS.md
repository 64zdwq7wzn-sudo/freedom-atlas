# Freedom Martyrs Atlas
1. Read both archives and outline. Kept original data outside checkout. Rebuilt search after removing narrative spillover. Integrity checks in evidence/integrity.log. Raw ADM2 point checks in evidence/coordinates.csv. Data-only phase has no visual screen.
2. Static style study in style.html. Screenshots under screenshots/style-*.
3. Desktop and mobile first design approved. ADM2 2019/2020 acquired. Five control points passed, including GeoNames 11549052 for Shaksgam. Regional detail TopoJSON and a projected overview use the same conic geometry. Three point fallbacks are documented in the crosswalk.
4. Generated district, state, country, province, person, movement, INA, event and method routes. The offline smoke test covers a historic-name search, district, person, citation, locator and Hindi method page.
5. Timeline, A4, filters, translations and district PNGs included. The first large A4 print used two pages. A six-column layout now fits the largest test roll. The first share-image renderer dropped lettering. Embedded TTF files fix this. Two coastal shapes inverted during simplification and are now protected by a fallback and a regression test.
6. TypeScript and Vitest passed. See evidence/browser.log, evidence/routes.log, evidence/mobile-final.log and evidence/source-checks.md. Manual spot checks included all seven volumes. No live-browser results are claimed.
7. Local Git history prepared. No signed-in GitHub CLI, no connected Vercel account. No remote push or deployment. Draft request prepared separately for the owner. Production checks, the final domain, the profile integration and ICHR response are pending. Retain the 552 unidentifiable place records on province lists. Review the 10 foreign assignment mismatches and Bhagat Singh case.

## Additional verification

- National map tested at phone, tablet and desktop widths. Mobile touch path at 320 pixels opens Punjab and Amritsar, followed by a Hindi district view. The accessibility tree exposes search, zoom, play and district labels. A device screen-reader session is still outstanding.
- The ten largest district rolls fit one A4 sheet in Chromium. Text extraction recovered every name on the five browser print samples. High-count rolls use very small print. Review a physical output before mass printing.
- The source screen found 2,967 field actions, comprising 2,816 prefixes and 151 omissions. No person was removed. The address-only overlaps are logged separately. Review the list before publication. Identifying every OCR or parsing defect is beyond the reach of string tests.
- See evidence/placement-review.csv for the 44 ADM2 exceptions and one source-location conflict. This release does not silently reassign any of them.

## Final local run

| Check | Result |
| --- | --- |
| TypeScript | Passed |
| Vitest | 6 passed |
| Playwright | 25 passed, including axe scans on 18 page types and 320 px overflow checks |
| Internal links | 14,792 distinct internal URLs, none missing |
| Output | 13,936 HTML files, 857 share images |
| Initial JS | 39,326 bytes gzipped |
| Lighthouse mobile home | Performance 96, accessibility 100 |
| Lighthouse mobile Amritsar | Performance 100, accessibility 100 |

Lighthouse 13.9.0 ran locally with headless Chromium. Scores vary between runs. The final build defers formatting of the print roll until print time. Earlier scores are retained for comparison.
