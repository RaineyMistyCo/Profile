ProfileWorld.define('community', [
  { id: 'walker-biography', kind: 'walker', x: 0, y: 460, width: 32, height: 78, topic: 'biography', label: 'Biography · 个人介绍', motion: { type: 'walk', fromX: -70, toX: 1680, duration: 130, phase: .2, stride: 1.4 } },
  { id: 'cyclist-community', kind: 'cyclist', x: 0, y: 456, width: 92, height: 83, topic: 'social-links', label: 'Social Links · 联系', motion: { type: 'ride', fromX: -120, toX: 1680, duration: 72, phase: .46, stride: .9 } },
  { id: 'walker-east', kind: 'walker', x: 0, y: 461, width: 31, height: 77, motion: { type: 'walk', fromX: 1680, toX: -70, duration: 170, phase: .39, stride: 1.6 }, mirror: true },
  { id: 'walker-friend', kind: 'walker', x: 0, y: 466, width: 28, height: 72, motion: { type: 'walk', fromX: 1680, toX: -70, duration: 170, phase: .37, stride: 1.5 }, mirror: true },
  { id: 'cyclist-west', kind: 'cyclist', x: 0, y: 468, width: 76, height: 70, motion: { type: 'ride', fromX: 1680, toX: -120, duration: 98, phase: .87, stride: 1.1 }, mirror: true }
]);
