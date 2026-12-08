ProfileWorld.define('landscape', [
  { id: 'sky-disc', kind: 'circle', x: 800, y: 530, radius: 490, fill: 'url(#sky-wash)', clip: 'url(#above-ground)' },
  { id: 'sun', kind: 'circle', x: 520, y: 265, radius: 58, fill: 'url(#sun-wash)', texture: true },
  { id: 'cloud-west', kind: 'path', x: 0, y: 0, path: 'M300 505C315 474 351 482 362 462C379 432 402 441 411 465C438 465 445 485 480 485L500 535H280Z', fill: '#f8f6e9', opacity: .83 },
  { id: 'cloud-east', kind: 'path', x: 0, y: 0, path: 'M630 525C640 495 673 505 687 473C705 444 735 455 746 485C784 476 795 506 840 513L850 540H620Z', fill: '#f8f6e9', opacity: .73 },
  { id: 'distant-left', kind: 'rect', x: 855, y: 335, width: 42, height: 205, fill: '#c9c7af', opacity: .7 },
  { id: 'distant-mid', kind: 'rect', x: 907, y: 290, width: 60, height: 250, fill: '#c6c5ac', opacity: .65 },
  { id: 'distant-right', kind: 'rect', x: 975, y: 365, width: 48, height: 175, fill: '#8e9d8c', opacity: .65 },
  { id: 'promenade-shadow', kind: 'rect', x: 0, y: 537, width: 1600, height: 16, fill: '#474b3d', opacity: .22 },
  { id: 'promenade', kind: 'rect', x: 0, y: 535, width: 1600, height: 5, fill: '#333b30' }
]);
