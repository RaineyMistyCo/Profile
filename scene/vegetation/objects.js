(() => {
  // Align the cutouts with the promenade, accounting for transparent margins.
  function plant(id, asset, x, height, phase, mirror = false) {
    const tree = asset === 'tree';
    return {
      id, kind: 'image', asset: 'assets/vegetation/' + asset + '.webp',
      x, y: 538 - Math.round(height * .98), width: height * (tree ? .8 : 2/3), height, mirror,
      motion: { type: 'sway', amount: tree ? .75 : 1.45, phase }
    };
  }
  ProfileWorld.define('vegetation', [
    plant('tree-edge', 'tree', -82, 227, .6, true),
    plant('reeds-west', 'reeds', 70, 132, 0),
    plant('garden', 'tree', 400, 146, 1.3, true),
    { ...plant('tree-west', 'tree', 283, 210, .4), topic: 'interests', label: 'Interests · 兴趣', hitPath: 'M42 16Q83 -14 125 18L168 69V118L133 151H104V210H62V152L6 133V67Z' },
    plant('tree-east', 'tree', 970, 163, 1, true),
    plant('tree-small', 'tree', 1362, 168, 2),
    plant('reeds-edge', 'reeds', 1413, 319, .7),
    plant('grass-left', 'reeds', -14, 116, 2.2, true),
    plant('grass-center', 'reeds', 497, 111, 1.1),
    plant('grass-atelier', 'reeds', 1054, 211, 2.7, true),
    plant('grass-library', 'reeds', 1328, 105, 3.1),
    plant('grass-edge', 'reeds', 1530, 171, .4, true),
    ...[102, 151, 287, 343, 401, 465, 560, 603, 910, 964, 1017, 1075, 1132, 1215, 1282, 1312, 1394, 1452].map(
      (x, i) => plant('tuft-' + i, 'reeds', x, 40 + i * 29 % 52, i, i % 2 === 0)
    )
  ]);
})();
