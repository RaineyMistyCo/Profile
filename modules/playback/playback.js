(World => {
  'use strict';
  World.bindPlayback = (root, scene) => {
    const options = { signal: scene.signal };
    const earthButton = root.querySelector('[data-earth-toggle]');
    const playButton = root.querySelector('[data-play-toggle]');
    const speedSelect = root.querySelector('[data-world-speed]');
    root.querySelector('[data-overview]').addEventListener('click', scene.overview, options);
    earthButton.addEventListener('click', () => scene.expanded ? scene.collapseUnderground() : scene.expandUnderground(), options);
    scene.onExpand(value => {
      earthButton.setAttribute('aria-expanded', String(value));
      earthButton.querySelector('span').textContent = value ? '收起地层' : '展开地层';
    });
    function updatePlayback() {
      playButton.disabled = scene.reduced.matches;
      speedSelect.disabled = scene.reduced.matches;
      playButton.title = scene.reduced.matches ? '静态场景' : scene.paused ? '播放场景' : '暂停场景';
      playButton.setAttribute('aria-label', playButton.title);
      playButton.setAttribute('aria-pressed', String(scene.paused || scene.reduced.matches));
    }
    playButton.addEventListener('click', () => { scene.paused ? scene.play() : scene.pause(); updatePlayback(); }, options);
    speedSelect.addEventListener('change', () => scene.setSpeed(Number(speedSelect.value)), options);
    scene.reduced.addEventListener('change', updatePlayback, options);
    updatePlayback();
    root.querySelector('[data-world-controls]').hidden = false;
  };
})(window.ProfileWorld);
