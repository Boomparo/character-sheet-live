# Treasure Hunter Character Sheet V9

Android-first static PWA for a homebrew Treasure Hunter / Occult Collector D&D character.

V9 is a stabilization release. The loaded application has one canonical state store, one derived-stat module, one command layer and one renderer owner for each page. The older V7/V8 scripts remain in the repository for history and rollback, but `index.html` does not load their patch runtime.

## Runtime ownership

- `js/core/state-v9.js` — schema 11, safe V7 migration and persistence
- `js/core/origin-v9.js` — campaign species and background source data
- `js/core/derived-v9.js` — AC, HP maximum, saves, skills, DCs, speed, defenses and attacks
- `js/core/commands-v9.js` — all gameplay and editing state changes
- `js/ui/app-v9.js` — Character, Actions, Skills, Features, Relics, Gear and NPC/Bio renderers
- `js/classes/treasure-hunter/content-v9.js` — exact feature/relic labels from the supplied final V8 rules DOCX

Existing `character-sheet-v7s` and `character-sheet-v7s-roster` localStorage values are copied into new V9 keys on first use. The legacy keys are not deleted or overwritten.

## Validation

```sh
node --test tests/*.test.js
```

The test suite covers migrations, HP defense order, automatic AC, locked roll modes, shared relic charges, origin mechanics, source names and the loaded-script architecture.

## 10.1.3–10.1.4 patch notes

- Duplicate creates a separate character and leaves both entries visible in the roster.
- All JSON imports append new profiles with new IDs, including complete roster backups and repeated imports.
- The open character list refreshes immediately after every successful import.
- Failed storage writes abort duplication/import without changing the active character. Backups remain available when storage is full.
- Each open tab saves to its own character ID. Portraits are no longer stored twice inside each new roster entry.
- Regression tests cover profile isolation, reloads, imported ID collisions, full storage and multiple tabs.

## V10.1.5

- JSON file import reads UTF-8 explicitly, accepts BOM and Unicode separators outside strings, reports file/encoding/syntax/shape errors, and lets the same file be selected again. Every successful import still appends a new independent profile. The supplied Lili export is valid JSON and already imports on a clean V10.1.4 session; its reported original file failure was not reproducible there.
- One Occultist spell eligibility provider drives Actions, search/tactics and casting. Unprepared or unavailable spells stay out of Actions, as do leveled spells without a remaining slot. Selected cantrips do not need preparation. Oživení golema is always prepared and excluded from the daily limit, according to Occultist.pdf.
- Prepared flags survive legacy/native import and remain isolated between characters. Spell filters and experiment selections belong to each character.
- Weapon attacks and Gear details show melee/thrown/ranged distance and damage type. Property tags expand explanations for Finesse, Light, Thrown, Reach, Loading, Ammunition, Heavy, Two-Handed, Versatile and Masteries. Treasure Hunter's 15-ft. whip reach stays class-specific.
- Rules descriptions display English D&D mechanics while retaining the complete stored source text and feature names.
- At 0 HP, Death Saves provide three success/failure markers, Natural 1/20, stabilization and Undo. Healing clears counters; damage at 0 HP adds failures, Critical Hits add two, and massive damage causes death. Prone remains after waking up.
- Money accepts positive G/S/C quantities with Add/Remove. Removing more coins than an account holds is rejected as a whole, with no partial subtraction.
- Updated PWA assets and cache preserve stored characters, remove only previous character-sheet caches and work offline.

Additional validation:

```sh
# Optional: use the exact attachment, including its portrait.
LILI_JSON_PATH=/path/to/Lili_169.json node --test tests/*.test.js
# Install Playwright separately, or use an existing installation.
CHROMIUM_PATH=/path/to/chromium LILI_JSON_PATH=/path/to/Lili_169.json node tests/browser-v10.cjs
# BASELINE_DIR can point to a V10.1.4 checkout to test a live service-worker upgrade.
```

