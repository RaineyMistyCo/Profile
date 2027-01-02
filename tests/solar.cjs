// Real local media, including the natural ended event after seeking near each song's end.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');

async function exercise(browser,mobile){
  const page=await browser.newPage({
    viewport:mobile?{width:360,height:640}:{width:1280,height:720},
    hasTouch:mobile,reducedMotion:mobile?'reduce':'no-preference'
  });
  page.setDefaultTimeout(6500);
  await page.route('https://**/*',r=>r.abort());
  await page.addInitScript(()=>{
    window.Audio=class extends Audio {
      constructor(){super();window.song=this;}
    };
  });
  await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href);
  const hit=s=>mobile?page.locator(s).tap():page.locator(s).click();
  await page.mouse.click(3,3);
  await page.waitForFunction(()=>!song.paused&&song.currentTime>0&&song.volume<.2);
  const opening=await page.evaluate(()=>[song.src,song.currentTime]);
  await hit('.eye [data-go=sun]');
  await page.waitForFunction(()=>song.volume>.77);
  assert(await page.evaluate(([src,t])=>song.src===src&&song.currentTime>t,opening));
  await page.locator('.sun-type').waitFor();
  assert(await page.locator('.listen').isHidden());
  const mountain=page.locator('.day .far');
  const waitSong=async i=>{
    await page.waitForFunction(n=>SolarPlayer.index===n&&song.currentSrc.endsWith(SolarPlayer.tracks[n].src)
      &&song.currentTime>.08&&!song.paused&&song.duration>190,i);
  };
  const end=()=>page.locator('.solar-seek input').evaluate(el=>{
    el.value=Number(el.max)-.25;
    el.dispatchEvent(new Event('input'));
  });
  const current=()=>page.evaluate(()=>SolarPlayer.index);
  const first=await current();
  await waitSong(first);
  const disc=page.locator('.sun svg');
  assert.equal(await disc.locator('.solar-lid').count(),8);
  const open='M0 -87Q-69 -3 0 87Q69 -3 0 -87Z';
  if(!mobile){
    await page.waitForFunction(()=>Array.from(document.querySelectorAll('.solar-lid'))
      .some(lid=>lid.getAttribute('d')==='M0 -87Q8 -3 0 87Q8 -3 0 -87Z'),null,{timeout:15000});
    assert.equal(await disc.locator(`.solar-lid:not([d="${open}"])`).count(),1);
    await page.waitForFunction(d=>Array.from(document.querySelectorAll('.solar-lid'))
      .every(lid=>lid.getAttribute('d')===d),open);
  }
  const rotation=()=>disc.evaluate(el=>el.style.rotate);
  const before=await rotation();
  await page.waitForFunction(()=>window.SolarSpectrum!==undefined);
  await page.evaluate(()=>song.currentTime=80);
  if(!mobile){
    await page.waitForFunction(()=>Array.from(document.querySelectorAll('.solar-rays path'))
      .some(el=>Number(el.getAttribute('d').split('v')[1])>37));
    await page.waitForFunction(angle=>document.querySelector('.sun svg').style.rotate!==angle,before);
  }
  const r=await page.locator('.sun').boundingBox();
  await page.mouse.move(r.x+r.width*.5,r.y+r.height*.8);
  await page.mouse.down();
  await page.mouse.move(r.x+r.width*.7,r.y+r.height*.8,{steps:5});
  await page.mouse.up();
  assert.notEqual(await rotation(),before);
  assert.equal(await current(),first);
  await page.waitForTimeout(1100);
  const position=await mountain.boundingBox();
  if(mobile)await hit('.sun-type');
  else await page.locator('.sun-type').hover();
  await page.waitForTimeout(650);
  assert.deepEqual(await mountain.boundingBox(),position);
  const order=[];
  for(let i=0;i<7;i++){
    const n=await current();
    order.push(n);
    await waitSong(n);
    assert(await page.evaluate(()=>document.querySelector('.singer span[aria-hidden=false]').textContent===SolarPlayer.tracks[SolarPlayer.index].artist));
    console.log(await page.locator('.sun-type').getAttribute('aria-label'));
    await end();
    await page.waitForFunction(old=>SolarPlayer.index!==old,n);
  }
  assert.equal(new Set(order).size,7);
  if(mobile)assert(await disc.locator('.solar-lid').evaluateAll((lids,d)=>lids.every(el=>el.getAttribute('d')===d),open));
  const eighth=await current();
  await waitSong(eighth);
  await hit('.solar-transport button:first-child');
  await waitSong(order[6]);
  await hit('.solar-transport button:last-child');
  await waitSong(eighth);
  await hit('.listen');
  assert(await page.evaluate(()=>song.paused));
  await hit('.solar-seek input');
  assert(await page.evaluate(()=>Math.abs(song.currentTime/song.duration-.5)<.05));
  await hit('.listen');
  if(mobile)await hit('.sun-type');
  else await page.mouse.move(2,2);
  await page.locator('.listen').waitFor({state:'hidden'});
  assert(await page.evaluate(()=>!song.paused));
  // The boat is always moving, so tap its current centre.
  const boat=await page.locator('.sunship').boundingBox();
  const centre=[boat.x+boat.width/2,boat.y+boat.height/2];
  if(mobile)await page.touchscreen.tap(...centre);
  else await page.mouse.click(...centre);
  await page.waitForFunction(()=>document.querySelector('.day').inert);
  await page.waitForFunction(()=>song.volume<.2);
  await end();
  await page.waitForFunction(old=>SolarPlayer.index!==old,eighth);
  await waitSong(await current());
  await page.close();
}
async function checkMix(browser){
  const page=await browser.newPage();
  page.setDefaultTimeout(7000);
  const root=path.resolve(__dirname,'..');
  await page.route('https://**/*',r=>r.abort());
  await page.route('http://localhost:4173/**',route=>{
    const name=new URL(route.request().url()).pathname.slice(1)||'index.html';
    return route.fulfill({path:path.join(root,name)});
  });
  await page.addInitScript(()=>{
    window.Audio=class extends Audio {
      constructor(){super();window.song=this;}
    };
    window.AudioContext=class extends AudioContext {
      createGain(){return window.level=super.createGain();}
      createBiquadFilter(){return window.tone=super.createBiquadFilter();}
    };
  });
  await page.goto('http://localhost:4173/');
  await page.mouse.click(3,3);
  await page.waitForFunction(()=>window.level?.context.state==='running'&&song.currentTime>.1);
  const soft=()=>page.waitForFunction(()=>level.gain.value<.2&&tone.gain.value< -5);
  await soft();
  await page.locator('.eye [data-go=sun]').click();
  await page.waitForFunction(()=>level.gain.value>.75&&tone.gain.value> -1);
  await page.keyboard.press('Escape');
  await soft();
  assert(await page.evaluate(()=>!song.paused));
  await page.close();
}
(async()=>{
  const browser=await chromium.launch({channel:'msedge'});
  try{
    await checkMix(browser);
    for(const mobile of [false,true])await exercise(browser,mobile);
    console.log('Solar: playback, repeat, skip, pause, seek and background advance passed');
  }finally{await browser.close();}
})();
