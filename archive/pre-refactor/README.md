# The Life of a Developer

An interactive pixel-art portfolio set in Amman. Each chapter has a single playable screen. A loading illustration tracks asset decoding, font readiness and the first paint.

## Preview

Use Node 24+ and npm. In this folder run `npm ci` on a fresh checkout, then `npm run dev`. The [local preview](http://127.0.0.1:5147/#home) uses port 5147. Run `npm test` for route, motion, content and asset checks. Run `npm run build` to type-check and build into `build/`. Serve that folder at the origin root or use `npm run preview`.

The v5 site and its hosting manifest still refer to `dist/`. Building this redesign leaves those files unchanged. No publication is configured for this build.

## Navigation

| Chapter | Link | Interaction |
| --- | --- | --- |
| Home | #home | Start from the rooftop, with Sulejman and the tabby seated |
| About me | #about | Inspect objects around the desk and walk to the station |
| Experience | #experience | Choose one of five stops, then open the role |
| Skills | #skills | Inspect a device and follow its example |
| Projects | #projects | Select one of eight buildings and expand a usage example |
| Contact | #contact | Write a draft, copy the address, open profiles or download the CV |

- Wheel movement and touch drags set the camera position directly. A stationary input leaves it there, including between sections. Between the room and the train, hold an arrow or A/D to walk and release it to stop. Select **Walk to the station** or press Page Down for a continuous walk. Select **Pause** to stop it. Elsewhere arrows and Page Up/Down step between chapters. Home and End jump to the endpoints. Escape, wheel or touch can interrupt a programmed trip.
- [Walk in Amman](http://127.0.0.1:5147/#walk), [wait for the train](http://127.0.0.1:5147/#platform), [board](http://127.0.0.1:5147/#boarding) or [walk down the aisle](http://127.0.0.1:5147/#aisle). These links point inside a single transition. Reloading a link starts at its named landmark.
- Choose Chapters or a marker for direct travel. In-scene links include `#about-3`, `#stop-5`, `#skill-4`, `#e-shobak` and `#cash-station`. Old route names are mapped in `src/journey.ts`. Navigation replaces the current hash.
- Ask AI opens with the terminal icon or slash key. Answers are retrieved locally in Arabic and English. No message is submitted to a remote AI service. The contact form opens a draft in the visitor's email client.
- The five company and title pairs are explicitly marked as samples. Replace them with verified history before sharing with recruiters.

## Editing

- `src/scenes/` contains one TypeScript module and stylesheet per chapter. `src/scene.ts` defines the interface.
- `src/main.ts` coordinates GSAP, ScrollTrigger, dialog focus, loading and chapter links. Canvas 2D draws the paintings and sprites. CSS moves each section and its buttons together.
- `src/journey.ts` holds route aliases, reading intervals, reversible transition geometry and actor visibility. Reduced motion skips programmed travel.
- `src/walk.ts` coordinates the desk, steps, street, arch, train arrival, opening doors and aisle. `src/walker.ts` draws the characters from illustrated parts and moves their limbs by distance. `src/scenes/experience.ts` masks the scenery to four panes.
- `src/character.ts` draws the compact sprites on the rooftop and in later scenes. `src/data.ts` contains the editable portfolio records. Keep project art, map signs, device destinations and terminal answers in the same order.
- `src/terminal.js` handles the bilingual terminal and `src/sound.ts` handles opt-in music and navigation tones.
- [Production art](storyboard/production.md) records the background references and prompts. Older experiments are kept in `storyboard/prototype/` and `storyboard/studies/`, outside the build.
