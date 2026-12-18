# Freedom Martyrs Atlas

A static English and Hindi memorial and searchable district index for 1857–1947. This checkout is a private release candidate. It includes the screened website data, site generator and tests. It excludes the dictionary PDFs, the unfiltered input archive and original extracted text.

## Run and verify

Use Node 24, npm and Python 3.12 on a computer with a current Chromium browser. Poppler's pdfinfo and pdftotext are used by the print and private-source checks.

```sh
npm ci
npm run typecheck
npm test
npm run build
npm run preview
```

Open the address printed by Vite. The build generates the complete site in dist. The dev server is for the interactive map and style study. Use the built preview for directory navigation.

```sh
npm run audit
npm run e2e
npm run speed
npm run offline
```

The last command writes Freedom-Martyrs-Atlas.html beside the project folder. Open the file in a modern browser that supports DecompressionStream. It works without a server, including search, map zoom and page navigation. Changing an offline route reloads the file. For sharing individual links use the hosted edition. External references need internet access.

The browser runner uses Playwright and a portable Chromium binary on Linux. Set CHROME_PATH to a compatible Chrome executable on other systems. Print and screenshot checks use the local dist directory unless BASE_URL points to an existing deployment. Run the offline smoke test with Python Playwright and an explicit browser path.

```sh
python3 tests/offline.py ../Freedom-Martyrs-Atlas.html /path/to/chrome
```

## Files

- src/ contains TypeScript, D3 controls, the bilingual page handlers and CSS. i18n/ holds English and Hindi interface strings.
- scripts/map.mjs builds the conic national overview, 38 region files and a lazy search index. scripts/pages.mjs generates all routes, share images and locators. The deployed site opens only the files needed for the current page.
- data/public/ is the screened distribution copy. The source archive must never be copied into a public directory. scripts/sanitize.py documents the private preparation from a sibling raw/private/ directory. Do not run this step for ordinary builds. Any fresh source needs another review.
- data/geo/ contains processed ADM2 and the joined base. See data/crosswalk_pk_bd.csv, evidence/coordinates.csv and evidence/geo.json. For optional geometry regeneration install Shapely 2.2, place the two original geoBoundaries GeoJSON files in ../raw/, prepare the private source as described above, and run node scripts/india.mjs, python3 scripts/geo.py and python3 scripts/borders.py.
- tests/privacy.py accepts a private directory containing the seven original volume files and reports overlap IDs. The PDF texts remain local. The test does not need the three supplementary Who’s Who books.
- docs/ contains the original project notes. Their pipeline commands and their original input cleanliness assertion describe the earlier handoff. This repository implements the website stage. The source check in evidence/source-checks.md supersedes that assertion.
- screenshots/ and evidence/ document local verification. profile/ holds the card and case study for shreygol.vercel.app. Set its project link only after verifying the final host.

## Publishing plan

Keep the repository private pending permission and corrections. Proposed GitHub repository name is freedom-atlas. Vercel can build with npm run build and serve dist using vercel.json. The SITE_URL environment variable should be the final HTTPS origin without a trailing slash for canonical Open Graph links. VERCEL_URL is the preview fallback. Without either, image references stay root-relative.

After receiving the ICHR response and clearing applicable conditions, connect the repository to Vercel, check the preview, run BASE_URL with npm run e2e against it, then promote to production and repeat the checks. Verify the deployed host on phone and desktop before adding the profile link. No host has been reserved in this checkout.

## Credits

Dictionary of Martyrs, Ministry of Culture and ICHR, facts and page references only. Districts from LGD and village points from Survey of India via india-geodata (CC0). GeoNames (CC BY 4.0). geoBoundaries PAK 2019 (public domain) and BGD 2020 (BBS and OCHA ROAP, CC BY 3.0 IGO). See NOTICE.md for sources, licences and changes. Project code uses the MIT licence.
