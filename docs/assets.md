# Assets and attribution

The build reads the three compressed datasets, two fonts and one résumé from [assets](../assets/). Replacing [Sulejman-CV.pdf](../assets/Sulejman-CV.pdf) updates the embedded downloads and the public file on the next build. The font licenses ship alongside the page. The normal build uses local data. Run the generators from the repository root only when the source data changes.

## Geometry

The [brain renderer](../src/features/skills/brain.js) uses a local surface derived from [Anatomical Brain • 16 cm, WillItBlender](https://willitblender.dev/assets/38d9a08b-e457-44ee-81b9-25025fe85be5), released under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/). Its surface and ambient shading are stored in [brain.deflate](../assets/brain.deflate). Regenerate them with `node scripts/assets/brain.mjs <path-to-glb>`. The selectable areas are artistic choices.

The studio, interiors and traffic are illustrations. The fingerprint is procedurally drawn from [curves](../src/shared/ridges.js) without a photo or biometric input.

## Geographic sources

[OpenStreetMap contributors](https://www.openstreetmap.org/copyright) provide the map geometry under the [Open Database License](https://opendatacommons.org/licenses/odbl/1-0/). The [Jordan extract](https://download.geofabrik.de/asia/jordan.html) from Geofabrik was filtered around 31.962° N, 35.909° E. The compact [district dataset](../assets/district.deflate) is zlib-compressed JSON. The [northern corridor](../assets/north.deflate) includes secondary street and building data for western Amman and Irbid. Both files' adapted OSM road and building geometry is available under ODbL. The [Wadi Saqra fuel station](https://www.openchargemap.org/poi/details/188276) and [Hayat Irbid Hall](https://jo.near-place.com/hayat-irbid-irbid) were used to cross-check the nearby OSM landmarks. The roundabout comes from [OSM way 1015424973](https://www.openstreetmap.org/way/1015424973). The renderer filters tiny and distant polygons based on viewing distance and device size.

[Terrain Tiles on AWS](https://registry.opendata.aws/terrain-tiles/) was accessed on 2026-12-15. Elevations come from [Mapzen](https://github.com/tilezen/joerd/blob/master/docs/attribution.md), including global terrain data courtesy of the U.S. Geological Survey. To regenerate map geometry, place the Jordan PBF as `jordan.osm.pbf` next to [a.png](https://s3.amazonaws.com/elevation-tiles-prod/terrarium/12/2456/1663.png) and [b.png](https://s3.amazonaws.com/elevation-tiles-prod/terrarium/12/2456/1664.png) in a work directory, then run `node scripts/assets/geography.mjs <work-directory>` followed by `node scripts/assets/north.mjs <work-directory>` and rebuild. The second script caches zoom 9 and 12 Terrarium tiles there. If the extract changes, recheck the footprint anchors in [the experience records](../src/content/experience.ts).

The typefaces are [Space Grotesk](../assets/LICENSE-spacegrotesk.txt) and [IBM Plex Mono](../assets/ibm-plex-mono-LICENSE.txt).
