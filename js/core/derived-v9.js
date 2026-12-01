(function () {
  'use strict';

  const S = window.CharacterState;
  const T = window.TreasureHunterDataV7s;
  const Relics = window.TreasureHunterRelicsV7s || [];
  const Rules = window.DND2024Rules;
  const Origin = window.CharacterOrigin;
  const GearRules = window.GearRulesV9;
  const ClassRegistry = window.CharacterClassRegistry;
  if (!S || !T || !Rules || !Origin) return;

  const SKILLS = {
    Acrobatics: 'DEX', 'Animal Handling': 'WIS', Arcana: 'INT', Athletics: 'STR', Deception: 'CHA',
    History: 'INT', Insight: 'WIS', Intimidation: 'CHA', Investigation: 'INT', Medicine: 'WIS',
    Nature: 'INT', Perception: 'WIS', Performance: 'CHA', Persuasion: 'CHA', Religion: 'INT',
    'Sleight of Hand': 'DEX', Stealth: 'DEX', Survival: 'WIS', MagBlock: 'INT'
  };
  const ARMOR = {
    unarmored: { name: 'Unarmored', base: 10, dex: true, cap: null },
    padded: { name: 'Padded Armor', base: 11, dex: true, cap: null },
    leather: { name: 'Leather Armor', base: 11, dex: true, cap: null },
    studded: { name: 'Studded Leather Armor', base: 12, dex: true, cap: null },
    hide: { name: 'Hide Armor', base: 12, dex: true, cap: 2 },
    chainShirt: { name: 'Chain Shirt', base: 13, dex: true, cap: 2 },
    scale: { name: 'Scale Mail', base: 14, dex: true, cap: 2 },
    breastplate: { name: 'Breastplate', base: 14, dex: true, cap: 2 },
    halfPlate: { name: 'Half Plate Armor', base: 15, dex: true, cap: 2 },
    ringMail: { name: 'Ring Mail', base: 14, dex: false, cap: 0 },
    chainMail: { name: 'Chain Mail', base: 16, dex: false, cap: 0 },
    splint: { name: 'Splint Armor', base: 17, dex: false, cap: 0 },
    plate: { name: 'Plate Armor', base: 18, dex: false, cap: 0 }
  };
  const ACTIVE_LOCATIONS = new Set(['equipped', 'worn']);

  const state = value => value || S.get();
  const activeClass = value => ClassRegistry?.active(state(value)) || null;
  const activeClassState = value => ClassRegistry?.state(state(value)) || {};
  const number = (value, fallback = 0) => Number.isFinite(Number(value)) ? Number(value) : fallback;
  const unique = values => [...new Set((values || []).filter(Boolean))];
  const signed = value => number(value) >= 0 ? `+${number(value)}` : String(number(value));
  const level = value => Math.max(1, Math.min(activeClass(value)?.maxLevel || 20, number(state(value).character.level, 1)));
  const pb = value => T.pb(level(value));
  const subclassDefinition = value => {
    const source = state(value);
    if (source.character.classKey !== 'treasureHunter') return null;
    const choices = source.classes?.treasureHunter?.choices || {};
    if (!choices.subclassConfirmed) return null;
    const selected = String(choices.subclass || '');
    const definition = (T.subclassDefinitions || []).find(entry => [entry.id, entry.name, entry.choiceValue].includes(selected));
    return definition && level(source) >= definition.minLevel ? definition : null;
  };
  const subclassName = value => subclassDefinition(value)?.name || '';
  const subclassHasSystem = (system, value) => {
    const source = state(value), definition = activeClass(source);
    if (source.character.classKey === 'treasureHunter') return !!subclassDefinition(source)?.systems?.includes(system);
    if (definition?.systems?.includes(system)) return true;
    return system === 'relics' && !!definition?.pages?.classSystem;
  };
  const featureSubclassDefinition = feature => feature?.kind === 'subclass' ? (T.subclassDefinitions || []).find(entry => entry.id === feature.subclassId) || null : null;
  const featureMatchesSubclass = (feature, value) => feature?.kind !== 'subclass' || featureSubclassDefinition(feature)?.id === subclassDefinition(value)?.id;

  const hasFeat=(name,source)=>window.CharacterFeats?.has(name,source)??(Origin.backgroundFeat(source)===name);
  const featGrantSource=(name,source)=>Origin.backgroundFeat(source)===name?Origin.BACKGROUND.name:`Level ${window.CharacterFeats?.entries(source).find(e=>window.CharacterFeats.get(e.featId)?.name===name||(name==='Defence'&&e.featId==='defense'))?.level || '?'} Feat`;
  const resilientSave=(key,source)=>window.CharacterFeats?.resilient(key,source)??(Origin.backgroundFeat(source)==='Resilient'&&Origin.background(source).resilientAbility===key);

  function ability(abilityKey, value) {
    const source = state(value);
    const base = number(source.character.abilities?.[abilityKey], 10);
    const originBonus = number(Origin.abilityBonuses(source)[abilityKey], 0);
    const resilientBonus = Origin.backgroundFeat(source) === 'Resilient' && Origin.background(source).resilientAbility === abilityKey ? 1 : 0;
    return Math.min(30, base + originBonus + resilientBonus + (window.CharacterFeats?.abilityBonus(abilityKey,source)||0));
  }

  function mod(abilityKey, value) { return S.modifier(ability(abilityKey, value)); }
  function conditions(value) { return state(value).character.conditions || []; }
  function exhaustion(value) { return Math.max(0, Math.min(6, number(state(value).character.exhaustion, 0))); }
  function d20Penalty(value) { return Rules.exhaustionPenalty(exhaustion(value)); }
  function exhaustionParts(value) { const penalty = d20Penalty(value); return penalty ? [['Exhaustion', signed(penalty)]] : []; }
  function abilityCheckMod(key, value) { return mod(key, value) + d20Penalty(value); }

  function inventory(value) {
    const gear = state(value).character.gear || {};
    const seen = new Set();
    return [...(gear.weapons || []), ...(gear.armor || []), ...(gear.inventory || [])].filter(item => {
      if (!item || typeof item !== 'object' || seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    });
  }

  function isItemEquipped(item) { return !!item && ACTIVE_LOCATIONS.has(item.location) && !item.containerId; }
  function isItemActive(item) { return isItemEquipped(item) && (!item.attunement || item.isAttuned); }

  function activeItems(value) {
    return inventory(value).filter(isItemActive);
  }

  function itemStackWeight(item) {
    const unit = item?.weight ?? item?.raw?.weight;
    if (unit == null || unit === '' || !Number.isFinite(Number(unit))) return null;
    const rounds = ammunitionCount(item);
    const multiplier = rounds == null ? Math.max(1, number(item.quantity, 1)) : rounds / Math.max(1, number(item.bundleSize, 1));
    return Math.round(Math.max(0, number(unit)) * multiplier * 100) / 100;
  }

  function effectiveItemLocation(item, value) {
    const byId = new Map(inventory(value).map(entry => [entry.id, entry]));
    const visited = new Set([item?.id]);
    let cursor = item;
    while (cursor?.containerId && !visited.has(cursor.containerId)) {
      visited.add(cursor.containerId);
      cursor = byId.get(cursor.containerId) || cursor;
      if (!cursor.containerId) break;
    }
    return cursor?.location || item?.location || 'carried';
  }

  function sizeCarryMultiplier(value) {
    const source = state(value);
    const size = String(source.character.size || Origin.species(source)?.size || 'Medium').toLowerCase();
    return { tiny: 0.5, small: 1, medium: 1, large: 2, huge: 4, gargantuan: 8 }[size] || 1;
  }

  function carriedWeight(value) {
    const source = state(value);
    let total = 0, unknown = 0;
    for (const item of inventory(source)) {
      if (['ground', 'storage'].includes(effectiveItemLocation(item, source))) continue;
      const weight = itemStackWeight(item);
      if (weight == null) unknown += 1; else total += weight;
    }
    return { total: Math.round(total * 100) / 100, unknown };
  }

  function isConsumable(item) {
    return !!item?.isConsumable && !isAmmunitionItem(item);
  }

  function containerLoad(containerId, value) {
    const source = state(value);
    const items = inventory(source);
    const byId = new Map(items.map(item => [item.id, item]));
    const container = byId.get(containerId);
    if (!container?.isContainer) return null;
    let total = 0, unknown = 0, count = 0;
    for (const item of items) {
      if (item.id === containerId) continue;
      const visited = new Set([item.id]);
      let parentId = item.containerId;
      let inside = false;
      while (parentId && !visited.has(parentId)) {
        if (parentId === containerId) { inside = true; break; }
        visited.add(parentId);
        parentId = byId.get(parentId)?.containerId || '';
      }
      if (!inside) continue;
      count += 1;
      const weight = itemStackWeight(item);
      if (weight == null) unknown += 1; else total += weight;
    }
    const capacity = container.capacityWeight == null || container.capacityWeight === '' ? null : Math.max(0, number(container.capacityWeight));
    return { container, count, weight: Math.round(total * 100) / 100, unknown, capacity, over: capacity != null && total > capacity };
  }

  function inventoryIssues(value) {
    const source = state(value);
    const issues = [];
    for (const item of inventory(source)) {
      if (itemStackWeight(item) == null) issues.push({ kind: 'item', itemId: item.id, code: 'weight', label: item.name, detail: 'Missing weight' });
      if (isWeapon(item)) {
        const damage = item.damage || item.raw?.damage?.damage_dice;
        if (!damage || damage === '—') issues.push({ kind: 'item', itemId: item.id, code: 'damage', label: item.name, detail: 'Missing damage dice' });
        const hasAmmoProperty = weaponProperties(item).some(property => /^Ammunition/i.test(property));
        if (hasAmmoProperty && !weaponAmmunitionType(item)) issues.push({ kind: 'item', itemId: item.id, code: 'ammunition', label: item.name, detail: 'Missing ammunition type' });
      }
      if (isItemEquipped(item) && item.attunement && !item.isAttuned) issues.push({ kind: 'item', itemId: item.id, code: 'attunement', label: item.name, detail: 'Equipped but not attuned' });
      if (item.isContainer && item.capacityWeight == null && !item.capacity) issues.push({ kind: 'item', itemId: item.id, code: 'capacity', label: item.name, detail: 'Missing container capacity' });
    }
    for (const detail of choiceRequirements(source)) issues.push({ kind: 'builder', code: 'choice', label: 'Character choice', detail });
    return issues;
  }

  function tacticalRecommendations(records, context = {}, value) {
    const source = state(value);
    const range = ['engaged', 'near', 'far'].includes(context.range) ? context.range : 'near';
    const enemies = context.enemies === 'group' ? 'group' : 'single';
    const goal = ['damage', 'control', 'defence', 'escape'].includes(context.goal) ? context.goal : 'damage';
    const coolLeft = source.character.classKey === 'treasureHunter' ? Math.max(0, T.coolTotal(level(source)) - number(source.classes.treasureHunter.coolUsed)) : Infinity;
    const hpRatio = hp(source).max ? hp(source).current / hp(source).max : 1;
    const parentIds = new Set((records || []).map(record => record.parentId).filter(Boolean));
    const scored = [];
    for (const record of records || []) {
      if (!record || record.action === 'Reaction' || (parentIds.has(record.id) && !record.isAttack && !record.damage)) continue;
      if (number(record.cost) > coolLeft || (record.ammunition && record.ammunition.total <= 0)) continue;
      if (record.resource?.max && number(record.resource.used) >= number(record.resource.max)) continue;
      if (record.uses) {
        const used = number(source.classes.treasureHunter.featureUses?.[record.featureId]);
        if (used >= number(record.uses)) continue;
      }
      const text = `${record.name || ''} ${record.summary || ''}`.toLowerCase();
      const tags = {
        damage: !!record.isAttack || !!record.damage,
        control: /prone|push|slow|grapple|restrain|stun|shove|trip|disarm|control|knock/.test(text),
        defence: /dodge|defen|resistance|temporary hit|heal|protect/.test(text),
        escape: /disengage|dash|escape|hide|movement|speed/.test(text),
        group: /line|cone|radius|each creature|all creatures|multiple|group|area/.test(text),
        ranged: /range\s*:\s*(?!5\s*ft)/.test(text) || /ranged|firearm|bow|crossbow/.test(text),
        melee: /range\s*:\s*5\s*ft/.test(text) || /melee/.test(text)
      };
      let score = record.group === 'core' ? 1 : 3;
      const reasons = [];
      let aptitude = null;
      if (/grapple|shove/.test(text)) aptitude = { label: 'STR', value: mod('STR', source), kind: 'ability' };
      else if (/line attack|attack slide|skluz|slide/.test(text)) aptitude = { label: 'DEX', value: mod('DEX', source), kind: 'ability' };
      else if (/\bhide\b/.test(text)) aptitude = { label: 'Stealth', value: skillMod('Stealth', source), kind: 'skill' };
      else if (/\bsearch\b/.test(text)) {
        const skills = ['Perception', 'Investigation', 'Insight', 'Survival'].map(name => ({ label: name, value: skillMod(name, source), kind: 'skill' }));
        aptitude = skills.sort((a, b) => b.value - a.value)[0];
      } else if (/\bstudy\b/.test(text)) {
        const skills = ['Arcana', 'History', 'Investigation', 'Nature', 'Religion'].map(name => ({ label: name, value: skillMod(name, source), kind: 'skill' }));
        aptitude = skills.sort((a, b) => b.value - a.value)[0];
      } else if (/\binfluence\b/.test(text)) {
        const skills = ['Deception', 'Intimidation', 'Persuasion'].map(name => ({ label: name, value: skillMod(name, source), kind: 'skill' }));
        aptitude = skills.sort((a, b) => b.value - a.value)[0];
      } else if (record.ability && S.A.includes(record.ability)) aptitude = { label: record.ability, value: mod(record.ability, source), kind: 'ability' };
      else if (Number.isFinite(Number(record.hit))) aptitude = { label: 'Attack', value: Number(record.hit), kind: 'attack' };
      if (aptitude) {
        const strong = aptitude.kind === 'ability' ? aptitude.value >= 2 : aptitude.kind === 'attack' ? aptitude.value >= 5 : aptitude.value >= 4;
        const weak = aptitude.kind === 'ability' ? aptitude.value <= -1 : aptitude.kind === 'attack' ? aptitude.value <= 2 : aptitude.value <= 0;
        if (strong) { score += 3; reasons.push(`Strong ${aptitude.label} ${signed(aptitude.value)}`); }
        else if (weak) { score -= aptitude.kind === 'ability' && aptitude.value <= -2 ? 6 : 3; reasons.push(`Weak ${aptitude.label} ${signed(aptitude.value)}`); }
      }
      if (tags[goal]) { score += 6; reasons.push({ damage: 'Direct damage option', control: 'Matches the control goal', defence: 'Improves survival', escape: 'Helps reposition or escape' }[goal]); }
      if (enemies === 'group' && tags.group) { score += 5; reasons.push('Useful against a group'); }
      if (enemies === 'single' && tags.damage && !tags.group) { score += 2; reasons.push('Focused on one target'); }
      if (range === 'engaged') {
        if (tags.melee) { score += 4; reasons.push('Fits melee range'); }
        if (tags.ranged && !tags.melee) score -= 4;
      } else if (range === 'far') {
        if (tags.ranged) { score += 4; reasons.push('Reaches a distant target'); }
        if (tags.melee && !tags.ranged) score -= 6;
      }
      if (hpRatio <= 0.35 && (tags.defence || tags.escape)) { score += 5; reasons.push('Your HP is low'); }
      if (record.cost && coolLeft <= 1) { score -= 2; reasons.push('Uses your last Cool Point'); }
      else if (record.cost) reasons.push(`Costs ${record.cost} Cool`);
      if (record.ammunition) reasons.push(`${record.ammunition.total} ${record.ammunition.type || 'ammo'} remaining`);
      if (score > 0) scored.push({ record, score, reasons: reasons.slice(0, 3) });
    }
    return scored.sort((a, b) => b.score - a.score || Number(b.record.isAttack) - Number(a.record.isAttack) || String(a.record.name).localeCompare(String(b.record.name))).slice(0, 3);
  }

  function walletCp(wallet) {
    return Math.max(0, Math.floor(number(wallet?.g))) * 100 +
      Math.max(0, Math.floor(number(wallet?.s))) * 10 +
      Math.max(0, Math.floor(number(wallet?.c)));
  }

  function cpCoins(cp) {
    const total = Math.max(0, Math.floor(number(cp)));
    return { g: Math.floor(total / 100), s: Math.floor(total % 100 / 10), c: total % 10 };
  }

  function currencySummary(value) {
    const source = state(value);
    const gear = source.character.gear || {};
    const wallets = gear.currencyWallets || { generic: { g: number(gear.money?.gp), s: number(gear.money?.sp), c: number(gear.money?.cp) } };
    const totalCp = Object.values(wallets).reduce((total, wallet) => total + walletCp(wallet), 0);
    const favoriteId = GearRules?.CURRENCY_BY_ID?.has(gear.favoriteCurrencyId) ? gear.favoriteCurrencyId : 'generic';
    const favorite = GearRules?.currency?.(favoriteId) || { id: 'generic', region: 'Unsorted', name: 'Generic currency', denominations: { g: 'Gold', s: 'Silver', c: 'Copper' } };
    const mode = gear.currencyDisplayMode === 'favorite' ? 'favorite' : 'total';
    const amounts = mode === 'favorite' ? { g: number(wallets[favoriteId]?.g), s: number(wallets[favoriteId]?.s), c: number(wallets[favoriteId]?.c) } : cpCoins(totalCp);
    const owned = (GearRules?.WORLD_CURRENCIES || [favorite]).filter(currency => {
      const wallet = wallets[currency.id];
      return currency.id === favoriteId || currency.id === 'generic' || walletCp(wallet) > 0;
    }).map(currency => ({ ...currency, wallet: wallets[currency.id] || { g: 0, s: 0, c: 0 }, valueCp: walletCp(wallets[currency.id]) }));
    return { wallets, totalCp, favoriteId, favorite, mode, amounts, owned };
  }

  function encumbrance(value) {
    const source = state(value);
    const strength = ability('STR', source);
    const sizeMultiplier = sizeCarryMultiplier(source);
    const mode = ['basic', 'balanced', 'variant'].includes(source.character.gear?.encumbranceMode) ? source.character.gear.encumbranceMode : 'basic';
    const load = carriedWeight(source);
    const standardLimit = strength * 15 * sizeMultiplier;
    const balancedLimit = strength * 10 * sizeMultiplier;
    const lightLimit = strength * 5 * sizeMultiplier;
    const heavyLimit = strength * 10 * sizeMultiplier;
    const limit = mode === 'variant' ? lightLimit : mode === 'balanced' ? balancedLimit : standardLimit;
    let status = 'normal', statusLabel = 'Within capacity', speedPenalty = 0;
    if (mode === 'variant') {
      if (load.total > standardLimit) { status = 'over'; statusLabel = 'Over maximum capacity'; speedPenalty = 20; }
      else if (load.total > heavyLimit) { status = 'heavy'; statusLabel = 'Heavily encumbered'; speedPenalty = 20; }
      else if (load.total > lightLimit) { status = 'encumbered'; statusLabel = 'Encumbered'; speedPenalty = 10; }
    } else if (load.total > limit) { status = 'over'; statusLabel = 'Over carrying capacity'; }
    return {
      mode, modeLabel: mode === 'variant' ? 'Variant · STR ×5' : mode === 'balanced' ? 'Expedition · STR ×10' : 'Basic · STR ×15',
      strength, sizeMultiplier, weight: load.total, unknownWeights: load.unknown, limit,
      standardLimit, lightLimit, heavyLimit, pushDragLift: strength * 30 * sizeMultiplier,
      status, statusLabel, speedPenalty
    };
  }

  function relicState(value) { return state(value).classes?.treasureHunter?.relics || []; }
  function relicDefinition(id) { return Relics.find(relic => relic.id === id) || null; }
  function activeRelics(value) {
    if (!subclassHasSystem('relics', value)) return [];
    return relicState(value).filter(entry => entry?.prepared).map(entry => ({ ...(relicDefinition(entry.relicId) || {}), ...entry })).filter(entry => entry.id || entry.relicId);
  }

  function enhancementFromName(name) {
    const match = String(name || '').match(/(?:^|[,+\s])\+(\d)(?:\b|$)/);
    return match ? Number(match[1]) : 0;
  }

  function genericModifiers(source, type, target = 'all') {
    return (source?.modifiers || []).reduce((total, modifier) => {
      if (!modifier || modifier.type !== type) return total;
      const modifierTarget = modifier.target || 'all';
      return total + (modifierTarget === 'all' || modifierTarget === target ? number(modifier.value) : 0);
    }, 0);
  }

  function armorKeyFromName(name) {
    const normalized = String(name || '').toLowerCase();
    if (normalized.includes('studded leather')) return 'studded';
    if (normalized.includes('padded')) return 'padded';
    if (normalized.includes('chain shirt')) return 'chainShirt';
    if (normalized.includes('scale mail')) return 'scale';
    if (normalized.includes('breastplate')) return 'breastplate';
    if (normalized.includes('half plate')) return 'halfPlate';
    if (normalized.includes('ring mail')) return 'ringMail';
    if (normalized.includes('chain mail')) return 'chainMail';
    if (normalized.includes('splint')) return 'splint';
    if (normalized.includes('plate')) return 'plate';
    if (normalized.includes('hide armor')) return 'hide';
    if (normalized.includes('leather')) return 'leather';
    return '';
  }

  function isShield(item) {
    const raw = item?.raw || {};
    const text = `${item?.name || ''} ${item?.category || ''} ${raw.armor_category || ''}`.toLowerCase();
    return item?.itemType === 'shield' || text.includes('shield') || String(raw.armor_category || '').toLowerCase() === 'shield';
  }

  function isWeapon(item) {
    const raw = item?.raw || {};
    return !!item && (item.itemType === 'weapon' || raw.weapon_category || raw.damage?.damage_dice || /weapon/i.test(`${item.kind || ''} ${item.category || ''}`));
  }

  function isArmor(item) {
    const raw = item?.raw || {};
    return !!item && !isShield(item) && (item.itemType === 'armor' || raw.armor_category || !!armorKeyFromName(item.name));
  }

  function itemKeyStats(item) {
    if (!item) return [];
    const raw = item.raw || {};
    const labels = [];
    const properties = unique([...(item.properties || []), ...(raw.properties || [])].map(entry => typeof entry === 'object' ? entry.name || entry.index || '' : String(entry)).filter(Boolean));
    if (isWeapon(item)) {
      const damage = item.damage || raw.damage?.damage_dice;
      if (damage) labels.push(String(damage));
      const priority = ['Finesse', 'Light', 'Reach', 'Heavy', 'Loading', 'Two-Handed'];
      for (const property of priority) if (properties.some(value => value.toLowerCase().startsWith(property.toLowerCase()))) labels.push(property);
      if (!properties.some(value => /two-handed/i.test(value))) labels.push('One-Handed');
      return unique(labels).slice(0, 4);
    }
    if (isShield(item)) {
      const bonus = item.acBonus ?? raw.armor_class?.base ?? 2;
      return ['Shield', `AC +${Math.max(0, number(bonus, 2))}`];
    }
    if (isArmor(item)) {
      const formula = armorFormulaFromItem(item);
      const rawCategory = String(raw.armor_category || '').trim();
      const categoryParts = String(item.category || '').split('•').map(value => value.trim()).filter(Boolean);
      const category = rawCategory
        ? (/armor$/i.test(rawCategory) ? rawCategory : `${rawCategory} Armor`)
        : categoryParts.find(value => /^(light|medium|heavy) armor$/i.test(value)) || categoryParts.find(value => /armor/i.test(value)) || 'Armor';
      if (category) labels.push(category);
      if (formula?.base != null) labels.push(`AC ${formula.base}`);
      return unique(labels).slice(0, 3);
    }
    const modifiers = [
      ['AC', item.acBonus], ['Speed', item.speedBonus, ' ft.'], ['Initiative', item.initiativeBonus],
      ['Hit', item.attackBonus], ['Damage', item.damageBonus]
    ];
    for (const [label, value, suffix = ''] of modifiers) if (number(value)) labels.push(`${label} ${signed(value)}${suffix}`);
    if (item.resistance) labels.push(`${item.resistance} Resistance`);
    if (item.immunity) labels.push(`${item.immunity} Immunity`);
    if (item.conditionImmunity) labels.push(`${item.conditionImmunity} Immunity`);
    return unique(labels).slice(0, 4);
  }

  function armorFormulaFromItem(item) {
    if (!item || isShield(item)) return null;
    const raw = item.raw || {};
    if (item.armorBase != null && item.armorBase !== '' && Number.isFinite(Number(item.armorBase))) {
      const mode = item.armorDex || 'full';
      return {
        name: item.name || 'Armor', base: number(item.armorBase, 10), dex: mode !== 'none',
        cap: mode === 'capped' ? Math.max(0, number(item.armorDexCap, 2)) : null,
        enhancement: enhancementFromName(item.name), item
      };
    }
    const armorClass = raw.armor_class;
    if (armorClass && Number.isFinite(Number(armorClass.base))) {
      return {
        name: item.name || 'Armor', base: number(armorClass.base, 10), dex: !!armorClass.dex_bonus,
        cap: armorClass.max_bonus == null ? null : number(armorClass.max_bonus),
        enhancement: enhancementFromName(item.name), item
      };
    }
    const key = armorKeyFromName(item.name);
    return key ? { ...ARMOR[key], enhancement: enhancementFromName(item.name), item } : null;
  }

  function armorValue(formula, value) {
    const dexterity = mod('DEX', value);
    const cap=formula.cap===2&&hasFeat('Medium Armor Master',state(value))?3:formula.cap;
    const dexterityPart = formula.dex ? (cap == null ? dexterity : Math.min(cap, dexterity)) : 0;
    return number(formula.base, 10) + dexterityPart + number(formula.enhancement, 0);
  }

  function equippedArmor(value) {
    const formulas = activeItems(value).map(armorFormulaFromItem).filter(Boolean);
    if (!formulas.length) return { ...ARMOR.unarmored, enhancement: 0, item: null };
    return formulas.sort((a, b) => armorValue(b, value) - armorValue(a, value))[0];
  }

  function protectionBonus(item) {
    const name = String(item?.name || '').toLowerCase();
    return name.includes('ring of protection') || name.includes('cloak of protection') ? 1 : 0;
  }

  function itemAcBonus(value) {
    return activeItems(value).reduce((total, item) => {
      let bonus = protectionBonus(item) + genericModifiers(item, 'ac') + number(item.acBonus);
      if (isShield(item)) bonus += (item.acBonus == null ? number(item.raw?.armor_class?.base, 2) : 0) + enhancementFromName(item.name);
      return total + bonus;
    }, 0);
  }

  function itemSaveBonus(abilityKey, value) {
    return activeItems(value).reduce((total, item) => total + protectionBonus(item) + genericModifiers(item, 'save', abilityKey), 0);
  }
  function itemInitiativeBonus(value) { return activeItems(value).reduce((total, item) => total + genericModifiers(item, 'initiative') + number(item.initiativeBonus), 0); }
  function itemSpeedBonus(value) { return activeItems(value).reduce((total, item) => total + genericModifiers(item, 'speed') + number(item.speedBonus), 0); }
  function itemDcBonus(target, value) { return activeItems(value).reduce((total, item) => total + genericModifiers(item, 'dc', target), 0); }
  function relicAcBonus(value) { return activeRelics(value).reduce((total, relic) => total + number(relic.acBonus) + genericModifiers(relic, 'ac'), 0); }
  function relicSaveBonus(abilityKey, value) { return activeRelics(value).reduce((total, relic) => total + number(relic.saveBonus) + genericModifiers(relic, 'save', abilityKey), 0); }
  function relicInitiativeBonus(value) { return activeRelics(value).reduce((total, relic) => total + number(relic.initiativeBonus) + genericModifiers(relic, 'initiative'), 0); }
  function relicSpeedBonus(value) { return activeRelics(value).reduce((total, relic) => total + number(relic.bonusSpeed) + number(relic.speedBonus) + genericModifiers(relic, 'speed'), 0); }
  function relicDcBonus(target, value) { return activeRelics(value).reduce((total, relic) => total + genericModifiers(relic, 'dc', target), 0); }

  function armorClass(value) {
    const source = state(value);
    if (source.character.acMode === 'manual') return Math.max(0, number(source.character.acManual, 10));
    const armor = equippedArmor(source);
    const defence = hasFeat('Defence',source) && armor.item ? 1 : 0;
    return Math.max(0, armorValue(armor, source) + itemAcBonus(source) + relicAcBonus(source) + number(source.character.acBonus) + defence);
  }

  function armorBreakdown(value) {
    const source = state(value);
    if (source.character.acMode === 'manual') return { value: armorClass(source), label: 'Manual AC', parts: [['Manual AC', armorClass(source)]] };
    const armor = equippedArmor(source);
    const parts = [[armor.item ? 'Armor' : 'Base', armor.item ? `${armor.name}: ${armor.base}` : 'Unarmored: 10']];
    if (armor.dex) parts.push(['DEX', `${signed(mod('DEX', source))}${armor.cap != null ? ` (max +${armor.cap===2&&hasFeat('Medium Armor Master',source)?3:armor.cap})` : ''}`]);
    if (armor.enhancement) parts.push(['Armor enhancement', signed(armor.enhancement)]);
    const itemBonus = itemAcBonus(source); if (itemBonus) parts.push(['Equipped items', signed(itemBonus)]);
    const relicBonus = relicAcBonus(source); if (relicBonus) parts.push(['Prepared relics', signed(relicBonus)]);
    const other = number(source.character.acBonus); if (other) parts.push(['Other bonus', signed(other)]);
    if (hasFeat('Defence',source) && armor.item) parts.push([`Defence · ${featGrantSource('Defence',source)}`, '+1']);
    return { value: armorClass(source), label: armor.item ? armor.name : 'Unarmored', parts };
  }

  function isSaveProficient(abilityKey, value) {
    const source = state(value);
    return (activeClass(source)?.saves || []).includes(abilityKey) || resilientSave(abilityKey,source);
  }

  function saveProficiencySources(abilityKey, value) {
    const source = state(value);
    const sources = [];
    if ((activeClass(source)?.saves || []).includes(abilityKey)) sources.push(activeClass(source)?.name || 'Class');
    if (resilientSave(abilityKey,source)) sources.push(`Resilient · ${featGrantSource('Resilient',source)}`);
    return sources;
  }

  function initiative(value) {
    const source = state(value);
    const alert = hasFeat('Alert',source) ? pb(source) : 0;
    return mod('DEX', source) + number(source.character.initiativeBonus) + itemInitiativeBonus(source) + relicInitiativeBonus(source) + alert + Rules.exhaustionPenalty(exhaustion(source));
  }

  function initiativeBreakdown(value) {
    const source = state(value);
    const parts = [['DEX', signed(mod('DEX', source))]];
    const manual = number(source.character.initiativeBonus); if (manual) parts.push(['Manual bonus', signed(manual)]);
    const items = itemInitiativeBonus(source); if (items) parts.push(['Equipped items', signed(items)]);
    const relics = relicInitiativeBonus(source); if (relics) parts.push(['Prepared relics', signed(relics)]);
    if (hasFeat('Alert',source)) parts.push([`Alert · ${featGrantSource('Alert',source)}`, signed(pb(source))]);
    const penalty = Rules.exhaustionPenalty(exhaustion(source)); if (penalty) parts.push(['Exhaustion', signed(penalty)]);
    return { value: initiative(source), parts };
  }

  function saveMod(abilityKey, value) {
    const source = state(value);
    if (Rules.saveAutoFails(conditions(source), abilityKey) || exhaustion(source) >= 6) return null;
    return mod(abilityKey, source) + (isSaveProficient(abilityKey, source) ? pb(source) : 0) + itemSaveBonus(abilityKey, source) + relicSaveBonus(abilityKey, source) + Rules.exhaustionPenalty(exhaustion(source));
  }

  function saveBreakdown(key, value) {
    const source = state(value), items = itemSaveBonus(key, source), relics = relicSaveBonus(key, source);
    return { value: saveMod(key, source), parts: [[key, signed(mod(key, source))],
      ...(isSaveProficient(key, source) ? [['Proficiency Bonus', signed(pb(source))]] : []),
      ...(items ? [['Equipped items', signed(items)]] : []), ...(relics ? [['Prepared relics', signed(relics)]] : []), ...exhaustionParts(source) ] };
  }
  function deathSaveBreakdown(value) {
    const source = state(value), items = itemSaveBonus('death', source), relics = relicSaveBonus('death', source);
    const bonus = items + relics + d20Penalty(source);
    return { value: bonus, advantage:hasFeat('Durable',source), target: Math.max(2, 10 - bonus), parts: [
      ...(items ? [['Equipped items', signed(items)]] : []), ...(relics ? [['Prepared relics', signed(relics)]] : []), ...exhaustionParts(source) ] };
  }

  function whipRopeDC(value) { const source = state(value); return 8 + pb(source) + mod('DEX', source) + itemDcBonus('whipRope', source) + relicDcBonus('whipRope', source); }
  function relicDC(value) { const source = state(value); return 8 + pb(source) + mod('INT', source) + itemDcBonus('relic', source) + relicDcBonus('relic', source); }

  function dcBreakdown(kind, value) {
    const source = state(value);
    const relic = kind === 'relic';
    const abilityKey = relic ? 'INT' : 'DEX';
    const target = relic ? 'relic' : 'whipRope';
    const parts = [['Base', '8'], ['Proficiency Bonus', signed(pb(source))], [abilityKey, signed(mod(abilityKey, source))]];
    const items = itemDcBonus(target, source); if (items) parts.push(['Equipped items', signed(items)]);
    const relics = relicDcBonus(target, source); if (relics) parts.push(['Prepared relics', signed(relics)]);
    return { value: relic ? relicDC(source) : whipRopeDC(source), parts };
  }

  function baseSpeed(value) {
    const source = state(value);
    const selectedSpecies = Origin.species(source);
    return selectedSpecies?.mechanicsAvailable && Number.isFinite(Number(selectedSpecies.speed)) ? Number(selectedSpecies.speed) : number(source.character.speed, 30);
  }

  function speed(value) {
    const source = state(value);
    if (exhaustion(source) >= 6 || Rules.speedIsZero(conditions(source))) return 0;
    return Math.max(0, baseSpeed(source) + (hasFeat('Speedy',source)?10:0) + (hasFeat('Boon of Speed',source)?30:0) + itemSpeedBonus(source) + relicSpeedBonus(source) - Rules.exhaustionSpeedPenalty(exhaustion(source)) - encumbrance(source).speedPenalty);
  }

  function speedBreakdown(value) {
    const source = state(value);
    const parts = [['Base Speed', `${baseSpeed(source)} ft.`]];
    if(hasFeat('Speedy',source))parts.push(['Speedy','+10 ft.']);
    if(hasFeat('Boon of Speed',source))parts.push(['Boon of Speed','+30 ft.']);
    const itemBonus = itemSpeedBonus(source); if (itemBonus) parts.push(['Equipped items', `${signed(itemBonus)} ft.`]);
    const relicBonus = relicSpeedBonus(source); if (relicBonus) parts.push(['Prepared relics', `${signed(relicBonus)} ft.`]);
    const penalty = Rules.exhaustionSpeedPenalty(exhaustion(source)); if (penalty) parts.push(['Exhaustion', `−${penalty} ft.`]);
    const loadPenalty = encumbrance(source).speedPenalty; if (loadPenalty) parts.push(['Encumbrance', `−${loadPenalty} ft.`]);
    if (Rules.speedIsZero(conditions(source))) parts.push(['Condition', 'Speed is fixed at 0']);
    if (exhaustion(source) >= 6) parts.push(['Exhaustion 6', 'Dead']);
    return { value: speed(source), parts };
  }

  function hpMax(value) {
    const source = state(value);
    if (source.character.hp.auto === false) return Math.max(1, number(source.character.hp.max, 1));
    const tough = hasFeat('Tough',source) ? 2 * level(source) : 0;
    const definition = activeClass(source);
    return (definition?.hpMax ? definition.hpMax(level(source), mod('CON', source)) : T.hpMax(level(source), mod('CON', source))) + tough + (hasFeat('Boon of Fortitude',source)?40:0);
  }

  function hp(value) {
    const source = state(value);
    const max = hpMax(source);
    return { current: Math.max(0, Math.min(max, number(source.character.hp.current))), max, temp: Math.max(0, number(source.character.hp.temp)) };
  }

  function hpBreakdown(value) {
    const source = state(value);
    if (source.character.hp.auto === false) return { value: hpMax(source), parts: [['Manual Max HP', hpMax(source)]] };
    const characterLevel = level(source);
    const constitution = mod('CON', source);
    const definition = activeClass(source);
    const hitDie = definition?.hitDie || 'd10';
    const first = Number(hitDie.slice(1)) || 10;
    const average = definition?.hitDieAverage || Math.floor(first / 2) + 1;
    const parts = [[`${definition?.name || 'Class'} Hit Die`, `${first} + ${Math.max(0, characterLevel - 1)} × ${average}`], ['CON per level', `${signed(constitution)} × ${characterLevel}`]];
    if (hasFeat('Tough',source)) parts.push([`Tough · ${featGrantSource('Tough',source)}`, `+${2 * characterLevel}`]);
    if(hasFeat('Boon of Fortitude',source))parts.push(['Boon of Fortitude','+40']);
    return { value: hpMax(source), parts };
  }

  function hitDice(value) {
    const source = state(value);
    const die = activeClass(source)?.hitDie || 'd10';
    const spent = Math.max(0, Math.min(level(source), number(source.character.hitDice?.[die]?.spent)));
    return { die, total: level(source), spent, available: level(source) - spent };
  }

  function choices(value) { return activeClassState(value).choices || {}; }
  function classSkillProficiencies(value) { return unique(choices(value).classSkills); }

  function skillProficiencySources(name, value) {
    const source = state(value);
    const selected = choices(source);
    const background = Origin.background(source);
    const species = Origin.species(source);
    const speciesChoices = source.character.origin?.speciesChoices || {};
    const entries = [];
    const add = (label, status = 1) => {
      if (!label) return;
      const current = entries.find(entry => entry.source === label);
      if (current) current.status = Math.max(current.status, status);
      else entries.push({ source: label, status });
    };
    const manual = Math.max(0, Math.min(2, number(source.character.skills?.[name], 0)));
    if (manual) add('Manual override', manual);
    if (classSkillProficiencies(source).includes(name)) add(activeClass(source)?.name || 'Class');
    if ((background.skills || []).includes(name)) add(Origin.BACKGROUND.name);
    if ((speciesChoices.skills || []).includes(name)) add(species?.name || 'Species');
    if ((background.feat === 'Skilled' && (background.skilledChoices || []).includes(name)) || window.CharacterFeats?.skillChoices(source).includes(name)) add('Skilled');
    if (source.character.classKey === 'treasureHunter' && selected.expertise === name) add('Odborná expertíza', 2);
    if (source.character.classKey === 'occultist' && level(source) >= 2 && selected.mysticSkill === name) add('Student mystiky', entries.length ? 2 : 1);
    if (source.character.classKey === 'occultist' && name === 'MagBlock' && level(source) >= 6) add('Blokování magie');
    if (source.character.classKey === 'occultist' && name === 'Insight' && number(activeClassState(source).sciences?.astrologie) >= 5) add('Moudrost vesmíru', 2);
    for(const grant of window.CharacterFeats?.skillGrants(source)||[])if(grant.name===name)add(grant.source,grant.status);
    return entries;
  }

  function skillStatus(name, value) {
    return skillProficiencySources(name, value).reduce((status, entry) => Math.max(status, entry.status), 0);
  }

  function skillMod(name, value) {
    const source = state(value);
    const status = skillStatus(name, source);
    return mod(SKILLS[name], source) + (status ? pb(source) * status : 0) + Rules.exhaustionPenalty(exhaustion(source));
  }
  function skillBreakdown(name, value) {
    const source = state(value), training = skillStatus(name, source);
    return { value: skillMod(name, source), parts: [[SKILLS[name], signed(mod(SKILLS[name], source))],
      ...(training ? [[training === 2 ? 'Expertise' : 'Proficiency Bonus', signed(pb(source) * training)]] : []), ...exhaustionParts(source) ] };
  }

  function fixedInitiative(value) {
    const source = state(value);
    const fixed = Rules.fixedInitiativeMode(conditions(source));
    if (fixed.locked) return fixed;
    return activeRelics(source).some(relic => relic.id === 'silent-pocket-watch' || relic.relicId === 'silent-pocket-watch')
      ? { mode: 'advantage', locked: true, sources: ['Tiché kapesní hodinky'] }
      : { mode: 'normal', locked: false, sources: [] };
  }
  function addForcedDisadvantage(result, sourceLabel) {
    if (result.locked && result.mode === 'normal') return result;
    if (result.mode === 'advantage') return { mode: 'normal', locked: true, sources: [...(result.sources || []), sourceLabel] };
    return { mode: 'disadvantage', locked: true, sources: [...(result.sources || []), sourceLabel] };
  }

  function heavyEncumbranceAffects(abilityKey, value) {
    const load = encumbrance(value);
    return ['STR', 'DEX', 'CON'].includes(abilityKey) && load.mode === 'variant' && ['heavy', 'over'].includes(load.status);
  }

  function fixedSave(abilityKey, value) {
    const source = state(value);
    const fixed = Rules.fixedSaveMode(conditions(source), abilityKey);
    return heavyEncumbranceAffects(abilityKey, source) ? addForcedDisadvantage(fixed, 'Heavy Encumbrance') : fixed;
  }
  function fixedSkill(skillName, value) {
    if (skillName && typeof skillName === 'object') { value = skillName; skillName = ''; }
    const source = state(value);
    const fixed = Rules.fixedSkillMode(conditions(source));
    return heavyEncumbranceAffects(SKILLS[skillName], source) ? addForcedDisadvantage(fixed, 'Heavy Encumbrance') : fixed;
  }

  function fixedAttack(abilityKey, value) {
    if (abilityKey && typeof abilityKey === 'object') { value = abilityKey; abilityKey = ''; }
    const source = state(value);
    const disadvantage = Rules.attackDisadvantage(conditions(source));
    const advantage = conditions(source).includes('Invisible') ? ['Invisible'] : [];
    let fixed;
    if (advantage.length && disadvantage.length) fixed = { mode: 'normal', locked: true, sources: [...advantage, ...disadvantage] };
    else if (disadvantage.length) fixed = { mode: 'disadvantage', locked: true, sources: disadvantage };
    else if (advantage.length) fixed = { mode: 'advantage', locked: true, sources: advantage };
    else fixed = { mode: 'normal', locked: false, sources: [] };
    return heavyEncumbranceAffects(abilityKey, source) ? addForcedDisadvantage(fixed, 'Heavy Encumbrance') : fixed;
  }

  function effectiveRollMode(kind, key, value) {
    const source = state(value);
    let fixed;
    let manual = 'normal';
    if (kind === 'initiative') { fixed = fixedInitiative(source); manual = source.character.rollModes.initiative; }
    else if (kind === 'save') { fixed = fixedSave(key, source); manual = source.character.rollModes.saves?.[key]; }
    else if (kind === 'skill') { fixed = fixedSkill(key, source); manual = source.character.rollModes.skills?.[key]; }
    else { fixed = fixedAttack(key, source); manual = source.character.rollModes.attacks; }
    return fixed.locked ? fixed : { mode: manual || 'normal', locked: false, sources: [] };
  }

  function situationalRollHints(kind, key, value) {
    const source = state(value);
    const hints = (source.character.situationalAdvantages || []).filter(entry => entry.kind === kind && entry.key === key).map(entry => ({ ...entry }));
    if (kind === 'skill' && Origin.species(source)?.id === 'city_goblin_lukys_campaign' && ['Deception', 'Insight', 'Intimidation', 'Persuasion'].includes(key)) {
      hints.push({ kind, key, mode: 'advantage', source: 'City Goblin · Child of the Street', condition: 'When dealing with criminals and society outcasts.' });
    }
    if(kind==='save'&&key==='CON'&&hasFeat('War Caster',source))hints.push({kind,key,mode:'advantage',source:'War Caster',condition:'When maintaining Concentration.'});
    if(kind==='skill'&&key==='Stealth'&&hasFeat('Skulker',source))hints.push({kind,key,mode:'advantage',source:'Skulker',condition:'When taking the Hide action during combat.'});
    return hints;
  }

  function canonicalWeaponName(item) {
    return String(item?.masteryWeapon || item?.raw?.name || item?.name || '').trim();
  }

  function weaponMasteryProperty(name, value) {
    const sought = String(name || '').trim().toLowerCase();
    const item = inventory(value).find(candidate => canonicalWeaponName(candidate).toLowerCase() === sought || String(candidate?.name || '').trim().toLowerCase() === sought);
    return String(item?.mastery || item?.raw?.mastery?.name || item?.raw?.mastery || Rules.weaponMastery(name) || '').trim();
  }

  function weaponMasteryEntries(value) {
    const source = state(value);
    const entries = [];
    const add = (weapon, grantSource) => {
      if (!weapon) return;
      const property = weaponMasteryProperty(weapon, source);
      const label = property ? `${weapon} · ${property}` : weapon;
      let entry = entries.find(item => item.weapon.toLowerCase() === String(weapon).toLowerCase());
      if (!entry) {
        entry = { name: label, weapon, property, description: property ? Rules.MASTERY_PROPERTIES[property] || window.CharacterEquipment?.MASTERY_HELP?.[property] || '' : 'Set the weapon’s Mastery Property in Gear.', sources: [] };
        entries.push(entry);
      }
      if (grantSource && !entry.sources.includes(grantSource)) entry.sources.push(grantSource);
    };
    for(const e of window.CharacterFeats?.entries(source)||[])if(e.featId==='weapon-master')add(e.choices?.weapon,'Weapon Master');
    if (source.character.classKey !== 'treasureHunter') return entries;
    if (level(source) >= 1) add('Whip', 'Mistr biče');
    unique(choices(source).weaponMasteries).forEach(weapon => add(weapon, 'Weapon Mastery'));
    return entries;
  }

  function proficiencyEntries(value) {
    const source = state(value);
    const p = source.character.proficiencies || {};
    const background = Origin.background(source);
    const origin = source.character.origin || {};
    const classChoices = choices(source);
    const trained = [...(background.feat === 'Skilled' ? background.skilledChoices || [] : []), ...(window.CharacterFeats?.skillChoices(source)||[])];
    const secondaryIsVehicle = Origin.VEHICLES.includes(background.secondary) || /vehicle|train|automobile|motorcycle|aircraft|boat|ship/i.test(background.secondary || '');
    const result = { armor: [], weapons: [], tools: [], vehicles: [], languages: [], senses: [], masteries: weaponMasteryEntries(source) };
    const add = (category, name, grantSource) => {
      if (!name) return;
      let entry = result[category].find(item => item.name === name);
      if (!entry) { entry = { name, sources: [] }; result[category].push(entry); }
      if (grantSource && !entry.sources.includes(grantSource)) entry.sources.push(grantSource);
    };
    for(const [category,grants] of Object.entries(window.CharacterFeats?.proficiencies(source)||{}))for(const grant of grants)add(category,grant.name,grant.source);
    const definition = activeClass(source);
    (definition?.armor || []).forEach(name => add('armor', name, definition.name));
    (definition?.weapons || []).forEach(name => add('weapons', name, definition.name));
    (definition?.tools || []).forEach(name => add('tools', name, definition.name));
    (p.armor || []).forEach(name => add('armor', name, result.armor.some(entry => entry.name === name) ? '' : 'Manual'));
    (p.weapons || []).forEach(name => add('weapons', name, result.weapons.some(entry => entry.name === name) ? '' : 'Manual'));
    (p.tools || []).forEach(name => add('tools', name, result.tools.some(entry => entry.name === name) ? '' : 'Manual'));
    (p.vehicles || []).forEach(name => add('vehicles', name, 'Manual'));
    (p.languages || []).forEach(name => add('languages', name, 'Manual'));
    (p.senses || []).forEach(name => add('senses', name, 'Manual'));
    add('weapons', origin.speciesChoices?.simpleWeapon, Origin.species(source)?.name || 'Species');
    add('tools', background.tool, Origin.BACKGROUND.name);
    add(secondaryIsVehicle ? 'vehicles' : 'tools', background.secondary, Origin.BACKGROUND.name);
    trained.filter(item => !SKILLS[item]).forEach(name => add(Origin.VEHICLES.includes(name) ? 'vehicles' : 'tools', name, 'Skilled'));
    if (source.character.classKey === 'treasureHunter') {
      (classChoices.vehicles || []).forEach(name => add('vehicles', name, 'Řidičský průkaz'));
      (classChoices.ancientLanguages || []).forEach(name => add('languages', name, 'Starodávné jazyky'));
    } else if (source.character.classKey === 'occultist' && level(source) >= 2 && classChoices.mysticLanguage) add('languages', classChoices.mysticLanguage, 'Student mystiky');
    if (Origin.species(source)?.id === 'city_goblin_lukys_campaign') {
      add('senses', 'Darkvision 60 ft.', 'City Goblin · Darkvision');
      add('senses', 'Blindsight 10 ft.', 'City Goblin · Jacobson’s Organ');
    }
    return result;
  }

  function proficiencyLists(value) {
    return Object.fromEntries(Object.entries(proficiencyEntries(value)).map(([category, entries]) => [category, entries.map(entry => entry.name)]));
  }

  function damageDefenseEntries(value) {
    const source = state(value);
    const base = source.character.damageDefenses || {};
    const result = { resistances: [], immunities: [], vulnerabilities: [], conditionImmunities: [] };
    const add = (category, name, grantSource) => {
      if (!name) return;
      let entry = result[category].find(item => item.name === name);
      if (!entry) { entry = { name, sources: [] }; result[category].push(entry); }
      if (grantSource && !entry.sources.includes(grantSource)) entry.sources.push(grantSource);
    };
    for (const category of Object.keys(result)) (base[category] || []).forEach(name => add(category, name, 'Manual'));
    const values = input => Array.isArray(input) ? input : String(input || '').split(',').map(name => name.trim()).filter(Boolean);
    for (const item of activeItems(source)) {
      const itemSource = item.name || 'Equipped item';
      values(item.resistance || item.damageDefenses?.resistances).forEach(name => add('resistances', name, itemSource));
      values(item.immunity || item.damageDefenses?.immunities).forEach(name => add('immunities', name, itemSource));
      values(item.vulnerability || item.damageDefenses?.vulnerabilities).forEach(name => add('vulnerabilities', name, itemSource));
      values(item.conditionImmunity || item.damageDefenses?.conditionImmunities).forEach(name => add('conditionImmunities', name, itemSource));
    }
    for (const relic of activeRelics(source)) {
      const relicSource = relic.name || 'Prepared relic';
      if (relic.resistance) add('resistances', relic.resistance, relicSource);
      if (relic.choice === 'damageResistance' && relic.selectedDamageType) add('resistances', relic.selectedDamageType, relicSource);
      if (relic.id === 'last-exorcists-testament' || relic.relicId === 'last-exorcists-testament') {
        add('conditionImmunities', 'Charmed', relicSource);
        add('conditionImmunities', 'Frightened', relicSource);
      }
    }
    for(const entry of window.CharacterFeats?.entries(source)||[])if(entry.featId==='boon-of-energy-resistance')for(const type of entry.choices?.resistances||[])add('resistances',type,'Boon of Energy Resistance');
    if (conditions(source).includes('Petrified')) add('resistances', 'All', 'Petrified');
    return result;
  }

  function damageDefenses(value) {
    return Object.fromEntries(Object.entries(damageDefenseEntries(value)).map(([category, entries]) => [category, entries.map(entry => entry.name)]));
  }

  function weaponEnhancement(item) { return enhancementFromName(item?.name) + genericModifiers(item, 'attack') + number(item?.attackBonus); }
  function weaponDamageBonus(item) { return enhancementFromName(item?.name) + genericModifiers(item, 'damage') + number(item?.damageBonus); }
  function weaponAbility(item, value) {
    const source = state(value);
    if (S.A.includes(item?.attackAbility)) return item.attackAbility;
    const raw = item?.raw || {};
    const text = `${item?.category || ''} ${raw.weapon_range || ''} ${displayValues(item?.properties).join(' ')} ${(raw.properties || []).map?.(property => property.name || property) || ''}`.toLowerCase();
    if (text.includes('ranged')) return 'DEX';
    if (text.includes('finesse')) return mod('DEX', source) >= mod('STR', source) ? 'DEX' : 'STR';
    return 'STR';
  }

  function displayValues(value) {
    if (value == null || value === '') return [];
    const values = Array.isArray(value) ? value : [value];
    return values.map(entry => typeof entry === 'object' ? entry.name || entry.index || '' : String(entry)).filter(Boolean);
  }

  function weaponRange(item) {
    const raw = item?.raw || {}, properties = weaponProperties(item);
    const rangedWeapon = /ranged/i.test(`${item?.category || ''} ${raw.weapon_range || ''}`) || properties.some(value => /^Ammunition/i.test(value));
    const reach = properties.some(value => /^Reach/i.test(value)) ? 10 : 5;
    const explicit = [item?.rangeText, item?.rangeLabel, item?.range].find(value => typeof value === 'string' && value.trim());
    const thrownProperty = properties.find(value => /^Thrown/i.test(value));
    const thrownText = thrownProperty?.match(/\d+\/\d+/)?.[0];
    if (explicit) {
      return !rangedWeapon && thrownProperty && /^\d+\/\d+/.test(explicit) ? `${reach} ft. · Thrown ${explicit}` : explicit;
    }
    const distance = value => `${value.normal}${value.long ? `/${value.long}` : ''} ft.`;
    if (rangedWeapon) return raw.range?.normal != null ? distance(raw.range) : 'Range not specified';
    const thrown = raw.throw_range?.normal != null ? distance(raw.throw_range) : thrownText ? `${thrownText} ft.` : '';
    const melee = raw.range?.normal != null ? distance(raw.range) : `${reach} ft.`;
    return `${melee}${thrown ? ` · Thrown ${thrown}` : ''}`;
  }

  function weaponProperties(item) {
    return unique([...displayValues(item?.properties), ...displayValues(item?.raw?.properties)]);
  }

  function weaponAmmunitionType(item) {
    for (const property of weaponProperties(item)) {
      const match = String(property).match(/^Ammunition(?:\s*\(([^)]+)\))?/i);
      if (match) return String(match[1] || item?.ammunition || '').trim();
    }
    return String(item?.ammunition || '').trim();
  }

  function isAmmunitionItem(item) {
    return !!item && !isWeapon(item) && ((item.tags || []).includes('ammunition') || /ammunition/i.test(`${item.category || ''} ${item.raw?.equipment_category?.name || ''}`));
  }

  function ammunitionCount(item) {
    if (!isAmmunitionItem(item)) return null;
    const fallback = item?.bundleSize ?? item?.quantity ?? 0;
    return Math.max(0, Math.floor(number(item?.ammunitionCount, fallback)));
  }

  function ammunitionMatches(item, type) {
    if (!isAmmunitionItem(item)) return false;
    const expected = String(type || '').toLowerCase();
    const name = String(item.name || '').toLowerCase();
    if (expected.includes('sling')) return /sling.*bullet/.test(name);
    if (expected.includes('bullet')) return /bullet/.test(name) && !/sling/.test(name);
    if (expected.includes('arrow')) return /arrow/.test(name);
    if (expected.includes('bolt')) return /bolt/.test(name);
    if (expected.includes('needle')) return /needle/.test(name);
    return expected ? name.includes(expected.replace(/s$/, '')) : false;
  }

  function ammunitionEntriesForWeapon(weapon, value) {
    const source = state(value);
    const type = weapon?.ammunitionType || weaponAmmunitionType(weapon);
    if (!type) return [];
    return inventory(source).filter(item => ammunitionMatches(item, type) && !['ground', 'storage'].includes(effectiveItemLocation(item, source)))
      .map(item => ({ item, count: ammunitionCount(item) }));
  }

  function ammunitionSummaryForWeapon(weapon, value) {
    const type = weapon?.ammunitionType || weaponAmmunitionType(weapon);
    const entries = ammunitionEntriesForWeapon(weapon, value);
    return { type, total: entries.reduce((total, entry) => total + entry.count, 0), entries };
  }

  function weaponAttacks(value, options = {}) {
    const source = state(value);
    const gear = source.character.gear || {};
    const fromInventory = (gear.inventory || []).filter(isWeapon);
    const seen = new Set();
    return [...(gear.weapons || []), ...fromInventory].filter(item => item && typeof item === 'object').filter(item => {
      if (seen.has(item.id)) return false;
      seen.add(item.id);
      return true;
    }).filter(item => options.includeUnequipped || isItemEquipped(item)).map(item => {
      const abilityKey = weaponAbility(item, source);
      const enhancement = weaponEnhancement(item);
      const raw = item.raw || {};
      const canonicalName = canonicalWeaponName(item);
      const dice = String(canonicalName).toLowerCase() === 'whip' && source.character.classKey === 'treasureHunter' && level(source) >= 1 ? '1d6' : item.damage || raw.damage?.damage_dice || '—';
      const type = item.damageType || raw.damage?.damage_type?.name || '';
      const damageAbility = item.damageAbility === 'none' || (item.damageAbility !== 'auto' && weaponProperties(item).some(value => /^Firearm\*?$/i.test(value.trim()))) ? 0 : mod(abilityKey, source);
      const dueling=hasFeat('Dueling',source)&&!/ranged/i.test(`${item.category||''} ${raw.weapon_range||''}`)&&!weaponProperties(item).some(p=>/Two.Handed/i.test(p))&&inventory(source).filter(w=>isWeapon(w)&&isItemEquipped(w)).length===1?2:0;
      const damageModifier = damageAbility + weaponDamageBonus(item)+dueling;
      const masteryProperty = item.mastery || raw.mastery?.name || raw.mastery || Rules.weaponMastery(canonicalName) || '';
      const selectedMasteries = choices(source).weaponMasteries || [];
      const masterySources = [];
      if (String(canonicalName).toLowerCase() === 'whip' && source.character.classKey === 'treasureHunter' && level(source) >= 1) masterySources.push('Mistr biče');
      if (selectedMasteries.some(name => String(name).toLowerCase() === String(canonicalName).toLowerCase() || String(name).toLowerCase() === String(item.name || '').toLowerCase())) masterySources.push('Weapon Mastery');
      if((window.CharacterFeats?.entries(source)||[]).some(e=>e.featId==='weapon-master'&&e.choices?.weapon===canonicalName))masterySources.push('Weapon Master');
      const activeMastery = masterySources.length ? masteryProperty : '';
      const ammoType = weaponAmmunitionType(item);
      const firearm = !!item.firearm || (item.tags || []).includes('firearm') || (/bullet/i.test(ammoType) && /ranged/i.test(`${item.category || ''} ${raw.weapon_range || ''}`));
      const effects = hasFeat('Savage Attacker',source) ? [{ name: 'Savage Attacker', source: featGrantSource('Savage Attacker',source), summary: Origin.BACKGROUND.feats['Savage Attacker'].description }] : [];
      const ranged=/ranged/i.test(`${item.category||''} ${raw.weapon_range||''}`);
      const properties=weaponProperties(item).join(' ');
      const archery=ranged&&hasFeat('Archery',source)?2:0;
      for(const name of ['Sharpshooter','Great Weapon Master','Crossbow Expert','Piercer','Slasher','Crusher','Polearm Master','Dual Wielder','Two-Weapon Fighting','Great Weapon Fighting','Dueling','Thrown Weapon Fighting']) {
        if(!hasFeat(name,source))continue;
        const relevant=name==='Sharpshooter'?ranged:name==='Great Weapon Master'?/Heavy/i.test(properties):name==='Crossbow Expert'?/crossbow/i.test(canonicalName):name==='Piercer'?/piercing/i.test(type):name==='Slasher'?/slashing/i.test(type):name==='Crusher'?/bludgeoning/i.test(type):true;
        if(relevant)effects.push({name,source:'PHB 2024',summary:(window.CharacterFeats.catalog.find(f=>f.name===name)?.description||'').replace(/\bPB\b/g,`PB (${pb(source)})`)});
      }
      return {
        ...item, ability: abilityKey, hit: mod(abilityKey, source) + pb(source) + enhancement + d20Penalty(source) + archery,
        damage: `${dice}${damageModifier ? ` ${signed(damageModifier)}` : ''}${type ? ` ${type}` : ''}`,
        headerDamage: `${dice}${damageModifier ? signed(damageModifier) : ''}`, damageDice: dice, damageModifier, damageType: type,
        damageBreakdown: [['Weapon dice', dice], ['Ability damage', signed(damageAbility)], ...(dueling?[['Dueling','+2']]:[]), ...(weaponDamageBonus(item) ? [['Weapon bonuses', signed(weaponDamageBonus(item))]] : [])],
        mastery: activeMastery, masteryProperty, masterySources,
        masteryDescription: activeMastery ? Rules.MASTERY_PROPERTIES?.[activeMastery] || window.CharacterEquipment?.MASTERY_HELP?.[activeMastery] || '' : '',
        ammunitionType: ammoType, firearm,
        rangeText: String(canonicalName).toLowerCase() === 'whip' && source.character.classKey === 'treasureHunter' ? '15 ft.' : weaponRange(item), propertiesText: weaponProperties(item).join(', '), effects,
        attackBreakdown: [['Ability', `${abilityKey} ${signed(mod(abilityKey, source))}`], ['Proficiency Bonus', signed(pb(source))], ...(enhancement ? [['Weapon bonuses', signed(enhancement)]] : []), ...(archery?[['Archery','+2']]:[]), ...exhaustionParts(source)]
      };
    });
  }

  function itemActions(value) {
    const source = state(value);
    return activeItems(source).filter(item => item.actionType && item.actionName).map(item => ({
      id: `item:${item.id}`, itemId: item.id, name: item.actionName, action: item.actionType,
      source: item.name, group: 'custom', summary: item.actionSummary || item.description || item.notes || '',
      damage: item.actionDamage || '', ability: item.attackAbility || '', isAttack: !!item.actionIsAttack
    }));
  }

  function featureWeaponKey(id) {
    return ({ 'improved-attack-slide': 'line-attack', 'improved-daring': 'daring-strike', 'superior-daring': 'daring-strike' })[id] || id;
  }
  function featureAttack(id, value) {
    const source = state(value), key = featureWeaponKey(id);
    if (source.character.classKey !== 'treasureHunter' || !['line-attack', 'precision-slide', 'daring-strike', 'snatch-item', 'at-right-moment', 'extra-attack'].includes(key)) return null;
    const weapons = weaponAttacks(source).filter(weapon => {
      if (key === 'snatch-item') return canonicalWeaponName(weapon).toLowerCase() === 'whip';
      return key !== 'line-attack' || (!weapon.firearm && !/ranged/i.test(`${weapon.category || ''} ${weapon.raw?.weapon_range || ''}`) && !weaponProperties(weapon).some(property => /^Ammunition/i.test(property)));
    });
    const selectedId = source.ui.featureWeapons?.[key];
    const weapon = weapons.find(entry => entry.id === selectedId) || (!selectedId && weapons.length === 1 ? weapons[0] : null);
    const die = T.coolDie(level(source)), count = key === 'daring-strike' ? (level(source) >= 17 ? 3 : level(source) >= 13 ? 2 : 1) : 1;
    const extraDice = ['precision-slide', 'daring-strike'].includes(key) ? `${count}${die}` : '';
    const oneDie = weapon?.damageDice?.match(/\d+d(\d+)/i);
    const laterDice = oneDie ? `1d${oneDie[1]}` : '';
    const options = key === 'line-attack' ? [...new Set([laterDice, ...(level(source) >= 11 ? [`1${die}`] : [])].filter(Boolean))] : [];
    return { key, weapons, weapon, extraDice, laterDice: options,
      damage: weapon ? `${weapon.headerDamage}${extraDice ? ` + ${extraDice}` : ''}${weapon.damageType ? ` ${weapon.damageType}` : ''}` : '',
      laterDamage: weapon && key === 'line-attack' ? `${options.join(' or ') || 'Weapon die not specified'}${weapon.damageType ? ` ${weapon.damageType}` : ''}` : '',
      range: weapon ? (key === 'line-attack' ? weapon.rangeText.split(' · ')[0] : weapon.rangeText) : '' };
  }

  function relicMax(entry, value) {
    const definition = relicDefinition(entry?.relicId || entry?.id) || entry || {};
    return definition.uses === 'PB' ? pb(value) : Math.max(0, number(definition.charges || definition.uses, 0));
  }

  function choiceRequirements(value) {
    const source = state(value);
    if (source.character.classKey !== 'treasureHunter') {
      const definition = activeClass(source);
      return definition?.choiceRequirements ? definition.choiceRequirements(source) : [];
    }
    const selected = choices(source);
    const missing = [];
    for (const [featureId, definitions] of Object.entries(T.choiceDefinitions || {})) {
      const feature = T.features.find(item => item.id === featureId);
      if (!feature || feature.level > level(source)) continue;
      for (const definition of definitions) {
        const raw = selected[definition.key];
        const values = Array.isArray(raw) ? raw.filter(Boolean) : raw ? [raw] : [];
        const unconfirmedSubclass = definition.key === 'subclass' && !selected.subclassConfirmed;
        if (values.length < definition.count || unconfirmedSubclass) missing.push(`${feature.name}: ${definition.label}`);
        if (definition.unique && new Set(values).size !== values.length) missing.push(`${feature.name}: choices must be unique`);
      }
    }
    if (level(source) >= 1 && classSkillProficiencies(source).length !== 3) missing.unshift('Treasure Hunter: 3 class skills');
    const background = Origin.background(source);
    const proficiencyChoices = [
      ...(source.character.origin?.speciesChoices?.skills || []), ...(background.skills || []),
      background.tool, background.secondary, ...(background.feat === 'Skilled' ? background.skilledChoices || [] : []),
      ...classSkillProficiencies(source), ...(selected.vehicles || [])
    ].filter(Boolean);
    if (new Set(proficiencyChoices).size !== proficiencyChoices.length) missing.push('Builder: proficiency choices must be unique');
    return missing;
  }

  function originActions(value) {
    const source = state(value);
    const records = [];
    if (hasFeat('Healer',source)) records.push({
      id: 'origin-healer-battle-medic', name: 'Healer: Battle Medic', action: 'Action', source: `Healer · ${featGrantSource('Healer',source)}`,
      group: 'core', summary: 'With a Healer’s Kit, expend one use as an Action. The creature spends one Hit Point Die and regains the die roll + your Proficiency Bonus.'
    });
    const selectedSpecies = Origin.species(source);
    if (selectedSpecies?.id === 'city_goblin_lukys_campaign') records.push({
      id: 'origin-city-goblin-bite-claw', name: 'Bite and Claw', action: 'Action', source: selectedSpecies.name,
      group: 'core', damage: level(source) >= 5 ? '2d6' : '1d6', isAttack: true,
      summary: 'Use this damage die for an Unarmed Strike. The supplied species source does not define its damage type or attack ability; confirm those with the DM.'
    });
    return records;
  }

  function classDefinition(value) { return activeClass(value); }
  function classState(value) { return activeClassState(value); }
  function classFeatures(value) {
    const source = state(value), definition = activeClass(source);
    return (definition?.features || []).filter(entry => entry.level <= level(source));
  }
  function spellDC(value) {
    const source = state(value);
    return 8 + pb(source) + mod('INT', source) + itemDcBonus('spell', source);
  }
  function spellAttack(value) {
    const source = state(value);
    return pb(source) + mod('INT', source) + itemDcBonus('spell', source) + d20Penalty(source);
  }
  function spellAttackBreakdown(value) {
    const source = state(value), items = itemDcBonus('spell', source);
    return { value: spellAttack(source), parts: [['INT', signed(mod('INT', source))], ['Proficiency Bonus', signed(pb(source))],
      ...(items ? [['Equipped items', signed(items)]] : []), ...exhaustionParts(source)] };
  }
  // Stored custom/imported attack bonuses are base values. Adjust only the display copy.
  function actionRoll(record, value) {
    if (!record || record.hit == null || String(record.hit).trim() === '' || !Number.isFinite(Number(record.hit))) return record;
    return { ...record, isAttack: true, hit: signed(Number(record.hit) + d20Penalty(value)),
      attackBreakdown: [...(record.attackBreakdown || [['Base attack', signed(Number(record.hit))]]), ...exhaustionParts(value)] };
  }

  window.CharacterDerived = {
    SKILLS, ARMOR, state, level, pb, classDefinition, classState, classFeatures, spellDC, spellAttack, spellAttackBreakdown, actionRoll,
    subclassDefinition, subclassName, subclassHasSystem, featureSubclassDefinition, featureMatchesSubclass,
    ability, mod, abilityCheckMod, conditions, exhaustion, d20Penalty, exhaustionParts, inventory, activeItems, itemStackWeight, effectiveItemLocation, sizeCarryMultiplier, carriedWeight, encumbrance,
    isConsumable, containerLoad, inventoryIssues, tacticalRecommendations,
    walletCp, cpCoins, currencySummary, isItemEquipped, isItemActive, isWeapon, isArmor, isShield, itemKeyStats,
    weaponRange, weaponProperties, weaponAmmunitionType, isAmmunitionItem, ammunitionCount, ammunitionEntriesForWeapon, ammunitionSummaryForWeapon,
    relicState, relicDefinition, activeRelics, armorClass, armorBreakdown, initiative, initiativeBreakdown, isSaveProficient, saveProficiencySources,
    saveMod, saveBreakdown, deathSaveBreakdown, whipRopeDC, relicDC, dcBreakdown, baseSpeed, speed, speedBreakdown, hpMax, hp, hpBreakdown, hitDice,
    choices, classSkillProficiencies, skillProficiencySources, skillStatus, skillMod, skillBreakdown, fixedInitiative, fixedSave, fixedSkill,
    fixedAttack, effectiveRollMode, situationalRollHints, weaponMasteryProperty, weaponMasteryEntries, proficiencyEntries, proficiencyLists, damageDefenseEntries, damageDefenses, weaponAttacks, itemActions, weaponEnhancement, featureAttack, featureWeaponKey,
    relicMax, choiceRequirements, originActions, signed
  };
  window.V7SDerived = window.CharacterDerived;
})();
