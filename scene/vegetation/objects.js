ProfileWorld.define('vegetation', [
  { id: 'tree-west', kind: 'image', asset: 'assets/vegetation/tree.png', x: 435, y: 342, width: 145, height: 200, topic: 'interests', label: 'Interests · 兴趣', motion: { type: 'sway', amount: .8, phase: .4 } },
  { id: 'tree-east', kind: 'image', asset: 'assets/vegetation/tree.png', x: 585, y: 365, width: 120, height: 180, mirror: true, motion: { type: 'sway', amount: 1, phase: 1.3 } },
  { id: 'tree-small', kind: 'image', asset: 'assets/vegetation/tree.png', x: 1410, y: 412, width: 90, height: 132, motion: { type: 'sway', amount: .9, phase: 2 } },
  { id: 'reeds-west', kind: 'image', asset: 'assets/vegetation/reeds.png', x: 275, y: 327, width: 150, height: 220, motion: { type: 'sway', amount: 1.7, phase: 0 } },
  { id: 'reeds-edge', kind: 'image', asset: 'assets/vegetation/reeds.png', x: 1470, y: 170, width: 175, height: 375, motion: { type: 'sway', amount: 1.3, phase: .7 } },
  { id: 'grass-left', kind: 'image', asset: 'assets/vegetation/reeds.png', x: 25, y: 415, width: 125, height: 130, mirror: true, motion: { type: 'sway', amount: 2, phase: 2.2 } },
  { id: 'grass-center', kind: 'image', asset: 'assets/vegetation/reeds.png', x: 750, y: 425, width: 130, height: 120, motion: { type: 'sway', amount: 1.5, phase: 1.1 } },
  { id: 'grass-atelier', kind: 'image', asset: 'assets/vegetation/reeds.png', x: 1000, y: 365, width: 160, height: 180, mirror: true, motion: { type: 'sway', amount: 1.2, phase: 2.7 } },
  { id: 'grass-library', kind: 'image', asset: 'assets/vegetation/reeds.png', x: 1330, y: 435, width: 120, height: 110, motion: { type: 'sway', amount: 1.8, phase: 3.1 } }
]);
