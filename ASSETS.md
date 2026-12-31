# Profile 素材

[观察之眼](assets/atlas/eye.png) 是用户提供的 1585 × 992 原图。显示时按 [构图总稿](modules/scene/composition/canvas.js) 的圆心与直径取景。圆窗、楼里的第五扇窗和鲸眼共用这张图。

[分层画稿](assets/etchings/) 以原图为风格参考，使用内置图像生成工具逐张绘制，由 Sharp 按原尺寸导出 WebP（quality 89，grove 和 folds 为 92，pine-path 和 caravan 为 93，effort 5）。[景片](modules/eye/plates.js) 负责取景和对齐。替换画稿时要校对火山口、地平线和鲸眼的位置。

- `horizon` 是远山。`basalt` 和 `scree` 跨过相邻地形的交界。`volcano`、`pine-path`、`caravan` 和 `town` 串成横向循环的长卷。长桥使用同一组画稿，地标之间留出远山和天空。
- `strata` 提供地下剖面。红岩上缘和画稿使用同一组投影坐标，`gear` 在岩层之间转动。桥下和海底沿用 `depths`，`whale` 和鱼群单独游动。
- `sun`、`moon` 和 `canopy` 也用于窗景。月相由 SVG 遮罩控制，星轨、桥和楼房立面由代码绘制。
- [长桥女骑手](modules/eye/rider.js) 是手绘 SVG。圆形首页和星仪用简化的车轮，首页用小范围的底色覆盖原图上的旧骑手。长桥近景按桥面位移计算车轮、踏板和双腿的位置。

旧版[树木](assets/vegetation/tree.png) 保留透明背景的原稿与同尺寸的 [WebP](assets/vegetation/tree.webp)。原稿使用内置图像生成工具，WebP 由 Sharp 以 quality 87、effort 5 导出。

[罗盘](assets/mark.svg) 和 [纸纹](assets/grain.svg) 沿用原站设计。地图图稿与路线表保存在 [map](map/) 目录。

## 松林和沙丘

两张透明画稿均使用内置 imagegen 生成，分别以 `cedars` 和 `dunes` 的缩略图作为构图参考，以 `eye.png` 作为风格参考。以下为完整提示词。

### [松林小径](assets/etchings/pine-path.webp)

Illustration for an interactive artist's portfolio. Reference 1 is the previous forest composition only; reference 2 is the exact graphic language: ink and mineral pigment on warm ivory paper with carved flowing lines and an airy quiet sense of distance. Create a NEW, horizontal wide 2.5:1 isolated silhouette of a forest ridge only, transparent PNG. Like a rare old Japanese shin hanga print of a serene forest in the distance, still and full of space. A meandering sliver of an ivory footpath vanishes into a mist filled opening in the woods a bit right of center. Two unequal groups of airy slender Japanese cedars and pines, tallest on the left, sporadic windblown spreading high branches, conspicuous open spaces between trunks. Clear intricate individual trees with expressive hand-swept broad ink strokes, visible warm bark, graceful tapering boughs, a restrained palette going from deep blue pine and muted sage in front through pale celadon, warm parchment and faint amber in the distance. A very few small touches of burnt ochre autumn foliage. Crisp etched organic contours; islands of solid dark greens against the mist to read at small sizes. The trees rise from one continuous low, shallow, rocky embankment. A perfectly horizontal flat ground line at the bottom near 95% height. Both ends of the forest naturally trail down to nearly nothing on that baseline at far left and right, with clear margin beyond them. Big scene, fill the frame but all visible. True cutout, transparent sky above, behind and between trees. No mountains behind it, no sun, clouds, moon or birds. No houses, gate, shrine, people, water, frame, letters or UI. No cartoon foliage, no decorative swirling tree or giant trunk, no vector clipart, no photorealism, no blur.

### [沙丘驼队](assets/etchings/caravan.webp)

Wide isolated desert dune illustration on transparent background. First reference is the desired scene and style. Recompose it with extra space and complete the sand on BOTH ends so the entire silhouette of the dunes is visible, zero cropped vertical edges. Second reference shows the distinctive quiet atmospheric colored woodblock etching style. Wide 2.6:1 horizontal layout, right and left tips of sand must taper gently down into a perfectly flat horizontal baseline at 94% height with air on ALL sides. The entire warm sandy ridge has a natural graceful, asymmetric profile, as if a distant land seen across a vast plain. One large, elegantly curved, slender, windswept red-orange dune crest rising left of center, a lovely pale apricot ribbon of sand sweeping down in a long S curve across golden orange and burnt sienna flanks. A tiny procession of 3 camels led by a traveler in black ink silhouetted in profile on a saddle just right of center, as in the source. Small, distant paler dunes drift off to the right, tapering to the ground. Refined vintage Japanese woodcut with long parallel fine etched ink lines curving along the slopes, restrained stippling on flat pigments, sharp contours, luminous, quiet. Transparent sky, no frame, no rectangle, no sun or moon, no separate terrain, no shadows, no text, no embellishment. Must see the entire object as an isolated cutout.

## assets/vegetation/tree.png

Final prompt:

Use case: style-transfer / background-extraction. Use the supplied image as the reference for art direction only. Recreate an independent cutout asset, not the whole scene. Match its tactile architectural collage, watercolor and gouache on aged paper, subtle grain, irregular hand-cut edges, orthographic front elevation, muted natural pigments. Preserve painterly material details. No text, labels, logos, user interface or watermark. A real alpha-transparent background, no white or cream rectangle, no checkerboard drawn into the image. Subject alone with a little clear padding, fully visible. Subject: one single lush small deciduous tree, irregular oval crown of olive and moss-green foliage, fine visible brown trunk, delicate slightly broken leaf silhouette, realistic botanical proportions translated into painterly collage. No planter, grass, ground, shadow rectangle, sky, other trees or architecture. Tree trunk base is near the bottom; fully visible. Portrait cutout.
