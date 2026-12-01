(function () {
  'use strict';

  // Original descriptive prose. Numerical rules are presented separately, never inferred
  // from flavor, material names or the apparent shape of a custom item.
  const PROSE = {
    'acid': 'A sealed vial of corrosive liquid, carried for eating through materials or splashing a dangerous target.',
    'alchemists-fire': 'A flask of sticky alchemical fuel that ignites when exposed to air. Its container is designed to break on impact.',
    'alchemists-supplies': 'Small vessels, measuring tools and reagents for identifying substances and preparing alchemical mixtures.',
    'amulet': 'A sacred symbol worn as a pendant. A spellcaster whose class allows a Holy Symbol can use it as a Spellcasting Focus.',
    'antitoxin': 'A prepared remedy carried in a small vial to help the body resist poison.',
    'arrows': 'Slender shafts with pointed heads and fletching, used as ammunition for bows. Carry them in a quiver to keep them accessible.',
    'backpack': 'A shoulder-worn pack that keeps travelling supplies together while leaving the hands free.',
    'bagpipes': 'A wind instrument whose bag supplies air to several pipes, producing a continuous melody and drone.',
    'ball-bearings': 'Small metal spheres that roll freely across a hard surface. A scattered handful can make footing treacherous.',
    'barrel': 'A large, sturdy vessel for storing liquids or bulk goods. It is better suited to a camp or wagon than a shoulder strap.',
    'basket': 'A woven container for carrying or sorting loose goods. Its open structure makes the contents easy to reach.',
    'battleaxe': 'An axe built for combat, with a broad cutting head and a haft that can be gripped in one hand or two.',
    'bedroll': 'A portable sleeping roll that provides bedding when resting away from an inn or permanent shelter.',
    'bell': 'A small metal bell that makes a clear ringing sound when shaken. It can serve as a signal or a simple audible warning.',
    'blanket': 'A folded covering for warmth and bedding during travel or a night in camp.',
    'block-and-tackle': 'A set of pulleys and cable used to lift or move loads that would otherwise be difficult to handle.',
    'blowgun': 'A narrow tube that propels a small needle with a sharp breath. It is a precision weapon rather than a heavy projectile launcher.',
    'book': 'Bound pages holding written knowledge, records or a story. The subject and contents depend on the particular volume.',
    'bolts': 'Short, sturdy projectiles designed for crossbows rather than bows. A bolt case keeps them protected during travel.',
    'bottle-glass': 'A stoppered glass bottle for carrying a liquid or keeping a sample separate from other supplies.',
    'breastplate': 'A fitted metal plate protects the torso over a flexible underlayer, leaving the limbs relatively unencumbered.',
    'brewers-supplies': 'Vessels and tools for preparing, fermenting and assessing brewed drinks.',
    'bucket': 'An open vessel with a handle for hauling water, sand or other loose material.',
    'bullets-firearm': 'Projectiles and their associated firing supplies for suitable firearms. Match the ammunition to the weapon before loading it.',
    'bullets-sling': 'Small rounded projectiles made for a sling. They are carried loose or in a pouch until loaded.',
    'burglars-pack': 'A ready-packed collection of infiltration supplies, including tools for reaching, lighting and investigating enclosed spaces.',
    'calligraphers-supplies': 'Pens, inks and related materials for producing careful lettering and formal written work.',
    'caltrops': 'Small pointed metal pieces that settle with a spike facing upward. Scattering them can obstruct a passage.',
    'candle': 'A wick set in wax that supplies a small, steady light. It is easy to carry but less useful for lighting a large space.',
    'carpenters-tools': 'Saws, shaping tools and measuring implements for working with timber and wooden structures.',
    'cartographer-tools': 'Drawing and measuring instruments for preparing maps and recording geographic observations.',
    'case-crossbow-bolt': 'A rigid or reinforced case that keeps crossbow bolts together and protects their shafts and fletching.',
    'case-map-or-scroll': 'A protective tube for rolled maps, letters and scrolls, keeping the paper from being crushed during travel.',
    'chain': 'Interlinked metal rings used for securing, suspending or restraining something when a flexible metal connection is needed.',
    'chain-mail': 'A coat of interlocking metal rings worn over padding. It offers extensive coverage at the cost of considerable weight.',
    'chain-shirt': 'A shorter layer of interlinked metal rings, commonly worn over clothing or padding to protect the torso.',
    'chest': 'A solid storage box for valuables or supplies. A lid keeps the contents together; a lock is a separate consideration.',
    'climbers-kit': 'Specialist climbing equipment for securing a climber to an anchor and managing the risk of a fall.',
    'clothes-fine': 'Well-made clothing suitable for a formal occasion, a wealthy household or an audience where appearance matters.',
    'clothes-travelers': 'Practical clothing intended for long journeys and everyday wear on the road.',
    'club': 'A short, solid striking weapon, shaped from wood or another sturdy material and wielded in one hand.',
    'cobblers-tools': 'Needles, shaping implements and leatherworking accessories for making and repairing footwear.',
    'component-pouch': 'A belt pouch divided to keep ordinary spell components organised and within reach while casting.',
    'cooks-utensils': 'Pots, knives and other kitchen implements for preparing meals from available ingredients.',
    'costume': 'Clothing and accessories assembled to portray a role or create a particular appearance.',
    'crowbar': 'A strong metal bar with a shaped end for applying leverage to something that needs to be pried open or shifted.',
    'crystal': 'A crystal prepared as an Arcane Focus. A spellcaster whose class permits an Arcane Focus can use it while casting.',
    'dagger': 'A compact blade with a pointed tip and a short cutting edge. Its size makes it practical to carry as a sidearm or backup weapon.',
    'dart': 'A small weighted throwing weapon with a pointed head, balanced to be cast directly by hand.',
    'dice': 'A set of marked dice used in games of chance. The game being played determines how the results are read.',
    'diplomat-pack': 'A travelling collection intended for formal visits, correspondence and maintaining a presentable appearance.',
    'disguise-kit': 'Cosmetics, hair pieces and small accessories used to alter a person’s visible appearance.',
    'dragonchess': 'A strategy game played with distinctive pieces, requiring planning and an understanding of the board.',
    'drum': 'A percussion instrument sounded by striking a stretched membrane or its body.',
    'dulcimer': 'A stringed instrument with a resonating body, played by striking or plucking its strings.',
    'dungeoneer-pack': 'A collection of practical supplies for exploring ruins and underground passages.',
    'emblem': 'A sacred symbol displayed on a suitable object. Its use as a Holy Symbol depends on the spellcaster’s class rules.',
    'entertainers-pack': 'A travelling collection for a performer, combining everyday supplies with equipment for appearances and performances.',
    'explorers-pack': 'A ready-packed set of camp and travel supplies for journeys away from settled shelter.',
    'flail': 'A striking head connected to a handle by a short flexible link, built to deliver swinging blows.',
    'flask': 'A small, closeable vessel for carrying a measured quantity of liquid.',
    'flute': 'A wind instrument played by directing breath across an opening and changing the covered finger holes.',
    'forgery-kit': 'Writing tools, inks and materials for reproducing documents and examining details of written work.',
    'glaive': 'A long cutting blade mounted on a pole, giving its wielder room to strike from beyond a short weapon’s reach.',
    'glassblowers-tools': 'Specialised implements for shaping heated glass into vessels and other objects.',
    'grappling-hook': 'A hooked anchor tied to a rope and cast toward a ledge or other suitable attachment point.',
    'greataxe': 'A large axe with a substantial cutting head, intended to be swung with both hands.',
    'greatclub': 'A long, heavy striking weapon whose size calls for a two-handed grip.',
    'greatsword': 'A large sword with a long blade and grip, built to be wielded with both hands.',
    'halberd': 'A polearm that combines an axe-like blade with a point and hook on a long shaft.',
    'half-plate-armor': 'Shaped metal plates protect the most exposed areas of the body while flexible sections allow movement.',
    'hand-crossbow': 'A compact crossbow small enough to aim in one hand. Its loading and ammunition requirements still apply.',
    'handaxe': 'A small axe with a short haft, suitable for close fighting or a hand-thrown strike.',
    'healers-kit': 'A portable supply of bandages and basic medical materials for tending an injured creature.',
    'heavy-crossbow': 'A large crossbow with a powerful bow assembly and a substantial stock, intended for a two-handed grip.',
    'herbalism-kit': 'Tools and containers for identifying, collecting and preparing useful plants.',
    'hide-armor': 'Thick hides and furs layered to protect the wearer, providing a rugged alternative to metal armor.',
    'holy-water': 'Water consecrated for sacred use and carried in a breakable flask.',
    'horn': 'A wind instrument that produces a strong, carrying tone, often used for signals as well as music.',
    'hunting-trap': 'A mechanical trap designed to catch a creature that steps on its trigger.',
    'ink': 'Pigmented writing fluid kept in a bottle and used with a pen or other writing implement.',
    'ink-pen': 'A small writing implement used with ink to make marks on paper or parchment.',
    'javelin': 'A light spear balanced for throwing, with a pointed head that can also be used in close combat.',
    'jewelers-tools': 'Fine instruments for working with gems, settings and small pieces of precious metal.',
    'jug': 'A handled vessel with a narrow opening for storing and pouring liquid.',
    'ladder': 'A portable frame with rungs for reaching an elevated opening or crossing a short change in height.',
    'lamp': 'A portable oil-burning light with a protected reservoir and a wick.',
    'lance': 'A long, pointed weapon associated with mounted combat, built to keep a target well beyond the wielder’s hand.',
    'lantern-bullseye': 'An oil lantern whose housing directs its light into a focused beam.',
    'lantern-hooded': 'An oil lantern with a movable hood that can expose or cover its light.',
    'leather-armor': 'Shaped leather panels protect the torso, with more flexible sections where the wearer needs to bend and move.',
    'leatherworkers-tools': 'Cutting, punching and stitching tools for turning leather into useful equipment.',
    'light-crossbow': 'A crossbow with a shoulder-supported stock, drawing its power from a bow fixed across the front.',
    'light-hammer': 'A small fighting hammer with a short haft, light enough to throw as well as swing.',
    'lock': 'A mechanical fastening used to secure a door, chest or similar closure against casual opening.',
    'longbow': 'A tall bow drawn by hand and used to launch arrows. Its size favours a clear shooting position.',
    'longsword': 'A straight, double-edged sword with a grip that allows either one-handed or two-handed use.',
    'lute': 'A plucked string instrument with a neck and rounded resonating body.',
    'lyre': 'A small framed string instrument, held while its open strings are plucked.',
    'mace': 'A rigid haft topped by a heavy striking head, designed to deliver force through a blunt impact.',
    'magnifying-glass': 'A mounted lens used to examine small marks, details and objects more closely.',
    'manacles': 'A paired set of locking restraints designed to hold a creature’s limbs together.',
    'masons-tools': 'Hammers, chisels and related implements for shaping stone and working on masonry.',
    'map': 'A drawn representation of a location or route. Its usefulness depends on its subject, scale and accuracy.',
    'mirror': 'A small reflective surface for viewing an image or directing a reflection into an awkward line of sight.',
    'maul': 'A large, two-handed hammer with a heavy head intended for powerful blunt strikes.',
    'morningstar': 'A solid shaft topped with a spiked metal head, concentrating a blow through its points.',
    'musket': 'A long-barrelled firearm supported with both hands and loaded before it is fired.',
    'navigators-tools': 'Instruments and charts for checking direction and plotting a course during a journey.',
    'needles': 'Fine, pointed projectiles sized for a blowgun. Their ammunition rules are separate from those of arrows or bolts.',
    'net': 'A mesh of cord weighted or arranged to be thrown over a target and hinder its movement.',
    'oil': 'A flask of fuel that can feed an oil-burning light or be used as described in its item rules.',
    'orb': 'A spherical Arcane Focus, held while casting spells when the spellcaster’s class permits this type of focus.',
    'padded-armor': 'Layers of quilted cloth and batting cushion the body beneath an outer fabric covering.',
    'painters-supplies': 'Pigments, brushes and other materials for painting pictures and applying colour to surfaces.',
    'pan-flute': 'A row of pipes of different lengths, sounded by blowing across their open ends.',
    'paper': 'A sheet for writing, drawing or keeping records. It can be folded or rolled for storage.',
    'parchment': 'A prepared writing sheet made from animal skin, used for documents, maps and other records.',
    'perfume': 'A scented preparation carried in a small vessel and applied to a person or their clothing.',
    'pike': 'A very long spear built to hold a point well ahead of its wielder, requiring both hands to control.',
    'pistol': 'A compact firearm with a short barrel, designed to be aimed in one hand.',
    'poisoners-kit': 'Specialised implements for handling ingredients and preparing poisons without mixing them into ordinary supplies.',
    'plate-armor': 'An extensive suit of fitted metal plates with jointed sections, providing broad protection over a padded underlayer.',
    'playing-cards': 'A deck of illustrated or numbered cards used for games, wagers and tricks.',
    'poison-basic': 'A prepared toxin intended to be applied to a suitable weapon or ammunition according to its item rules.',
    'pole': 'A long, straight length of wood used to probe, support or reach something beyond arm’s length.',
    'pot-iron': 'A durable cooking vessel that can be placed over a suitable camp heat source.',
    'potion-of-healing': 'A small vial of magical restorative liquid, kept ready for an injured adventurer.',
    'potters-tools': 'Shaping and finishing implements for making vessels and other objects from clay.',
    'pouch': 'A small drawstring or belt-worn bag that keeps coins and other loose possessions within reach.',
    'priests-pack': 'A travelling collection of everyday supplies and objects associated with religious observance.',
    'quarterstaff': 'A long, sturdy staff that can be carried as a walking aid and wielded as a striking weapon.',
    'quiver': 'A narrow carrier that holds arrows together while keeping them accessible for a bow.',
    'ram-portable': 'A heavy, handled beam designed to batter a barrier with a concentrated impact.',
    'rapier': 'A slender sword with a protective hilt and a long point, suited to precise thrusting attacks.',
    'rations': 'Preserved food packed for travel, chosen to remain usable without fresh preparation.',
    'reliquary': 'A small sacred container that holds an object of religious significance. Eligible spellcasters can use it as a Holy Symbol.',
    'ring-mail': 'Leather armor reinforced with heavy metal rings, offering a comparatively simple form of metal protection.',
    'robe': 'A long, loose outer garment worn over everyday clothing or as part of ceremonial dress.',
    'rod': 'A short, shaped Arcane Focus used by spellcasters whose class rules permit that focus.',
    'rope': 'A coil of strong, flexible cord for securing loads, tying knots and supporting exploration tasks.',
    'sack': 'A simple fabric bag for carrying loose supplies. It folds down when empty.',
    'scale-mail': 'Small overlapping metal plates are attached to a flexible backing, covering the body with layers of scales.',
    'scholars-pack': 'A collection for a travelling researcher, with everyday supplies and materials for written study.',
    'scimitar': 'A curved sword with a cutting edge along the outside of its blade, built for quick slashing strokes.',
    'shawm': 'A reed wind instrument with a strong, penetrating sound suitable for outdoor performance.',
    'shield': 'A defensive guard carried on one arm to intercept incoming blows. Its protection applies when wielded as required by the rules.',
    'shortbow': 'A compact hand-drawn bow that launches arrows and is easier to carry through tight spaces than a longbow.',
    'shortsword': 'A short, pointed sword that serves as a compact fighting blade or a companion to another weapon.',
    'shovel': 'A broad digging blade fixed to a handle, used to move earth, sand and other loose material.',
    'sickle': 'A short curved blade on a handle, derived from a harvesting tool and used for close cutting attacks.',
    'signal-whistle': 'A small whistle that produces a sharp tone for signalling to companions.',
    'sling': 'A cord-and-pouch weapon that casts a small projectile when swung and released.',
    'smiths-tools': 'Hammers, tongs and related implements for shaping and repairing metal at a suitable workspace.',
    'spear': 'A pointed head on a long shaft, useful for thrusting in close combat or throwing at a target.',
    'spellbook': 'A bound volume used to record spells by spellcasters whose class rules require a spellbook.',
    'spell-scroll-cantrip': 'A magical inscription containing a cantrip. Reading and activating it follows the Spell Scroll rules.',
    'spell-scroll-level-1': 'A magical inscription containing a level 1 spell. Its use depends on the Spell Scroll rules and the spell recorded on it.',
    'spikes-iron': 'Sturdy metal spikes that can be driven into a suitable surface as anchors or to help secure an object.',
    'splint-armor': 'Long metal strips are fastened to a flexible backing, with protection arranged around the wearer’s joints.',
    'sprig-of-mistletoe': 'A natural sprig kept as a Druidic Focus by spellcasters whose class permits it.',
    'spyglass': 'A portable optical tube used to view distant objects at greater apparent size.',
    'staff': 'A shaped staff used as a Druidic or Arcane Focus when allowed by the spellcaster’s class rules.',
    'string': 'A light length of cord useful for tying small objects together, marking a route or arranging a simple signal.',
    'studded-leather-armor': 'Flexible leather armor reinforced with closely spaced metal fittings.',
    'tent': 'A portable fabric shelter supported by poles and secured to the ground for a night in camp.',
    'thieves-tools': 'Fine picks and small precision implements for working on locks and trap mechanisms.',
    'three-dragon-ante': 'A card game with its own illustrated deck and rules for play and wagering.',
    'tinderbox': 'A compact fire-starting kit containing materials for producing a spark and catching it in tinder.',
    'tinkers-tools': 'Small hand tools and spare materials for examining and repairing everyday mechanisms and objects.',
    'torch': 'A portable shaft topped with combustible material that provides an open flame when lit.',
    'trident': 'A shaft tipped with three points, allowing its wielder to thrust or throw it toward a target.',
    'vial': 'A small stoppered vessel for a sample, reagent or concentrated liquid.',
    'viol': 'A bowed string instrument with a resonating wooden body, played with strings stopped along a neck.',
    'wand': 'A slender Arcane Focus used to direct spellcasting when a class permits this type of focus.',
    'warhammer': 'A fighting hammer with a concentrated striking face, balanced for one-handed or two-handed blows.',
    'war-pick': 'A compact metal pick head on a fighting haft, concentrating a strike onto a hard point.',
    'waterskin': 'A flexible, sealable container for carrying drinking water while travelling.',
    'weavers-tools': 'Implements for working thread into cloth and making or repairing woven material.',
    'whip': 'A flexible lash with a handle, able to strike beyond the reach of a short handheld blade.',
    'woodcarvers-tools': 'Small blades and shaping tools for carving wood into detailed or functional objects.',
    'yew-wand': 'A wand fashioned from yew and used as a Druidic Focus when allowed by the spellcaster’s class rules.'
  };

  const key = value => String(value || '').normalize('NFKC').toLowerCase().replace(/[’‘]/g, "'").replace(/\s*\(\d+(?:\s*(?:feet|ft\.?|days?|lb\.?))?\)\s*$/,'').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const text = value => Array.isArray(value) ? value.join('\n') : String(value || '');
  const records = () => window.CharacterItemDescriptionData || [];
  let lookup;
  function index() {
    if (!lookup) {
      lookup = new Map();
      for (const record of records()) {
        lookup.set(key(record.id),record);
        for (const name of [record.name, ...(record.kind === 'equipment' ? [record.index] : [])]) if (!lookup.has(key(name))) lookup.set(key(name), record);
      }
      // Older exports and the offline catalogue use these names.
      for (const [alias, target] of Object.entries({ 'arrows-20':'arrows', 'crossbow-bolts':'bolts', 'crossbow-bolts-20':'bolts', 'firearm-bullets':'bullets-firearm', 'sling-bullets':'bullets-sling', 'blowgun-needles':'needles', 'crossbow-bolt-case':'case-crossbow-bolt', 'rope-hempen':'rope', 'rope-silk':'rope', 'hempen-rope':'rope', 'silk-rope':'rope', 'hooded-lantern':'lantern-hooded', 'bullseye-lantern':'lantern-bullseye', 'iron-pot':'pot-iron', 'fine-clothes':'clothes-fine', 'travelers-clothes':'clothes-travelers' })) lookup.set(alias,lookup.get(target));
    }
    return lookup;
  }
  function match(item) {
    const all = index(), custom = item.userHomebrew || /custom|my homebrew/i.test(item.source || '');
    // Explicit base links can add mundane prose to a custom object without inventing
    // enchanted/material effects or changing its mechanics.
    if (!custom && !item.homebrew) {
      for (const name of [item.id, item.index, item.raw?.index, item.name]) {
        const found = all.get(key(name));
        if (found) return found;
      }
    }
    for (const name of [item.baseItemId, item.baseItemName]) {
      const found = all.get(key(name));
      if (found && found.kind !== 'magic') return found;
    }
    const detected = window.CharacterEquipment?.detect(item.name || '', window.CharacterEquipment.BASE_ITEMS) || [];
    if (detected.length === 1) {
      const found = all.get(key(detected[0].name));
      if (found && found.kind !== 'magic') return found;
    }
    return null;
  }
  function describe(item = {}) {
    const record = match(item), explicit = text(item.description).trim() || text(item.raw?.description || item.raw?.desc).trim();
    const custom = item.userHomebrew || item.homebrew || /custom|my homebrew/i.test(item.source || '');
    const canonical = record && [item.id,item.index,item.raw?.index,item.name].some(value=>index().get(key(value))===record);
    const flavor = record && PROSE[record.index] || '';
    // Only canonical SRD objects receive missing SRD rules. A custom base supplies
    // physical description, not additional properties, DCs or magical benefits.
    const rules = explicit || (!custom && canonical ? record.rules : '') || '';
    let description = flavor;
    if (!description && !rules) {
      const type = window.CharacterEquipment?.itemType(item) || item.itemType;
      description = type === 'weapon' ? 'A custom weapon. Its configured damage, range and properties are listed below.'
        : type === 'armor' ? 'A custom suit of armor. Its configured protection is listed below.'
        : type === 'shield' ? 'A custom defensive guard. Its configured protection is listed below.'
        : type === 'container' ? 'A container for carrying and organising other items. Its capacity and contents are listed separately.'
        : 'A personal piece of equipment. Add its appearance, purpose and any special rules with Edit Item.';
    }
    return { description, rules: rules === description ? '' : rules, custom: !!custom, source: !explicit && rules ? 'SRD 5.2.1' : item.source || '', known: !!record };
  }
  function plain(item) {
    const result = describe(item);
    return [result.description,result.rules].filter(Boolean).join('\n\n');
  }
  window.CharacterItemDescriptions = { describe, plain, PROSE };
})();
