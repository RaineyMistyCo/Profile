// Offline browser regression with production HTML, map, and the Estate script fallback.
const assert = require('node:assert/strict');
const path = require('node:path');
const {chromium} = require('playwright');
const home='https://profile.test/index.html';

(async()=>{
  const browser=await chromium.launch({channel:'msedge'});
  try{
    const page=await browser.newPage({reducedMotion:'reduce'});
    page.setDefaultTimeout(4500);
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    await page.route('**/*',route=>{
      const url=new URL(route.request().url());
      if(url.protocol==='file:')return route.continue();
      if(url.host!=='profile.test')return route.abort();
      return route.fulfill({path:path.join(__dirname,'..',url.pathname.slice(1))});
    });
    await page.goto(home);
    await page.waitForSelector('.eye');
    const fallback=page.locator('[data-estate-member]');
    assert.equal(await fallback.innerText(),'Under Construction');
    assert(await fallback.isVisible());
    await page.locator('.eye [data-go=moon]').click();
    assert.equal(await page.locator('.scene-tip,#back,#home,[data-step]').count(),0);
    assert(await page.locator('.atlas-route').isHidden());
    await page.goto(home+'#map');
    await page.locator('.map-jump').selectOption('education');
    await page.getByText('University of Pittsburgh',{exact:true}).first().waitFor();
    await page.goBack();
    await page.locator('.map-close').click();
    await page.waitForSelector('.night:visible');
    await require('./map-browser.cjs')(page,home);
    await require('./atlas-layout.cjs')(page,home);
    assert.deepEqual(errors,[]);
    console.log('Profile, fallback, return to scene, and record pagination passed');
  }finally{await browser.close();}
})();
