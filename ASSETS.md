# Profile 素材

[观察之眼](assets/atlas/eye.png) 是用户提供的 1585 × 992 原图。显示时按 [构图总稿](modules/scene/composition/canvas.js) 的圆心与直径取景。圆窗、楼里的第五扇窗和鲸眼共用这张图。

[分层画稿](assets/etchings/) 以原图为风格参考，使用内置图像生成工具逐张绘制，由 Sharp 按原尺寸导出 WebP（quality 89，grove 和 folds 为 92，effort 5）。[景片](modules/eye/plates.js) 负责取景和对齐。替换画稿时要校对火山口、地平线和鲸眼的位置。

- `horizon` 是远山。`basalt` 和 `scree` 跨过相邻地形的交界。`volcano`、`grove`、`dunes` 和 `town` 串成横向循环的长卷。林外树冠和林内叶片共用金色叶脉。
- `folds` 在地表下交替镜像铺设，`gear` 单独转动。`depths` 是海底，`whale` 和鱼群单独游动。
- `sun`、`moon` 和 `canopy` 也用于窗景。月相由 SVG 遮罩控制，星轨、桥和楼房立面由代码绘制。
- [长桥女骑手](modules/eye/rider.js) 是手绘 SVG。圆形首页和星仪用简化的车轮，首页用小范围的底色覆盖原图上的旧骑手。长桥近景按桥面位移计算车轮、踏板和双腿的位置。

旧版[树木](assets/vegetation/tree.png) 保留透明背景的原稿与同尺寸的 [WebP](assets/vegetation/tree.webp)。原稿使用内置图像生成工具，WebP 由 Sharp 以 quality 87、effort 5 导出。

[罗盘](assets/mark.svg) 和 [纸纹](assets/grain.svg) 沿用原站设计。地图图稿与路线表保存在 [map](map/) 目录。

## assets/vegetation/tree.png

Final prompt:

Use case: style-transfer / background-extraction. Use the supplied image as the reference for art direction only. Recreate an independent cutout asset, not the whole scene. Match its tactile architectural collage, watercolor and gouache on aged paper, subtle grain, irregular hand-cut edges, orthographic front elevation, muted natural pigments. Preserve painterly material details. No text, labels, logos, user interface or watermark. A real alpha-transparent background, no white or cream rectangle, no checkerboard drawn into the image. Subject alone with a little clear padding, fully visible. Subject: one single lush small deciduous tree, irregular oval crown of olive and moss-green foliage, fine visible brown trunk, delicate slightly broken leaf silhouette, realistic botanical proportions translated into painterly collage. No planter, grass, ground, shadow rectangle, sky, other trees or architecture. Tree trunk base is near the bottom; fully visible. Portrait cutout.
