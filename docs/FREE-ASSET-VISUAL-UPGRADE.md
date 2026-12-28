# Free asset and visual upgrade

Budget: **$0 spent.** No account creation, paid generation, subscription, paid dependency or production deployment. Scope: existing `/experience/` development branch and PR #1 preview.

## What changed

- Replaced both visible primitive mannequins with textured, rigged Microsoft Rocketbox adults. Locally hosted glTF binaries use meshopt compression and embedded WebP textures. The female customer and male creative use the matching licensed `sit_table_idle` body-animation clips through Three.js AnimationMixer; this is subtle seated movement, not bespoke keyboard-contact animation.
- Added a real scanned CC0 succulent (6,097 triangles), shared between floor and shelf compositions. Removed the cartoon leaf blocking and the unused photographic foliage request from the old courtyard renderer.
- Retained the reusable room geometry and scroll camera path. Added warm plaster finishes, a window recess and sill, timber shelving and books, baseboards, a cobalt studio surround, artwork, upholstered chairs and caster bases, keyboards, mice, a brass lamp, and a blue sculptural object. These additions are original 3D geometry, not CSS illustrations or photographic backgrounds.
- Added CC0 wood color/normal/roughness maps. Three 1K maps are encoded to WebP, reducing their combined transfer from 1,661,552 to 360,682 bytes. Texture color space is sRGB only for color maps; normal and roughness remain linear.
- Rebalanced ambient/fill/daylight, added one tightly bounded shadow-casting light covering the active rooms, corrected desk/monitor proportions and chair placement, and restored white material modulation on the portfolio phone screen.
- Preserved the six chapter captions, native reversible scroll, purchase navigation, skip, keyboard range control and paired HTML portfolio players. The 3D screens display selected project posters; actual video playback remains in the accessible paired gallery.

This is a substantial free-asset visual pass, **not a claim that all six chapters now have final cinematic art direction or bespoke character performances**. See the remaining work below.

## Audit of temporary content

| Existing model/material/animation | Decision and current treatment | Remaining refinement |
|---|---|---|
| Two box/capsule mannequins, sphere heads and primitive clothing | Replaced when licensed humans load; hidden fallback geometry retained only if a character request fails, with an explicit preview label | Curate alternative free outfits if desired; these adults are semi-realistic, not photorealistic digital doubles |
| Procedural forearm typing and head-turn tracks | Stopped on successful character replacement; native rigged seated clips now run in AnimationMixer | Custom typing, sketching, reaction and colleague-turn choreography with actual hand/object contact |
| Home-office floor slab and flat procedural finish | Reuse slab; new physically shaded wood surface with CC0 maps and correct texture channels | More localized wear/edge detail if a close-up requires it |
| Home-office walls | Reuse structural geometry; warm cream finishes, baseboard, window recess, art and shelving create hierarchy | Finish the room enclosure and out-of-window view for any new camera angles |
| Home desk, supports and monitor | Reuse geometry; reduce tabletop/monitor scale, improve wood, add peripherals and lamp | Bevel major close-up desk edges and refine monitor stand/cable detailing |
| Notebook, cobalt paper, yellow star, cup | Retain original geometry and brand motif; improved surrounding material/light context | Detail cup interior/handle and notebook pages for dedicated macro shots |
| Primitive chair seats/supports | Improve rather than source a large chair package: upholstered backs/seats, armrests, five-spoke bases/casters | Final ergonomic silhouette and stitching if a camera lingers close |
| Adjacent studio workstation | Retain spatial foundation; cobalt surround, wood slats, warmer floor and original sculptures/details | Build out the discovery-call/moodboard composition and more intentional staging |
| Moodboard and rectangular paper notes | Retain original objects/star continuity | More tactile torn-paper edges, handwriting and structured client-reference content |
| Wireframe-to-solid creation object | Retain genuine 3D geometry, scroll-controlled material transition and elapsed-time rotation | Replace its simple faceted demonstration shape with a more meaningful custom brand object after direction review |
| Procedural floor plant / stylized leaves | Replaced with Poly Haven Potted Plant 04 | Optional larger realistic foliage only if it fits the triangle/texture budget |
| Existing sculptural seating, pink half-disc, cobalt objects | Reuse authored geometry/PBR materials; new studio torus-knot accent is original geometry | Curate composition; not every abstract object needs to move |
| Legacy courtyard/studio shell, doors, timber ceiling, glass, stone and reflector at x≈0 | Retained as reusable architecture; the active narrative camera remains in rooms at x≈60–66; planar reflector disabled during this narrative | Do not mistake this unused legacy shell for a newly finished environment |
| Legacy photographic olive billboards | Loading removed from the active renderer | Any future courtyard should use optimized 3D plants rather than these billboards |
| Canvas screen labels / simulated purchase / onboarding visualization | Preserved; illustration never invokes Stripe or actual onboarding submission | More expressive screen content can be authored without changing the real funnel |
| Final desktop and phone geometry | Reused; actual selected posters mapped onto both devices | More polished device materials/bezels; paired gallery remains the functional video display |
| Camera spline, normal scroll controller and chapter state | Reused, including reversible direction and text timing | Art-direct camera compositions/doorway wipe pacing after this asset review; this pass does not claim a complete film edit |
| Environment lighting / shadows | Rebalanced, warm key and cool fill; one active local shadow frustum | Shot-specific light shaping and selected material finishing |

