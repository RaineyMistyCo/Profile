const { chromium } = require('playwright');
const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const [mode, folder] = process.argv.slice(2);
const capture = mode === 'capture';
const home = 'http://profile.test/index.html';
const url = home + '?frame=street';
const git = require('node:child_process').execFileSync;
const cache = new Map();
function load(file) {
  if (!cache.has(file)) cache.set(file, capture ?
    git('git',['show','42ce4d3:'+file], {maxBuffer:32*1024*1024}) : fs.readFileSync(file));
  return cache.get(file);
}
(async () => {
  const browser = await chromium.launch({channel:'msedge',args:['--disable-gpu']});
  try {
    const errors = [];
    const page = await browser.newPage({reducedMotion:'reduce'});
    page.on('pageerror', e => errors.push(e.stack || e.message));
    await page.route('**/*', route => {
      const target = new URL(route.request().url());
      if(target.host !== 'profile.test') return route.abort();
      const file = target.pathname.slice(1);
      const type = {js:'application/javascript',html:'text/html; charset=utf-8',css:'text/css',json:'application/json',svg:'image/svg+xml',webp:'image/webp',png:'image/png'}[path.extname(file).slice(1)];
      return route.fulfill({contentType:type,body:load(file)});
    });
    page.setDefaultTimeout(3500);
    if (!capture && mode !== 'geometry') {
      await page.goto(home);
      const atlas = page.locator('[data-atlas]');
      const at = id => page.waitForSelector('[data-atlas][data-page="' + id + '"]');
      const entry = id => atlas.locator('.atlas-copy [data-to="' + id + '"]:visible').first();
      const target = id => atlas.locator('.atlas-picture [data-to="' + id + '"]');
      await at('workshop');
      await entry('home').click();
      await at('home');
      assert.equal(await atlas.locator('.atlas-entries a').count(), 6);
      await entry('academy').hover();
      assert(await target('academy').evaluate(el => el.classList.contains('is-pointed')));
      await target('academy').click();
      await at('academy');
      await entry('pittsburgh').press('Enter');
      await at('pittsburgh');
      await target('coursework').click();
      await at('coursework');
      await page.goBack();
      await at('pittsburgh');
      await page.keyboard.press('Escape');
      await at('academy');
      await entry('sichuan').click();
      await at('sichuan');
      await atlas.locator('.atlas-back').click();
      await at('academy');
      await atlas.locator('.atlas-back').click();
      await at('home');
      for (const id of ['workshop','resume','room','ocean','port','biography','social-links']) {
        await entry(id).click();
        await at(id);
        if (id === 'workshop') {
          await entry('technical-skills').click();
          await atlas.locator('table').waitFor();
          await page.goBack();
          await at(id);
        }
        await atlas.locator('.atlas-back').click();
        await at('home');
      }
      await page.goto(home+'#experience-2');
      await at('experience-2');
      await require('./atlas-layout.cjs')(page, home);
      await require('./map-browser.cjs')(page, home);
      assert.deepEqual(errors, []);
      console.log('Atlas navigation, history, one-screen layout and pagination passed');
      if (mode === 'atlas') return;
    }
    if (mode === 'geometry') {
      // Change the master in memory only. Exercise the production renderer.
      const master = 'modules/scene/composition/canvas.js';
      cache.set(master, load(master).toString()
        .replace('const ground = 535', 'const ground = 515')
        .replace('scale: { academy: 1,', 'scale: { academy: .75,')
        .replace('offset: {}', 'offset: { academy: [100, 0] }')
        .replace(/'gutter': '[^']+'/, "'gutter': '32px'"));
      await page.setViewportSize({width:1440, height:900});
      await page.goto(url);
      assert.equal(await page.locator('.site-header').evaluate(el=>getComputedStyle(el).paddingLeft),'32px');
      const academy = page.locator('[data-scene-object="academy"]');
      assert.equal(await academy.getAttribute('transform'),'translate(175 331)');
      assert.equal(await page.locator('#street rect').getAttribute('height'),'918');
      const hit = academy.locator('.scene-hit');
      const scale = await hit.evaluate(el=>el.getCTM().a / el.ownerSVGElement.getCTM().a);
      assert(Math.abs(scale - .75) < .001);
      const point = await hit.evaluate(el=>{
        const p = new DOMPoint(120, 120).matrixTransform(el.getScreenCTM());
        return [p.x, p.y];
      });
      await page.mouse.click(...point);
      await page.waitForSelector('[data-profile-sheet]:visible');
      assert.equal(new URL(page.url()).hash, '#education');
      const [x,,width] = (await page.locator('[data-world-svg]').getAttribute('viewBox')).split(' ').map(Number);
      assert(Math.abs(x + width * .32 - 328) < .01);
      for (const size of [{width:1440,height:900},{width:390,height:844}]) {
        await page.setViewportSize(size);
        for (const shape of ['circle','square','rectangle']) {
          await page.goto(home+'?frame='+shape);
          const frame = page.locator('[data-world-viewport]');
          const box = await frame.boundingBox();
          assert(Math.abs(box.width / box.height - (shape==='rectangle' ? 1.5 : 1)) < .001);
          assert.equal(await frame.evaluate(el=>getComputedStyle(el).borderRadius==='50%'),shape==='circle');
          assert(box.x >= 0 && box.x + box.width <= size.width + 1);
        }
      }
      assert.deepEqual(errors,[]);
      // Rotate the same page with the layers both closed and open. The phone
      // crop must not change the layout width or carry over to landscape.
      await page.goto(url);
      for (const expanded of [false, true]) {
        if (expanded) {
          await page.locator('.profile-index summary').click();
          await page.locator('[data-earth-toggle]').click();
        }
        for (const [width,height] of [[320,568],[390,844],[768,1024],[568,320],[667,375],[844,390],[1440,900]]) {
          await page.setViewportSize({width,height});
          await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
          const measurements = await page.evaluate(()=>{
            const rect = sel => document.querySelector(sel).getBoundingClientRect();
            const intro = rect('.profile-intro');
            const street = rect('.world-viewport');
            const roof = rect('[data-scene-object="academy"] image').top;
            return {
              width: document.documentElement.scrollWidth,
              bottom: street.bottom,
              gap: intro.top - rect('.site-header').bottom,
              balance: (intro.top + intro.bottom) - (street.top + roof),
              viewWidth: document.querySelector('[data-world-svg]').viewBox.baseVal.width
            };
          });
          const label = JSON.stringify({width,height,expanded,measurements});
          assert(measurements.width <= width && measurements.bottom <= height + 1, label);
          assert(measurements.gap >= 0, label);
          if (width > height) {
            assert(Math.abs(measurements.balance) < 2, label);
            assert(measurements.viewWidth >= 1599, label);
          } else if (width < 700) assert(measurements.viewWidth < 1600, label);
        }
      }
      console.log('Geometry, camera, hit testing, rotation and responsive frames passed');
      return;
    }
    async function sample(name) {
      await page.waitForTimeout(480);
      // Flush dirty raster tiles after ticking a frozen timeline.
      if (name.startsWith('motion')) {
        await page.evaluate(async () => {
          const svg=document.querySelector('[data-world-svg]');
          svg.style.visibility='hidden';
          await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
          svg.style.visibility='';
        });
        await page.waitForTimeout(150);
      }
      const frame = await page.locator('[data-world-svg]').evaluate(svg => [
        svg.getAttribute('viewBox'),
        ...[...svg.querySelectorAll('[transform]')].map(node => node.getAttribute('transform'))
      ]);
      const file = path.join(folder,name);
      const png = await page.screenshot();
      if (capture) {
        fs.writeFileSync(file+'.json',JSON.stringify(frame),{flag:'wx'});
        fs.writeFileSync(file+'.png',png,{flag:'wx'});
      } else {
        assert.deepEqual(frame,JSON.parse(fs.readFileSync(file+'.json')));
        const ref = fs.readFileSync(file+'.png');
        if (!ref.equals(png)) {
          const result = await page.evaluate(async images => {
            const c = document.createElement('canvas');
            c.width = innerWidth; c.height = innerHeight;
            const ctx = c.getContext('2d'), data = [];
            for (const image of images) {
              const img = new Image();
              img.src = 'data:image/png;base64,'+image;
              await img.decode();
              ctx.drawImage(img,0,0);
              data.push(ctx.getImageData(0,0,c.width,c.height).data);
            }
            let max=0,count=0;
            data[0].forEach((v,i)=>{const d=Math.abs(v-data[1][i]); if(d) count++; max=Math.max(d,max)});
            return {max,count};
          }, [ref,png].map(b=>b.toString('base64')));
          console.log(name,result);
          assert(result.max<=2 && result.count<300);
        } else console.log(name,'identical');
      }
    }
    if (folder) {
      fs.mkdirSync(folder,{recursive:true});
      for(const [width,height] of [[1440,900],[390,844],[844,390]]) {
        await page.setViewportSize({width,height});
        await page.goto(url);
        await page.waitForSelector('.scene-object');
        await sample(width+'-street');
        await page.locator('[data-earth-toggle]').evaluate(b=>b.click());
        await sample(width+'-expanded');
        await page.locator('.topic-nav [href="#education"]').evaluate(b=>b.click());
        await sample(width+'-academy');
      }
      await page.emulateMedia({reducedMotion:'no-preference'});
      await page.setViewportSize({width:1440,height:900});
      await page.route('**/gsap.min.js*', async route => {
        const code=load('assets/vendor/gsap.min.js').toString();
        await route.fulfill({contentType:'application/javascript',body:code+'\n;gsap.ticker.add = fn => window.advance = fn;'});
      });
      await page.goto(url);
      await page.waitForFunction(()=>typeof window.advance==='function');
      for(const t of [1,20,60]) {
        await page.evaluate(n=>{for(let i=0;i<n;i++)window.advance(0,1000/60)},t);
        await sample('motion-'+t);
      }
      await page.unroute('**/gsap.min.js*');
    }
    if (!capture) {
      await page.emulateMedia({reducedMotion:"no-preference"});
      const open = '[data-profile-sheet]:visible';
      await page.setViewportSize({width:1440,height:900});
      await page.goto(url);
      const academy = page.locator('[data-scene-object="academy"]');
      await academy.focus();
      await page.keyboard.press('Enter');
      await page.waitForSelector(open);
      await page.locator('[data-sheet-title]').filter({hasText:'Education'}).waitFor();
      await page.keyboard.press('Escape');
      assert(await academy.evaluate(n=>n===document.activeElement));
      const directory = page.locator('.profile-index summary');
      assert.equal(await page.locator('.topic-nav').isVisible(), false);
      assert.equal(await page.locator('.world-toolbar').isVisible(), false);
      assert.equal(await page.locator('.intro-note, .topic-nav svg, .site-footer, [data-world-tooltip], [data-world-speed]').count(), 0);
      await directory.click();
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('.topic-nav').isVisible(), false);
      await directory.click();
      await page.locator('[data-play-toggle]').click();
      assert.equal(await page.getAttribute('[data-play-toggle]','aria-pressed'),'true');
      await directory.click();
      await page.locator('[data-play-toggle]').click();
      await page.goto(url+'#experience-2');
      await page.waitForSelector(open);
      await page.waitForSelector('.sheet-body article');
      await page.keyboard.press('Escape');
      for(const id of await page.locator('.topic-nav a').evaluateAll(links=>links.map(l=>l.hash))) {
        await directory.click();
        await page.locator('.topic-nav a[href="'+id+'"]').click();
        await page.waitForSelector(open);
        await page.waitForFunction(()=>!document.querySelector('[data-sheet-body]').textContent.includes('正在展开'));
        assert.equal(new URL(page.url()).hash,id);
        await page.keyboard.press('Escape');
        assert(await directory.evaluate(el=>el===document.activeElement));
      }
      await page.route('**/gsap.min.js*',route=>route.abort());
      await page.goto(url);
      await page.waitForSelector('.scene-object');
      assert(await page.evaluate(()=>!window.gsap));
      await page.unroute('**/gsap.min.js*');
      for (const name of ['scene','composition','buildings','vegetation','characters','camera','playback','underground','reading-panel']) {
        await page.goto('http://profile.test/previews/'+name+'.html');
        if(name==='reading-panel'){
          await page.waitForSelector(open);
          await page.locator('[data-next]').click();
          await page.waitForSelector('[data-sheet-body] p');
        } else {
          assert.equal(await page.locator('.scene-object').count(),52);
          if(name==='composition'){
            for(const label of ['对象边界','坐标','点击范围']) await page.getByLabel(label).check();
            assert.equal(await page.locator('[data-box]').count(),52);
          }
          if(name==='camera') await page.getByText('academy',{exact:true}).click();
          if(name==='playback') await page.locator('[data-play-toggle]').click();
        }
      }
      await page.goto('http://profile.test/previews/scene.html');
      await page.evaluate(() => {
        const parent = document.createElement('section');
        const viewport = document.createElement('div');
        viewport.innerHTML = '<svg data-world-svg></svg><div data-world-tooltip></div>';
        parent.append(viewport);
        document.body.append(parent);
        for (let i=0; i<2; i++) {
          const scene = ProfileWorld.createScene(viewport,{assetRoot:'../'});
          if (viewport.querySelectorAll('.scene-object').length!==52) throw Error('mount');
          scene.destroy();
          if (viewport.querySelector('.scene-object')) throw Error('destroy');
        }
        parent.remove();
      });
      await page.unrouteAll();
      await page.goto(require('node:url').pathToFileURL(path.resolve('index.html')).href+'?frame=street#education');
      await page.waitForSelector(open);
      const plain = await browser.newPage({javaScriptEnabled:false});
      await plain.goto(path.resolve('index.html'));
      assert(await plain.locator('#experience-1').isVisible());
      assert(await plain.locator('.scene-reference').evaluate(n=>n.naturalWidth>0));
      const touch = await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,reducedMotion:'reduce'});
      touch.on('pageerror',e=>errors.push(e.message));
      const local = require('node:url').pathToFileURL(path.resolve('index.html')).href;
      await touch.goto(local);
      await touch.locator('.atlas-picture [data-to="experience"]').tap();
      await touch.waitForSelector('[data-page="experience"]');
      await touch.locator('.atlas-back').tap();
      await touch.waitForSelector('[data-page="workshop"]');
      // Re-enable the archived plates only for the image hit-testing fixture.
      await touch.evaluate(() => {
        const pages = ProfileWorld.atlasPages;
        pages.home.art = 'world';
        pages.academy.art = 'academy';
        pages.pittsburgh.art = 'pittsburgh';
      });
      await touch.locator('.atlas-route [data-to="home"]').tap();
      // Tap the drawn entrances themselves, independent of the link bounding boxes.
      for (const [u,v,id] of [[.18,.49,'academy'],[.32,.52,'pittsburgh'],[.78,.64,'projects']]) {
        await touch.waitForSelector('.atlas-picture img.loaded');
        const frame = await touch.locator('.atlas-window').boundingBox();
        await touch.touchscreen.tap(frame.x + u*frame.width, frame.y + v*frame.height);
        await touch.waitForSelector('[data-page="'+id+'"]');
        assert(await touch.evaluate(()=>document.scrollingElement.scrollHeight <= innerHeight));
      }
      await touch.locator('.atlas-links [data-to="experience"]').tap();
      await touch.locator('.atlas-entries [data-to="experience-2"]').tap();
      await touch.waitForSelector('[data-page="experience-2"]');
      await touch.goto(local + '?frame=street');
      const svg=touch.locator('[data-world-svg]');
      const before=await svg.getAttribute('viewBox');
      const box=await svg.boundingBox();
      const cdp=await touch.context().newCDPSession(touch);
      for(const [type,x] of [['touchStart',250],['touchMove',160],['touchMove',110],['touchEnd',0]]) {
        await touch.waitForTimeout(110);
        await cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y:box.y+90}]:[]});
      }
      assert.notEqual(before,await svg.getAttribute('viewBox'));
      await touch.waitForTimeout(750);
      await touch.locator('.profile-index summary').tap();
      await touch.locator('[data-earth-toggle]').tap();
      await touch.waitForTimeout(250);
      assert.equal(await touch.getAttribute('[data-earth-toggle]','aria-expanded'),'true');
      await touch.locator('.profile-index summary').tap();
      await touch.locator('.topic-nav [href="#technical-skills"]').tap();
      await touch.waitForSelector(open);
      console.log('Keyboard, topics, fallback, nine previews and touch passed');
    }
    assert.deepEqual(errors,[]);
    console.log('OK');
  } finally { await browser.close(); }
})();
