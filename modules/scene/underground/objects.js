(World => {
  'use strict';
  World.define('underground', [
    {"id":"earth","kind":"path","path":"M-220 540H1820V610Q1570 670 1300 656T933 675L740 715Q543 663 390 633T-220 675Z","fill":"url(#earth-wash)"},
    {"id":"habitat","kind":"image","asset":"assets/backgrounds/wetland.webp","clip":"url(#habitat-window)"}
  ].concat(World.strata));
})(window.ProfileWorld);