## Source and license verification

Only the assets listed as integrated below were added. Free-download availability was not treated as permission to redistribute.

| Source | Exact asset / finding | Decision |
|---|---|---|
| Microsoft Rocketbox | [Original library](https://github.com/microsoft/Microsoft-Rocketbox), [MIT license](https://github.com/microsoft/Microsoft-Rocketbox/blob/master/LICENSE.md) | Integrated Female_Adult_01 and Male_Adult_01 with matching female/male animation sets. MIT permits commercial use, modification and distribution; copyright and permission notices included locally. No Microsoft endorsement implied. |
| Rocketbox web conversion | [ch-bas/rocketbox-threejs](https://github.com/ch-bas/rocketbox-threejs), release v0.3.0 | Official release GLBs verified against release index SHA-256 values. Conversion revision `fe29e3318b3b56953ecef76818da7394b39de35b`; original model revision `0943055db6ec570bcef9f2c8b41c9e5467c808f9`. Original MIT and conversion MIT notices preserved separately. Reduced demo fixtures were not used. |
| Poly Haven | [Wooden Floor 01](https://polyhaven.com/a/wooden_floor_01), Charlotte Baglioni / Rico Cilliers | Integrated 1K diffuse, OpenGL normal and roughness maps; CC0. [License explicitly permits commercial use and raw-file redistribution](https://polyhaven.com/license); attribution voluntary and retained. |
| Poly Haven | [Potted Plant 04](https://polyhaven.com/a/potted_plant_04), James Ray Cock | Integrated individual CC0 glTF asset. Chosen over Potted Plant 02 (69,806 triangles) for its 6,097-triangle budget. Original geometry retained; texture encoding/URIs changed to WebP using EXT_texture_webp. |
| ambientCG | [License](https://docs.ambientcg.com/license/) | Valid CC0 alternative permitting commercial raw-file distribution; no individual ambientCG asset imported in this pass because the selected Poly Haven materials fit the need. |
| Kenney | [Furniture Kit](https://kenney.nl/assets/furniture-kit), CC0 on the individual asset page | Reviewed, not imported: its simplified visual style conflicts with the requested realistic direction. No donation or paid bundle purchased. |
| Mixamo | [Adobe community licensing FAQ](https://community.adobe.com/questions-696/mixamo-faq-licensing-royalties-ownership-eula-and-tos-589400?lang=en) | Not imported. Commercial-project permission does not resolve raw-model/animation distribution restrictions for public GitHub/web-delivered files. The MIT alternative avoids that ambiguity and requires no Adobe account. |
| Sketchfab | [License entry point](https://sketchfab.com/licenses) | No asset imported. Asset-specific license verification and download access would be necessary; the license page was not accessible through the research tool. No blanket Sketchfab license assumption made. |
| Three.js / meshoptimizer | Existing Three.js 0.188.0 package: GLTFLoader, SkeletonUtils, BufferGeometryUtils and bundled meshopt decoder | Self-hosted MIT software; Three.js notice retained in `experience/vendor/three-LICENSE.txt`, meshoptimizer notice in the asset license folder. No runtime CDN or paid dependency. |

Machine-readable provenance: [ASSET-LICENSES.json](ASSET-LICENSES.json). It records exact download URLs, archive members where applicable, source/conversion information, local byte sizes and SHA-256 checksums. Notices are in `experience/assets/licenses/`.

## Browser budget and loading

| Resource | Desktop | Narrow screen / Save-Data |
|---|---:|---:|
| Female actor | 8,732 triangles; 1,284,072 bytes | 5,160 triangles; 577,888 bytes |
| Male actor | 7,440 triangles; 1,169,500 bytes | 4,481 triangles; 553,100 bytes |
| Shared-per-gender animation GLBs | 2,912,336 bytes combined | Same; loaded once per gender |
| Wood maps | 360,682 bytes | Same 1K set |
| Succulent geometry and 1K maps | Approximately 0.71 MB | Same small 6,097-triangle model |

Only the chosen actor LOD downloads. Character/plant loading begins as the canvas approaches the viewport. Geometry compression and embedded WebP are already present in the released character GLBs; the plant retains its small source geometry and uses WebP PBR maps. KTX2 is not introduced or falsely claimed. The two succulent instances share mesh/material resources. Keyboard keys are instanced. Rendering caps pixel ratio, reduces resolution after sustained slow callback cadence, pauses offscreen/hidden, and keeps the existing reduced-motion/manual-position behavior. Callback cadence is not proof of GPU-presented FPS; no universal frame-rate guarantee is made.

No portfolio MP4 is fetched until the visitor presses its Play button. Project switching removes both prior video elements. The current visual pass adds roughly 6 MB of selected desktop assets (less for mobile), not the whole 115-character library or source archives. Source download caches remain outside the website repository.

## Essential versus optional next work

**Essential assets blocked by manual access: none.** No user download, external account or payment is needed for the integrated asset set.

Essential finishing work can be authored using existing tools at $0: keyboard-contact animation, closer chair/desk detailing, discovery-call/moodboard content, chapter-specific screen actions and camera/light composition. The approved narrative remains; these are further production refinements rather than missing paid dependencies.

Optional: additional scanned lounge seating, larger plants, custom hero sculpture, more wardrobe options or a bespoke character. Use individually verified CC0/MIT sources or original Blender modeling first. No paid asset is currently proposed or necessary; any future paid proposal must include exact item, link, price, redistribution license, free alternatives and creation option before approval.

## Validation

- Existing 12 offer/routing/motion/path regression checks pass. The legacy nine-beat path unit tests do not establish visual quality of this six-chapter renderer.
- Added asset validation checks verify local manifest hashes, glTF containers/rigs, animation availability and local module dependency resolution.
- Browser inspected at 1440×900 and 390×844: two real skinned humans loaded, plant loaded, desktop mid/mobile low LOD selected, camera changed perspective, creation chapter rendered and final devices displayed selected project artwork. No console errors/warnings in the inspected local asset pass.
- Pause held both animation time and sampled bone pose constant. Keyboard range navigation reached the final chapter and returned toward the beginning. Mobile navigation reached Our Work.
- Both DataQuant video buttons created the appropriate desktop/mobile video elements; switching to Sigma OS removed both. Correct paired aspect ratios remain on mobile.
- Purchase acknowledgment opened from the persistent $1,500 CTA with original scope, two revision rounds, timing and refund text. No payment was triggered. Original payment/config/onboarding/Calendly/terms files are excluded from this change.
- Reduced-motion/no-WebGL behavior remains available; new failure handling cancels rendering and exposes the fallback/skip/offer. Physical low-end devices and broad browser coverage still need separate real-device review.

Keep PR #1 unmerged. Review the preview before any further production-art decisions or production release.
