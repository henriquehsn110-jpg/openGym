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
 // Exercise the real importer against a disposable profile in the Vite test page.
 const result=await page.evaluate(async()=>{
   const {applyPdfPlan,parseTrainingText,latestPdfRoutineIds,keepPdfRoutines}=
     await import('/src/lib/forge-pdf-plan.js')
   const profile={unit:'kg',routines:[{id:'prior',ex:[]}],week:{2:['prior']},
     workouts:[{id:'history'}],active:{id:'live'},customEx:[]}
   const draft=parseTrainingText('Treino A\\nSupino reto com halteres 3x8-12 20kg descanso 90s\\nTreino B\\nPrancha especial 3x30s')
   for(const routine of draft.routines)for(const row of routine.ex){
     row.reviewed=true
     if(!row.exerciseId)row.custom=true
   }
   const before=JSON.stringify(profile)
   const last=draft.routines.at(-1).ex[0]
   last.reviewed=false
   let rejected=false
   try{applyPdfPlan(profile,draft)}catch(e){rejected=/revisão/.test(e.message)}
   if(!rejected || JSON.stringify(profile)!==before)throw Error('Partial import or missing review')
   last.reviewed=true
   const ids=applyPdfPlan(profile,draft)
   const restored=JSON.parse(JSON.stringify(profile))
   const saved=JSON.stringify(restored)
   let blocked=false
   try{keepPdfRoutines(restored,['unknown'])}catch(e){blocked=/Escolha/.test(e.message)}
   if(!blocked || JSON.stringify(restored)!==saved)throw Error('Invalid selection changed profile')
   return {ids,latest:latestPdfRoutineIds(restored),restored}
 })
 assert.equal(result.ids.length,2)
 assert.deepEqual(result.latest,result.ids)
 assert.equal(result.restored.routines.length,3)
 assert.equal(result.restored.routines[1].ex[0].weight,20)
 assert.deepEqual(result.restored.week,{2:['prior']})
 assert.deepEqual(result.restored.workouts,[{id:'history'}])
 assert.equal(result.restored.active.id,'live')
 console.log(engine.name(),'OK')
 }finally{await browser.close()}
}
;(async()=>{await run(chromium);if(!process.env.LOCAL_CHROME)await run(webkit)})().catch(e=>{console.error(e);process.exitCode=1})
