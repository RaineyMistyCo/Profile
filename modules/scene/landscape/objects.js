(World => {
  'use strict';
  World.define('landscape', [
    {"id":"sky-disc","kind":"circle","fill":"url(#sky-wash)","clip":"url(#above-ground)"},
    {"id":"sun","kind":"circle","fill":"url(#sun-wash)"},
    {"id":"cloud-west","kind":"path","path":"M521 306Q568 304 597 289Q628 259 668 282C704 275 710 243 753 262Q782 267 792 283Q810 290 832 287L901 303Q738 296 610 319Z","fill":"#fffcee","opacity":0.68},
    {"id":"cloud-east","kind":"path","path":"M888 165Q939 164 975 151Q997 135 1027 148Q1062 131 1085 149L1132 158Z","fill":"#fff9eb","opacity":0.46},
    {"id":"swifts","kind":"path","fill":"#364740","path":"M0 19Q13 14 21 20Q26 8 41 7Q28 10 22 25Q13 18 0 19M53 0Q63 -3 71 1Q77 -11 90 -10Q75 -7 72 6Q65 0 53 0M62 35Q71 32 76 37Q80 30 91 30Q81 32 76 41Q70 35 62 35M-37 8Q-31 6 -26 8Q-22 2 -15 2Q-21 4 -25 11Z"},
    {"id":"haze","kind":"path","path":"M190 498L391 409L485 425L630 352L714 377L816 337L879 354L998 289L1153 369L1400 367L1600 500V539H190Z","fill":"#a5b9aa","opacity":0.48},
    {"id":"ridge","kind":"path","path":"M90 539L300 420Q411 369 454 386L640 438Q708 458 825 403T1026 357Q1140 370 1255 422T1480 456Q1595 463 1648 538Z","fill":"#718f7b","opacity":0.42},
    {"id":"far-trees","kind":"image","asset":"assets/backgrounds/wetland.webp","clip":"url(#tree-line)","opacity":0.28},
    {"id":"promenade","kind":"rect","fill":"#3c3d2e"}
  ]);
})(window.ProfileWorld);
