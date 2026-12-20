const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const [html,out,w,h]=process.argv.slice(2);
const p=await b.newPage({viewport:{width:+w,height:+h},deviceScaleFactor:1});
await p.goto('file://'+require('path').resolve(html));await p.waitForTimeout(300);
await p.screenshot({path:out,omitBackground:true});await b.close();})();
