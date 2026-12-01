const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),plain=x=>JSON.parse(JSON.stringify(x));
function session(memory=new Map()) {
 const c=vm.createContext({console,TextDecoder,crypto:require('node:crypto').webcrypto,setTimeout:()=>1,clearTimeout(){},localStorage:{getItem:k=>memory.get(k)||null,setItem:(k,v)=>memory.set(k,String(v)),removeItem:k=>memory.delete(k)}});c.window=c;
 for(const m of fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="([^"?]+)/g)){if(m[1].startsWith('js/ui/'))break;vm.runInContext(fs.readFileSync(path.join(root,m[1]),'utf8'),c);}
 const S=c.CharacterState,D=c.CharacterDerived,C=c.CharacterCommands,F=c.CharacterFeats,R=c.CharacterRoster;
 function fresh(cls='treasureHunter',level=3){const s=S.fresh();s.character.classKey=cls;s.character.level=level;for(const k of S.A)s.character.abilities[k]=16;S.replace(s);C.reconcileDerived();S.clearHistory();}
 return {S,D,C,F,R,memory,fresh,T:c.TreasureHunterDataV7s};
}
test('PHB 2024 catalog contains exactly 75 unique feats in all four official categories',()=>{
 const {F}=session(),phb=F.catalog.filter(f=>f.source==='PHB 2024');assert.equal(phb.length,75);assert.equal(new Set(phb.map(f=>f.id)).size,75);
 assert.deepEqual(Object.fromEntries(['General','Origin','Fighting Style','Epic Boon'].map(c=>[c,phb.filter(f=>f.category===c).length])),{General:43,Origin:10,'Fighting Style':10,'Epic Boon':12});
 for(const feat of phb){assert.ok(feat.description.length>15);assert.ok(feat.page>=199&&feat.page<=211);assert.ok(feat.sourceURL.includes('expansion=32231'));}
 assert.ok(F.get('defence'));assert.ok(F.get('defense'));assert.equal(F.get('blessed-warrior'),undefined);
});
test('Prerequisites explain ability OR, armor training, Spellcasting and Fighting Style separately',()=>{
 const {F,S,C,D,fresh}=session();fresh();assert.equal(F.unavailable(F.get('sharpshooter'),S.get(),4),'');
 S.update(s=>{s.character.abilities.STR=10;s.character.abilities.DEX=10;});assert.match(F.unavailable(F.get('sharpshooter'),S.get(),4),/DEX 13/);
 S.update(s=>{s.character.abilities.STR=13;});assert.equal(F.unavailable(F.get('charger'),S.get(),4),'');
 assert.match(F.unavailable(F.get('archery'),S.get(),4),/Fighting Style/);assert.match(F.unavailable(F.get('war-caster'),S.get(),4),/Spellcasting/);
 assert.match(F.unavailable(F.get('heavily-armored'),S.get(),4),/medium armor/);assert.match(F.unavailable(F.get('boon-of-fortitude'),S.get(),4),/19/);
 fresh('occultist');assert.equal(F.unavailable(F.get('war-caster'),S.get(),4),'');
 assert.equal(C.levelUp(4,{advancement:{featId:'war-caster',abilities:{INT:1}}}).ok,true);assert.ok(D.situationalRollHints('save','CON').some(h=>h.source==='War Caster'));
});
test('Every PHB feat accepts a complete valid initial choice set, including spells and Epic Boons',()=>{
 const {S,F,T,C,fresh}=session();fresh('treasureHunter',18);
 T.features.push({id:'fighting-style',name:'Fighting Style',level:1},{id:'test-spellcasting',name:'Spellcasting',level:1});
 S.update(s=>{s.character.proficiencies.armor=['Light Armor','Medium Armor','Heavy Armor','Shields'];});
 for(const feat of F.catalog.filter(f=>f.source==='PHB 2024')){
   const draft={featId:feat.id,abilities:feat.kind==='asi'?{CHA:2}:feat.kind==='ability'?{[(feat.abilities||[]).find(k=>feat.id!=='resilient'||!['DEX','INT'].includes(k))]:1}:{},choices:{}};
   if(feat.kind==='skills')draft.choices.skills=['Animal Handling','Medicine','Performance'];
   for(let pass=0;pass<2;pass++)for(const field of F.extraFields(feat,S.get(),19,draft))draft.choices[field.key]=field.count>1?field.options.slice(0,field.count):field.options[0];
   const result=F.validate(S.get(),19,draft);assert.equal(result.ok,true,feat.name+': '+result.errors.join(' '));assert.equal(C.levelUp(19,{advancement:draft}).ok,true,feat.name);assert.ok(F.records(S.get()).some(f=>f.name===feat.name));S.undo();assert.equal(S.get().character.level,18);
 }
});
test('Skill Expert grants the chosen skill and Expertise together and can be undone',()=>{
 const {S,D,C,fresh}=session();fresh();const before=plain(S.get());
 assert.equal(C.levelUp(4,{advancement:{featId:'skill-expert',abilities:{DEX:1},choices:{skill:'Medicine',expertise:'Medicine'}}}).ok,true);
 assert.equal(D.skillStatus('Medicine'),2);assert.equal(D.ability('DEX'),17);S.undo();assert.deepEqual(plain(S.get()),before);
});
test('Keen Mind captures proficiency versus Expertise without changing when unrelated proficiencies change',()=>{
 const {S,D,C,fresh}=session();fresh();C.setSkillManual('Arcana',1);
 assert.equal(C.levelUp(4,{advancement:{featId:'keen-mind',abilities:{INT:1},choices:{skill:'Arcana'}}}).ok,true);assert.equal(D.skillStatus('Arcana'),2);
 C.setSkillManual('Arcana',0);assert.equal(D.skillStatus('Arcana'),2);
});
test('Armor training propagates into later feat eligibility and Medium Armor Master AC calculation',()=>{
 const {S,D,C,F,fresh}=session();fresh('occultist');assert.equal(C.levelUp(4,{advancement:{featId:'moderately-armored',abilities:{DEX:1}}}).ok,true);
 assert.ok(D.proficiencyEntries().armor.some(e=>e.name==='Medium Armor'));assert.equal(F.unavailable(F.get('heavily-armored'),S.get(),8),'');
 S.update(s=>{s.character.level=7;});const armor=C.addItem({name:'Half Plate',itemType:'armor'},'worn');const old=D.armorClass();
 assert.equal(C.levelUp(8,{advancement:{featId:'medium-armor-master',abilities:{STR:1}}}).ok,true);assert.equal(D.armorClass(),old+1);assert.ok(D.armorBreakdown().parts.some(p=>String(p[1]).includes('max +3')));
});
test('Speedy affects speed with Exhaustion while Sharpshooter never adds legacy -5/+10',()=>{
 const {S,D,C,fresh}=session();fresh();assert.equal(C.levelUp(4,{advancement:{featId:'speedy',abilities:{DEX:1}}}).ok,true);assert.equal(D.speed(),40);
 S.update(s=>{s.character.exhaustion=1;});assert.equal(D.speed(),35);
 fresh();C.addItem({name:'Longbow',itemType:'weapon',damage:'1d8',damageType:'Piercing',category:'Martial Ranged Weapon',weaponProperties:'Heavy, Two-Handed'},'equipped');const before=D.weaponAttacks()[0];
 assert.equal(C.levelUp(4,{advancement:{featId:'sharpshooter',abilities:{DEX:1}}}).ok,true);const after=D.weaponAttacks()[0];
 assert.equal(after.hit,before.hit);assert.equal(after.damageModifier,before.damageModifier);assert.ok(after.effects.some(e=>e.name==='Sharpshooter'));
});
test('Elemental Adept and Magic Initiate repeat only with different damage types and spell lists',()=>{
 const {S,C,fresh,F}=session();fresh('occultist');assert.equal(C.levelUp(4,{advancement:{featId:'elemental-adept',abilities:{INT:1},choices:{damageType:'Fire'}}}).ok,true);
 S.update(s=>{s.character.level=7;});assert.equal(C.levelUp(8,{advancement:{featId:'elemental-adept',abilities:{INT:1},choices:{damageType:'Fire'}}}).ok,false);
 assert.equal(C.levelUp(8,{advancement:{featId:'elemental-adept',abilities:{INT:1},choices:{damageType:'Cold'}}}).ok,true);
 fresh();const spellChoices={spellList:'Wizard',spellAbility:'CHA',cantrips:['Mage Hand','Minor Illusion'],spell:'Magic Missile'};
 assert.equal(C.levelUp(4,{advancement:{featId:'magic-initiate',choices:spellChoices}}).ok,true);assert.equal(F.spellGrants(S.get()).length,3);assert.ok(F.spellGrants(S.get()).every(s=>s.ability==='CHA'));
 S.update(s=>{s.character.level=7;});assert.equal(C.levelUp(8,{advancement:{featId:'magic-initiate',choices:spellChoices}}).ok,false);
});
test('Epic Boon slot supports +1 beyond 20, real effects and Max HP without touching other profiles',()=>{
 const {S,D,C,R,F,fresh,memory}=session();fresh('treasureHunter',18);S.update(s=>{s.character.abilities.DEX=20;});const id=R.activeId(),before=plain(S.get()),oldHP=D.hpMax();
 assert.equal(C.levelUp(19,{advancement:{featId:'boon-of-fortitude',abilities:{DEX:1}}}).ok,true);assert.equal(D.ability('DEX'),21);assert.equal(D.hpMax(),oldHP+9+40);assert.ok(F.has('Boon of Fortitude',S.get()));
 assert.equal(S.get().classes.treasureHunter.choices.epicBoon19[0],'Boon of Fortitude');S.undo();assert.deepEqual(plain(S.get()),before);
});
test('New feat choices survive copy, import and reload without changing spell preparation or the original',()=>{
 const {S,C,R,F,fresh,memory}=session();fresh('occultist');S.update(s=>{s.character.name='Lili';s.classes.occultist.spells=[{id:'mage-armor',prepared:true}];});
 const original=R.activeId();assert.equal(C.levelUp(4,{advancement:{featId:'fey-touched',abilities:{INT:1},choices:{spell:'Detect Magic'}}}).ok,true);const snapshot=plain(S.get());
 R.duplicate();S.update(s=>{s.character.advancements[0].choices.spell='Bless';});R.switchTo(original);assert.deepEqual(plain(S.get()),snapshot);
 const imported=R.importCharacter(snapshot),reload=session(memory);assert.equal(reload.R.activeId(),imported);assert.equal(reload.F.spellGrants(reload.S.get()).find(s=>s.name==='Detect Magic').ability,'INT');assert.equal(reload.S.get().classes.occultist.spells[0].prepared,true);
});
