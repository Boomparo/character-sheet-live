const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),plain=x=>JSON.parse(JSON.stringify(x));
function session(memory=new Map()) {
 const pristine=!memory.size;
 const c=vm.createContext({console,TextDecoder,crypto:require('node:crypto').webcrypto,setTimeout:()=>1,clearTimeout(){},localStorage:{getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,String(v)),removeItem:k=>memory.delete(k)}});c.window=c;
 for(const m of fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="([^"?]+)/g)){if(m[1].startsWith('js/ui/'))break;vm.runInContext(fs.readFileSync(path.join(root,m[1]),'utf8'),c);}
 const S=c.CharacterState,D=c.CharacterDerived,C=c.CharacterCommands,R=c.CharacterRoster,F=c.CharacterFeats;
 function fresh(classKey='treasureHunter',level=3){const s=S.fresh();s.character.classKey=classKey;s.character.level=level;s.character.abilities.DEX=14;s.character.abilities.CON=13;S.replace(s);C.reconcileDerived();S.clearHistory();return s;}
 if(pristine)fresh();return {S,D,C,R,F,fresh,memory,blockWrites(){c.localStorage.setItem=()=>{const error=Error('QuotaExceededError');error.name='QuotaExceededError';throw error;};}};
}
test('Level 4 rejects arbitrary feat text and missing choices without changing character or history',()=>{
 const {S,C}=session(),before=plain(S.get());assert.equal(C.levelUp(4,{feat4:['What?']}).ok,false);assert.deepEqual(plain(S.get()),before);assert.equal(S.history().length,0);
});
test('ASI increases actual scores and attack modifiers atomically and Undo restores all state',()=>{
 const {S,D,C}=session(),before=plain(S.get()),hit=D.mod('DEX');
 const r=C.levelUp(4,{advancement:{featId:'ability-score-improvement',abilities:{DEX:2}}});assert.equal(r.ok,true);assert.equal(D.ability('DEX'),16);assert.equal(D.mod('DEX'),hit+1);
 assert.equal(S.history().length,1);S.undo();assert.deepEqual(plain(S.get()),before);
});
test('CON ASI recalculates Max HP retroactively while retaining current damage',()=>{
 const {S,D,C}=session();C.setHpCurrent(D.hpMax()-7);const oldMax=D.hpMax();
 assert.equal(C.levelUp(4,{advancement:{featId:'ability-score-improvement',abilities:{CON:1,DEX:1}}}).ok,true);
 assert.equal(D.ability('CON'),14);assert.ok(D.hpMax()>oldMax+6);assert.equal(S.get().character.hp.current,D.hpMax()-7);
});
test('Tough gained at level 4 affects HP, future levels, Features and reload',()=>{
 const {S,D,C,F,memory}=session();assert.equal(C.levelUp(4,{advancement:{featId:'tough'}}).ok,true);
 assert.equal(D.hpMax(),10+1+3*(6+1)+8);assert.ok(F.records(S.get()).some(f=>f.name==='Tough'));
 assert.equal(C.levelUp(5).ok,true);assert.equal(D.hpMax(),10+1+4*7+10);const reload=session(memory);assert.ok(reload.F.has('Tough',reload.S.get()));
});

test('ASI is repeatable at later class slots; cap, unknown feats and out-of-level grants are rejected',()=>{
 const {S,D,C}=session();assert.equal(C.levelUp(4,{advancement:{featId:'ability-score-improvement',abilities:{DEX:2}}}).ok,true);
 S.update(s=>{s.character.level=7;});assert.equal(C.levelUp(8,{advancement:{featId:'ability-score-improvement',abilities:{DEX:2}}}).ok,true);assert.equal(D.ability('DEX'),18);
 S.update(s=>{s.character.level=11;});assert.equal(C.levelUp(12,{advancement:{featId:'ability-score-improvement',abilities:{DEX:2}}}).ok,true);assert.equal(D.ability('DEX'),20);
 S.update(s=>{s.character.level=15;});const before=plain(S.get());assert.equal(C.levelUp(16,{advancement:{featId:'ability-score-improvement',abilities:{DEX:2}}}).ok,false);assert.deepEqual(plain(S.get()),before);
 assert.equal(C.levelUp(16,{advancement:{featId:'not-real'}}).ok,false);
 S.update(s=>{s.character.level=4;});assert.equal(C.levelUp(5,{advancement:{featId:'tough'}}).ok,false);
});

test('Prerequisites and duplicate background feats are enforced; Resilient affects its selected save',()=>{
 const {S,D,C}=session();S.update(s=>{s.character.abilities.DEX=10;s.character.abilities.STR=10;s.character.origin.background.feat='Alert';});
 assert.equal(C.levelUp(4,{advancement:{featId:'alert'}}).ok,false);assert.equal(C.levelUp(4,{advancement:{featId:'grappler',abilities:{DEX:1}}}).ok,false);
 assert.equal(C.levelUp(4,{advancement:{featId:'resilient',abilities:{CON:1}}}).ok,true);assert.equal(D.ability('CON'),14);assert.equal(D.isSaveProficient('CON'),true);assert.equal(D.saveMod('CON'),4);
});

