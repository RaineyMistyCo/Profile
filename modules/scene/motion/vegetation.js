(World => {
  'use strict';
  World.sway = (record, clock, reduced) => {
    const def = record.definition, motion = def.motion;
    // Round to 1/20 degree, less than 0.15 scene units at the tallest reed tip.
    const angle = reduced.matches ? 0 : Math.round(Math.sin(clock * .65 + motion.phase) * motion.amount * 20) / 20;
    if (angle === record.angle) return;
    record.angle = angle;
    record.pose.setRotate(angle, def.width / 2, def.height);
  };
})(window.ProfileWorld);
