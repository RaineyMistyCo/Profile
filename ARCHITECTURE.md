# Profile

入口为 [index.html](index.html)。这是静态网站，可以直接打开，也可以把仓库根目录作为站点根目录托管。原有的 [预览地址](previews/eye.html) 转到同一入口。

## 画幅

- [空间总控](modules/scene/composition/canvas.js) 的 `compositions` 管圆的位置、场景比例、入口、地平线和星位。`atlas` 管地图布点和资料排版。旧画纸的几何参数与图层计算仍保存在同一目录。
- [基础布局](layout/layout.css) 和 [页头适配](layout/responsive.css) 给页头留出真实高度。场景按余下的容器尺寸计算，认证状态变化时也能重新构图。Estate 接入在 HTML 页头，组件负责印章、核验链接和状态，脚本失败时保留初始提示。
- [观察之眼](modules/eye/eye.js) 管当前场景、进入和原路返回。沿环线回到已打开的场景时复用原画面。[景片](modules/eye/plates.js)、[场景动作](modules/eye/cycles.js)和[隐藏场景](modules/eye/ark.js)共用这一套入口。素材来源见 [ASSETS.md](ASSETS.md)。

## 地图与资料

[地点](modules/atlas/pages.js) 和 [路线](map/routes.js) 是地图的数据源。[地图](map/map.js) 提供直达和环线，[阅读页](map/reader.js) 处理地址、历史记录与站点资料，[排版](modules/atlas/fit.js) 负责翻页。进入地图时暂停画面交互，退出后继续原来的探索。地图从 [#map](index.html#map) 单独进入，画面上不放导航和提示。地址如 `#education` 仍然可以直接分享。

[个人资料](content/) 是内容原稿。线上由 [资料读取器](modules/reading-panel/content.js) 读取 JSON。编辑后运行 `node scripts/sync-content.mjs`，更新本地打开或禁用脚本时使用的 HTML 副本。

## 检查

在 Profile 目录运行 `node tests/atlas.cjs` 和 `node tests/routes.cjs` 核对地点、连通性与环线。浏览器测试需要 Playwright 和 Edge。运行 `node tests/eye.cjs` 检查场景循环、鼠标和触屏，运行 `node tests/browser.cjs` 检查地图、返回、翻页和认证脚本加载失败时的提示。
