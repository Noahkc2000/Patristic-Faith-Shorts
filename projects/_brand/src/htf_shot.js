const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();
for (const [f,w,h,o] of [['htf_banner',2560,1440,'../hard_to_fathom_banner_2560x1440.png'],['htf_pfp',800,800,'../hard_to_fathom_profile_800.png']]){
 const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:1});
 await p.goto('file://'+process.cwd()+'/'+f+'.html'); await p.waitForFunction(()=>document.title==='ready'); await p.waitForTimeout(300);
 await p.screenshot({path:o});}
await b.close();})();
