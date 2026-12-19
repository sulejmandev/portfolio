# On the streets of Irbid

Open [Street.html](Street.html) in a browser with WebGL 2. The preview opens at KAHOUL, the start of the six new projects. **Play from here** continues from your position. Use **Play full journey** in the menu to start at the digital brain. Select a project for a direct cut or press the SA logo to return to the brain. The standalone preview shares the street scene with the full journey in [Amman.html](../Amman.html).

Scroll or drag vertically to move in either direction. Arrow keys and the footer controls move between stops. You can also click the ticket, the displays and the card table. Escape stops playback. Reduced motion skips animated jumps and turns off automatic playback.

| Standalone link | Interactive scene |
| --- | --- |
| [e-shobak](Street.html#e-shobak) | See a ticket on the phone, then enter the theatre. |
| [Badna Mi](Street.html#badna-mi) | Follow a delivery truck and record a bottle exchange and a coupon. |
| [KAHOUL](Street.html#kahoul) | Follow an athlete to the calisthenics studio, watch pull-ups and muscle-ups, then open an assigned day. |
| [OAUTH](Street.html#oauth) | Open an audiobook app with the same library account. |
| [Marketplace](Street.html#marketplace) | Browse two independent sellers and switch catalogs at the counter. |
| [PC Paleh](Street.html#pc-paleh) | Inspect a graphics card and its individual listing. |
| [Cash Station](Street.html#cash-station) | Start and end a console session from a register and see the receipt. |
| [BSS](Street.html#bss) | View four Baloot players in opposing pairs, then see them play a trick. |

The venues, characters, account, items, prices and activity records illustrate the projects. The preview makes no bookings, authentication requests, payments or changes to live data. Buildings along the featured street are original scenery. The surrounding geography uses [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) via the parent project's [Irbid data](../assets/north.deflate) under ODbL. The brain mesh, font credits and source information are in [the parent documentation](../README.md).

Run `node street-preview/build.mjs` from the amman directory after installing the parent dependencies. The build embeds just the nearby Irbid buildings and roads from the northern dataset. It only updates the standalone study. `route.js` holds the camera keys, project stops and clickable surfaces. `training.js`, `market.js` and `night.js` each build two neighboring locations.
