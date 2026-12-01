// PHB 2024 rule metadata and independently worded play summaries. Source links are per feat.
window.CharacterFeatDataV11 = [
  {
    "id": "ability-score-improvement",
    "name": "Ability Score Improvement",
    "category": "General",
    "minLevel": 4,
    "repeatable": true,
    "kind": "asi",
    "abilities": [
      "STR",
      "DEX",
      "CON",
      "INT",
      "WIS",
      "CHA"
    ],
    "maxScore": 20,
    "requirements": [
      {
        "level": 4
      }
    ],
    "source": "PHB 2024",
    "page": 202,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Ability%20Score%20Improvement?expansion=32231",
    "description": "Choose +2 to one Ability Score or +1 to two different scores, maximum 20. Repeatable."
  },
  {
    "id": "actor",
    "name": "Actor",
    "category": "General",
    "minLevel": 4,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "CHA"
    ],
    "maxScore": 20,
    "requirements": [
      {
        "level": 4,
        "ability": [
          {
            "cha": 13
          }
        ]
      }
    ],
    "source": "PHB 2024",
    "page": 202,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Actor?expansion=32231",
    "description": "Ability Score: +1 CHA, maximum 20.\n\nWhen disguised as someone else, gain Advantage on Deception and Performance checks to pass as that person. Mimic creature sounds or speech; detecting the imitation uses Insight against DC 8 + CHA modifier + PB."
  },
  {
    "id": "alert",
    "name": "Alert",
    "category": "Origin",
    "minLevel": 1,
    "repeatable": false,
    "kind": "simple",
    "abilities": [],
    "maxScore": 20,
    "requirements": [],
    "source": "PHB 2024",
    "page": 200,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Alert?expansion=32231",
    "description": "Add PB to Initiative. Immediately after rolling, you may exchange Initiative with one willing ally in the combat; neither participant can be Incapacitated."
  },
  {
    "id": "archery",
    "name": "Archery",
    "category": "Fighting Style",
    "minLevel": 1,
    "repeatable": false,
    "kind": "simple",
    "abilities": [],
    "maxScore": 20,
    "requirements": [
      {
        "feature": [
          "Fighting Style"
        ]
      }
    ],
    "source": "PHB 2024",
    "page": 209,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Archery?expansion=32231",
    "description": "Ranged weapon attack rolls gain +2."
  },
  {
    "id": "athlete",
    "name": "Athlete",
    "category": "General",
    "minLevel": 4,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "STR",
      "DEX"
    ],
    "maxScore": 20,
    "requirements": [
      {
        "level": 4,
        "ability": [
          {
            "str": 13
          }
        ]
      },
      {
        "level": 4,
        "ability": [
          {
            "dex": 13
          }
        ]
      }
    ],
    "source": "PHB 2024",
    "page": 202,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Athlete?expansion=32231",
    "description": "Ability Score: +1 STR or DEX, maximum 20.\n\nClimb Speed equals Speed. Standing from Prone costs 5 ft. A running Long Jump or High Jump needs only a 5 ft. run-up."
  },
  {
    "id": "blind-fighting",
    "name": "Blind Fighting",
    "category": "Fighting Style",
    "minLevel": 1,
    "repeatable": false,
    "kind": "simple",
    "abilities": [],
    "maxScore": 20,
    "requirements": [
      {
        "feature": [
          "Fighting Style"
        ]
      }
    ],
    "source": "PHB 2024",
    "page": 209,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Blind%20Fighting?expansion=32231",
    "description": "Gain Blindsight 10 ft."
  },
  {
    "id": "boon-of-combat-prowess",
    "name": "Boon of Combat Prowess",
    "category": "Epic Boon",
    "minLevel": 19,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "STR",
      "DEX",
      "CON",
      "INT",
      "WIS",
      "CHA"
    ],
    "maxScore": 30,
    "requirements": [
      {
        "level": 19
      }
    ],
    "source": "PHB 2024",
    "page": 210,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Boon%20of%20Combat%20Prowess?expansion=32231",
    "description": "Ability Score: +1 STR or DEX or CON or INT or WIS or CHA, maximum 30.\n\nTurn a missed attack roll into a hit. Available again at the start of your next turn."
  },
  {
    "id": "boon-of-dimensional-travel",
    "name": "Boon of Dimensional Travel",
    "category": "Epic Boon",
    "minLevel": 19,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "STR",
      "DEX",
      "CON",
      "INT",
      "WIS",
      "CHA"
    ],
    "maxScore": 30,
    "requirements": [
      {
        "level": 19
      }
    ],
    "source": "PHB 2024",
    "page": 210,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Boon%20of%20Dimensional%20Travel?expansion=32231",
    "description": "Ability Score: +1 STR or DEX or CON or INT or WIS or CHA, maximum 30.\n\nAfter taking the Attack or Magic action, teleport up to 30 ft. to a visible unoccupied space."
  },
  {
    "id": "boon-of-energy-resistance",
    "name": "Boon of Energy Resistance",
    "category": "Epic Boon",
    "minLevel": 19,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "STR",
      "DEX",
      "CON",
      "INT",
      "WIS",
      "CHA"
    ],
    "maxScore": 30,
    "requirements": [
      {
        "level": 19
      }
    ],
    "source": "PHB 2024",
    "page": 210,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Boon%20of%20Energy%20Resistance?expansion=32231",
    "description": "Ability Score: +1 STR or DEX or CON or INT or WIS or CHA, maximum 30.\n\nChoose two energy damage types for Resistance; change them after a Long Rest. When taking either type, Reaction: target one visible creature within 60 ft. without Total Cover. It makes a DEX save (DC 8 + CON modifier + PB), taking 2d12 + CON modifier of that type on failure."
  },
  {
    "id": "boon-of-fate",
    "name": "Boon of Fate",
    "category": "Epic Boon",
    "minLevel": 19,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "STR",
      "DEX",
      "CON",
      "INT",
      "WIS",
      "CHA"
    ],
    "maxScore": 30,
    "requirements": [
      {
        "level": 19
      }
    ],
    "source": "PHB 2024",
    "page": 210,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Boon%20of%20Fate?expansion=32231",
    "description": "Ability Score: +1 STR or DEX or CON or INT or WIS or CHA, maximum 30.\n\nAfter a D20 Test succeeds or fails for you or a creature within 60 ft., modify its d20 result by +2d4 or -2d4. Refresh on Initiative, Short Rest or Long Rest."
  },
  {
    "id": "boon-of-fortitude",
    "name": "Boon of Fortitude",
    "category": "Epic Boon",
    "minLevel": 19,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "STR",
      "DEX",
      "CON",
      "INT",
      "WIS",
      "CHA"
    ],
    "maxScore": 30,
    "requirements": [
      {
        "level": 19
      }
    ],
    "source": "PHB 2024",
    "page": 210,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Boon%20of%20Fortitude?expansion=32231",
    "description": "Ability Score: +1 STR or DEX or CON or INT or WIS or CHA, maximum 30.\n\nMax HP increases by 40. When regaining HP, add your CON modifier once, refreshing at the start of your next turn."
  },
  {
    "id": "boon-of-irresistible-offense",
    "name": "Boon of Irresistible Offense",
    "category": "Epic Boon",
    "minLevel": 19,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "STR",
      "DEX"
    ],
    "maxScore": 30,
    "requirements": [
      {
        "level": 19
      }
    ],
    "source": "PHB 2024",
    "page": 211,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Boon%20of%20Irresistible%20Offense?expansion=32231",
    "description": "Ability Score: +1 STR or DEX, maximum 30.\n\nYour Bludgeoning, Piercing and Slashing damage ignores Resistance. A natural 20 on an attack can add damage equal to the Ability Score raised by this feat, using the attack’s damage type."
  },
  {
    "id": "boon-of-recovery",
    "name": "Boon of Recovery",
    "category": "Epic Boon",
    "minLevel": 19,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "STR",
      "DEX",
      "CON",
      "INT",
      "WIS",
      "CHA"
    ],
    "maxScore": 30,
    "requirements": [
      {
        "level": 19
      }
    ],
    "source": "PHB 2024",
    "page": 211,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Boon%20of%20Recovery?expansion=32231",
    "description": "Ability Score: +1 STR or DEX or CON or INT or WIS or CHA, maximum 30.\n\nOnce per Long Rest, when reduced to 0 HP, remain at 1 HP and recover half Max HP. Also gain a pool of 10d10 healing dice: spend any number as a Bonus Action and regain their total HP. Restore the pool on a Long Rest."
  },
  {
    "id": "boon-of-skill",
    "name": "Boon of Skill",
    "category": "Epic Boon",
    "minLevel": 19,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "STR",
      "DEX",
      "CON",
      "INT",
      "WIS",
      "CHA"
    ],
    "maxScore": 30,
    "requirements": [
      {
        "level": 19
      }
    ],
    "source": "PHB 2024",
    "page": 211,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Boon%20of%20Skill?expansion=32231",
    "description": "Ability Score: +1 STR or DEX or CON or INT or WIS or CHA, maximum 30.\n\nGain proficiency in all skills and choose one skill without Expertise to gain Expertise."
  },
  {
    "id": "boon-of-speed",
    "name": "Boon of Speed",
    "category": "Epic Boon",
    "minLevel": 19,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "STR",
      "DEX",
      "CON",
      "INT",
      "WIS",
      "CHA"
    ],
    "maxScore": 30,
    "requirements": [
      {
        "level": 19
      }
    ],
    "source": "PHB 2024",
    "page": 211,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Boon%20of%20Speed?expansion=32231",
    "description": "Ability Score: +1 STR or DEX or CON or INT or WIS or CHA, maximum 30.\n\nSpeed increases by 30 ft. As a Bonus Action, Disengage and end the Grappled condition on yourself."
  },
  {
    "id": "boon-of-spell-recall",
    "name": "Boon of Spell Recall",
    "category": "Epic Boon",
    "minLevel": 19,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "INT",
      "WIS",
      "CHA"
    ],
    "maxScore": 30,
    "requirements": [
      {
        "level": 19,
        "spellcasting2020": true
      }
    ],
    "source": "PHB 2024",
    "page": 211,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Boon%20of%20Spell%20Recall?expansion=32231",
    "description": "Ability Score: +1 INT or WIS or CHA, maximum 30.\n\nWhen casting with a level 1–4 slot, roll 1d4. If it equals the slot level, keep that slot."
  },
  {
    "id": "boon-of-the-night-spirit",
    "name": "Boon of the Night Spirit",
    "category": "Epic Boon",
    "minLevel": 19,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "STR",
      "DEX",
      "CON",
      "INT",
      "WIS",
      "CHA"
    ],
    "maxScore": 30,
    "requirements": [
      {
        "level": 19
      }
    ],
    "source": "PHB 2024",
    "page": 211,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Boon%20of%20the%20Night%20Spirit?expansion=32231",
    "description": "Ability Score: +1 STR or DEX or CON or INT or WIS or CHA, maximum 30.\n\nIn Dim Light or Darkness, a Bonus Action makes you Invisible until you next take an action, Bonus Action or Reaction. In those lighting conditions, resist all damage except Psychic and Radiant."
  },
  {
    "id": "boon-of-truesight",
    "name": "Boon of Truesight",
    "category": "Epic Boon",
    "minLevel": 19,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "STR",
      "DEX",
      "CON",
      "INT",
      "WIS",
      "CHA"
    ],
    "maxScore": 30,
    "requirements": [
      {
        "level": 19
      }
    ],
    "source": "PHB 2024",
    "page": 211,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Boon%20of%20Truesight?expansion=32231",
    "description": "Ability Score: +1 STR or DEX or CON or INT or WIS or CHA, maximum 30.\n\nGain Truesight 60 ft."
  },
  {
    "id": "charger",
    "name": "Charger",
    "category": "General",
    "minLevel": 4,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "STR",
      "DEX"
    ],
    "maxScore": 20,
    "requirements": [
      {
        "level": 4,
        "ability": [
          {
            "str": 13
          }
        ]
      },
      {
        "level": 4,
        "ability": [
          {
            "dex": 13
          }
        ]
      }
    ],
    "source": "PHB 2024",
    "page": 202,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Charger?expansion=32231",
    "description": "Ability Score: +1 STR or DEX, maximum 20.\n\nDash increases Speed by 10 ft. for that action. Once per turn, after moving straight toward a target for at least 10 ft., a melee hit during your Attack action adds 1d8 damage or pushes 10 ft. (target at most one size larger)."
  },
  {
    "id": "chef",
    "name": "Chef",
    "category": "General",
    "minLevel": 4,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "CON",
      "WIS"
    ],
    "maxScore": 20,
    "requirements": [
      {
        "level": 4
      }
    ],
    "source": "PHB 2024",
    "page": 202,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Chef?expansion=32231",
    "description": "Ability Score: +1 CON or WIS, maximum 20.\n\nGain Cook’s Utensils proficiency. During a Short Rest, cook for 4 + PB creatures: those eating and spending Hit Dice recover an extra 1d8 HP. With ingredients and utensils, 1 hour or a Long Rest makes PB treats, lasting 8 hours; a Bonus Action consumes one for PB Temporary HP."
  },
  {
    "id": "crafter",
    "name": "Crafter",
    "category": "Origin",
    "minLevel": 1,
    "repeatable": false,
    "kind": "simple",
    "abilities": [],
    "maxScore": 20,
    "requirements": [],
    "source": "PHB 2024",
    "page": 200,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Crafter?expansion=32231",
    "description": "Choose three Artisan’s Tools. Receive a 20% discount when buying nonmagical items. After a Long Rest, use a proficient tool from the feat’s Fast Crafting table to make one listed item; it falls apart after your next Long Rest. See the linked table for tool/item pairs."
  },
  {
    "id": "crossbow-expert",
    "name": "Crossbow Expert",
    "category": "General",
    "minLevel": 4,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "DEX"
    ],
    "maxScore": 20,
    "requirements": [
      {
        "level": 4,
        "ability": [
          {
            "dex": 13
          }
        ]
      }
    ],
    "source": "PHB 2024",
    "page": 203,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Crossbow%20Expert?expansion=32231",
    "description": "Ability Score: +1 DEX, maximum 20.\n\nIgnore Loading for Hand, Heavy and Light Crossbows and reload them without a free hand. Nearby enemies do not cause Disadvantage on crossbow attacks. A crossbow’s extra Light-property attack can add its ability modifier to damage once."
  },
  {
    "id": "crusher",
    "name": "Crusher",
    "category": "General",
    "minLevel": 4,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "STR",
      "CON"
    ],
    "maxScore": 20,
    "requirements": [
      {
        "level": 4
      }
    ],
    "source": "PHB 2024",
    "page": 203,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Crusher?expansion=32231",
    "description": "Ability Score: +1 STR or CON, maximum 20.\n\nOnce per turn, a Bludgeoning hit can move a target 5 ft. into an unoccupied space if it is at most one size larger. A Bludgeoning Critical Hit grants Advantage on attacks against that target until your next turn starts."
  },
  {
    "id": "defense",
    "name": "Defense",
    "category": "Fighting Style",
    "minLevel": 1,
    "repeatable": false,
    "kind": "simple",
    "abilities": [],
    "maxScore": 20,
    "requirements": [
      {
        "feature": [
          "Fighting Style"
        ]
      }
    ],
    "source": "PHB 2024",
    "page": 209,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Defense?expansion=32231",
    "description": "While wearing Light, Medium or Heavy armor, gain +1 AC."
  },
  {
    "id": "defensive-duelist",
    "name": "Defensive Duelist",
    "category": "General",
    "minLevel": 4,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "DEX"
    ],
    "maxScore": 20,
    "requirements": [
      {
        "level": 4,
        "ability": [
          {
            "dex": 13
          }
        ]
      }
    ],
    "source": "PHB 2024",
    "page": 203,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Defensive%20Duelist?expansion=32231",
    "description": "Ability Score: +1 DEX, maximum 20.\n\nWhile holding a Finesse weapon, Reaction after a melee attack hits you: add PB to AC against that attack and subsequent melee attacks until your next turn starts."
  },
  {
    "id": "dual-wielder",
    "name": "Dual Wielder",
    "category": "General",
    "minLevel": 4,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "STR",
      "DEX"
    ],
    "maxScore": 20,
    "requirements": [
      {
        "level": 4,
        "ability": [
          {
            "str": 13
          }
        ]
      },
      {
        "level": 4,
        "ability": [
          {
            "dex": 13
          }
        ]
      }
    ],
    "source": "PHB 2024",
    "page": 203,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Dual%20Wielder?expansion=32231",
    "description": "Ability Score: +1 STR or DEX, maximum 20.\n\nAfter attacking with a Light weapon during your Attack action, a Bonus Action can attack with a different Melee weapon without Two-Handed. Omit a positive ability damage modifier for that extra attack. Draw or stow two non-Two-Handed weapons when normally allowed one."
  },
  {
    "id": "dueling",
    "name": "Dueling",
    "category": "Fighting Style",
    "minLevel": 1,
    "repeatable": false,
    "kind": "simple",
    "abilities": [],
    "maxScore": 20,
    "requirements": [
      {
        "feature": [
          "Fighting Style"
        ]
      }
    ],
    "source": "PHB 2024",
    "page": 209,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Dueling?expansion=32231",
    "description": "While holding one Melee weapon in one hand and no other weapon, add +2 to its damage rolls."
  },
  {
    "id": "durable",
    "name": "Durable",
    "category": "General",
    "minLevel": 4,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "CON"
    ],
    "maxScore": 20,
    "requirements": [
      {
        "level": 4
      }
    ],
    "source": "PHB 2024",
    "page": 203,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Durable?expansion=32231",
    "description": "Ability Score: +1 CON, maximum 20.\n\nGain Advantage on Death Saving Throws. As a Bonus Action, spend one Hit Die to recover its rolled value in HP."
  },
  {
    "id": "elemental-adept",
    "name": "Elemental Adept",
    "category": "General",
    "minLevel": 4,
    "repeatable": true,
    "kind": "ability",
    "abilities": [
      "INT",
      "WIS",
      "CHA"
    ],
    "maxScore": 20,
    "requirements": [
      {
        "level": 4,
        "spellcasting2020": true
      }
    ],
    "source": "PHB 2024",
    "page": 203,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Elemental%20Adept?expansion=32231",
    "description": "Ability Score: +1 INT or WIS or CHA, maximum 20.\n\nChoose Acid, Cold, Fire, Lightning or Thunder. Your spells of that type ignore Resistance; their damage dice treat 1 as 2. Repeatable with a new damage type."
  },
  {
    "id": "fey-touched",
    "name": "Fey-Touched",
    "category": "General",
    "minLevel": 4,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "INT",
      "WIS",
      "CHA"
    ],
    "maxScore": 20,
    "requirements": [
      {
        "level": 4
      }
    ],
    "source": "PHB 2024",
    "page": 204,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Fey-Touched?expansion=32231",
    "description": "Ability Score: +1 INT or WIS or CHA, maximum 20.\n\nChoose one level 1 Divination or Enchantment spell. It and Misty Step are always prepared. Each has one slot-free cast per Long Rest; existing appropriate slots can also cast them. Use the ability increased by this feat."
  },
  {
    "id": "grappler",
    "name": "Grappler",
    "category": "General",
    "minLevel": 4,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "STR",
      "DEX"
    ],
    "maxScore": 20,
    "requirements": [
      {
        "level": 4,
        "ability": [
          {
            "str": 13
          }
        ]
      },
      {
        "level": 4,
        "ability": [
          {
            "dex": 13
          }
        ]
      }
    ],
    "source": "PHB 2024",
    "page": 204,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Grappler?expansion=32231",
    "description": "Ability Score: +1 STR or DEX, maximum 20.\n\nOnce per turn, an Unarmed Strike hit during your Attack action can both deal damage and Grapple. Gain Advantage against creatures Grappled by you. Moving a Grappled creature of your size or smaller does not cost extra movement."
  },
  {
    "id": "great-weapon-fighting",
    "name": "Great Weapon Fighting",
    "category": "Fighting Style",
    "minLevel": 1,
    "repeatable": false,
    "kind": "simple",
    "abilities": [],
    "maxScore": 20,
    "requirements": [
      {
        "feature": [
          "Fighting Style"
        ]
      }
    ],
    "source": "PHB 2024",
    "page": 209,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Great%20Weapon%20Fighting?expansion=32231",
    "description": "When attacking with a Melee weapon held in two hands that has Two-Handed or Versatile, treat damage die results of 1 or 2 as 3."
  },
  {
    "id": "great-weapon-master",
    "name": "Great Weapon Master",
    "category": "General",
    "minLevel": 4,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "STR"
    ],
    "maxScore": 20,
    "requirements": [
      {
        "level": 4,
        "ability": [
          {
            "str": 13
          }
        ]
      }
    ],
    "source": "PHB 2024",
    "page": 204,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Great%20Weapon%20Master?expansion=32231",
    "description": "Ability Score: +1 STR, maximum 20.\n\nA Heavy weapon hit during your Attack action on your turn can add PB to damage. After a Melee weapon Critical Hit or reducing a target to 0 HP with it, a Bonus Action can attack again with that weapon."
  },
  {
    "id": "healer",
    "name": "Healer",
    "category": "Origin",
    "minLevel": 1,
    "repeatable": false,
    "kind": "simple",
    "abilities": [],
    "maxScore": 20,
    "requirements": [],
    "source": "PHB 2024",
    "page": 201,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Healer?expansion=32231",
    "description": "Utilize a Healer’s Kit, spending a use, to let a creature within 5 ft. spend one Hit Die and recover its roll + your PB. When your spell or Battle Medic healing die rolls 1, reroll it once and use the new result."
  },
  {
    "id": "heavily-armored",
    "name": "Heavily Armored",
    "category": "General",
    "minLevel": 4,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "CON",
      "STR"
    ],
    "maxScore": 20,
    "requirements": [
      {
        "level": 4,
        "proficiency": [
          {
            "armor": "medium"
          }
        ]
      }
    ],
    "source": "PHB 2024",
    "page": 204,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Heavily%20Armored?expansion=32231",
    "description": "Ability Score: +1 CON or STR, maximum 20.\n\nGain training with Heavy armor."
  },
  {
    "id": "heavy-armor-master",
    "name": "Heavy Armor Master",
    "category": "General",
    "minLevel": 4,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "CON",
      "STR"
    ],
    "maxScore": 20,
    "requirements": [
      {
        "level": 4,
        "proficiency": [
          {
            "armor": "heavy"
          }
        ]
      }
    ],
    "source": "PHB 2024",
    "page": 204,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Heavy%20Armor%20Master?expansion=32231",
    "description": "Ability Score: +1 CON or STR, maximum 20.\n\nWhile in Heavy armor, reduce Bludgeoning, Piercing and Slashing damage from an attack that hits you by PB."
  },
  {
    "id": "inspiring-leader",
    "name": "Inspiring Leader",
    "category": "General",
    "minLevel": 4,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "WIS",
      "CHA"
    ],
    "maxScore": 20,
    "requirements": [
      {
        "level": 4,
        "ability": [
          {
            "wis": 13
          }
        ]
      },
      {
        "level": 4,
        "ability": [
          {
            "cha": 13
          }
        ]
      }
    ],
    "source": "PHB 2024",
    "page": 204,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Inspiring%20Leader?expansion=32231",
    "description": "Ability Score: +1 WIS or CHA, maximum 20.\n\nAfter a Short Rest or Long Rest, perform for up to six allies, including yourself, within 30 ft. who witness it. Each gains Temporary HP equal to your level + the modifier of the ability raised by this feat."
  },
  {
    "id": "interception",
    "name": "Interception",
    "category": "Fighting Style",
    "minLevel": 1,
    "repeatable": false,
    "kind": "simple",
    "abilities": [],
    "maxScore": 20,
    "requirements": [
      {
        "feature": [
          "Fighting Style"
        ]
      }
    ],
    "source": "PHB 2024",
    "page": 209,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Interception?expansion=32231",
    "description": "While holding a Shield or Simple/Martial weapon, Reaction when a visible creature hits another creature within 5 ft. of you: reduce the damage by 1d10 + PB."
  },
  {
    "id": "keen-mind",
    "name": "Keen Mind",
    "category": "General",
    "minLevel": 4,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "INT"
    ],
    "maxScore": 20,
    "requirements": [
      {
        "level": 4,
        "ability": [
          {
            "int": 13
          }
        ]
      }
    ],
    "source": "PHB 2024",
    "page": 205,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Keen%20Mind?expansion=32231",
    "description": "Ability Score: +1 INT, maximum 20.\n\nChoose Arcana, History, Investigation, Nature or Religion: gain proficiency, or Expertise if already proficient. Study can be taken as a Bonus Action."
  },
  {
    "id": "lightly-armored",
    "name": "Lightly Armored",
    "category": "General",
    "minLevel": 4,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "STR",
      "DEX"
    ],
    "maxScore": 20,
    "requirements": [
      {
        "level": 4
      }
    ],
    "source": "PHB 2024",
    "page": 205,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Lightly%20Armored?expansion=32231",
    "description": "Ability Score: +1 STR or DEX, maximum 20.\n\nGain training with Light armor and Shields."
  },
  {
    "id": "lucky",
    "name": "Lucky",
    "category": "Origin",
    "minLevel": 1,
    "repeatable": false,
    "kind": "simple",
    "abilities": [],
    "maxScore": 20,
    "requirements": [],
    "source": "PHB 2024",
    "page": 201,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Lucky?expansion=32231",
    "description": "Gain PB Luck Points, restored on a Long Rest. Spend one when rolling a D20 Test to gain Advantage, or when another creature attacks you to impose Disadvantage on its roll."
  },
  {
    "id": "mage-slayer",
    "name": "Mage Slayer",
    "category": "General",
    "minLevel": 4,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "STR",
      "DEX"
    ],
    "maxScore": 20,
    "requirements": [
      {
        "level": 4
      }
    ],
    "source": "PHB 2024",
    "page": 205,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Mage%20Slayer?expansion=32231",
    "description": "Ability Score: +1 STR or DEX, maximum 20.\n\nCreatures you damage have Disadvantage on the resulting Concentration save. Once per Short Rest or Long Rest, turn your failed INT, WIS or CHA save into a success."
  },
  {
    "id": "magic-initiate",
    "name": "Magic Initiate",
    "category": "Origin",
    "minLevel": 1,
    "repeatable": true,
    "kind": "simple",
    "abilities": [],
    "maxScore": 20,
    "requirements": [],
    "source": "PHB 2024",
    "page": 201,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Magic%20Initiate?expansion=32231",
    "description": "Choose Cleric, Druid or Wizard and learn two cantrips plus one level 1 spell from that list. Choose INT, WIS or CHA for these spells. The leveled spell is always prepared and has one slot-free cast per Long Rest; slots can also cast it. On gaining a level you may replace one chosen spell with another of the same level from that list. Repeatable with a different list."
  },
  {
    "id": "martial-weapon-training",
    "name": "Martial Weapon Training",
    "category": "General",
    "minLevel": 4,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "STR",
      "DEX"
    ],
    "maxScore": 20,
    "requirements": [
      {
        "level": 4
      }
    ],
    "source": "PHB 2024",
    "page": 205,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Martial%20Weapon%20Training?expansion=32231",
    "description": "Ability Score: +1 STR or DEX, maximum 20.\n\nGain proficiency with Martial weapons."
  },
  {
    "id": "medium-armor-master",
    "name": "Medium Armor Master",
    "category": "General",
    "minLevel": 4,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "STR",
      "DEX"
    ],
    "maxScore": 20,
    "requirements": [
      {
        "level": 4,
        "proficiency": [
          {
            "armor": "medium"
          }
        ]
      }
    ],
    "source": "PHB 2024",
    "page": 205,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Medium%20Armor%20Master?expansion=32231",
    "description": "Ability Score: +1 STR or DEX, maximum 20.\n\nWhile wearing Medium armor, its DEX contribution to AC can be +3 instead of +2 when DEX is at least 16."
  },
  {
    "id": "moderately-armored",
    "name": "Moderately Armored",
    "category": "General",
    "minLevel": 4,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "STR",
      "DEX"
    ],
    "maxScore": 20,
    "requirements": [
      {
        "level": 4,
        "proficiency": [
          {
            "armor": "light"
          }
        ]
      }
    ],
    "source": "PHB 2024",
    "page": 205,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Moderately%20Armored?expansion=32231",
    "description": "Ability Score: +1 STR or DEX, maximum 20.\n\nGain training with Medium armor."
  },
  {
    "id": "mounted-combatant",
    "name": "Mounted Combatant",
    "category": "General",
    "minLevel": 4,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "STR",
      "DEX",
      "WIS"
    ],
    "maxScore": 20,
    "requirements": [
      {
        "level": 4
      }
    ],
    "source": "PHB 2024",
    "page": 205,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Mounted%20Combatant?expansion=32231",
    "description": "Ability Score: +1 STR or DEX or WIS, maximum 20.\n\nWhile mounted, gain Advantage against unmounted creatures within 5 ft. of the mount that are smaller than it. Your mount takes no damage on a successful half-damage DEX save and half on failure if neither rider nor mount is Incapacitated. You may redirect an attack hitting your mount onto yourself while not Incapacitated."
  },
  {
    "id": "musician",
    "name": "Musician",
    "category": "Origin",
    "minLevel": 1,
    "repeatable": false,
    "kind": "simple",
    "abilities": [],
    "maxScore": 20,
    "requirements": [],
    "source": "PHB 2024",
    "page": 201,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Musician?expansion=32231",
    "description": "Choose three Musical Instrument proficiencies. At the end of a Short Rest or Long Rest, perform with a proficient instrument to give Heroic Inspiration to up to PB allies who hear it."
  },
  {
    "id": "observant",
    "name": "Observant",
    "category": "General",
    "minLevel": 4,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "INT",
      "WIS"
    ],
    "maxScore": 20,
    "requirements": [
      {
        "level": 4,
        "ability": [
          {
            "int": 13
          }
        ]
      },
      {
        "level": 4,
        "ability": [
          {
            "wis": 13
          }
        ]
      }
    ],
    "source": "PHB 2024",
    "page": 205,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Observant?expansion=32231",
    "description": "Ability Score: +1 INT or WIS, maximum 20.\n\nChoose Insight, Investigation or Perception: gain proficiency, or Expertise if already proficient. Search can be taken as a Bonus Action."
  },
  {
    "id": "piercer",
    "name": "Piercer",
    "category": "General",
    "minLevel": 4,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "STR",
      "DEX"
    ],
    "maxScore": 20,
    "requirements": [
      {
        "level": 4
      }
    ],
    "source": "PHB 2024",
    "page": 206,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Piercer?expansion=32231",
    "description": "Ability Score: +1 STR or DEX, maximum 20.\n\nOnce per turn, reroll one damage die of a Piercing hit and keep the new result. A Piercing Critical Hit rolls one extra damage die."
  },
  {
    "id": "poisoner",
    "name": "Poisoner",
    "category": "General",
    "minLevel": 4,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "DEX",
      "INT"
    ],
    "maxScore": 20,
    "requirements": [
      {
        "level": 4
      }
    ],
    "source": "PHB 2024",
    "page": 206,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Poisoner?expansion=32231",
    "description": "Ability Score: +1 DEX or INT, maximum 20.\n\nYour Poison damage ignores Resistance. Gain Poisoner’s Kit proficiency. With the kit, 1 hour and 50 GP make PB doses. Bonus Action: coat a weapon or ammunition for 1 minute or its next damage. The victim makes a CON save (8 + increased ability modifier + PB), taking 2d8 Poison and becoming Poisoned until your next turn ends on failure."
  },
  {
    "id": "polearm-master",
    "name": "Polearm Master",
    "category": "General",
    "minLevel": 4,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "DEX",
      "STR"
    ],
    "maxScore": 20,
    "requirements": [
      {
        "level": 4,
        "ability": [
          {
            "str": 13
          }
        ]
      },
      {
        "level": 4,
        "ability": [
          {
            "dex": 13
          }
        ]
      }
    ],
    "source": "PHB 2024",
    "page": 206,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Polearm%20Master?expansion=32231",
    "description": "Ability Score: +1 DEX or STR, maximum 20.\n\nAfter your Attack action includes a Quarterstaff, Spear, or Heavy-and-Reach weapon attack, a Bonus Action can strike with its opposite end (1d4 Bludgeoning weapon die). Holding such a weapon also permits a Reaction melee attack when a creature enters its reach."
  },
  {
    "id": "protection",
    "name": "Protection",
    "category": "Fighting Style",
    "minLevel": 1,
    "repeatable": false,
    "kind": "simple",
    "abilities": [],
    "maxScore": 20,
    "requirements": [
      {
        "feature": [
          "Fighting Style"
        ]
      }
    ],
    "source": "PHB 2024",
    "page": 209,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Protection?expansion=32231",
    "description": "While holding a Shield, Reaction when a visible creature attacks someone else within 5 ft. of you: impose Disadvantage on that attack and further attacks against that target until your next turn starts, provided you stay within 5 ft."
  },
  {
    "id": "resilient",
    "name": "Resilient",
    "category": "General",
    "minLevel": 4,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "STR",
      "DEX",
      "CON",
      "INT",
      "WIS",
      "CHA"
    ],
    "maxScore": 20,
    "requirements": [
      {
        "level": 4
      }
    ],
    "source": "PHB 2024",
    "page": 206,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Resilient?expansion=32231",
    "description": "Ability Score: +1 STR or DEX or CON or INT or WIS or CHA, maximum 20.\n\nChoose an ability whose Saving Throws you are not proficient in. Gain proficiency in that Saving Throw."
  },
  {
    "id": "ritual-caster",
    "name": "Ritual Caster",
    "category": "General",
    "minLevel": 4,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "INT",
      "WIS",
      "CHA"
    ],
    "maxScore": 20,
    "requirements": [
      {
        "level": 4,
        "ability": [
          {
            "int": 13
          }
        ]
      },
      {
        "level": 4,
        "ability": [
          {
            "wis": 13
          }
        ]
      },
      {
        "level": 4,
        "ability": [
          {
            "cha": 13
          }
        ]
      }
    ],
    "source": "PHB 2024",
    "page": 206,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Ritual%20Caster?expansion=32231",
    "description": "Ability Score: +1 INT or WIS or CHA, maximum 20.\n\nChoose PB level 1 Ritual spells; they are always prepared and use the ability raised by this feat. Add another when PB increases. You can cast them using slots or as Rituals. Once per Long Rest, Quick Ritual casts one prepared Ritual at its normal casting time without a slot."
  },
  {
    "id": "savage-attacker",
    "name": "Savage Attacker",
    "category": "Origin",
    "minLevel": 1,
    "repeatable": false,
    "kind": "simple",
    "abilities": [],
    "maxScore": 20,
    "requirements": [],
    "source": "PHB 2024",
    "page": 201,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Savage%20Attacker?expansion=32231",
    "description": "Once per turn on a weapon hit, roll the weapon’s damage dice twice and choose either result."
  },
  {
    "id": "sentinel",
    "name": "Sentinel",
    "category": "General",
    "minLevel": 4,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "STR",
      "DEX"
    ],
    "maxScore": 20,
    "requirements": [
      {
        "level": 4,
        "ability": [
          {
            "str": 13
          }
        ]
      },
      {
        "level": 4,
        "ability": [
          {
            "dex": 13
          }
        ]
      }
    ],
    "source": "PHB 2024",
    "page": 207,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Sentinel?expansion=32231",
    "description": "Ability Score: +1 STR or DEX, maximum 20.\n\nReaction Opportunity Attack against a creature within 5 ft. that Disengages or hits someone other than you. Your Opportunity Attack hit reduces that creature’s Speed to 0 for the remainder of the turn."
  },
  {
    "id": "shadow-touched",
    "name": "Shadow-Touched",
    "category": "General",
    "minLevel": 4,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "INT",
      "WIS",
      "CHA"
    ],
    "maxScore": 20,
    "requirements": [
      {
        "level": 4
      }
    ],
    "source": "PHB 2024",
    "page": 207,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Shadow-Touched?expansion=32231",
    "description": "Ability Score: +1 INT or WIS or CHA, maximum 20.\n\nChoose one level 1 Illusion or Necromancy spell. It and Invisibility are always prepared. Each has one slot-free cast per Long Rest; existing appropriate slots can also cast them. Use the ability raised by this feat."
  },
  {
    "id": "sharpshooter",
    "name": "Sharpshooter",
    "category": "General",
    "minLevel": 4,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "DEX"
    ],
    "maxScore": 20,
    "requirements": [
      {
        "level": 4,
        "ability": [
          {
            "dex": 13
          }
        ]
      }
    ],
    "source": "PHB 2024",
    "page": 207,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Sharpshooter?expansion=32231",
    "description": "Ability Score: +1 DEX, maximum 20.\n\nRanged weapon attacks ignore Half Cover and Three-Quarters Cover. Neither long range nor an enemy within 5 ft. imposes Disadvantage on attacks with Ranged weapons. This version does not use a -5 attack / +10 damage option."
  },
  {
    "id": "shield-master",
    "name": "Shield Master",
    "category": "General",
    "minLevel": 4,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "STR"
    ],
    "maxScore": 20,
    "requirements": [
      {
        "level": 4,
        "proficiency": [
          {
            "armor": "shield"
          }
        ]
      }
    ],
    "source": "PHB 2024",
    "page": 207,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Shield%20Master?expansion=32231",
    "description": "Ability Score: +1 STR, maximum 20.\n\nOnce per turn after a Melee weapon hit during your Attack action, an equipped Shield can push 5 ft. or knock Prone on a failed STR save (DC 8 + STR modifier + PB). While holding a Shield, Reaction after a successful half-damage DEX save: take no damage instead."
  },
  {
    "id": "skill-expert",
    "name": "Skill Expert",
    "category": "General",
    "minLevel": 4,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "STR",
      "DEX",
      "CON",
      "INT",
      "WIS",
      "CHA"
    ],
    "maxScore": 20,
    "requirements": [
      {
        "level": 4
      }
    ],
    "source": "PHB 2024",
    "page": 207,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Skill%20Expert?expansion=32231",
    "description": "Ability Score: +1 STR or DEX or CON or INT or WIS or CHA, maximum 20.\n\nGain one skill proficiency, then gain Expertise in one proficient skill without Expertise. The new skill can be chosen for that Expertise."
  },
  {
    "id": "skilled",
    "name": "Skilled",
    "category": "Origin",
    "minLevel": 1,
    "repeatable": true,
    "kind": "skills",
    "abilities": [],
    "maxScore": 20,
    "requirements": [],
    "source": "PHB 2024",
    "page": 201,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Skilled?expansion=32231",
    "description": "Choose any combination of three different skill or tool proficiencies. Repeatable with new choices."
  },
  {
    "id": "skulker",
    "name": "Skulker",
    "category": "General",
    "minLevel": 4,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "DEX"
    ],
    "maxScore": 20,
    "requirements": [
      {
        "level": 4,
        "ability": [
          {
            "dex": 13
          }
        ]
      }
    ],
    "source": "PHB 2024",
    "page": 208,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Skulker?expansion=32231",
    "description": "Ability Score: +1 DEX, maximum 20.\n\nGain Blindsight 10 ft. Gain Advantage on Stealth checks for Hide during combat. Missing an attack while hidden does not reveal your location."
  },
  {
    "id": "slasher",
    "name": "Slasher",
    "category": "General",
    "minLevel": 4,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "STR",
      "DEX"
    ],
    "maxScore": 20,
    "requirements": [
      {
        "level": 4
      }
    ],
    "source": "PHB 2024",
    "page": 208,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Slasher?expansion=32231",
    "description": "Ability Score: +1 STR or DEX, maximum 20.\n\nOnce per turn, a Slashing hit reduces the target’s Speed by 10 ft. until your next turn starts. A Slashing Critical Hit gives the target Disadvantage on attacks until your next turn starts."
  },
  {
    "id": "speedy",
    "name": "Speedy",
    "category": "General",
    "minLevel": 4,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "DEX",
      "CON"
    ],
    "maxScore": 20,
    "requirements": [
      {
        "level": 4,
        "ability": [
          {
            "dex": 13
          }
        ]
      },
      {
        "level": 4,
        "ability": [
          {
            "con": 13
          }
        ]
      }
    ],
    "source": "PHB 2024",
    "page": 208,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Speedy?expansion=32231",
    "description": "Ability Score: +1 DEX or CON, maximum 20.\n\nSpeed increases by 10 ft. Dashing ignores extra movement costs from Difficult Terrain for the rest of that turn. Opportunity Attacks against you have Disadvantage."
  },
  {
    "id": "spell-sniper",
    "name": "Spell Sniper",
    "category": "General",
    "minLevel": 4,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "INT",
      "WIS",
      "CHA"
    ],
    "maxScore": 20,
    "requirements": [
      {
        "level": 4,
        "spellcasting2020": true
      }
    ],
    "source": "PHB 2024",
    "page": 208,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Spell%20Sniper?expansion=32231",
    "description": "Ability Score: +1 INT or WIS or CHA, maximum 20.\n\nSpell attacks ignore Half Cover and Three-Quarters Cover; nearby enemies do not impose Disadvantage on them. A spell requiring an attack roll with range at least 10 ft. may gain 60 ft. of range."
  },
  {
    "id": "tavern-brawler",
    "name": "Tavern Brawler",
    "category": "Origin",
    "minLevel": 1,
    "repeatable": false,
    "kind": "simple",
    "abilities": [],
    "maxScore": 20,
    "requirements": [],
    "source": "PHB 2024",
    "page": 202,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Tavern%20Brawler?expansion=32231",
    "description": "Unarmed Strike damage can be 1d4 + STR Bludgeoning, rerolling damage die results of 1 once. Gain improvised weapon proficiency. Once per turn during your Attack action, an Unarmed Strike hit may also push its target 5 ft."
  },
  {
    "id": "telekinetic",
    "name": "Telekinetic",
    "category": "General",
    "minLevel": 4,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "INT",
      "WIS",
      "CHA"
    ],
    "maxScore": 20,
    "requirements": [
      {
        "level": 4
      }
    ],
    "source": "PHB 2024",
    "page": 208,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Telekinetic?expansion=32231",
    "description": "Ability Score: +1 INT or WIS or CHA, maximum 20.\n\nLearn Mage Hand: no Verbal/Somatic components, optional Invisible hand, and +30 ft. to its range and maximum distance. Use the ability raised by this feat. Bonus Action: one visible creature within 30 ft. makes a STR save (DC 8 + that ability modifier + PB), moving 5 ft. toward or away from you on failure."
  },
  {
    "id": "telepathic",
    "name": "Telepathic",
    "category": "General",
    "minLevel": 4,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "INT",
      "WIS",
      "CHA"
    ],
    "maxScore": 20,
    "requirements": [
      {
        "level": 4
      }
    ],
    "source": "PHB 2024",
    "page": 208,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Telepathic?expansion=32231",
    "description": "Ability Score: +1 INT or WIS or CHA, maximum 20.\n\nSpeak telepathically in a known language to a visible creature within 60 ft. that understands it; this does not let it reply. Detect Thoughts is always prepared, with one component-free, slot-free cast per Long Rest; slots can also cast it. Use the ability raised by this feat."
  },
  {
    "id": "thrown-weapon-fighting",
    "name": "Thrown Weapon Fighting",
    "category": "Fighting Style",
    "minLevel": 1,
    "repeatable": false,
    "kind": "simple",
    "abilities": [],
    "maxScore": 20,
    "requirements": [
      {
        "feature": [
          "Fighting Style"
        ]
      }
    ],
    "source": "PHB 2024",
    "page": 210,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Thrown%20Weapon%20Fighting?expansion=32231",
    "description": "A ranged hit using a weapon with Thrown gains +2 damage."
  },
  {
    "id": "tough",
    "name": "Tough",
    "category": "Origin",
    "minLevel": 1,
    "repeatable": false,
    "kind": "simple",
    "abilities": [],
    "maxScore": 20,
    "requirements": [],
    "source": "PHB 2024",
    "page": 202,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Tough?expansion=32231",
    "description": "Gain +2 Max HP for every character level, including levels gained later."
  },
  {
    "id": "two-weapon-fighting",
    "name": "Two-Weapon Fighting",
    "category": "Fighting Style",
    "minLevel": 1,
    "repeatable": false,
    "kind": "simple",
    "abilities": [],
    "maxScore": 20,
    "requirements": [
      {
        "feature": [
          "Fighting Style"
        ]
      }
    ],
    "source": "PHB 2024",
    "page": 210,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Two-Weapon%20Fighting?expansion=32231",
    "description": "For the extra attack granted by Light, add the ability damage modifier if it has not already been added."
  },
  {
    "id": "unarmed-fighting",
    "name": "Unarmed Fighting",
    "category": "Fighting Style",
    "minLevel": 1,
    "repeatable": false,
    "kind": "simple",
    "abilities": [],
    "maxScore": 20,
    "requirements": [
      {
        "feature": [
          "Fighting Style"
        ]
      }
    ],
    "source": "PHB 2024",
    "page": 210,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Unarmed%20Fighting?expansion=32231",
    "description": "Unarmed Strike damage can be 1d6 + STR Bludgeoning, or 1d8 + STR while holding no weapon or Shield. At the start of your turn, deal 1d4 Bludgeoning to one creature Grappled by you."
  },
  {
    "id": "war-caster",
    "name": "War Caster",
    "category": "General",
    "minLevel": 4,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "INT",
      "WIS",
      "CHA"
    ],
    "maxScore": 20,
    "requirements": [
      {
        "level": 4,
        "spellcasting2020": true
      }
    ],
    "source": "PHB 2024",
    "page": 209,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:War%20Caster?expansion=32231",
    "description": "Ability Score: +1 INT or WIS or CHA, maximum 20.\n\nGain Advantage on CON saves to maintain Concentration. When a creature leaves your reach and provokes an Opportunity Attack, Reaction: cast a one-action spell targeting only that creature instead. You may perform Somatic components with weapons or Shields in your hands."
  },
  {
    "id": "weapon-master",
    "name": "Weapon Master",
    "category": "General",
    "minLevel": 4,
    "repeatable": false,
    "kind": "ability",
    "abilities": [
      "STR",
      "DEX"
    ],
    "maxScore": 20,
    "requirements": [
      {
        "level": 4
      }
    ],
    "source": "PHB 2024",
    "page": 209,
    "sourceURL": "https://roll20.net/compendium/dnd5e/Feats:Weapon%20Master?expansion=32231",
    "description": "Ability Score: +1 STR or DEX, maximum 20.\n\nChoose a Simple or Martial weapon you are proficient with and gain its Mastery Property. After a Long Rest you may switch the choice to another eligible weapon."
  }
];
