(function () {
  'use strict';
  const S=window.CharacterState, O=window.CharacterOrigin;
  const rulesURL='https://www.dndbeyond.com/sources/dnd/br-2024/feats';
  const slug=name=>name.toLowerCase().replace(/[^a-z0-9]+/g,'-');
  const catalog=[
    {id:'ability-score-improvement',name:'Ability Score Improvement',category:'General',minLevel:4,repeatable:true,kind:'asi',source:'SRD 5.2.1',
      description:'Increase one ability score of your choice by 2, or increase two ability scores of your choice by 1. This feat can’t increase an ability score above 20.\n\nRepeatable. You can take this feat more than once.'},
    ...Object.entries(O.BACKGROUND.feats).map(([name,value])=>({id:slug(name),name,description:value.description,category:['Resilient'].includes(name)?'General':name==='Defence'?'Campaign':'Origin',minLevel:name==='Resilient'?4:1,kind:name==='Resilient'?'ability':name==='Skilled'?'skills':'simple',repeatable:name==='Skilled',source:name==='Defence'||name==='Resilient'?'Luky’s campaign':'2024 / campaign library'})),
    {id:'grappler',name:'Grappler',category:'General',minLevel:4,kind:'ability',abilities:['STR','DEX'],source:'SRD 5.2.1',prerequisite:'STR or DEX 13+',
      description:'Ability Score Increase. Increase your Strength or Dexterity score by 1, to a maximum of 20.\n\nPunch and Grab. When you hit a creature with an Unarmed Strike as part of the Attack action on your turn, you can use both the Damage and the Grapple option. You can use this benefit only once per turn.\n\nAttack Advantage. You have Advantage on attack rolls against a creature Grappled by you.\n\nFast Wrestler. You don’t have to spend extra movement to move a creature Grappled by you if the creature is your size or smaller.'}
  ];
  const get=id=>catalog.find(f=>f.id===id);
  function slots(source) {
    return (window.CharacterClassRegistry.active(source)?.features||[]).filter(f=>/^(?:occult-)?asi-\d+$/.test(f.id)).map(f=>f.level);
  }
  function entries(source) {
    const seen=new Set();
    return (Array.isArray(source.character.advancements)?source.character.advancements:[]).filter(e=>{
      if(!e||!get(e.featId)||!slots(source).includes(e.level)||e.level>source.character.level||seen.has(e.level))return false;
      seen.add(e.level);return true;
    });
  }
  const has=(name,source)=>O.backgroundFeat(source)===name||entries(source).some(e=>get(e.featId)?.name===name);
  const abilityBonus=(key,source)=>entries(source).reduce((n,e)=>n+Math.max(0,Math.min(2,Number(e.abilities?.[key])||0)),0);
  const resilient=(key,source)=>(O.backgroundFeat(source)==='Resilient'&&O.background(source).resilientAbility===key)||entries(source).some(e=>e.featId==='resilient'&&e.choices?.ability===key);
  const skillChoices=source=>entries(source).filter(e=>e.featId==='skilled').flatMap(e=>e.choices?.skills||[]);
  function unavailable(feat,source,target) {
    if(target<feat.minLevel)return `Requires Level ${feat.minLevel}+.`;
    if(!feat.repeatable&&has(feat.name,source))return 'Already acquired. This feat cannot be selected again.';
    if(feat.id==='grappler'&&Math.max(window.CharacterDerived.ability('STR',source),window.CharacterDerived.ability('DEX',source))<13)return 'Requires STR or DEX 13+.';
    return '';
  }
  function validate(source,target,selection) {
    const errors=[],feat=get(selection?.featId);
    if(!feat)return {ok:false,errors:['Choose a Feat or Ability Score Improvement from the list.']};
    const reason=unavailable(feat,source,target);if(reason)errors.push(reason);
    const abilities=selection.abilities||{},keys=Object.keys(abilities),allowed=feat.abilities||S.A;
    if(keys.some(k=>!S.A.includes(k)||!Number.isInteger(abilities[k])||abilities[k]<1||abilities[k]>2))errors.push('Choose valid Ability Score increases.');
    if(feat.kind==='asi') {
      if(keys.reduce((n,k)=>n+Number(abilities[k]||0),0)!==2)errors.push('Assign +2 to one Ability Score, or +1 to two different Ability Scores.');
    } else if(feat.kind==='ability') {
      if(keys.length!==1||abilities[keys[0]]!==1||!allowed.includes(keys[0]))errors.push('Choose the Ability Score to increase by 1.');
    } else if(keys.length) errors.push('This feat does not grant an Ability Score increase.');
    for(const key of keys.filter(k=>S.A.includes(k)))if(window.CharacterDerived.ability(key,source)+Number(abilities[key])>20)errors.push(`${key} cannot exceed 20 with this feat.`);
    const choices={};
    if(feat.kind==='ability')choices.ability=keys[0]||'';
    if(feat.kind==='skills') {
      choices.skills=Array.isArray(selection.choices?.skills)?selection.choices.skills:[];
      if(choices.skills.length!==3||new Set(choices.skills).size!==3||choices.skills.some(v=>!O.PROFICIENCY_CHOICES.includes(v)))errors.push('Choose 3 different skills or tools for Skilled.');
      if(choices.skills.some(v=>window.CharacterDerived.skillStatus(v,source)>0||window.CharacterDerived.proficiencyEntries(source).tools.some(t=>t.name===v)||window.CharacterDerived.proficiencyEntries(source).vehicles.some(t=>t.name===v)))errors.push('Choose proficiencies you do not already have.');
    }
    return {ok:!errors.length,errors,entry:{level:target,featId:feat.id,abilities:S.clone(abilities),choices}};
  }
  function preview(source,target,selection) {
    const next=S.clone(source),result=validate(source,target,selection);
    next.character.level=target;
    if(result.ok)next.character.advancements=[...(next.character.advancements||[]).filter(e=>e.level!==target),result.entry];
    return next;
  }
  function records(source) {
    return entries(source).map(e=>{const f=get(e.featId);const choices=Object.entries(e.abilities||{}).map(([k,v])=>`${k} +${v}`);if(e.choices?.skills)choices.push(e.choices.skills.join(', '));return {id:`level-feat-${e.level}`,parentId:(window.CharacterClassRegistry.active(source).features||[]).find(f=>/^(?:occult-)?asi-/.test(f.id)&&f.level===e.level)?.id,name:f.name,level:e.level,kind:'feat',action:f.name==='Healer'?'Action':f.name==='Lucky'?'Resource':'Passive',source:`Level ${e.level} · ${f.source}`,summary:f.description,fullText:f.description+(choices.length?'\n\nYour choices: '+choices.join(' · '):'')};});
  }
  window.CharacterFeats={catalog,get,slots,entries,has,abilityBonus,resilient,skillChoices,unavailable,validate,preview,records,rulesURL};
})();
