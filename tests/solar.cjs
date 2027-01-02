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
  await hit('.eye [data-go=sun]');
  await page.locator('.sun-type').waitFor();
  assert(await page.locator('.listen').isHidden());
  if(mobile)await hit('.sun-type');
  else await page.locator('.sun-type').hover();
  assert.equal(await page.evaluate(()=>song.src),'');
  const waitSong=async i=>{
    await page.waitForFunction(n=>SolarPlayer.index===n&&song.currentSrc.endsWith(SolarPlayer.tracks[n].src)
      &&song.currentTime>.08&&!song.paused&&song.duration>190,i);
  };
  const end=()=>page.locator('.solar-seek input').evaluate(el=>{
    el.value=Number(el.max)-.25;
    el.dispatchEvent(new Event('input'));
  });
  await hit('.listen');
  for(let i=0;i<7;i++){
    await waitSong(i);
    console.log(await page.locator('.sun-type').getAttribute('aria-label'));
    await end();
  }
  await waitSong(0);
  await hit('.solar-transport button:first-child');
  await waitSong(6);
  await hit('.solar-transport button:last-child');
  await waitSong(0);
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
  await end();
  await waitSong(1);
  await page.close();
}
(async()=>{
  const browser=await chromium.launch({channel:'msedge'});
  try{
    for(const mobile of [false,true])await exercise(browser,mobile);
    console.log('Solar: playback, repeat, skip, pause, seek and background advance passed');
  }finally{await browser.close();}
})();
