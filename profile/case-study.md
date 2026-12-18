# Freedom Martyrs Atlas

A family searching for a village may know its historical name but have no idea which volume of an official dictionary to open. I built a map and search index to connect those names to the printed references.

## Starting with a place

Searching Lyallpur brings up Faisalabad and records connected to the old name. A visitor can start from the map, move through a state and open a district roll. Each person has a citation. Filters help teachers assemble a roll for a particular movement or period.

## Keeping uncertainty visible

The seven volumes produce 12,913 martyrs, including both appendices of Volume 1 Part II, after 81 double entries in the books were merged by reading both entries. Of these, 10,700 have district assignments. The other 2,213 remain on province lists, including 554 records with a place name that could not be matched. The atlas distinguishes a home from a district headquarters or event location.

One source check showed why those distinctions matter. Bhagat Singh’s entry gives Banga in Lyallpur as his birthplace, but an early export placed him in Ferozepur. The parser was fixed and he now sits in Faisalabad, the present-day district for Lyallpur.

## Engineering and evaluation

A static Vite build pre-renders the directory and record pages. D3 projects shared TopoJSON boundaries into a conic map. The overview uses simplified geometry, while zooming loads regional detail. A separate offline edition works without a server.

Tests cover district joins, citation links, historical spelling searches, keyboard controls, screen widths down to 320 pixels and one-page print output. The records retain their source spellings in both interface languages.
