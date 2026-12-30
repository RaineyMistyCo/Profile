// 方向由书写次序决定。环线只闭合最后一段，不自动补反向边。
// 地图与验图脚本共用这一张路网。地点的标题和归属仍只在 atlas/pages.js 里写。
(World => {
  'use strict';
  const places = World.atlasPages;
  const ids = Object.keys(places);
  const exits = Object.fromEntries(ids.map(id => [id, new Map()]));
  const tours = [];

  // 站位只管排版，横向排在一起不自动产生道路。
  const districts = [
    ['学院', 'Academy', 'academy schools sichuan education pittsburgh coursework projects research notes'],
    ['工作室', 'Workshop', 'workshop career technical-skills experience-1 experience experience-2 experience-3 draft working'],
    ['图书馆', 'Library', 'resume documents achievements references letter'],
    ['港口', 'Harbor', 'port opportunities social-links community now'],
    ['住处', 'My Room', 'room biography values life shelf'],
    ['海洋', 'Ocean', 'ocean stories interests wreck bookplate']
  ].map(([name, en, stations]) => ({ name, en, stations: stations.split(' ') }));

  function road(a, b, cue = '') {
    if (!exits[a] || !exits[b] || a === b) throw Error('Invalid path ' + a + ' → ' + b);
    if (!exits[a].has(b) || cue) exits[a].set(b, cue);
  }
  function circuit(name, route, cues) {
    const stops = route.split(' ');
    if (stops.length !== cues.length) throw Error(name);
    tours.push({ name, stops, cues });
    stops.forEach((a, i) => road(a, stops[(i + 1) % stops.length], cues[i]));
  }

  for (const [id, page] of Object.entries(places)) {
    for (const dest of [...page.entries, ...page.links]) road(id, Array.isArray(dest) ? dest[0] : dest);
  }

  // Ⅰ. 让一件事在不同场景里显出不同的侧面。题目是阅读顺序，不暗示经历归属。
  circuit('一个念头如何长大', 'notes draft experience working letter references research', [
    '翻到铅笔起稿', '把草图和完成的东西并排看', '看看桌子对面坐着谁', '拆开同伴的信',
    '换一个人讲这件事', '带着别人的疑问去研究室', '把还没解决的问题写回页边'
  ]);
  circuit('两座校园，一段人生', 'schools sichuan stories pittsburgh coursework projects technical-skills education', [
    '从院落走进第一段求学经历', '从校名翻到当年的生活', '换一座城市，走进高塔',
    '靠近书桌上的笔记本', '把笔记放到电脑旁', '看实践需要哪些本领',
    '回看学习的来处', '从记录回到校园'
  ]);
  circuit('坐到我对面', 'opportunities working values community letter social-links port', [
    '先看看我们怎样合作', '问我遇到分歧时在乎什么', '看看我是怎样和一群人做事的',
    '换到同伴的视角', '写一封回信', '去码头见面', '看看下一趟船'
  ]);
  circuit('一张纸，两片海', 'shelf bookplate wreck stories life interests notes', [
    '抖落书里夹着的旧纸片', '顺着纸上的水痕下潜', '捞起一件旧东西',
    '回到今天的窗边', '找一件让我忘记时间的事', '读读我为它写的东西', '顺着参考书目找回原书'
  ]);
  circuit('沿简历找证据', 'documents career experience achievements references working opportunities', [
    '选一段经历', '看实际做出的东西', '去找能核对的成果', '听听其他人的看法',
    '坐回共用工作台', '了解想找的合作', '带走一份简历'
  ]);
  circuit('如果今天来我家', 'room biography stories values shelf life now', [
    '先交换名字', '名字背后有哪些旧事', '问一段经历怎样改变了我',
    '从喜欢的书里寻找答案', '从书架转向整间屋子', '翻到今天的日期', '沿着灯光回家'
  ]);
  circuit('换一种做法', 'technical-skills experience-1 interests research experience-2 draft experience-3 community', [
    '看看机器人工程的例子', '从作品回到好奇心', '把好奇写成问题', '换到一个完整项目的视角',
    '退到设计尚未定型的时候', '换成限时创作的节奏', '去认识一起动手的人', '回到工具墙'
  ]);
  circuit('从港口看明天', 'port now research academy workshop career opportunities social-links community ocean', [
    '翻开最近的航海日志', '下一件想弄懂的事', '回到学习的地方', '去隔壁动手试试',
    '把工作台放回时间里', '看看接下来想做什么', '找到联系渠道', '看看平时在哪里遇见我',
    '从人群中走到海边', '循灯靠岸'
  ]);

  // Ⅱ. 六条地方环线。每处至少有一条可以沿不同方向离开的路。
  circuit('学院内环', 'academy schools education sichuan pittsburgh projects coursework research notes', [
    '看两所学校', '打开校务册', '翻到四川大学', '换到匹兹堡大学的书桌',
    '打开电脑', '从实践回看课业', '从一门课追问下去', '把问题留给手稿室', '走出手稿室'
  ]);
  circuit('工作室内环', 'workshop technical-skills experience draft working career', [
    '从工具开始', '看看工具做出了什么', '翻到作品背面', '把草图摊到共用桌面', '聊聊共事的经历', '回到工作台'
  ]);
  circuit('图书馆内环', 'resume documents achievements references letter', [
    '坐到阅览桌前', '查看成果记录', '听另一种评价', '展开来信', '把信放回馆里'
  ]);
  circuit('住处内环', 'room life shelf values biography', [
    '走到窗边', '从桌面看到书架', '从偏好读出选择', '看看做选择的人', '转身看看房间'
  ]);
  circuit('海洋内环', 'ocean interests wreck bookplate stories', [
    '从浅海下潜', '看看留下来的怪东西', '拾起旧书票', '读一段过去', '浮上海面'
  ]);
  circuit('港口内环', 'port community now opportunities social-links', [
    '看靠过岸的船', '翻到最近一次记录', '看下一步计划', '点亮信号灯', '回到码头'
  ]);

  // Ⅲ. 单向转场。只在源地点提供，不从归属关系推断。
  const turns = {
    academy: ['resume', 'ocean'], schools: ['biography', 'documents'],
    education: ['documents', 'academy'], sichuan: ['schools', 'community'],
    pittsburgh: ['academy', 'now'], coursework: ['pittsburgh', 'notes', 'shelf'],
    projects: ['draft', 'workshop'], research: ['schools', 'technical-skills'],
    notes: ['research', 'interests', 'coursework'],
    workshop: ['room', 'academy'], career: ['achievements', 'documents'],
    'technical-skills': ['workshop', 'research'], experience: ['projects'],
    'experience-1': ['technical-skills', 'working'], 'experience-2': ['research', 'technical-skills'],
    'experience-3': ['working', 'now'], working: ['workshop'],
    draft: ['projects', 'wreck'],
    resume: ['academy', 'room'], documents: ['resume', 'opportunities'],
    achievements: ['documents', 'career', 'resume'], references: ['resume', 'community'],
    letter: ['community', 'stories', 'bookplate'],
    room: ['ocean', 'workshop'], biography: ['education', 'documents'],
    values: ['working', 'room'], life: ['room', 'technical-skills'],
    shelf: ['notes', 'room'],
    ocean: ['room', 'workshop'], interests: ['ocean', 'shelf', 'experience'],
    stories: ['schools', 'biography', 'bookplate'], wreck: ['ocean', 'draft'],
    bookplate: ['life'],
    port: ['ocean', 'resume'], community: ['port', 'working', 'references', 'stories'], now: ['port', 'life', 'notes'],
    opportunities: ['port'], 'social-links': ['biography', 'opportunities']
  };
  for (const [id, targets] of Object.entries(turns)) for (const to of targets) road(id, to);
  for (const id of places.home.entries) road(id, 'home', '拉远看整颗星球');

  // 直达不需要经过这里。寻路只计算画里真实存在的有向边。
  function path(start, end, avoid = new Set()) {
    const prev = new Map([[start, null]]);
    for (const from of prev.keys()) {
      if (from === end) {
        const result = [];
        for (let at = end; at; at = prev.get(at)) result.push(at);
        return result.reverse();
      }
      for (const to of exits[from].keys()) {
        if (!prev.has(to) && !avoid.has(to)) prev.set(to, from);
      }
    }
    return [];
  }
  World.routes = { districts, ids, exits, tours, path };
})(window.ProfileWorld);
