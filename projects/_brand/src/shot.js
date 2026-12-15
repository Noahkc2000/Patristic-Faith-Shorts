const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
for (const [f,w,h] of [['banner',2560,1440],['pfp',800,800]]){
 const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:1});
 await p.goto('file://'+process.cwd()+'/'+f+'.html'); await p.waitForFunction(()=>document.title==='ready'); await p.waitForTimeout(300);
 await p.screenshot({path:f+'.png'});}
await b.close();})();
