const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1920,height:1080}});
await p.goto('file://'+process.cwd()+'/htf_yt_thumb.html');await p.waitForFunction(()=>document.title==='ready');await p.waitForTimeout(400);
await p.screenshot({path:'../hard_to_fathom_thumbnail_1920x1080.png'});await b.close();})();
