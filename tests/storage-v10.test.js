const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),plain=value=>JSON.parse(JSON.stringify(value));
function session(memory=new Map()) {
  let limit=Infinity,reject=()=>false;
  const c=vm.createContext({console,TextDecoder,crypto:require('node:crypto').webcrypto,setTimeout:()=>1,clearTimeout:()=>{},localStorage:{
    getItem:key=>memory.get(key)??null,removeItem:key=>memory.delete(key),
    setItem(key,value){value=String(value);const size=[...memory].filter(([k])=>k!==key).reduce((n,[k,v])=>n+k.length+v.length,0)+key.length+value.length;
      const rejected=reject(key,value);
      if(size>limit||rejected){const name=typeof rejected==='string'?rejected:'QuotaExceededError';const e=Error(name);e.name=name;throw e;}memory.set(key,value);}
  }});c.window=c;
  for(const match of fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="([^"?]+)/g)) {
    if(match[1].startsWith('js/ui/'))break;vm.runInContext(fs.readFileSync(path.join(root,match[1]),'utf8'),c,{filename:match[1]});
  }
  return {S:c.CharacterState,R:c.CharacterRoster,C:c.CharacterCommands,Storage:c.CharacterStorage,memory,
    limit:bytes=>{limit=bytes;},reject:fn=>{reject=fn;},size:()=>[...memory].reduce((n,[k,v])=>n+k.length+v.length,0)};
}

test('Second large import fits when the roster fits: no second full active-character copy',()=>{
  const e=session(),{S,R}=e;S.update(s=>{s.character.name='Tazio';s.character.bio.notes='Original '.repeat(4000);});S.flush();
  const tazio=R.activeId(),original=plain(S.get());R.create('New Character','occultist');
  const imported=S.fresh();imported.character.name='Lili';imported.character.classKey='occultist';imported.character.bio.notes='Imported '.repeat(4000);
  e.limit(e.size()+JSON.stringify(imported).length+2048);
  const id=R.importCharacter(imported);assert.ok(id);assert.equal(S.get().character.name,'Lili');
  assert.equal(R.list().length,3);assert.ok(e.memory.get(S.KEY).length<500,'Active storage holds only a profile reference');
  R.switchTo(tazio);assert.deepEqual(plain(S.get()),original);
});

test('Legacy snapshots migrate losslessly, including latest active edits and inactive profiles',()=>{
  const e=session(),{S,R,memory}=e;S.update(s=>{s.character.name='Tazio';s.character.hp.current=7;});
  const original=R.activeId(),latest=plain(S.get());R.importCharacter({...plain(S.fresh()),character:{...plain(S.fresh().character),name:'Lili'}});
  const second=R.activeId();R.switchTo(original);
  // Model the previous release: a complete active snapshot and a roster copy.
  memory.set(S.KEY,JSON.stringify(latest));const roster=JSON.parse(memory.get(R.KEY));roster.profiles.find(p=>p.id===original).data.character.hp.current=6;memory.set(R.KEY,JSON.stringify(roster));
  const migrated=session(memory);assert.equal(migrated.R.activeId(),original);assert.equal(migrated.S.get().character.hp.current,7);
  assert.equal(migrated.R.list().length,2);assert.ok(memory.get(S.KEY).length<500);
  migrated.R.switchTo(second);assert.equal(migrated.S.get().character.name,'Lili');migrated.R.switchTo(original);assert.equal(migrated.S.get().character.hp.current,7);
});

test('Full storage reclaims only generated catalog caches before retrying an import',()=>{
  const e=session(),{S,R,memory}=e;S.update(s=>{s.character.name='Tazio';});
  memory.set('v9-srd-2024-items-v6','cached equipment '.repeat(10000));
  memory.set('v10-srd-spells-v1','cached spells '.repeat(10000));
  memory.set('character-sheet-homebrew-v1','{"items":[{"name":"Keep my homebrew"}]}');
  memory.set('another-app','Keep unrelated data');e.limit(e.size()+1024);
  const data=S.fresh();data.character.name='Lili';data.character.bio.notes='Large imported notes '.repeat(1000);
  assert.ok(R.importCharacter(data));assert.equal(memory.has('v9-srd-2024-items-v6'),false);
  assert.equal(memory.get('another-app'),'Keep unrelated data');assert.ok(memory.get('character-sheet-homebrew-v1').includes('Keep my homebrew'));
});

