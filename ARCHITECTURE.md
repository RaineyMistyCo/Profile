# Profile · 交互图鉴

直接打开 `index.html` 从工作室出发，`#home` 打开[六区全景](map/README.md)。宽屏左侧是资料和目录，右侧是圆形视窗。保留可复制的锚点。每次访问在浏览器历史中记录自己的来路，Escape 和站内返回优先退回实际上一站。直接打开分享地址时才按 parent 退出。运行 `node tests/atlas.cjs` 核对可达性与跨区路径。

- [行径表](modules/atlas/pages.js) 统一管理归属、标题、物件名称、目录 entries 和快捷入口 links。没有插画时显示可点击的文字物件。单独换画时，在空间总控里配置插画和入口，再给对应地点设置 art。已发布的档案用 `topic` 关联原有 JSON 和离线副本。
- [有向路网](map/routes.js) 把各地目录、跨区路径与环线合并去重。[行径地图](map/map.js) 负责直达、最短路径预览和沿环线行进。地图打开时 Escape 先合上地图。运行 `node tests/routes.cjs` 检查全图及移除区域入口后的强连通性，改动后核对[逐站表和总图](map/network.md)。
- [空间总控](modules/scene/composition/canvas.js) 中的 `atlas.page` 决定版心、页边距和页头。`atlas.compose(w, h, level)` 根据页头下方的净宽高，统一决定构图方向、文字栏宽、圆框、字号、行高和留白。行径地图的圆盘、刻度和小屏站位由 `atlas.chart` 控制。
- [单屏排版](modules/atlas/fit.js) 在场景切换、资料载入、字体就绪和画幅变化时重新测量。先收紧间距和目录，内容仍放不下再分页。站内返回保留页码。禁止依赖滚动、裁切或关闭浏览器缩放来容纳内容。运行 `node tests/browser.cjs atlas` 核对所有地点、手机横竖屏和长内容翻页。
- `atlas.illustrations` 用 `src` 指定插画，`crop` 从临时稿中选出画面。换成独立方图时移除 `crop`。按 1000 × 1000 的视窗坐标在 `targets` 中描述可点击轮廓，键名与目录的目标 ID 一致。
- [视窗和交互](modules/atlas/atlas.js) 共用一套图片、刻度和链接渲染逻辑。图内链接和目录指向相同的锚点，无需各写一套处理函数。

## 原有街区

访问 `index.html?frame=street` 使用原有的动态街区。以下构图、相机、动画和预览说明适用于街区。

这版将个人档案变成可以探索的二维街区。参考图仅提供纸张、水彩、建筑和地下生态拼贴的美术方向。正式交互画面由独立 SVG 对象和透明 WebP 叠合（保留 PNG 原稿），没有把一张背景图当作全部可交互内容。

## 维护入口

**调整构图从 [canvas.js](modules/scene/composition/canvas.js) 开始。** 直接编辑后刷新 index.html，无需构建。每个组件仍然负责自己的原画、局部路径、动画和交互。不要在 placement.js 或 layers.js 另存一份坐标。

- `paper` 和 `viewHeight` 使用 SVG 单位。改 `ground` 联动街道、建筑、人物、植被、天幕和地层。改 `sky` 调整天空圆面，太阳以圆心为参照。
- `frame` 控制整个场景的外框。默认 street。可在 index.html 后加 `?frame=circle`、`?frame=square` 或 `?frame=rectangle` 暂看不同裁切。size 是可用区域占比，ratio 是矩形宽高比。桌面 x、y 在余白中定位，窄屏随正文居中。
- `page` 控制主要版面尺寸与间距。组件 CSS 保留无脚本时的默认值。新参数在这里声明，组件用同名 CSS 变量读取。
- `objects` 描述原稿位置。给现有 `offset` 加上 `academy: [20, -5]` 右移 20、上移 5，把 `scale.academy` 改为 `0.9` 缩小一成。图像以底边中心为锚点。保留原始素材宽高，点击轮廓会随整体变换。图层顺序见 `layers`，地层展开位移见 `expansion`，阅读取景见 `camera`。
- `node tests/browser.cjs geometry` 在内存中试改总控，检查几何、点击与镜头。原稿对照测试用于核对默认值，有意改构图后会报告差异。

