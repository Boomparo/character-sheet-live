(function () {
  'use strict';
  const S=window.CharacterState, O=window.CharacterOrigin;
  const rulesURL='https://www.dndbeyond.com/sources/dnd/br-2024/feats';
  const slug=name=>name.toLowerCase().replace(/[^a-z0-9]+/g,'-');
  const catalog=[...(window.CharacterFeatDataV11||[]),{id:'defence',name:'Defence',category:'Campaign',minLevel:1,kind:'simple',source:'Luky’s campaign',description:O.BACKGROUND.feats.Defence.description}];
  const get=id=>catalog.find(f=>f.id===id);
  function slots(source) {
    return (window.CharacterClassRegistry.active(source)?.features||[]).filter(f=>/^(?:(?:occult-)?asi-\d+|epic-boon)$/.test(f.id)).map(f=>f.level);
  }
  function entries(source) {
    const seen=new Set();
    return (Array.isArray(source.character.advancements)?source.character.advancements:[]).filter(e=>{
      if(!e||!get(e.featId)||!slots(source).includes(e.level)||e.level>source.character.level||seen.has(e.level))return false;
      seen.add(e.level);return true;
    });
  }
  const has=(name,source)=>[name,...(name==='Defence'?['Defense']:name==='Defense'?['Defence']:[])].some(n=>O.backgroundFeat(source)===n||entries(source).some(e=>get(e.featId)?.name===n));
  const abilityBonus=(key,source)=>entries(source).reduce((n,e)=>n+Math.max(0,Math.min(2,Number(e.abilities?.[key])||0)),0);
  const resilient=(key,source)=>(O.backgroundFeat(source)==='Resilient'&&O.background(source).resilientAbility===key)||entries(source).some(e=>e.featId==='resilient'&&e.choices?.ability===key);
  const skillChoices=source=>entries(source).filter(e=>e.featId==='skilled').flatMap(e=>e.choices?.skills||[]);
  function owned(name,source) {
    if(has(name,source))return true;
    const cs=window.CharacterClassRegistry.state(source)?.choices||{};
    return slots(source).some(level=>level<=source.character.level&&(cs[level===19?'epicBoon19':`feat${level}`]||[]).includes(name));
  }
  function isCaster(source,target=source.character.level) {
    return (window.CharacterClassRegistry.active(source)?.features||[]).some(f=>f.level<=target&&/spellcasting|pact.magic/i.test(`${f.id} ${f.name}`));
  }
  function requirementText(clause) {
    const parts=[];
    if(clause.level)parts.push(`Level ${clause.level}+`);
    if(clause.ability)parts.push(clause.ability.map(a=>Object.entries(a).map(([k,v])=>`${k.toUpperCase()} ${v}+`).join(' and ')).join(' or '));
    if(clause.feature)parts.push(clause.feature.join(' or '));
    if(clause.spellcasting2020)parts.push('Spellcasting or Pact Magic feature');
    if(clause.proficiency)parts.push(clause.proficiency.map(p=>`${p.armor==='shield'?'Shield':p.armor+' armor'} training`).join(' or '));
    return parts.join(', ');
  }
  function unavailable(feat,source,target) {
    if(target<feat.minLevel)return `Requires Level ${feat.minLevel}+.`;
    if(!feat.repeatable&&owned(feat.name,source))return 'Already acquired. This feat cannot be selected again.';
    const D=window.CharacterDerived,req=feat.requirements||[];
    const passes=clause=>{
      if(target<(clause.level||1))return false;
      if(clause.ability&&!clause.ability.some(a=>Object.entries(a).every(([k,v])=>D.ability(k.toUpperCase(),source)>=v)))return false;
      if(clause.spellcasting2020&&!isCaster(source,target))return false;
      if(clause.feature&&!clause.feature.some(name=>(window.CharacterClassRegistry.active(source).features||[]).some(f=>f.level<=target&&[f.name,f.id].some(v=>String(v).toLowerCase().replace(/-/g,' ')===name.toLowerCase()))))return false;
      if(clause.proficiency&&!clause.proficiency.some(p=>D.proficiencyEntries(source).armor.some(a=>a.name.toLowerCase().includes(p.armor))))return false;
      return true;
    };
    return req.length&&!req.some(passes)?'Requires '+req.map(requirementText).join(' OR ')+'.':'';
  }
  const spellOptions=()=>window.CharacterFeatSpellsV11||[];
  const getSpell=name=>spellOptions().find(s=>s.name===name);
  const selectedAbility=selection=>Object.keys(selection?.abilities||{})[0]||selection?.choices?.ability||'';
  function extraFields(feat,source,target,selection={}) {
    const c=selection.choices||{},fields=[],add=(key,label,options,count=1)=>fields.push({key,label,options,count});
    const skills=O.SKILLS,energy=['Acid','Cold','Fire','Lightning','Necrotic','Poison','Psychic','Radiant','Thunder'];
    const spells=(level,predicate=()=>true)=>spellOptions().filter(s=>s.level===level&&predicate(s)).map(s=>s.name).sort((a,b)=>a.localeCompare(b));
    const D=window.CharacterDerived;
    if(feat.id==='elemental-adept')add('damageType','Damage type',['Acid','Cold','Fire','Lightning','Thunder']);
    if(feat.id==='boon-of-energy-resistance')add('resistances','Energy Resistances',energy,2);
    if(feat.id==='crafter')add('tools','Artisan’s Tools',["Carpenter's Tools","Leatherworker's Tools","Mason's Tools","Potter's Tools","Smith's Tools","Tinker's Tools","Weaver's Tools","Woodcarver's Tools"],3);
    if(feat.id==='musician')add('instruments','Musical Instruments',O.MUSICAL_INSTRUMENTS,3);
    if(['keen-mind','observant'].includes(feat.id))add('skill','Skill',feat.id==='keen-mind'?['Arcana','History','Investigation','Nature','Religion']:['Insight','Investigation','Perception']);
    if(feat.id==='skill-expert') {
      add('skill','New skill proficiency',skills.filter(k=>D.skillStatus(k,source)===0));
      add('expertise','Expertise',skills.filter(k=>(D.skillStatus(k,source)>0||k===c.skill)&&D.skillStatus(k,source)<2));
    }
    if(feat.id==='boon-of-skill')add('expertise','Expertise',skills.filter(k=>D.skillStatus(k,source)<2));
    if(feat.id==='weapon-master')add('weapon','Weapon Mastery',(window.CharacterEquipment?.BASE_ITEMS||[]).filter(i=>i.itemType==='weapon'&&proficientWeapon(i.name,source)).map(i=>i.name));
    if(feat.id==='magic-initiate') {
      add('spellList','Spell list',['Cleric','Druid','Wizard']);add('spellAbility','Spellcasting ability',['INT','WIS','CHA']);
      add('cantrips','Cantrips',spells(0,s=>s.classes.includes(c.spellList)),2);add('spell','Level 1 spell',spells(1,s=>s.classes.includes(c.spellList)));
    }
    if(['fey-touched','shadow-touched'].includes(feat.id))add('spell','Level 1 spell',spells(1,s=>(feat.id==='fey-touched'?['Divination','Enchantment']:['Illusion','Necromancy']).includes(s.school)));
    if(feat.id==='ritual-caster')add('rituals','Level 1 Ritual spells',spells(1,s=>s.ritual),window.TreasureHunterDataV7s.pb(target));
    return fields;
  }
  function proficientWeapon(name,source) {
    const item=(window.CharacterEquipment?.BASE_ITEMS||[]).find(w=>w.name===name),profs=window.CharacterDerived.proficiencyEntries(source).weapons;
    return !!item&&profs.some(p=>p.name.toLowerCase()===name.toLowerCase()||(/simple/i.test(item.category)&&/simple/i.test(p.name))||(/martial/i.test(item.category)&&/martial/i.test(p.name)));
  }
  function validate(source,target,selection) {
    const errors=[],feat=get(selection?.featId),D=window.CharacterDerived;
    if(!feat)return {ok:false,errors:['Choose a Feat or Ability Score Improvement from the list.']};
    const reason=unavailable(feat,source,target);if(reason)errors.push(reason);
    const abilities=selection.abilities||{},keys=Object.keys(abilities),allowed=feat.abilities?.length?feat.abilities:S.A,max=feat.maxScore||20;
    if(keys.some(k=>!S.A.includes(k)||!Number.isInteger(abilities[k])||abilities[k]<0||abilities[k]>2))errors.push('Choose valid Ability Score increases.');
    if(feat.kind==='asi') {
      if(keys.some(k=>abilities[k]<1)||keys.reduce((n,k)=>n+Number(abilities[k]||0),0)!==2)errors.push('Assign +2 to one Ability Score, or +1 to two different Ability Scores.');
    } else if(feat.kind==='ability') {
      if(keys.length!==1||!allowed.includes(keys[0])||abilities[keys[0]]!==(D.ability(keys[0],source)>=max?0:1))errors.push('Choose the Ability Score for this feat.');
      if(feat.id==='resilient'&&keys.length===1&&D.isSaveProficient(keys[0],source))errors.push('Resilient requires an ability without Saving Throw proficiency.');
    } else if(keys.length)errors.push('This feat does not grant an Ability Score increase.');
    for(const key of keys.filter(k=>S.A.includes(k)))if(D.ability(key,source)+Number(abilities[key])>max)errors.push(`${key} cannot exceed ${max} with this feat.`);
    const choices={};if(feat.kind==='ability')choices.ability=keys[0]||'';
    if(feat.kind==='skills') {
      choices.skills=Array.isArray(selection.choices?.skills)?selection.choices.skills:[];
      if(choices.skills.length!==3||new Set(choices.skills).size!==3||choices.skills.some(v=>!O.PROFICIENCY_CHOICES.includes(v)))errors.push('Choose 3 different skills or tools for Skilled.');
      if(choices.skills.some(v=>D.skillStatus(v,source)>0||D.proficiencyEntries(source).tools.some(t=>t.name===v)||D.proficiencyEntries(source).vehicles.some(t=>t.name===v)))errors.push('Choose proficiencies you do not already have.');
    }
    for(const field of extraFields(feat,source,target,selection)) {
      const raw=selection.choices?.[field.key],values=field.count>1?(Array.isArray(raw)?raw:[]):[raw];
      if(values.length!==field.count||new Set(values).size!==field.count||values.some(v=>!field.options.includes(v)))errors.push(`Choose ${field.count} valid ${field.label.toLowerCase()}${field.count>1?' (different choices)':''}.`);
      choices[field.key]=field.count>1?[...values]:raw||'';
    }
    if(['keen-mind','observant'].includes(feat.id))choices.skillRank=D.skillStatus(choices.skill,source)>0?2:1;
    if(feat.id==='elemental-adept'&&entries(source).some(e=>e.featId===feat.id&&e.choices.damageType===choices.damageType))errors.push('Elemental Adept must use a different damage type.');
    if(feat.id==='magic-initiate'&&entries(source).some(e=>e.featId===feat.id&&e.choices.spellList===choices.spellList))errors.push('Magic Initiate must use a different spell list.');
    return {ok:!errors.length,errors,entry:{level:target,featId:feat.id,abilities:S.clone(abilities),choices}};
  }
  function skillGrants(source) {
    const grants=[];
    for(const e of entries(source)) {
      if(e.featId==='skilled')for(const name of e.choices?.skills||[])if(O.SKILLS.includes(name))grants.push({name,status:1,source:'Skilled'});
      if(['keen-mind','observant','skill-expert'].includes(e.featId))grants.push({name:e.choices?.skill,status:e.choices?.skillRank||1,source:get(e.featId).name});
      if(e.featId==='boon-of-skill')for(const name of O.SKILLS)grants.push({name,status:1,source:'Boon of Skill'});
      if(e.choices?.expertise)grants.push({name:e.choices.expertise,status:2,source:get(e.featId).name});
    }
    return grants.filter(g=>g.name);
  }
  function proficiencies(source) {
    const grants={armor:[],weapons:[],tools:[],senses:[]},add=(type,name,feat)=>grants[type].push({name,source:feat});
    for(const e of entries(source)) {
      const name=get(e.featId).name;
      if(e.featId==='lightly-armored'){add('armor','Light Armor',name);add('armor','Shields',name);}
      if(e.featId==='moderately-armored')add('armor','Medium Armor',name);
      if(e.featId==='heavily-armored')add('armor','Heavy Armor',name);
      if(e.featId==='martial-weapon-training')add('weapons','Martial Weapons',name);
      if(e.featId==='tavern-brawler')add('weapons','Improvised Weapons',name);
      if(e.featId==='chef')add('tools',"Cook's Utensils",name);
      if(e.featId==='poisoner')add('tools',"Poisoner's Kit",name);
      for(const tool of [...(e.choices?.tools||[]),...(e.choices?.instruments||[])])add('tools',tool,name);
      if(['blind-fighting','skulker'].includes(e.featId))add('senses','Blindsight 10 ft.',name);
      if(e.featId==='boon-of-truesight')add('senses','Truesight 60 ft.',name);
    }
    return grants;
  }
  function spellGrants(source) {
    const grants=[];
    for(const e of entries(source)) {
      const c=e.choices||{},ability=c.spellAbility||c.ability||Object.keys(e.abilities||{})[0]||'INT';
      let names=[];
      if(e.featId==='magic-initiate')names=[...(c.cantrips||[]),c.spell];
      if(e.featId==='fey-touched')names=['Misty Step',c.spell];
      if(e.featId==='shadow-touched')names=['Invisibility',c.spell];
      if(e.featId==='ritual-caster')names=c.rituals||[];
      if(e.featId==='telekinetic')names=['Mage Hand'];
      if(e.featId==='telepathic')names=['Detect Thoughts'];
      for(const name of names.filter(Boolean))grants.push({...getSpell(name),name,ability,feat:get(e.featId).name,sourceLevel:e.level});
    }
    return grants;
  }
  function preview(source,target,selection) {
    const next=S.clone(source),result=validate(source,target,selection);
    next.character.level=target;
    if(result.ok)next.character.advancements=[...(next.character.advancements||[]).filter(e=>e.level!==target),result.entry];
    return next;
  }
  function records(source) {
    return entries(source).map(e=>{const f=get(e.featId);const choices=Object.entries(e.abilities||{}).map(([k,v])=>`${k} +${v}`);for(const [key,value] of Object.entries(e.choices||{})){if(['ability','skillRank'].includes(key))continue;choices.push(`${key}: ${Array.isArray(value)?value.join(', '):value}`);}return {id:`level-feat-${e.level}`,parentId:(window.CharacterClassRegistry.active(source).features||[]).find(f=>/^(?:(?:occult-)?asi-|epic-boon)/.test(f.id)&&f.level===e.level)?.id,name:f.name,level:e.level,kind:'feat',action:f.name==='Healer'?'Action':f.name==='Lucky'?'Resource':'Passive',source:`Level ${e.level} · ${f.source}`,summary:f.description,sourceURL:f.sourceURL,fullText:f.description+(choices.length?'\n\nYour choices: '+choices.join(' · '):'')+spellGrants(source).filter(s=>s.sourceLevel===e.level).map(s=>`\n${s.name} · ${s.ability} · Spell Save DC ${8+window.CharacterDerived.pb(source)+window.CharacterDerived.mod(s.ability,source)} · Spell Attack ${S.signed(window.CharacterDerived.pb(source)+window.CharacterDerived.mod(s.ability,source))}`).join('')};});
  }
  window.CharacterFeats={catalog,get,slots,entries,has,abilityBonus,resilient,skillChoices,unavailable,validate,preview,records,rulesURL,requirementText,extraFields,skillGrants,proficiencies,spellGrants,spellOptions,selectedAbility,proficientWeapon,isCaster};
})();
