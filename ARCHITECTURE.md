# Profile · The Living Atlas

首页是独立的静态导航图。七个区域各有自己的 index.html，支持直接访问和从子目录部署。文件可以直接双击预览，使用 HTTP 时保留目录网址。页面、字体、插画与世界海岸线全部随站点部署。

## 编辑与生成

- 在 content/*.json 维护原始个人资料。身份页和简历读取姓名、教育表格、项目标题、兴趣与 GitHub 链接，不推断空白字段。变更原有表格结构时同步检查 scripts/chapters.mjs 的读取逻辑。
- 在 scripts/build-atlas.mjs 的 places 中维护图签坐标、名称与选读，topics 维护索引内的二级链接。图签以百分比定位在群岛图上。
- scripts/chapters.mjs 定义各页版式与条目。风味、地理、星图的 data-entry 对应 URL 片段。扩展条目时可以沿用这些结构，使用普通链接建立跨区关系。scripts/ornaments.mjs 管理罗盘及图标。
- 在 Profile 下执行 `node scripts/sync-content.mjs` 刷新旧街区正文快照，执行 `node scripts/build-atlas.mjs` 重建首页、图标、七个区域和简历。两个脚本都只使用 Node 内置模块。直接编辑生成的 HTML 会在下次生成时被覆盖。
- 样式在 assets/css/atlas.css 和 chapters.css。交互在 interactions/atlas.js 与 chapters.js。首页通过鼠标、触屏、键盘或图册索引进入各区。旧资料锚点自动转到 street.html。
- 印刷插画上的飞鸟、帆船、灯光与图签分别绘制。海浪环境音由 Web Audio 生成，需主动开启。系统减少动态效果时停用自动动画和进入镜头。

## 内容范围

身份与简历仅引用已有个人资料。制图师、雾海星系和《不存在的岛》是为本版设计创作的虚构样稿。风味、地理、战术和教学内容为示例，不代表作者有过相应的旅行、品鉴、比赛或实验经历。正式发布前请按个人意愿审阅替换。

## 旧街区 · street.html

以下为原场景的分层说明。

这版将个人档案变成可以探索的二维街区。参考图仅提供纸张、水彩、建筑和地下生态拼贴的美术方向。正式交互画面由独立 SVG 对象和透明 PNG 叠合，没有把一张背景图当作全部可交互内容。

## 四个独立层次

| 层次 | 目录 | 只负责什么 |
| --- | --- | --- |
| 美术与渲染 | `assets/`、`scene/render.js` | 透明素材、SVG 外观、材质、遮罩、内容槽位 |
| 场景定义 | `scene/landscape/`、`buildings/`、`vegetation/`、`community/`、`underground/` | 每个对象的 ID、位置、尺寸、素材、主题、运动配置 |
| 个人资料 | `content/*.json` | 栏目标题和正文，不写场景坐标或动画代码 |
| 运动和镜头 | `animations/` | 播放时钟、速度、暂停、人物步态、风、视差、地层展开及镜头 |
| 页面交互 | `interactions/` | 点击、键盘、悬停、拖动、资料展示及地址锚点 |

`app.js` 只组装这些模块。模块使用普通 defer 脚本，不需要框架、打包器、Three.js、WebGL、游戏引擎或后端。

## 场景对象

每个对象都是 `ProfileWorld.define(layer, [...])` 中的一条独立记录。新增建筑只需在 `scene/buildings/objects.js` 增加对象；新增一个同类行人或植物也只需增加记录，不需要复制动画或交互监听器。

基础字段为 `id`、`kind`、`x`、`y`、`width`、`height`。图片对象增加 `asset`；交互对象增加 `topic`、`label`；循环运动由 `motion` 描述。可选 `bounds` 描述非矩形地层的阅读区域，`focus` 描述镜头聚焦范围，`expansion` 描述地层展开的位移。

`scene/render.js` 创建对象的固定位置、运动容器和美术容器。固定位置不被动画直接改写；`animations/engine.js` 只写运动容器和图层的变换；`animations/camera.js` 只写 SVG viewBox。动画、视差和镜头不会争抢同一个 transform。

图层为 landscape、underground、buildings、vegetation、community。每栋建筑、每棵树、每丛草、每个行人和每段地层都是独立对象。SVG 的地下色带和遮罩也分别定义，湿地 PNG 只是其中一个可替换的美术对象。

人物采用 `assets/characters/silhouettes.js` 中的 SVG 美术工厂，运动模块只寻找命名关节和车轮，不关心人物路径的具体画法。以后可以将此美术工厂替换为精灵图渲染器，场景对象及个人资料无需一起重写。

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

内容的主编辑入口是 `content/*.json`；`community.json` 对应 `social-links`。每个文件含 `id`、`title`、`html`。HTTP 网站按需读取 JSON。`street.html` 保留同源的发布快照，作为无脚本和直接打开本地文件时的阅读后备；不把它当作第二个内容编辑入口。

编辑 JSON 后，可用 `node scripts/sync-content.mjs` 同步静态快照。这个脚本只是编辑维护工具，网站部署和访问不依赖运行它。已知个人资料锚点和 experience 子条目锚点均保留；动态资料视图会清除复制内容中的重复 ID。

## 动画和交互

GSAP 固定为本地保存的 3.15.1 核心库，原始许可信息和来源保留于 `assets/vendor/`；线上访问不需要连接 CDN。GSAP 的 ticker 驱动独立场景时钟，播放速度只影响世界运动；镜头和阅读面板不受暂停按钮阻塞。相机使用单独 tween，地层展开、视差、人物和植物各有独立状态。

移动端默认裁取适合阅读的街区范围，可以横向拖动探索；纵向手势仍用于页面滚动。点击对象或资料导航时镜头聚焦，并打开独立资料侧页；桌面侧页在右侧，移动端在下方。Tab / 回车可访问对象，Escape 关闭资料。系统减少动态效果时停止自动运动，并跳过镜头过渡。

缺少 GSAP 时回退到原生时钟与即时镜头，不隐藏内容。无脚本时保留参考图及完整个人资料。暂停、速度、展开地层和回到全景位于页面底部；滚动视差不接入额外插件。

## 文件与发布

样式从 `assets/css/profile.css` 进入；`base.css`、`scene.css`、`content.css` 分别管理基础排版、画面与阅读面板。部署整个 Profile 目录。资源版本为 `world-1`。不跨仓库引用 Hall 或 Museum 的文件。

素材来源和完整提示词见 `ASSETS.md`。
