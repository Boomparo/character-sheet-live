const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const root=path.resolve(__dirname,'..'),output=process.env.SCREENSHOT_DIR||path.resolve(root,'../level-up-verification');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{try{const file=path.join(root,new URL(req.url,'http://localhost').pathname==='/'?'index.html':new URL(req.url,'http://localhost').pathname);res.setHeader('Content-Type',mime[path.extname(file)]||'application/octet-stream');res.end(fs.readFileSync(file));}catch{res.statusCode=404;res.end();}});
async function check(browser,url,mobile){
 const context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1440,height:1000},isMobile:mobile,hasTouch:mobile}),page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.route('https://raw.githubusercontent.com/**',r=>r.abort());await page.goto(url);await page.waitForFunction(()=>window.CharacterFeats);
 await page.evaluate(()=>{CharacterState.update(s=>{s.character.name='Tazio';s.character.level=3;s.character.abilities.DEX=14;s.character.abilities.CON=13;s.character.hp.current=20;s.classes.treasureHunter.choices.subclass='Occult Collector';s.classes.treasureHunter.choices.subclassConfirmed=true;s.character.origin.background.feat='Alert';});CharacterCommands.addItem({...CharacterEquipment.BASE_ITEMS.find(i=>i.name==='Dagger'),equipped:true,location:'equipped'},'equipped');CharacterState.clearHistory();});
 const gameplay=()=>page.evaluate(()=>JSON.stringify({character:CharacterState.get().character,classes:CharacterState.get().classes,campaign:CharacterState.get().campaign}));
 const wizard=async()=>{await page.locator('#builderBtn').click();await page.locator('[data-builder-tab="levelup"]').click();await page.locator('[data-level-up-open]').click();while(await page.locator('[data-level-up-next]').count())await page.locator('[data-level-up-next]').click();};
 const before=await gameplay(),original=await page.evaluate(()=>({id:CharacterRoster.activeId(),hit:CharacterDerived.weaponAttacks()[0].hit}));
 await wizard();assert.equal(await page.locator('[data-level-up-choice="feat4"]').count(),0);assert.equal(await page.locator('[data-level-up-finish]').isDisabled(),true);
 await page.locator('#levelUpFeat').selectOption('ability-score-improvement');assert.match(await page.locator('.level-feat-rules').innerText(),/maximum 20/);
 await page.locator('#levelUpAbility1').selectOption('DEX');assert.equal(await gameplay(),before,'Draft preview never changes stored character');
 assert.match(await page.locator('.level-feat-preview').innerText(),/14.*16/s);assert.match(await page.locator('.level-feat-preview').innerText(),/Dagger/);
 await page.locator('[data-level-up-back]').click();await page.locator('[data-level-up-next]').click();assert.equal(await page.locator('#levelUpAbility1').inputValue(),'DEX');
 assert.match(await page.locator('#levelUpFeat option[value="alert"]').innerText(),/LOCKED.*Already acquired/,'An acquired feat remains readable but cannot be applied twice');
 await page.screenshot({path:path.join(output,`${mobile?'mobile':'desktop'}-asi-preview.png`)});
 const footer=await page.locator('[data-level-up-finish]').boundingBox();assert.ok(footer.y+footer.height<= (mobile?844:1000));
 await page.locator('[data-level-up-finish]').click();assert.equal(await page.evaluate(()=>CharacterDerived.ability('DEX')),16);assert.equal(await page.evaluate(()=>CharacterDerived.weaponAttacks()[0].hit),original.hit+1);
 assert.equal(await page.evaluate(()=>CharacterState.history().length),1);await page.evaluate(()=>CharacterState.undo());assert.equal(await gameplay(),before);
 // Cancel, reopen and feat-specific choices, all inside the same guide.
 await wizard();await page.locator('#levelUpFeat').selectOption('resilient');assert.equal(await page.locator('[data-level-up-finish]').isDisabled(),true);await page.locator('#levelUpAbility1').selectOption('CON');
 await page.locator('#levelUpDialog [value="cancel"]').click();assert.equal(await gameplay(),before);await page.locator('#builderDialog [value="cancel"]').first().click();
 await wizard();await page.locator('#levelUpFeat').selectOption('skilled');const choices=await page.locator('[data-feat-skill]').count();assert.equal(choices,3);
 await page.locator('[data-feat-skill="0"]').selectOption('Medicine');await page.locator('[data-feat-skill="1"]').selectOption('Animal Handling');await page.locator('[data-feat-skill="2"]').selectOption('Lute');assert.equal(await page.locator('[data-level-up-finish]').isDisabled(),false);
 await page.locator('#levelUpFeat').selectOption('tough');assert.match(await page.locator('.level-feat-rules').innerText(),/2.*level/);
 await page.locator('[data-level-up-finish]').click();assert.ok(await page.evaluate(()=>CharacterFeats.has('Tough',CharacterState.get())));
 const tazio=await gameplay();await page.reload();await page.waitForFunction(()=>window.CharacterFeats);assert.equal(await gameplay(),tazio);
 // A legacy Lili import must keep Prepared state when gaining an ASI.
 await page.locator('#charactersBtn').click();await page.locator('[data-import-open]').click();await page.locator('#importFile').setInputFiles(path.join(root,'tests/fixtures/Lili_169.json'));
 await page.waitForFunction(()=>CharacterState.get().character.name==='Lili'&&!document.querySelector('#importDialog').open);await page.locator('#charactersDialog [value="cancel"]').click();
 await page.evaluate(()=>CharacterState.update(s=>{s.character.level=3;s.character.abilities.INT=13;s.character.abilities.CON=13;}));
 const occultInt=await page.evaluate(()=>CharacterDerived.ability('INT'));
 const prepared=await page.evaluate(()=>JSON.stringify(CharacterState.get().classes.occultist.spells)),lili=await page.evaluate(()=>CharacterRoster.activeId());
 await wizard();await page.locator('#levelUpFeat').selectOption('ability-score-improvement');await page.locator('#levelUpAsiMode').selectOption('+1/+1');await page.locator('#levelUpAbility1').selectOption('INT');await page.locator('#levelUpAbility2').selectOption('CON');
 assert.match(await page.locator('.level-feat-preview').innerText(),/Spell Save DC/);await page.screenshot({path:path.join(output,`${mobile?'mobile':'desktop'}-occultist-asi.png`)});
 await page.locator('[data-level-up-finish]').click();assert.equal(await page.evaluate(()=>CharacterDerived.ability('INT')),occultInt+1);assert.equal(await page.evaluate(()=>JSON.stringify(CharacterState.get().classes.occultist.spells)),prepared);
 await page.evaluate(id=>CharacterRoster.switchTo(id),original.id);assert.equal(await gameplay(),tazio);await page.evaluate(id=>CharacterRoster.switchTo(id),lili);
 await wizard();await page.evaluate(id=>CharacterRoster.switchTo(id),original.id);await page.locator('[data-level-up-finish]').click();assert.equal(await page.locator('#levelUpDialog').evaluate(el=>el.open),false);assert.equal(await page.evaluate(()=>CharacterDerived.level()),4);await page.locator('#builderDialog [value="cancel"]').first().click();await page.evaluate(id=>CharacterRoster.switchTo(id),lili);
 await context.setOffline(true);await page.reload();await page.waitForFunction(()=>window.CharacterFeats);assert.equal(await page.evaluate(()=>CharacterDerived.ability('INT')),occultInt+1);
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false);assert.deepEqual(errors,[]);await context.close();
 console.log(`${mobile?'Mobile':'Desktop'}: level 4 ASI/Feat dropdown, full descriptions, draft preview, Back/Cancel, specific choices, Apply/Undo, attack/HP math, two classes, Prepared, isolation, reload and offline passed`);
}
(async()=>{fs.mkdirSync(output,{recursive:true});await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,headless:true,proxy:process.env.LIVE_PROXY?{server:process.env.HTTPS_PROXY}:undefined,args:['--no-sandbox','--disable-dev-shm-usage']});try{const url=process.env.APP_URL||`http://127.0.0.1:${server.address().port}/`;await check(browser,url,false);await check(browser,url,true);}finally{await browser.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;server.close();});
