// Profile 空间总控。改这里，刷新 index.html 即可。坐标向右、向下为正。
// 版面长度用 CSS 单位，场景使用 SVG 画纸单位。对象的画法和行为由组件负责。
(World => {
  'use strict';
  const paper = { width: 1600, height: 1120 };
  const ground = 535;
  const sky = { x: 1014, y: ground, radius: 492 };

  World.geometry = {
    // 构图试验。入口坐标相对原图中的圆，场景尺寸相对整幅视口。
    compositions: {
      eye: {
        source: [1585, 992, 991, 495, 800],
        doors: {
          land: ['火山', 66, 42, 32, 17],
          whale: ['鲸鱼', 27, 68, 21, 13],
          sun: ['太阳', 50, 12, 15, 15],
          moon: ['月亮', 67, 13, 11, 12],
          ride: ['骑过长桥', 32, 51, 18, 10],
          strata: ['地下', 71, 75, 18, 18]
        }
      },
      terrain: ['火山', '森林', '沙漠', '城市'],
      windows: [
        ['whale', '鲸鱼'], ['vines', '森林'], ['sun', '太阳'],
        ['moon', '月亮'], ['eye', '回到最初的圆'], ['desert', '沙漠']
      ],
      horizon: { initial: .84, high: .22, low: .92, underground: .38 },
      // 同一组星位也记录访客走过的路。角度从正上方顺时针量起。
      stars: [
        ['sun', '日轮', 0], ['moon', '潮汐', 54], ['house', '灯火', 92],
        ['clock', '星仪', 140], ['whale', '深海', 197], ['ride', '长桥', 257],
        ['vines', '萤林', 301], ['land', '山川', 330]
      ],
      tides: { low: .79, high: .27, initial: .62 },
      pendants: [['moon', .18, .45], ['sun', .5, .62], ['clock', .82, .36]],
      // x、y 是场景起点。正负 1 表示从相应一侧进入。
      entrance: {
        land: [0, 1], vines: [0, -1], whale: [-1, 0],
        sun: [0, -1], moon: [1, 0], house: [1, 0], clock: [0, 1], ride: [-1, 0],
        ark: [0, 1]
      },
      fit(w, h) {
        const portrait = w < h * 1.2;
        const eye = Math.min(w * .89, h * (portrait ? .68 : .78));
        const span = Math.min(w*.94,h*1.25);
        const building = Math.min(w * (portrait ? .65 : .45), h * .73);
        return {
          eye, center: portrait ? w / 2 : w * .62,
          span, pitch: Math.max(.56*w,Math.min(.78*w,.92*span)), building,
          split: w - building, whale: Math.min(w * .91, h * 1.05),
          sun: Math.min(w * 1.35, h * 1.24), moon: Math.min(w * .92, h * .91),
          canopy: Math.min(w * .95, h * .67),
          dial: Math.min(w * .9, h * .82),
          lunar: Math.min(w * .48, h * .45),
          charm: Math.min(w * .21, h * .14),
          arc: Math.min(w*.94,h*1.44),
          pilot: portrait ? w / 2 : (w*.62-eye/2)/2,
          altitude: portrait ? (h-eye)/4 : h*.51,
          wings: portrait ? Math.min(w*.45,(h-eye)*.57) : (w*.62-eye/2)*.75
        };
      }
    },
    // 图鉴首页及各级视窗。排版共用同一套尺寸，局部插画可单独替换。
    atlas: {
      page: {
        'atlas-width': '112rem',
        'atlas-margin': 'min(6.832rem, clamp(4vw, 12vw - 3.5rem, 6.1vw))',
        'atlas-header': 'clamp(2.85rem, 8.1dvh, 6rem)'
      },
      // 单屏总稿。w、h 是扣除实际页头、安全区和左右页边距后的净尺寸，单位 px。
      // 先试舒展版，再收间距、并排中英文，最后才用紧凑版或翻页。
      compose(w, h, level) {
        const limit = (min, x, max) => Math.max(min, Math.min(x, max));
        const inset = w < 460 && h < 425;
        const stacked = !inset && (w < 400 || h > w * 1.22 || (w < 510 && h > w * .9));
        const column = stacked ? Math.min(w, 560) : Math.min(w * .54, Math.max(308, w * .36));
        const edge = Math.max(5, h * [.05, .035, .02][level]);
        const gap = limit(5, h * [.032, .017, .014][level], [32, 18, 10][level]);
        const sheet = Math.floor(h - 2 * edge - 2);
        const diameter = inset ? Math.min(w * .39, h * .43)
          : stacked ? Math.min(w * .86, h * .47, 496)
          : Math.min((w - column) * .89, sheet * .93);
        // 预留圆框外刻度。竖排量完文字后再决定最终直径。
        const frame = 1.07;
        const minDisc = stacked ? Math.min(diameter, h * [.36, .29, .26][level]) : diameter;
        const title = limit(23, Math.min(column * .187, h * [.112, .085, .079][level]), 104);
        const row = limit([46, 38, 30][level], h * [.114, .068, .066][level], [102, 66, 54][level]);
        const type = limit(16, Math.min(column * .079, row * .46), 40);
        const label = limit(13, type * .64, 21);
        return {
          inset, stacked, sheet, gap, diameter, frame, minDisc,
          inline: level > 0 || column < 340,
          gridAt: level === 2 ? 4 : 7,
          variables: {
            column, gap, title, row, type, label,
            body: limit(14, column * .044, level ? 16 : 19),
            caption: limit(14, title * .35, 29),
            leading: limit(2, gap * .42, 13),
            action: limit(inset ? 23 : 26, h * .048, 42)
          }
        };
      },
      ticks: 80,
      // 行径地图。w、h 只量地图绘图区，已扣除上方选项和底部说明。
      chart: {
        ticks: 120,
        radius: (w, h) => Math.min(w * .304, h * .463),
        // 小屏把当前站放中央，环线沿周边走。过长的路线折成往返几行。
        smallSheet(w, h, list, spoke, loop) {
          const points = {};
          const horizontal = w > h * 1.25;
          const width = horizontal ? h : w, height = horizontal ? w : h;
          if ((spoke || loop) && list.length <= (horizontal ? 9 : 11) && width >= 195) {
            if (spoke) points[list[0]] = [w / 2, h / 2 - 6];
            const ring = spoke ? list.slice(1) : list;
            ring.forEach((id, i) => {
              const angle = 2 * Math.PI * i / ring.length;
              const x = width * (.5 + (horizontal ? .31 : .34) * Math.sin(angle));
              const reach = Math.min(height * .389, height / 2 - (horizontal ? 47 : 29));
              const y = height / 2 - reach * Math.cos(angle);
              points[id] = horizontal ? [y, x - 6] : [x, y - 6];
            });
          } else {
            const cols = Math.min(list.length, Math.max(3, Math.floor(w / 122)));
            const rows = Math.ceil(list.length / cols);
            const order = list.slice();
            if (spoke) {
              const center = Math.floor((rows - 1) / 2) * cols + Math.floor(cols / 2);
              order.splice(center, 0, order.shift());
            }
            order.forEach((id, i) => {
              const row = Math.floor(i / cols);
              const count = Math.min(cols, list.length - row * cols);
              const t = (i % cols + .5) / count;
              points[id] = [w * (row % 2 ? 1 - t : t), h * (row + .5) / rows - 6];
            });
          }
          return points;
        }
      }
    },
    paper, ground,
    viewHeight: { street: 800, expanded: 1024 },
    introReference: 'academy', // 标题下方的建筑，取它的顶边作为排版参照
    // street 保留横幅。circle / square / rectangle 共用同一套取景参数。
    // x、y 是画框在剩余空白中的位置，0 靠左/上，1 靠右/下。
    frame: { shape: 'street', x: .8, y: .5, size: .94, ratio: 1.5 },
    // 聚焦时，目标在视窗里的相对位置。留出阅读面板的空间。
    camera: { minWidth: 400, minHeight: 300, padding: 60,
      desktop: { x: .32, y: .5 }, mobile: { x: .5, y: .42 } },
    // 页面各区块的尺寸与间距。组件通过 var(--名称) 引用。
    page: {
      // 横版以画幅的 1/16 为页边距，站标和署名共用左边线。
      'page-width': '125rem', 'gutter': 'min(6.25vw, 7.8125rem)', 'compact-gutter': '4vw',
      'header-height': 'clamp(3.5rem, 9svh, 6rem)', 'nav-gap': 'clamp(1.5rem, 3.125vw, 4rem)',
      'scene-min-height': '16rem', 'intro-left': 'var(--gutter)',
      // 署名中心在页头下沿到学院屋顶的中点。0 靠上，1 落在屋顶。
      'intro-anchor': .5, 'intro-gap': 'clamp(1rem, 1.6vw, 2rem)',
      'title-size': 'clamp(2.25rem, min(6.65cqw, 13cqh), 8rem)',
      'expanded-title-size': 'clamp(2rem, min(6.25cqw, 10cqh), 7.5rem)',
      'name-size': 'clamp(.94rem, min(1.35cqw, 2.75cqh), 1.5rem)',
      // 竖版独立排字。画面上下余白按 3:4 分配。
      'stack-title-size': 'clamp(2.75rem, 15vw, 6.5rem)',
      'stack-name-size': 'clamp(1rem, 2.5vw, 1.375rem)',
      'stack-gap': 'clamp(1.5rem, 7svh, 5rem)',
      'stack-top': '3fr', 'stack-bottom': '4fr',
      'control-size': '2.65rem', 'control-gap': '.65rem',
      'index-width': '25rem', 'index-padding': '1.2rem', 'index-gap': '1.4rem',
      'sheet-width': 'min(28rem, 44vw)', 'sheet-edge': '1rem',
      'sheet-padding': 'clamp(1.35rem, 2.5vw, 2.25rem)', 'sheet-radius': '.65rem',
      // 竖屏按黄金矩形取景。展开地层时同比例加高，维持街道的缩放。
      'phone-height': 'min(61.8vw, 22rem)',
      'phone-expanded': 'calc(var(--phone-height) * var(--expansion-ratio))',
      'phone-sheet': '56svh'
    },
    // 从远至近的绘制顺序。depth 决定视差幅度。
    layers: [
      { id: 'landscape', depth: .2 }, { id: 'underground', depth: .4 },
      { id: 'buildings', depth: .65 }, { id: 'vegetation', depth: 1 }, { id: 'community', depth: .85 }
    ],
    // 在原稿基础上整体缩放一个对象，连同点击轮廓与镜头。未列出的默认为 1。
    scale: { academy: 1, atelier: 1, library: 1, 'tree-west': 1 },
    // 微调任何对象，例如 academy: [20, -5] 表示右移 20、上移 5。
    offset: {},
    // 人物轨迹两端在画纸以外的距离。
    travel: { walker: 70, cyclist: 120, right: 80 },
    expansion: { habitat: 52, 'amber-stratum': 34, 'skills-stratum': 107, 'growth-stratum': 92 }
  };

  // standing(左边距, 底边相对地面的偏移, 原宽, 原高, 水平翻转)
  // 原宽高与手绘轮廓配套。调整成品尺寸用上面的 scale，可保留脚底位置。
  const standing = (x, foot, width, height, mirror) => ({
    x, y: ground + foot - height, width, height, ...(mirror === undefined ? {} : { mirror })
  });
  const delta = ground - 535; // 原画路径的地面基线
  const path = (x = 0, y = 0) => ({ x, y: y + delta });
  const stratum = (x, y, width, height) => ({
    ...path(), bounds: { x, y: y + delta, width, height }
  });

  // 树、芦苇使用各自原画的宽高比，只需给出高度。
  const tree = (x, foot, height, mirror) => standing(x, foot, height * .8, height, mirror);
  const reeds = (x, foot, height, mirror) => standing(x, foot, height * (2/3), height, mirror);

  World.geometry.objects = {
    'sky-disc': sky,
    sun: { x: sky.x - 199, y: sky.y - 324, radius: 74 },
    'cloud-west': path(), 'cloud-east': path(), swifts: path(953, 205),
    haze: path(), ridge: path(),
    'far-trees': { ...path(314, 384), width: 866, height: 433 },
    promenade: { x: -200, y: ground, width: paper.width + 400, height: 8 },

    // 地下。stratum 的四个值定义原画中的阅读区域。
    earth: path(),
    habitat: { ...path(447, 593), width: 706, height: 353 },
    'amber-stratum': stratum(445, 555, 575, 120),
    'skills-stratum': stratum(10, 569, 650, 130),
    'growth-stratum': stratum(964, 580, 636, 135),

    // 建筑
    'academy': standing(24, 20, 408, 272),
    'library': standing(1198, 36, 272, 320),
    'atelier': standing(1073, 20, 216, 432),

    // 植被与草丛
    'tree-edge': tree(-82, 8, 227, true),
    'reeds-west': reeds(70, 6, 132, false),
    'garden': tree(400, 6, 146, true),
    'tree-west': tree(283, 7, 210, false),
    'tree-east': tree(970, 6, 163, true),
    'tree-small': tree(1362, 6, 168, false),
    'reeds-edge': reeds(1413, 9, 319, false),
    'grass-left': reeds(-14, 5, 116, true),
    'grass-center': reeds(497, 5, 111, false),
    'grass-atelier': reeds(1054, 7, 211, true),
    'grass-library': reeds(1328, 5, 105, false),
    'grass-edge': reeds(1530, 6, 171, true),
    'tuft-0': reeds(102, 4, 40, true),
    'tuft-1': reeds(151, 4, 69, false),
    'tuft-2': reeds(287, 4, 46, true),
    'tuft-3': reeds(343, 4, 75, false),
    'tuft-4': reeds(401, 4, 52, true),
    'tuft-5': reeds(465, 5, 81, false),
    'tuft-6': reeds(560, 4, 58, true),
    'tuft-7': reeds(603, 5, 87, false),
    'tuft-8': reeds(910, 4, 64, true),
    'tuft-9': reeds(964, 4, 41, false),
    'tuft-10': reeds(1017, 4, 70, true),
    'tuft-11': reeds(1075, 4, 47, false),
    'tuft-12': reeds(1132, 5, 76, true),
    'tuft-13': reeds(1215, 4, 53, false),
    'tuft-14': reeds(1282, 5, 82, true),
    'tuft-15': reeds(1312, 4, 59, false),
    'tuft-16': reeds(1394, 5, 88, true),
    'tuft-17': reeds(1452, 4, 65, false),

    // 人物的 x 是相对行走轨迹的偏移
    'walker-biography': standing(0, 3, 32, 78),
    'cyclist-community': standing(0, 4, 92, 83),
    'walker-east': standing(0, 3, 31, 77, true),
    'walker-friend': standing(0, 3, 28, 72, true),
    'cyclist-west': standing(0, 3, 76, 70, true),
  };
})(window.ProfileWorld);
