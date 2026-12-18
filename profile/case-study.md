# Freedom Martyrs Atlas

A family searching for a village may know its historical name but have no idea which volume of an official dictionary to open. I built a map and search index to connect those names to the printed references.

## Starting with a place

Searching Lyallpur brings up Faisalabad and records connected to the old name. A visitor can start from the map, move through a state and open a district roll. Each person has a citation. Filters help teachers assemble a roll for a particular movement or period.

## Keeping uncertainty visible

The seven source PDFs produced 12,977 records after deduplication and the inclusion of two appendices. Of these, 10,750 have district assignments. The other 2,227 remain on province lists, including 552 records with a place name that could not be matched. The atlas distinguishes a home from a district headquarters or event location.

One source check showed why those distinctions matter. Bhagat Singh’s entry gives Banga in Lyallpur as his birthplace. The initial export used Ferozepur as an event location. The atlas flags the discrepancy and retains the page reference for review.

## Engineering and evaluation

A static Vite build pre-renders the directory and record pages. D3 projects shared TopoJSON boundaries into a conic map. The overview uses simplified geometry, while zooming loads regional detail. A separate offline edition works without a server.

Tests cover district joins, citation links, historical spelling searches, keyboard controls, screen widths down to 320 pixels and one-page print output. The records retain their source spellings in both interface languages.
