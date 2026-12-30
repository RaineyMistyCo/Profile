// 地图总稿见 map/。parent 只供没有来路的访问使用。entries 和 links 共用目的地。
(World => {
  'use strict';
  const pages = {};
  function place(id, parent, title, name, object, entries = [], links = []) {
    pages[id] = { parent, title, name, object, entries, links };
  }
  const works = ['experience-1', 'experience-2', 'experience-3'];
  const regions = ['academy', 'workshop', 'room', 'resume', 'ocean', 'port'];
  place('home', null, 'Rainey Misty', '星球全景', '小世界', regions,
    ['biography', 'social-links']);

  place('academy', 'home', 'Academy', '学院', '学院拱门',
    ['schools', 'research', 'notes'], ['pittsburgh', 'sichuan']);
  place('schools', 'academy', 'Education', '教育经历', '校园',
    ['pittsburgh', 'sichuan', 'education']);
  place('pittsburgh', 'schools', 'University of Pittsburgh', '匹兹堡大学', '高塔里的书桌',
    ['coursework', 'projects'], ['education']);
  pages.pittsburgh.subtitle = 'Computer Science · 计算机科学';
  place('sichuan', 'schools', 'Sichuan University', '四川大学', '院落', ['education']);
  place('education', 'schools', 'Records', '教育档案', '校务册', [], ['pittsburgh', 'sichuan']);
  place('coursework', 'pittsburgh', 'Coursework', '课程笔记', '笔记本');
  place('projects', 'pittsburgh', 'Projects', '项目实践', '桌上电脑', [], [['experience', '查看全部作品']]);
  place('research', 'academy', 'Research', '学术与研究', '研究室');
  place('notes', 'academy', 'Notes', '知识与思想', '手稿室', ['draft']);

  place('workshop', 'home', 'Rainey Misty', '工作室', '工作台',
    ['experience', 'career', 'technical-skills', 'working']);
  place('career', 'workshop', 'Career', '职业经历', '工作年表');
  place('experience', 'workshop', 'Portfolio', '项目与作品', '作品柜', works, ['draft', 'workshop']);
  place('experience-1', 'experience', 'RoboMaster', 'RoboMaster', '项目档案');
  place('experience-2', 'experience', 'Capstone', 'Capstone', '项目档案');
  place('experience-3', 'experience', 'Hackathon', 'Hackathon', '项目档案');
  for (const id of works) {
    pages[id].article = id;
    pages[id].topic = 'experience';
    pages[id].links = [['experience', '全部作品']];
  }
  place('technical-skills', 'workshop', 'Skills', '专业能力', '工具墙', [], ['experience']);
  place('working', 'workshop', 'Together', '与我共事', '共用工作台', ['letter'], ['opportunities']);

  place('room', 'home', 'My Room', '住处', '窗边',
    ['biography', 'values', 'life', 'shelf']);
  place('biography', 'room', 'About me', '基本身份', '镜子与署名', [], ['room', 'social-links']);
  place('values', 'room', 'Values', '性格与价值观', '墙上的字条');
  place('life', 'room', 'Daily Life', '生活与品味', '窗边与书桌');
  place('shelf', 'room', 'Favorites', '书单与推荐', '私人书架', ['bookplate']);

  place('resume', 'home', 'Library', '图书馆', '阅览室',
    ['documents', 'achievements', 'references'], ['social-links']);
  place('documents', 'resume', 'Résumé', '简历与资料', '阅览桌',
    ['pittsburgh', 'sichuan', 'career', ...works, 'technical-skills', 'achievements'],
    ['biography', 'education', 'social-links']);
  place('achievements', 'resume', 'Honors', '成就与荣誉', '陈列柜');
  place('references', 'resume', 'References', '他人评价', '来信匣', ['letter']);

  place('ocean', 'home', 'Ocean', '海洋', '海面',
    ['interests', 'stories', 'wreck']);
  place('interests', 'ocean', 'Interests', '兴趣与爱好', '浅海');
  place('stories', 'ocean', 'Stories', '人生故事', '记忆深处');
  place('wreck', 'ocean', 'Shipwreck', '私藏与趣事', '沉船舱', ['bookplate']);

  place('port', 'home', 'Harbor', '港口', '码头',
    ['community', 'now', 'opportunities', 'social-links']);
  place('community', 'port', 'Community', '社会参与', '来往的船');
  place('now', 'port', 'Now', '现在与未来', '航海日志');
  place('opportunities', 'port', 'Opportunities', '求职与合作', '出航计划', [],
    ['documents', 'working', 'social-links']);
  place('social-links', 'port', 'Contact', '联系方式与账号', '信号灯', [], ['port']);

  // 两端各有一扇门。具体作品和手稿的对应关系在选材后再指定。
  place('draft', 'notes', 'Sketches', '从手稿到作品', '初稿与成品', ['notes', 'experience']);
  place('letter', 'references', 'Letter', '同伴来信', '一封信', ['working', 'references']);
  place('bookplate', 'shelf', 'Bookplate', '旧书票', '夹页', ['shelf', 'wreck']);

  for (const key of ['education', 'biography', 'achievements', 'technical-skills', 'social-links', 'interests']) {
    pages[key].topic = key;
  }
  pages.documents.topic = 'resume';
  pages.resume.topic = 'resume';
  World.atlasPages = pages;
})(window.ProfileWorld);