页面布局与插画构图分开维护。普通优化默认保留街区画面、点击范围、人物与植物运动、镜头以及资料原文。改动前先检查 modules.json 的范围与状态。

| 需要调整的内容 | 入口 |
|---|---|
| 页面网格、场景容器和断点 | layout/ |
| 顶栏、标题 | modules/navigation、intro |
| 栏目、锚点、阅读面板和播放控件 | modules/topic-index、reading-panel、playback |
| 配色、排版和全局样式 | shared/，由 profile.css 导入 |
| 画布、五层顺序与深度、52 个对象的位置尺寸 | modules/scene/composition/canvas.js |
| 美术定义 | modules/scene 下的 landscape、buildings、vegetation、characters、underground |
| 坐标以外的运动参数、时钟、人物关节、植物、视差、地层 | modules/scene/motion/ |
| 取景与过渡 | modules/scene/camera/ |
| 对象和资料的关联、点击区域、悬停、手势与键盘 | modules/scene/interaction/ |
| SVG 结构、渐变和遮罩 | modules/scene/renderer/ |

app.js 装配各模块。保留普通 defer 脚本和独立静态部署。PNG、WebP、参考图、纸纹和本地 GSAP 都沿用 assets/ 原路径。素材来源见 ASSETS.md。

## 场景组件

ProfileWorld.createScene(viewport, { intro, assetRoot }) 创建实例。容器内需要 data-world-svg。仅独立预览提供 data-world-tooltip 以检查对象标签。intro 可省略，assetRoot 默认空字符串，在 previews/ 下设为 ../。独立使用例见 previews/scene.html 和 previews/preview.js。每个页面使用一个活动场景，避免 SVG 渐变和遮罩的固定 ID 冲突。

- play、pause、setSpeed 控制街区时间。overview、focus(id)、selectTopic(id)、expandUnderground、collapseUnderground、resize 控制画面。
- onSelect 回调接收 topic、trigger、updateAddress，onExpand 接收地层展开状态，onClear 通知外部关闭资料。destroy 解除场景事件，停止时钟和补间，移除生成的图层。
- 按 ID 组合对象。新增建筑时，在 buildings/objects.js 录入美术，在 composition/canvas.js 定位。按需添加 interaction/targets.js 的栏目和命中区域，以及 motion/settings.js 的运动配置。保持定义和脚本顺序，避免改变遮挡和键盘顺序。
- 坐标空间为 1600 × 1120，普通街区和展开地层的取景高度分别为 800、1024。相机读取布局的 `--street-fit`。窄屏竖排允许横向拖动，横排展示完整街道。

基础字段为 `id`、`kind`、`x`、`y`、`width`、`height`。图片对象增加 `asset`。交互对象增加 `topic`、`label`。循环运动由 `motion` 描述。可选 `bounds` 描述非矩形地层的阅读区域，`focus` 描述镜头聚焦范围，`expansion` 描述地层展开的位移。

`modules/scene/renderer/render.js` 创建对象的固定位置、运动容器和美术容器。固定位置不被动画直接改写。`modules/scene/motion/engine.js` 只写运动容器和图层的变换。`modules/scene/camera/camera.js` 只写 SVG viewBox。动画、视差和镜头不会争抢同一个 transform。

图层为 landscape、underground、buildings、vegetation、community。每栋建筑、每棵树、每丛草、每个行人和每段地层都是独立对象。SVG 的地下色带和遮罩也分别定义，湿地图片 只是其中一个可替换的美术对象。

人物采用 `modules/scene/characters/silhouettes.js` 中的 SVG 美术工厂，运动模块只寻找命名关节和车轮，不关心人物路径的具体画法。以后可以将此美术工厂替换为精灵图渲染器，场景对象及个人资料无需一起重写。

## 资料映射

- 学院建筑：教育经历。
- 赤陶工作室：RoboMaster、Capstone、Hackathon 经历。
- 赭色图书馆：简历。
- 树木和地下湿地：兴趣。
- 行人：个人介绍。
- 骑行者：GitHub、LinkedIn、Email 栏目。
- 青绿色地层：技术技能。
- 赤土地层：成就记录。

建筑和人物是想象的景观符号，不宣称是匹兹堡大学、四川大学的真实建筑或作者的真实人像。原有资料里的空白、待补充简历和未知日期继续保留，不补写不存在的成绩或经历。

