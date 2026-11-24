// Real Chromium localStorage quota, file input, mobile/desktop and safe failure.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=path.resolve(__dirname,'..');let servingRoot=root;
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{try{const f=path.join(servingRoot,new URL(req.url,'http://localhost').pathname==='/'?'index.html':new URL(req.url,'http://localhost').pathname);res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');res.end(fs.readFileSync(f));}catch{res.statusCode=404;res.end();}});
async function scenario(browser,url,mobile,baseline=false){
  const context=await browser.newContext({serviceWorkers:'block',viewport:mobile?{width:390,height:844}:{width:1440,height:1000},isMobile:mobile,hasTouch:mobile});
  const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://raw.githubusercontent.com/**',r=>r.abort());
  await page.goto(url);await page.waitForFunction(()=>window.CharacterRoster);
  const info=await page.evaluate(()=>{
    // Probe only this disposable test origin, never a user's browser data.
    let low=0,high=12*1024*1024;
    while(high-low>1024){const n=Math.floor((low+high)/2);try{localStorage.setItem('__quota_probe','x'.repeat(n));low=n;}catch{high=n;}}
    localStorage.removeItem('__quota_probe');
    CharacterState.update(s=>{s.character.name='Tazio';s.character.hp.current=7;s.character.bio.notes='T'.repeat(Math.floor(low*.34));});CharacterState.flush();
    const id=CharacterRoster.activeId(),before=JSON.stringify(CharacterState.get());CharacterRoster.create('New Character','occultist');
    return {limit:low,id,before};
  });
  const data=JSON.parse(fs.readFileSync(path.join(root,'tests/fixtures/Lili_169.json'),'utf8'));
  data.notes='L'.repeat(Math.floor(info.limit*.54));
  const upload=async()=>{await page.locator('#charactersBtn').click();await page.locator('[data-import-open]').click();await page.locator('#importFile').setInputFiles({name:'Lili-large.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(data))});};
  await upload();
  if(baseline){
    await page.waitForFunction(()=>document.querySelector('#importReport').textContent.includes('could not be saved'));
    assert.equal(await page.evaluate(()=>CharacterState.get().character.name),'New Character');
    console.log('V10.3.0 reproduced: real file import fails at active snapshot write while roster would fit');
    await context.close();return;
  }
  await page.waitForFunction(()=>CharacterState.get().character.name==='Lili'&&!document.querySelector('#importDialog').open);
  assert.equal(await page.locator('#rosterList .roster-card').count(),3);
  const output=process.env.SCREENSHOT_DIR||path.resolve(root,'../storage-verification');fs.mkdirSync(output,{recursive:true});
  await page.screenshot({path:path.join(output,`${mobile?'mobile':'desktop'}-successful-file-import.png`)});
  const lili=await page.evaluate(()=>CharacterRoster.activeId());
  assert.ok(await page.evaluate(()=>localStorage.getItem(CharacterState.KEY).length<500));
  await page.locator('#charactersDialog [value="cancel"]').click();
  await page.evaluate(id=>CharacterRoster.switchTo(id),info.id);assert.equal(await page.evaluate(()=>JSON.stringify(CharacterState.get())),info.before);
  await page.evaluate(id=>CharacterRoster.switchTo(id),lili);
  const prepared=await page.evaluate(()=>JSON.stringify(CharacterState.get().classes.occultist.spells));
  await page.reload();await page.waitForFunction(()=>window.CharacterRoster);
  assert.equal(await page.evaluate(()=>CharacterRoster.activeId()),lili);assert.equal(await page.evaluate(()=>CharacterState.get().character.bio.notes.length),data.notes.length);
  assert.equal(await page.evaluate(()=>JSON.stringify(CharacterState.get().classes.occultist.spells)),prepared);
  // A genuinely too-large repeated import must keep both saved profiles intact.
  const backup=await page.evaluate(()=>JSON.stringify(CharacterRoster.exportAll().profiles.map(p=>p.data)));
  await upload();await page.waitForFunction(()=>document.querySelector('#importReport').textContent.includes('storage is full'));
  assert.equal(await page.evaluate(()=>CharacterRoster.activeId()),lili);
  assert.equal(await page.evaluate(()=>JSON.stringify(CharacterRoster.exportAll().profiles.map(p=>p.data))),backup);
  assert.match(await page.locator('#storageWarning').innerText(),/Export all characters/);
  await page.screenshot({path:path.join(output,`${mobile?'mobile':'desktop'}-safe-quota-error.png`)});
  await page.locator('#importDialog [value="cancel"]').first().click();await page.locator('#charactersDialog [value="cancel"]').click();
  // Backup remains available after the failed import.
  const download=page.waitForEvent('download');await page.locator('#storageWarning [data-export-roster]').click();assert.ok(await download);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);
  const cached=await page.evaluate(async()=>{
    const spells={savedAt:Date.now(),spells:[{name:'Downloaded test spell'}]};
    await CharacterStorage.cacheWrite('v10-srd-spells-v1',spells);
    localStorage.setItem('v9-srd-2024-items-v6',JSON.stringify({savedAt:Date.now(),items:[{name:'Legacy downloaded item'}]}));
    const migrated=await CharacterStorage.cacheRead('v9-srd-2024-items-v6');
    return {spells:await CharacterStorage.cacheRead('v10-srd-spells-v1'),legacy:migrated,localKeys:['v10-srd-spells-v1','v9-srd-2024-items-v6'].filter(k=>localStorage.getItem(k))};
  });
  assert.equal(cached.spells.spells[0].name,'Downloaded test spell');assert.equal(cached.legacy.items[0].name,'Legacy downloaded item');assert.deepEqual(cached.localKeys,[]);
  assert.deepEqual(errors,[]);await context.close();
  console.log(`${mobile?'Mobile':'Desktop'}: real quota file import, original preserved, reload, Prepared state and atomic full-storage failure passed`);
}
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});try{const url=`http://127.0.0.1:${server.address().port}/`;if(process.env.BASELINE_DIR){servingRoot=process.env.BASELINE_DIR;await scenario(browser,url,false,true);servingRoot=root;}await scenario(browser,url,false);await scenario(browser,url,true);}finally{await browser.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;server.close();});
