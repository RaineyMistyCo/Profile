(World => {
  'use strict';
  const { travel, paper } = World.geometry;
  const right = paper.width + travel.right;
  World.animation = {
    "habitat": {"windowHeight":0.55},
    "tree-edge": {"motion":{"type":"sway","amount":0.75,"phase":0.6}},
    "reeds-west": {"motion":{"type":"sway","amount":1.45,"phase":0}},
    "garden": {"motion":{"type":"sway","amount":0.75,"phase":1.3}},
    "tree-west": {"motion":{"type":"sway","amount":0.75,"phase":0.4}},
    "tree-east": {"motion":{"type":"sway","amount":0.75,"phase":1}},
    "tree-small": {"motion":{"type":"sway","amount":0.75,"phase":2}},
    "reeds-edge": {"motion":{"type":"sway","amount":1.45,"phase":0.7}},
    "grass-left": {"motion":{"type":"sway","amount":1.45,"phase":2.2}},
    "grass-center": {"motion":{"type":"sway","amount":1.45,"phase":1.1}},
    "grass-atelier": {"motion":{"type":"sway","amount":1.45,"phase":2.7}},
    "grass-library": {"motion":{"type":"sway","amount":1.45,"phase":3.1}},
    "grass-edge": {"motion":{"type":"sway","amount":1.45,"phase":0.4}},
    "tuft-0": {"motion":{"type":"sway","amount":1.45,"phase":0}},
    "tuft-1": {"motion":{"type":"sway","amount":1.45,"phase":1}},
    "tuft-2": {"motion":{"type":"sway","amount":1.45,"phase":2}},
    "tuft-3": {"motion":{"type":"sway","amount":1.45,"phase":3}},
    "tuft-4": {"motion":{"type":"sway","amount":1.45,"phase":4}},
    "tuft-5": {"motion":{"type":"sway","amount":1.45,"phase":5}},
    "tuft-6": {"motion":{"type":"sway","amount":1.45,"phase":6}},
    "tuft-7": {"motion":{"type":"sway","amount":1.45,"phase":7}},
    "tuft-8": {"motion":{"type":"sway","amount":1.45,"phase":8}},
    "tuft-9": {"motion":{"type":"sway","amount":1.45,"phase":9}},
    "tuft-10": {"motion":{"type":"sway","amount":1.45,"phase":10}},
    "tuft-11": {"motion":{"type":"sway","amount":1.45,"phase":11}},
    "tuft-12": {"motion":{"type":"sway","amount":1.45,"phase":12}},
    "tuft-13": {"motion":{"type":"sway","amount":1.45,"phase":13}},
    "tuft-14": {"motion":{"type":"sway","amount":1.45,"phase":14}},
    "tuft-15": {"motion":{"type":"sway","amount":1.45,"phase":15}},
    "tuft-16": {"motion":{"type":"sway","amount":1.45,"phase":16}},
    "tuft-17": {"motion":{"type":"sway","amount":1.45,"phase":17}},
    "walker-biography": {"motion":{"type":"walk","fromX":-travel.walker,"toX":right,"duration":130,"phase":0.2,"stride":1.4}},
    "cyclist-community": {"motion":{"type":"ride","fromX":-travel.cyclist,"toX":right,"duration":72,"phase":0.46,"stride":0.9}},
    "walker-east": {"motion":{"type":"walk","fromX":right,"toX":-travel.walker,"duration":170,"phase":0.39,"stride":1.6}},
    "walker-friend": {"motion":{"type":"walk","fromX":right,"toX":-travel.walker,"duration":170,"phase":0.37,"stride":1.5}},
    "cyclist-west": {"motion":{"type":"ride","fromX":right,"toX":-travel.cyclist,"duration":98,"phase":0.87,"stride":1.1}}
  };
})(window.ProfileWorld);
