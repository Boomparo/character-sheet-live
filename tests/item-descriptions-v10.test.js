const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),plain=value=>JSON.parse(JSON.stringify(value));
function session(){
  const memory=new Map(),c=vm.createContext({console,TextDecoder,crypto:require('node:crypto').webcrypto,setTimeout:()=>1,clearTimeout:()=>{},localStorage:{getItem:key=>memory.get(key)||null,setItem:(key,value)=>memory.set(key,String(value))},fetch:async()=>{throw Error('offline');}});c.window=c;
  for(const match of fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="([^"?]+)/g)){
    if(match[1].startsWith('js/ui/'))break;
    vm.runInContext(fs.readFileSync(path.join(root,match[1]),'utf8'),c,{filename:match[1]});
  }
  return c;
}
test('All 182 standard equipment records have individual prose and all 262 magic items retain full offline rules',()=>{
  const c=session(),data=c.CharacterItemDescriptionData,desc=c.CharacterItemDescriptions;
  assert.equal(data.filter(x=>x.kind==='equipment').length,182);assert.equal(data.filter(x=>x.kind==='magic').length,262);
  assert.equal(new Set(data.map(x=>x.id)).size,444);
  for(const record of data){
    const result=desc.describe({id:record.id,name:record.name});
    assert.ok(result.known,record.id);
    if(record.kind==='equipment')assert.ok(desc.PROSE[record.index]?.length>30,record.id);
    else {assert.ok(record.rules.length>30,record.id);assert.equal(result.rules,record.rules);}
    assert.ok(desc.plain({id:record.id,name:record.name}).length>30,record.id);
  }
});
test('Offline base, campaign, Gunslinger and curated items all have descriptions without modifying definitions or mechanics',async()=>{
  const c=session(),items=await c.V7SItemCatalog.load(),before=plain(items);
  assert.ok(items.length>70);
  for(const item of items){
    const result=c.CharacterItemDescriptions.describe(item);
    assert.ok(result.known||item.description,item.name);
    assert.ok(c.CharacterItemDescriptions.plain(item).length>20,item.name);
    if(item.description)assert.equal(result.rules,item.description,item.name);
  }
  assert.deepEqual(plain(items),before);
});
test('Legacy names, ammunition bundles, tool DCs and canonical magic IDs resolve without name collisions',()=>{
  const c=session(),d=c.CharacterItemDescriptions;
  assert.match(d.plain({name:'Dagger',id:'legacy-dagger'}),/compact blade/);
  assert.match(d.plain({name:'Arrows (20)'}),/fletching/);
  assert.match(d.plain({name:'Crossbow Bolts (20)'}),/crossbows/);
  assert.match(d.plain({name:"Thieves’ Tools"}),/Pick a lock \(DC 15\)/);
  assert.match(d.plain({name:'Rope'}),/DC 20 Strength/);
  assert.match(d.plain({name:'Hooded lantern'}),/oil lantern/);
  assert.match(d.plain({name:'Hempen Rope (50 feet)'}),/DC 20 Strength/);
  assert.match(d.plain({name:'Plate Armor'}),/Strength requirement: 15/);
  assert.equal(d.describe({name:'Shield'}).rules,'','Mundane Shield must not inherit generic magic Shield rules');
  const magic=c.CharacterItemDescriptionData.find(x=>x.id==='magic:shield');
  assert.equal(d.describe({id:'magic:shield',name:magic.name}).rules,magic.rules);
});
test('Custom materials and names gain base prose without invented magical effects or SRD mechanical grants',()=>{
  const c=session(),d=c.CharacterItemDescriptions;
  const dagger={name:'Adamantine Dagger',itemType:'weapon',damage:'2d4',damageType:'Cold',notes:'My private note',userHomebrew:true};
  const before=plain(dagger),entry=d.describe(dagger);
  assert.match(entry.description,/compact blade/);assert.equal(entry.rules,'');assert.deepEqual(plain(dagger),before);
  assert.equal(d.describe({name:'Bag of Holding',userHomebrew:true,itemType:'container'}).known,false);
  assert.equal(d.describe({name:'My armor',baseItemName:'Plate Armor',itemType:'armor',userHomebrew:true}).rules,'');
  assert.equal(d.describe({name:'Adamantine Plate',itemType:'armor'}).rules,'','A material/base name alone must not grant canonical restrictions');
  assert.match(d.plain({name:'Unknown armament',itemType:'weapon'}),/configured damage/);
});
test('Existing explicit text including Czech and raw source rules is preserved in full and never replaced by notes',()=>{
  const c=session(),d=c.CharacterItemDescriptions;
  const description='Čepel šotků. Advantage? <img src=x onerror=alert(1)>\nFull custom rule, no shortening.';
  assert.equal(d.describe({name:'Dagger',description,notes:'Secret'}).rules,description);
  assert.equal(d.describe({name:'Unknown',raw:{desc:['First paragraph.','Second paragraph.']}}).rules,'First paragraph.\nSecond paragraph.');
  assert.doesNotMatch(d.plain({name:'Dagger',notes:'Secret'}),/Secret/);
});
test('Descriptions remain character-local through edits, repeated import and copying; generated prose never changes saves',()=>{
  const c=session(),S=c.CharacterState,C=c.CharacterCommands,R=c.CharacterRoster,d=c.CharacterItemDescriptions,original=R.activeId();
  const id=C.addItem({name:'Dagger',itemType:'weapon',damage:'1d4',description:'Original text',notes:'Private original'});
  const before=plain(S.get());d.describe(c.CharacterDerived.inventory().find(x=>x.id===id));assert.deepEqual(plain(S.get()),before);
  const imported=R.importCharacter(before);C.updateItem(id,{description:'Imported text',notes:'Private import'});
  assert.notEqual(imported,original);R.switchTo(original);
  const originalItem=()=>c.CharacterDerived.inventory().find(x=>x.id===id);
  assert.equal(originalItem().description,'Original text');assert.equal(originalItem().notes,'Private original');
  const second=R.importCharacter(before);assert.notEqual(second,imported);R.switchTo(original);
  assert.deepEqual(plain(S.get().character),before.character);
});
test('Shared Homebrew definitions keep description, exclude personal notes and migrate legacy note descriptions',()=>{
  const c=session(),H=c.CharacterHomebrewLibrary;
  const saved=H.saveItem({name:'Moon Dagger',description:'A silver-marked hilt.',notes:'Private quest secret',quantity:7});
  assert.equal(saved.description,'A silver-marked hilt.');assert.equal(saved.notes,undefined);
  assert.equal(H.items().find(x=>x.libraryId===saved.libraryId).notes,undefined);
  const empty=H.saveItem({name:'Blank',description:'',notes:'Do not publish this'});assert.equal(empty.description,'');assert.equal(empty.notes,undefined);
  const legacy=H.saveItem({name:'Old definition',notes:'Legacy description'});assert.equal(legacy.description,'Legacy description');assert.equal(legacy.notes,undefined);
});
test('Description content is searchable before adding an item and does not change inventory',async()=>{
  const c=session(),before=plain(c.CharacterState.get().character.gear);
  assert.ok((await c.V7SItemCatalog.search('compact blade')).some(x=>x.name==='Dagger'));
  assert.deepEqual(plain(c.CharacterState.get().character.gear),before);
});
test('Descriptive previews show the custom weapon stats rather than stale base damage and Mastery',()=>{
  const c=session(),base=c.CharacterEquipment.BASE_ITEMS.find(x=>x.name==='Dagger');
  const item={...plain(base),damage:'2d6',damageType:'Cold',mastery:'Vex',description:'An unusual blade.'};
  const fields=c.V7SItemCatalog.displayFields(item);
  assert.equal(fields.find(([label])=>label==='Damage')[1],'2d6 Cold');
  assert.equal(fields.find(([label])=>label==='Mastery')[1],'Vex');
  assert.match(c.CharacterItemDescriptions.plain(item),/An unusual blade/);
});
