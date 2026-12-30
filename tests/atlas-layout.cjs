const assert = require('node:assert/strict');

// Exercise the same tab through resizes, browser history and alternate entry points.
module.exports = async (page, home) => {
  // The single-file fallback exercises the same records synchronously from the snapshot.
  await page.goto(require('node:url').pathToFileURL(require('node:path').join(__dirname,'../index.html')).href);
  for(const [width,height] of [[320,360],[390,844],[568,320],[768,1024],[1366,768]]){
    await page.setViewportSize({width,height});
    await page.evaluate(async()=>{
      const reader = document.querySelector('.atlas');
      const next = reader.querySelector('.atlas-pages button:last-child');
      for (const id of ProfileWorld.routes.ids.filter(id=>id!=='home')){
        history.replaceState({atlas:id},'','#'+id);
        dispatchEvent(new PopStateEvent('popstate'));
        await new Promise(done=>requestAnimationFrame(done));
        const seen=new Set();
        for(let i=0;i<24;i++){
          for(const target of reader.querySelectorAll('a,h1,p,table,button')){
            const box=target.getBoundingClientRect();
            if(!box.width)continue;
            if(box.left<-.5||box.right>innerWidth+.5||box.bottom>innerHeight+.5||box.top<reader.getBoundingClientRect().top-1)
              throw Error([innerWidth,innerHeight,id,target.textContent.slice(0,16),'overflow'].join(' '));
            if(target.dataset.to)seen.add(target.dataset.to);
          }
          if(!next.offsetWidth||next.disabled)break;
          next.click();
        }
        for(const dest of ProfileWorld.routes.exits[id].keys()){
          if(dest!=='home'&&!seen.has(dest))throw Error(id+' missing '+dest);
        }
      }
    });
  }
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