内容的主编辑入口是 `content/*.json`。`community.json` 对应 `social-links`。每个文件含 `id`、`title`、`html`。HTTP 网站按需读取 JSON。`index.html` 保留同源的发布快照，作为无脚本和直接打开本地文件时的阅读后备。不把它当作第二个内容编辑入口。

编辑 JSON 后，可用 `node scripts/sync-content.mjs` 同步静态快照。这个脚本只是编辑维护工具，网站部署和访问不依赖运行它。已知个人资料锚点和 experience 子条目锚点均保留。动态资料视图会清除复制内容中的重复 ID。

## 动画和交互

GSAP 固定为本地保存的 3.15.1 核心库，原始许可信息和来源保留于 `assets/vendor/`。线上访问不需要连接 CDN。GSAP 的 ticker 驱动独立场景时钟，播放速度只影响世界运动。镜头和阅读面板不受暂停按钮阻塞。相机使用单独 tween，地层展开、视差、人物和植物各有独立状态。

桌面布局使用纵向网格，页头按内容确定高度。场景占用剩余空间并保持比例，窗口较矮或文字放大时可自然滚动。场景滚出屏幕、页面不可见、启用减少动态效果或手动暂停时，停止连续动画帧。植物摇摆角度按 0.05° 取整，只在角度变化时写入 SVG。

移动端默认裁取适合阅读的街区范围，可以横向拖动探索。纵向手势仍用于页面滚动。直接点击场景对象，悬停或键盘聚焦时显示临时标签。建筑和树木通过 hitPath 限制点击范围。点击对象或资料导航时镜头聚焦，并打开独立资料侧页。桌面侧页在右侧，移动端在下方。面板按资料导航顺序切换栏目，仅在显示副本中隐藏空白字段和空列。阅读行人或骑行者的栏目时，街道上的人物暂停，关闭后继续。Tab / 回车可访问对象，Escape 关闭资料。系统减少动态效果时停止自动运动，并跳过镜头过渡。

缺少 GSAP 时回退到原生时钟与即时镜头，不隐藏内容。无脚本时保留参考图及完整个人资料。姓名旁的目录提供八个栏目、暂停或恢复、展开地层和回到全景。速度选择仅供播放预览使用。滚动视差不接入额外插件。

## 独立预览与保护

从 previews/composition.html 可打开全部九个预览。分层、坐标、边界与点击范围只作用于预览。阅读面板使用独立样例。修改正式 HTML 结构或脚本引用后运行 node scripts/sync-previews.cjs 刷新预览外壳，无须重新生成插画。

在 Profile 根目录使用 Node 22+。修改前后都运行检查，除了模块校验还需检查 Git 差异，特别是清单、脚本与预览。

- node check-modules.cjs 校验正式文件。editable 也要明确范围，preserve 默认保留设计，locked 需要用户明确要求修改该模块。锁定由命令检查，不阻止编辑器写入。
- node check-modules.cjs --allow=layout --allow=navigation 只允许这两组文件变化。锁定模块还需要对应的 --unlock=模块名。清单以文件夹为单位，子目录必须分别列明。
- 获得认可后才用 --record --version=1.0.1 连同获准范围更新清单，新增和删除模块需手动复核。将清单和模块一起纳入本地版本。git log -- modules/scene/composition 可定位之前的构图。恢复前先检查未提交改动，只恢复目标模块，并同步复核对应清单。
- node tests/protection.cjs 在无未登记改动时模拟越界，node tests/reference.cjs 读取 Git 版本 42ce4d3 比对全部场景记录、渐变、遮罩和资料快照。
- node tests/browser.cjs 检验交互、触屏模拟、后备模式和九个预览。开发环境需能加载 Playwright 并装有 Edge。加 capture 和一个新建的本地目录路径可从 42ce4d3 创建画面基准。再用 compare 和同一路径核对当前页面的 12 组画面与 SVG 变换。固定时钟并完整重绘后再截图。应使用相同机器、字体和浏览器版本。测试使用本地请求拦截，无需运行服务器。

发布只需入口文件、adaptive-motion.js、app.js、profile.css、assets、layout、shared、modules 和 content。测试、预览、维护脚本和清单不参与正式站点运行。
