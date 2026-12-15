const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:800,height:800}});
await p.goto('file://'+process.cwd()+'/lp.html');await p.waitForFunction(()=>document.title==='ready');await p.screenshot({path:'lp.png'});await b.close();})();
