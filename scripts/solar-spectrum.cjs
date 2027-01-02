// Run with Node and Playwright after replacing any of the local music files.
// Sample 18 bands at 20 Hz. A 1024-sample FFT at 20480 Hz spans exactly one frame.
const {chromium}=require('playwright');
const fs=require('node:fs/promises');
const path=require('node:path');
const root=path.join(__dirname,'../assets/music');

async function analyse(encoded){
  const rate=20480, size=1024;
  const buffer=await new OfflineAudioContext(1,1,rate).decodeAudioData(
    Uint8Array.from(atob(encoded),c=>c.charCodeAt(0)).buffer);
  const ctx=new OfflineAudioContext(1,buffer.length,rate);
  const source=ctx.createBufferSource(),fft=ctx.createAnalyser();
  source.buffer=buffer;
  fft.fftSize=size;
  fft.smoothingTimeConstant=0;
  source.connect(fft).connect(ctx.destination);
  source.start();
  const bins=new Float32Array(size/2);
  const edges=[2,4,6,8,11,15,20,26,34,44,58,75,98,128,166,216,280,364,470];
  const bands=edges.slice(1).map(()=>[]);
  let next=ctx.suspend(size/rate);
  const done=ctx.startRendering();
  for(let n=size;n<buffer.length;n+=size){
    await next;
    fft.getFloatFrequencyData(bins);
    for(let j=0;j<bands.length;j++){
      let db=-100;
      for(let i=edges[j];i<edges[j+1];i++)db=Math.max(db,bins[i]);
      bands[j].push(db);
    }
    if(n+size<buffer.length)next=ctx.suspend((n+size)/rate);
    await ctx.resume();
  }
  await done;
  // Normalize each register independently so quiet treble can move the fine rays.
  const peaks=bands.map(values=>Math.max(-55,[...values].sort((a,b)=>b-a)[Math.floor(values.length*.02)]));
  const packed=[];
  for(let i=0;i<bands[0].length;i++){
    const level=j=>Math.round(15*Math.max(0,Math.min(1,1+(bands[j][i]-peaks[j])/29)));
    for(let j=0;j<bands.length;j+=2)packed.push(level(j)*16+level(j+1));
  }
  if(!packed.some(Boolean))throw Error('No signal');
  return packed;
}

(async()=>{
  const browser=await chromium.launch({channel:'msedge'});
  try{
    const page=await browser.newPage();
    const data={};
    for(const name of (await fs.readdir(root)).sort()){
      if(!/\.(mp3|m4a)$/.test(name))continue;
      const audio=await fs.readFile(path.join(root,name));
      const bytes=Buffer.from(await page.evaluate(analyse,audio.toString('base64')));
      console.log(name,bytes.length/180);
      data[name]=bytes.toString('base64');
    }
    await fs.writeFile(path.join(root,'spectrum.js'),'window.SolarSpectrum='+JSON.stringify(data,null,2)+';\n');
  }finally{await browser.close();}
})();
