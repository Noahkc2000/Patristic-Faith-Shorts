const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:800,height:800}});
for(const v of ['line','weight','sphere','letterF','sonar','lens']){
 await p.goto('file://'+process.cwd()+'/htf_pfps.html?v='+v); await p.waitForFunction(()=>document.title==='ready');
 await p.screenshot({path:'../pfp_options/htf_pfp_'+v+'.png'});}
await b.close();})();
