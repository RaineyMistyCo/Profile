# Profile 素材

[观察之眼](assets/atlas/eye.png) 是用户提供的 1585 × 992 原图。显示时按 [构图总稿](modules/scene/composition/canvas.js) 的圆心与直径取景。圆窗内的图案和其他场景的 SVG 分开绘制。

[树木](assets/vegetation/tree.png) 保留透明背景的原稿，运行时使用同尺寸的 [WebP](assets/vegetation/tree.webp)。原稿使用内置图像生成工具，WebP 由 Sharp 以 quality 87、effort 5 导出。

[罗盘](assets/mark.svg) 和 [纸纹](assets/grain.svg) 沿用原站设计。地图图稿与路线表保存在 [map](map/) 目录。

## assets/vegetation/tree.png

Final prompt:

Use case: style-transfer / background-extraction. Use the supplied image as the reference for art direction only. Recreate an independent cutout asset, not the whole scene. Match its tactile architectural collage, watercolor and gouache on aged paper, subtle grain, irregular hand-cut edges, orthographic front elevation, muted natural pigments. Preserve painterly material details. No text, labels, logos, user interface or watermark. A real alpha-transparent background, no white or cream rectangle, no checkerboard drawn into the image. Subject alone with a little clear padding, fully visible. Subject: one single lush small deciduous tree, irregular oval crown of olive and moss-green foliage, fine visible brown trunk, delicate slightly broken leaf silhouette, realistic botanical proportions translated into painterly collage. No planter, grass, ground, shadow rectangle, sky, other trees or architecture. Tree trunk base is near the bottom; fully visible. Portrait cutout.
