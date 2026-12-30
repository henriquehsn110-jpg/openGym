const {chromium,webkit}=require('playwright')
const assert=require('node:assert/strict')
async function run(engine){
 const browser=await engine.launch(engine===chromium && process.env.LOCAL_CHROME ? {executablePath:process.env.LOCAL_CHROME}: {})
 try{
 const page=await browser.newPage({viewport:{width:390,height:844}})
 page.setDefaultTimeout(6000)
 await page.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort())
 await page.goto('http://127.0.0.1:4173/')
 for(const path of ['/training/import','/training/new','/my-training']){
   await page.locator('a[href="'+path+'"]').click()
   await page.locator('output').filter({hasText:path}).waitFor()
 }
 console.log(engine.name(),'OK')
 }finally{await browser.close()}
}
;(async()=>{await run(chromium);if(!process.env.LOCAL_CHROME)await run(webkit)})().catch(e=>{console.error(e);process.exitCode=1})
