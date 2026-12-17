# Profile artwork and library sources

## The Living Atlas

The four WebP plates in assets/plates were generated with the built-in image_gen tool for this edition and encoded locally. islands.webp is an imaginary engraved island chart with seven landmarks. keeper.webp shows a fictional cartographer seen from behind. specimens.webp is a botanical triptych of cacao, a whisky glass with barley and oak, and Sichuan pepper. night.webp is the imaginary observatory landscape. The illustrations are artistic interpretations. Logo, map pictograms, beacon, birds and sailing boat are local SVG drawings. Optional sea ambience uses synthesized filtered noise.

The coastline in assets/plates/land.svg uses Natural Earth via world-atlas 2.0.2 land-50m.json (https://github.com/topojson/world-atlas), projected with d3-geo geoEquirectangular to a 1000 × 500 viewBox. License in land-LICENSE.txt. Atlas markers use longitude and latitude, with Port Vila marking Vanuatu.

Latin typefaces are EB Garamond (regular and italic) and Cormorant Garamond (semibold) from Fontsource. The WOFF2 files and OFL licenses are bundled under assets/fonts/.

## Original street scene

Six cutout illustrations were created with the built-in image_gen tool, using the user's supplied image as an art-direction reference. Their alpha transparency is preserved in PNG files. These are imagined buildings and landscape elements, not actual university buildings or personal photographs. The supplied reference is used only for the no-script fallback; the interactive scene is assembled from independent objects.

Reference supplied by the user: codex-clipboard-13351701-221f-4d91-9ad0-76cbad3d9662.png.

## assets/buildings/academy.png

Final prompt:

Use case: style-transfer / background-extraction. Use the supplied image as the reference for art direction only. Recreate an independent cutout asset, not the whole scene. Match its tactile architectural collage, watercolor and gouache on aged paper, subtle grain, irregular hand-cut edges, orthographic front elevation, muted natural pigments. Preserve painterly material details. No text, labels, logos, user interface or watermark. A real alpha-transparent background, no white or cream rectangle, no checkerboard drawn into the image. Subject alone with a little clear padding, fully visible. Subject: one single modest limestone academic building, broad pale warm cream and sandstone facade, stepped asymmetric roofline and a few tall narrow shadowed window openings, restrained late-modern architecture. A single building only, not a group of buildings. No trees, grass, people, ground plane, sky or scenery. Base horizontal near the bottom of the cutout. Vertical architectural illustration. This is an imagined scene object, not a depiction of an actual university campus.

## assets/buildings/atelier.png

Final prompt:

Use case: style-transfer / background-extraction. Use the supplied image as the reference for art direction only. Recreate an independent cutout asset, not the whole scene. Match its tactile architectural collage, watercolor and gouache on aged paper, subtle grain, irregular hand-cut edges, orthographic front elevation, muted natural pigments. Preserve painterly material details. No text, labels, logos, user interface or watermark. A real alpha-transparent background, no white or cream rectangle, no checkerboard drawn into the image. Subject alone with a little clear padding, fully visible. Subject: one freestanding tall terracotta-red rectangular studio tower, oxidized reddish plaster and rust pigments, tiny irregular slit windows, subtly uneven vertical edges, flat rooftop, almost straight-on front elevation with a very narrow darker side. One tower only, no adjacent blocks. No trees, people, grass, ground, sky or scenery. Entire building fits vertically with its base at the bottom. Imagined architecture.

## assets/buildings/library.png

Final prompt:

Use case: style-transfer / background-extraction. Use the supplied image as the reference for art direction only. Recreate an independent cutout asset, not the whole scene. Match its tactile architectural collage, watercolor and gouache on aged paper, subtle grain, irregular hand-cut edges, orthographic front elevation, muted natural pigments. Preserve painterly material details. No text, labels, logos, user interface or watermark. A real alpha-transparent background, no white or cream rectangle, no checkerboard drawn into the image. Subject alone with a little clear padding, fully visible. Subject: one medium-height ochre and sun-warmed yellow library building, simple rectangular front elevation, flat roof, subtle weathered plaster grain, two or three restrained vertical recessed openings. One building only. No trees, grass, people, soil, sky or landscape. Entire building visible as a vertically oriented cutout. Imagined architecture, not a real institution.

## assets/vegetation/tree.png

Final prompt:

Use case: style-transfer / background-extraction. Use the supplied image as the reference for art direction only. Recreate an independent cutout asset, not the whole scene. Match its tactile architectural collage, watercolor and gouache on aged paper, subtle grain, irregular hand-cut edges, orthographic front elevation, muted natural pigments. Preserve painterly material details. No text, labels, logos, user interface or watermark. A real alpha-transparent background, no white or cream rectangle, no checkerboard drawn into the image. Subject alone with a little clear padding, fully visible. Subject: one single lush small deciduous tree, irregular oval crown of olive and moss-green foliage, fine visible brown trunk, delicate slightly broken leaf silhouette, realistic botanical proportions translated into painterly collage. No planter, grass, ground, shadow rectangle, sky, other trees or architecture. Tree trunk base is near the bottom; fully visible. Portrait cutout.

## assets/vegetation/reeds.png

Final prompt:

Use case: style-transfer / background-extraction. Use the supplied image as the reference for art direction only. Recreate an independent cutout asset, not the whole scene. Match its tactile architectural collage, watercolor and gouache on aged paper, subtle grain, irregular hand-cut edges, orthographic front elevation, muted natural pigments. Preserve painterly material details. No text, labels, logos, user interface or watermark. A real alpha-transparent background, no white or cream rectangle, no checkerboard drawn into the image. Subject alone with a little clear padding, fully visible. Subject: one airy individual clump of tall wetland reeds and fine meadow grasses, a few cattail seed heads, slender curved stems in moss green, olive, golden straw and dark brown. Dense little tuft at the bottom, airy translucent tips, natural asymmetry. No vase, ground, soil cross-section, trees, sky, person or scenery. Fully visible tall portrait cutout.

## assets/backgrounds/wetland.png

Final prompt:

Use case: style-transfer / background-extraction. Use the supplied image as the reference for art direction only. Recreate an independent cutout asset, not the whole scene. Match its tactile architectural collage, watercolor and gouache on aged paper, subtle grain, irregular hand-cut edges, orthographic front elevation, muted natural pigments. Preserve painterly material details. No text, labels, logos, user interface or watermark. A real alpha-transparent background, no white or cream rectangle, no checkerboard drawn into the image. Subject alone with a little clear padding, fully visible. Subject: one wide oval organic cutout of a secluded miniature wetland habitat, shallow tranquil pale-green pond in the middle, delicate forest trees and ferns behind, soft rocks and reeds around the sides. Recreate the quiet layered ecological collage in the bottom central pocket of the reference. Rich forest texture, muted sage, moss and golden-green. No buildings, no people, no sun, no sky rectangle, no labels, no geological soil band. The landscape has an irregular feathered hand-cut silhouette against true alpha transparency. Wide landscape orientation, composition fills its cutout.

## Native SVG artwork

Sky, sun, cloud shapes, road, geological strata and habitat mask are native SVG scene objects. Walking and cycling figures are independently instantiated SVG silhouettes with named joints and wheel groups in assets/characters/silhouettes.js; they are decorative, not identifiable portraits.

## GSAP

Pinned runtime: GSAP 3.15.1, downloaded from https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js using npm registry metadata. It is served locally from assets/vendor/gsap.min.js. Original license information remains in the vendor file and source.json. License: https://gsap.com/standard-license . Official API references: https://gsap.com/docs/v3/GSAP/gsap.to()/ and https://gsap.com/docs/v3/GSAP/gsap.ticker/ . No ScrollTrigger, Three.js, WebGL or game engine is used.

