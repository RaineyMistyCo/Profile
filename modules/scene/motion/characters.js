(World => {
  'use strict';
  World.prepareCharacters = (animated, transform) => {
    function joint(node, strength = 1) {
      const { pivotX, pivotY } = node.dataset;
      return { rotation: transform(node), x: Number(pivotX), y: Number(pivotY), strength };
    }
    for (const record of animated) {
      record.pose = transform(record.motion);
      const ride = record.definition.motion?.type === 'ride';
      record.joints = record.limbs.map(node => {
        const name = node.dataset.limb;
        const arm = name.includes('arm');
        const strength = ride ? (arm ? 0 : 13) : (arm ? 13 : 18);
        return joint(node, name.startsWith('back') ? -strength : strength);
      }).filter(part => part.strength);
      record.spokes = record.wheels.map(node => joint(node));
    }
  };
  World.moveCharacter = (record, streetClock, reduced, y) => {
    const motion = record.definition.motion;
    const phase = (streetClock / motion.duration + motion.phase) % 1;
    const x = motion.fromX + (motion.toX - motion.fromX) * phase;
    const step = streetClock / motion.stride * Math.PI * 2;
    const swing = Math.sin(step);
    y += reduced.matches ? 0 : swing * .6;
    for (const part of record.joints) part.rotation.setRotate(swing * part.strength, part.x, part.y);
    for (const wheel of record.spokes) wheel.rotation.setRotate((streetClock * 200) % 360, wheel.x, wheel.y);
    return { x, y };
  };
})(window.ProfileWorld);
