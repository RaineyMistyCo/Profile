// node tests/copyfit.cjs [--stress] [--shots]  (COPY_OUT selects the output directory)
const {chromium}=require('playwright');
const path=require('node:path');
const fs=require('node:fs');
const {pathToFileURL}=require('node:url');
const root=path.join(__dirname,'..');
const out=process.env.COPY_OUT;
const stress=process.argv.includes('--stress');
const shots=process.argv.includes('--shots');
const sizes=[[1440,900],[1280,720],[390,844],[360,640],[844,390],[820,820]];
// Test the earlier estimates in the same DOM without changing production samples.
function stressCopy(copy){
  const fill=n=>'这是中文排版测试文字'.repeat(Math.ceil(n/10)).slice(0,n);
  copy.intro=[fill(150)];
  for(const item of copy.land)item[1]=fill(250);
  copy.between.fill(fill(120));
  for(const item of copy.leaves)item.splice(1,2,fill(50),fill(50));
  copy.dial=copy.dial.map(()=>[fill(6),fill(14)]);
  copy.sun.fill(fill(12));
  copy.lunar.sky[1]=fill(180);copy.lunar.sea[1]=fill(150);copy.whale[1]=fill(300);
  copy.captions=[300,150,180,100,150,150,180].map(fill);
  copy.ending.fill(fill(75));
}
async function measure(browser,[width,height]){
  const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:width>900?.58:.8,reducedMotion:'reduce'});
  page.setDefaultTimeout(5000);
  await page.route('https://**/*',route=>route.abort());
  if(stress){
    const source=fs.readFileSync(path.join(root,'modules/eye/lettering.js'),'utf8');
    await page.route('**/lettering.js*',route=>route.fulfill({contentType:'application/javascript',body:source.replace('  const cycle=', '  ('+stressCopy+')(copy);\n  const cycle=')}));
  }
  await page.addInitScript(()=>localStorage.setItem('profile.eye.stars.v1',JSON.stringify(['sun','moon','house','clock','whale','ride','vines','land'])));
  await page.goto(pathToFileURL(path.join(root,'index.html')).href);
  const scene=page.locator('main > section:not([inert])');
  const press=sel=>scene.locator(sel).first().evaluate(el=>el.click());
  const results={};
  const record=async (name,selector,shot=true)=>{
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))));
    results[name]=await scene.evaluate((frame,selector)=>{
      const area=frame.getBoundingClientRect();
      const el=frame.querySelector(selector);
      const range=document.createRange();
      range.selectNodeContents(el);
      const rects=[];
      const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
      while(walker.nextNode()){
        range.selectNodeContents(walker.currentNode);
        rects.push(...range.getClientRects());
      }
      const x=Math.min(...rects.map(r=>r.left)),y=Math.min(...rects.map(r=>r.top));
      const right=Math.max(...rects.map(r=>r.right)),bottom=Math.max(...rects.map(r=>r.bottom));
      return [el.textContent.replace(/\s/g,'').length,Math.round(right-x),Math.round(bottom-y),
        Math.ceil(Math.max(0,area.left-x,area.top-y,right-area.right,bottom-area.bottom))];
    },selector);
    if(out&&shots&&shot)await page.screenshot({path:path.join(out,(stress?'upper':'fit')+name+width+'.png')});
  };
  const back=async()=>{await page.keyboard.press('Escape');await page.waitForTimeout(35)};
  await press('.signature button');await record('home','.signature .fold');await press('.signature button');
  await press('.eye [data-go=land]');
  await page.keyboard.press('ArrowDown');
  for(let i=0;i<4;i++){
    if(i)await page.keyboard.press('ArrowRight');
    await record('land'+i,'.chapter .fold',i===0);
    await record('subtitle'+i,'.subhead',false);
    const pitch=await scene.locator('.terrain').evaluate(el=>el.clientWidth);
    await scene.evaluate((f,pitch)=>f.dispatchEvent(new WheelEvent('wheel',{bubbles:true,deltaY:pitch/2/1.35})),pitch);
    await record('gap'+i,'.interval',i===0);
  }
  await back();
  await press('.eye [data-go=strata]');
  if(await scene.locator('.stratum').count())throw Error('Unexpected underground text');
  await back();
  await press('.eye [data-go=moon]');
  for(const name of ['intro','sky','sea','pair']){
    if(name!=='intro')await press('.moon');
    const selector='.lunar-page[data-page='+name+']';
    if(await scene.locator(selector).getAttribute('aria-hidden')!=='false')throw Error('Wrong lunar page: '+name);
    await record(name,selector);
  }
  await press('.moon');
  if(await scene.locator('.lunar-page[aria-hidden=false]').getAttribute('data-page')!=='intro')throw Error('Broken lunar cycle');
  await press('.submerged');await press('.echo button');await record('whale','.echo .fold');
  await press('.wreck');
  for(let i=0;i<7;i++){
    if(i)await page.keyboard.press('ArrowLeft');
    await record('dialL'+i,'.titles span:nth-child('+(i+1)+')',false);
    await record('dialR'+i,'.verses span:nth-child('+(i+1)+')',i===0);
  }
  await press('.planet[data-go=vines]');
  for(let i=0;i<2;i++){
    await press('.page-'+i+' button');await record('leaf'+i,'.page-'+i+' .fold');await press('.page-'+i+' button');
  }
  await press('[data-pull=sun]');
  const songs=await scene.locator('.sun-type span').count();
  if(!songs)throw Error('Missing sun titles');
  for(let i=0;i<songs;i++){
    if(i)await press('.solar-transport button:last-child');
    await record('sun'+i,'.sun-type span[aria-hidden=false]',i===0);
    await record('artist'+i,'.singer span[aria-hidden=false]',false);
  }
  await press('.sunship');
  let steps=0;
  async function rideTo(miles){
    while(steps<Math.round(miles/.12)){
      await page.keyboard.press('ArrowRight');
      steps++;
    }
  }
  if(await scene.locator('.undertow').textContent())throw Error('Water line before first thought');
  for(let i=0;i<4;i++){
    await rideTo(i+.5);
    const count=await page.evaluate(i=>BridgeThoughts.themes[i].parts.length,i);
    const seen=new Set();
    for(let j=0;j<count;j++){
      if(j)await press('.crossing');
      const key='road'+i+'-'+j;
      const text=await scene.locator('.thought-body').evaluate((body,i)=>{
        const frame=body.closest('.ride').getBoundingClientRect();
        if(!BridgeThoughts.themes[i].parts.includes(body.textContent))throw Error('Thought text changed');
        for(const line of body.children){
          const range=document.createRange();
          range.selectNodeContents(line);
          for(const r of range.getClientRects()){
            if(Math.abs(r.left+r.right-frame.left-frame.right)>3)throw Error('Off-centre thought: '+line.textContent);
          }
        }
        return body.textContent;
      },i);
      if(seen.has(text))throw Error('Repeated thought: '+key);
      seen.add(text);
      await record(key,'.thought-body',text.length===210);
      const margin=await scene.evaluate(f=>f.querySelector('.cyclist').getBoundingClientRect().top-f.querySelector('.crossing').getBoundingClientRect().bottom);
      if(margin<0)throw Error(width+' thought below rider: '+key+' '+margin);
    }
    await rideTo(i+1);
    const matched=await scene.evaluate((frame,i)=>{
      const water=frame.querySelector('.undertow');
      return water.textContent===BridgeThoughts.themes[i].water &&
        Number(water.style.opacity)>0 && Number(frame.querySelector('.crossing').style.opacity)===0;
    },i);
    if(!matched)throw Error('Water line out of order: '+i);
    await record('water'+i,'.undertow',i===0);
  }
  await press('.cyclist');
  await press('.memory[data-go=house]');await record('hall','.windows-title span');
  for(let i=0;i<6;i++){await press('.windows-title button');await record('win'+i,'.windows-title span',i===0||i===1||i===2||i===5);}
  await press('[data-window=eye]');await press('.visitor');await record('day','.day-note');
  for(let i=0;i<9;i++)await page.keyboard.press('ArrowDown');
  await record('night','.night-note');
  await page.close();
  return [width,results];
}
(async()=>{
  const browser=await chromium.launch({channel:'msedge'});
  try{
    const data={};
    for(let i=0;i<sizes.length;i+=2){
      for(const [width,result] of await Promise.all(sizes.slice(i,i+2).map(size=>measure(browser,size)))){
        data[width]=result;
        console.log(width,Object.entries(result).filter(([,r])=>r[3]).map(([k,r])=>k+'+'+r[3]).join(' ')||'in viewport');
      }
    }
    if(out)fs.writeFileSync(path.join(out,(stress?'upper':'fit')+'.json'),JSON.stringify(data));
    if(!stress&&Object.values(data).some(view=>Object.values(view).some(row=>row[3]||!row[0])))throw Error('Empty or overflowing text');
  }finally{await browser.close()}
})();