test('A genuine quota failure preserves memory, history, every profile and backup availability',()=>{
  const e=session(),{S,R}=e;S.update(s=>{s.character.name='Tazio';s.character.hp.current=7;});
  const id=R.activeId(),before=plain(S.get()),backup=plain(R.exportAll()),history=S.history().length;
  e.limit(e.size());const imported=S.fresh();imported.character.name='Lili';imported.character.bio.notes='Too large '.repeat(10000);
  assert.throws(()=>R.importCharacter(imported),/storage/i);assert.equal(R.activeId(),id);assert.deepEqual(plain(S.get()),before);
  assert.deepEqual(plain(R.exportAll()).profiles.map(p=>p.data),backup.profiles.map(p=>p.data));
  assert.throws(()=>S.update(s=>{s.character.bio.notes='Too large '.repeat(10000);}),/storage/i);
  assert.deepEqual(plain(S.get()),before);assert.equal(S.history().length,history);
});

test('Profile references keep two tabs bound to their own characters through switching and reload',()=>{
  const a=session();a.S.update(s=>{s.character.name='Tazio';});const first=a.R.activeId(),b=session(a.memory);
  const second=b.R.create('Lili','occultist');a.S.update(s=>{s.character.hp.current=4;});
  const roster=JSON.parse(a.memory.get(a.R.KEY));assert.equal(roster.profiles.find(p=>p.id===first).data.character.hp.current,4);
  assert.equal(roster.profiles.find(p=>p.id===second).name,'Lili');assert.equal(a.R.activeId(),first);assert.equal(b.R.activeId(),second);
  const reload=session(a.memory);assert.equal(reload.R.activeId(),second);assert.equal(reload.S.get().character.name,'Lili');
  reload.R.switchTo(first);assert.equal(reload.S.get().character.hp.current,4);
});

test('Blocked storage is distinguished from a full quota without evicting user data or caches',()=>{
  const e=session(),before=plain(e.S.get());e.memory.set('v10-srd-spells-v1','downloaded definitions');
  e.reject(()=> 'SecurityError');assert.throws(()=>e.S.update(s=>{s.character.name='Cannot save';}),/blocked/i);
  assert.match(e.Storage.lastError(),/Allow this site/);assert.deepEqual(plain(e.S.get()),before);
  assert.equal(e.memory.get('v10-srd-spells-v1'),'downloaded definitions');
  e.reject(()=>false);e.S.update(s=>{s.character.name='Saved';});assert.equal(e.Storage.lastError(),'');
});

test('Undo remains available and unchanged if its restored notes cannot fit',()=>{
  const e=session();e.S.update(s=>{s.character.bio.notes='Long notes '.repeat(5000);});
  e.S.update(s=>{s.character.bio.notes='';});const history=plain(e.S.history()),before=plain(e.S.get());e.limit(e.size()+100);
  assert.throws(()=>e.S.undo(),/storage is full/);assert.deepEqual(plain(e.S.get()),before);assert.deepEqual(plain(e.S.history()),history);
  e.limit(Infinity);assert.ok(e.S.undo());assert.ok(e.S.get().character.bio.notes.length>10000);
});

test('Legacy snapshot from another profile is recovered without replacing the selected character',()=>{
  const e=session();e.S.update(s=>{s.character.name='Tazio';s.character.hp.current=7;});
  const original=e.R.activeId(),snapshot=plain(e.S.get());snapshot.character.name='Unsynced Lili';snapshot.character.hp.current=2;
  e.memory.set(e.S.KEY,JSON.stringify(snapshot));const reload=session(e.memory);
  assert.equal(reload.R.list().length,2);assert.equal(reload.S.get().character.name,'Unsynced Lili');
  reload.R.switchTo(original);assert.equal(reload.S.get().character.name,'Tazio');assert.equal(reload.S.get().character.hp.current,7);
});

test('Saving retries a legacy reference conversion and rejects partial writes atomically',()=>{
  const e=session();e.S.update(s=>{s.character.name='Tazio';s.character.hp.current=7;});
  e.memory.set(e.S.KEY,JSON.stringify(e.S.get()));e.reject(key=>key===e.S.KEY);
  const before=plain(e.S.get());assert.throws(()=>e.S.update(s=>{s.character.hp.current=2;}),/storage/);
  assert.deepEqual(plain(e.S.get()),before);assert.deepEqual(plain(e.R.exportAll().profiles[0].data),before);
  e.reject(()=>false);e.S.update(s=>{s.character.hp.current=3;});
  const reload=session(e.memory);assert.equal(reload.S.get().character.hp.current,3);assert.ok(e.memory.get(e.S.KEY).length<500);
});
