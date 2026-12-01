(function () {
  'use strict';

  const S = window.CharacterState;
  const D = window.CharacterDerived;
  const C = window.CharacterCommands;
  const T = window.TreasureHunterDataV7s;
  const Relics = window.TreasureHunterRelicsV7s || [];
  const Rules = window.DND2024Rules;
  const Origin = window.CharacterOrigin;
  const Roster = window.CharacterRoster;
  const Catalog = window.V7SItemCatalog;
  const Cropper = window.V7SPortraitCropper;
  const GearRules = window.GearRulesV9;
  const Homebrew = window.CharacterHomebrewLibrary;
  if (!S || !D || !C || !T || !Rules || !Origin) return;

  const PAGE_DEFINITIONS = [
    ['characterPage', 'CHARACTER'], ['actionsPage', 'ACTIONS'], ['skillsPage', 'SKILLS'], ['featuresPage', 'FEATURES'],
    ['relicsPage', 'RELICS', 'relics'], ['spellsPage', 'SPELLS', 'spells'], ['gearPage', 'GEAR'], ['npcsPage', 'NPCs'], ['bioPage', 'BIO']
  ].map(([id, title, system = '']) => ({ id, title, system }));
  const BIO_FIELDS = [
    ['background', 'Background'], ['alignment', 'Alignment'], ['age', 'Age'], ['height', 'Height'],
    ['weight', 'Weight'], ['eyes', 'Eyes'], ['hair', 'Hair'], ['skin', 'Skin'], ['faith', 'Faith'],
    ['personality', 'Personality'], ['ideals', 'Ideals'], ['bonds', 'Bonds'], ['flaws', 'Flaws'],
    ['appearance', 'Appearance'], ['backstory', 'Backstory'], ['allies', 'Allies'], ['notes', 'Notes']
  ];
  const LONG_BIO = new Set(['personality', 'ideals', 'bonds', 'flaws', 'appearance', 'backstory', 'allies', 'notes']);
  const LOCATION_LABELS = {
    equipped: 'Equipped', worn: 'Worn', carried: 'Carried', back: 'On back', ground: 'On ground', storage: 'Storage'
  };
  const BUILDER_WEAPONS = [...new Set([...Origin.SIMPLE_WEAPONS, 'Rapier', 'Scimitar', 'Shortsword', 'Whip', 'Blowgun', 'Hand Crossbow', 'Heavy Crossbow', 'Longbow', 'Pistol', 'Musket', 'Revolver', 'Rifle', 'Shotgun', ...(Catalog?.HOME_BREW_ITEMS || []).map(item => item.name), ...(window.CharacterEquipment?.GUNSLINGER_ITEMS || []).filter(item=>item.itemType==='weapon').map(item=>item.name)])];
  const BUILDER_MANAGED_CHOICES = new Set(['ancientLanguages', 'vehicles', 'expertise', 'weaponMasteries']);
  const FEATURE_PARENT = {
    'ancient-languages': 'adventurer-through-and-through', 'drivers-license': 'adventurer-through-and-through',
    'specialized-expertise': 'adventurer-through-and-through', 'conversational-tourist': 'adventurer-through-and-through',
    'born-stunt-performer': 'adventurer-through-and-through', 'cool-die': 'adventurer-through-and-through',
    'object-manipulation': 'whip-master', swing: 'whip-master', towing: 'swing',
    'indy-slide': 'indy-maneuvers', 'indy-get-up': 'indy-maneuvers',
    'narrow-escape': 'cool-points', 'snatch-item': 'cool-points',
    'attack-slide': 'indy-slide',
    'precision-slide': 'attack-slide', 'line-attack': 'attack-slide',
    'rope-snare': 'adventurers-rope', 'rope-pull': 'adventurers-rope', 'rope-takedown': 'adventurers-rope', 'quick-rope': 'adventurers-rope',
    'initial-collection': 'curiosity-collection', 'prepared-relics-reserve': 'curiosity-collection',
    'bag-full-secrets': 'prepared-relics-reserve', 'preparing-relics': 'prepared-relics-reserve',
    'handling-relics': 'prepared-relics-reserve', 'using-relics': 'prepared-relics-reserve',
    'magical-bond': 'prepared-relics-reserve', 'bags-protection': 'prepared-relics-reserve',
    'expert-identification': 'curiosity-collection', 'know-not-to-touch': 'curiosity-collection',
    'another-piece-collection': 'relic-connoisseur', 'intelligent-use': 'relic-connoisseur', 'familiar-premonition': 'relic-connoisseur',
    'forced-awakening': 'master-relics', 'improved-narrow-escape': 'against-all-odds', 'second-wind': 'against-all-odds',
    'always-on-guard': 'unstoppable-adventurer', 'find-a-way': 'unstoppable-adventurer',
    'at-right-moment': 'wealth-and-glory', 'free-trick': 'wealth-and-glory'
  };
  const ATTACK_FEATURES = new Set([
    'whip-master', 'object-manipulation', 'snatch-item', 'precision-slide', 'line-attack',
    'adventurers-rope', 'rope-snare', 'rope-pull', 'rope-takedown', 'quick-rope', 'extra-attack',
    'daring-strike', 'improved-daring', 'superior-daring', 'legendary-slide', 'at-right-moment'
  ]);

  const local = {
    catalogQuery: '', catalogRarity: 'all', catalogKind: 'all',
    catalogTags: new Set(), catalogMode: 'inventory', hpAmount: 1, pendingPortrait: '', pendingNpcImage: '', pendingNpcThumbnail: '',
    pendingNpcRelations: [], activeNpcId: '', activeItemId: '', activeCurrencyId: 'generic', restMode: 'short', restHitDice: 0,
    builderTab: 'setup', levelUpStep: 0, levelUpSelections: {}, catalogItems: [], activeActionId: '', activeJournalId: '', exchangeToId: '', searchResults: [],
    scrollTimer: 0, scrollRaf: 0, hpWheelRaf: 0, visiblePageSignature: '', npcThumbsPending: new Set()
  };

  const $ = selector => document.querySelector(selector);
  const $$ = selector => [...document.querySelectorAll(selector)];
  const esc = value => String(value ?? '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;' }[character]));
  const nl = value => esc(value).replace(/\n/g, '<br>');
  const state = () => S.get();
  const gpLabel = cp => {
    const value = Math.max(0, Number(cp) || 0) / 100;
    return `${Number.isInteger(value) ? value : value.toFixed(2).replace(/0+$/, '').replace(/\.$/, '')} GP`;
  };
  const weightLabel = value => {
    const weight = Math.round((Number(value) || 0) * 100) / 100;
    return `${Number.isInteger(weight) ? weight : weight.toFixed(2).replace(/0+$/, '').replace(/\.$/, '')} lb.`;
  };
  const weightNumber = value => {
    const weight = Math.round((Number(value) || 0) * 100) / 100;
    return Number.isInteger(weight) ? String(weight) : weight.toFixed(2).replace(/0+$/, '').replace(/\.$/, '');
  };
  const actionCode = value => ({ Action: 'A', 'Bonus Action': 'BA', Reaction: 'R', Free: 'FREE', Other: 'OTHER', Resource: 'RESOURCE', Passive: 'PASSIVE' }[value] || String(value || 'OTHER').toUpperCase());
  const actionFilterKey = value => value === 'Action' ? 'action' : value === 'Bonus Action' ? 'bonus' : value === 'Reaction' ? 'reaction' : 'other';

  function coolDice(count = 1, source = state()) {
    const die = String(T.coolDie(D.level(source)) || 'd6').match(/d\d+/i)?.[0]?.toLowerCase() || 'd6';
    return `${Math.max(1, Number(count) || 1)}${die}`;
  }

  function normalizedCoolText(value) {
    return String(value || '')
      .replace(/Kostkou coolu/gi, 'Cool die')
      .replace(/Kostkami coolu/gi, 'Cool die')
      .replace(/Kostky coolu/gi, 'Cool die')
      .replace(/Kostka coolu/gi, 'Cool die')
      .replace(/Cool Die/g, 'Cool die');
  }

  function rulesText(value, source = state()) {
    let text = window.CharacterFeatureLibrary.annotate(window.CharacterRulesHelp.text(normalizedCoolText(value)),source);
    text = text.replace(/\b(\d+) Cool (?:die|dice)\b(?!\s*\()/g, (match,count)=>`${match} (${coolDice(Number(count),source)})`);
    const quantities = [
      [5, /(pěti\s+hodům|pět\s+hodů)\s+Cool die(?!\s*\()/gi],
      [4, /(čtyřem\s+hodům|čtyři\s+hody)\s+Cool die(?!\s*\()/gi],
      [3, /(třem\s+hodům|tři\s+hody)\s+Cool die(?!\s*\()/gi],
      [2, /(dvěma\s+hodům|dvěma\s+hody|dva\s+hody)\s+Cool die(?!\s*\()/gi]
    ];
    for (const [count, pattern] of quantities) text = text.replace(pattern, match => `${match} (${coolDice(count, source)})`);
    return nl(text.replace(/Cool die(?!\s*\()/g, `Cool die (${coolDice(1, source)})`));
  }

  function featureDamageBadge(id, source = state()) {
    if (id === 'precision-slide') return `+${coolDice(1, source)} DMG`;
    if (id === 'line-attack') {
      const attack = D.featureAttack(id, source), weapon = attack?.weapon;
      if (!weapon) return attack?.weapons.length ? 'CHOOSE MELEE WEAPON' : 'EQUIP MELEE WEAPON FOR DMG';
      return `${weapon.name} · 1ST ${weapon.headerDamage} · NEXT ${attack.laterDice.join(' / ') || '?'}`;
    }
    if (['daring-strike', 'improved-daring', 'superior-daring'].includes(id)) {
      const count = D.level(source) >= 17 ? 3 : D.level(source) >= 13 ? 2 : 1;
      return `+${coolDice(count, source)} DMG`;
    }
    return '';
  }

  function featureAttackNumbers(id, source) {
    const attack = D.featureAttack(id, source);
    return attack?.weapon ? { hit: S.signed(attack.weapon.hit), ability: attack.weapon.ability,
      damage: attack.damage, damageType: attack.weapon.damageType, rangeText: attack.range,
      attackBreakdown: attack.weapon.attackBreakdown } : {};
  }
  function featureWeaponPicker(id, source) {
    const attack = D.featureAttack(id, source);
    if (!attack) return '';
    const name = ruleLabel(T.features.find(feature=>feature.id===attack.key)?.name || id);
    if (!attack.weapons.length) return `<p class="muted">${attack.key==='line-attack'?'Equip a melee weapon to calculate Line Attack.':'Equip an eligible weapon to calculate this attack.'}</p>`;
    return `<label class="feature-weapon-picker">Weapon for ${esc(name)}<select data-feature-weapon="${esc(attack.key)}" aria-label="Weapon for ${esc(name)}"><option value="">Choose weapon…</option>${attack.weapons.map(weapon=>`<option value="${esc(weapon.id)}" ${weapon.id===attack.weapon?.id?'selected':''}>${esc(weapon.name)} · HIT ${S.signed(weapon.hit)} · ${esc(weapon.damage)}</option>`).join('')}</select></label>`;
  }

  function compactDamage(value) {
    const rendered = String(value || '').trim();
    const match = rendered.match(/^([0-9]+d[0-9]+(?:\s*[+−-]\s*[0-9]+)?|[0-9]+(?:\s*[+−-]\s*[0-9]+)?)/i);
    return (match?.[1] || rendered).replace(/\s+/g, '');
  }

  function pageIntro(label, description) { return `<div class="page-intro"><span>${esc(label)}</span><small>${esc(description)}</small></div>`; }
  function section(title, body, aside = '', classes = '') { return `<section class="section ${esc(classes)}"><div class="section-head"><h2>${esc(title)}</h2>${aside}</div>${body}</section>`; }
  function stat(label, value, classes = '', attributes = '') { return `<div class="stat ${classes}" ${attributes}><span>${esc(label)}</span><b>${esc(value)}</b></div>`; }
  function statDetail(label, value, detail, classes = '') { return `<button type="button" class="stat ${classes}" data-stat-detail="${esc(detail)}"><span>${esc(label)}</span><b>${esc(value)}</b></button>`; }
  function rollIndicator(result) {
    if (!result || !['advantage', 'disadvantage'].includes(result.mode)) return '';
    const title = result.locked && result.sources?.length ? `Forced by ${result.sources.join(', ')}` : result.mode;
    return `<span class="roll-indicator ${result.mode}" title="${esc(title)}" aria-label="${esc(title)}">${result.mode === 'advantage' ? 'A' : 'D'}</span>`;
  }
  function situationalIndicator(hints) {
    if (!hints?.length) return '';
    const title = hints.map(hint => `${hint.source}: ${hint.condition}`).join(' · ');
    return `<span class="situational-advantage" title="${esc(title)}" aria-label="Situational Advantage. ${esc(title)}">A*</span>`;
  }
  function toast(message, type = 'success', options = {}) {
    const host = $('#toastHost');
    if (!host) return;
    const element = document.createElement('div');
    element.className = `toast ${type}`;
    element.innerHTML = `<span>${esc(message)}</span>${options.undo ? '<button type="button" data-history-undo>UNDO</button>' : ''}`;
    host.appendChild(element);
    setTimeout(() => element.remove(), options.undo ? 5200 : 2400);
  }
  function toastUndo(message, type = 'success') { toast(message, type, { undo: true }); }
  function showDialog(id) { const dialog = $(id); if (dialog && !dialog.open) dialog.showModal(); }
  function closeDialog(id) { const dialog = $(id); if (dialog?.open) dialog.close(); }

  function historyLabel(reason) {
    const value = String(reason || 'update');
    if (value.startsWith('hp:damage')) return 'Damage applied';
    if (value.startsWith('hp:heal')) return 'HP healed';
    if (value.startsWith('hp:temp')) return 'Temporary HP changed';
    if (value.startsWith('cool:')) return 'Cool Points changed';
    if (value.startsWith('action:execute:')) return `Action used: ${value.split(':').slice(2).join(':')}`;
    if (value.startsWith('ammunition:')) return 'Ammunition changed';
    if (value.startsWith('currency:exchange:')) return 'Currency exchanged';
    if (value.startsWith('currency:') || value.startsWith('money:')) return 'Money changed';
    if (value.startsWith('level-up:')) return `Level ${value.split(':')[1]} → ${value.split(':')[2]}`;
    if (value.startsWith('journal:')) return 'Journal changed';
    if (value.startsWith('npc:')) return 'NPC changed';
    if (value.startsWith('item:equip')) return 'Item equipped';
    if (value.startsWith('item:unequip')) return 'Item unequipped';
    if (value.startsWith('item:')) return 'Inventory changed';
    if (value.startsWith('condition:') || value.startsWith('exhaustion:')) return 'Condition changed';
    if (value.startsWith('rest:')) return value.endsWith('long') ? 'Long Rest completed' : 'Short Rest completed';
    if (value.startsWith('builder:') || value.startsWith('character:')) return 'Character setup changed';
    if (value.startsWith('import:')) return 'Character data imported';
    return value.replace(/[:_-]+/g, ' ');
  }

  function renderHistoryDialog() {
    const entries = S.history();
    $('#historyList').innerHTML = entries.map((entry, index) => `<div class="history-row ${index ? '' : 'latest'}"><span><b>${esc(historyLabel(entry.reason))}</b><small>${new Date(entry.at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</small></span>${index === 0 ? '<button type="button" class="small-btn" data-history-undo>Undo</button>' : ''}</div>`).join('') || '<div class="empty">No reversible changes in this session.</div>';
  }

  function openHistory() { renderHistoryDialog(); showDialog('#historyDialog'); }

  function renderTop() {
    const source = state();
    const health = D.hp(source);
    const definition = D.classDefinition(source);
    const isTreasureHunter = definition?.id === 'treasureHunter';
    const total = isTreasureHunter ? T.coolTotal(D.level(source)) : (definition?.progressionAt?.(D.level(source))?.slots || []).reduce((sum, value) => sum + value, 0);
    const used = isTreasureHunter ? Math.min(total, Number(source.classes.treasureHunter.coolUsed) || 0) : Object.values(source.classes.occultist?.slotsUsed || {}).reduce((sum, value) => sum + Number(value || 0), 0);
    $('#topName').textContent = source.character.name || 'Unnamed Character';
    const subclass = D.subclassName(source);
    $('#topClass').textContent = `${source.character.race || 'Species'} • ${definition?.name || 'Class'} ${D.level(source)}${subclass ? ` / ${subclass}` : ''} • PB ${S.signed(D.pb(source))}`;
    $('#hudHp').textContent = `${health.current}/${health.max}${health.temp ? ` +${health.temp}` : ''}`;
    $('#hudAc').textContent = D.armorClass(source);
    $('#hudCool').textContent = `${Math.max(0, total - used)}/${total}`;
  }

  function renderCharacter() {
    const source = state();
    const c = source.character;
    const health = D.hp(source);
    const coolTotal = T.coolTotal(D.level(source));
    const coolUsed = Math.min(coolTotal, Number(source.classes.treasureHunter.coolUsed) || 0);
    const coolLeft = Math.max(0, coolTotal - coolUsed);
    const initMode = D.effectiveRollMode('initiative', '', source);
    const missing = [...Origin.originIncomplete(source), ...D.choiceRequirements(source)];
    const abilityCards = S.A.map(ability => {
      const save = D.saveMod(ability, source);
      const mode = D.effectiveRollMode('save', ability, source);
      return `<button type="button" class="ability ability-v9" data-stat-detail="save:${ability}"><span class="ability-key">${ability}</span><strong class="ability-mod">${S.signed(D.mod(ability, source))}</strong><span class="ability-score"><small>SCORE</small><b>${D.ability(ability, source)}</b></span><span class="ability-save ${D.isSaveProficient(ability, source) ? 'prof' : ''}"><small>SAVE</small><b>${D.isSaveProficient(ability, source) ? '●' : '○'} ${save == null ? 'FAIL' : S.signed(save)}</b></span>${rollIndicator(mode)}${situationalIndicator(D.situationalRollHints('save',ability,source))}</button>`;
    }).join('');
    const coolDots = Array.from({ length: coolTotal }, (_, index) => `<button type="button" class="cool-dot ${index < coolLeft ? 'filled' : ''}" data-cool-adjust="${index < coolLeft ? 1 : -1}" aria-label="${index < coolLeft ? 'Spend' : 'Restore'} Cool Point"></button>`).join('');
    const conditionChips = c.conditions.map(condition => `<span class="chip accent condition-chip"><button type="button" class="condition-info" data-stat-detail="condition:${esc(condition)}">${esc(Rules.conditionName(condition))}</button><button type="button" data-condition-remove="${esc(condition)}" aria-label="Remove ${esc(condition)}">×</button></span>`).join('');
    const conditionOptions = Object.keys(Rules.CONDITIONS).filter(condition => !c.conditions.includes(condition)).map(condition => `<option value="${esc(condition)}">${esc(Rules.conditionName(condition))}</option>`).join('');
    const defenses = D.damageDefenseEntries(source);
    const defenseRows = [
      ['resistance', 'Resistances', defenses.resistances], ['immunity', 'Immunities', defenses.immunities],
      ['vulnerability', 'Vulnerabilities', defenses.vulnerabilities], ['conditionImmunity', 'Condition Immunities', defenses.conditionImmunities]
    ].map(([key, label, values]) => `<div class="defense-line"><b>${label}</b><div class="source-list">${values.map(entry => `<span class="source-entry"><span>${esc(entry.name)}</span><small>${esc(entry.sources.map(ruleLabel).join(' · '))}</small>${entry.sources.includes('Manual') ? `<button type="button" data-defense-remove="${key}:${esc(entry.name)}" aria-label="Remove ${esc(entry.name)}">×</button>` : ''}</span>`).join('') || '<span class="muted">—</span>'}</div></div>`).join('');
    const damageOptions = Rules.DAMAGE_TYPES.map(([key, label]) => `<option value="${esc(key)}">${esc(label)}</option>`).join('');
    const conditionImmunityOptions = Object.keys(Rules.CONDITIONS).map(key => `<option value="${esc(key)}">${esc(Rules.conditionName(key))}</option>`).join('');
    const species = Origin.species(source);
    const background = Origin.background(source);
    const feat = Origin.BACKGROUND.feats[background.feat];
    const senses = D.proficiencyLists(source).senses;
    const armor = D.armorBreakdown(source);
    const subclass = D.subclassName(source);
    const load = D.encumbrance(source);
    const hasRelics = D.subclassHasSystem('relics', source);
    const luck = window.CharacterFeats?.has('Lucky',source) ? (() => {
      const max = D.pb(source), left = Math.max(0, max - (Number(background.luckUsed) || 0));
      return section('Lucky', `<p class="muted">${esc(ruleLabel(Origin.BACKGROUND.feats.Lucky.description))}</p><div class="cool-dots">${Array.from({ length: max }, (_, i) => `<button type="button" class="cool-dot ${i < left ? 'filled' : ''}" data-luck-adjust="${i < left ? 1 : -1}"></button>`).join('')}</div>`, `<span class="eyebrow">${left}/${max}</span>`, 'luck-section');
    })() : '';

    $('#characterPage').innerHTML = `${pageIntro('CHARACTER', 'Combat overview and canonical stats')}
      ${missing.length ? `<button type="button" class="choice-warning" data-open-builder><b>Setup incomplete</b><span>${esc(missing.slice(0, 4).join(' • '))}${missing.length > 4 ? ` • +${missing.length - 4} more` : ''}</span></button>` : ''}
      <section class="section character-hero">
        <div class="hero-portrait-frame">${c.portrait ? `<img class="hero-portrait" src="${esc(c.portrait)}" alt="Portrait of ${esc(c.name || 'character')}">` : '<div class="hero-portrait placeholder">♟</div>'}<button type="button" class="hero-edit" data-open-edit aria-label="Quick edit character">✎</button></div>
        <div class="hero-copy"><div class="eyebrow">${esc(c.race || 'SPECIES')} • TREASURE HUNTER ${D.level(source)}</div><div class="hero-title-line"><h1>${esc(c.name || 'Unnamed Character')}</h1></div><p>${subclass ? `${esc(subclass)} • ` : ''}${esc(c.size || species?.size || '')}</p></div>
      </section>
      ${section('Combat', `<div class="combat-vitals">
        <button type="button" class="vital-card vital-hp" data-open-hp><span class="vital-label">HIT POINTS</span><span class="vital-value"><strong>${health.current}</strong><i>/ ${health.max}</i></span><small>${health.temp ? `+${health.temp} TEMP HP` : 'Tap for damage & healing'}</small></button>
        <button type="button" class="vital-card vital-ac" data-stat-detail="ac"><span class="vital-label">ARMOR CLASS</span><strong>${D.armorClass(source)}</strong><small>${esc(armor.label)} · View formula & edit</small></button>
      </div>${deathSavesPanel(source)}<div class="stat-grid combat-secondary">
        <button type="button" class="stat" data-stat-detail="initiative"><span>INIT</span><span class="stat-value-row"><b>${S.signed(D.initiative(source))}</b>${rollIndicator(initMode)}</span></button>
        ${statDetail('SPEED', `${D.speed(source)} ft.`, 'speed')}${statDetail('WHIP DC', D.whipRopeDC(source), 'whipDc', 'compact')}${statDetail('LOAD', `${weightNumber(load.weight)}/${weightNumber(load.limit)} lb`, 'encumbrance', `compact load-stat ${load.status !== 'normal' ? 'load-alert' : ''}`)}${statDetail('PUSH / DRAG', `${weightNumber(load.pushDragLift)} lb`, 'encumbrance', `compact load-stat ${load.status === 'over' ? 'load-alert' : ''}`)}${hasRelics ? statDetail('RELIC DC', D.relicDC(source), 'relicDc', 'compact') : ''}${stat('PB', S.signed(D.pb(source)), 'compact')}
      </div>${senses.length ? `<div class="character-senses"><b>SENSES</b>${senses.map(sense => `<span class="chip">${esc(sense)}</span>`).join('')}</div>` : ''}<div class="hero-actions rest-actions"><button class="small-btn" type="button" data-rest="short">Short Rest</button><button class="small-btn" type="button" data-rest="long">Long Rest</button><button class="small-btn ${c.inspiration ? 'primary' : ''}" type="button" data-inspiration>Inspiration</button></div>`, '', 'combat-section')}
      ${section('Cool Points', `<div class="resource-row cool-resource-row"><div><div class="cool-dots">${coolDots || '<span class="muted">Available at level 2</span>'}</div><span class="cool-die-label"><small>Cool die</small><b>${coolDice(1, source)}</b></span></div><b>${coolLeft}/${coolTotal}</b></div>`, '', 'cool-section')}
      ${luck}
      ${section('Abilities & Saves', `<div class="ability-grid">${abilityCards}</div><small class="muted top-gap">A/D is shown only when active. A forced state is locked to its condition or relic.</small>`, '', 'abilities-section')}
      ${section('Conditions', `<div class="condition-strip">${conditionChips || (c.exhaustion ? '' : '<span class="muted">No active conditions.</span>')}${exhaustionNotice(source)}</div><div class="inline-form top-gap"><select id="conditionSelect"><option value="">Add condition…</option>${conditionOptions}</select><button type="button" class="small-btn" data-condition-add>+</button></div><div class="tiny-controls top-gap"><button type="button" data-exhaustion-adjust="-1">Exhaustion −</button><button type="button" data-exhaustion-adjust="1">Exhaustion +</button></div>`, '', 'conditions-section')}
      ${section('Defenses', `${defenseRows}<div class="inline-form top-gap"><select id="defenseKind"><option value="resistance">Resistance</option><option value="immunity">Immunity</option><option value="vulnerability">Vulnerability</option><option value="conditionImmunity">Condition Immunity</option></select><select id="defenseValue">${damageOptions}</select><button type="button" class="small-btn" data-defense-add>+</button></div><template id="damageDefenseOptions">${damageOptions}</template><template id="conditionDefenseOptions">${conditionImmunityOptions}</template>`, '', 'defenses-section')}
    `;
  }

  function coreActions() {
    return [
      ['core-attack', 'Attack', 'Action', 'Make one attack with a weapon or Unarmed Strike. Extra Attack can increase the number of attacks.', true],
      ['core-grapple', 'Grapple', 'Action', 'Replace one attack with an Unarmed Strike that attempts to Grapple a creature.', true],
      ['core-shove', 'Shove', 'Action', 'Replace one attack with an Unarmed Strike that pushes a creature or knocks it Prone.', true],
      ['core-dash', 'Dash', 'Action', 'Gain extra movement equal to your Speed for the current turn.'],
      ['core-disengage', 'Disengage', 'Action', 'Your movement does not provoke Opportunity Attacks for the rest of the turn.'],
      ['core-dodge', 'Dodge', 'Action', 'Attack rolls against you have Disadvantage if you can see the attacker, and you make Dexterity saves with Advantage.'],
      ['core-help', 'Help', 'Action', 'Assist another creature with a check or attack.'],
      ['core-hide', 'Hide', 'Action', 'Make a Dexterity (Stealth) check while sufficiently obscured or behind cover.'],
      ['core-influence', 'Influence', 'Action', 'Attempt to influence another creature through roleplay and an appropriate ability check.'],
      ['core-magic', 'Magic', 'Action', 'Cast a spell, use a magic item, or activate a magical feature that requires the Magic action.'],
      ['core-ready', 'Ready', 'Action', 'Choose a trigger and prepare an Action or movement as a Reaction.'],
      ['core-search', 'Search', 'Action', 'Use Wisdom to find something concealed.'],
      ['core-study', 'Study', 'Action', 'Use Intelligence to recall or discover relevant knowledge.'],
      ['core-utilize', 'Utilize', 'Action', 'Use a nonmagical object that requires an action.']
    ].map(([id, name, action, summary, attack]) => ({ id, name, action, summary, source: 'Core', group: 'core', isAttack: !!attack }));
  }

  function allActionRecords() {
    const source = state();
    if (source.character.classKey === 'occultist' && window.CharacterOccultistUIV10) return window.CharacterOccultistUIV10.actionRecords(source);
    const records = [];
    D.weaponAttacks(source).forEach(weapon => {
      const ammunition = weapon.ammunitionType ? D.ammunitionSummaryForWeapon(weapon, source) : null;
      records.push({
        id: `weapon:${weapon.id}`, weaponId: weapon.id, name: weapon.name, action: 'Action', source: 'Weapon', group: 'weapons',
        summary: [weapon.rangeText ? `Range: ${weapon.rangeText}` : '', weapon.propertiesText ? `Properties: ${weapon.propertiesText}` : '', window.CharacterItemDescriptions.plain(weapon)].filter(Boolean).join('\n'),
        hit: S.signed(weapon.hit), damage: weapon.damage, headerDamage: weapon.headerDamage, damageType: weapon.damageType, mastery: weapon.mastery,
        masteryDescription: weapon.masteryDescription, masterySources: weapon.masterySources,
        properties:weapon.properties, raw:weapon.raw, ruleSource:weapon.source, baseSource:weapon.baseSource, firearm:weapon.firearm, effects: weapon.effects || [], attackBreakdown: weapon.attackBreakdown || [], damageBreakdown: weapon.damageBreakdown || [], ability: weapon.ability, isAttack: true,
        ammunition, rangeText: weapon.rangeText, propertiesText: weapon.propertiesText
      });
    });
    records.push(...D.itemActions(source).map(record => D.actionRoll(record, source)));
    (source.character.spells || []).forEach(spell => records.push(D.actionRoll({ ...spell, id: `spell:${spell.id}`, source: spell.source || 'Spell', group: 'spells', isAttack: !!spell.isAttack }, source)));
    if (source.character.classKey === 'treasureHunter' && D.subclassHasSystem('relics', source)) {
      for (const entry of source.classes.treasureHunter.relics || []) {
        if (!entry.prepared) continue;
        const relic = Relics.find(item => item.id === entry.relicId);
        if (!relic || relic.action === 'Passive') continue;
        records.push({
          id: `relic:${entry.instanceId}`, name: relic.name, action: relic.action, source: 'Relic', group: 'relics',
          summary: relic.fullText || relic.summary, resource: { kind: 'relic', instanceId: entry.instanceId, used: entry.used, max: D.relicMax(entry, source) },
          isAttack: /attack|útok/i.test(relic.fullText || '')
        });
      }
    }
    if (source.character.classKey === 'treasureHunter') {
      T.features.filter(feature => feature.level <= D.level(source) && feature.action !== 'Passive' && feature.action !== 'Resource' && D.featureMatchesSubclass(feature, source)).forEach(feature => records.push({
        id: feature.id, name: feature.name, action: feature.action, source: `Treasure Hunter ${feature.level}`, group: 'treasure',
        summary: feature.fullText || feature.summary, cost: Number(feature.cost) || 0, parentId: feature.parentId || FEATURE_PARENT[feature.id] || '',
        featureId: feature.id, uses: feature.uses || 0, isAttack: ATTACK_FEATURES.has(feature.id), damageBonus: featureDamageBadge(feature.id, source),
        ...featureAttackNumbers(feature.id, source)
      }));
    } else {
      const definition = D.classDefinition(source), classState = D.classState(source);
      (definition?.actions || []).filter(action => action.level <= D.level(source)).forEach(action => {
        const resource = action.resourceId ? definition.resources?.find(entry => entry.id === action.resourceId) : null;
        records.push({ ...action, source: `${definition.name} ${action.level}`, group: 'treasure', resource: resource ? { kind: 'occultist', id: resource.id, used: Number(classState.resources?.[resource.id]) || 0, max: resource.max } : null });
      });
      (definition?.spells || []).filter(spell => (!spell.requiredLevel || spell.requiredLevel <= D.level(source)) && (!spell.scienceKey || Number(classState.sciences?.[spell.scienceKey]) >= Number(spell.scienceLevel || 1))).forEach(spell => records.push({
        ...spell, id: `occult-spell:${spell.id}`, spellId: spell.id, action: spell.time, source: `${spell.science} spell`, group: 'spells',
        summary: spell.desc, damage: spell.damage || '', isAttack: /attack|save/i.test(`${spell.attack || ''} ${spell.desc || ''}`)
      }));
    }
    records.push(...D.originActions(source));
    records.push(...coreActions());
    (source.character.customActions || []).forEach(action => records.push(D.actionRoll({ ...action, group: action.group || 'custom', source: action.source || 'Custom' }, source)));
    return records;
  }

  function actionResource(record) {
    if (record.resource?.kind === 'relic' && record.resource.max) {
      const left = Math.max(0, record.resource.max - Number(record.resource.used || 0));
      return `<div class="charge-row"><span>${left}/${record.resource.max} charges</span><div>${Array.from({ length: record.resource.max }, (_, index) => `<button type="button" class="charge-dot ${index < left ? 'filled' : ''}" data-relic-use="${esc(record.resource.instanceId)}" data-delta="${index < left ? 1 : -1}"></button>`).join('')}</div></div>`;
    }
    if (record.uses) {
      const used = Number(state().classes.treasureHunter.featureUses?.[record.featureId]) || 0;
      return `<div class="charge-row"><span>${Math.max(0, record.uses - used)}/${record.uses} uses</span><button type="button" class="small-btn" data-feature-use="${esc(record.featureId)}" data-delta="${used < record.uses ? 1 : -1}">${used < record.uses ? 'Use' : 'Restore'}</button></div>`;
    }
    return '';
  }

  function weaponTags(item) {
    const values = [...D.weaponProperties(item), ...(item.mastery ? [item.mastery] : [])];
    return `<div class="weapon-tags">${[...new Set(values)].map(value => {
      const description = /^Ammunition/i.test(value) && (item.ruleSource===window.CharacterEquipment.SOURCE || item.baseSource===window.CharacterEquipment.SOURCE || D.weaponProperties(item).some(property=>/^Firearm\*?$/.test(property))) ? window.CharacterEquipment.PROPERTY_HELP.FirearmAmmunition : window.CharacterRulesHelp.property(value);
      return description ? `<details class="weapon-tag"><summary>${esc(value)}</summary><p>${esc(description)}</p></details>` : `<span class="chip">${esc(value)}</span>`;
    }).join('')}</div>`;
  }
  window.CharacterWeaponTags = weaponTags;
  function exhaustionNotice(source) {
    const level = D.exhaustion(source);
    return level ? `<button type="button" class="exhaustion-notice" data-stat-detail="exhaustion">Exhaustion ${level} · ${level >= 6 ? 'DEAD' : `D20 Tests ${S.signed(D.d20Penalty(source))} · Speed −${Rules.exhaustionSpeedPenalty(level)} ft.`}</button>` : '';
  }
  window.CharacterExhaustionNotice = exhaustionNotice;
  function deathSavesPanel(source) {
    if (Number(source.character.hp.current) > 0) return '';
    const saves = source.character.deathSaves, dead = saves.dead || D.exhaustion(source) >= 6, disabled = saves.stable || dead;
    const roll = D.deathSaveBreakdown(source);
    const dots = (key, label) => `<div class="death-save-line ${key}"><b>${label}</b><div>${[1,2,3].map(index => `<button type="button" class="death-dot ${index <= saves[key] ? 'filled' : ''}" data-death-save="${key}" data-count="${index <= saves[key] ? index - 1 : index}" aria-label="${label} ${index} of 3" aria-pressed="${index <= saves[key]}" ${disabled?'disabled':''}></button>`).join('')}</div></div>`;
    return `<section class="death-saves-panel"><div class="section-head"><h2>DEATH SAVING THROWS</h2><span class="chip ${dead?'danger':''}">${dead?'DEAD':saves.stable?'STABLE':'UNCONSCIOUS'}</span></div>${dots('successes','Successes')}${dots('failures','Failures')}<div class="death-roll-entry"><label>Natural d20<input type="number" id="deathSaveRoll" min="1" max="20" step="1" inputmode="numeric" placeholder="1–20" ${disabled?'disabled':''}></label><button type="button" class="small-btn primary" data-death-record ${disabled?'disabled':''}>Record roll</button></div><label class="check-label"><input id="hpCriticalHit" type="checkbox"> Next damage at 0 HP is a Critical Hit (2 failures)</label><div class="death-save-actions"><button type="button" class="small-btn" data-death-natural="1" ${disabled?'disabled':''}>Natural 1 · 2 failures</button><button type="button" class="small-btn primary" data-death-natural="20" ${disabled?'disabled':''}>Natural 20 · 1 HP</button><button type="button" class="small-btn" data-death-stabilize ${disabled?'disabled':''}>Stabilize</button><button type="button" class="small-btn ghost" data-history-undo>Undo</button></div><small>${roll.advantage?'Advantage · Durable. ':''}Death Save ${S.signed(roll.value)}${roll.parts.length ? ` (${roll.parts.map(([name,value])=>`${esc(name)} ${esc(value)}`).join(' · ')})` : ''}. ${roll.target > 19 ? 'Only a natural 20 succeeds.' : `Natural ${roll.target}+ succeeds.`} Natural 1: 2 failures; natural 20: regain 1 HP. Three successes: Stable. Three failures: Dead. Healing or stabilization clears both counters.</small></section>`;
  }

  function actionCard(record, depth = 0) {
    const source = state();
    const open = source.ui.openActions.includes(record.id);
    const favorite = source.ui.favoriteActions.includes(record.id);
    const roll = record.isAttack ? rollIndicator(D.effectiveRollMode('attack', record.ability || '', source)) : '';
    const hasHit = record.hit !== undefined && record.hit !== null && record.hit !== '';
    const mastery = record.mastery ? `<div class="mastery-callout"><b>MASTERY · ${esc(record.mastery)}</b><span>${nl(record.masteryDescription || Rules.MASTERY_PROPERTIES?.[record.mastery] || 'See the weapon Mastery Property.')}</span>${record.masterySources?.length ? `<small>Granted by ${esc(record.masterySources.map(ruleLabel).join(' · '))}</small>` : ''}</div>` : '';
    const effects = (record.effects || []).map(effect => `<div class="action-effect"><b>${esc(effect.name)}</b><span>${nl(effect.summary || '')}</span><small>${esc(ruleLabel(effect.source || ''))}</small></div>`).join('');
    const breakdown = record.attackBreakdown?.length ? `<details class="attack-breakdown"><summary>Attack calculation</summary><div class="formula-list">${record.attackBreakdown.map(([label, value]) => `<div class="formula-row"><span>${esc(label)}</span><b>${esc(value)}</b></div>`).join('')}</div></details>` : '';
    const fullDamage = record.damage ? `<div class="action-damage-detail"><b>DAMAGE</b><span>${esc(record.damage)}</span></div>${record.damageBreakdown?.length?`<details class="attack-breakdown"><summary>Damage calculation</summary><div class="formula-list">${record.damageBreakdown.map(([name,value])=>`<div class="formula-row"><span>${esc(name)}</span><b>${esc(value)}</b></div>`).join('')}</div></details>`:''}` : '';
    const coolButton = record.cost ? `<button type="button" class="action-cool-spend" data-action-use="${esc(record.id)}" aria-label="Spend ${record.cost} Cool Point${record.cost === 1 ? '' : 's'} for ${esc(ruleLabel(record.name))}"><b>${record.cost}</b><span>COOL</span></button>` : '';
    const ammunitionButton = record.ammunition ? `<button type="button" class="action-ammo-spend" data-action-use="${esc(record.id)}" ${record.ammunition.total > 0 ? '' : 'disabled'} aria-label="Attack with ${esc(ruleLabel(record.name))} and spend 1 ${esc(record.ammunition.type || 'ammunition')}"><b>${record.ammunition.total}</b><span>${record.ammunition.total > 0 ? 'ATTACK · −1' : 'EMPTY'}</span><small>${esc(record.ammunition.type || 'ammunition')}</small></button>` : '';
    const detailUse = !record.cost && (record.resource || record.uses) ? `<button type="button" class="small-btn primary" data-action-use="${esc(record.id)}">Use</button>` : '';
    return `<article class="row-card action-row ${open ? 'open' : ''} depth-${Math.min(depth, 3)}" data-search-anchor="action:${esc(record.id)}">
      <div class="row-main-wrap ${record.cost ? 'has-cool-cost' : ''} ${record.ammunition ? 'has-ammunition' : ''}"><button type="button" class="row-main" data-action-toggle="${esc(record.id)}"><span><span class="action-title-line"><strong>${esc(ruleLabel(record.name))}</strong>${record.damageBonus ? `<b class="damage-bonus-chip">${esc(record.damageBonus)}</b>` : ''}</span><span class="row-meta"><span class="badge ${actionFilterKey(record.action)}">${esc(actionCode(record.action))}</span><span>${esc(ruleLabel(record.source || ''))}</span>${record.ammunition ? `<span class="ammo-type-inline">AMMO · ${esc(record.ammunition.type || 'ammunition')}</span>` : ''}${record.rangeText ? `<span class="attack-range">RANGE ${esc(record.rangeText)}</span>` : ''}${record.damageType ? `<span class="attack-type">${esc(record.damageType)}</span>` : ''}${record.mastery ? `<span class="mastery-inline">MASTERY · ${esc(record.mastery)}</span>` : ''}</span></span><span class="action-numbers">${hasHit ? `<b>HIT ${esc(record.hit)}</b>` : ''}${record.damage ? `<b>DMG ${esc(record.headerDamage || compactDamage(record.damage))}</b>` : ''}${roll}<i>›</i></span></button>${coolButton}${ammunitionButton}<button type="button" class="favorite ${favorite ? 'on' : ''}" data-action-favorite="${esc(record.id)}" aria-label="Favorite">★</button></div>
      <div class="row-detail">${record.featureId?featureWeaponPicker(record.featureId,source)+featureFactsHtml(T.features.find(feature=>feature.id===record.featureId)||record,source):''}${record.weaponId ? weaponTags(record) : ''}${mastery}${effects}${fullDamage}${record.summary ? `<div class="action-summary">${rulesText(record.summary, source)}</div>` : (!mastery && !effects ? 'No additional rules text.' : '')}${breakdown}${actionResource(record)}<div class="detail-actions">${detailUse}${record.custom ? `<button type="button" class="small-btn danger" data-custom-action-remove="${esc(record.id)}">Delete</button>` : ''}</div></div>
    </article>`;
  }

  function renderActionTree(records) {
    const byParent = new Map();
    records.forEach(record => {
      const parent = records.some(item => item.id === record.parentId) ? record.parentId : '';
      if (!byParent.has(parent)) byParent.set(parent, []);
      byParent.get(parent).push(record);
    });
    const render = (parent, depth) => (byParent.get(parent) || []).map(record => `${actionCard(record, depth)}${render(record.id, depth + 1)}`).join('');
    return render('', 0);
  }

  function actionMatchesFilter(record, filter) {
    if (filter === 'all') return true;
    if (filter === 'attack') return !!record.isAttack;
    if (filter === 'other') return !['action', 'bonus', 'reaction'].includes(actionFilterKey(record.action));
    return actionFilterKey(record.action) === filter;
  }

  function filteredActionRecords(records, filter) {
    if (filter === 'all') return records;
    const included = new Set(records.filter(record => actionMatchesFilter(record, filter)).map(record => record.id));
    let added = true;
    while (added) {
      added = false;
      for (const record of records) {
        if (!included.has(record.id) && included.has(record.parentId)) { included.add(record.id); added = true; }
      }
    }
    return records.filter(record => included.has(record.id));
  }

  function renderTacticsDialog() {
    const source = state();
    const context = source.ui.tactics || { range: 'near', enemies: 'single', goal: 'damage' };
    const recommendations = D.tacticalRecommendations(allActionRecords(), context, source);
    const options = (values, selected) => values.map(([value, label]) => `<option value="${value}" ${selected === value ? 'selected' : ''}>${label}</option>`).join('');
    $('#tacticsBody').innerHTML = `<div class="tactics-context">
      <label>Distance<select data-tactics-field="range">${options([['engaged', 'Engaged'], ['near', 'Near'], ['far', 'Far']], context.range)}</select></label>
      <label>Enemies<select data-tactics-field="enemies">${options([['single', 'One target'], ['group', 'Group']], context.enemies)}</select></label>
      <label>Goal<select data-tactics-field="goal">${options([['damage', 'Damage'], ['control', 'Control'], ['defence', 'Defence'], ['escape', 'Escape']], context.goal)}</select></label>
    </div><div class="tactics-results">${recommendations.map((entry, index) => `<button type="button" class="tactic-result" data-tactic-action="${esc(entry.record.id)}"><i>${index + 1}</i><span><b>${esc(ruleLabel(entry.record.name))}</b><small>${esc(entry.reasons.join(' · ') || 'Available option')}</small></span><em>${esc(actionCode(entry.record.action))}</em></button>`).join('') || '<div class="empty">No usable action matches this situation.</div>'}</div><p class="tactics-note">Suggestions use your current HP, Conditions, Cool, ammunition and available actions. They are guidance, not an automatic rules decision.</p>`;
  }

  function openTactics() { renderTacticsDialog(); showDialog('#tacticsDialog'); }

  function renderActions() {
    const source = state();
    const allRecords = allActionRecords();
    const selectedFilter = source.ui.actionFilter || 'all';
    const records = filteredActionRecords(allRecords, selectedFilter);
    const favoriteIds = source.ui.favoriteActions;
    const coolTotal = T.coolTotal(D.level(source));
    const coolUsed = Math.min(coolTotal, Number(source.classes.treasureHunter.coolUsed) || 0);
    const coolLeft = Math.max(0, coolTotal - coolUsed);
    const coolDots = Array.from({ length: coolTotal }, (_, index) => `<button type="button" class="cool-dot ${index < coolLeft ? 'filled' : ''}" data-cool-adjust="${index < coolLeft ? 1 : -1}" aria-label="${index < coolLeft ? 'Spend' : 'Restore'} Cool Point"></button>`).join('');
    const filterDefinitions = [
      ['all', 'ALL'], ['attack', 'ATTACKS'], ['action', 'ACTIONS'], ['bonus', 'BONUS'], ['reaction', 'REACTIONS'], ['other', 'OTHER']
    ];
    const filters = filterDefinitions.map(([key, label]) => {
      const count = allRecords.filter(record => actionMatchesFilter(record, key)).length;
      return `<button type="button" class="filter-btn ${selectedFilter === key ? 'active' : ''}" data-action-filter="${key}">${label}<small>${count}</small></button>`;
    }).join('');
    const groups = [
      ['favorites', 'Favorites'], ['weapons', 'Weapons'], ['spells', 'Spells'], ['relics', 'Relics'],
      ['treasure', 'Treasure Hunter'], ['core', 'Core'], ['custom', 'Custom']
    ];
    let body = '';
    for (const [key, label] of groups) {
      const groupRecords = key === 'favorites' ? records.filter(record => favoriteIds.includes(record.id)) : records.filter(record => record.group === key);
      if (!groupRecords.length && (key !== 'custom' || selectedFilter !== 'all')) continue;
      body += `<section class="action-group"><h3>${esc(label)}</h3><div class="list">${groupRecords.length ? renderActionTree(groupRecords) : '<div class="empty">No custom actions yet.</div>'}</div>${key === 'custom' ? '<button type="button" class="small-btn primary top-gap" data-new-action>+ Custom Action</button>' : ''}</section>`;
    }
    $('#actionsPage').innerHTML = `${pageIntro('ACTIONS', 'Fast gameplay actions')}<div class="actions-resource-bar"><span><small>COOL POINTS</small><b>${coolLeft}/${coolTotal}</b></span><div class="cool-dots">${coolDots || '<span class="muted">Unlocks at level 2</span>'}</div><span class="cool-die-label"><small>Cool die</small><b>${coolDice(1, source)}</b></span><button type="button" class="tactics-open" data-tactics-open aria-label="Next Move tactical suggestions" title="Next Move"><span>✦</span></button></div>${exhaustionNotice(source)}<div class="action-filter-bar" aria-label="Filter actions">${filters}</div><div class="action-groups">${body || '<div class="empty">No actions match this filter.</div>'}</div>`;
  }

  function renderSkills() {
    const source = state();
    const rows = Object.entries(D.SKILLS).filter(([name]) => name !== 'MagBlock' || (source.character.classKey === 'occultist' && D.level(source) >= 6)).map(([name, ability]) => {
      const status = D.skillStatus(name, source);
      const mode = D.effectiveRollMode('skill', name, source);
      const situational = D.situationalRollHints('skill', name, source);
      return `<div class="skill-row"><button type="button" class="prof-dot ${status === 2 ? 'expert' : status === 1 ? 'prof' : ''}" data-skill-edit="${esc(name)}" aria-label="Edit ${esc(name)} proficiency">${status === 2 ? '◆' : status === 1 ? '●' : '○'}</button><button type="button" class="skill-name" data-stat-detail="skill:${esc(name)}">${esc(name)}</button><span class="skill-ability">${ability}</span><span class="skill-mod">${S.signed(D.skillMod(name, source))}</span><span class="skill-roll-hints">${situationalIndicator(situational)}${rollIndicator(mode)}</span></div>`;
    }).join('');
    const entries = D.proficiencyEntries(source);
    const details = (label, values) => `<details class="proficiency"><summary>${esc(label)} <small>${values.length}</small></summary><div class="prof-body source-list">${values.map(entry => `<span class="source-entry"><span>${esc(ruleLabel(entry.name))}</span>${entry.description ? `<p>${nl(entry.description)}</p>` : ''}<small>${esc(entry.sources.map(ruleLabel).join(' · ') || 'Manual')}</small></span>`).join('') || '<span class="muted">—</span>'}</div></details>`;
    $('#skillsPage').innerHTML = `${pageIntro('SKILLS', 'Rolls, training and grant sources')}${section('Skills', rows, '', 'skills-list-section')}${section('Proficiencies & Masteries', `${details('Armor', entries.armor)}${details('Weapons', entries.weapons)}${details('Masteries', entries.masteries)}${details('Tools', entries.tools)}${details('Vehicles', entries.vehicles)}${details('Languages', entries.languages)}${details('Senses', entries.senses)}<button type="button" class="small-btn primary top-gap" data-open-builder>Edit proficiencies & masteries</button>`, '', 'proficiencies-section')}`;
  }

  function choiceOptions(definition, selected, source, allSelections = [], index = 0) {
    const option = value => `<option value="${esc(value)}" ${value === selected ? 'selected' : ''} ${definition.unique && allSelections.some((choice, choiceIndex) => choiceIndex !== index && choice === value) ? 'disabled' : ''}>${esc(ruleLabel(value))}</option>`;
    if (definition.type === 'select') return (definition.options || T[definition.source] || []).map(option).join('');
    if (definition.type === 'skill') return Object.keys(D.SKILLS).filter(name => D.skillStatus(name, source) > 0).map(option).join('');
    if (definition.type === 'weapon') {
      const weapons = [...new Set([...D.weaponAttacks(source, { includeUnequipped: true }).map(weapon => weapon.name), 'Club', 'Dagger', 'Handaxe', 'Javelin', 'Mace', 'Quarterstaff', 'Spear', 'Light Crossbow', 'Shortbow', 'Sling', 'Rapier', 'Scimitar', 'Shortsword', 'Whip', 'Hand Crossbow', 'Heavy Crossbow', 'Longbow', 'Pistol', 'Musket', 'Revolver', 'Rifle', 'Shotgun'])];
      return weapons.map(option).join('');
    }
    return '';
  }

  function featureChoices(feature, source) {
    const definitions = T.choiceDefinitions?.[feature.id] || [];
    const selectedChoices = source.classes.treasureHunter.choices;
    if (!definitions.length) return '';
    return `<div class="feature-choices"><div class="eyebrow">REQUIRED CHOICES</div>${definitions.map(definition => {
      const raw = selectedChoices[definition.key];
      const values = Array.isArray(raw) ? raw : [raw || ''];
      if (/^(?:feat\d+|epicBoon19)$/.test(definition.key)) {
        const record=window.CharacterFeats?.records(source).find(e=>e.level===feature.level);
        return `<div class="choice-field choice-summary"><b>${esc(definition.label)}</b><span>${esc(record?.name || values.filter(Boolean).join(' · ') || 'Not recorded')}</span><small>${record ? 'Applied to your stats. Saved with Level Up.' : 'Legacy choice retained. Ability Scores have not been changed automatically.'}</small></div>`;
      }
      if (BUILDER_MANAGED_CHOICES.has(definition.key)) {
        const chosen = values.filter(Boolean);
        const labels = definition.key === 'weaponMasteries' ? chosen.map(weaponChoiceLabel) : chosen;
        return `<div class="choice-field choice-summary"><b>${esc(ruleLabel(definition.label))}</b><span>${labels.length ? esc(labels.map(ruleLabel).join(' · ')) : 'Not chosen'}</span><small>Canonical selection in Character Builder</small><button type="button" class="small-btn" data-open-builder>Edit selection</button></div>`;
      }
      return `<div class="choice-field"><b>${esc(ruleLabel(definition.label))}</b>${Array.from({ length: definition.count }, (_, index) => {
        const selected = values[index] || '';
        if (['select', 'skill', 'weapon'].includes(definition.type)) return `<select data-feature-choice="${esc(definition.key)}" data-choice-index="${index}"><option value="">Choose…</option>${choiceOptions(definition, selected, source, values, index)}</select>`;
        return `<input data-feature-choice="${esc(definition.key)}" data-choice-index="${index}" value="${esc(selected)}" placeholder="${esc(definition.placeholder || '')}">`;
      }).join('')}</div>`;
    }).join('')}</div>`;
  }

  function featureChoiceIncomplete(feature, source) {
    return (T.choiceDefinitions?.[feature.id] || []).some(definition => {
      const raw = source.classes.treasureHunter.choices[definition.key];
      const values = Array.isArray(raw) ? raw.filter(Boolean) : raw ? [raw] : [];
      return values.length < definition.count || (definition.key === 'subclass' && !source.classes.treasureHunter.choices.subclassConfirmed) || (definition.unique && new Set(values).size !== values.length);
    });
  }

  const FeatureLibrary = window.CharacterFeatureLibrary;
  const ruleLabel = value => window.CharacterRulesHelp.text(value);
  function featureFactsHtml(feature, source, family = null) {
    const facts=FeatureLibrary.facts(feature,source), values=new Set(facts.map(fact=>fact.value));
    const related=(family?.members || []).filter(member=>member.id!==feature.id).sort((a,b)=>Number(source.ui.favoriteFeatures.includes(b.id))-Number(source.ui.favoriteFeatures.includes(a.id)));
    for(const member of related) { if(facts.length>=4)break; for(const fact of FeatureLibrary.facts(member,source))if(facts.length<4&&!values.has(fact.value)){facts.push(fact);values.add(fact.value);} }
    return `<div class="feature-facts">${facts.map(fact=>`<span><small>${esc(fact.label)}</small><b>${esc(fact.value)}</b></span>`).join('')}</div>`;
  }
  function featureCard(feature, depth = 0, children = '', family = null) {
    const source = state(), members=family?.members || [feature];
    const open = FeatureLibrary.isOpen(feature.id,source);
    const favorite = source.ui.favoriteFeatures.includes(feature.id);
    const choiceMissing = source.character.classKey==='treasureHunter' && members.some(member=>member.level<=D.level(source)&&featureChoiceIncomplete(member,source));
    const subclassFeature = D.featureSubclassDefinition(feature);
    const actions=[...new Set(members.map(member=>member.action).filter(action=>!['Passive','Resource'].includes(action)))];
    const action=feature.id==='occult-spellcasting'?'SPELLCASTING':actions.length?actions.map(value=>value==='Other'?'TRIGGERED':value==='Free'?'NO ACTION':actionCode(value)).join(' / '):feature.action==='Resource'?'RESOURCE':'PASSIVE';
    const resourceIds={'third-eye':'thirdEye','chakra-tuning':'chakra','magic-block':'magBlock','life-transfer':'lifeTransfer'};
    const resourceId=source.character.classKey==='occultist'?resourceIds[feature.id]:null;
    const used=resourceId?Number(source.classes.occultist.resources[resourceId]||0):Number(source.classes.treasureHunter.featureUses?.[feature.id]||0);
    const remaining=Math.max(0,Number(feature.uses||0)-used);
    const use=feature.uses&&feature.level<=D.level(source)?`<div class="charge-row"><span>${remaining}/${feature.uses} uses · ${feature.recovery==='SR'?'Short Rest':feature.recovery==='HOUR'?'1 hour':'Long Rest'}</span><button type="button" class="small-btn" ${resourceId?`data-occult-resource="${resourceId}"`:`data-feature-use="${esc(feature.id)}" data-delta="${remaining?1:-1}"`} ${resourceId&&!remaining?'disabled':''}>${remaining?'Use':'Restore'}</button></div>`:'';
    return `<article class="row-card feature-card ${open?'open':''} depth-${Math.min(depth,3)} ${feature.level>D.level(source)?'locked':''} ${choiceMissing?'choice-missing':''}" data-search-anchor="feature:${esc(feature.id)}" data-feature-family="${family?esc(feature.id):''}">
      <div class="row-main-wrap"><button type="button" class="row-main" data-feature-toggle="${esc(feature.id)}" aria-expanded="${open}"><span><strong>${esc(ruleLabel(feature.name))}</strong><span class="row-meta"><span>Level ${feature.level}</span>${subclassFeature?`<span>${esc(ruleLabel(subclassFeature.name))}</span>`:''}${feature.kind==='origin'?'<span>Origin</span>':''}<span class="badge">${esc(action)}</span>${family&&members.length>1?`<span>${members.length-1} related rules</span>`:''}${choiceMissing?'<span class="feature-choice-alert">Choice needed</span>':''}</span></span><span aria-hidden="true">${open?'⌄':'›'}</span></button><button type="button" class="favorite ${favorite?'on':''}" data-feature-favorite="${esc(feature.id)}" aria-label="Favorite ${esc(ruleLabel(feature.name))}" aria-pressed="${favorite}">★</button></div>
      ${feature.level<=D.level(source)?featureFactsHtml(feature,source,family):''}
      <div class="row-detail">${feature.level<=D.level(source)?featureWeaponPicker(feature.id,source):''}${feature.kind==='feat'&&feature.sourceURL?'<small>Rules summary</small>':''}${rulesText(feature.fullText||feature.summary,source)}${feature.sourceURL?`<a class="feat-source-link" href="${esc(feature.sourceURL)}" target="_blank" rel="noopener noreferrer">Full rules · PHB 2024</a>`:''}${source.character.classKey==='treasureHunter'&&feature.level<=D.level(source)?featureChoices(feature,source):''}${use}${children?`<div class="feature-related"><h3>Related rules and upgrades</h3>${children}</div>`:''}</div>
    </article>`;
  }

  function renderFeatureTree(groups) {
    return groups.map(group=>{
      const children=group.members.filter(member=>member.id!==group.root.id);
      const ids=new Set(children.map(member=>member.id)), byParent=new Map();
      for(const child of children) {
        const parent=FeatureLibrary.parentOf(child), key=ids.has(parent)?parent:group.root.id;
        if(!byParent.has(key))byParent.set(key,[]);
        byParent.get(key).push(child);
      }
      const render=(id,depth)=>(byParent.get(id)||[]).map(child=>featureCard(child,depth,render(child.id,depth+1))).join('');
      return featureCard(group.root,0,render(group.root.id,1),group);
    }).join('');
  }

  function renderFeatureProgression(groups,source) {
    const current=D.level(source),owned=groups.filter(group=>group.root.level<=current),levels=new Map();
    // Acquired upgrades stay inside their family. Future upgrades must remain
    // independent, even when their parent is already owned.
    for(const group of groups.filter(group=>group.root.level>current)){
      const level=group.root.level;if(!levels.has(level))levels.set(level,[]);levels.get(level).push(group);
    }
    const ownedCount=owned.reduce((count,group)=>count+group.members.length,0);
    const acquired=owned.length?`<section class="section feature-acquired-section" data-acquired-features><div class="section-head"><h2>Acquired · Level ${current}</h2><span class="eyebrow">${owned.length} GROUPS · ${ownedCount} RULES</span></div><div class="list feature-tree">${renderFeatureTree([...owned].sort((a,b)=>Number(b.favorite)-Number(a.favorite)))}</div></section>`:'';
    const upcoming=[...levels].sort(([a],[b])=>a-b).map(([level,entries])=>`<section class="section feature-level-section upcoming" data-progression-level="${level}"><div class="section-head"><h2>Level ${level}</h2><span class="eyebrow">UPCOMING · ${entries.length} ${entries.length===1?'FEATURE':'FEATURES'}</span></div><div class="list feature-tree">${renderFeatureTree(entries)}</div></section>`).join('');
    return acquired+upcoming;
  }

  function renderFeatures() {
    const source=state(), progression=source.ui.featureView==='progression';
    const missing=[...Origin.originIncomplete(source),...D.choiceRequirements(source)];
    const groups=FeatureLibrary.families(source,{progression,query:source.ui.featureSearch || '',filter:source.ui.featureFilter});
    const narrow=!!String(source.ui.featureSearch || '').trim() || source.ui.featureFilter!=='all' || progression;
    const pinned=groups.filter(group=>group.favorite), active=groups.filter(group=>group.active&&!group.favorite),passive=groups.filter(group=>!group.active&&!group.favorite);
    const max=D.classDefinition(source)?.maxLevel || 20;
    const filters=[['all','All rules'],['active','Active abilities'],['passive','Passive & setup'],['favorites','Starred'],...(source.character.classKey==='treasureHunter'?[['subclass','Subclass']]:[])].map(([key,label])=>`<option value="${key}" ${source.ui.featureFilter===key?'selected':''}>${label}</option>`).join('');
    const body=progression?renderFeatureProgression(groups,source):narrow?renderFeatureTree(groups):`${pinned.length?section('Starred',`<div class="list feature-tree">${renderFeatureTree(pinned)}</div>`):''}${active.length?section('Active abilities',`<div class="list feature-tree">${renderFeatureTree(active)}</div>`,`<span class="eyebrow">${active.length} CARDS</span>`):''}${passive.length?`<details class="section feature-passive-section" ${source.ui.featurePassiveOpen?'open':''}><summary><strong>Passive & setup</strong><span>${passive.length} cards · expand to browse</span></summary><div class="list feature-tree">${renderFeatureTree(passive)}</div></details>`:''}`;
    $('#featuresPage').innerHTML=`${pageIntro('FEATURES',progression?`Acquired abilities grouped · Upcoming features by level`:'Your abilities, grouped with their upgrades')}<button type="button" class="small-btn" data-rule-browse="feature">Browse class rules</button>
      ${missing.length?`<div class="choice-warning feature-setup-notice"><b>${missing.length} setup choices need attention</b><button type="button" class="small-btn" data-open-builder>Open Builder</button></div>`:''}
      <section class="section feature-library"><input id="featureSearch" class="search-inline" aria-label="Search features" value="${esc(source.ui.featureSearch || '')}" placeholder="Search English or original names…"><div class="feature-toolbar"><select id="featureFilter" aria-label="Filter features">${filters}</select><div class="view-switch"><button type="button" class="filter-btn ${!progression?'active':''}" data-feature-view="available">OVERVIEW</button><button type="button" class="filter-btn ${progression?'active':''}" data-feature-view="progression">LEVELS 1–${max}</button></div></div></section>
      <div class="features-list-section">${body||'<div class="empty">No features match these filters.</div>'}</div>`;
  }
  window.CharacterFeatureUI={render:renderFeatures};

  function renderRelics() {
    const source = state();
    if (source.character.classKey !== 'treasureHunter') { $('#relicsPage').innerHTML = ''; return; }
    if (!D.subclassHasSystem('relics', source)) {
      $('#relicsPage').innerHTML = '';
      return;
    }
    const level = D.level(source);
    const subclass = D.subclassName(source);
    const limits = subclass ? T.relicLimit(level) : [0, 0, 0];
    const entries = source.classes.treasureHunter.relics.map(entry => ({ entry, definition: Relics.find(relic => relic.id === entry.relicId) })).filter(item => item.definition);
    entries.sort((a, b) => Number(b.entry.prepared) - Number(a.entry.prepared) || a.definition.level - b.definition.level || a.definition.name.localeCompare(b.definition.name));
    const prepared = entries.filter(item => item.entry.prepared).length;
    const reserve = entries.length - prepared;
    const openIds = source.ui.openRelics;
    const cards = entries.map(({ entry, definition }) => {
      const open = openIds.includes(entry.instanceId);
      const max = D.relicMax(entry, source);
      const left = Math.max(0, max - Number(entry.used || 0));
      const charges = max ? `<div class="charge-row"><span>${left}/${max} charges</span><div>${Array.from({ length: max }, (_, index) => `<button type="button" class="charge-dot ${index < left ? 'filled' : ''}" data-relic-use="${esc(entry.instanceId)}" data-delta="${index < left ? 1 : -1}" aria-label="${index < left ? 'Use' : 'Restore'} charge"></button>`).join('')}</div></div>` : '';
      const resistanceChoice = definition.choice === 'damageResistance' ? `<label>Chosen resistance<select data-relic-choice="${esc(entry.instanceId)}" data-choice-key="selectedDamageType"><option value="">Choose damage type…</option>${Rules.DAMAGE_TYPES.filter(([key]) => !['Bludgeoning', 'Piercing', 'Slashing', 'Force', 'Radiant'].includes(key)).map(([key, label]) => `<option value="${key}" ${entry.selectedDamageType === key ? 'selected' : ''}>${esc(label)}</option>`).join('')}</select></label>` : '';
      return `<article class="relic-card ${entry.prepared ? 'prepared' : ''} ${open ? 'open' : ''}" data-search-anchor="relic:${esc(entry.instanceId)}">
        <div class="relic-top"><button type="button" class="relic-title" data-relic-toggle="${esc(entry.instanceId)}"><span><small>${entry.prepared ? 'PREPARED' : 'RESERVE'} • LEVEL ${definition.level}</small><b>${esc(ruleLabel(definition.name))}</b></span><i>›</i></button><button type="button" class="small-btn ${entry.prepared ? 'primary' : ''}" data-relic-prepare="${esc(entry.instanceId)}">${entry.prepared ? 'Prepared' : 'Prepare'}</button></div>
        ${charges}<div class="relic-detail">${featureFactsHtml(definition,source)}${rulesText(definition.fullText || definition.summary,source)}${resistanceChoice}<div class="detail-actions"><button type="button" class="small-btn danger" data-relic-remove="${esc(entry.instanceId)}">Remove from collection</button></div></div>
      </article>`;
    }).join('') || '<div class="empty">No relics in the collection.</div>';
    const available = Relics.filter(relic => relic.level <= level && !entries.some(item => item.definition.id === relic.id)).sort((a, b) => a.level - b.level || a.name.localeCompare(b.name));
    const options = available.map(relic => `<option value="${esc(relic.id)}">${esc(ruleLabel(relic.name))} • level ${relic.level}</option>`).join('');
    $('#relicsPage').innerHTML = `${pageIntro('RELICS', subclass ? `${subclass} collection and shared charges` : 'Subclass collection unlocks at level 3')}
      ${section('Capacity', `<div class="stat-grid">${stat('PREP', `${prepared}/${limits[0]}`, 'compact')}${stat('RESERVE', `${reserve}/${limits[1]}`, 'compact')}${stat('TOTAL', `${entries.length}/${limits[2]}`, 'compact')}${stat('RELIC DC', D.relicDC(source), 'compact')}</div>`, '', 'relic-capacity-section')}
      ${section('Collection', `<div class="inline-form"><select id="relicSelect" ${entries.length >= limits[2] ? 'disabled' : ''}><option value="">Add relic…</option>${options}</select><button type="button" class="small-btn" data-relic-add ${entries.length >= limits[2] ? 'disabled' : ''}>+</button></div><button type="button" class="small-btn top-gap" data-rule-browse="relic">Browse relics & rules</button><div class="relic-grid top-gap">${cards}</div>`, '', 'relic-collection-section')}
    `;
  }

  function itemLocationOptions(selected) {
    return Object.entries(LOCATION_LABELS).map(([key, label]) => `<option value="${key}" ${key === selected ? 'selected' : ''}>${esc(label)}</option>`).join('');
  }

  function allGearItems(source = state()) {
    return [
      ...(source.character.gear.weapons || []).map(item => ({ item, collection: 'weapons' })),
      ...(source.character.gear.armor || []).map(item => ({ item, collection: 'armor' })),
      ...(source.character.gear.inventory || []).map(item => ({ item, collection: 'inventory' }))
    ];
  }

  function gearContext(source = state()) {
    const records = allGearItems(source);
    const byId = new Map(records.map(record => [record.item.id, record]));
    const containers = records.map(record => record.item).filter(item => item.isContainer);
    return { records, byId, containers };
  }

  function canStoreIn(itemId, containerId, context) {
    let cursor = context.byId.get(containerId)?.item;
    if (!cursor?.isContainer || cursor.id === itemId) return false;
    const visited = new Set([itemId]);
    while (cursor?.containerId) {
      if (visited.has(cursor.containerId)) return false;
      visited.add(cursor.containerId);
      cursor = context.byId.get(cursor.containerId)?.item;
    }
    return true;
  }

  function itemContainerOptions(item, context) {
    const containers = context.containers.filter(container => canStoreIn(item.id, container.id, context)).map(container => `<option value="${esc(container.id)}" ${item.containerId === container.id ? 'selected' : ''}>${esc(container.name)}</option>`).join('');
    return `<option value="" ${!item.containerId ? 'selected' : ''}>No container</option>${containers}`;
  }

  function effectiveItemLocation(item, context) {
    const visited = new Set([item.id]);
    let cursor = item;
    while (cursor.containerId && !visited.has(cursor.containerId)) {
      visited.add(cursor.containerId);
      cursor = context.byId.get(cursor.containerId)?.item || cursor;
      if (!cursor.containerId) break;
    }
    return cursor.location || item.location || 'carried';
  }

  function renderGearItem(record, context, depth = 0) {
    const source = state();
    const item = record.item;
    const open = source.ui.openItems.includes(item.id);
    const parent = context.byId.get(item.containerId)?.item;
    const equipped = D.isItemEquipped(item);
    const active = D.isItemActive(item);
    const effectiveLocation = effectiveItemLocation(item, context);
    const stackWeight = D.itemStackWeight(item);
    const ammunitionCount = D.ammunitionCount(item);
    const containerLoad = item.isContainer ? D.containerLoad(item.id, source) : null;
    const consumable = D.isConsumable(item);
    const keyStats = D.itemKeyStats(item);
    const locationText = parent ? `In ${parent.name} · ${LOCATION_LABELS[effectiveLocation] || effectiveLocation}` : LOCATION_LABELS[effectiveLocation] || effectiveLocation;
    const fields = Catalog ? Catalog.displayFields(item).filter(([label])=>!(label==='Damage' && item.damage || label==='Mastery' && item.mastery)).map(([label, value]) => `<div class="formula-row"><span>${esc(label)}</span><span>${esc(value)}</span></div>`).join('') : '';
    const mechanicRows = [
      [item.damage ? 'Damage' : '', [item.damage, item.damageType].filter(Boolean).join(' ')],
      [item.mastery ? 'Mastery' : '', item.mastery],
      [item.armorBase != null ? 'Armor formula' : '', item.armorBase != null ? `${item.armorBase}${item.armorDex === 'none' ? '' : item.armorDex === 'capped' ? ` + DEX (max ${item.armorDexCap ?? 2})` : ' + DEX'}` : ''],
      [Number(item.acBonus) ? 'AC bonus' : '', Number(item.acBonus) ? S.signed(item.acBonus) : ''],
      [Number(item.speedBonus) ? 'Speed bonus' : '', Number(item.speedBonus) ? `${S.signed(item.speedBonus)} ft.` : ''],
      [Number(item.initiativeBonus) ? 'Initiative bonus' : '', Number(item.initiativeBonus) ? S.signed(item.initiativeBonus) : ''],
      [Number(item.attackBonus) ? 'Attack bonus' : '', Number(item.attackBonus) ? S.signed(item.attackBonus) : ''],
      [Number(item.damageBonus) ? 'Damage bonus' : '', Number(item.damageBonus) ? S.signed(item.damageBonus) : ''],
      [item.resistance ? 'Resistance' : '', item.resistance], [item.immunity ? 'Immunity' : '', item.immunity],
      [item.vulnerability ? 'Vulnerability' : '', item.vulnerability], [item.conditionImmunity ? 'Condition immunity' : '', item.conditionImmunity],
      [item.actionName ? 'Action' : '', item.actionName ? `${item.actionName}${item.actionType ? ` · ${item.actionType}` : ''}` : '']
    ].filter(([label, value]) => label && value).map(([label, value]) => `<div class="formula-row"><span>${esc(label)}</span><b>${esc(value)}</b></div>`).join('');
    const status = active ? '<span class="item-active">ACTIVE</span>' : equipped && item.attunement ? '<span class="item-warning">ATTUNEMENT NEEDED</span>' : equipped ? '<span class="item-active">EQUIPPED</span>' : '';
    const activationNote = equipped && item.attunement && !item.isAttuned ? '<div class="item-activation-warning">Equipped, but its stats and actions stay inactive until attuned.</div>' : '';
    const weightNote = item.weightEstimated && item.weightNote ? `<div class="item-estimate-note"><b>Estimated weight</b><span>${esc(item.weightNote)} Edit it if this version of the item differs.</span></div>` : '';
    const equipButton = !item.isContainer ? `<button type="button" class="small-btn item-equip ${equipped ? 'primary' : ''}" data-item-equip="${esc(item.id)}">${equipped ? 'Unequip' : 'Equip'}</button>` : '';
    const useButton = consumable ? `<button type="button" class="small-btn consumable-use ${item.quantity > 0 ? 'primary' : ''}" data-consumable-use="${esc(item.id)}" ${item.quantity > 0 ? '' : 'disabled'}>USE · ${Math.max(0, Number(item.quantity) || 0)}</button>` : '';
    const capacity = containerLoad ? `<div class="container-capacity ${containerLoad.over ? 'over' : ''}"><span><b>CONTENTS</b><small>${weightLabel(containerLoad.weight)}${containerLoad.unknown ? ` + ${containerLoad.unknown} unknown` : ''}</small></span>${containerLoad.capacity != null ? `<span><b>CAPACITY</b><small>${weightLabel(containerLoad.capacity)}</small></span><i style="--fill:${Math.min(100, containerLoad.capacity ? containerLoad.weight / containerLoad.capacity * 100 : 0)}%"></i>` : `<span><b>CAPACITY</b><small>${esc(item.capacity || 'Not set')}</small></span>`}</div>` : '';
    const children = (context.children.get(item.id) || []).map(child => renderGearItem(child, context, depth + 1)).join('');
    return `<div class="gear-node depth-${Math.min(depth, 4)}"><article class="gear-card ${open ? 'open' : ''} ${equipped ? 'equipped' : ''} ${active ? 'active' : ''} ${item.isContainer ? 'container' : ''}" data-search-anchor="item:${esc(item.id)}">
      <div class="gear-heading"><button type="button" class="row-main" data-item-toggle="${esc(item.id)}"><span><span class="item-title-line"><strong>${esc(item.name)}</strong>${keyStats.length ? `<span class="item-key-stats">${keyStats.map(value => `<b>${esc(value)}</b>`).join('')}</span>` : ''}</span><span class="row-meta"><span>${esc(locationText)}</span>${status}${item.isContainer ? `<span class="container-chip ${containerLoad?.over ? 'over' : ''}">CONTAINER · ${(context.children.get(item.id) || []).length} items${containerLoad?.capacity != null ? ` · ${weightNumber(containerLoad.weight)}/${weightNumber(containerLoad.capacity)} lb` : ''}</span>` : ''}${ammunitionCount != null ? `<span class="ammo-count-chip">AMMO ${ammunitionCount}</span>` : consumable ? `<span class="consumable-chip">USES ${Math.max(0, Number(item.quantity) || 0)}</span>` : item.quantity > 1 ? `<span>×${item.quantity}</span>` : ''}<span class="item-weight" title="${esc(item.weightNote || '')}">${item.weightEstimated ? '~' : ''}${esc(weightLabel(stackWeight))}</span>${item.rarityLabel || item.rarity ? `<span>${esc(item.rarityLabel || item.rarity)}</span>` : ''}</span></span><span>›</span></button>${useButton}${equipButton}</div>
      <div class="inventory-detail">${itemDescriptionHtml(item)}${activationNote}${weightNote}${capacity}${D.isWeapon(item) ? `<div class="weapon-overview"><b>RANGE ${esc(D.weaponRange(item))}</b><b>${esc(item.damageType || item.raw?.damage?.damage_type?.name || 'Damage type not specified')}</b></div>${weaponTags(item)}` : ''}<div class="form-grid two"><label>Location<select data-item-field="location" data-item-id="${esc(item.id)}">${itemLocationOptions(item.location)}</select></label>${ammunitionCount != null ? `<label>Bullets / rounds<input type="number" min="0" value="${ammunitionCount}" data-item-field="ammunitionCount" data-item-id="${esc(item.id)}"></label>` : `<label>Quantity<input type="number" min="${consumable ? 0 : 1}" value="${consumable ? Math.max(0, Number(item.quantity) || 0) : item.quantity || 1}" data-item-field="quantity" data-item-id="${esc(item.id)}"></label>`}<label>Stored in<select data-item-field="containerId" data-item-id="${esc(item.id)}">${itemContainerOptions(item, context)}</select></label><label class="check-label"><input type="checkbox" data-item-field="isContainer" data-item-id="${esc(item.id)}" ${item.isContainer ? 'checked' : ''}> Use as container</label>${item.attunement ? `<label class="check-label"><input type="checkbox" data-item-field="isAttuned" data-item-id="${esc(item.id)}" ${item.isAttuned ? 'checked' : ''}> Attuned</label>` : ''}</div>${fields || mechanicRows ? `<div class="formula-list">${fields}${mechanicRows}</div>` : ''}${item.notes && item.notes !== item.description ? `<p class="item-notes"><b>Notes</b><br>${nl(item.notes)}</p>` : ''}<div class="detail-actions"><button type="button" class="small-btn" data-item-edit="${esc(item.id)}">Rename / edit</button><button type="button" class="small-btn danger" data-item-remove="${esc(item.id)}">Delete</button></div></div>
    </article>${children ? `<div class="container-children">${children}</div>` : ''}</div>`;
  }

  function moneyCoin(key, amount, denomination = '') {
    const definition = { g: ['G', 'gold'], s: ['S', 'silver'], c: ['C', 'copper'] }[key];
    return `<span class="money-total ${definition[1]}" title="${esc(denomination)}"><b>${Math.max(0, Math.floor(Number(amount) || 0))}</b><i>${definition[0]}</i></span>`;
  }

  function equipmentGroup(item) {
    if (D.isWeapon(item)) return 'weapons';
    if (D.isArmor(item) || D.isShield(item)) return 'armor';
    if (item.kind === 'Magic Item' || (item.rarity && item.rarity !== 'Mundane')) return 'magic';
    return 'other';
  }

  function renderInventoryIssuesDialog() {
    const issues = D.inventoryIssues(state());
    $('#inventoryIssuesList').innerHTML = issues.map(issue => `<button type="button" class="inventory-issue" ${issue.kind === 'item' ? `data-issue-item="${esc(issue.itemId)}"` : 'data-issue-builder'}><i>${issue.code === 'weight' ? '⚖' : issue.code === 'choice' ? '◆' : '!'}</i><span><b>${esc(issue.label)}</b><small>${esc(issue.detail)}</small></span><em>FIX ›</em></button>`).join('') || '<div class="empty">Inventory and character choices look complete.</div>';
  }

  function openInventoryIssues() { renderInventoryIssuesDialog(); showDialog('#inventoryIssuesDialog'); }

  function renderGear() {
    const source = state();
    const load = D.encumbrance(source);
    const issues = D.inventoryIssues(source);
    const money = D.currencySummary(source);
    const displayCurrency = money.mode === 'favorite' ? money.favorite : GearRules.currency('generic');
    const wallet = ['g', 's', 'c'].map(key => moneyCoin(key, money.amounts[key], displayCurrency.denominations[key])).join('');
    const context = gearContext(source);
    context.children = new Map();
    context.records.forEach(record => {
      const parentId = context.byId.has(record.item.containerId) ? record.item.containerId : '';
      if (!context.children.has(parentId)) context.children.set(parentId, []);
      context.children.get(parentId).push(record);
    });
    for (const records of context.children.values()) records.sort((a, b) => String(a.item.name).localeCompare(String(b.item.name)));
    const roots = context.children.get('') || [];
    const equipped = roots.filter(record => ['equipped', 'worn'].includes(effectiveItemLocation(record.item, context)));
    const equippedGroups = [
      ['weapons', 'Weapons'], ['armor', 'Armor'], ['magic', 'Magic Items'], ['other', 'Other Equipped']
    ].map(([key, label]) => {
      const records = equipped.filter(record => equipmentGroup(record.item) === key);
      return records.length ? `<div class="gear-subgroup"><h4>${label}</h4><div class="gear-grid">${records.map(record => renderGearItem(record, context)).join('')}</div></div>` : '';
    }).join('');
    const equippedSection = equipped.length ? `<section class="gear-location equipped-location"><h3>Equipped</h3>${equippedGroups}</section>` : '';
    const locationGroups = [['carried', 'Carried'], ['back', 'On back'], ['ground', 'On ground'], ['storage', 'Storage']].map(([key, label]) => {
      const records = roots.filter(record => effectiveItemLocation(record.item, context) === key);
      return records.length ? `<section class="gear-location"><h3>${esc(label)}</h3><div class="gear-grid">${records.map(record => renderGearItem(record, context)).join('')}</div></section>` : '';
    }).join('');
    const itemCards = equippedSection || locationGroups ? `${equippedSection}${locationGroups}` : '<div class="empty">Inventory is empty.</div>';
    const modeLabel = load.mode === 'variant' ? 'Variant ×5' : load.mode === 'balanced' ? 'Expedition ×10' : 'Basic ×15';
    const moneyCaption = money.mode === 'favorite' ? `Favorite balance · ${money.favorite.name}` : 'Total value across all owned currencies';
    const loadouts = source.character.gear.loadouts || [];
    const loadoutOptions = loadouts.map(entry => `<option value="${esc(entry.id)}">${esc(entry.name)}</option>`).join('');
    const gearTools = `<div class="gear-utility-bar"><button type="button" class="inventory-check ${issues.length ? 'has-issues' : ''}" data-inventory-issues><span>!</span><b>${issues.length ? `${issues.length} TO FIX` : 'CHECKED'}</b></button><details class="loadout-tools"><summary>LOADOUTS · ${loadouts.length}</summary><div><input id="loadoutName" placeholder="New loadout name" maxlength="32"><button type="button" class="small-btn" data-loadout-save>SAVE CURRENT</button>${loadouts.length ? `<select id="loadoutSelect">${loadoutOptions}</select><button type="button" class="small-btn primary" data-loadout-apply>APPLY</button><button type="button" class="small-btn danger" data-loadout-delete>DELETE</button>` : ''}</div></details></div>`;
    $('#gearPage').innerHTML = `${pageIntro('GEAR', 'Equipment, locations, containers and money')}
      <button type="button" class="load-strip ${load.status !== 'normal' ? 'load-alert' : ''}" data-stat-detail="encumbrance"><span><small>LOAD · ${esc(modeLabel)}</small><b>${weightNumber(load.weight)}/${weightNumber(load.limit)} lb</b></span><em>${esc(load.statusLabel)}</em><i>›</i></button>
      ${section('Money', `<button type="button" class="money-wallet" data-money-open><span class="money-wallet-label"><small>${esc(moneyCaption)}</small><b>${money.mode === 'favorite' ? esc(money.favorite.region) : `★ ${esc(money.favorite.name)}`}</b></span><span class="money-coins">${wallet}</span><i class="money-open-hint">Manage ›</i></button>`, '', 'money-section')}
      ${section('Inventory', `${gearTools}<div class="detail-actions top-gap"><button type="button" class="small-btn primary" data-open-catalog>+ Browse items</button><button type="button" class="small-btn" data-new-item>+ Custom item</button></div><div class="gear-grid top-gap">${itemCards}</div><label class="other-possessions"><span>OTHER POSSESSIONS</span><textarea id="otherPossessions" rows="4" placeholder="Property, documents, vehicles, safe-deposit contents…">${esc(source.character.gear.otherPossessions || '')}</textarea><small>Text-only possessions do not add carried weight.</small></label><div class="catalog-attribution">${esc(Catalog?.attribution || '')}</div>`, '', 'inventory-section')}
    `;
  }

  function renderNpcDirectory(source) {
    const sort = source.ui.npcSort;
    const npcs = [...(source.campaign.npcs || [])].sort((a, b) => {
      if (sort === 'chronological') return String(b.createdAt || '').localeCompare(String(a.createdAt || '')) || a.name.localeCompare(b.name);
      if (sort === 'favorites') return Number(b.favorite) - Number(a.favorite) || a.name.localeCompare(b.name);
      return a.name.localeCompare(b.name);
    });
    const sortButtons = [['alphabetical', 'A–Z'], ['chronological', 'RECENT'], ['favorites', 'FAVORITES']].map(([key, label]) => `<button type="button" class="filter-btn ${sort === key ? 'active' : ''}" data-npc-sort="${key}">${label}</button>`).join('');
    const cards = npcs.map(npc => `<article class="npc-card tile" data-search-anchor="npc:${esc(npc.id)}"><button type="button" class="npc-card-main" data-npc-open="${esc(npc.id)}">${npc.image ? `<img class="npc-photo" src="${esc(npc.image)}" alt="">` : '<div class="npc-photo npc-placeholder">♟</div>'}<span class="npc-card-copy"><strong>${esc(npc.name)}</strong><span>${esc(npc.profession || 'Unknown profession')}</span><small>${esc(npc.nationality || 'Unknown nationality')}</small></span></button><button type="button" class="favorite npc-favorite ${npc.favorite ? 'on' : ''}" data-npc-favorite="${esc(npc.id)}" aria-label="Favorite ${esc(npc.name)}">★</button></article>`).join('') || '<div class="empty">No NPCs yet.</div>';
    return section('NPC Directory', `<div class="npc-toolbar"><button type="button" class="small-btn primary" data-new-npc>+ NPC</button><div class="npc-sort">${sortButtons}</div></div><div class="npc-grid top-gap">${cards}</div>`);
  }

  function journalLinkLabels(entry, source) {
    const labels = [];
    for (const id of entry.npcIds || []) { const npc = source.campaign.npcs.find(item => item.id === id); if (npc) labels.push(`NPC · ${npc.name}`); }
    for (const id of entry.itemIds || []) { const item = D.inventory(source).find(record => record.id === id); if (item) labels.push(`ITEM · ${item.name}`); }
    for (const id of entry.relicIds || []) { const owned = source.classes.treasureHunter.relics.find(record => record.instanceId === id); const relic = owned && Relics.find(record => record.id === owned.relicId); if (relic) labels.push(`RELIC · ${relic.name}`); }
    return labels;
  }

  function renderJournal(source) {
    const entries = [...(source.campaign.journal || [])].sort((a, b) => Number(b.favorite) - Number(a.favorite) || String(b.date || b.updatedAt).localeCompare(String(a.date || a.updatedAt)));
    const cards = entries.map(entry => {
      const links = journalLinkLabels(entry, source);
      return `<article class="journal-card" data-search-anchor="journal:${esc(entry.id)}"><button type="button" data-journal-open="${esc(entry.id)}"><span class="journal-card-head"><small>${esc(entry.type.toUpperCase())}${entry.date ? ` · ${esc(entry.date)}` : ''}</small><strong>${esc(entry.title)}</strong></span>${entry.location ? `<span class="journal-location">⌖ ${esc(entry.location)}</span>` : ''}<p>${nl(entry.body.slice(0, 180))}${entry.body.length > 180 ? '…' : ''}</p><span class="journal-link-chips">${links.slice(0, 4).map(label => `<i>${esc(label)}</i>`).join('')}${links.length > 4 ? `<i>+${links.length - 4}</i>` : ''}</span></button><button type="button" class="favorite ${entry.favorite ? 'on' : ''}" data-journal-favorite="${esc(entry.id)}">★</button></article>`;
    }).join('') || '<div class="empty">No campaign entries yet.</div>';
    return section('Campaign Journal', `<div class="detail-actions"><button type="button" class="small-btn primary" data-new-journal>+ Entry</button></div><div class="journal-list top-gap">${cards}</div>`);
  }

  function renderRelationMap(source) {
    const npcs = [...(source.campaign.npcs || [])].sort((a, b) => a.name.localeCompare(b.name));
    if (!npcs.length) return section('Relationship Map', '<div class="empty">Add NPCs to build the relationship map.</div>');
    for (const npc of npcs) if (npc.image && !npc.thumbnail && !local.npcThumbsPending.has(npc.id)) {
      local.npcThumbsPending.add(npc.id);
      S.imageDataToThumb(npc.image, 96, 0.64).then(thumbnail => S.update(next => {
        const saved = next.campaign.npcs.find(entry => entry.id === npc.id);
        if (saved && saved.image === npc.image) saved.thumbnail = thumbnail;
      }, 'derived:npc-thumbnail')).catch(() => {}).finally(() => local.npcThumbsPending.delete(npc.id));
    }
    const centerX = 300, centerY = 205, radiusX = npcs.length === 1 ? 0 : 225, radiusY = npcs.length === 1 ? 0 : 145;
    const positions = new Map(npcs.map((npc, index) => {
      const angle = -Math.PI / 2 + index * Math.PI * 2 / Math.max(1, npcs.length);
      return [npc.id, { x: centerX + Math.cos(angle) * radiusX, y: centerY + Math.sin(angle) * radiusY }];
    }));
    const edges = [];
    for (const npc of npcs) for (const relation of npc.relations || []) {
      const from = positions.get(npc.id), to = positions.get(relation.npcId);
      if (!from || !to) continue;
      edges.push(`<g class="relation-edge"><line x1="${from.x}" y1="${from.y}" x2="${to.x}" y2="${to.y}" marker-end="url(#relationArrow)"></line>${relation.type ? `<text x="${(from.x + to.x) / 2}" y="${(from.y + to.y) / 2 - 5}">${esc(relation.type)}</text>` : ''}</g>`);
    }
    const nodes = npcs.map(npc => {
      const point = positions.get(npc.id);
      const initials = npc.name.split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase();
      const portrait = npc.thumbnail ? `<image href="${esc(npc.thumbnail)}" x="-28" y="-28" width="56" height="56" preserveAspectRatio="xMidYMid slice" clip-path="url(#relationPortraitClip)"></image>` : `<text class="initials" y="5">${esc(initials || '?')}</text>`;
      return `<g class="relation-node ${npc.favorite ? 'favorite' : ''}" data-npc-map-open="${esc(npc.id)}" transform="translate(${point.x} ${point.y})" tabindex="0" role="button"><circle r="31"></circle>${portrait}<text class="name" y="48">${esc(npc.name)}</text></g>`;
    }).join('');
    return section('Relationship Map', `<p class="muted">Tap a person to open their dossier. Arrows follow the relations saved on each NPC.</p><div class="relation-map"><svg viewBox="0 0 600 420" role="img" aria-label="NPC relationship map"><defs><marker id="relationArrow" markerWidth="8" markerHeight="8" refX="36" refY="3" orient="auto"><path d="M0,0 L0,6 L7,3 z"></path></marker><clipPath id="relationPortraitClip"><circle r="28"></circle></clipPath></defs>${edges.join('')}${nodes}</svg></div>`);
  }

  function renderNpcs() {
    const source = state();
    const view = source.ui.campaignView || 'directory';
    const tabs = [['directory', 'DIRECTORY'], ['journal', 'JOURNAL'], ['relations', 'RELATIONS']].map(([key, label]) => `<button type="button" class="filter-btn ${view === key ? 'active' : ''}" data-campaign-view="${key}">${label}</button>`).join('');
    const body = view === 'journal' ? renderJournal(source) : view === 'relations' ? renderRelationMap(source) : renderNpcDirectory(source);
    $('#npcsPage').innerHTML = `${pageIntro('NPCs', 'People, campaign notes and relationships')}<div class="campaign-tabs">${tabs}</div>${body}`;
  }

  function renderBio() {
    const source = state();
    const bio = source.character.bio || {};
    const bioRows = BIO_FIELDS.map(([key, label]) => `<div class="${LONG_BIO.has(key) ? 'wide' : ''}"><span>${esc(label)}</span><p>${nl(bio[key] || '—')}</p></div>`).join('');
    $('#bioPage').innerHTML = `${pageIntro('BIO', 'Identity, history and personal notes')}${section('Character Bio', `<button type="button" class="small-btn" data-bio-edit>Edit Bio</button><div class="bio-grid top-gap">${bioRows}</div>`)}`;
  }

  function renderAll() {
    const pagesChanged = syncPageVisibility();
    renderTop();
    renderCharacter();
    renderActions();
    renderSkills();
    renderFeatures();
    renderRelics();
    renderGear();
    renderNpcs();
    renderBio();
    initDots();
    if (pagesChanged) requestAnimationFrame(() => {
      const requested = state().ui.pageId;
      const target = visiblePages().some(page => page.id === requested) ? requested : 'featuresPage';
      setPage(target, false, target !== requested);
    }); else updatePageChrome();
    window.CharacterOccultistUIV10?.render?.();
  }

  function visiblePages(source = state()) {
    return PAGE_DEFINITIONS.filter(page => !page.system || D.subclassHasSystem(page.system, source)).map(page => page.id === 'relicsPage' && source.character.classKey === 'occultist' ? { ...page, title: 'SCIENCES' } : page);
  }
  function syncPageVisibility() {
    const pages = visiblePages();
    const visibleIds = new Set(pages.map(page => page.id));
    const signature = pages.map(page => page.id).join('|');
    const changed = signature !== local.visiblePageSignature;
    local.visiblePageSignature = signature;
    for (const page of PAGE_DEFINITIONS) {
      const wrapper = $(`#${page.id}`)?.closest('.sheet-page');
      if (wrapper) wrapper.hidden = !visibleIds.has(page.id);
    }
    return changed;
  }
  function currentPageIndex() {
    const pager = $('#pager');
    return Math.max(0, Math.min(visiblePages().length - 1, Math.round(pager.scrollLeft / Math.max(1, pager.clientWidth))));
  }
  function updatePageChrome(index = currentPageIndex()) {
    const pages = visiblePages();
    const active = pages[Math.max(0, Math.min(pages.length - 1, index))] || pages[0];
    $('#pageTitle').textContent = active?.title || 'CHARACTER';
    $$('#pageDots .page-dot').forEach((dot, dotIndex) => dot.classList.toggle('active', index === dotIndex));
  }
  function setPage(target, smooth = true, save = true) {
    const pages = visiblePages();
    const requestedIndex = typeof target === 'string' ? pages.findIndex(page => page.id === target) : Number(target);
    const fallbackIndex = Math.max(0, pages.findIndex(page => page.id === 'featuresPage'));
    const next = Math.max(0, Math.min(pages.length - 1, Number.isFinite(requestedIndex) && requestedIndex >= 0 ? requestedIndex : fallbackIndex));
    const pageId = pages[next]?.id || 'characterPage';
    const pager = $('#pager');
    const adjacent = Math.abs(next - currentPageIndex()) === 1;
    pager.scrollTo({ left: pager.clientWidth * next, behavior: smooth && adjacent ? 'smooth' : 'auto' });
    updatePageChrome(next);
    if (save && state().ui.pageId !== pageId) C.setUi('pageId', pageId);
  }
  function initDots() {
    $('#pageDots').innerHTML = visiblePages().map(page => `<button type="button" class="page-dot" data-page-dot="${page.id}" aria-label="${page.title}"><span>${page.title}</span></button>`).join('');
  }
  function onPagerScroll() {
    if (local.scrollRaf) return;
    local.scrollRaf = requestAnimationFrame(() => {
      local.scrollRaf = 0;
      const index = currentPageIndex();
      updatePageChrome(index);
      clearTimeout(local.scrollTimer);
      local.scrollTimer = setTimeout(() => {
        const pageId = visiblePages()[index]?.id;
        if (pageId && state().ui.pageId !== pageId) C.setUi('pageId', pageId);
      }, 160);
    });
  }

  function ensureDialogs() {
    $('#hpDialog').innerHTML = `<form method="dialog"><div class="dialog-head"><strong>Hit Points</strong><button value="cancel" class="icon-btn" aria-label="Close">×</button></div><div class="hp-status"><div><span>CURRENT</span><b id="hpCurrent">0</b></div><div><span>MAX</span><b id="hpMax">0</b></div><div><span>TEMP</span><b id="hpTempRead">0</b></div></div><details class="hp-breakdown"><summary>Max HP formula</summary><div id="hpFormula" class="formula-list"></div></details><div class="hp-picker-label">SELECT AMOUNT</div><div class="hp-picker-row"><button type="button" id="hpMinus" aria-label="Decrease amount">−</button><input id="hpAmountInput" type="number" min="0" max="999" inputmode="numeric" value="1" aria-label="Hit Point amount"><button type="button" id="hpPlus" aria-label="Increase amount">+</button></div><div class="hp-wheel-stage"><div class="hp-wheel-marker" aria-hidden="true"></div><div id="hpAmountWheel" class="hp-amount-wheel" aria-label="Scrollable Hit Point amount">${Array.from({ length: 1000 }, (_, index) => `<button type="button" data-hp-wheel="${index}" aria-selected="false">${index}</button>`).join('')}</div></div><label>Damage Type<select id="hpDamageType"><option value="">No type / ignore defenses</option></select></label><div class="hp-actions"><button type="button" id="hpDamage" class="damage">Damage</button><button type="button" id="hpHeal" class="heal">Heal</button><button type="button" id="hpTempSet" class="temp">Temp HP</button></div><button type="button" id="hpTempClear" class="small-btn ghost hp-temp-clear">Clear Temp HP</button></form>`;
    $('#editDialog').innerHTML = `<form method="dialog" id="editForm"><div class="dialog-head"><strong>Quick Character Edit</strong><button value="cancel" class="icon-btn" aria-label="Close">×</button></div><div id="portraitPreview" class="portrait-preview"><span>No portrait</span></div><label>Portrait<input id="editPortrait" type="file" accept="image/*"></label><div class="form-grid two"><label>Name<input id="editName" autocomplete="off"></label><label>Species<input id="editRace" readonly></label></div><label>Level<select id="editLevel"></select></label><label class="check-label"><input id="editHpAuto" type="checkbox"> Auto Max HP from level, CON and Tough</label><div class="form-grid two"><label>Manual Max HP<input id="editHpMax" type="number" min="1"></label><label>AC Mode<select id="editAcMode"><option value="auto">Automatic</option><option value="manual">Manual</option></select></label><label>Manual AC<input id="editAc" type="number" min="0"></label><label>Base Speed<input id="editSpeed" type="number" min="0" step="5"></label><label>Initiative Bonus<input id="editInitBonus" type="number"></label></div><small class="muted">Automatic AC is 10 + DEX while unarmored. Active armor, shields, items, relics and the Defence feat are calculated centrally.</small><div class="ability-editor" id="abilityEditor"></div><menu><button value="cancel" class="ghost">Cancel</button><button id="saveEdit" type="submit" class="primary">Save</button></menu></form>`;
    $('#actionDialog').innerHTML = `<form method="dialog" id="actionForm"><div class="dialog-head"><strong>Custom Action</strong><button value="cancel" class="icon-btn">×</button></div><label>Name<input id="customActionName" required></label><div class="form-grid two"><label>Action Type<select id="customActionType"><option>Action</option><option>Bonus Action</option><option>Reaction</option><option>Free</option><option>Other</option></select></label><label>Group<select id="customActionGroup"><option value="custom">Custom</option><option value="spells">Spell</option></select></label></div><label>Damage / Roll<input id="customActionDamage" placeholder="Optional, e.g. 2d6 Fire"></label><label>Rules / Notes<textarea id="customActionNotes" rows="6"></textarea></label><menu><button value="cancel" class="ghost">Cancel</button><button type="submit" class="primary">Add Action</button></menu></form>`;
    $('#npcDialog').innerHTML = `<form method="dialog" id="npcForm"><div class="dialog-head"><strong>NPC dossier</strong><button value="cancel" class="icon-btn" aria-label="Close">×</button></div><input id="npcId" type="hidden"><div id="npcImagePreview" class="portrait-preview npc-preview"><span>No portrait</span></div><div class="image-source-actions"><button type="button" class="small-btn" data-npc-image-storage>Choose from storage</button><button type="button" class="small-btn" data-npc-image-camera>Take photo</button><button type="button" class="small-btn ghost" data-npc-image-remove>Remove</button></div><input id="npcImageStorage" type="file" accept="image/*" hidden><input id="npcImageCamera" type="file" accept="image/*" capture="environment" hidden><label>Name<input id="npcName" required></label><div class="form-grid two"><label>Profession<input id="npcProfession" placeholder="Archaeologist, guide…"></label><label>Nationality<input id="npcNationality" placeholder="Czech, Egyptian…"></label><label>Location<input id="npcLocation"></label></div><label>Notes<textarea id="npcNotes" rows="7" placeholder="Only visible inside this dossier"></textarea></label><section class="npc-relations-editor"><div class="dialog-subhead"><b>Relations</b><small>Link this person to another NPC.</small></div><div id="npcRelationsList" class="npc-relations-list"></div><div class="npc-relation-add"><select id="npcRelationTarget"><option value="">Choose NPC…</option></select><input id="npcRelationType" placeholder="ally, rival, sibling…"><button type="button" class="small-btn" data-npc-relation-add>Add</button></div></section><menu><button type="button" id="npcDeleteBtn" class="danger">Delete NPC</button><span class="menu-spacer"></span><button value="cancel" class="ghost">Cancel</button><button type="submit" class="primary">Save NPC</button></menu></form>`;
    $('#itemDialog').innerHTML = `<form method="dialog"><div class="dialog-head"><strong id="itemCatalogTitle">Equipment Catalogue</strong><button value="cancel" class="icon-btn" aria-label="Close">×</button></div><div id="startingShopStatus" class="starting-shop-status" hidden></div><div class="catalog-toolbar"><input id="itemSearch" class="search-input wide" placeholder="Search weapons, armor, tools…" autocomplete="off"><details class="catalog-options"><summary>Filters & destination</summary><div class="form-grid two"><select id="itemRarity"><option value="all">All rarities</option><option>Mundane</option><option>Common</option><option>Uncommon</option><option>Rare</option><option>Very Rare</option><option>Legendary</option><option>Artifact</option></select><select id="itemKind"><option value="all">All items</option><option>Equipment</option><option>Magic Item</option></select></div><div id="itemTagFilters" class="catalog-tags"></div><label>Put added item in<select id="itemDestination"></select></label></details></div><div id="itemResults" class="catalog-results"></div></form>`;
    $('#charactersDialog form').insertAdjacentHTML('afterbegin', '<div class="roster-toolbar"><button type="button" class="small-btn" data-export-character>Export Character</button><button type="button" class="small-btn" data-export-roster>Export All</button><button type="button" class="small-btn" data-import-open>Import JSON</button></div>');

    document.body.insertAdjacentHTML('beforeend', `
      <dialog id="builderDialog" class="sheet-dialog builder-dialog"><form method="dialog" id="builderForm"><div class="dialog-head"><strong>Character Builder</strong><button value="cancel" class="icon-btn">×</button></div><div class="builder-tabs"><button type="button" data-builder-tab="setup">SETUP & CHOICES</button><button type="button" data-builder-tab="levelup">LEVEL UP</button><button type="button" data-builder-tab="data">JSON DATA</button></div><div id="builderBody"></div><menu><button value="cancel" class="ghost">Close</button><button id="builderSave" type="submit" class="primary">Save Setup</button></menu></form></dialog>
      <dialog id="levelUpDialog" class="sheet-dialog level-up-dialog"><form method="dialog"><div class="dialog-head"><strong>Level Up</strong><button value="cancel" class="icon-btn" aria-label="Close">×</button></div><div id="levelUpWizard"></div></form></dialog>
      <dialog id="tacticsDialog" class="sheet-dialog tactics-dialog"><form method="dialog"><div class="dialog-head"><strong>Next Move</strong><button value="cancel" class="icon-btn" aria-label="Close">×</button></div><div id="tacticsBody"></div></form></dialog>
      <dialog id="inventoryIssuesDialog" class="sheet-dialog"><form method="dialog"><div class="dialog-head"><strong>Sheet Check</strong><button value="cancel" class="icon-btn" aria-label="Close">×</button></div><p class="muted">Tap a problem to open the exact editor that can fix it.</p><div id="inventoryIssuesList" class="inventory-issues-list"></div></form></dialog>
      <dialog id="bioDialog" class="sheet-dialog"><form method="dialog" id="bioForm"><div class="dialog-head"><strong>Character Bio</strong><button value="cancel" class="icon-btn">×</button></div><div id="bioFields"></div><menu><button value="cancel" class="ghost">Cancel</button><button type="submit" class="primary">Save Bio</button></menu></form></dialog>
      <dialog id="moneyDialog" class="sheet-dialog money-dialog"></dialog>
      <dialog id="restDialog" class="sheet-dialog rest-dialog"><form method="dialog" id="restForm"><div class="dialog-head"><strong id="restTitle">Rest</strong><button value="cancel" class="icon-btn" aria-label="Close">×</button></div><div id="restBody"></div><menu><button value="cancel" class="ghost">Cancel</button><button type="submit" class="primary" id="finishRest">Finish Rest</button></menu></form></dialog>
      <dialog id="itemEditDialog" class="sheet-dialog item-edit-dialog"><form method="dialog" id="itemEditForm"><div class="dialog-head"><strong id="itemEditTitle">Item</strong><button value="cancel" class="icon-btn">×</button></div><input id="itemEditId" type="hidden"><input id="itemEditLibraryId" type="hidden"><label>Item name<input id="itemEditName" required></label><div class="form-grid two"><label>Type<select id="itemEditType"><option value="item">Item</option><option value="weapon">Weapon</option><option value="armor">Armor</option><option value="shield">Shield</option><option value="container">Container</option></select></label><label>Quantity<input id="itemEditQuantity" type="number" min="1" value="1"></label><label>Price<input id="itemEditPrice" type="number" min="0" step="0.01" inputmode="decimal" placeholder="0"></label><label>Currency<select id="itemEditCurrency"><option value="gp">GP</option><option value="sp">SP</option><option value="cp">CP</option><option value="ep">EP</option><option value="pp">PP</option></select></label><label>Location<select id="itemEditLocation">${itemLocationOptions('carried')}</select></label><label>Stored in<select id="itemEditStoredIn"><option value="">No container</option></select></label></div><div class="item-toggle-grid"><label class="check-label"><input id="itemEditEquipped" type="checkbox"> Equipped / worn</label><label class="check-label"><input id="itemEditContainer" type="checkbox"> Use as container</label><label class="check-label"><input id="itemEditAttunement" type="checkbox"> Requires attunement</label><label class="check-label"><input id="itemEditAttuned" type="checkbox"> Attuned</label><label class="check-label homebrew-share-toggle"><input id="itemEditSaveHomebrew" type="checkbox"> Save to shared Homebrew library</label></div><details class="item-mechanics"><summary>Stats, defenses & action</summary><div class="form-grid two"><label>Damage dice<input id="itemEditDamage" placeholder="1d6"></label><label>Damage type<input id="itemEditDamageType" placeholder="Slashing"></label><label>Attack ability<select id="itemEditAttackAbility"><option value="">Automatic</option>${S.A.map(ability => `<option value="${ability}">${ability}</option>`).join('')}</select></label><label>Mastery<input id="itemEditMastery"></label><label>Armor base<input id="itemEditArmorBase" type="number" min="0" placeholder="e.g. 12"></label><label>Armor DEX<select id="itemEditArmorDex"><option value="full">Full DEX</option><option value="capped">DEX capped</option><option value="none">No DEX</option></select></label><label>DEX cap<input id="itemEditArmorDexCap" type="number" min="0" value="2"></label><label>AC bonus<input id="itemEditAcBonus" type="number" value="0"></label><label>Speed bonus<input id="itemEditSpeedBonus" type="number" value="0"></label><label>Initiative bonus<input id="itemEditInitiativeBonus" type="number" value="0"></label><label>Additional attack bonus<input id="itemEditAttackBonus" type="number" value="0"></label><label>Additional damage bonus<input id="itemEditDamageBonus" type="number" value="0"></label><label>Resistance<input id="itemEditResistance" placeholder="Fire, Cold"></label><label>Immunity<input id="itemEditImmunity" placeholder="Poison"></label><label>Vulnerability<input id="itemEditVulnerability" placeholder="Radiant"></label><label>Condition immunity<input id="itemEditConditionImmunity" placeholder="Charmed"></label><label>Action name<input id="itemEditActionName" placeholder="Optional"></label><label>Action type<select id="itemEditActionType"><option value="">No action</option><option>Action</option><option>Bonus Action</option><option>Reaction</option><option>Free</option><option>Other</option></select></label><label>Action damage<input id="itemEditActionDamage" placeholder="Optional"></label><label class="check-label"><input id="itemEditActionAttack" type="checkbox"> Attack action</label></div><label>Action rules<textarea id="itemEditActionSummary" rows="3"></textarea></label></details><label>Description &amp; special rules<textarea id="itemEditDescription" rows="4" placeholder="Leave blank to use the base item description. Add custom appearance or special rules here."></textarea></label><p class="muted">The preview includes the base description. A shared Homebrew definition includes this description, not your personal notes.</p><label>Personal notes<textarea id="itemEditNotes" rows="3" placeholder="Only for this character"></textarea></label><menu><button value="cancel" class="ghost">Cancel</button><button type="submit" class="primary">Save Item</button></menu></form></dialog>
      <dialog id="statDialog" class="sheet-dialog"><form method="dialog"><div class="dialog-head"><strong id="statTitle">Stat</strong><button value="cancel" class="icon-btn">×</button></div><div id="statBody"></div></form></dialog>
      <dialog id="importDialog" class="sheet-dialog import-dialog"><form method="dialog"><div class="dialog-head"><strong>Import Character Data</strong><button value="cancel" class="icon-btn">×</button></div><label class="json-file-picker">Choose a .json file<input id="importFile" type="file" accept="application/json,.json"></label><div class="dialog-divider"><span>OR PASTE JSON</span></div><textarea id="importText" rows="12" spellcheck="false" placeholder="Paste complete character JSON…"></textarea><div id="importReport" class="import-report">A single character is added as a new profile. Existing characters stay untouched.</div><menu><button value="cancel" class="ghost">Cancel</button><button type="button" id="applyImport" class="primary">Import pasted JSON</button></menu></form></dialog>
      <dialog id="actionUseDialog" class="sheet-dialog action-use-dialog"><form method="dialog" id="actionUseForm"><div class="dialog-head"><strong id="actionUseTitle">Use Action</strong><button value="cancel" class="icon-btn" aria-label="Close">×</button></div><div id="actionUseBody"></div><menu><button value="cancel" class="ghost">Cancel</button><button type="submit" class="primary">Confirm use</button></menu></form></dialog>
      <dialog id="historyDialog" class="sheet-dialog history-dialog"><form method="dialog"><div class="dialog-head"><strong>Recent Changes</strong><button value="cancel" class="icon-btn" aria-label="Close">×</button></div><p class="muted">Changes can be undone one at a time while this Sheet remains open.</p><div id="historyList" class="history-list"></div></form></dialog>
      <dialog id="journalDialog" class="sheet-dialog journal-dialog"><form method="dialog" id="journalForm"><div class="dialog-head"><strong>Campaign Journal</strong><button value="cancel" class="icon-btn" aria-label="Close">×</button></div><input id="journalId" type="hidden"><label>Title<input id="journalTitle" required></label><div class="form-grid two"><label>Type<select id="journalType"><option value="session">Session</option><option value="quest">Quest</option><option value="clue">Clue</option><option value="location">Location</option><option value="note">Note</option></select></label><label>Date<input id="journalDate" type="date"></label><label>Location<input id="journalLocation" placeholder="City, ruin, country…"></label><label class="check-label"><input id="journalFavorite" type="checkbox"> Favorite entry</label></div><label>Notes<textarea id="journalBody" rows="7"></textarea></label><details class="journal-links"><summary>Linked NPCs, items and relics</summary><div id="journalLinkFields"></div></details><menu><button type="button" id="journalDeleteBtn" class="danger">Delete</button><span class="menu-spacer"></span><button value="cancel" class="ghost">Cancel</button><button type="submit" class="primary">Save entry</button></menu></form></dialog>
    `);
    $('#itemEditName').closest('label').insertAdjacentHTML('afterend', '<label>Base item<select id="itemEditBase"><option value="">Custom / no base</option></select></label><div id="itemEditDetection" class="muted" role="status"></div><div id="itemEditPreview" class="item-draft-preview"></div>');
    $('#itemEditDamageType').closest('label').insertAdjacentHTML('afterend', '<label>Weapon range type<select id="itemEditWeaponRange"><option value="Melee">Melee</option><option value="Ranged">Ranged</option></select></label><label>Range / reach<input id="itemEditRange" placeholder="5 ft. or 30/120 ft."></label><label>Properties<input id="itemEditProperties" placeholder="Finesse; Light; Thrown (20/60)"></label><label>Ability modifier in damage<select id="itemEditDamageAbility"><option value="auto">Add attack ability modifier</option><option value="none">None (Firearm property)</option></select></label>');
    $('#itemEditQuantity').closest('label').insertAdjacentHTML('afterend', '<label>Weight per item (lb.)<input id="itemEditWeight" type="number" min="0" step="0.01" inputmode="decimal" placeholder="Unknown"></label><label>Container capacity (lb.)<input id="itemEditCapacity" type="number" min="0" step="0.1" inputmode="decimal" placeholder="Not set"></label>');
    $('#itemEditAttuned').closest('label').insertAdjacentHTML('afterend', '<label class="check-label"><input id="itemEditConsumable" type="checkbox"> Consumable with uses</label>');
  }

  function centerHpWheelOn(value) {
    const wheel = $('#hpAmountWheel');
    const selected = wheel?.querySelector(`[data-hp-wheel="${value}"]`);
    if (!wheel || !selected) return;
    const next = selected.offsetTop + selected.offsetHeight / 2 - wheel.clientHeight / 2;
    wheel.scrollTo({ top: next, behavior: 'auto' });
  }

  function nearestHpWheelValue() {
    const wheel = $('#hpAmountWheel');
    if (!wheel) return local.hpAmount;
    const buttons = wheel.querySelectorAll('[data-hp-wheel]');
    const center = wheel.scrollTop + wheel.clientHeight / 2;
    let low = 0, high = buttons.length - 1;
    while (low < high) {
      const middle = Math.floor((low + high) / 2);
      const button = buttons[middle];
      const buttonCenter = button.offsetTop + button.offsetHeight / 2;
      if (buttonCenter < center) low = middle + 1; else high = middle;
    }
    const upper = buttons[low];
    const lower = buttons[Math.max(0, low - 1)];
    const closest = !lower || Math.abs(upper.offsetTop + upper.offsetHeight / 2 - center) < Math.abs(lower.offsetTop + lower.offsetHeight / 2 - center) ? upper : lower;
    return closest ? Number(closest.dataset.hpWheel) : local.hpAmount;
  }

  function setHpAmount(value, scroll = false) {
    local.hpAmount = Math.max(0, Math.min(999, Math.floor(Number(value) || 0)));
    $('#hpAmountInput').value = local.hpAmount;
    $$('#hpAmountWheel [data-hp-wheel]').forEach(button => {
      const selected = Number(button.dataset.hpWheel) === local.hpAmount;
      button.classList.toggle('selected', selected);
      button.setAttribute('aria-selected', selected ? 'true' : 'false');
    });
    if (scroll) centerHpWheelOn(local.hpAmount);
  }

  function openHp() {
    const health = D.hp(state());
    const formula = D.hpBreakdown(state());
    $('#hpCurrent').textContent = health.current;
    $('#hpMax').textContent = health.max;
    $('#hpTempRead').textContent = health.temp;
    $('#hpFormula').innerHTML = formula.parts.map(([label, value]) => `<div class="formula-row"><span>${esc(label)}</span><b>${esc(value)}</b></div>`).join('');
    $('#hpDamageType').innerHTML = '<option value="">No type / ignore defenses</option>' + Rules.DAMAGE_TYPES.map(([key, label]) => `<option value="${key}">${esc(label)}</option>`).join('');
    setHpAmount(1);
    showDialog('#hpDialog');
    requestAnimationFrame(() => setHpAmount(1, true));
  }

  function renderRestDialog(kind) {
    const source = state();
    const long = kind === 'long';
    const level = D.level(source);
    const spent = Number(source.character.hitDice?.d10?.spent) || 0;
    const available = Math.max(0, level - spent);
    local.restMode = long ? 'long' : 'short';
    local.restHitDice = Math.min(local.restHitDice || 0, available);
    $('#restTitle').textContent = long ? 'Long Rest' : 'Short Rest';
    const recoveryChoices = `<div class="rest-choice-list">
      <label class="rest-option"><input id="restCool" type="checkbox" checked><span><b>Cool Points</b><small>Restore the global Cool pool.</small></span></label>
      <label class="rest-option"><input id="restFeatures" type="checkbox" checked><span><b>Feature uses</b><small>Restore uses eligible for this rest.</small></span></label>
      ${D.subclassHasSystem('relics', source) ? '<label class="rest-option"><input id="restRelics" type="checkbox" checked><span><b>Relic charges</b><small>Restore charges eligible for this rest.</small></span></label>' : ''}
    </div>`;
    $('#restBody').innerHTML = long ? `<p class="muted">Choose exactly which benefits this Long Rest applies.</p><div class="rest-choice-list">
      <label class="rest-option"><input id="restHp" type="checkbox" checked><span><b>Hit Points</b><small>Restore Current HP to maximum.</small></span></label>
      <label class="rest-option"><input id="restTemp" type="checkbox" checked><span><b>Temporary HP</b><small>Clear Temporary HP.</small></span></label>
      <label class="rest-option"><input id="restHitDiceRecover" type="checkbox" checked><span><b>Hit Dice</b><small>Recover up to ${Math.max(1, Math.ceil(level / 2))} spent d10.</small></span></label>
      <label class="rest-option"><input id="restExhaustion" type="checkbox" checked><span><b>Exhaustion</b><small>Reduce Exhaustion by 1.</small></span></label>
    </div>${recoveryChoices}` : `<p class="muted">Spend Hit Dice and choose the resources that recover.</p><div class="rest-hit-dice"><span>Available <b>${available}d10</b></span><div><button type="button" data-rest-die="-1">−</button><strong id="restHitDiceCount">${local.restHitDice}</strong><button type="button" data-rest-die="1">+</button></div><small>Each die heals 1d10 + CON (${S.signed(D.mod('CON', source))}), minimum 1.</small></div>${recoveryChoices}`;
  }

  function openRest(kind) {
    local.restHitDice = 0;
    renderRestDialog(kind);
    showDialog('#restDialog');
  }

  function openEdit() {
    const source = state();
    const c = source.character;
    local.pendingPortrait = c.portrait || '';
    $('#editName').value = c.name || '';
    $('#editRace').value = c.race || '';
    $('#editLevel').innerHTML = Array.from({ length: D.classDefinition(source)?.maxLevel || 20 }, (_, index) => `<option value="${index + 1}" ${index + 1 === D.level(source) ? 'selected' : ''}>Level ${index + 1}</option>`).join('');
    $('#editHpAuto').checked = c.hp.auto !== false;
    $('#editHpMax').value = D.hpMax(source);
    $('#editHpMax').disabled = c.hp.auto !== false;
    $('#editAcMode').value = c.acMode;
    $('#editAc').value = c.acManual;
    $('#editAc').disabled = c.acMode !== 'manual';
    $('#editSpeed').value = c.speed;
    $('#editInitBonus').value = c.initiativeBonus || 0;
    $('#abilityEditor').innerHTML = S.A.map(ability => `<label>${ability}<input type="number" min="1" max="30" value="${D.ability(ability, source)}" data-edit-ability="${ability}"></label>`).join('');
    $('#portraitPreview').innerHTML = local.pendingPortrait ? `<img src="${esc(local.pendingPortrait)}" alt="">` : '<span>No portrait</span>';
    $('#editPortrait').value = '';
    showDialog('#editDialog');
  }

  function builderOption(value, selected, label = value) { return `<option value="${esc(value)}" ${value === selected ? 'selected' : ''}>${esc(label)}</option>`; }
  function weaponChoiceLabel(value) {
    const property = D.weaponMasteryProperty(value, state()) || Rules.weaponMastery(value);
    return property ? `${value} · ${property}` : value;
  }
  function builderOptions(values, selected) {
    const list = [...new Set((values || []).filter(Boolean))];
    if (selected && !list.includes(selected)) list.unshift(selected);
    return list.map(value => builderOption(value, selected)).join('');
  }
  function builderWeaponOptions(values, selected) {
    const list = [...new Set((values || []).filter(Boolean))];
    if (selected && !list.includes(selected)) list.unshift(selected);
    return list.map(value => builderOption(value, selected, weaponChoiceLabel(value))).join('');
  }
  function builderSecondaryOptions(selected) {
    const custom = selected && !Origin.SECONDARY_PROFICIENCIES.includes(selected) ? builderOption(selected, selected, `${selected} (existing)`) : '';
    return `${custom}<optgroup label="Musical Instruments">${builderOptions(Origin.MUSICAL_INSTRUMENTS, selected)}</optgroup><optgroup label="Gaming Sets">${builderOptions(Origin.GAMING_SETS, selected)}</optgroup><optgroup label="Vehicles">${builderOptions(Origin.VEHICLES, selected)}</optgroup>`;
  }
  function builderAbilityChoices(background) {
    const count = background.abilityMode === '+1/+1/+1' ? 3 : 2;
    return Array.from({ length: count }, (_, index) => `<label>${background.abilityMode === '+1/+1/+1' ? '+1' : index === 0 ? '+2' : '+1'} ability<select data-builder-origin-ability="${index}" data-builder-unique="abilities"><option value="">Choose…</option>${S.A.map(ability => builderOption(ability, background.abilityChoices?.[index] || '')).join('')}</select></label>`).join('');
  }
  function builderFeatExtra(background) {
    if (background.feat === 'Resilient') return `<label>Resilient ability<select id="builderResilient"><option value="">Choose…</option>${S.A.map(ability => builderOption(ability, background.resilientAbility || '')).join('')}</select></label>`;
    if (background.feat === 'Skilled') return Array.from({ length: 3 }, (_, index) => `<label>Skilled choice ${index + 1}<select data-builder-skilled="${index}" data-prof-choice><option value="">Choose skill or tool…</option>${builderOptions(Origin.PROFICIENCY_CHOICES, background.skilledChoices?.[index] || '')}</select></label>`).join('');
    return '';
  }

  function syncBuilderChoices() {
    const groups = new Map();
    $$('#builderDialog [data-builder-unique]').forEach(select => {
      const key = select.dataset.builderUnique;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(select);
    });
    for (const selects of groups.values()) selects.forEach(select => {
      const usedElsewhere = new Set(selects.filter(other => other !== select).map(other => other.value).filter(Boolean));
      [...select.options].forEach(option => { option.disabled = !!option.value && usedElsewhere.has(option.value); });
    });

    const proficiencySelects = $$('#builderDialog [data-prof-choice]');
    const classSkills = $$('[data-builder-class-skill]');
    const checkedSkills = new Set(classSkills.filter(input => input.checked).map(input => input.dataset.builderClassSkill));
    proficiencySelects.forEach(select => {
      const usedElsewhere = new Set([
        ...proficiencySelects.filter(other => other !== select).map(other => other.value).filter(Boolean),
        ...checkedSkills
      ]);
      [...select.options].forEach(option => { option.disabled = !!option.value && usedElsewhere.has(option.value); });
    });
    const selectedProficiencies = new Set(proficiencySelects.map(select => select.value).filter(Boolean));
    const classCount = checkedSkills.size;
    classSkills.forEach(input => {
      input.disabled = !input.checked && (classCount >= 3 || selectedProficiencies.has(input.dataset.builderClassSkill));
    });
    const expertise = $('#builderExpertise');
    if (expertise) {
      const manualSkills = $$('[data-builder-manual-skill]').filter(select => Number(select.value) > 0).map(select => select.dataset.builderManualSkill);
      const proficientSkills = new Set([...checkedSkills, ...[...selectedProficiencies].filter(value => Object.hasOwn(D.SKILLS, value)), ...manualSkills]);
      [...expertise.options].forEach(option => { option.disabled = !!option.value && option.value !== expertise.value && !proficientSkills.has(option.value); });
    }
  }

  function renderBuilderSetup() {
    const source = state();
    const c = source.character;
    const choices = D.choices(source);
    const origin = c.origin;
    const background = Origin.background(source);
    const starting = C.startingGearStatus(source);
    const selectedClassSkills = new Set(choices.classSkills || []);
    const missing = [...Origin.originIncomplete(source), ...D.choiceRequirements(source)];
    const species = Origin.species(source);
    const speciesChoices = species?.id === 'city_goblin_lukys_campaign' ? `<div id="builderSpeciesChoices" class="builder-choice-fields"><label>City Goblin skill 1<select id="builderSpeciesSkill0" data-prof-choice><option value="">Choose…</option>${Origin.SKILLS.map(skill => builderOption(skill, origin.speciesChoices?.skills?.[0] || '')).join('')}</select></label><label>City Goblin skill 2<select id="builderSpeciesSkill1" data-prof-choice><option value="">Choose…</option>${Origin.SKILLS.map(skill => builderOption(skill, origin.speciesChoices?.skills?.[1] || '')).join('')}</select></label><label>City Goblin Simple Weapon<select id="builderSpeciesWeapon"><option value="">Choose…</option>${Origin.SIMPLE_WEAPONS.map(weapon => builderOption(weapon, origin.speciesChoices?.simpleWeapon || '')).join('')}</select></label></div>` : '<div id="builderSpeciesChoices"></div>';
    $('#builderBody').innerHTML = `<div class="builder-status ${missing.length ? 'warning' : 'complete'}">${missing.length ? `Missing: ${esc(missing.join(' • '))}` : 'Required choices complete ✓'}</div>
      <section class="builder-block"><h3>Identity</h3><div class="form-grid two"><label>Name<input id="builderName" value="${esc(c.name)}"></label><label>Level<select id="builderLevel">${Array.from({ length: 20 }, (_, index) => builderOption(String(index + 1), String(D.level(source)), `Level ${index + 1}`)).join('')}</select></label><label>Species<select id="builderSpecies"><option value="">Choose species…</option>${Origin.SPECIES.map(item => builderOption(item.name, origin.species || c.race)).join('')}</select></label><label>Background<select disabled><option>${esc(ruleLabel(Origin.BACKGROUND.name))}</option></select></label></div>${species && !species.mechanicsAvailable ? '<div class="origin-note warning">No complete mechanical source was supplied for this species. No mechanics will be invented.</div>' : ''}</section>
      <section class="builder-block"><h3>Final Ability Scores</h3><small class="muted">Enter final values after origin bonuses. The canonical base values are derived when saving.</small><div class="builder-abilities">${S.A.map(ability => `<label>${ability}<input type="number" min="1" max="30" value="${D.ability(ability, source)}" data-builder-ability="${ability}"></label>`).join('')}</div><label class="check-label"><input id="builderHpAuto" type="checkbox" ${c.hp.auto !== false ? 'checked' : ''}> Automatic Max HP</label><label>Manual Max HP<input id="builderHpMax" type="number" min="1" value="${D.hpMax(source)}" ${c.hp.auto !== false ? 'disabled' : ''}></label></section>
      <section class="builder-block"><h3>${esc(ruleLabel(Origin.BACKGROUND.name))}</h3><div class="builder-choice-fields"><label>Ability boosts<select id="builderAbilityMode"><option value="+2/+1" ${background.abilityMode !== '+1/+1/+1' ? 'selected' : ''}>+2 / +1</option><option value="+1/+1/+1" ${background.abilityMode === '+1/+1/+1' ? 'selected' : ''}>+1 / +1 / +1</option></select></label><label>Origin feat<button type="button" class="small-btn" data-rule-browse="feat">Compare feats</button><select id="builderFeat"><option value="">Choose…</option>${Object.keys(Origin.BACKGROUND.feats).map(feat => builderOption(feat, background.feat || '')).join('')}</select></label></div><div id="builderAbilityChoices" class="builder-choice-fields">${builderAbilityChoices(background)}</div><div id="builderFeatInfo" class="origin-note ${background.feat ? '' : 'warning'}">${background.feat ? `<b>${esc(background.feat)}</b><span>${esc(Origin.BACKGROUND.feats[background.feat]?.description || '')}</span>` : 'Choose the background feat.'}</div></section>
      <section class="builder-block proficiency-builder"><h3>Proficiencies & Masteries</h3><p class="muted">All proficiency, expertise and mastery choices live here. Features and the Skills page show these values with their grant source.</p><h4>Species</h4>${speciesChoices}<h4>Background</h4><div class="builder-choice-fields"><label>Skill 1<select id="builderBgSkill0" data-prof-choice><option value="">Choose…</option>${Origin.SKILLS.map(skill => builderOption(skill, background.skills?.[0] || '')).join('')}</select></label><label>Skill 2<select id="builderBgSkill1" data-prof-choice><option value="">Choose…</option>${Origin.SKILLS.map(skill => builderOption(skill, background.skills?.[1] || '')).join('')}</select></label><label>Tool / Kit / Supplies<select id="builderBgTool" data-prof-choice><option value="">Choose…</option>${builderOptions(Origin.TOOLS, background.tool || '')}</select></label><label>Instrument / Game / Vehicle<select id="builderBgSecondary" data-prof-choice><option value="">Choose…</option>${builderSecondaryOptions(background.secondary || '')}</select></label></div><div id="builderFeatExtra" class="builder-choice-fields">${builderFeatExtra(background)}</div><h4>Treasure Hunter</h4><p class="muted">Choose exactly 3 class skills. Choices already granted by Species or Background are disabled.</p><div class="class-skill-picker">${T.classSkills.map(skill => `<label><input type="checkbox" data-builder-class-skill="${esc(skill)}" ${selectedClassSkills.has(skill) ? 'checked' : ''}><span>${esc(skill)}</span></label>`).join('')}</div><div class="builder-choice-fields"><label>Ancient Language 1<select id="builderLanguage0" data-builder-unique="languages"><option value="">Choose…</option>${T.ancientLanguages.map(value => builderOption(value, choices.ancientLanguages?.[0] || '')).join('')}</select></label><label>Ancient Language 2<select id="builderLanguage1" data-builder-unique="languages"><option value="">Choose…</option>${T.ancientLanguages.map(value => builderOption(value, choices.ancientLanguages?.[1] || '')).join('')}</select></label><label>Ancient Language 3<select id="builderLanguage2" data-builder-unique="languages"><option value="">Choose…</option>${T.ancientLanguages.map(value => builderOption(value, choices.ancientLanguages?.[2] || '')).join('')}</select></label><label>Vehicle 1<select id="builderVehicle0" data-prof-choice><option value="">Choose…</option>${builderOptions(Origin.VEHICLES, choices.vehicles?.[0] || '')}</select></label><label>Vehicle 2<select id="builderVehicle1" data-prof-choice><option value="">Choose…</option>${builderOptions(Origin.VEHICLES, choices.vehicles?.[1] || '')}</select></label><label>Expertise<select id="builderExpertise"><option value="">Choose proficient skill…</option>${Object.keys(D.SKILLS).map(skill => builderOption(skill, choices.expertise || '')).join('')}</select></label><label>Weapon Mastery 1<select id="builderMastery0" data-builder-unique="masteries"><option value="">Choose…</option>${builderWeaponOptions(BUILDER_WEAPONS.filter(name => name !== 'Whip'), choices.weaponMasteries?.[0] || '')}</select><small>Whip · Slow is already granted by Whip Master.</small></label><label>Weapon Mastery 2<select id="builderMastery1" data-builder-unique="masteries"><option value="">Choose…</option>${builderWeaponOptions(BUILDER_WEAPONS.filter(name => name !== 'Whip'), choices.weaponMasteries?.[1] || '')}</select></label></div><details class="manual-proficiencies"><summary>Manual skill overrides</summary><p class="muted">Use only for a grant that is not represented by Species, Background or a feature.</p><div class="manual-skill-grid">${Object.keys(D.SKILLS).map(skill => `<label>${esc(skill)}<select data-builder-manual-skill="${esc(skill)}"><option value="0" ${Number(c.skills?.[skill] || 0) === 0 ? 'selected' : ''}>None</option><option value="1" ${Number(c.skills?.[skill]) === 1 ? 'selected' : ''}>Proficient</option><option value="2" ${Number(c.skills?.[skill]) === 2 ? 'selected' : ''}>Expertise</option></select></label>`).join('')}</div></details></section>
      ${starting.legacy ? '' : starting.finalized ? `<section class="builder-block starting-gear-block complete"><h3>Starting Gear</h3><div class="starting-gear-summary"><b>Purchases complete</b><span>${gpLabel(starting.spentCp)} spent · ${gpLabel(starting.remainderCp)} moved to your wallet</span></div></section>` : `<section class="builder-block starting-gear-block"><h3>Starting Gold & Gear</h3><p class="muted">Enter the campaign budget set by your DM, then buy from the curated catalogue. There is no forced class package.</p><div class="starting-budget-row"><label>Starting budget (GP)<input id="builderStartingGold" type="number" min="0" step="1" inputmode="numeric" value="${starting.budgetGp}"></label><button type="button" class="small-btn" data-starting-budget-save>Set budget</button></div><div class="starting-gear-summary"><b>${gpLabel(starting.remainingCp)} remaining</b><span>${gpLabel(starting.spentCp)} of ${gpLabel(starting.budgetCp)} spent</span></div>${startingPurchaseList()}<div class="detail-actions"><button type="button" class="small-btn primary" data-starting-shop>Open Starting Gear Shop</button><button type="button" class="small-btn" data-starting-finalize ${starting.budgetCp ? '' : 'disabled'}>Finish & move remainder to wallet</button></div></section>`}`;
  }

  function renderBuilderData() {
    $('#builderBody').innerHTML = `<div class="builder-data"><p class="muted">Export contains the complete canonical character state. Paste a full V9/V7, Character Craft, roster or simple character JSON to import it.</p><textarea id="builderJson" rows="18" spellcheck="false">${esc(JSON.stringify(state(), null, 2))}</textarea><div class="detail-actions"><button type="button" class="small-btn" data-builder-copy-json>Copy</button><button type="button" class="small-btn" data-export-character>Download</button><button type="button" class="small-btn primary" data-builder-import-json>Import pasted JSON</button></div></div>`;
  }

  const Feats=window.CharacterFeats;
  function levelUpStats(source, preview) {
    const values=[['Proficiency Bonus',S.signed(D.pb(source)),S.signed(D.pb(preview))],['Max HP',D.hpMax(source),D.hpMax(preview)]];
    if(source.character.classKey==='occultist') {
      const cls=D.classDefinition(source);
      values.push(['Knowledge',cls.progressionAt(D.level(source)).knowledge,cls.progressionAt(D.level(preview)).knowledge],['Prepared',cls.progressionAt(D.level(source)).prepared,cls.progressionAt(D.level(preview)).prepared]);
    } else values.push(['Cool Points',T.coolTotal(D.level(source)),T.coolTotal(D.level(preview))],['Cool die',coolDice(1,source),coolDice(1,preview)]);
    return values;
  }
  function levelUpStatsHtml(values) {
    return `<div class="level-up-stats">${values.map(([label,before,after])=>`<div class="${String(before)===String(after)?'unchanged':'changed'}"><span>${esc(label)}</span><small>${esc(before)}</small><i>→</i><b>${esc(after)}</b></div>`).join('')}</div>`;
  }
  function renderBuilderLevelUp() {
    const source=state(),cls=D.classDefinition(source),current=D.level(source),target=current+1;
    if(current>=cls.maxLevel){$('#builderBody').innerHTML=`<div class="builder-status complete">Level ${cls.maxLevel} reached.</div>`;return;}
    const preview=S.clone(source);preview.character.level=target;
    const features=(cls.features||[]).filter(f=>f.level===target&&D.featureMatchesSubclass(f,preview));
    const saved=Feats.records(source);
    $('#builderBody').innerHTML=`<section class="level-up-hero"><small>NEXT ${esc(cls.name.toUpperCase())} LEVEL</small><div><b>${current}</b><i>→</i><strong>${target}</strong></div></section><section class="builder-block"><h3>What changes</h3>${levelUpStatsHtml(levelUpStats(source,preview))}</section><section class="builder-block"><h3>New features</h3>${features.map(f=>`<p><b>${esc(ruleLabel(f.name))}</b></p>`).join('')||'<p>No new named feature at this level.</p>'}${Feats.slots(source).includes(target)?'<p>Choose Ability Score Improvement or an eligible Feat. Review its rules and stat changes before applying.</p>':''}</section><button type="button" class="primary level-up-apply" data-level-up-open>Start guided Level Up</button>${saved.length?`<section class="builder-block"><h3>Acquired Feats</h3>${saved.map(f=>`<details><summary>Level ${f.level} · ${esc(f.name)}</summary><p>${nl(f.fullText)}</p></details>`).join('')}</section>`:''}`;
  }
  function levelUpChoiceDefinitions(target) {
    const source=state();
    if(source.character.classKey==='occultist')return target===2 ? [
      {feature:{name:'Student of Mysticism'},definition:{key:'mysticLanguage',label:'Language',count:1,type:'select',options:['Hebrew','Egyptian','Sanskrit','Enochian']}},
      {feature:{name:'Student of Mysticism'},definition:{key:'mysticSkill',label:'Skill',count:1,type:'select',options:['Arcana','History','Insight','Medicine','Religion']}}
    ]:[];
    return T.features.filter(f=>f.level===target).flatMap(feature=>(T.choiceDefinitions?.[feature.id]||[]).filter(d=>!/^(?:feat\d+|epicBoon19)$/.test(d.key)).map(definition=>({feature,definition})));
  }
  function levelUpPreview() {
    const source=state(),target=Math.min(D.classDefinition(source).maxLevel,D.level(source)+1);
    const preview=Feats.slots(source).includes(target)?Feats.preview(source,target,local.levelUpSelections.advancement):S.clone(source);
    preview.character.level=target;
    const choices=D.classState(preview).choices;
    Object.assign(choices,Object.fromEntries(Object.entries(S.clone(local.levelUpSelections)).filter(([key])=>key!=='advancement')));
    if(source.character.classKey==='treasureHunter'&&local.levelUpSelections.subclass!=null)choices.subclassConfirmed=!!local.levelUpSelections.subclass;
    return preview;
  }
  function levelUpFeatChoice(source,target,preview) {
    const draft=local.levelUpSelections.advancement||{},feat=Feats.get(draft.featId),mode=draft.mode||'+2',keys=Object.keys(draft.abilities||{}),result=Feats.validate(source,target,draft),eligibility=feat?Feats.unavailable(feat,source,target):'';
    const abilitySelect=(id,selected,exclude='',allowed=S.A)=>`<select id="${id}" data-level-feat-field="ability"><option value="">Choose Ability Score…</option>${allowed.map(k=>`<option value="${k}" ${k===selected?'selected':''} ${k===exclude||(feat?.kind==='asi'&&D.ability(k,source)+(mode==='+2'?2:1)>20)||(feat?.id==='resilient'&&D.isSaveProficient(k,source))?'disabled':''}>${k} · ${D.ability(k,source)} → ${feat?.kind==='asi'?D.ability(k,source)+(mode==='+2'?2:1):Math.min(feat?.maxScore||20,D.ability(k,source)+1)}</option>`).join('')}</select>`;
    let fields='';
    if(feat?.kind==='asi')fields=`<label>Increase<select id="levelUpAsiMode" data-level-feat-field="mode"><option value="+2" ${mode==='+2'?'selected':''}>+2 to one Ability Score</option><option value="+1/+1" ${mode==='+1/+1'?'selected':''}>+1 to two Ability Scores</option></select></label><div class="form-grid two"><label>First Ability Score${abilitySelect('levelUpAbility1',keys[0]||'',keys[1]||'')}</label>${mode==='+1/+1'?`<label>Second Ability Score${abilitySelect('levelUpAbility2',keys[1]||'',keys[0]||'')}</label>`:''}</div>`;
    if(feat?.kind==='ability')fields=`<label>Ability Score (+1)${abilitySelect('levelUpAbility1',keys[0]||'','',feat.abilities?.length?feat.abilities:S.A)}</label>`;
    if(feat?.kind==='skills')fields=Array.from({length:3},(_,i)=>`<label>Proficiency ${i+1}<select data-level-feat-field="skill" data-feat-skill="${i}"><option value="">Choose skill or tool…</option>${Origin.PROFICIENCY_CHOICES.map(k=>`<option value="${esc(k)}" ${draft.choices?.skills?.[i]===k?'selected':''} ${draft.choices?.skills?.some((v,j)=>j!==i&&v===k)||D.skillStatus(k,source)>0||D.proficiencyEntries(source).tools.some(t=>t.name===k)||D.proficiencyEntries(source).vehicles.some(t=>t.name===k)?'disabled':''}>${esc(k)}</option>`).join('')}</select></label>`).join('');
    if(feat)fields+=Feats.extraFields(feat,source,target,draft).map(field=>Array.from({length:field.count},(_,i)=>{
      const chosen=field.count>1?draft.choices?.[field.key]?.[i]:draft.choices?.[field.key];
      return `<label>${esc(field.label)}${field.count>1?' '+(i+1):''}<select data-level-feat-field="extra" data-feat-extra="${field.key}" data-extra-index="${i}" data-extra-count="${field.count}" ${field.options.length?'':'disabled'}><option value="">${field.options.length?'Choose…':'Choose the spell list first…'}</option>${field.options.map(value=>`<option value="${esc(value)}" ${value===chosen?'selected':''} ${field.count>1&&draft.choices?.[field.key]?.some((v,j)=>j!==i&&v===value)?'disabled':''}>${esc(value)}</option>`).join('')}</select></label>`;
    }).join('')).join('');
    const query=(local.levelFeatSearch||'').trim().toLowerCase(),category=local.levelFeatCategory||'all';
    const visible=Feats.catalog.filter(f=>(f.id===draft.featId)||((category==='all'||f.category===category)&&`${f.name} ${f.description}`.toLowerCase().includes(query)));
    const stats=S.A.filter(k=>D.ability(k,source)!==D.ability(k,preview)).map(k=>[k,D.ability(k,source),D.ability(k,preview)]);
    stats.push(['Max HP',D.hpMax(source),D.hpMax(preview)],['AC',D.armorClass(source),D.armorClass(preview)],['Initiative',S.signed(D.initiative(source)),S.signed(D.initiative(preview))]);
    if(source.character.classKey==='occultist')stats.push(['Spell Save DC',D.spellDC(source),D.spellDC(preview)],['Spell Attack',S.signed(D.spellAttack(source)),S.signed(D.spellAttack(preview))]);
    const weapons=D.weaponAttacks(source),nextWeapons=D.weaponAttacks(preview);
    const attacks=nextWeapons.map(w=>{const before=weapons.find(a=>a.id===w.id);return before?`<p><b>${esc(w.name)}</b><br>HIT ${S.signed(before.hit)} → ${S.signed(w.hit)} · DMG ${esc(before.damage)} → ${esc(w.damage)}</p>`:'';}).join('');
    return `<section class="level-up-choice feat-picker"><div class="feat-browser-filters"><label>Search Feats<input id="levelFeatSearch" type="search" value="${esc(local.levelFeatSearch||'')}" placeholder="Name or benefit…"></label><label>Category<select id="levelFeatCategory" data-level-feat-filter><option value="all">All categories</option>${['General','Origin','Fighting Style','Epic Boon','Campaign'].map(c=>`<option ${category===c?'selected':''}>${c}</option>`).join('')}</select></label></div><label>Feat or Ability Score Improvement<select id="levelUpFeat" data-level-feat-field="feat"><option value="">Choose…</option>${visible.map(f=>{const reason=Feats.unavailable(f,source,target);return `<option value="${f.id}" ${f.id===draft.featId?'selected':''}>${esc(f.name)} · ${reason?'LOCKED · '+esc(reason):esc(f.category)}</option>`;}).join('')}</select></label><small>75 PHB 2024 + campaign Defence · ${visible.length} shown. Open locked options to read their requirements.</small>${feat?`<article class="level-feat-rules"><h3>${esc(feat.name)}</h3><div class="row-meta">${esc(feat.category)} · ${esc(feat.source)}${feat.requirements?.length?' · '+esc(feat.requirements.map(Feats.requirementText).join(' OR ')):''}</div>${eligibility?`<p id="levelUpValidation" class="warning" role="status">${esc(eligibility)}</p>`:''}<small>Rules summary</small><p>${nl(feat.description)}</p>${feat.sourceURL?`<a class="feat-source-link" href="${esc(feat.sourceURL)}" target="_blank" rel="noopener noreferrer">Full rules · PHB 2024, p. ${feat.page}</a>`:''}</article>${eligibility?'':fields}${eligibility?'':`<p id="levelUpValidation" class="${result.ok?'complete':'warning'}" role="status">${result.ok?'Choices complete. Review your changes below.':esc(result.errors.join(' '))}</p>`}`:'<p>Choose an option to read its rules and make the required choices.</p>'}</section>${feat&&!eligibility?`<section class="level-feat-preview" aria-label="Level Up stat preview"><h3>After Level Up</h3>${levelUpStatsHtml(stats)}${attacks}<small>Current damage is retained. Nothing is saved until Apply.${source.character.hp.auto===false?' Manual Max HP remains under your control in Character Builder.':''}</small></section>`:''}`;
  }

  function levelUpChoiceField(feature, definition, source) {
    const raw = local.levelUpSelections[definition.key] ?? source.classes.treasureHunter.choices[definition.key];
    const values = Array.isArray(raw) ? raw : [raw || ''];
    return `<div class="level-up-choice"><b>${esc(ruleLabel(feature.name))}</b><small>${esc(ruleLabel(definition.label))}</small>${Array.from({ length: definition.count }, (_, index) => { const selected = values[index] || ''; return ['select', 'skill', 'weapon'].includes(definition.type) ? `<select data-level-up-choice="${esc(definition.key)}" data-choice-index="${index}"><option value="">Choose…</option>${choiceOptions(definition, selected, source, values, index)}</select>` : `<input data-level-up-choice="${esc(definition.key)}" data-choice-index="${index}" value="${esc(selected)}" placeholder="${esc(definition.placeholder || '')}">`; }).join('')}</div>`;
  }
  function renderLevelUpWizard() {
    const source = state(), current = D.level(source), target = Math.min(D.classDefinition(source).maxLevel, current + 1), preview = levelUpPreview();
    const features = (D.classDefinition(source).features||[]).filter(feature => feature.level === target && D.featureMatchesSubclass(feature, preview));
    const definitions = levelUpChoiceDefinitions(target), totalSteps = features.length + 2;
    local.levelUpStep = Math.max(0, Math.min(totalSteps - 1, local.levelUpStep));
    const step = local.levelUpStep;
    let body;
    if (!step) {
      const changes = levelUpStats(source,preview);
      body = `<div class="level-up-screen"><small>LEVEL ${current} → ${target}</small><h2>What changes</h2><div class="level-up-stats">${changes.map(([label, before, after]) => `<div><span>${label}</span><small>${before}</small><i>→</i><b>${after}</b></div>`).join('')}</div><p>${features.length} new features${definitions.length ? ` · ${definitions.length} required choices` : ''}</p></div>`;
    } else if (step <= features.length) {
      const feature = features[step - 1];
      body = `<div class="level-up-screen feature"><small>NEW FEATURE · ${step}/${features.length}</small><h2>${esc(ruleLabel(feature.name))}</h2><div class="level-up-feature-meta"><span>Level ${target}</span><span>${esc(actionCode(feature.action))}</span></div><div class="level-up-rules">${rulesText(feature.fullText || feature.summary || 'No additional rules text.', preview)}</div>${feature.cost ? `<div class="feature-cool-cost">${feature.cost} COOL</div>` : ''}</div>`;
    } else body = `<div class="level-up-screen choices"><small>FINAL STEP</small><h2>${definitions.length || Feats.slots(source).includes(target) ? 'Make your choices' : 'Ready to level up'}</h2>${Feats.slots(source).includes(target)?levelUpFeatChoice(source,target,preview):''}${definitions.length ? definitions.map(({ feature, definition }) => levelUpChoiceField(feature, definition, preview)).join('') : Feats.slots(source).includes(target)?'':'<p>No new choices are required at this level.</p>'}<p class="muted">Level and choices save together and can be undone as one change.</p></div>`;
    const finalStep = step === totalSteps - 1;
    $('#levelUpWizard').innerHTML = `<div class="level-up-progress"><span>${step + 1}/${totalSteps}</span><i style="--progress:${Math.round((step + 1) / totalSteps * 100)}%"></i></div>${body}<menu class="level-up-nav"><button type="button" class="ghost" data-level-up-back ${step ? '' : 'disabled'}>Back</button>${finalStep ? `<button type="button" class="primary" data-level-up-finish="${target}" ${Feats.slots(source).includes(target)&&!Feats.validate(source,target,local.levelUpSelections.advancement).ok?'disabled':''}>Apply level ${target}</button>` : '<button type="button" class="primary" data-level-up-next>Next</button>'}</menu>`;
  }
  function openLevelUpWizard() {
    const target = D.level(state()) + 1;
    local.levelUpStep = 0;
    local.levelUpProfileId=Roster?.activeId();
    local.levelFeatSearch='';local.levelFeatCategory='all';
    local.levelUpSelections = Object.fromEntries(levelUpChoiceDefinitions(target).map(({ definition }) => [definition.key, S.clone(D.classState(state()).choices[definition.key] || (definition.count > 1 ? [] : ''))]));
    if(Feats.slots(state()).includes(target))local.levelUpSelections.advancement={featId:'',abilities:{},choices:{}};
    renderLevelUpWizard(); showDialog('#levelUpDialog');
  }

  function renderBuilder() {
    $$('#builderDialog [data-builder-tab]').forEach(button => button.classList.toggle('active', button.dataset.builderTab === local.builderTab));
    $('#builderSave').hidden = local.builderTab !== 'setup';
    if (local.builderTab === 'data') renderBuilderData();
    else if (local.builderTab === 'levelup') renderBuilderLevelUp();
    else { renderBuilderSetup(); syncBuilderChoices(); }
  }
  function openBuilder(tab = 'setup') { local.builderTab = ['setup', 'levelup', 'data'].includes(tab) ? tab : 'setup'; renderBuilder(); showDialog('#builderDialog'); }

  function collectBuilder() {
    return {
      name: $('#builderName').value, level: $('#builderLevel').value, species: $('#builderSpecies').value,
      speciesChoices: { skills: [$('#builderSpeciesSkill0')?.value || '', $('#builderSpeciesSkill1')?.value || ''], simpleWeapon: $('#builderSpeciesWeapon')?.value || '' },
      background: {
        skills: [$('#builderBgSkill0').value, $('#builderBgSkill1').value], tool: $('#builderBgTool').value.trim(), secondary: $('#builderBgSecondary').value.trim(),
        feat: $('#builderFeat').value, abilityMode: $('#builderAbilityMode').value,
        abilityChoices: $$('[data-builder-origin-ability]').map(element => element.value), resilientAbility: $('#builderResilient')?.value || '',
        skilledChoices: $$('[data-builder-skilled]').map(element => element.value.trim()), luckUsed: Origin.background(state()).luckUsed || 0
      },
      abilities: Object.fromEntries($$('[data-builder-ability]').map(input => [input.dataset.builderAbility, Number(input.value) || 10])),
      hpAuto: $('#builderHpAuto').checked, hpMax: $('#builderHpMax').value,
      classSkills: $$('[data-builder-class-skill]:checked').map(input => input.dataset.builderClassSkill),
      ancientLanguages: [$('#builderLanguage0').value, $('#builderLanguage1').value, $('#builderLanguage2').value],
      vehicles: [$('#builderVehicle0').value.trim(), $('#builderVehicle1').value.trim()], expertise: $('#builderExpertise').value,
      weaponMasteries: [$('#builderMastery0').value.trim(), $('#builderMastery1').value.trim()],
      manualSkills: Object.fromEntries($$('[data-builder-manual-skill]').map(select => [select.dataset.builderManualSkill, Number(select.value) || 0]))
    };
  }

  function openStatDetail(specifier) {
    const [kind, key = ''] = String(specifier || '').split(':');
    const source = state();
    let title = 'Stat', body = '', rollKind = '', rollKey = key;
    if (kind === 'ac') {
      const breakdown = D.armorBreakdown(source);
      title = `Armor Class ${breakdown.value}`;
      body = `<div class="formula-list">${breakdown.parts.map(([label, value]) => `<div class="formula-row"><span>${esc(label)}</span><b>${esc(value)}</b></div>`).join('')}</div><div class="stat-editor-note"><b>${source.character.acMode === 'manual' ? 'Manual AC' : 'Automatic AC'}</b><span>Automatic AC is calculated from worn armor, DEX, shield, equipped items, prepared relics and feature grants.</span></div><div class="detail-actions"><button type="button" class="small-btn primary" data-open-edit>Edit AC settings</button><button type="button" class="small-btn" data-jump-page="gearPage">Manage armor in Gear</button></div>`;
    } else if (kind === 'initiative') {
      const breakdown = D.initiativeBreakdown(source);
      title = `Initiative ${S.signed(breakdown.value)}`; rollKind = 'initiative';
      body = `<div class="formula-list">${breakdown.parts.map(([label, value]) => `<div class="formula-row"><span>${esc(label)}</span><b>${esc(value)}</b></div>`).join('')}</div>`;
    } else if (kind === 'speed') {
      const breakdown = D.speedBreakdown(source);
      title = `Speed ${breakdown.value} ft.`;
      body = `<div class="formula-list">${breakdown.parts.map(([label, value]) => `<div class="formula-row"><span>${esc(label)}</span><b>${esc(value)}</b></div>`).join('')}</div><div class="detail-actions"><button type="button" class="small-btn primary" data-open-edit>Edit base Speed</button><button type="button" class="small-btn" data-jump-page="gearPage">Manage equipped items</button></div>`;
    } else if (kind === 'encumbrance') {
      const load = D.encumbrance(source);
      title = `Load · ${load.statusLabel}`;
      body = `<label class="encumbrance-mode-editor">Encumbrance rule<select id="statEncumbranceMode"><option value="basic" ${load.mode === 'basic' ? 'selected' : ''}>Basic · STR ×15</option><option value="balanced" ${load.mode === 'balanced' ? 'selected' : ''}>Expedition · STR ×10</option><option value="variant" ${load.mode === 'variant' ? 'selected' : ''}>Variant · STR ×5</option></select></label><div class="formula-list load-formula ${load.status !== 'normal' ? 'load-alert' : ''}"><div class="formula-row"><span>Carried weight</span><b>${esc(weightLabel(load.weight))}</b></div><div class="formula-row"><span>Current limit (${esc(load.modeLabel)})</span><b>${esc(weightLabel(load.limit))}</b></div>${load.mode === 'variant' ? `<div class="formula-row"><span>Heavily encumbered · STR ×10</span><b>${esc(weightLabel(load.heavyLimit))}</b></div><div class="formula-row"><span>Maximum · STR ×15</span><b>${esc(weightLabel(load.standardLimit))}</b></div>` : ''}<div class="formula-row"><span>Push, Drag or Lift · STR ×30</span><b>${esc(weightLabel(load.pushDragLift))}</b></div><div class="formula-row"><span>Size multiplier</span><b>×${esc(load.sizeMultiplier)}</b></div>${load.speedPenalty ? `<div class="formula-row"><span>Speed penalty</span><b>−${load.speedPenalty} ft.</b></div>` : ''}</div><div class="stat-editor-note"><b>${esc(load.statusLabel)}</b><span>${load.mode === 'variant' ? `Over ${weightLabel(load.lightLimit)} reduces Speed by 10 ft. Over ${weightLabel(load.heavyLimit)} reduces Speed by 20 ft. and gives Disadvantage on relevant STR, DEX and CON attacks, checks and saves. ` : ''}A Backpack and everything inside it are carried whenever the Backpack is carried or worn on the back. Storage and ground items are excluded.</span></div><div class="detail-actions"><button type="button" class="small-btn primary" data-jump-page="gearPage">Manage carried items</button></div>`;
    } else if (kind === 'whipDc' || kind === 'relicDc') {
      const relic = kind === 'relicDc';
      const breakdown = D.dcBreakdown(relic ? 'relic' : 'whipRope', source);
      title = `${relic ? 'Relic' : 'Whip / Rope'} DC ${breakdown.value}`;
      body = `<div class="formula-list">${breakdown.parts.map(([label, value]) => `<div class="formula-row"><span>${esc(label)}</span><b>${esc(value)}</b></div>`).join('')}</div><div class="stat-editor-note"><b>Canonical Class DC</b><span>${relic ? 'Relic DC uses Intelligence.' : 'Whip and Adventurer’s Rope DC uses Dexterity.'} Active item and prepared relic bonuses are included automatically.</span></div>`;
    } else if (kind === 'condition') {
      const condition = Rules.CONDITIONS[key];
      title = Rules.conditionName(key);
      body = condition ? `<div class="condition-detail">${nl(condition.summary)}</div><div class="detail-actions"><button type="button" class="small-btn danger" data-condition-remove="${esc(key)}">Remove condition</button></div>` : '<span class="muted">No rules text available.</span>';
    } else if (kind === 'exhaustion') {
      const level = D.exhaustion(source);
      title = `Exhaustion ${level}`;
      body = `<div class="formula-list"><div class="formula-row"><span>All D20 Tests</span><b>${S.signed(D.d20Penalty(source))}</b></div><div class="formula-row"><span>Speed reduction</span><b>−${Rules.exhaustionSpeedPenalty(level)} ft.</b></div></div><p>Applies to weapon attacks, spell attacks, ability checks (including Initiative), skills and saving throws (including Death Saves). Each level gives −2 to D20 Tests and −5 ft. Speed. Damage, ability modifiers and Save DCs stay unchanged.</p><p>A completed Long Rest removes 1 level. At level 6, you die.${level >= 6 ? ' This character has reached level 6 Exhaustion.' : ''}</p>`;
    } else if (kind === 'save') {
      title = `${key} Save ${D.saveMod(key, source) == null ? 'AUTO FAIL' : S.signed(D.saveMod(key, source))}`; rollKind = 'save';
      const grants = D.saveProficiencySources(key, source);
      body = `<div class="formula-list">${D.saveBreakdown(key,source).parts.map(([label,value])=>`<div class="formula-row"><span>${esc(label)}</span><b>${esc(value)}</b></div>`).join('')}<div class="formula-row"><span>${esc(key)} ability check</span><b>${S.signed(D.abilityCheckMod(key,source))}</b></div></div>${grants.length ? `<div class="source-list">${grants.map(grant => `<span class="source-entry"><span>Saving Throw proficiency</span><small>${esc(grant)}</small></span>`).join('')}</div>` : ''}`;
    } else if (kind === 'skill') {
      title = `${key} ${S.signed(D.skillMod(key, source))}`; rollKind = 'skill';
      const grants = D.skillProficiencySources(key, source);
      const situational = D.situationalRollHints('skill', key, source);
      body = `<div class="formula-list">${D.skillBreakdown(key,source).parts.map(([label,value])=>`<div class="formula-row"><span>${esc(label)}</span><b>${esc(value)}</b></div>`).join('')}</div>${situational.length ? `<div class="situational-list">${situational.map(hint => `<div><b>${situationalIndicator([hint])} Situational ${hint.mode === 'advantage' ? 'Advantage' : 'Disadvantage'}</b><span>${esc(hint.condition)}</span><small>${esc(ruleLabel(hint.source))}</small></div>`).join('')}</div>` : ''}<div class="source-list">${grants.map(entry => `<span class="source-entry"><span>${entry.status === 2 ? 'Expertise' : 'Proficiency'}</span><small>${esc(ruleLabel(entry.source))}</small></span>`).join('') || '<span class="muted">No proficiency grant.</span>'}</div><button type="button" class="small-btn primary top-gap" data-open-builder>Edit proficiencies & masteries</button>`;
    }
    if (rollKind) {
      const effective = D.effectiveRollMode(rollKind, rollKey, source);
      const manual = rollKind === 'initiative' ? source.character.rollModes.initiative : source.character.rollModes[rollKind === 'save' ? 'saves' : 'skills']?.[rollKey] || 'normal';
      body += effective.locked ? `<div class="locked-roll"><b>${rollIndicator(effective)} Forced roll state</b><span>${esc(effective.sources.join(', '))}. Remove or change the source to unlock it.</span></div>` : `<label>Manual roll mode<select data-roll-mode="${rollKind}" data-roll-key="${esc(rollKey)}"><option value="normal" ${manual === 'normal' ? 'selected' : ''}>Normal</option><option value="advantage" ${manual === 'advantage' ? 'selected' : ''}>Advantage</option><option value="disadvantage" ${manual === 'disadvantage' ? 'selected' : ''}>Disadvantage</option></select></label>`;
    }
    $('#statTitle').textContent = title;
    $('#statBody').innerHTML = body;
    showDialog('#statDialog');
  }

  function renderMoneyDialog() {
    const summary = D.currencySummary(state());
    if (!GearRules.CURRENCY_BY_ID.has(local.activeCurrencyId)) local.activeCurrencyId = summary.favoriteId;
    const active = GearRules.currency(local.activeCurrencyId);
    const wallet = summary.wallets[active.id] || { g: 0, s: 0, c: 0 };
    const currencyOptions = GearRules.WORLD_CURRENCIES.map(currency => `<option value="${currency.id}" ${currency.id === active.id ? 'selected' : ''}>${esc(currency.region)} · ${esc(currency.name)}</option>`).join('');
    if (!GearRules.CURRENCY_BY_ID.has(local.exchangeToId) || local.exchangeToId === active.id) local.exchangeToId = GearRules.WORLD_CURRENCIES.find(currency => currency.id !== active.id)?.id || 'generic';
    const exchangeOptions = GearRules.WORLD_CURRENCIES.filter(currency => currency.id !== active.id).map(currency => `<option value="${currency.id}" ${currency.id === local.exchangeToId ? 'selected' : ''}>${esc(currency.region)} · ${esc(currency.name)}</option>`).join('');
    const ownedRows = summary.owned.sort((a, b) => Number(b.id === summary.favoriteId) - Number(a.id === summary.favoriteId) || a.region.localeCompare(b.region)).map(currency => `<button type="button" class="currency-account ${currency.id === active.id ? 'active' : ''}" data-currency-select="${currency.id}"><span><b>${currency.id === summary.favoriteId ? '★ ' : ''}${esc(currency.name)}</b><small>${esc(currency.region)}</small></span><em>${currency.wallet.g} G · ${currency.wallet.s} S · ${currency.wallet.c} C</em></button>`).join('');
    const total = D.cpCoins(summary.totalCp);
    const transactions = [...(state().character.gear.currencyTransactions || [])].reverse().slice(0, 8).map(entry => {
      const from = GearRules.currency(entry.fromId), to = GearRules.currency(entry.toId);
      const sent = D.cpCoins(entry.sentCp), received = D.cpCoins(entry.receivedCp);
      return `<div class="exchange-history-row"><span><b>${esc(from.name)} → ${esc(to.name)}</b><small>${new Date(entry.at).toLocaleDateString()} · fee ${entry.feePercent}%</small></span><em>${sent.g} G ${sent.s} S ${sent.c} C<br>→ ${received.g} G ${received.s} S ${received.c} C</em></div>`;
    }).join('') || '<div class="empty">No exchanges yet.</div>';
    $('#moneyDialog').innerHTML = `<form method="dialog" id="moneyForm"><div class="dialog-head"><strong>World Currencies</strong><button value="cancel" class="icon-btn" aria-label="Close">×</button></div><div class="currency-total"><span><small>TOTAL VALUE</small><b>${total.g} G · ${total.s} S · ${total.c} C</b></span><small>1 G = 10 S = 100 C</small></div><div class="currency-display-mode"><span>Top display</span><button type="button" class="filter-btn ${summary.mode === 'total' ? 'active' : ''}" data-currency-display="total">TOTAL VALUE</button><button type="button" class="filter-btn ${summary.mode === 'favorite' ? 'active' : ''}" data-currency-display="favorite">FAVORITE ONLY</button></div><div class="currency-owned"><div class="dialog-subhead"><b>Owned currencies</b><small>Tap an account to edit its actual coins.</small></div>${ownedRows}</div><label>Currency to manage<select id="moneyCurrencySelect">${currencyOptions}</select></label><div class="currency-editor-head"><span><b>${esc(active.name)}</b><small>${esc(active.region)}</small></span><button type="button" class="small-btn ${active.id === summary.favoriteId ? 'primary' : ''}" data-currency-favorite="${active.id}">${active.id === summary.favoriteId ? '★ Favorite' : '☆ Set favorite'}</button></div><p class="muted">Enter an amount, then choose Add or Remove.</p><div class="money-edit-grid">${[['g', 'G', 'gold'], ['s', 'S', 'silver'], ['c', 'C', 'copper']].map(([key, letter, metal]) => `<label><i class="currency-coin ${metal}">${letter}</i><span><b>${esc(active.denominations[key])}</b><small>Owned: ${Math.max(0, Number(wallet[key]) || 0)}</small></span><input id="money${key.toUpperCase()}Delta" type="number" inputmode="numeric" min="0" step="1" value="" placeholder="0"></label>`).join('')}</div><div class="money-change-actions"><button type="submit" name="moneyOperation" value="add" class="primary money-apply">+ Add</button><button type="submit" name="moneyOperation" value="remove" class="danger money-apply">− Remove</button></div><details class="currency-exchange"><summary>Exchange currency</summary><div class="exchange-route"><span><small>FROM</small><b>${esc(active.name)}</b></span><i>→</i><label><small>TO</small><select id="exchangeCurrencyTo">${exchangeOptions}</select></label></div><div class="exchange-amounts">${[['G', 'gold'], ['S', 'silver'], ['C', 'copper']].map(([letter, metal]) => `<label><i class="currency-coin ${metal}">${letter}</i><input id="exchange${letter}" type="number" min="0" inputmode="numeric" value="" placeholder="0"></label>`).join('')}</div><label>Exchange fee (%)<input id="exchangeFee" type="number" min="0" max="100" step="0.5" value="0"></label><button type="button" class="small-btn primary" data-currency-exchange>Exchange</button><div class="exchange-history"><div class="dialog-subhead"><b>Recent exchanges</b><small>Stored with the character.</small></div>${transactions}</div></details><menu><button value="cancel" class="ghost">Close</button></menu></form>`;
  }

  function openMoney() {
    local.activeCurrencyId = D.currencySummary(state()).favoriteId;
    renderMoneyDialog();
    showDialog('#moneyDialog');
  }
  function findGearItem(id) { return allGearItems().find(record => record.item.id === id)?.item || null; }
  function itemType(item) {
    if (item?.isContainer) return 'container';
    if (D.isShield(item)) return 'shield';
    if (D.isArmor(item)) return 'armor';
    if (D.isWeapon(item)) return 'weapon';
    return item?.itemType || 'item';
  }
  function editorValue(id, value = '') { const field = $(id); if (field) field.value = value ?? ''; }
  function syncItemEditorControls() {
    const type = $('#itemEditType').value;
    if (type === 'container') $('#itemEditContainer').checked = true;
    if (type === 'shield' && !Number($('#itemEditAcBonus').value)) $('#itemEditAcBonus').value = 2;
    $('#itemEditEquipped').disabled = $('#itemEditContainer').checked || !!$('#itemEditStoredIn').value;
    $('#itemEditAttuned').disabled = !$('#itemEditAttunement').checked;
    $('#itemEditLocation').disabled = !!$('#itemEditStoredIn').value || $('#itemEditEquipped').checked;
    $('#itemEditCapacity').disabled = !$('#itemEditContainer').checked;
    $('#itemEditCapacity').closest('label').hidden = !$('#itemEditContainer').checked;
    $('#itemEditQuantity').min = $('#itemEditConsumable').checked ? '0' : '1';
    for (const id of ['itemEditDamage','itemEditDamageType','itemEditWeaponRange','itemEditRange','itemEditProperties','itemEditDamageAbility','itemEditAttackAbility','itemEditMastery','itemEditAttackBonus','itemEditDamageBonus']) $('#'+id).closest('label').hidden = type !== 'weapon';
    for (const id of ['itemEditArmorBase','itemEditArmorDex','itemEditArmorDexCap']) $('#'+id).closest('label').hidden = type !== 'armor';
    $('#itemEditAcBonus').closest('label').hidden = !['armor','shield','item'].includes(type);
    $('#itemEditArmorDexCap').closest('label').hidden = type!=='armor'||$('#itemEditArmorDex').value!=='capped';

  }
  function itemBaseOptions(extra = []) {
    local.itemBases = window.CharacterEquipment.bases(extra);
    const selected = $('#itemEditBase').value;
    $('#itemEditBase').innerHTML = '<option value="">Custom / no base</option>' + local.itemBases.map(item=>`<option value="${esc(item.id)}" ${item.id===selected?'selected':''}>${esc(item.name)} · ${esc(item.source || item.itemType)}</option>`).join('');
  }
  function itemEditorMetadata(type) {
    const base = S.clone(local.itemDefinition || {}), original = local.itemOriginal || {};
    const raw = S.clone(base.raw || {});
    const properties = $('#itemEditProperties').value.split(';').map(value=>value.trim()).filter(Boolean);
    for(const key of ['damage','weapon_category','weapon_range','armor_category','armor_class','properties','range','throw_range','mastery','two_handed_damage']) delete raw[key];
    const out = { baseItemId:base.baseItemId || '', baseItemName:base.baseItemName || '', baseSource:base.baseSource || '', raw, properties:type==='weapon'?properties:[],
      damageAbility:type==='weapon'?$('#itemEditDamageAbility').value:'auto', firearm:type==='weapon'&&!!base.firearm, rangeLabel:type==='weapon'?$('#itemEditRange').value.trim():'', rangeText:type==='weapon'?$('#itemEditRange').value.trim():'',
      masteryWeapon:type==='weapon'?(base.masteryWeapon || base.baseItemName || original.masteryWeapon || ''):'', category:type==='weapon'?`${base.raw?.weapon_category || 'Custom'} ${$('#itemEditWeaponRange').value} Weapon`:type==='armor'?(base.raw?.armor_category || 'Custom')+' Armor':type==='shield'?'Shield':type==='container'?'Container':'Custom Item' };
    if(type==='weapon') {
      raw.weapon_range=$('#itemEditWeaponRange').value; raw.weapon_category=base.raw?.weapon_category || 'Custom'; raw.name=out.masteryWeapon || $('#itemEditName').value;
      raw.properties=properties.map(name=>({name}));
      if(base.raw?.throw_range)raw.throw_range=S.clone(base.raw.throw_range);
    }
    if(type==='armor')raw.armor_category=base.raw?.armor_category || 'Custom';
    return out;
  }
  function applyItemBase(base, automatic = false) {
    local.itemDefinition = window.CharacterEquipment.mechanics(base);
    local.itemAutoBase = automatic;
    const definition=window.CharacterEquipment.normalizeBase(base);
    $('#itemEditType').value=definition.itemType;
    for(const [id,value] of Object.entries({itemEditDamage:definition.damage || '',itemEditDamageType:definition.damageType || '',itemEditAttackAbility:definition.attackAbility || '',itemEditMastery:definition.mastery || '',
      itemEditRange:definition.itemType==='weapon'?D.weaponRange(definition):'',itemEditProperties:(definition.properties || []).join('; '),itemEditDamageAbility:definition.damageAbility || ((definition.properties || []).includes('Firearm')?'none':'auto'),
      itemEditWeaponRange:definition.raw?.weapon_range || 'Melee',itemEditWeight:definition.weight ?? '',itemEditArmorBase:definition.armorBase ?? '',itemEditArmorDex:definition.armorDex || 'full',itemEditArmorDexCap:definition.armorDexCap ?? 2,itemEditAcBonus:definition.acBonus || 0})) editorValue('#'+id,value);
    $('#itemEditContainer').checked=!!definition.isContainer;
    $('#itemEditBase').value=base.id;
    if($('#itemEditName').value.trim().toLowerCase()===base.name.toLowerCase()) {editorValue('#itemEditPrice',base.cost?.quantity ?? '');editorValue('#itemEditCurrency',base.cost?.unit || 'gp');}
    $('#itemEditDetection').textContent=`Based on ${base.name}. Base stats filled. Add special material or enchantment rules in Description & special rules.`;
    syncItemEditorControls(); updateItemDraftPreview();
  }
  function detectItemBase() {
    const matches=window.CharacterEquipment.detect($('#itemEditName').value,local.itemBases || []);
    if(matches.length===1) {
      const base=matches[0];
      if(!$('#itemEditId').value && !local.itemManual && (!local.itemDefinition?.baseItemId || local.itemAutoBase)) applyItemBase(base,true);
      else $('#itemEditDetection').innerHTML=`Detected ${esc(base.name)} · ${esc(base.itemType)}. <button type="button" class="small-btn" data-item-base-apply="${esc(base.id)}">Use ${esc(base.name)} base</button>`;
    } else $('#itemEditDetection').textContent=matches.length?'Several source profiles match. Choose a Base item.':local.itemDefinition?.baseItemName?`Based on ${local.itemDefinition.baseItemName}.`:'Choose a Base item, or enter custom stats below.';
  }
  function updateItemDraftPreview() {
    const descriptionOpen = !!$('#itemEditPreview .item-description-preview')?.open;
    const type=$('#itemEditType').value;
    const draft={...itemEditorMetadata(type),id:'@draft',name:$('#itemEditName').value || 'Custom item',itemType:type,location:'equipped',damage:$('#itemEditDamage').value,damageType:$('#itemEditDamageType').value,
      attackAbility:$('#itemEditAttackAbility').value,attackBonus:Number($('#itemEditAttackBonus').value)||0,damageBonus:Number($('#itemEditDamageBonus').value)||0,mastery:$('#itemEditMastery').value};
    if(type==='weapon') {
      const source=state(),preview={...source,character:{...source.character,gear:{...source.character.gear,weapons:[],inventory:[draft]}}};
      const weapon=D.weaponAttacks(preview)[0];
      $('#itemEditPreview').innerHTML=`<b>Weapon · ${esc(draft.name)}</b><span>When equipped: HIT ${S.signed(weapon.hit)} · ${esc(weapon.damage)} · ${esc(weapon.rangeText)}</span><small>${esc(draft.properties.join(' · '))}${draft.mastery?` · Mastery: ${esc(draft.mastery)} (requires training)`:''}</small>${draft.damageAbility==='none'?'<small>Firearm: no ability modifier in damage. Attack bonus is unchanged.</small>':''}${!draft.damage?'<small>Add the weapon’s damage dice before saving.</small>':''}`;
    } else $('#itemEditPreview').innerHTML=`<b>${esc(type==='armor'?'Armor':type==='shield'?'Shield':type==='container'?'Container':'Item')}</b>${type==='armor'?`<span>AC ${esc($('#itemEditArmorBase').value || '?')}${$('#itemEditArmorDex').value==='none'?'':$('#itemEditArmorDex').value==='capped'?` + DEX (max ${esc($('#itemEditArmorDexCap').value)})`:' + DEX'}</span>`:type==='shield'?`<span>AC +${esc($('#itemEditAcBonus').value)}</span>`:''}`;
    $('#itemEditPreview').insertAdjacentHTML('beforeend',`<details class="item-description-preview" ${descriptionOpen?'open':''}><summary>Description &amp; rules</summary>${itemDescriptionHtml({...draft,description:$('#itemEditDescription').value})}</details>`);
  }
  function openItemEditor(id = '') {
    const item = id ? findGearItem(id) : null;
    local.itemOriginal=S.clone(item || {}); local.itemDefinition=S.clone(item || {}); local.itemManual=false; local.itemAutoBase=false;
    const context = gearContext();
    const draft = item || { id: '@new-item', location: 'carried', containerId: '', isContainer: false };
    local.activeItemId = item?.id || '';
    $('#itemEditTitle').textContent = item ? 'Edit Item' : 'Custom Item';
    $('#itemEditForm .item-mechanics').open=false;
    $('#itemEditId').value = item?.id || '';
    $('#itemEditLibraryId').value = item?.libraryId || '';
    $('#itemEditSaveHomebrew').checked = !item || !!item?.userHomebrew;
    $('#itemEditName').value = item?.name || '';
    $('#itemEditType').value = itemType(draft);
    $('#itemEditLocation').value = item?.location || 'carried';
    $('#itemEditQuantity').value = item?.quantity ?? 1;
    $('#itemEditWeight').value = item?.weight ?? item?.raw?.weight ?? '';
    $('#itemEditCapacity').value = item?.capacityWeight ?? '';
    $('#itemEditContainer').checked = !!item?.isContainer;
    $('#itemEditStoredIn').innerHTML = itemContainerOptions(draft, context);
    $('#itemEditStoredIn').value = item?.containerId || '';
    $('#itemEditEquipped').checked = D.isItemEquipped(item);
    $('#itemEditAttunement').checked = !!item?.attunement;
    $('#itemEditAttuned').checked = !!item?.isAttuned;
    $('#itemEditConsumable').checked = !!item?.isConsumable;
    editorValue('#itemEditPrice', item?.cost?.quantity ?? item?.raw?.cost?.quantity ?? '');
    editorValue('#itemEditCurrency', item?.cost?.unit || item?.raw?.cost?.unit || 'gp');
    editorValue('#itemEditDamage', item?.damage || item?.raw?.damage?.damage_dice || '');
    editorValue('#itemEditDamageType', item?.damageType || item?.raw?.damage?.damage_type?.name || '');
    editorValue('#itemEditAttackAbility', item?.attackAbility || '');
    editorValue('#itemEditMastery', item?.mastery || item?.raw?.mastery?.name || item?.raw?.mastery || '');
    editorValue('#itemEditArmorBase', item?.armorBase ?? '');
    editorValue('#itemEditArmorDex', item?.armorDex || 'full');
    editorValue('#itemEditArmorDexCap', item?.armorDexCap ?? 2);
    editorValue('#itemEditAcBonus', item?.acBonus ?? (D.isShield(item) ? item?.raw?.armor_class?.base ?? 2 : 0));
    editorValue('#itemEditSpeedBonus', item?.speedBonus ?? 0);
    editorValue('#itemEditInitiativeBonus', item?.initiativeBonus ?? 0);
    editorValue('#itemEditAttackBonus', item?.attackBonus ?? 0);
    editorValue('#itemEditDamageBonus', item?.damageBonus ?? 0);
    editorValue('#itemEditResistance', item?.resistance || '');
    editorValue('#itemEditImmunity', item?.immunity || '');
    editorValue('#itemEditVulnerability', item?.vulnerability || '');
    editorValue('#itemEditConditionImmunity', item?.conditionImmunity || '');
    editorValue('#itemEditActionName', item?.actionName || '');
    editorValue('#itemEditActionType', item?.actionType || '');
    editorValue('#itemEditActionDamage', item?.actionDamage || '');
    $('#itemEditActionAttack').checked = !!item?.actionIsAttack;
    editorValue('#itemEditActionSummary', item?.actionSummary || '');
    $('#itemEditDescription').value = item?.description || '';
    $('#itemEditNotes').value = item?.notes || '';
    itemBaseOptions();
    editorValue('#itemEditBase',item?.baseItemId || '');
    editorValue('#itemEditRange',item && D.isWeapon(item)?D.weaponRange(item):'');
    editorValue('#itemEditWeaponRange',item?.raw?.weapon_range || (/ranged/i.test(item?.category || '')?'Ranged':'Melee'));
    editorValue('#itemEditProperties',item?D.weaponProperties(item).join('; '):'');
    editorValue('#itemEditDamageAbility',item?.damageAbility || (item && D.weaponProperties(item).some(value=>/^Firearm\*?$/.test(value))?'none':'auto'));
    $('#itemEditDetection').textContent=item?.baseItemName?`Based on ${item.baseItemName}.`:'Choose a Base item, or type a name such as Adamantine Dagger.';
    updateItemDraftPreview();
    if(item)detectItemBase();

    syncItemEditorControls();
    showDialog('#itemEditDialog');
    $('#itemEditDialog').scrollTop=0;
  }

  function renderNpcRelationsEditor() {
    const source = state();
    const byId = new Map(source.campaign.npcs.map(npc => [npc.id, npc]));
    const used = new Set(local.pendingNpcRelations.map(relation => relation.npcId));
    const outgoing = local.pendingNpcRelations.map((relation, index) => {
      const target = byId.get(relation.npcId);
      if (!target) return '';
      return `<div class="npc-relation-row"><span><b>${esc(target.name)}</b><small>${esc(relation.type || 'Related')}</small></span><button type="button" data-npc-relation-remove="${index}" aria-label="Remove relation">×</button></div>`;
    }).join('');
    const incoming = local.activeNpcId ? source.campaign.npcs.filter(npc => (npc.relations || []).some(relation => relation.npcId === local.activeNpcId)).map(npc => {
      const relation = (npc.relations || []).find(candidate => candidate.npcId === local.activeNpcId);
      return `<div class="npc-relation-row incoming"><span><b>${esc(npc.name)}</b><small>${esc(relation?.type || 'Related')} · links to this NPC</small></span></div>`;
    }).join('') : '';
    $('#npcRelationsList').innerHTML = `${outgoing ? `<div class="npc-relation-group"><small>LINKS FROM THIS NPC</small>${outgoing}</div>` : ''}${incoming ? `<div class="npc-relation-group"><small>LINKS TO THIS NPC</small>${incoming}</div>` : ''}${!outgoing && !incoming ? '<div class="empty compact">No linked NPCs.</div>' : ''}`;
    $('#npcRelationTarget').innerHTML = `<option value="">Choose NPC…</option>${source.campaign.npcs.filter(npc => npc.id !== local.activeNpcId && !used.has(npc.id)).sort((a, b) => a.name.localeCompare(b.name)).map(npc => `<option value="${esc(npc.id)}">${esc(npc.name)}</option>`).join('')}`;
    $('#npcRelationType').value = '';
  }

  function openNpc(id = '') {
    const npc = state().campaign.npcs.find(item => item.id === id) || {};
    local.activeNpcId = npc.id || '';
    local.pendingNpcImage = npc.image || '';
    local.pendingNpcThumbnail = npc.thumbnail || '';
    local.pendingNpcRelations = S.clone(npc.relations || []);
    $('#npcId').value = npc.id || '';
    $('#npcName').value = npc.name || '';
    $('#npcProfession').value = npc.profession || npc.tag || '';
    $('#npcNationality').value = npc.nationality || '';
    $('#npcLocation').value = npc.location || '';
    $('#npcNotes').value = npc.notes || '';
    $('#npcImageStorage').value = '';
    $('#npcImageCamera').value = '';
    $('#npcImagePreview').innerHTML = local.pendingNpcImage ? `<img src="${esc(local.pendingNpcImage)}" alt="">` : '<span>No portrait</span>';
    $('#npcDeleteBtn').hidden = !npc.id;
    renderNpcRelationsEditor();
    showDialog('#npcDialog');
  }

  function openJournal(id = '') {
    const source = state();
    const entry = source.campaign.journal.find(item => item.id === id) || {};
    local.activeJournalId = entry.id || '';
    $('#journalId').value = entry.id || '';
    $('#journalTitle').value = entry.title || '';
    $('#journalType').value = entry.type || 'session';
    $('#journalDate').value = entry.date || '';
    $('#journalLocation').value = entry.location || '';
    $('#journalBody').value = entry.body || '';
    $('#journalFavorite').checked = !!entry.favorite;
    const checked = (list, value) => (list || []).includes(value) ? 'checked' : '';
    const npcs = [...source.campaign.npcs].sort((a, b) => a.name.localeCompare(b.name)).map(npc => `<label><input type="checkbox" data-journal-link="npc" value="${esc(npc.id)}" ${checked(entry.npcIds, npc.id)}><span>${esc(npc.name)}</span></label>`).join('') || '<span class="muted">No NPCs available.</span>';
    const items = D.inventory(source).sort((a, b) => a.name.localeCompare(b.name)).map(item => `<label><input type="checkbox" data-journal-link="item" value="${esc(item.id)}" ${checked(entry.itemIds, item.id)}><span>${esc(item.name)}</span></label>`).join('') || '<span class="muted">No items available.</span>';
    const relics = source.classes.treasureHunter.relics.map(owned => ({ owned, definition: Relics.find(relic => relic.id === owned.relicId) })).filter(record => record.definition).sort((a, b) => a.definition.name.localeCompare(b.definition.name)).map(record => `<label><input type="checkbox" data-journal-link="relic" value="${esc(record.owned.instanceId)}" ${checked(entry.relicIds, record.owned.instanceId)}><span>${esc(ruleLabel(record.definition.name))}</span></label>`).join('') || '<span class="muted">No relics available.</span>';
    $('#journalLinkFields').innerHTML = `<div class="journal-link-group"><b>NPCs</b>${npcs}</div><div class="journal-link-group"><b>Items</b>${items}</div><div class="journal-link-group"><b>Relics</b>${relics}</div>`;
    $('#journalDeleteBtn').hidden = !entry.id;
    showDialog('#journalDialog');
  }
  function openBio() {
    const bio = state().character.bio || {};
    $('#bioFields').innerHTML = `<div class="bio-form">${BIO_FIELDS.map(([key, label]) => `<label>${esc(label)}${LONG_BIO.has(key) ? `<textarea rows="${key === 'backstory' ? 7 : 3}" data-bio-field="${key}">${esc(bio[key] || '')}</textarea>` : `<input data-bio-field="${key}" value="${esc(bio[key] || '')}">`}</label>`).join('')}</div>`;
    showDialog('#bioDialog');
  }

  function downloadJson(filename, payload) {
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    setTimeout(() => { URL.revokeObjectURL(link.href); link.remove(); }, 1000);
  }

  function parseBackgroundSelections(description = '') {
    const selected = { skills: [], tool: '', secondary: '', abilityChoices: [], abilityMode: '+2/+1' };
    const skills = description.match(/Skills?:\s*([^\n.]+)/i);
    if (skills) selected.skills = skills[1].split(/,| and /i).map(value => value.trim()).filter(Boolean).slice(0, 2);
    const tool = description.match(/Tool:\s*([^\n.]+)/i); if (tool) selected.tool = tool[1].trim();
    const secondary = description.match(/(?:Vehicle|Instrument|Game(?: Set)?):\s*([^\n.]+)/i); if (secondary) selected.secondary = secondary[1].trim();
    const ability = description.match(/Ability Scores?:\s*([^\n.]+)/i);
    const map = { Strength: 'STR', Dexterity: 'DEX', Constitution: 'CON', Intelligence: 'INT', Wisdom: 'WIS', Charisma: 'CHA' };
    const bonuses = [];
    if (ability) for (const match of ability[1].matchAll(/\+(\d)\s+(Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma)/gi)) {
      const normalized = match[2].charAt(0).toUpperCase() + match[2].slice(1).toLowerCase();
      if (map[normalized]) bonuses.push([map[normalized], Number(match[1])]);
    }
    selected.abilityMode = bonuses.some(([, bonus]) => bonus === 2) ? '+2/+1' : '+1/+1/+1';
    selected.abilityChoices = bonuses.sort((a, b) => b[1] - a[1]).map(([key]) => key);
    return selected;
  }

  function inferCharacterCraftLevel(payload) {
    for (const candidate of [payload.level, payload.characterLevel, payload.levelNumber]) {
      const value = Number(candidate); if (value >= 1 && value <= 20) return value;
    }
    for (const classEntry of Array.isArray(payload.class) ? payload.class : []) {
      const direct = Number(classEntry.level); if (direct >= 1 && direct <= 20) return direct;
      const levels = Object.keys(classEntry.hpGainedPerLevel || {}).map(Number).filter(Number.isFinite);
      if (levels.length) return Math.max(...levels);
    }
    return 1;
  }

  function importedItems(payload) {
    const items = payload.inventory || payload.items || payload.equipment;
    if (!Array.isArray(items)) return [];
    return items.map((source, index) => {
      if (typeof source === 'string') return { id: `import-item-${index + 1}`, name: source, quantity: 1, location: 'carried', modifiers: [] };
      return {
        ...S.clone(source), id: source.id || source.uid || `import-item-${index + 1}`,
        name: source.name || source.itemName || 'Imported item', quantity: Number(source.quantity) || 1,
        location: S.ITEM_LOCATIONS.includes(source.location) ? source.location : 'carried', modifiers: Array.isArray(source.modifiers) ? source.modifiers : []
      };
    });
  }

  function importCharacterCraft(payload) {
    const next = S.fresh();
    const c = next.character;
    c.name = payload.name || 'Imported Character';
    c.level = inferCharacterCraftLevel(payload);
    const abilityMap = { Strength: 'STR', Dexterity: 'DEX', Constitution: 'CON', Intelligence: 'INT', Wisdom: 'WIS', Charisma: 'CHA', STR: 'STR', DEX: 'DEX', CON: 'CON', INT: 'INT', WIS: 'WIS', CHA: 'CHA' };
    const finalAbilities = {};
    for (const [key, value] of Object.entries(payload.attributes || payload.abilities || {})) if (abilityMap[key] && Number.isFinite(Number(value))) finalAbilities[abilityMap[key]] = Number(value);
    const species = typeof payload.species === 'string' ? { name: payload.species } : (payload.species || {});
    if (species.name) {
      c.race = species.name;
      c.origin.species = species.name;
      c.origin.speciesChoices.skills = Array.isArray(species.skillProficiencies) ? species.skillProficiencies.slice(0, 2) : [];
      c.origin.speciesChoices.simpleWeapon = Array.isArray(species.proficiency) ? species.proficiency.find(value => Origin.SIMPLE_WEAPONS.includes(value)) || '' : '';
    }
    const background = typeof payload.background === 'string' ? { name: payload.background, description: '' } : (payload.background || {});
    if (background.name) {
      const parsed = parseBackgroundSelections(background.description || '');
      const rawFeat = (Array.isArray(background.features) && background.features[0]?.name) || String(background.name).split(' - ').pop();
      c.origin.background = { ...c.origin.background, ...parsed, feat: Object.prototype.hasOwnProperty.call(Origin.BACKGROUND.feats, rawFeat) ? rawFeat : '', name: Origin.BACKGROUND.name };
      c.bio.background = background.name;
    }
    const bonuses = Origin.abilityBonuses(next);
    for (const ability of S.A) c.abilities[ability] = Math.max(1, Math.min(30, Number(finalAbilities[ability] ?? 10) - Number(bonuses[ability] || 0)));
    const hpPerLevel = Array.isArray(payload.class) ? payload.class[0]?.hpGainedPerLevel : null;
    if (hpPerLevel && typeof hpPerLevel === 'object') {
      const total = Object.values(hpPerLevel).reduce((sum, value) => sum + (Number(value) || 0), 0);
      if (total > 0) c.hp = { current: total, max: total, temp: 0, auto: false };
    } else if (payload.hp && typeof payload.hp === 'object') {
      c.hp.current = Number(payload.hp.current) || c.hp.current;
      c.hp.max = Number(payload.hp.max || payload.maxHp) || c.hp.max;
      c.hp.temp = Number(payload.hp.temp) || 0;
      c.hp.auto = payload.hp.auto !== false;
    }
    if (typeof payload.image === 'string') c.portrait = payload.image;
    c.gear.inventory = importedItems(payload);
    if (payload.bio && typeof payload.bio === 'object') c.bio = { ...c.bio, ...payload.bio };
    if (payload.treasureHunter && typeof payload.treasureHunter === 'object') next.classes.treasureHunter = { ...next.classes.treasureHunter, ...S.clone(payload.treasureHunter) };
    if (Array.isArray(payload.relics)) next.classes.treasureHunter.relics = S.clone(payload.relics);
    return S.normalize(next);
  }

  function importSimple(payload) {
    const next = S.fresh();
    const c = next.character;
    c.name = payload.name || '';
    c.level = Math.max(1, Math.min(20, Number(payload.level) || 1));
    c.race = payload.species || payload.race || '';
    c.origin.species = c.race;
    for (const ability of S.A) if (payload.abilities?.[ability] != null) c.abilities[ability] = Number(payload.abilities[ability]) || 10;
    if (payload.hp && typeof payload.hp === 'object') c.hp = { ...c.hp, ...payload.hp };
    if (payload.skills && typeof payload.skills === 'object') c.skills = { ...payload.skills };
    if (payload.gear && typeof payload.gear === 'object') c.gear = { ...c.gear, ...S.clone(payload.gear) };
    if (payload.bio && typeof payload.bio === 'object') c.bio = { ...c.bio, ...payload.bio };
    if (payload.treasureHunter && typeof payload.treasureHunter === 'object') next.classes.treasureHunter = { ...next.classes.treasureHunter, ...S.clone(payload.treasureHunter) };
    return S.normalize(next);
  }

  function parseImport(text) {
    const payload = window.CharacterImport.validate(window.CharacterImport.parse(text));
    if (payload && Array.isArray(payload.profiles)) return { kind: 'roster', data: payload };
    if (payload?.character && payload?.classes) return { kind: 'native', data: payload };
    if (payload?.classKey === 'occultist' && payload?.sciences) return { kind: 'occultist', data: window.OccultistLegacyImportV10.convert(payload) };
    if (payload?.name && (payload.species || payload.attributes) && (Array.isArray(payload.class) || payload.background)) return { kind: 'character-craft', data: importCharacterCraft(payload) };
    if (payload?.format || payload?.name || payload?.abilities) return { kind: 'simple', data: importSimple(payload) };
    throw new Error('JSON format not recognized.');
  }

  function applyImportText(text) {
    const parsed = parseImport(text);
    if (parsed.kind === 'roster') {
      if (!Roster?.importAll(parsed.data)) throw new Error('Roster could not be imported.');
      if (parsed.data.homebrew) Homebrew?.importAll(parsed.data.homebrew, 'merge');
    } else {
      if (!Roster?.importCharacter?.(parsed.data, parsed.data.character?.name || 'Imported Character')) throw new Error('Character could not be added to the roster.');
    }
    if ($('#charactersDialog')?.open) renderRoster();
    return parsed.kind;
  }

  let importRequest = 0;
  function openImport() {
    importRequest++;
    $('#applyImport').disabled = false;
    $('#importText').value = '';
    $('#importFile').value = '';
    $('#importReport').textContent = 'Every import adds new characters, including roster files. Existing characters are never replaced.';
    showDialog('#importDialog');
  }

  function catalogDestinationOptions(selected = 'location:carried') {
    const context = gearContext();
    const locations = Object.entries(LOCATION_LABELS).map(([key, label]) => `<option value="location:${key}" ${selected === `location:${key}` ? 'selected' : ''}>${esc(label)}</option>`).join('');
    const containers = context.containers.sort((a, b) => a.name.localeCompare(b.name)).map(container => `<option value="container:${esc(container.id)}" ${selected === `container:${container.id}` ? 'selected' : ''}>Inside ${esc(container.name)}</option>`).join('');
    return `<optgroup label="Location">${locations}</optgroup>${containers ? `<optgroup label="Containers">${containers}</optgroup>` : ''}`;
  }

  function selectedCatalogDestination() {
    const value = $('#itemDestination')?.value || 'location:carried';
    if (value.startsWith('container:')) return { containerId: value.slice('container:'.length) };
    return { location: value.startsWith('location:') ? value.slice('location:'.length) : 'carried', containerId: '' };
  }

  function startingPurchaseList() {
    const purchases = allGearItems().map(record => record.item).filter(item => item.startingPurchase);
    if (!purchases.length) return '<div class="starting-purchase-list empty compact">No starting gear purchased yet.</div>';
    return `<div class="starting-purchase-list">${purchases.sort((a, b) => a.name.localeCompare(b.name)).map(item => `<div class="starting-purchase-row"><span><b>${esc(item.name)}</b><small>${gpLabel(item.startingCostCp)}</small></span><button type="button" data-starting-remove="${esc(item.id)}" aria-label="Refund ${esc(item.name)}">×</button></div>`).join('')}</div>`;
  }

  function renderStartingShopStatus() {
    const host = $('#startingShopStatus');
    if (!host) return;
    const status = C.startingGearStatus();
    host.hidden = local.catalogMode !== 'starting';
    if (!host.hidden) host.innerHTML = `<div class="starting-shop-metrics"><span><small>BUDGET</small><b>${gpLabel(status.budgetCp)}</b></span><span><small>SPENT</small><b>${gpLabel(status.spentCp)}</b></span><span><small>REMAINING</small><b>${gpLabel(status.remainingCp)}</b></span></div>${startingPurchaseList()}<button type="button" class="small-btn starting-shop-finish" data-starting-finalize ${status.budgetCp ? '' : 'disabled'}>Finish shopping & move remainder</button>`;
  }

  function itemDescriptionHtml(item) {
    const entry = window.CharacterItemDescriptions.describe(item);
    return `<section class="item-description" data-item-description><h4>Description</h4>${entry.description ? `<div class="item-prose">${rulesText(entry.description,state())}</div>` : ''}${entry.rules ? `${entry.description ? `<h4>${entry.custom ? 'Description &amp; special rules' : 'Item rules'}</h4>` : ''}<div class="catalog-rules">${rulesText(entry.rules,state())}</div>` : ''}</section>`;
  }

  function itemPreviewHtml(item) {
    const fields=Catalog.displayFields(item).map(([name,value])=>`<div class="formula-row"><span>${esc(name)}</span><b>${esc(value)}</b></div>`).join('');
    let current='';
    if(D.isWeapon(item)) {
      const source=state(), draft={...Catalog.cloneForInventory(item),location:'equipped',containerId:''};
      const preview={...source,character:{...source.character,gear:{...source.character.gear,weapons:[],inventory:[draft]}}};
      const weapon=D.weaponAttacks(preview)[0];
      current=`<div class="preview-combat"><b>When equipped</b><span>HIT ${S.signed(weapon.hit)} · ${esc(weapon.damage)} · ${esc(weapon.rangeText)}</span><small>${item.damageAbility==='none'?'Firearm: ability modifier omitted from damage. ':''}Mastery requires a separate proficiency grant.</small></div>${weaponTags({...item,mastery:item.mastery || item.raw?.mastery?.name})}`;
    }
    return `${itemDescriptionHtml(item)}${current}<div class="formula-list">${fields}</div>`;
  }
  function openRuleBrowser(kind) {
    local.ruleBrowserKind=kind;
    if(!$('#ruleBrowserDialog'))document.body.insertAdjacentHTML('beforeend','<dialog id="ruleBrowserDialog" class="sheet-dialog rule-browser-dialog"><form method="dialog"><div class="dialog-head"><strong id="ruleBrowserTitle"></strong><button value="cancel" class="icon-btn" aria-label="Close">×</button></div><input id="ruleBrowserSearch" placeholder="Search names and full rules…" aria-label="Search available rules"><p class="muted">Open a rule to read it. Browsing does not change your character.</p><div id="ruleBrowserResults"></div></form></dialog>');
    $('#ruleBrowserTitle').textContent=kind==='relic'?'Available Relics':kind==='feat'?'Origin Feats':'Class Features';
    $('#ruleBrowserSearch').value='';renderRuleBrowser();showDialog('#ruleBrowserDialog');
  }
  function renderRuleBrowser() {
    const source=state(),kind=local.ruleBrowserKind,query=$('#ruleBrowserSearch').value.toLowerCase();
    const records=kind==='relic'?Relics:kind==='feat'?Object.entries(Origin.BACKGROUND.feats).map(([name,entry])=>({id:name,name,fullText:entry.description})):D.classDefinition(source)?.features || [];
    $('#ruleBrowserResults').innerHTML=records.filter(record=>`${ruleLabel(record.name)} ${ruleLabel(record.fullText || record.summary || '')} ${record.name}`.toLowerCase().includes(query)).map(record=>{
      const owned=kind==='relic'&&source.classes.treasureHunter.relics.some(entry=>entry.relicId===record.id);
      const available=kind!=='relic'||D.subclassHasSystem('relics',source)&&record.level<=D.level(source);
      const max=kind==='relic'?T.relicLimit(D.level(source))[2]:0;
      const full=kind==='relic'&&source.classes.treasureHunter.relics.length>=max;
      const button=kind==='relic'?`<button type="button" class="small-btn primary" data-rule-relic-add="${esc(record.id)}" ${owned||!available||full?'disabled':''}>${owned?'In collection':!available?'Not available at this level':full?'Collection full':'Add relic'}</button>`:kind==='feat'?`<button type="button" class="small-btn primary" data-rule-feat-select="${esc(record.id)}">Choose in Builder</button>`:'';
      return `<details class="rule-preview-card" data-rule-preview="${esc(record.id)}"><summary><strong>${esc(ruleLabel(record.name))}</strong><small>${record.level?`Level ${record.level} · `:''}${esc(record.action || (kind==='feat'?'Origin feat':'Rule'))}</small></summary><div>${kind!=='feat'?featureFactsHtml(record,source):''}<div class="catalog-rules">${rulesText(record.fullText || record.summary || '',source)}</div>${button}</div></details>`;
    }).join('')||'<div class="empty">No rules match this search.</div>';
  }
  async function renderCatalogResults() {
    const host = $('#itemResults');
    if (!host || !Catalog) return;
    const request = (local.catalogRequest || 0) + 1;
    local.catalogRequest = request;
    host.innerHTML = '<div class="empty">Loading D&D SRD 5.2.1 items…</div>';
    try {
      const items = await Catalog.search(local.catalogQuery, { rarity: local.catalogRarity, kind: local.catalogKind, tags: [...local.catalogTags], starting: local.catalogMode === 'starting' });
      if (request !== local.catalogRequest) return;
      local.catalogItems = items.slice(0, 180);
      const status = C.startingGearStatus();
      host.innerHTML = local.catalogItems.map(item => {
        const costCp = Catalog.costInCp(item);
        const unavailable = local.catalogMode === 'starting' && (costCp == null || costCp > status.remainingCp);
        const tagList = (item.tags || []).filter(tag => Catalog.TAG_OPTIONS.some(([key]) => key === tag)).slice(0, 6);
        const catalogWeightValue = item.weight ?? item.raw?.weight;
        const catalogWeight = catalogWeightValue == null ? 'Weight unknown' : weightLabel(catalogWeightValue);
        return `<article class="catalog-item ${item.homebrew ? 'homebrew' : ''}" data-catalog-item="${esc(item.id)}"><details class="catalog-item-preview"><summary class="catalog-item-copy"><div class="catalog-item-title"><strong>${esc(item.name)}</strong><b class="item-price">${esc(Catalog.priceLabel(item))}</b></div><small>${esc(item.kind)} · ${esc(item.rarityLabel || item.rarity)} · ${esc(item.category)} · ${esc(catalogWeight)}</small><div class="catalog-item-tags">${tagList.map(tag => `<span>${esc(tag)}</span>`).join('')}</div><em>${esc(item.source || '')}</em><small class="preview-hint">Details & rules ▾</small></summary><div class="catalog-item-detail">${itemPreviewHtml(item)}</div></details><button type="button" class="small-btn ${local.catalogMode === 'starting' ? 'primary' : ''}" data-catalog-add="${esc(item.id)}" ${unavailable ? 'disabled' : ''}>${local.catalogMode === 'starting' ? costCp == null ? 'No price' : costCp > status.remainingCp ? 'Too costly' : 'Buy' : 'Add'}</button></article>`;
      }).join('') || '<div class="empty">No matching items.</div>';
      renderStartingShopStatus();
    } catch (error) {
      host.innerHTML = `<div class="empty">Catalog unavailable. You can still add a custom item.<br>${esc(error.message)}</div>`;
    }
  }
  function openCatalog(mode = 'inventory') {
    local.catalogMode = mode === 'starting' ? 'starting' : 'inventory';
    local.catalogQuery = '';
    local.catalogRarity = 'all';
    local.catalogKind = 'all';
    local.catalogTags = new Set();
    $('#itemSearch').value = '';
    $('#itemRarity').value = 'all';
    $('#itemKind').value = local.catalogMode === 'starting' ? 'Equipment' : 'all';
    $('#itemKind').disabled = local.catalogMode === 'starting';
    local.catalogKind = local.catalogMode === 'starting' ? 'Equipment' : 'all';
    $('#itemCatalogTitle').textContent = local.catalogMode === 'starting' ? 'Starting Gear Shop' : 'Equipment Catalogue';
    $('#itemTagFilters').innerHTML = Catalog.TAG_OPTIONS.map(([key, label]) => `<button type="button" class="filter-btn" data-catalog-tag="${esc(key)}">${esc(label)}</button>`).join('');
    $('#itemDestination').innerHTML = catalogDestinationOptions();
    renderStartingShopStatus();
    showDialog('#itemDialog');
    renderCatalogResults();
  }

  function renderRoster() {
    if (!Roster) return;
    const active = Roster.activeId();
    const profiles = Roster.list();
    $('#rosterList').innerHTML = profiles.map(profile => `<article class="roster-card ${profile.id === active ? 'active' : ''}">${profile.portrait ? `<img src="${esc(profile.portrait)}" alt="">` : '<div class="roster-placeholder">♟</div>'}<div><strong>${esc(profile.name)}</strong><small>Level ${profile.level} ${esc(profile.race || '')}</small><div class="detail-actions">${profile.id === active ? '<span class="chip brass">Current</span>' : `<button type="button" class="small-btn primary" data-roster-switch="${esc(profile.id)}">Open</button>`}<button type="button" class="small-btn" data-roster-duplicate="${esc(profile.id)}">Duplicate</button>${profiles.length > 1 ? `<button type="button" class="small-btn danger" data-roster-delete="${esc(profile.id)}">Delete</button>` : ''}</div></div></article>`).join('');
    showDialog('#charactersDialog');
  }

  function renderGlobalSearch() {
    const query = $('#globalSearch').value.trim().toLowerCase();
    if (!query) { local.searchResults = []; $('#globalSearchResults').innerHTML = ''; return; }
    const source = state();
    const results = [];
    FeatureLibrary.records(source).forEach(feature => { if (`${feature.name} ${feature.summary} ${feature.fullText || ''} ${ruleLabel(feature.name)} ${ruleLabel(feature.fullText || feature.summary)}`.toLowerCase().includes(query)) results.push({ kind: 'feature', type: 'FEATURE', id: feature.id, title: ruleLabel(feature.name), level:feature.level, page: 'featuresPage' }); });
    allActionRecords().forEach(action => { if (`${action.name} ${action.summary || ''} ${action.source || ''} ${ruleLabel(action.name)} ${ruleLabel(action.summary)}`.toLowerCase().includes(query)) results.push({ kind: 'action', type: 'ACTION', id: action.id, title: ruleLabel(action.name), page: 'actionsPage' }); });
    if (D.subclassHasSystem('relics', source)) source.classes.treasureHunter.relics.forEach(owned => { const relic = Relics.find(item => item.id === owned.relicId); if (relic && `${relic.name} ${relic.summary} ${relic.fullText || ''} ${ruleLabel(relic.name)} ${ruleLabel(relic.fullText)}`.toLowerCase().includes(query)) results.push({ kind: 'relic', type: 'RELIC', id: owned.instanceId, title: ruleLabel(relic.name), page: 'relicsPage' }); });
    allGearItems(source).forEach(({ item }) => { if (`${item.name} ${window.CharacterItemDescriptions.plain(item)} ${item.notes || ''}`.toLowerCase().includes(query)) results.push({ kind: 'item', type: 'ITEM', id: item.id, title: item.name, page: 'gearPage' }); });
    source.campaign.npcs.forEach(npc => { if (`${npc.name} ${npc.profession || ''} ${npc.nationality || ''} ${npc.location || ''} ${npc.notes || ''}`.toLowerCase().includes(query)) results.push({ kind: 'npc', type: 'NPC', id: npc.id, title: npc.name, page: 'npcsPage' }); });
    source.campaign.journal.forEach(entry => { if (`${entry.title} ${entry.type} ${entry.location} ${entry.body}`.toLowerCase().includes(query)) results.push({ kind: 'journal', type: 'JOURNAL', id: entry.id, title: entry.title, page: 'npcsPage' }); });
    const future=result=>result.kind==='feature'&&result.level>D.level(source);
    local.searchResults = results.sort((a,b)=>Number(future(a))-Number(future(b))).slice(0, 40);
    $('#globalSearchResults').innerHTML = local.searchResults.map((result, index) => `<button type="button" class="search-result" data-search-result="${index}"><small>${result.type}${result.kind==='feature'?` · LEVEL ${result.level}${result.level>D.level(state())?' · UPCOMING':''}`:''}</small><strong>${esc(result.title)}</strong><i>›</i></button>`).join('') || '<div class="empty">Nothing found.</div>';
  }

  function focusSearchResult(result) {
    if (!result) return;
    closeDialog('#searchDialog');
    if (result.kind === 'feature') {
      const view=result.level>D.level(state())?'progression':'available';
      if (state().ui.featureView !== view) C.setUi('featureView', view);
      if (state().ui.featureFilter !== 'all') C.setUi('featureFilter', 'all');
      C.setUi('featureSearch','');
      if(FeatureLibrary.families(state()).some(group=>!group.active&&group.members.some(member=>member.id===result.id))) C.setUi('featurePassiveOpen',true);
      if (!state().ui.openFeatures.includes(result.id)) C.toggleOpen('feature', result.id);
    } else if (result.kind === 'action') {
      if (state().ui.actionFilter !== 'all') C.setUi('actionFilter', 'all');
      if (!state().ui.openActions.includes(result.id)) C.toggleOpen('action', result.id);
    } else if (result.kind === 'relic' && !state().ui.openRelics.includes(result.id)) C.toggleOpen('relic', result.id);
    else if (result.kind === 'item' && !state().ui.openItems.includes(result.id)) C.toggleOpen('item', result.id);
    else if (result.kind === 'npc') C.setUi('campaignView', 'directory');
    else if (result.kind === 'journal') C.setUi('campaignView', 'journal');
    setPage(result.page, false);
    setTimeout(() => {
      const anchor = document.querySelector(`[data-search-anchor="${CSS.escape(`${result.kind}:${result.id}`)}"]`);
      if (!anchor) { if (result.kind === 'npc') openNpc(result.id); else if (result.kind === 'journal') openJournal(result.id); return; }
      anchor.scrollIntoView({ behavior: 'smooth', block: 'center' });
      anchor.classList.add('search-focus');
      setTimeout(() => anchor.classList.remove('search-focus'), 1800);
    }, 120);
  }

  function refreshBuilderSpecies() {
    const name = $('#builderSpecies').value;
    const selected = Origin.SPECIES.find(species => species.name === name);
    const box = $('#builderSpeciesChoices');
    if (!box) return;
    box.innerHTML = selected?.id === 'city_goblin_lukys_campaign' ? `<div class="builder-choice-fields"><label>City Goblin skill 1<select id="builderSpeciesSkill0" data-prof-choice><option value="">Choose…</option>${Origin.SKILLS.map(skill => builderOption(skill, '')).join('')}</select></label><label>City Goblin skill 2<select id="builderSpeciesSkill1" data-prof-choice><option value="">Choose…</option>${Origin.SKILLS.map(skill => builderOption(skill, '')).join('')}</select></label><label>Simple Weapon<select id="builderSpeciesWeapon"><option value="">Choose…</option>${Origin.SIMPLE_WEAPONS.map(weapon => builderOption(weapon, '')).join('')}</select></label></div>` : selected && !selected.mechanicsAvailable ? '<div class="origin-note warning">No complete mechanical source was supplied for this species. No mechanics will be invented.</div>' : '';
    syncBuilderChoices();
  }
  function refreshBuilderAbilities() {
    const mode = $('#builderAbilityMode').value;
    const previous = $$('[data-builder-origin-ability]').map(select => select.value);
    $('#builderAbilityChoices').innerHTML = builderAbilityChoices({ abilityMode: mode, abilityChoices: previous });
    syncBuilderChoices();
  }
  function refreshBuilderFeat() {
    const feat = $('#builderFeat').value;
    const previous = Origin.background(state());
    $('#builderFeatExtra').innerHTML = builderFeatExtra({ ...previous, feat });
    $('#builderFeatInfo').classList.toggle('warning', !feat);
    $('#builderFeatInfo').innerHTML = feat ? `<b>${esc(feat)}</b><span>${esc(Origin.BACKGROUND.feats[feat]?.description || '')}</span>` : 'Choose the background feat.';
    syncBuilderChoices();
  }

  function actionById(id) { return allActionRecords().find(record => record.id === id); }
  function openActionUse(id) {
    const record = actionById(id);
    if (!record) return;
    local.activeActionId = id;
    const source = state();
    const costs = [];
    if (record.cost) costs.push(`<div><span>Cool Points</span><b>−${record.cost}</b></div>`);
    if (record.uses) {
      const used = Number(source.classes.treasureHunter.featureUses?.[record.featureId]) || 0;
      costs.push(`<div><span>Feature uses</span><b>${Math.max(0, record.uses - used)} → ${Math.max(0, record.uses - used - 1)}</b></div>`);
    }
    if (record.resource?.kind === 'relic') {
      const left = Math.max(0, record.resource.max - Number(record.resource.used || 0));
      costs.push(`<div><span>Relic charges</span><b>${left} → ${Math.max(0, left - 1)}</b></div>`);
    }
    if (record.ammunition) costs.push(`<label class="action-use-ammo"><input id="actionUseAmmo" type="checkbox" checked><span><b>Spend 1 ${esc(record.ammunition.type || 'bullet')}</b><small>${record.ammunition.total} currently carried</small></span></label>`);
    $('#actionUseTitle').textContent = record.name;
    $('#actionUseBody').innerHTML = `<div class="action-use-summary"><span class="badge ${actionFilterKey(record.action)}">${esc(actionCode(record.action))}</span>${record.hit ? `<b>HIT ${esc(record.hit)}</b>` : ''}${record.damage ? `<b>DMG ${esc(record.headerDamage || compactDamage(record.damage))}</b>` : ''}</div><div class="action-use-costs">${costs.join('') || '<div><span>No tracked resource cost</span><b>FREE</b></div>'}</div><small class="muted">Nothing is deducted until you confirm. The whole use can be undone as one change.</small>`;
    showDialog('#actionUseDialog');
  }

  function confirmActionUse() {
    const record = actionById(local.activeActionId);
    if (!record) return;
    if (executeActionRecord(record, !!record.ammunition && ($('#actionUseAmmo')?.checked ?? true))) closeDialog('#actionUseDialog');
  }

  function executeActionRecord(record, spendAmmo = false) {
    const result = C.executeAction({
      id: record.id, name: record.name, cost: record.cost, featureId: record.featureId, uses: record.uses,
      relicInstanceId: record.resource?.kind === 'relic' ? record.resource.instanceId : '',
      weaponId: record.weaponId, spendAmmo
    });
    if (!result.ok) {
      const messages = { cool: 'Not enough Cool Points.', uses: 'No feature uses remaining.', charges: 'No relic charges remaining.', ammunition: `No carried ${record.ammunition?.type || 'ammunition'} available.`, weapon: 'This weapon cannot spend ammunition.' };
      toast(messages[result.reason] || 'The action could not be used.', 'warn');
      return false;
    }
    const spent = [result.cost ? `${result.cost} Cool` : '', result.ammunition ? `1 ${result.ammunition.type || 'bullet'}` : '', result.featureUse ? '1 use' : '', result.relicUse ? '1 charge' : ''].filter(Boolean).join(' · ');
    toastUndo(`${ruleLabel(record.name)} used${spent ? ` · ${spent}` : ''}.`);
    return true;
  }

  function triggerActionUse(id) {
    const record = actionById(id);
    if (!record) return;
    const trackedCosts = [!!record.cost, !!record.uses, !!record.resource, !!record.ammunition].filter(Boolean).length;
    if (trackedCosts <= 1) { executeActionRecord(record, !!record.ammunition); return; }
    openActionUse(id);
  }

  function onClick(event) {
    if (event.defaultPrevented) return;
    const hpTarget = event.target.closest('[data-open-hp]');
    if (hpTarget) { event.preventDefault(); openHp(); return; }
    const statTarget = event.target.closest('[data-stat-detail]');
    if (statTarget) { event.preventDefault(); openStatDetail(statTarget.dataset.statDetail); return; }
    const mapNpc = event.target.closest('[data-npc-map-open]');
    if (mapNpc) { event.preventDefault(); openNpc(mapNpc.dataset.npcMapOpen); return; }
    const button = event.target.closest('button');
    if (!button) return;
    if (button.dataset.deathSave) { C.setDeathSave(button.dataset.deathSave, button.dataset.count); return; }
    if (button.dataset.deathNatural) { C.recordDeathSave(button.dataset.deathNatural); return; }
    if (button.hasAttribute('data-death-record')) {
      const input = $('#deathSaveRoll');
      if (!input || !input.value || !input.checkValidity()) { input?.reportValidity(); return; }
      C.recordDeathSave(input.value); return;
    }
    if (button.hasAttribute('data-death-stabilize')) { C.stabilize(); return; }

    const parentDialog = button.closest('dialog');
    if (parentDialog && button.value === 'cancel') {
      event.preventDefault();
      closeDialog(`#${parentDialog.id}`);
      return;
    }

    if (button.id === 'prevPage') { setPage(currentPageIndex() - 1); return; }
    if (button.id === 'nextPage') { setPage(currentPageIndex() + 1); return; }
    if (button.dataset.pageDot != null) { setPage(button.dataset.pageDot); return; }
    if (button.hasAttribute('data-open-edit')) { closeDialog('#statDialog'); openEdit(); return; }
    if(button.dataset.ruleBrowse){openRuleBrowser(button.dataset.ruleBrowse);return;}
    if(button.dataset.ruleRelicAdd){const result=C.addRelic(button.dataset.ruleRelicAdd);if(result.ok){closeDialog('#ruleBrowserDialog');toastUndo('Relic added.');}else{toast('Relic cannot be added: '+result.reason,'warn');renderRuleBrowser();}return;}
    if(button.dataset.ruleFeatSelect){const target=$('#builderFeat') || $('#occBgFeat');if(target){target.value=button.dataset.ruleFeatSelect;if(target.id==='builderFeat')refreshBuilderFeat();closeDialog('#ruleBrowserDialog');}return;}
    if (button.id === 'builderBtn') { openBuilder(); return; }
    if (button.hasAttribute('data-open-builder')) { closeDialog('#statDialog'); openBuilder(); return; }
    if (button.dataset.jumpPage != null) { closeDialog('#statDialog'); setPage(button.dataset.jumpPage); return; }
    if (button.id === 'charactersBtn') { renderRoster(); return; }
    if (button.id === 'historyBtn') { openHistory(); return; }
    if (button.id === 'searchBtn') { $('#globalSearch').value = ''; $('#globalSearchResults').innerHTML = ''; showDialog('#searchDialog'); setTimeout(() => $('#globalSearch').focus(), 0); return; }
    if (button.hasAttribute('data-history-undo')) {
      const entry = S.undo();
      $$('.toast').forEach(element => element.remove());
      if (!entry) toast('Nothing left to undo.', 'warn');
      else { if ($('#historyDialog')?.open) renderHistoryDialog(); toast(`Undone: ${historyLabel(entry.reason)}.`); }
      return;
    }

    if (button.id === 'hpMinus') { setHpAmount(Number($('#hpAmountInput').value) - 1, true); return; }
    if (button.id === 'hpPlus') { setHpAmount(Number($('#hpAmountInput').value) + 1, true); return; }
    if (button.dataset.hpWheel != null) { setHpAmount(button.dataset.hpWheel, true); return; }
    if (button.id === 'hpDamage' || button.id === 'hpHeal') {
      setHpAmount($('#hpAmountInput').value);
      if (button.id === 'hpDamage') {
        const result = C.applyDamage(local.hpAmount, $('#hpDamageType').value, { critical:$('#hpCriticalHit')?.checked });
        const defense = result.steps.length ? ` (${result.steps.join(' → ')})` : '';
        toastUndo(`${result.applied} damage${defense}; ${result.absorbed} absorbed by Temp HP.`);
      } else {
        const result = C.heal(local.hpAmount);
        toastUndo(`${result.healed} HP healed.`);
      }
      closeDialog('#hpDialog');
      return;
    }
    if (button.id === 'hpTempSet') { setHpAmount($('#hpAmountInput').value); C.setTempHp(local.hpAmount); closeDialog('#hpDialog'); toastUndo(`${local.hpAmount} Temporary HP set.`); return; }
    if (button.id === 'hpTempClear') { C.setTempHp(0); closeDialog('#hpDialog'); toastUndo('Temporary HP cleared.'); return; }

    if (button.hasAttribute('data-inspiration')) { C.toggleInspiration(); return; }
    if (button.dataset.coolAdjust) { C.adjustCool(button.dataset.coolAdjust); toastUndo(Number(button.dataset.coolAdjust) > 0 ? '1 Cool Point used.' : '1 Cool Point restored.'); return; }
    if (button.dataset.luckAdjust) { C.adjustLuck(button.dataset.luckAdjust); return; }
    if (button.dataset.rest) { openRest(button.dataset.rest); return; }
    if (button.dataset.restDie) {
      const available = Math.max(0, D.level(state()) - (Number(state().character.hitDice?.d10?.spent) || 0));
      local.restHitDice = Math.max(0, Math.min(available, local.restHitDice + Number(button.dataset.restDie)));
      $('#restHitDiceCount').textContent = local.restHitDice;
      return;
    }
    if (button.hasAttribute('data-condition-add')) { const value = $('#conditionSelect').value; if (value && !C.addCondition(value)) toast('Condition is blocked by immunity.', 'warn'); else if (value) toastUndo(`${Rules.conditionName(value)} added.`); return; }
    if (button.dataset.conditionRemove) { C.removeCondition(button.dataset.conditionRemove); closeDialog('#statDialog'); toastUndo(`${Rules.conditionName(button.dataset.conditionRemove)} removed.`); return; }
    if (button.dataset.exhaustionAdjust) { C.adjustExhaustion(button.dataset.exhaustionAdjust); toastUndo('Exhaustion changed.'); return; }
    if (button.hasAttribute('data-defense-add')) { const kind = $('#defenseKind').value, value = $('#defenseValue').value; if (value) C.addDefense(kind, value); return; }
    if (button.dataset.defenseRemove) { const separator = button.dataset.defenseRemove.indexOf(':'); C.removeDefense(button.dataset.defenseRemove.slice(0, separator), button.dataset.defenseRemove.slice(separator + 1)); return; }
    if (button.dataset.actionFilter) { C.setUi('actionFilter', button.dataset.actionFilter); return; }
    if (button.dataset.actionToggle) { C.toggleOpen('action', button.dataset.actionToggle); return; }
    if (button.dataset.actionFavorite) { C.toggleFavorite('action', button.dataset.actionFavorite); return; }
    if (button.dataset.actionUse) { triggerActionUse(button.dataset.actionUse); return; }
    if (button.hasAttribute('data-tactics-open')) { openTactics(); return; }
    if (button.dataset.tacticAction) {
      const id = button.dataset.tacticAction;
      closeDialog('#tacticsDialog');
      if (state().ui.actionFilter !== 'all') C.setUi('actionFilter', 'all');
      if (!state().ui.openActions.includes(id)) C.toggleOpen('action', id);
      setPage('actionsPage');
      setTimeout(() => $$('[data-search-anchor]').find(element => element.dataset.searchAnchor === `action:${id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80);
      return;
    }
    if (button.hasAttribute('data-new-action')) { $('#actionForm').reset(); showDialog('#actionDialog'); return; }
    if (button.dataset.customActionRemove) { if (confirm('Delete this custom action?')) C.removeCustomAction(button.dataset.customActionRemove); return; }
    if (button.dataset.featureUse) { C.toggleFeatureUse(button.dataset.featureUse, button.dataset.delta); return; }

    if (button.dataset.skillEdit) { openStatDetail(`skill:${button.dataset.skillEdit}`); return; }
    if (button.dataset.featureFilter) { C.setUi('featureFilter', button.dataset.featureFilter); return; }
    if (button.dataset.featureView) { C.setUi('featureView', button.dataset.featureView); return; }
    if (button.dataset.featureToggle) {
      const id=button.dataset.featureToggle,source=state();
      if(FeatureLibrary.isOpen(id,source)) {const related=new Set(source.ui.featureView==='progression'&&FeatureLibrary.isFuture(id,source)?[id]:FeatureLibrary.descendants(id,source,true));C.setUi('openFeatures',source.ui.openFeatures.filter(key=>!related.has(key)));}
      else C.toggleOpen('feature',id);
      return;
    }
    if (button.dataset.featureFavorite) { C.toggleFavorite('feature', button.dataset.featureFavorite); return; }

    if (button.hasAttribute('data-relic-add')) { const result = C.addRelic($('#relicSelect').value); if (!result.ok) toast(result.reason === 'capacity' ? 'Relic collection is full.' : result.reason === 'subclass' ? 'Choose Occult Collector on Features first.' : 'Relic cannot be added.', 'warn'); return; }
    if (button.dataset.relicToggle) { C.toggleOpen('relic', button.dataset.relicToggle); return; }
    if (button.dataset.relicPrepare) { const result = C.toggleRelicPrepared(button.dataset.relicPrepare); if (!result.ok) toast('Prepared relic limit is full.', 'warn'); return; }
    if (button.dataset.relicUse) { C.adjustRelicUse(button.dataset.relicUse, button.dataset.delta); return; }
    if (button.dataset.relicRemove) { if (confirm('Remove this relic from the collection?')) C.removeRelic(button.dataset.relicRemove); return; }

    if (button.hasAttribute('data-money-open')) { openMoney(); return; }
    if (button.dataset.currencySelect != null) { local.activeCurrencyId = button.dataset.currencySelect; renderMoneyDialog(); return; }
    if (button.dataset.currencyFavorite != null) { C.setFavoriteCurrency(button.dataset.currencyFavorite); local.activeCurrencyId = button.dataset.currencyFavorite; renderMoneyDialog(); toast(`${GearRules.currency(button.dataset.currencyFavorite).name} set as favorite.`); return; }
    if (button.dataset.currencyDisplay != null) { C.setCurrencyDisplayMode(button.dataset.currencyDisplay); renderMoneyDialog(); return; }
    if (button.hasAttribute('data-currency-exchange')) {
      const result = C.exchangeCurrency(local.activeCurrencyId, $('#exchangeCurrencyTo').value, { g: $('#exchangeG').value, s: $('#exchangeS').value, c: $('#exchangeC').value }, $('#exchangeFee').value);
      if (!result.ok) {
        const message = result.reason === 'funds' ? 'Not enough money in the selected currency.' : result.reason === 'amount' ? 'Enter an amount to exchange.' : 'Choose two different currencies.';
        toast(message, 'warn');
      } else {
        local.exchangeToId = result.toId;
        renderMoneyDialog();
        const received = D.cpCoins(result.receivedCp);
        toastUndo(`Exchange complete · received ${received.g} G ${received.s} S ${received.c} C.`);
      }
      return;
    }
    if (button.hasAttribute('data-open-catalog')) { openCatalog(); return; }
    if (button.hasAttribute('data-starting-budget-save')) {
      const result = C.setStartingGearBudget($('#builderStartingGold').value);
      if (!result.ok) toast(result.reason === 'below-spent' ? `Budget cannot be lower than ${gpLabel(result.spentCp)} already spent.` : 'Starting purchases are already complete.', 'warn');
      else { renderBuilderSetup(); syncBuilderChoices(); toast('Starting budget updated.'); }
      return;
    }
    if (button.hasAttribute('data-starting-shop')) {
      const result = C.setStartingGearBudget($('#builderStartingGold').value);
      if (!result.ok) { toast(result.reason === 'below-spent' ? `Budget cannot be lower than ${gpLabel(result.spentCp)} already spent.` : 'Starting purchases are already complete.', 'warn'); return; }
      openCatalog('starting');
      return;
    }
    if (button.hasAttribute('data-starting-finalize')) {
      const result = C.finalizeStartingGear();
      if (!result.ok) toast(result.reason === 'budget' ? 'Set a starting budget first.' : result.reason === 'overspent' ? `Refund ${gpLabel(result.overspentCp)} before finishing.` : 'Starting purchases are already complete.', 'warn');
      else {
        if (button.closest('#itemDialog')) closeDialog('#itemDialog');
        renderBuilderSetup(); syncBuilderChoices(); toast(`${gpLabel(result.remainderCp)} moved to the wallet.`);
      }
      return;
    }
    if (button.dataset.startingRemove) {
      const result = C.refundStartingItem(button.dataset.startingRemove);
      if (!result.ok) toast('That starting item can no longer be refunded.', 'warn');
      else {
        if ($('#itemDialog')?.open) renderCatalogResults();
        if ($('#builderDialog')?.open) { renderBuilderSetup(); syncBuilderChoices(); }
        toast(`Item refunded · ${gpLabel(result.remainingCp)} remaining.`);
      }
      return;
    }
    if (button.hasAttribute('data-new-item')) { openItemEditor(); return; }
    if (button.hasAttribute('data-inventory-issues')) { openInventoryIssues(); return; }
    if (button.dataset.issueItem) { closeDialog('#inventoryIssuesDialog'); openItemEditor(button.dataset.issueItem); return; }
    if (button.hasAttribute('data-issue-builder')) { closeDialog('#inventoryIssuesDialog'); openBuilder(); return; }
    if (button.dataset.consumableUse) {
      const result = C.useConsumable(button.dataset.consumableUse);
      if (!result.ok) toast('This item has no uses left.', 'warn'); else toastUndo(`${result.name} used · ${result.remaining} left.`);
      return;
    }
    if (button.hasAttribute('data-loadout-save')) {
      const result = C.saveLoadout($('#loadoutName').value);
      if (!result.ok) toast('Enter a loadout name.', 'warn'); else toastUndo(`${result.name} loadout saved.`);
      return;
    }
    if (button.hasAttribute('data-loadout-apply')) {
      const result = C.applyLoadout($('#loadoutSelect')?.value || '');
      if (!result.ok) toast('Choose a saved loadout.', 'warn'); else toastUndo(`${result.name} loadout applied.`);
      return;
    }
    if (button.hasAttribute('data-loadout-delete')) {
      const id = $('#loadoutSelect')?.value || '';
      if (id && confirm('Delete this loadout?')) C.deleteLoadout(id);
      return;
    }
    if (button.dataset.itemToggle) { C.toggleOpen('item', button.dataset.itemToggle); return; }
    if (button.dataset.itemEquip) {
      const item = findGearItem(button.dataset.itemEquip);
      const result = C.setItemEquipped(button.dataset.itemEquip, !D.isItemEquipped(item));
      if (!result.ok) toast('A container cannot be equipped.', 'warn');
      else toastUndo(`${item.name} ${result.equipped ? 'equipped' : 'unequipped'}.`);
      return;
    }
    if (button.dataset.itemEdit) { openItemEditor(button.dataset.itemEdit); return; }
    if(button.dataset.itemBaseApply){const base=local.itemBases.find(item=>item.id===button.dataset.itemBaseApply);if(base)applyItemBase(base);local.itemManual=true;return;}
    if (button.dataset.itemRemove) { if (confirm('Delete this item?')) C.removeItem(button.dataset.itemRemove); return; }
    if (button.dataset.catalogAdd) {
      const item = local.catalogItems.find(candidate => candidate.id === button.dataset.catalogAdd);
      if (item && local.catalogMode === 'starting') {
        const costCp = Catalog.costInCp(item);
        if (costCp == null) { toast('This item has no fixed purchase price.', 'warn'); return; }
        const result = C.purchaseStartingItem(Catalog.cloneForInventory(item), costCp, selectedCatalogDestination());
        if (!result.ok) toast(result.reason === 'budget' ? 'Not enough starting gold.' : 'Starting purchases are already complete.', 'warn');
        else {
          const selected = $('#itemDestination').value;
          $('#itemDestination').innerHTML = catalogDestinationOptions(selected);
          renderCatalogResults();
          toast(`${item.name} purchased · ${gpLabel(result.remainingCp)} left.`);
        }
      } else if (item) {
        const id = C.addItem(Catalog.cloneForInventory(item));
        C.moveItem(id, selectedCatalogDestination());
        const selected = $('#itemDestination').value;
        $('#itemDestination').innerHTML = catalogDestinationOptions(selected);
        toast(`${item.name} added.`);
      }
      return;
    }
    if (button.dataset.catalogTag) {
      const tag = button.dataset.catalogTag;
      if (local.catalogTags.has(tag)) local.catalogTags.delete(tag); else local.catalogTags.add(tag);
      button.classList.toggle('active', local.catalogTags.has(tag));
      renderCatalogResults();
      return;
    }

    if (button.hasAttribute('data-new-npc')) { openNpc(); return; }
    if (button.dataset.campaignView) { C.setUi('campaignView', button.dataset.campaignView); return; }
    if (button.dataset.npcOpen) { openNpc(button.dataset.npcOpen); return; }
    if (button.dataset.npcFavorite) { C.toggleNpcFavorite(button.dataset.npcFavorite); return; }
    if (button.dataset.npcSort) { C.setUi('npcSort', button.dataset.npcSort); return; }
    if (button.hasAttribute('data-npc-relation-add')) {
      const npcId = $('#npcRelationTarget').value;
      if (!npcId) { toast('Choose an NPC to link.', 'warn'); return; }
      local.pendingNpcRelations.push({ npcId, type: $('#npcRelationType').value.trim() });
      renderNpcRelationsEditor();
      return;
    }
    if (button.dataset.npcRelationRemove != null) { local.pendingNpcRelations.splice(Number(button.dataset.npcRelationRemove), 1); renderNpcRelationsEditor(); return; }
    if (button.hasAttribute('data-npc-image-storage')) { $('#npcImageStorage').click(); return; }
    if (button.hasAttribute('data-npc-image-camera')) { $('#npcImageCamera').click(); return; }
    if (button.hasAttribute('data-npc-image-remove')) { local.pendingNpcImage = ''; local.pendingNpcThumbnail = ''; $('#npcImagePreview').innerHTML = '<span>No portrait</span>'; return; }
    if (button.hasAttribute('data-bio-edit')) { openBio(); return; }
    if (button.hasAttribute('data-new-journal')) { openJournal(); return; }
    if (button.dataset.journalOpen) { openJournal(button.dataset.journalOpen); return; }
    if (button.dataset.journalFavorite) { C.toggleJournalFavorite(button.dataset.journalFavorite); return; }
    if (button.id === 'journalDeleteBtn') {
      const id = $('#journalId').value;
      if (id && confirm('Delete this journal entry?')) { C.deleteJournalEntry(id); closeDialog('#journalDialog'); toastUndo('Journal entry deleted.'); }
      return;
    }
    if (button.id === 'npcDeleteBtn') {
      const id = $('#npcId').value;
      if (id && confirm('Delete this NPC? This cannot be undone.')) { C.deleteNpc(id); closeDialog('#npcDialog'); toast('NPC deleted.'); }
      return;
    }

    if (button.dataset.builderTab) { local.builderTab = button.dataset.builderTab; renderBuilder(); return; }
    if (button.hasAttribute('data-level-up-open')) { openLevelUpWizard(); return; }
    if (button.hasAttribute('data-level-up-back')) { local.levelUpStep--; renderLevelUpWizard(); return; }
    if (button.hasAttribute('data-level-up-next')) { local.levelUpStep++; renderLevelUpWizard(); return; }
    if (button.dataset.levelUpFinish) {
      const target = Number(button.dataset.levelUpFinish);
      if(local.levelUpProfileId!==Roster?.activeId()){closeDialog('#levelUpDialog');toast('The active character changed. Open Level Up again.','warn');return;}
      const missing = levelUpChoiceDefinitions(target).filter(({ definition }) => { const raw = local.levelUpSelections[definition.key]; const values = Array.isArray(raw) ? raw : [raw]; return values.filter(Boolean).length < definition.count || (definition.unique && new Set(values.filter(Boolean)).size !== values.filter(Boolean).length); });
      if (missing.length) { toast('Complete every required Level Up choice.', 'warn'); return; }
      const result = C.levelUp(target, local.levelUpSelections);
      if (!result.ok) { toast(result.errors?.join(' ') || (result.reason === 'maximum' ? 'Maximum level reached.' : 'Level-up must advance exactly one level.'), 'warn'); return; }
      closeDialog('#levelUpDialog'); closeDialog('#builderDialog'); toastUndo(`Level ${result.to} applied.`); return;
    }
    if (button.hasAttribute('data-builder-copy-json')) {
      const text = $('#builderJson').value;
      if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).then(() => toast('JSON copied.')).catch(() => toast('Copy failed.', 'warn'));
      else { $('#builderJson').select(); document.execCommand('copy'); toast('JSON copied.'); }
      return;
    }
    if (button.hasAttribute('data-builder-import-json')) {
      try { const kind = applyImportText($('#builderJson').value); closeDialog('#builderDialog'); toast(`${kind} JSON imported.`); }
      catch (error) { toast(error.message, 'warn'); }
      return;
    }
    if (button.hasAttribute('data-export-character')) { downloadJson(`${(state().character.name || 'character').replace(/[^a-z0-9_-]+/gi, '_')}.json`, state()); return; }
    if (button.hasAttribute('data-export-roster')) { downloadJson('character-sheet-v10-all.json', { ...(Roster?.exportAll() || { current: state() }), homebrew:Homebrew?.exportAll?.() || null }); return; }
    if (button.hasAttribute('data-import-open')) { openImport(); return; }
    if (button.id === 'applyImport') {
      try { const kind = applyImportText($('#importText').value); $('#importReport').textContent = `${kind} import complete.`; closeDialog('#importDialog'); toast(`${kind} JSON imported.`); }
      catch (error) { $('#importReport').innerHTML = `<b>Cannot import</b><p>${esc(error.message)}</p>`; }
      return;
    }

    if (button.hasAttribute('data-roster-new') || button.dataset.rosterSwitch || button.dataset.rosterDuplicate || button.dataset.rosterDelete) {
      try {
        if (button.hasAttribute('data-roster-new')) { Roster.create(); closeDialog('#charactersDialog'); toast('New character created.'); }
        else if (button.dataset.rosterSwitch) { if (!Roster.switchTo(button.dataset.rosterSwitch)) throw new Error('Character not found.'); closeDialog('#charactersDialog'); }
        else if (button.dataset.rosterDuplicate) {
          if (!Roster.duplicate(button.dataset.rosterDuplicate)) throw new Error('Character could not be copied.');
          renderRoster(); toast('New independent copy created. Original character kept.');
        } else if (confirm('Delete this character?')) { Roster.remove(button.dataset.rosterDelete); renderRoster(); }
      } catch (error) { toast(error.message, 'warn'); }
      return;
    }
    if (button.dataset.searchResult != null) { focusSearchResult(local.searchResults[Number(button.dataset.searchResult)]); return; }
  }

  function onChange(event) {
    const target = event.target;
    if(target.id==='itemEditBase') {
      const base=local.itemBases.find(item=>item.id===target.value);
      if(base)applyItemBase(base);else {local.itemDefinition={};updateItemDraftPreview();}
      local.itemManual=true;return;
    }
    if(target.closest('#itemEditForm')) {local.itemManual=true;syncItemEditorControls();updateItemDraftPreview();return;}
    if (target.dataset.featureWeapon) {
      const key = target.dataset.featureWeapon, attack = D.featureAttack(key, state());
      if (attack && (!target.value || attack.weapons.some(weapon=>weapon.id===target.value))) C.setUi('featureWeapons', {...state().ui.featureWeapons, [key]:target.value});
      return;
    }
    if (target.id==='featureFilter') { C.setUi('featureFilter',target.value); return; }
    if (target.dataset.tacticsField) {
      C.setUi('tactics', { ...(state().ui.tactics || {}), [target.dataset.tacticsField]: target.value });
      renderTacticsDialog();
      return;
    }
    if(target.hasAttribute('data-level-feat-filter')){local.levelFeatCategory=target.value;renderLevelUpWizard();return;}
    if(target.dataset.levelFeatField) {
      let draft=local.levelUpSelections.advancement||{};
      if(target.dataset.levelFeatField==='feat')draft={featId:target.value,mode:'+2',abilities:{},choices:{}};
      else {
        const feat=Feats.get(draft.featId);
        draft.mode=$('#levelUpAsiMode')?.value||'+2';
        if(target.dataset.levelFeatField==='extra') {
          const key=target.dataset.featExtra,index=Number(target.dataset.extraIndex),count=Number(target.dataset.extraCount);
          draft.choices=draft.choices||{};
          if(count>1){draft.choices[key]=[...(draft.choices[key]||[])];draft.choices[key][index]=target.value;}else draft.choices[key]=target.value;
          if(key==='spellList'){delete draft.choices.cantrips;delete draft.choices.spell;}
          if(key==='skill')delete draft.choices.expertise;
        } else if(target.dataset.levelFeatField==='mode')draft.abilities={};
        else if(feat?.kind==='asi'||feat?.kind==='ability') {
          const first=$('#levelUpAbility1')?.value,second=$('#levelUpAbility2')?.value;
          draft.abilities={};if(first)draft.abilities[first]=feat.kind==='asi'?(draft.mode==='+2'?2:1):(D.ability(first,state())>=(feat.maxScore||20)?0:1);
          if(second)draft.abilities[second]=(draft.abilities[second]||0)+1;
        } else if(feat?.kind==='skills')draft.choices={skills:$$('[data-feat-skill]').map(e=>e.value)};
      }
      local.levelUpSelections.advancement=draft;const focus=target.id;renderLevelUpWizard();if(focus)$('#'+focus)?.focus();return;
    }
    if (target.dataset.levelUpChoice) {
      const key = target.dataset.levelUpChoice, index = Number(target.dataset.choiceIndex) || 0;
      if (Array.isArray(local.levelUpSelections[key])) local.levelUpSelections[key][index] = target.value;
      else local.levelUpSelections[key] = target.value;
      return;
    }
    if (target.id === 'encumbranceMode' || target.id === 'statEncumbranceMode') { C.setEncumbranceMode(target.value); if (target.id === 'statEncumbranceMode') openStatDetail('encumbrance'); return; }
    if (target.id === 'moneyCurrencySelect') { local.activeCurrencyId = target.value; renderMoneyDialog(); return; }
    if (target.id === 'exchangeCurrencyTo') { local.exchangeToId = target.value; return; }
    if (target.id === 'otherPossessions') { C.setOtherPossessions(target.value); toast('Other possessions saved.'); return; }
    if (target.id === 'defenseKind') {
      $('#defenseValue').innerHTML = target.value === 'conditionImmunity' ? $('#conditionDefenseOptions').innerHTML : $('#damageDefenseOptions').innerHTML;
      return;
    }
    if (target.dataset.featureChoice) { C.setChoice(target.dataset.featureChoice, target.value, Number(target.dataset.choiceIndex)); return; }
    if (target.dataset.relicChoice) { C.setRelicChoice(target.dataset.relicChoice, target.dataset.choiceKey, target.value); return; }
    if (target.dataset.itemField) {
      if (target.dataset.itemField === 'location') C.moveItem(target.dataset.itemId, { location: target.value, containerId: '' });
      else if (target.dataset.itemField === 'containerId') {
        const destination = target.value ? { containerId: target.value } : { location: findGearItem(target.dataset.itemId)?.location || 'carried', containerId: '' };
        const result = C.moveItem(target.dataset.itemId, destination);
        if (!result.ok) toast('That container would create an invalid nesting.', 'warn');
      } else {
        const current = findGearItem(target.dataset.itemId);
        C.updateItem(target.dataset.itemId, { [target.dataset.itemField]: target.type === 'checkbox' ? target.checked : target.dataset.itemField === 'quantity' ? Math.max(current?.isConsumable ? 0 : 1, Number(target.value) || 0) : target.dataset.itemField === 'ammunitionCount' ? Math.max(0, Number(target.value) || 0) : target.value });
      }
      return;
    }
    if (target.dataset.rollMode) { C.setRollMode(target.dataset.rollMode, target.dataset.rollKey || '', target.value); closeDialog('#statDialog'); return; }
    if (target.dataset.skillStatus) { C.setSkillManual(target.dataset.skillStatus, target.value); closeDialog('#statDialog'); return; }
    if (target.id === 'editHpAuto') { $('#editHpMax').disabled = target.checked; return; }
    if (target.id === 'editAcMode') { $('#editAc').disabled = target.value !== 'manual'; return; }
    if (target.id === 'builderHpAuto') { $('#builderHpMax').disabled = target.checked; return; }
    if (target.id === 'builderSpecies') { refreshBuilderSpecies(); return; }
    if (target.id === 'builderAbilityMode') { refreshBuilderAbilities(); return; }
    if (target.id === 'builderFeat') { refreshBuilderFeat(); return; }
    if (target.matches('[data-builder-class-skill], [data-prof-choice], [data-builder-unique], [data-builder-manual-skill]')) { syncBuilderChoices(); return; }
    if (target.matches('#itemEditType, #itemEditStoredIn, #itemEditContainer, #itemEditAttunement, #itemEditConsumable')) { syncItemEditorControls(); return; }
    if (target.id === 'itemEditEquipped') {
      if (!target.checked && ['equipped', 'worn'].includes($('#itemEditLocation').value)) $('#itemEditLocation').value = 'carried';
      if (target.checked) $('#itemEditStoredIn').value = '';
      syncItemEditorControls();
      return;
    }
    if (target.id === 'itemRarity') { local.catalogRarity = target.value; renderCatalogResults(); return; }
    if (target.id === 'itemKind') { local.catalogKind = target.value; renderCatalogResults(); return; }
    if (target.id === 'editPortrait') {
      const file = target.files?.[0]; if (!file) return;
      const done = result => { local.pendingPortrait = result; $('#portraitPreview').innerHTML = `<img src="${esc(result)}" alt="">`; };
      if (Cropper) Cropper.open(file, done); else S.imageToThumb(file).then(done).catch(() => toast('Portrait could not be read.', 'warn'));
      return;
    }
    if (target.id === 'npcImageStorage' || target.id === 'npcImageCamera') {
      const file = target.files?.[0]; if (!file) return;
      const done = result => { local.pendingNpcImage = result; local.pendingNpcThumbnail = ''; $('#npcImagePreview').innerHTML = `<img src="${esc(result)}" alt="">`; S.imageDataToThumb(result, 96, 0.64).then(thumbnail => { if (local.pendingNpcImage === result) local.pendingNpcThumbnail = thumbnail; }).catch(() => {}); };
      if (Cropper) Cropper.open(file, done); else S.imageToThumb(file).then(done).catch(() => toast('NPC portrait could not be read.', 'warn'));
      return;
    }
    if (target.id === 'importFile') {
      const file = target.files?.[0]; if (!file) return;
      const request = ++importRequest;
      $('#applyImport').disabled = true;
      $('#importReport').textContent = `Reading ${file.name}…`;
      window.CharacterImport.readFile(file).then(text => {
        if (request !== importRequest || !$('#importDialog').open) return;
        $('#importText').value = text;
        const kind = applyImportText(text);
        $('#importReport').textContent = `${file.name} imported as a new character.`;
        closeDialog('#importDialog'); toast(`${kind} JSON imported as a new character.`);
      }).catch(error => {
        if (request === importRequest && $('#importDialog').open) $('#importReport').textContent = error.message;
      }).finally(() => {
        if (request === importRequest) { target.value = ''; $('#applyImport').disabled = false; }
      });
    }
  }

  function onInput(event) {
    const target = event.target;
    if (target.closest('#itemEditForm')) {
      if(target.id==='itemEditName')detectItemBase(); else local.itemManual=true;
      updateItemDraftPreview(); return;
    }
    if (target.id === 'featureSearch') {
      const position = target.selectionStart;
      C.setUi('featureSearch',target.value);
      const next = $('#featureSearch'); next.focus(); next.setSelectionRange(position, position);
      return;
    }
    if(target.id==='levelFeatSearch'){const start=target.selectionStart;local.levelFeatSearch=target.value;renderLevelUpWizard();$('#levelFeatSearch').focus();$('#levelFeatSearch').setSelectionRange(start,start);return;}
    if(target.id==='ruleBrowserSearch'){renderRuleBrowser();return;}
    if (target.id === 'globalSearch') { renderGlobalSearch(); return; }
    if (target.id === 'itemSearch') {
      local.catalogQuery = target.value;
      clearTimeout(local.catalogTimer);
      local.catalogTimer = setTimeout(renderCatalogResults, 180);
      return;
    }
    if (target.id === 'hpAmountInput') { setHpAmount(target.value); }
  }

  function onSubmit(event) {
    if (event.defaultPrevented) return;
    const form = event.target;
    if (!(form instanceof HTMLFormElement)) return;
    if (!['editForm', 'actionForm', 'actionUseForm', 'npcForm', 'journalForm', 'bioForm', 'moneyForm', 'restForm', 'itemEditForm', 'builderForm'].includes(form.id)) return;
    event.preventDefault();
    if (form.id === 'actionUseForm') { confirmActionUse(); return; }
    if (form.id === 'editForm') {
      C.saveQuickCharacter({
        name: $('#editName').value, level: $('#editLevel').value, portrait: local.pendingPortrait,
        hpAuto: $('#editHpAuto').checked, hpMax: $('#editHpMax').value, acMode: $('#editAcMode').value,
        acManual: $('#editAc').value, speed: $('#editSpeed').value, initiativeBonus: $('#editInitBonus').value,
        abilities: Object.fromEntries($$('[data-edit-ability]').map(input => [input.dataset.editAbility, input.value]))
      });
      closeDialog('#editDialog'); toast('Character updated.'); return;
    }
    if (form.id === 'actionForm') {
      C.addCustomAction({ name: $('#customActionName').value, action: $('#customActionType').value, group: $('#customActionGroup').value, damage: $('#customActionDamage').value, summary: $('#customActionNotes').value });
      closeDialog('#actionDialog'); toast('Custom action added.'); return;
    }
    if (form.id === 'npcForm') {
      C.saveNpc({ id: $('#npcId').value, name: $('#npcName').value, profession: $('#npcProfession').value, nationality: $('#npcNationality').value, location: $('#npcLocation').value, notes: $('#npcNotes').value, image: local.pendingNpcImage, thumbnail: local.pendingNpcThumbnail, relations: local.pendingNpcRelations });
      closeDialog('#npcDialog'); toastUndo('NPC saved.'); return;
    }
    if (form.id === 'journalForm') {
      const links = kind => $$(`[data-journal-link="${kind}"]:checked`).map(input => input.value);
      C.saveJournalEntry({
        id: $('#journalId').value, title: $('#journalTitle').value, type: $('#journalType').value,
        date: $('#journalDate').value, location: $('#journalLocation').value, body: $('#journalBody').value,
        favorite: $('#journalFavorite').checked, npcIds: links('npc'), itemIds: links('item'), relicIds: links('relic')
      });
      closeDialog('#journalDialog'); toastUndo('Journal entry saved.'); return;
    }
    if (form.id === 'bioForm') {
      C.saveBio(Object.fromEntries($$('[data-bio-field]').map(field => [field.dataset.bioField, field.value])));
      closeDialog('#bioDialog'); toast('Bio saved.'); return;
    }
    if (form.id === 'moneyForm') {
      const result = C.changeCurrency(local.activeCurrencyId, { g: $('#moneyGDelta').value, s: $('#moneySDelta').value, c: $('#moneyCDelta').value }, event.submitter?.value || 'add');
      if (!result.ok) { toast(result.reason === 'funds' ? 'Not enough coins in this account. No money changed.' : 'Enter a positive whole number of coins.', 'warn'); return; }
      const applied = result.applied;
      const summary = Object.entries(applied).filter(([, amount]) => amount).map(([coin, amount]) => `${amount > 0 ? '+' : ''}${amount} ${coin.toUpperCase()}`).join(' • ');
      renderMoneyDialog();
      if (summary) toastUndo(summary); else toast('No money changed.'); return;
    }
    if (form.id === 'restForm') {
      const long = local.restMode === 'long';
      const result = C.rest(local.restMode, {
        hitDice: long ? 0 : local.restHitDice,
        hp: long ? $('#restHp').checked : false,
        temp: long ? $('#restTemp').checked : false,
        recoverHitDice: long ? $('#restHitDiceRecover').checked : false,
        exhaustion: long ? $('#restExhaustion').checked : false,
        cool: $('#restCool').checked, features: $('#restFeatures').checked, relics: $('#restRelics')?.checked || false
      });
      if (!result.ok) { toast(result.reason === 'dead' ? 'A dead character cannot finish a rest.' : 'You cannot finish a rest at 0 HP.', 'warn'); return; }
      closeDialog('#restDialog');
      toast(long ? `Long Rest completed${result.hitDiceRecovered ? ` · ${result.hitDiceRecovered} Hit Dice recovered` : ''}.` : `Short Rest completed${result.hitDiceSpent ? ` · ${result.hitDiceSpent}d10 spent · ${result.healing} HP rolled` : ''}.`);
      return;
    }
    if (form.id === 'itemEditForm') {
      const type = $('#itemEditType').value;
      const values = {
        ...itemEditorMetadata(type),
        name: $('#itemEditName').value, itemType: type, quantity: $('#itemEditQuantity').value,
        weight: $('#itemEditWeight').value === '' ? null : Math.max(0, Number($('#itemEditWeight').value) || 0),
        capacityWeight: $('#itemEditCapacity').value === '' ? null : Math.max(0, Number($('#itemEditCapacity').value) || 0),
        isConsumable: $('#itemEditConsumable').checked,
        weightEstimated: $('#itemEditWeight').value === '', weightNote: $('#itemEditWeight').value === '' ? '' : null,
        cost: $('#itemEditPrice').value === '' ? null : { quantity: Math.max(0, Number($('#itemEditPrice').value) || 0), unit: $('#itemEditCurrency').value },
        isContainer: type === 'container' || $('#itemEditContainer').checked,
        attunement: $('#itemEditAttunement').checked, isAttuned: $('#itemEditAttunement').checked && $('#itemEditAttuned').checked,
        damage: $('#itemEditDamage').value.trim(), damageType: $('#itemEditDamageType').value.trim(), attackAbility: $('#itemEditAttackAbility').value,
        mastery: $('#itemEditMastery').value.trim(), armorBase: $('#itemEditArmorBase').value === '' ? null : Number($('#itemEditArmorBase').value),
        armorDex: $('#itemEditArmorDex').value, armorDexCap: Number($('#itemEditArmorDexCap').value) || 0,
        acBonus: Number($('#itemEditAcBonus').value) || 0, speedBonus: Number($('#itemEditSpeedBonus').value) || 0,
        initiativeBonus: Number($('#itemEditInitiativeBonus').value) || 0, attackBonus: Number($('#itemEditAttackBonus').value) || 0,
        damageBonus: Number($('#itemEditDamageBonus').value) || 0, resistance: $('#itemEditResistance').value.trim(),
        immunity: $('#itemEditImmunity').value.trim(), vulnerability: $('#itemEditVulnerability').value.trim(),
        conditionImmunity: $('#itemEditConditionImmunity').value.trim(), actionName: $('#itemEditActionName').value.trim(),
        actionType: $('#itemEditActionType').value, actionDamage: $('#itemEditActionDamage').value.trim(), actionIsAttack: $('#itemEditActionAttack').checked,
        actionSummary: $('#itemEditActionSummary').value.trim(), description: $('#itemEditDescription').value.trim(), notes: $('#itemEditNotes').value.trim()
      };
      if(type==='weapon' && !/^\d+(?:d\d+)?(?:\s*[+-]\s*\d+)?$/i.test(values.damage)) {toast('Enter valid weapon damage, for example 1d4. Choose a Base item to fill its stats.', 'warn');return;}
      if(type==='armor' && values.armorBase==null){toast('Choose base armor or enter its base AC before saving.','warn');return;}
      if(type!=='weapon')Object.assign(values,{damage:'',damageType:'',mastery:'',attackAbility:'',attackBonus:0,damageBonus:0});
      if(type!=='armor')values.armorBase=null;
      if ($('#itemEditSaveHomebrew').checked && Homebrew) {
        const shared = Homebrew.saveItem({ ...values, libraryId: $('#itemEditLibraryId').value || undefined, source: 'My Homebrew' });
        if (shared) Object.assign(values, { libraryId: shared.libraryId, userHomebrew: true, homebrew: true, source: shared.source });
      }
      let id = $('#itemEditId').value;
      if (id) C.updateItem(id, values); else id = C.addItem(values, $('#itemEditLocation').value);
      const equipped = $('#itemEditEquipped').checked && !values.isContainer;
      if (equipped) C.setItemEquipped(id, true);
      else {
        const storedIn = $('#itemEditStoredIn').value;
        const location = ['equipped', 'worn'].includes($('#itemEditLocation').value) ? 'carried' : $('#itemEditLocation').value;
        const result = C.moveItem(id, storedIn ? { containerId: storedIn } : { location, containerId: '' });
        if (!result.ok) toast('Item saved, but the selected container was invalid.', 'warn');
      }
      closeDialog('#itemEditDialog'); toast('Item saved.'); return;
    }
    if (form.id === 'builderForm' && local.builderTab === 'setup') {
      const payload = collectBuilder();
      C.saveBuilder(payload);
      closeDialog('#builderDialog');
      const missing = [...Origin.originIncomplete(state()), ...D.choiceRequirements(state())];
      toast(missing.length ? `Saved. Still missing: ${missing.join(' • ')}` : 'Character setup saved.', missing.length ? 'warn' : 'success');
    }
  }

  function bind() {
    initDots();
    $('#pager').addEventListener('scroll', onPagerScroll, { passive: true });
    $('#hpAmountWheel').addEventListener('scroll', () => {
      clearTimeout(local.hpWheelTimer);
      local.hpWheelTimer = setTimeout(() => setHpAmount(nearestHpWheelValue()), 70);
    }, { passive: true });
    document.addEventListener('click', onClick);
    document.addEventListener('change', onChange);
    document.addEventListener('toggle',event=>{
      const target=event.target;
      if(!target.isConnected || !target.matches('details.feature-passive-section'))return;
      if(!!state().ui.featurePassiveOpen!==target.open)C.setUi('featurePassiveOpen',target.open);
    },true);
    document.addEventListener('input', onInput);
    document.addEventListener('submit', onSubmit);
    document.addEventListener('keydown', event => {
      if ((event.key === 'Enter' || event.key === ' ') && event.target.matches('[data-open-hp][role="button"]')) { event.preventDefault(); openHp(); }
    });
    window.addEventListener('character-storage-error', event => showStorageWarning(event.detail));
    window.addEventListener('character-storage-saved', () => { const banner = $('#storageWarning'); if (banner) banner.remove(); });
    window.addEventListener('pagehide', () => { try { S.flush(); } catch (error) { console.error(error); } });
  }

  function showStorageWarning(message) {
    let banner = $('#storageWarning');
    if (!banner) {
      banner = document.createElement('aside');
      banner.id = 'storageWarning'; banner.className = 'storage-warning'; banner.setAttribute('role', 'alert');
      document.body.prepend(banner);
    }
    banner.innerHTML = `<span>${esc(message)}</span><button type="button" data-export-roster>Export all characters</button>`;
  }

  function initialize() {
    ensureDialogs();
    bind();
    S.subscribe(() => renderAll());
    try { C.reconcileDerived(); } catch (error) { showStorageWarning(error.message); }
    renderAll();
    if (window.CharacterStorage?.lastError()) showStorageWarning(window.CharacterStorage.lastError());
  }

  document.addEventListener('DOMContentLoaded', initialize, { once: true });
})();
