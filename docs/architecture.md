# Portfolio architecture

## Boot and rendering

TanStack Start prerenders the [root document](../src/routes/__root.tsx) and [index route](../src/routes/index.tsx). The React [portfolio](../src/app/Portfolio.tsx) mounts once for all six chapters. It creates the controls before dynamically importing [the browser runtime](../src/main.js). The effect owns an AbortController to disconnect input listeners, observers, animation callbacks, asset requests and audio when unmounted. The Three.js renderer is disposed on cleanup. Each boot copies the employment records because terrain generation annotates them with roof geometry. [scene.js](../src/app/scene.js) owns the renderer, resize observer and frame loop. [navigation.js](../src/app/navigation.js) owns scroll position, keyboard and touch input, GSAP tweens and direct chapter jumps. [hud.js](../src/app/hud.js) synchronizes the DOM with the current frame.

| Feature | Responsibility |
| --- | --- |
| [Geography](../src/features/geography/) | Decode terrain and buildings, calculate height and draw the regional map. |
| [Studio](../src/features/studio/) | Build the room, fingerprint, rack and camera curves used on both visits. |
| [Experience](../src/features/experience/) | Move between roofs and project the map labels. |
| [Skills](../src/features/skills/) | Convert the two-city overview into the brain and draw the eight models. |
| [Projects](../src/features/projects/) | Share the outgoing skills camera, follow the visitor and return over the Irbid rooftops. |
| [Contact](../src/features/contact/) | Project the composer on the monitor, simulate the packet journey and prepare mail drafts. |

## Web and offline builds

[The router](../src/router.tsx) keeps the document at `/`. Its index route updates the URL hash through a replace navigation, preserving search parameters and skipping automatic scroll resets. The camera remains in control of the native scroll position. The UI keeps the same mounted React tree when a chapter changes.

[Vite](../vite.config.ts) builds fingerprinted geometry, fonts, scripts and CSS into `build/client/`. The static host needs only that directory. The [offline entry](../src/offline.tsx) mounts the same portfolio using React DOM and local history. The [offline bundler](../scripts/bundle.mjs) embeds the geometry, CV and fonts for use with `file://`. Both builds load the same Three.js and GSAP code.

[TanStack Form and Zod](../src/features/contact/ContactPanel.tsx) manage the local draft. The delivery controls remain in the same studio. Previewing the simulation sends no request. Opening the mail app prepares a draft for the visitor to send.

## Boundaries

The [dependency check](../scripts/boundaries.mjs) checks the import graph from both the router and the offline entry with esbuild. Every JavaScript or TypeScript module under `src/` must be reachable. Cycles, references into the archive and imports between features fail the check. The app passes the necessary objects across feature boundaries, including the studio rack used in Contact and the brain layer used by Projects.

- `shared/` holds drawing primitives, coordinate transforms, math and DOM helpers.
- `content/` holds typed records. Keep these independent of the renderer.
- `tour/` computes stops, route aliases, shortcuts, easing and skill selection from the content.
- `features/` builds and updates the scenes. Each feature can use its own modules and the three layers above.
- `app/` coordinates the features. A feature never imports the app.

Strict TypeScript covers React components, routing, the data, timeline, navigation calculations, interpolation and email composition. Rendering and DOM modules are JavaScript. Biome checks both languages. Browser tests exercise the compiled HTML.

## Navigation contracts

The [timeline](../src/tour/timeline.ts) maps stable IDs to positions. The [baseline](../tests/baseline.json) captures the 44 existing public stops. Keep old URLs reachable if adding or renaming a section. The aliases `#the-city`, `#layers` and `#delivery` are also supported.

Menu links and the logo use a short fade with a single camera jump. Arrows travel to adjacent stops. A manual wheel action cancels an automatic move. [Shortcut planning](../src/tour/motion.ts) preserves endpoints while the visitor reverses an arc. Reduced motion uses the nearest stop.

Project keyframes use a local coordinate along the street. Use `streetTime` and `streetX` to convert between local and global values. The project menu is derived from moments with matching storefront IDs. Verify the camera direction, active screen and return path when changing a storefront. Project demos, including transactions, are illustrative.

## Verification

Run `pnpm check` and `pnpm test:browser`. The browser suite serves the prerendered client locally and opens the offline export in Chromium and checks both directions, chapter jumps, project actions, email validation, the simulated delivery and the text fallback. Check the transitions on a physical phone when changing gesture handling or the mobile keyboard layout.

For an embedded full-tour preview, run `node scripts/build.mjs <output-directory> 0 projects`. This optional mode generates an interactive embed and a frame at the numeric sample position using the same bundle. Keep preview outputs outside the hosting directory.
