(() => {
  'use strict';
  const layers = [
    { id: 'landscape', depth: .2 }, { id: 'underground', depth: .4 },
    { id: 'buildings', depth: .65 }, { id: 'vegetation', depth: 1 }, { id: 'community', depth: .85 }
  ];
  window.ProfileWorld = {
    objects: [], layers, size: { width: 1600, height: 1120 },
    topics: {
      biography: { file: 'biography', label: 'Biography · 个人介绍' },
      education: { file: 'education', label: 'Education · 教育经历' },
      'technical-skills': { file: 'technical-skills', label: 'Technical Skills · 技术技能' },
      experience: { file: 'experience', label: 'Experience · 项目与实践' },
      resume: { file: 'resume', label: 'Resume · 简历' },
      interests: { file: 'interests', label: 'Interests · 兴趣' },
      'social-links': { file: 'community', label: 'Social Links · 社交与联系' },
      achievements: { file: 'achievements', label: 'Achievements · 成就记录' }
    },
    define(layer, objects) { this.objects.push(...objects.map(object => ({ layer, ...object }))); },
    node(tag, attributes = {}, children = []) {
      const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
      Object.entries(attributes).forEach(([name, value]) => node.setAttribute(name, value));
      children.forEach(child => node.append(child));
      return node;
    },
    clamp(value, low, high) { return Math.max(low, Math.min(high, value)); }
  };
})();
