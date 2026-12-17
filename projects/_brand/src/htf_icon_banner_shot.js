const {chromium}=require('playwright');const path=require('path');
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:2560,height:1440}});
for(const v of ['a','b','c']){await p.goto('file://'+path.resolve(__dirname,'htf_icon_banner.html')+'?v='+v);await p.waitForTimeout(800);
await p.screenshot({path:path.resolve(__dirname,'..',`hard_to_fathom_banner_icons_${v}_2560x1440.png`)});}
await b.close();})();