`tests/fixtures/Lili_169.json` preserves the supplied legacy data with portrait artwork omitted. The full original attachment was also verified with `LILI_JSON_PATH`. Death Save and weapon property behavior follows the 2024 [Playing the Game](https://www.dndbeyond.com/sources/dnd/br-2024/playing-the-game) and [Equipment](https://www.dndbeyond.com/sources/dnd/br-2024/equipment) rules.

## V10.2.1: English rules and compact feature families

- The built-in Treasure Hunter, Occultist, relic and science descriptions have complete English presentations. Stored source records, IDs, preparation, character names, custom content and notes retain their original values.
- Features defaults to grouped ability cards. Related rules and upgrades are nested inside the parent, passive/setup rules are collapsed, and starred families appear first. Overview, progression, active/passive filters and searches in English or original names share the same model for both classes.
- Current-character facts show relevant DCs, attack bonuses, damage/healing dice, Temporary HP, movement distances, preparation limits and remaining resources. Formulas annotate current level and ability modifiers. Unknown DM-set DCs are explicitly labelled.
- Search, favorites and filters remain character-specific. Full rules stay available in the card detail. English names also appear in Actions, Spells, Sciences, Relics, Builder and proficiency sources.
- All new presentation modules are precached for offline use. The version update preserves the existing character storage keys and schema.

Validation: `node --test tests/*.test.js`; `node tests/browser-v10.cjs`; `node tests/features-browser-v10.cjs` (the browser scripts require Playwright and optionally `CHROMIUM_PATH`). Feature browser checks cover desktop/mobile grouping, nested disclosure, original-name search, starred rules, complete English feature/science/spell/relic displays and current numbers. The main browser suite also verifies the V10.1.5 cache upgrade, import, character isolation and offline operation.

## V10.2.2: Exhaustion and weapon-based feature attacks

- Exhaustion applies once to weapon/spell attacks, custom numerical attacks, ability checks, skills, saves, Initiative and Death Saves. Damage, raw ability modifiers and Save DCs remain unchanged. Current penalties and calculation details are visible on Character and Actions. Level 6 is explicitly fatal and ordinary healing/rest cannot bypass it.
- Line Attack, Precision Slide and Daring Strike use a character-local weapon selection shared by Actions and Features. One eligible equipped weapon is selected automatically; multiple choices require an explicit selection. Later Line Attack hits use one weapon damage die without modifiers or magic bonuses; level 11 adds the Cool die option.
- Schema and storage keys are unchanged. Export/import, profile isolation, rest, Undo, cache upgrade and offline use are covered by regression tests.

Rules: [D&D 2024 Exhaustion](https://www.dndbeyond.com/sources/dnd/br-2024/rules-glossary#ExhaustionCondition); Treasure Hunter feature definitions in the supplied campaign source.

## V10.3.0: Gunslinger equipment and previews before adding

- Added 15 firearms and six ammunition packs from Mage Hand Press’s public 2024 Gunslinger equipment tables. SRD Pistol and Musket already exist. Same-name campaign variants retain their own IDs and source labels. Only the explicit Firearm property suppresses ability damage; DEX still affects attack rolls, Exhaustion still affects hit, and magic damage bonuses still apply. No Gunslinger class feature is granted by another class’s level.
- Custom items can start from 51 offline SRD weapon/armor profiles or campaign/Gunslinger profiles. A unique base name such as Adamantine Dagger fills type, damage, properties, range, Mastery and weight for a new draft. Existing items require an explicit Apply action; manual edits are preserved. Material and enchantment rules remain editable in Notes.
- Catalog items expand to full rules, properties and current attack/damage previews before Add/Buy. Relics, class features and Builder origin feats have searchable read-only browsers. Explicit Add or Builder Save is required to change gameplay state. Shared Homebrew definitions exclude character attunement, placement and ordinary quantities.
- Validation: `node --test tests/*.test.js`, existing browser suites, and `node tests/equipment-browser-v10.cjs` in desktop/mobile layouts, including offline catalogs and PWA upgrade from V10.2.2.

Equipment source: [Mage Hand Press Firearms (2024)](https://magehandpress.com/2025/02/firearms-5e2024/). SRD mechanical profiles: [5e-bits/5e-database, 2024 equipment](https://github.com/5e-bits/5e-database/blob/main/src/2024/en/5e-SRD-Equipment.json), SRD 5.2.1, CC BY 4.0.

## V10.3.1: Safe storage for multiple JSON imports

- Profiles are stored once in the roster. The active-state key now holds a small profile reference instead of a duplicate character. Existing full snapshots migrate without discarding newer edits; mismatched snapshots are recovered as separate profiles. Standalone JSON exports still contain the entire character.
- Imported characters, switches, edits and Undo commit before changing in-memory state. Failed storage writes preserve the previous character and Undo history. Tabs keep their own profile identity, and background edits do not change the profile selected for the next launch.
- Downloaded equipment and spell definitions use Cache Storage. Quota recovery evicts only their two legacy generated cache keys, never profiles, Homebrew definitions, legacy backups or unrelated data. Offline built-in definitions remain available.
- Storage errors distinguish full capacity from blocked access and offer Export all characters. Backups remain available after a failed import.
- Regression coverage includes a real Chromium quota reproduction of the previous release, file uploads on desktop/mobile, lossless migration, independent tabs, cache eviction and atomic failure/Undo. Run the browser reproduction with `NODE_PATH=/path/to/node_modules CHROMIUM_PATH=/path/to/chromium BASELINE_DIR=/path/to/V10.3.0 node tests/storage-browser-v10.cjs`.

## V10.4.0: Structured Level Up Feats and ASI

- Treasure Hunter and Occultist share one guided Level Up flow. ASI levels (Treasure Hunter 4/8/12/16 and Occultist 4/8/12) offer a dropdown, descriptions, eligibility checks and required subchoices rather than free text. The initial selection library contains the existing campaign Feats plus SRD 2024 Ability Score Improvement and Grappler; it is not the full Player’s Handbook library.
- ASI supports +2 or +1/+1, enforces the maximum of 20, and previews Ability Scores, Max HP, AC, Initiative and equipped weapon attacks. Occultist also shows Spell Save DC and Spell Attack. Resilient and Skilled collect the relevant Ability Score or three new proficiencies.
- Canonical character advancements drive stats, Features, skills, saves and supported origin actions. Builder final-score edits subtract existing advancement bonuses, preventing duplicate application. Legacy feat strings remain intact and do not silently grant unverified bonuses.
- Draft choices do not touch stored character data. Apply commits the feat and level as one Undo action, retains existing damage and never revives a character at 0 HP. A guide opened for one profile cannot apply to another.
- Regression checks include both classes, later ASI levels, prerequisites, duplicate prevention, caps, HP/attack math, Builder, Undo, import/copy/reload, Prepared state and desktop/mobile/offline flows. See `tests/level-up-v10.test.js` and `tests/level-up-browser-v10.cjs`.
- SRD descriptions are attributed in [ATTRIBUTION.md](ATTRIBUTION.md).

## V10.4.1: Complete PHB 2024 Feat catalog

- Includes all 75 PHB 2024 chapter Feats: 43 General, 10 Origin, 10 Fighting Style and 12 Epic Boon, plus the separate campaign Defence. Blessed Warrior and Druidic Warrior remain class feature options, not extra entries in the chapter’s 75-Feat list.
- Search and category filters work offline. Ineligible Feats remain readable; Apply is blocked with the specific ability, level, armor training, Spellcasting/Pact Magic or Fighting Style prerequisite. Each PHB entry identifies its page and links the full published rules. Descriptions are independently worded play summaries, not a reproduction of the book.
- Required initial choices cover Ability Scores, skill proficiency/Expertise, tools/instruments, damage types, resistances, Mastery and spell lists/cantrips/spells. Spell selections use offline PHB 2024 metadata, independently of the character’s Occultist Prepared state. Repeatable Elemental Adept and Magic Initiate require a different damage type or list.
- Epic Boon Level 19 is now structured and supports its maximum of 30. Regular +1 Feats remain selectable at the Ability Score cap without granting an illegal increase; ASI cannot exceed 20.
- Armor/weapon/tool training, skill ranks, senses, Speedy/Boon of Speed, Medium Armor Master, Boon of Fortitude, Archery and Dueling feed the shared derived calculations. Conditional weapon benefits are shown with attacks rather than applied as unconditional damage. Durable and conditional War Caster/Skulker roll benefits are disclosed at their relevant checks. Situational effects, ongoing choice changes and spell usage remain governed by their displayed rules, with initial spell choices shown in Features.
- Every PHB Feat is validated, applied and undone in the regression suite. Tests also cover prerequisites, spell choices, repeatable options, later armor/Feat eligibility, passive stats, source variants, Epic Boons, import/copy/reload and Prepared isolation.

## V10.4.2: Features shown at the level that grants them

- The full progression view lists each rule independently under its acquisition level. Level 7 now visibly includes Improved Slide alongside Evasion; later upgrades no longer hide under level 1 feature families. Headers show Unlocked/Upcoming and the number of matching features.
- Overview retains the compact acquired-feature families. Progression follows level order even for starred rules, supports the same search/class filters and expands cards independently. Both Treasure Hunter and Occultist use this rendering.
- Future rules are readable without use/resource buttons or editable feature choices. Global search can find upcoming rules, labels their level and opens the progression card; currently available results retain priority.
- Regression checks cover independent future upgrades, chronological ordering, favorites/search, both classes, Overview behavior, read-only future cards and desktop/mobile navigation.

## V10.4.3: Compact acquired families with upcoming levels

- The full progression view starts with acquired feature families, retaining nested upgrades instead of repeating every owned rule as a standalone level card. Upcoming features stay independent under their acquisition level.
- Future cards are grey and compact, with readable expanded descriptions and no resource/choice controls. Their level is shown once in the section heading.
- Gaining a level moves newly acquired upgrades into the owned family exactly once. Expanding or collapsing an acquired family does not affect a separately opened future upgrade.
- Search, favorites, Overview, both classes and global navigation retain their behavior. Tests cover ownership transitions, grouped current abilities, chronological future cards, independent expansion and read-only future rules on desktop/mobile.

## V10.4.4 item descriptions

- Added original descriptive prose for all 182 standard equipment records and an offline SRD text reference covering 444 equipment/magic item records. Descriptions appear before adding an item, in owned Gear details and in weapon Actions for both classes. Existing campaign/Gunslinger rules and custom text remain intact.
- Imported or older items gain matching descriptions at render time, without changing their saved stats or notes. Custom base items gain mundane descriptive prose; material names do not invent magical benefits.
- Custom Item now separates Description & special rules from Personal notes. Shared Homebrew definitions include description only; notes stay with the character. Generated descriptions are previews rather than copied save data.
- The new text assets are included in the versioned offline shell. Schema/profile storage keys are unchanged.
