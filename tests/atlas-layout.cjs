const assert = require('node:assert/strict');

// Exercise the same tab through resizes, browser history and alternate entry points.
module.exports = async (page, home) => {
  const sizes = [
    [320, 568], [390, 844], [430, 932], [768, 1024], [1024, 768],
    [568, 320], [667, 375], [844, 390], [320, 360], [375, 667],
    [900, 900], [1280, 720], [1366, 768], [1440, 900], [1920, 1080]
  ];
  await page.goto(home);
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      const atlas = document.querySelector('.atlas');
      const bounds = el => el.getBoundingClientRect();
      const pages = window.ProfileWorld.atlasPages;
      const header = document.querySelector('.site-header');
      const next = atlas.querySelector('.atlas-pages button:last-child');
      for (const [id, page] of Object.entries(pages)) {
        history.replaceState({ atlas: id, from: page.parent }, '', '#' + id);
        dispatchEvent(new PopStateEvent('popstate'));
        if (page.topic) await new Promise(resolve => {
          const observer = new MutationObserver(() => {
            observer.disconnect();
            resolve();
          });
          observer.observe(atlas.querySelector('.atlas-reading'), {childList: true});
        });
        const seen = new Set();
        const roads = new Set();
        let sheet = 0;
        do {
          if (sheet) next.click();
          const check = (ok, what) => {
            if (!ok) throw Error([innerWidth, innerHeight, id, sheet, what].join(' '));
          };
          check(++sheet < 30, 'too many sheets');
          const root = document.scrollingElement;
          check(root.scrollHeight <= innerHeight && root.scrollWidth <= innerWidth, 'page overflow');
          const disc = bounds(atlas.querySelector('figure'));
          check(disc.width > 0 && Math.abs(disc.width - disc.height) < 1, 'distorted dial');
          const top = bounds(header).bottom;
          for (const el of atlas.querySelectorAll('a, button, h1, .atlas-subtitle, .atlas-reading, figure, .atlas-picture strong')) {
            const r = bounds(el);
            if (!r.width) continue;
            check(r.top >= top - .5 && r.bottom <= innerHeight + .5 &&
              r.left >= -.5 && r.right <= innerWidth + .5, 'outside frame ' + el.textContent);
            if (el.closest('.atlas-picture')) {
              const x = r.left + r.width / 2, y = r.top + r.height / 2;
              check(el.contains(document.elementFromPoint(x, y)), 'covered ' + el.textContent);
            }
            if (el.closest('.atlas-entries')) seen.add(el.dataset.to);
            if (el.matches('.atlas-copy a[href^="#"]:not(.atlas-back)')) {
              roads.add(el.getAttribute('href').slice(1));
            }
          }
          const content = atlas.querySelector('.atlas-spread');
          check(content.scrollHeight <= content.clientHeight + 1, 'internal overflow');
        } while (next.offsetWidth && !next.disabled);
        checkEntries(page.entries, seen, id);
        for (const dest of ProfileWorld.routes.exits[id].keys()) {
          if (!roads.has(dest)) throw Error('Missing scene exit ' + id + ' → ' + dest);
        }
      }
      function checkEntries(ids, seen, id) {
        if (!ids.every(key => seen.has(key))) throw Error('Missing entry on ' + id);
      }
    });
  }
  console.log('Checked every scene at ' + sizes.length + ' window sizes');

  // A much longer record must remain readable, also after leaving and returning.
  const text = '从书架走到海岸。'.repeat(200);
  await page.route('**/content/biography.json*', route => route.fulfill({
    json: { html: '<p>' + text + '</p>' }
  }));
  await page.setViewportSize({ width: 375, height: 667 });
  await page.goto(home + '?long#biography');
  await page.waitForSelector('.atlas-pages:visible');
  const read = page.locator('.atlas-reading');
  const all = await page.evaluate(() => {
    const next = document.querySelector('.atlas-pages button:last-child');
    let result = '';
    for (let i = 0; i < 200; i++) {
      if (document.scrollingElement.scrollHeight > innerHeight) throw Error('Long record overflow');
      for (const el of document.querySelectorAll('.atlas-reading > *')) {
        if (el.offsetWidth) result += el.textContent;
      }
      if (next.disabled) return result;
      next.click();
    }
    throw Error('Pagination did not terminate');
  });
  assert.equal(all, text);
  await page.locator('.atlas-links [data-to="social-links"]').click();
  await page.waitForSelector('[data-page="social-links"]');
  await page.goBack();
  await page.waitForSelector('.atlas-pages:visible');
  assert(await page.locator('.atlas-pages button:last-child').isDisabled());
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForFunction(() => document.scrollingElement.scrollHeight <= innerHeight);
  assert.equal(await read.textContent(), text);
  await page.unroute('**/content/biography.json*');
};
