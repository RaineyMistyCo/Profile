// A row and its entrance in the picture share one destination.
(World => {
  'use strict';
  World.atlasPages = {
    home: {
      title: 'Rainey Misty', subtitle: 'Tingxu Chen', art: 'world',
      entries: [
        ['academy', 'Academy', '教育经历'],
        ['workshop', 'Workshop', '项目与技能'],
        ['resume', 'Library', '简历'],
        ['interests', 'Ocean', '个人兴趣']
      ],
      links: [['biography', 'About me'], ['social-links', 'Contact']]
    },
    academy: {
      parent: 'home', art: 'academy', title: 'Academy', subtitle: '教育经历',
      entries: [
        ['pittsburgh', 'University of Pittsburgh', 'Computer Science'],
        ['sichuan', '四川大学', 'Sichuan University']
      ]
    },
    pittsburgh: {
      parent: 'academy', art: 'pittsburgh', title: 'University of Pittsburgh',
      subtitle: 'Computer Science', translation: '计算机科学',
      entries: [
        ['coursework', 'Coursework', '课程笔记'],
        ['projects', 'Projects', '项目实践']
      ]
    },
    sichuan: {
      parent: 'academy', title: '四川大学', subtitle: 'Sichuan University',
      links: [['education', '查看教育档案']]
    },
    coursework: {
      parent: 'pittsburgh', title: 'Coursework', subtitle: '课程笔记',
      note: '课程笔记待补充。'
    },
    projects: {
      parent: 'pittsburgh', title: 'Projects', subtitle: '项目实践',
      links: [['experience', '查看全部项目经历']]
    },
    workshop: {
      parent: 'home', title: 'Workshop', subtitle: '项目与技能',
      entries: [
        ['experience', 'Experience', '项目经历'],
        ['technical-skills', 'Skills', '技术技能'],
        ['achievements', 'Achievements', '成就记录']
      ]
    },
    education: { parent: 'academy', topic: 'education' },
    experience: { parent: 'workshop', topic: 'experience' },
    'technical-skills': { parent: 'workshop', topic: 'technical-skills' },
    achievements: { parent: 'workshop', topic: 'achievements' },
    resume: { parent: 'home', title: 'Library', subtitle: '简历', topic: 'resume' },
    interests: { parent: 'home', title: 'Ocean', subtitle: '个人兴趣', topic: 'interests' },
    biography: { parent: 'home', title: 'About me', subtitle: '个人介绍', topic: 'biography' },
    'social-links': { parent: 'home', title: 'Contact', subtitle: '社交与联系', topic: 'social-links' }
  };
})(window.ProfileWorld);
