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
  const drag = async (x,y,dx,dy,hold=0)=>{
    await page.mouse.move(x,y);
    await page.mouse.down();
    await page.mouse.move(x+dx,y+dy,{steps:12});
    if(hold)await page.waitForTimeout(hold);
    await page.mouse.up();
  };
  const arrival=scene.locator('.journey');
  const title=await scene.locator('.pen-name').boundingBox();
  const eye=await scene.locator('.eye').boundingBox();
  assert(mobile ? title.y>eye.y+eye.height : title.x+title.width<eye.x,'signature covers the world');
  assert.equal(await scene.locator('.memory,.vacant,.constellation').count(),0);
  if(!mobile){
    await page.waitForFunction(()=>document.querySelector('.journey').hasAttribute('transform'));
    const start=await arrival.getAttribute('transform');
    await page.waitForFunction(x=>document.querySelector('.journey').getAttribute('transform')!==x,start);
  }else assert.equal(await arrival.getAttribute('transform'),null);
  await visit('.signature button','overview');
  assert.equal(await scene.locator('.signature .fold').evaluate(el=>el.inert),false);
  assert.equal(page.url(),url);
  await visit('.signature button','overview');
  await visit('[data-go="moon"]','night');
  assert.equal(await scene.locator('.moon').evaluate(el=>getComputedStyle(el).cursor),'grab');
  const lunarPage=()=>scene.locator('.lunar-page[aria-hidden=false]').getAttribute('data-page');
  assert.equal(await lunarPage(),'intro');
  await visit('.moon','night');
  assert.equal(await lunarPage(),'sky');
  const shallow=await scene.locator('.sea').boundingBox();
  const whale=await scene.locator('.submerged').boundingBox();
  assert(whale.y>shallow.y && whale.y+whale.height<shallow.y+shallow.height,'whale out of water at low tide');
  const before = await point('.moon');
  await drag(...before,0,-101);
  await wait();
  assert((await point('.moon'))[1] < before[1]);
  assert.notEqual(await lunarPage(),'sky');
  await visit('.submerged','ocean');
  await visit('.echo button','ocean');
  const swimmer=await scene.locator('.swimmer').boundingBox();
  assert(swimmer.x<0 && swimmer.x+swimmer.width<=page.viewportSize().width,'whale close-up lost');
  assert.equal(await scene.locator('.swimmer svg').getAttribute('viewBox'),'0 0 1881 836');
  await visit('.wreck','clock');
  const activeRow=()=>scene.locator('.titles span').evaluateAll(rows=>rows.reduce((a,b)=>
    Number(a.style.opacity)>Number(b.style.opacity)?a:b).textContent);
  const firstRow=await activeRow();
  await page.keyboard.press('ArrowDown');
  assert.notEqual(await activeRow(),firstRow);
  await page.keyboard.press('ArrowUp');
  await checkMiniatures('.planet > svg > g[clip-path] > svg > svg',7);
  const dial = await point('.hub');
  await drag(dial[0],dial[1]-80,110,89);
  await visit('.planet[data-go="vines"]','forest');
  assert.equal(await scene.locator('.leaves').count(),2);
  await visit('.page-0 button','forest');
  assert.equal(await scene.locator('.page-0 .fold').evaluate(el=>el.inert),false);
  const scales=await scene.locator('.vines > svg').evaluate(svg=>{
    const m=svg.getScreenCTM();
    return [Math.hypot(m.a,m.b),Math.hypot(m.c,m.d)];
  });
  assert(Math.abs(scales[0]-scales[1])<.001,'distorted foliage');
  await checkMiniatures('.tendril button > svg > g[clip-path] > svg > svg',3);
  assert.equal(await scene.locator('[data-pull="clock"] image').getAttribute('href'),'assets/etchings/gear.webp');
  await visit('[data-pull="sun"]','day');
  const firstWord=scene.locator('.sun-type span').first();
  for(let i=0;i<(mobile?3:1);i++) await scene.locator('.sun').press('ArrowRight');
  await page.waitForFunction(el=>Number(el.style.opacity)<.1,await firstWord.elementHandle());
  await visit('.sun','day');
  await page.waitForFunction(()=>document.querySelector('.sun svg')?.style.rotate);
  await visit('.sunship','ride');
  const bridge=scene.locator('.viaduct');
  const sea=scene.locator('.river');
  assert.equal(await scene.locator('.views .bluffs').count(),0);
  assert.equal(await scene.locator('.ranges').count(),1);
  assert((await sea.evaluate(el=>getComputedStyle(el,'::before').backgroundImage)).includes('depths.webp'));
  const arches=await bridge.boundingBox();
  assert(arches.y+arches.height>(await sea.boundingBox()).y,'bridge ends above the water');
  if(!mobile)await page.waitForFunction(x=>Math.abs(document.querySelector('.viaduct').getBoundingClientRect().x-x)>4,arches.x);
  assert.equal(await scene.locator('.views .dunes').evaluate(el=>getComputedStyle(el.parentElement).clipPath),'none');
  assert.equal(await scene.locator('.views .dunes image').getAttribute('href'),'assets/etchings/caravan.webp');
  assert((await scene.locator('.views').boundingBox()).width>page.viewportSize().width);
  assert.equal(await scene.locator('.views .ridge').count(),4);
  assert.equal(await scene.locator('.dunes image').count(),1,'second sun in the desert');
  assert.equal(await scene.locator('.heavens').evaluate(el=>getComputedStyle(el).overflow),'hidden');
  assert.equal(await scene.locator('.views .town').evaluate(el=>getComputedStyle(el).maskImage),'none');
  const pedals=()=>scene.locator('.cyclist .pedalling').evaluateAll(legs=>legs.map(leg=>{
    const [crank,,,boot]=leg.querySelectorAll('g');
    const axle=new DOMPoint(21,0).matrixTransform(crank.getScreenCTM());
    const sole=new DOMPoint(11,12).matrixTransform(boot.getScreenCTM());
    return {angle:crank.getAttribute('transform'),gap:Math.hypot(axle.x-sole.x,axle.y-sole.y)};
  }));
  const resting=await pedals();
  assert.equal(resting.length,2);
  await drag(...(mobile?[290,328,-219,2]:[900,344,-670,2]));
  const riding=await pedals();
  assert(resting.concat(riding).every(p=>p.gap<.1),'shoe lost contact with pedal');
  assert(riding.every((p,i)=>p.angle!==resting[i].angle),'pedals stopped');
  await visit('.cyclist','overview');
  assert.equal(await scene.locator('.memory').count(),6);
  assert.equal(await scene.locator('.constellation [data-star]').count(),6);
  assert.equal(await scene.locator('[data-go=ark],.silhouette').count(),0);
  if(!mobile){
    await scene.locator('.memory[data-go=moon]').hover();
    assert.equal(await scene.locator('.constellation [data-star=moon].lit').count(),1);
    await page.mouse.move(30,220);
    assert.equal(await scene.locator('.constellation .lit').count(),0);
  }
  await visit('.eye [data-go=land]','land');
  await page.keyboard.press('ArrowLeft');
  await scene.locator('.tower').click();
  await wait();
  await visit('[data-window=eye]','overview');
  assert.equal(await scene.locator('.memory').count(),8);
  assert.equal(await scene.locator('.visitor .silhouette').count(),1);
  await visit('.visitor','ark');
  assert.equal(await scene.locator('.peak image').count(),1,'duplicate sun behind whale');
  const sky=await scene.boundingBox();
  const checkSky=async (up,down)=>{
    const high=await scene.locator(up).boundingBox();
    const low=await scene.locator(down).boundingBox();
    assert(high.y<sky.y+.1*sky.height && low.y>=sky.y+sky.height,'sun and moon did not exchange places');
    assert.equal(await scene.locator(down).evaluate(el=>el.inert),true);
    assert.equal(await scene.locator(up).evaluate(el=>el.inert),false);
  };
  await page.mouse.move(sky.width*.4,sky.y+sky.height*.4);
  await page.mouse.wheel(0,300);
  await page.mouse.wheel(0,300);
  await page.waitForFunction(()=>document.querySelector('.ark').style.getPropertyValue('--time')==='1');
  await checkSky('.moonrise','.sunset');
  await page.mouse.wheel(0,-1000);
  await page.waitForFunction(()=>document.querySelector('.ark').style.getPropertyValue('--time')==='0');
  await checkSky('.sunset','.moonrise');
  await drag(sky.width*.42,sky.y+sky.height*.2,0,sky.height*.65);
  await checkSky('.moonrise','.sunset');
  await visit('.moonrise','night');
  await page.keyboard.press('Escape');
  await wait();
  await drag(sky.width*.42,sky.y+sky.height*.84,0,-sky.height*.69);
  await checkSky('.sunset','.moonrise');
  await visit('.sunset','day');
  await page.keyboard.press('Escape');
  await wait();
  await visit('.hamlet','house');
  if(mobile){
    const facade=await scene.locator('.facade').boundingBox();
    assert(Math.abs(facade.x+facade.width/2-195)<1 && facade.y>400);
    await visit('.windows-title button','house');
    assert.equal(await scene.locator('.show-view').getAttribute('data-window'),'whale');
  }
  if(!mobile){
    await page.keyboard.press('Tab');
    await wait();
    assert.equal(await scene.locator('.prospect[data-scene=whale]').evaluate(el=>getComputedStyle(el).opacity),'1');
    await page.keyboard.press('Shift+Tab');
    await page.mouse.click(20,230);
    await scene.locator('[data-window=moon]').hover();
    await wait();
    assert.equal(await scene.locator('.prospect[data-scene=moon]').evaluate(el=>getComputedStyle(el).opacity),'1');
  }
  await visit('[data-window="desert"]','land');
  const [width,height]=[page.viewportSize().width,page.viewportSize().height];
  // Start in the desert, pause halfway to the city, then complete a circuit.
  await scene.locator('.cutaway[style]').first().waitFor({state:'attached'});
  assert.equal(await scene.locator('canvas.bedrock').count(),1);
  assert.equal(await scene.locator('.ridge > .dunes').evaluate(el=>getComputedStyle(el).clipPath),'none');
  const pitch=(await scene.locator('.terrain').boundingBox()).width;
  const xOf=async selector=>(await scene.locator(selector).boundingBox()).x;
  const sun=await xOf('.dune-sun');
  if(!mobile){
    await page.mouse.move(width/2,height*.55);
    await page.mouse.wheel(0,140);
    await page.waitForTimeout(330);
    assert((await xOf('.dune-sun'))<sun-100,'wheel did not pan');
    await page.mouse.wheel(0,-140);
    await page.waitForTimeout(330);
    assert(Math.abs(await xOf('.dune-sun')-sun)<2,'reverse scroll failed');
  }
  for(let i=1;i<=10;i++){
    await drag(width*.75,height*.56,-pitch/2,0,95);
    const rock=await scene.locator('.bedrock').boundingBox();
    assert(rock.x<0 && rock.x+rock.width>width,'uncovered edge of rock layer');
    if(i===1){
      await page.waitForTimeout(320);
      assert(Math.abs(await xOf('.dune-sun')-sun+pitch/2)<2,'free pan snapped to a landmark');
    }
    if(i===8)assert(Math.abs(await xOf('.dune-sun')-sun)<2,'landscape did not wrap');
  }
  assert(Math.abs(await xOf('.tower')-width/2)<pitch*.15);
  assert.equal(await scene.locator('.tower').evaluate(el=>getComputedStyle(el).cursor),'pointer');
  const bars=await scene.locator('.tower .panes i').evaluateAll(windows=>
    windows.map(el=>getComputedStyle(el,'::after').backgroundSize));
  assert.equal(bars.length,6);
  assert(bars.every(size=>size.includes('1px')),'no minimum width for miniature bars');
  await visit('.tower','house');
  const cross=await scene.locator('[data-window="eye"]').evaluate(el=>getComputedStyle(el,'::after').backgroundImage);
  assert(cross.includes('linear-gradient'),'missing window bars');
  await visit('[data-window="eye"]','overview');
  await page.waitForFunction(()=>document.querySelectorAll('main > section').length===1);
  assert.equal(await scene.locator('.imprint').count(),1);
  await visit('.eye [data-go="land"]','land');
  const crater=await point('.crater');
  await drag(...crater,-80,0,100);
  assert((await point('.crater'))[0]<crater[0]-70,'cannot drag from the crater');
  assert.equal(await scene.locator('.lava').evaluate(el=>el.getAnimations({subtree:true}).length),0);
  // The eruption stays on the land scene. Only the buried wheel leads to the clock.
  if(mobile)await page.touchscreen.tap(...await point('.crater'));
  else await page.mouse.click(...await point('.crater'));
  assert.equal(await scene.getAttribute('class'),'land');
  assert.equal(await scene.locator('.lava').evaluate(el=>el.getAnimations({subtree:true}).length),4);
  await page.keyboard.press('Escape');
  await wait();
  await visit('.eye [data-go="strata"]','land');
  await visit('.coast:not([inert]) .winding','clock');
  await visit('.hub','overview');
  await visit('.visitor','ark');
  await visit('.ark-eye','overview');
  await page.reload();
  assert.equal(await scene.locator('.visitor').count(),1);
  assert.equal(await scene.locator('.memory').count(),8);
  assert.equal(await scene.locator('.found').count(),0,'replayed discoveries');
  assert.deepEqual(errors,[]);
  await page.close();
}
// Seeing the land or whale in a miniature does not collect its star.
async function oceanLast(browser){
  const page=await browser.newPage({reducedMotion:'reduce'});
  page.setDefaultTimeout(4500);
  await page.route('https://**/*',route=>route.abort());
  await page.goto(url);
  const home=page.locator('.overview:not([inert])');
  const visit=selector=>page.locator('main > section:not([inert]) '+selector).click();
  await visit('.eye [data-go=strata]');
  await visit('.coast:not([inert]) .winding');
  await visit('.hub');
  for(const [id,count] of [['sun',3],['sun',3],['moon',4],['ride',5],['vines',6],['house',7]]){
    await visit('.memory[data-go=clock]');
    await visit('.planet[data-go='+id+']');
    await page.keyboard.press('Escape');
    await visit('.hub');
    assert.equal(await home.locator('.memory').count(),count);
    assert.equal(await home.locator('.constellation').count(),0);
  }
  await page.reload();
  assert.equal(await home.locator('.memory').count(),7);
  assert.equal(await home.locator('.messenger > *').count(),0);
  await visit('.eye [data-go=whale]');
  await visit('.whale');
  assert.equal(await home.locator('.visitor [data-star]').count(),8);
  await page.close();
}
(async()=>{
  const browser=await chromium.launch({channel:'msedge'});
  try{
    await oceanLast(browser);
    await explore(browser,false);
    await explore(browser,true);
    console.log('Eye: desktop motion and touch loops passed');
  }finally{await browser.close();}
})();
