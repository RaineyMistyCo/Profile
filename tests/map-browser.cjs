const assert = require('node:assert/strict');

module.exports = async (page, url) => {
  const open = page.locator('.map-open');
  const map = page.locator('.route-map');
  const mode = map.locator('.map-mode');
  const at = id => page.waitForSelector('[data-atlas][data-page="' + id + '"]:not([inert])');
  await page.goto(url);
  await open.click();
  await map.locator('[data-stop="bookplate"]').hover();
  assert.ok((await map.locator('.map-preview').textContent()).includes('旧书票'));
  await map.locator('[data-stop="bookplate"]').click();
  await at('bookplate');
  await page.goBack();
  await at('workshop');
  assert.ok(await open.evaluate(el => el === document.activeElement));
  await open.click();
  await page.keyboard.press('Escape');
  await at('workshop');
  await open.click();
  await mode.selectOption('3');
  const stops = await page.evaluate(() => ProfileWorld.routes.tours[3].stops);
  for (const id of [...stops,stops[0]]) {
    await map.locator('.map-next').click();
    await at(id);
    await open.click();
    assert.equal(await mode.inputValue(), '3');
  }
  await mode.selectOption('near');
  await map.locator('.map-close').click();
  assert.ok(await page.locator('.tour-onward').isHidden());
  await open.click();
  await mode.selectOption('3');
  await map.locator('.map-close').click();
  for (const id of [...stops.slice(1), stops[0]]) {
    await page.locator('.tour-onward').click();
    await at(id);
  }
  await open.click();
  await map.locator('.map-jump').selectOption('documents');
  await at('documents');
  await open.click();
  for (const [width,height] of [[320,360],[320,568],[390,844],[568,320],[768,1024],[1024,768],[1440,900]]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(async () => {
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      const map = document.querySelector('.route-map');
      const select = map.querySelector('.map-mode');
      const check = (msg, ok) => {
        if (!ok) throw Error([innerWidth,innerHeight,select.value,msg].join(' '));
      };
      const jump = map.querySelector('.map-jump');
      check('direct travel', ProfileWorld.routes.ids.every(id => [...jump.options].some(o=>o.value === id)));
      for (const opt of select.options) {
        select.value = opt.value;
        select.dispatchEvent(new Event('change'));
        check('scroll', document.documentElement.scrollHeight <= innerHeight &&
          document.documentElement.scrollWidth <= innerWidth);
        const stations = [...map.querySelectorAll('.station:not([hidden])')];
        for (const a of stations) {
          const r = a.getBoundingClientRect();
          const hit = document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
          check('blocked ' + a.dataset.stop, a.contains(hit));
          check('out of frame ' + a.dataset.stop, r.left>=0 && r.right<=innerWidth &&
            r.top>=0 && r.bottom<=innerHeight);
        }
      }
    });
  }
  await page.setViewportSize({width:390,height:844});
  await map.locator('.map-tabs button').last().click();
  await map.locator('[data-stop="wreck"]').click();
  await at('wreck');
  await open.click();
  await map.locator('[data-stop="bookplate"]').click();
  await at('bookplate');
  await page.goBack();
  await at('wreck');
  // Small charts show just one direction at a time. Every edge must still be tappable.
  for (const [width, height] of [[320,360],[390,844],[568,320]]) {
    await page.setViewportSize({width, height});
    await page.evaluate(async () => {
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      const { ids, exits } = ProfileWorld.routes;
      const map = document.querySelector('.route-map');
      const mode = map.querySelector('.map-mode');
      for (const id of ids) {
        history.replaceState({ atlas:id }, '', '#' + id);
        dispatchEvent(new PopStateEvent('popstate'));
        document.querySelector('.map-open').click();
        for (const direction of ['near', 'incoming']) {
          mode.value = direction;
          mode.dispatchEvent(new Event('change'));
          const frame = map.querySelector('.map-field').getBoundingClientRect();
          const targets = direction === 'near' ? [...exits[id].keys()] : ids.filter(s => exits[s].has(id));
          for (const dest of [id, ...targets]) {
            const link = map.querySelector('[data-stop="' + dest + '"]');
            const rect = link.querySelector('.stop-name').getBoundingClientRect();
            const hit = document.elementFromPoint(rect.x + rect.width / 2, rect.y + rect.height / 2);
            if (link.hidden || !link.contains(hit) || rect.top < frame.top-1 || rect.bottom > frame.bottom+1 ||
                rect.left < frame.left-1 || rect.right > frame.right+1) {
              throw Error([innerWidth, innerHeight, id, direction, dest].join(' '));
            }
          }
        }
        map.querySelector('.map-close').click();
      }
    });
  }
  console.log('Route map, shortcuts, circuit, mobile tabs and history passed');
};
