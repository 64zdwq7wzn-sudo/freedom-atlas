# Review decisions
Freedom Martyrs Atlas. Host freedommartyrsatlas.vercel.app. Published by the owner on 18 December 2026, with the ICHR permission request still outstanding. No public upload of source PDFs or original JSON.

## Design
Cool stone #f5f6f4 and pale blue survey ground #e6edef keep the eye on names in #182f3e. Grey #e0e4e3 denotes zero. The district scale moves from #f3dcd0 through #eab9a5, #dc8c74, #be5846 and #98322e to #611e29. Marigold #eaa52c identifies focus and selection. Tiro Devanagari Hindi gives names an inscription-like rhythm in both scripts. Mukta carries controls and numbers. A narrow reading column and a wider map share the desktop, stacked on mobile. The timeline uses years mentioned, as the export has no verified year of death field. No inferred dates. Events mark their recorded years. Reduced motion uses decade steps.

## Data and map decisions

- Preserve record IDs and district assignments (12,913 people after 81 reviewed double entries were merged in the data project; a merged person keeps the ID of its first entry). Quarantine the original JSON, which included narrative text despite the input documentation. Scripts rebuild the search index from reviewed fields. Some prefixes can be incomplete. Review the ID log before public release.
- Use the supplied 785-district LGD outline as the Indian boundary. The joined overview is a modern composite for navigation, not a historical boundary survey. Dotted segments use the edge of the Indian polygon near adjacent ADM2 shapes. A five-point test is a regression check, not Survey of India certification. Shaksgam test coordinates follow GeoNames 11549052 at 76.41987 E, 36.11126 N. See https://mapcarta.com/35443782 and https://surveyofindia.gov.in/pages/political-map-of-india for review.
- Check placements against the full source shapes before clipping. Of 753 foreign coordinates, 709 have an exact district crosswalk and containment, 33 use broader Karachi or Kohistan, one uses a district missing from that edition, and 10 disagree with the containing district. No coordinate lies outside all ADM2 shapes. The broader and absent districts use representative points, never the whole parent area. Do not silently transfer records to different districts.
- The district location map uses only town and village coordinates that pass the district geometry check. When a district has no exact geometry, it receives a country locator and point. Adjacency is available for Indian topology. Foreign district adjacency is not inferred.
- The entry P1-II-52-242 (Bhagat Singh) is placed at Banga, Lyallpur (Faisalabad), as printed on page 40, by the corrected export of 18 December 2026. The earlier Ferozepur note was removed. Specific rank and unit corrections are listed in evidence/source-checks.md.
- Search includes original spellings, historical aliases, relatives, addresses and one-edit fallback. The interactive time axis is limited to 1857–1947. Histogram height uses a square root scale to preserve smaller years. A person may count in multiple years, never twice in one year. Chronological sorting uses earliest mentioned year. The 1850s and 1940s are partial decades.
- All people have pre-rendered pages, avoiding a full state download for a single person. Regional detail is fetched on zoom. The offline file carries compressed groups of static routes. There is no dark theme.
- English and Hindi switch the interface. Proper names, source facts, historical quotations in source names and supplied event and movement descriptions retain their source language. Review i18n/hi.json with a native Hindi speaker before release. No date of death is inferred from a year list.
- The supplied manual audits describe the upstream data. The website checks are recorded separately. Screen-reader use still needs real-device review. Automated axe checks and keyboard tests cannot substitute for that review.

## Movement sentences for editorial review

- **Uprising of 1857** — Soldiers and civilians rose against East India Company rule.

- **Kuka Movement** — The Kuka movement combined religious reform with resistance to British rule in Punjab.

- **Ghadar Movement** — Indian revolutionaries abroad organised resistance to British rule in India.

- **Jallianwala Bagh** — Troops fired on a gathering at Jallianwala Bagh in Amritsar.

- **Non-Cooperation Movement** — Participants withdrew cooperation from colonial institutions.

- **Malabar Rebellion 1921** — The rebellion in Malabar involved agrarian conflict and resistance to colonial authority.

- **Civil Disobedience Movement** — Participants openly defied colonial laws, including the salt laws.

- **Individual Satyagraha** — Individual protesters asserted the right to speak against participation in the war.

- **Quit India Movement** — The movement called for an end to British rule in India.

- **Indian National Army** — The Indian National Army fought for Indian independence.

- **Royal Indian Navy Revolt 1946** — Naval ratings protested against conditions of service and British rule.

- **Praja Mandal / States People** — These movements sought representative government in the princely states.

- **Revolutionary Movement** — Revolutionary groups organised resistance to British rule.

- **Tribal and Peasant Risings** — Tribal and peasant communities resisted colonial interference with land and livelihoods.