test('Skilled requires three fresh different choices and grants skill/tool proficiency with sources',()=>{
 const {S,D,C}=session();S.update(s=>{s.character.origin.background.skills=['History'];});
 assert.equal(C.levelUp(4,{advancement:{featId:'skilled',choices:{skills:['Arcana','Arcana','Smith’s Tools']}}}).ok,false);
 assert.equal(C.levelUp(4,{advancement:{featId:'skilled',choices:{skills:['History','Arcana','Medicine']}}}).ok,false);
 // Musical instruments are supported tool proficiencies in the campaign.
 assert.equal(C.levelUp(4,{advancement:{featId:'skilled',choices:{skills:['Arcana','Medicine','Lute']}}}).ok,true);
 assert.equal(D.skillStatus('Arcana'),1);assert.ok(D.proficiencyEntries().tools.some(e=>e.name==='Lute'&&e.sources.includes('Skilled')));
});

test('Builder editing final scores does not add the same ASI twice',()=>{
 const {S,D,C}=session();C.levelUp(4,{advancement:{featId:'ability-score-improvement',abilities:{DEX:2}}});
 const source=plain(S.get()),abilities=Object.fromEntries(['STR','DEX','CON','INT','WIS','CHA'].map(k=>[k,D.ability(k)]));
 C.saveBuilder({name:'Still me',level:4,species:source.character.race,abilities,background:source.character.origin.background,classSkills:[],ancientLanguages:[],vehicles:[],weaponMasteries:[],hpAuto:true});
 assert.equal(D.ability('DEX'),16);assert.equal(S.get().character.abilities.DEX,14);
});

test('Occultist uses the same feat flow and keeps spell preparation, Sciences and other profiles isolated',()=>{
 const {S,D,C,R,fresh,memory}=session();C.levelUp(4,{advancement:{featId:'ability-score-improvement',abilities:{DEX:2}}});const first=R.activeId(),original=plain(S.get());
 R.create('Lili','occultist');fresh('occultist');S.update(s=>{s.character.name='Lili';s.classes.occultist.sciences.astrologie=1;s.classes.occultist.spells=[{id:'mage-armor',prepared:true}];});
 const before=plain(S.get().classes.occultist);assert.equal(C.levelUp(4,{advancement:{featId:'ability-score-improvement',abilities:{INT:2}}}).ok,true);
 assert.equal(D.ability('INT'),12);assert.deepEqual(plain(S.get().classes.occultist.spells),before.spells);assert.deepEqual(plain(S.get().classes.occultist.sciences),before.sciences);
 const data=plain(S.get()),second=R.activeId();R.switchTo(first);assert.deepEqual(plain(S.get()),original);R.switchTo(second);
 const copy=R.duplicate();S.update(s=>{s.character.advancements[0].abilities.INT=1;});R.switchTo(second);assert.equal(D.ability('INT'),12);assert.notEqual(copy,second);
 const imported=R.importCharacter(data);assert.equal(D.ability('INT'),12);assert.notEqual(imported,second);const reload=session(memory);assert.equal(reload.D.ability('INT'),12);
});

test('Level Up never revives a character at 0 HP or resets their Death Saves',()=>{
 const {S,C}=session();C.setHpCurrent(0);C.setDeathSave('failures',1);const death=plain(S.get().character.deathSaves);
 assert.equal(C.levelUp(4,{advancement:{featId:'tough'}}).ok,true);assert.equal(S.get().character.hp.current,0);assert.deepEqual(plain(S.get().character.deathSaves),death);
});

test('Failed persistence cannot partially apply a feat, its stats or level and preserves Undo',()=>{
 const e=session(),before=plain(e.S.get()),backup=plain(e.R.exportAll()).profiles.map(p=>p.data);e.blockWrites();
 assert.throws(()=>e.C.levelUp(4,{advancement:{featId:'tough'}}),/storage/i);assert.deepEqual(plain(e.S.get()),before);assert.equal(e.S.history().length,0);
 assert.deepEqual(plain(e.R.exportAll()).profiles.map(p=>p.data),backup);
});

test('Previously entered feat strings are retained without silently granting bonuses',()=>{
 const {S,D,F}=session();S.update(s=>{s.character.level=4;s.classes.treasureHunter.choices.feat4=['Tough'];});
 assert.equal(F.has('Tough',S.get()),false);assert.equal(D.hpMax(),10+1+3*7);assert.equal(S.get().classes.treasureHunter.choices.feat4[0],'Tough');
});

test('Defence acquired during Level Up affects AC only while wearing armor',()=>{
 const {S,D,C}=session(),before=D.armorClass();assert.equal(C.levelUp(4,{advancement:{featId:'defence'}}).ok,true);assert.equal(D.armorClass(),before);
 const armor=C.addItem({name:'Studded Leather',itemType:'armor',armorBase:12},'worn');assert.equal(D.armorClass(),15);assert.ok(D.armorBreakdown().parts.some(([name])=>name.includes('Level 4')));
 C.setItemEquipped(armor,false);assert.equal(D.armorClass(),before);
});
