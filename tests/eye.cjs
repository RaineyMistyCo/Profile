// node tests/eye.cjs  — exercise the same offline file a visitor opens.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const url = pathToFileURL(path.join(__dirname, '../index.html')).href;

async function explore(browser, mobile) {
  const page = await browser.newPage({
    viewport: mobile ? {width:390,height:844} : {width:1216,height:760},
    hasTouch:mobile, reducedMotion:mobile?'reduce':'no-preference'
  });
  page.setDefaultTimeout(4500);
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  page.on('requestfailed', request => {
    if(request.url().includes('/assets/etchings/')) errors.push(request.url());
  });
  await page.route('https://**/*',route=>route.abort());
  await page.goto(url);
  const scene = page.locator('main > section:not([inert])');
  const point = async selector => {
    const box = await scene.locator(selector).boundingBox();
    assert(box, selector);
    const {width,height}=page.viewportSize();
    return [(Math.max(0,box.x)+Math.min(width,box.x+box.width))/2,
      (Math.max(0,box.y)+Math.min(height,box.y+box.height))/2];
  };
  const wait = () => page.evaluate(async () => {
    const animations = document.querySelector('main').getAnimations({subtree:true});
    await Promise.allSettled(animations.filter(a=>!(a instanceof CSSAnimation)).map(a=>a.finished));
  });
  const visit = async (selector, name) => {
    const [x,y] = await point(selector);
    if(mobile) await page.touchscreen.tap(x,y);
    else await page.mouse.click(x,y);
    await wait();
    assert.equal(await scene.getAttribute('class'),name,selector+' failed');
  };
  // The miniature's local origin must stay centered as the dial and pendants turn.
  const checkMiniatures = async (selector, count) => {
    const offsets = await scene.locator(selector).evaluateAll(prints=>prints.map(print=>{
      const {x,y,width,height}=print.viewBox.baseVal;
      const center=new DOMPoint(x+width/2,y+height/2).matrixTransform(print.getScreenCTM());
      const origin=new DOMPoint().matrixTransform(print.ownerSVGElement.ownerSVGElement.getScreenCTM());
      return Math.hypot(center.x-origin.x,center.y-origin.y);
    }));
    assert.equal(offsets.length,count);
    assert(offsets.every(distance=>distance<1),selector+' off center');
  };
  const drag = async (x,y,dx,dy)=>{
    await page.mouse.move(x,y);
    await page.mouse.down();
    await page.mouse.move(x+dx,y+dy,{steps:12});
    await page.mouse.up();
  };
  await visit('[data-go="moon"]','night');
  const before = await point('.moon');
  await drag(...before,0,-101);
  await wait();
  assert((await point('.moon'))[1] < before[1]);
  await visit('.submerged','ocean');
  await visit('.wreck','clock');
  await checkMiniatures('.planet > svg > svg > svg',7);
  const dial = await point('.hub');
  await drag(dial[0],dial[1]-80,110,89);
  await visit('.planet[data-go="vines"]','forest');
  await checkMiniatures('.tendril button > svg > svg > svg',3);
  await visit('[data-pull="sun"]','day');
  await visit('.sun','day');
  await page.waitForFunction(()=>document.querySelector('.sun svg')?.style.rotate);
  await visit('.sunship','ride');
  await drag(...(mobile?[290,328,-219,2]:[900,344,-670,2]));
  await visit('.cyclist','overview');
  await visit('.visitor','ark');
  await visit('.hamlet','house');
  await visit('[data-window="desert"]','land');
  const [width,height]=[page.viewportSize().width,page.viewportSize().height];
  for(let i=0;i<5;i++){
    await drag(width*.7,height*.6,-width*.4,0);
    await wait();
  }
  await visit('.tower','house');
  await visit('[data-window="eye"]','overview');
  await page.waitForFunction(()=>document.querySelectorAll('main > section').length===1);
  await visit('.eye [data-go="strata"]','land');
  await visit('.coast:not([inert]) .winding','clock');
  await visit('.hub','overview');
  assert.deepEqual(errors,[]);
  await page.close();
}
(async()=>{
  const browser=await chromium.launch({channel:'msedge'});
  try{
    await explore(browser,false);
    await explore(browser,true);
    console.log('Eye: desktop motion and touch loops passed');
  }finally{await browser.close();}
})();
