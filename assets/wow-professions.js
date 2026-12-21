(() => {
  "use strict";

  const PROFESSIONS = {
    leatherworking: {
      label: "Leatherworking",
      subtitle: "High-volume Mystic Armor Kits fund the 180–300 push while vendor-floored Nightscape gear caps downside risk.",
      hasVendMode: true,
      steps: [
        { from: 1,   to: 35,  name: "Light Armor Kit",           qty: 35, source: "Known",           sell: "AH or Vendor",       pat: 0,     vend: 15,   fCost: 74,    fAh: 22,    fSpd: 153 },
        { from: 35,  to: 80,  name: "Embossed Leather Gloves",   qty: 46, source: "Trainer (1.5s)",  sell: "AH or Vendor",       pat: 150,   vend: 120,  fCost: 242,   fAh: 223,   fSpd: 233 },
        { from: 80,  to: 125, name: "Forceful Medium Armor Kit", qty: 46, source: "Trainer / Quest", sell: "AH — High Volume",   pat: 500,   vend: 0,    fCost: 1204,  fAh: 1878,  fSpd: 243, keepAh: true },
        { from: 125, to: 150, name: "Cured Heavy Hide",          qty: 28, source: "Trainer (10s)",   sell: "AH — Instant Clear", pat: 1000,  vend: 250,  fCost: 2068,  fAh: 2516,  fSpd: 612, keepAh: true },
        { from: 150, to: 170, name: "Hillman's Leather Gloves",  qty: 24, source: "Trainer (5s)",    sell: "AH or Vendor",       pat: 500,   vend: 1040, fCost: 2696,  fAh: 1825,  fSpd: 44.2 },
        { from: 170, to: 175, name: "Barbaric Harness",          qty: 5,  source: "Trainer (20s)",   sell: "Keep 1 for Desolace, AH 4", pat: 2000, vend: 2738, fCost: 7419, fAh: 7772, fSpd: 12.0 },
        { from: 175, to: 180, name: "Thick Armor Kit",           qty: 5,  source: "Trainer (20s)",   sell: "AH (or keep for 185)", pat: 2000, vend: 1000, fCost: 3090, fAh: 2789, fSpd: 383 },
        { from: 180, to: 185, name: "Nightscape Headband",       qty: 5,  source: "Trainer (25s)",   sell: "AH (or Vendor)",     pat: 2500,  vend: 2922, fCost: 3685,  fAh: 4500,  fSpd: 157, note: "Only ~8s max vendor loss." },
        { from: 185, to: 205, name: "Mystic Thick Armor Kit",    qty: 20, source: "Desolace Quest (1× Barbaric Harness)", sell: "AH — Instant Clear", pat: 0, vend: 0, fCost: 4937, fAh: 12771, fSpd: 726, keepAh: true, note: "77% sell-through. 4.2 min total craft time." },
        { from: 205, to: 225, name: "Nightscape Pants",          qty: 20, source: "Trainer (40s)",   sell: "Vendor or AH",       pat: 4000,  vend: 8708, fCost: 9518,  fAh: 10000, fSpd: 90, note: "91% vendor recovery." },
        { from: 225, to: 235, name: "Rugged Armor Kit",          qty: 10, source: "Trainer (35s)",   sell: "Keep → Feeds 235–255", reuseNext: true, pat: 3500, vend: 1000, fCost: 7250, fAh: 6726, fSpd: 300 },
        { from: 235, to: 255, name: "Mystic Rugged Armor Kit",   qty: 20, source: "Vendor: Daniel Stitchsong, Redridge (10.1, 72.6)", sell: "AH — Fast Clear", pat: 10000, vend: 0, fCost: 87049, fAh: 113701, fSpd: 272, keepAh: true, creditFrom: { name: "Rugged Armor Kit", qty: 10 } },
        { from: 255, to: 275, name: "Runic Leather Bracers",     qty: 21, source: "AH Pattern (~61s)", sell: "Drip-list 3–4/day", pat: 6100,  vend: 7656, fCost: 18477, fAh: 20140, fSpd: 14.3 },
        { from: 275, to: 300, name: "Wicked Leather Belt",       qty: 26, source: "AH Pattern (~2g 70s)", sell: "Drip-list 2–3/day", pat: 27000, vend: 9901, fCost: 32146, fAh: 29772, fSpd: 10.1, note: "Swap to Blue Suede Hat at 280 if Sewing Machine is up." },
      ],
      goldMakers: [
        { name: "Mystic Thick Armor Kit", skill: 185, castSec: 12.5, fProf: 7195, fSpd: 726, fSt: 77 },
        { name: "Mystic Rugged Armor Kit", skill: 235, castSec: 12.5, fProf: 20966, fSpd: 272, fSt: 59 },
        { name: "Wild Leather Armor Kit", skill: 300, castSec: 3.0, extra: "BoP pattern", fProf: 183052, fSpd: 266, fSt: 95 },
        { name: "Sewing Machine", skill: 300, castSec: 10.0, fProf: 7906, fSpd: 104, fSt: 59 },
      ],
      notes: [
        "<strong>LIFO Commodity Queue:</strong> Match lowest buyout on Armor Kits — 1c undercutting is unnecessary.",
        "<strong>280–300 Bonus Swap (Blue Suede Hat):</strong> Profitable at 17.5/day, requires a placed Sewing Machine (300 LW to deploy) + Winterfall drop pattern.",
        "<strong class='c-err'>Skip Winter Boots (285):</strong> Cosmetic holiday craft — lacks standard skill-up progression to 300.",
      ],
    },

    engineering: {
      label: "Engineering",
      subtitle: "Virtually free 1–300: stackable ammo, dynamite, and engineering parts clear in <20% of a single day's AH volume.",
      steps: [
        { from: 1,   to: 30,  name: "Rough Dynamite",             qty: 29, source: "Known",           sell: "AH (2×/craft)",      pat: 0,     vend: 60,   fCost: 39,   fAh: 176,  fSpd: 2345, countAvg: 2, keepAh: true },
        { from: 30,  to: 50,  name: "Handful of Copper Bolts",    qty: 21, source: "Trainer (1s)",    sell: "AH (or keep)",       pat: 100,   vend: 12,   fCost: 149,  fAh: 212,  fSpd: 608, keepAh: true },
        { from: 50,  to: 65,  name: "Copper Tube",                qty: 15, source: "Trainer (1.5s)",  sell: "AH",                 pat: 150,   vend: 50,   fCost: 398,  fAh: 223,  fSpd: 369, keepAh: true },
        { from: 65,  to: 75,  name: "Copper Modulator",           qty: 10, source: "Trainer (2s)",    sell: "AH",                 pat: 200,   vend: 50,   fCost: 501,  fAh: 637,  fSpd: 352, keepAh: true },
        { from: 75,  to: 105, name: "Crafted Heavy Shot",         qty: 30, source: "Trainer (2.5s)",  sell: "AH (200×/craft)",    pat: 250,   vend: 0,    fCost: 298,  fAh: 600,  fSpd: 30345, countAvg: 200, keepAh: true },
        { from: 105, to: 125, name: "Flying Tiger Goggles",       qty: 20, source: "Trainer (4s)",    sell: "Vendor or AH",       pat: 400,   vend: 312,  fCost: 848,  fAh: 844,  fSpd: 13.3 },
        { from: 125, to: 150, name: "Crafted Solid Shot",         qty: 25, source: "Trainer (5s)",    sell: "AH (200×/craft)",    pat: 500,   vend: 0,    fCost: 599,  fAh: 1600, fSpd: 28290, countAvg: 200, keepAh: true },
        { from: 150, to: 160, name: "Aquadynamic Fish Attractor", qty: 10, source: "Trainer (5s)",    sell: "AH (3×/craft)",      pat: 500,   vend: 186,  fCost: 703,  fAh: 1296, fSpd: 1131, countAvg: 3, keepAh: true },
        { from: 160, to: 175, name: "Iron Strut",                 qty: 15, source: "Trainer (6s)",    sell: "AH",                 pat: 600,   vend: 400,  fCost: 874,  fAh: 1234, fSpd: 1173, keepAh: true },
        { from: 175, to: 200, name: "Iron Grenade",               qty: 26, source: "Trainer (9s)",    sell: "AH (1–5×/craft)",    pat: 900,   vend: 375,  fCost: 1004, fAh: 2418, fSpd: 984, countAvg: 3, keepAh: true },
        { from: 200, to: 220, name: "Unstable Trigger",           qty: 20, source: "Trainer (12s)",   sell: "AH",                 pat: 1200,  vend: 1000, fCost: 2308, fAh: 3360, fSpd: 431, keepAh: true },
        { from: 220, to: 240, name: "Catseye Ultra Goggles",      qty: 20, source: "AH (~16s)",       sell: "Drip-list / Vendor", pat: 1600,  vend: 4398, fCost: 7308, fAh: 9371, fSpd: 13.1 },
        { from: 240, to: 250, name: "Hi-Explosive Bomb",          qty: 10, source: "Trainer (25s)",   sell: "AH (4×/craft)",      pat: 2500,  vend: 3000, fCost: 8856, fAh: 9336, fSpd: 458, countAvg: 4, keepAh: true },
        { from: 250, to: 260, name: "Dense Blasting Powder",      qty: 14, source: "Trainer (30s)",   sell: "AH",                 pat: 3000,  vend: 250,  fCost: 1168, fAh: 1557, fSpd: 869, keepAh: true },
        { from: 260, to: 285, name: "Thorium Widget",             qty: 26, source: "AH (~3g 50s)",    sell: "AH",                 pat: 35000, vend: 2500, fCost: 7095, fAh: 6766, fSpd: 382, keepAh: true },
        { from: 285, to: 300, name: "Thorium Shells",             qty: 15, source: "AH (~7g 99s)",    sell: "AH (200×/craft)",    pat: 79900, vend: 2000, fCost: 5548, fAh: 7600, fSpd: 83751, countAvg: 200, keepAh: true },
      ],
      goldMakers: [
        { name: "Swiftfeather Arrow", skill: 300, fProf: 42700, fSpd: 42866, fSt: 72 },
        { name: "Swiftstrike Shot", skill: 300, fProf: 58200, fSpd: 2375, fSt: 53 },
        { name: "Ultrasafe Rechargeable Battery", skill: 300, fProf: 60900, fSpd: 17.3, fSt: 66 },
        { name: "Anarchist's Workbench", skill: 300, fProf: 10100, fSpd: 78.5, fSt: 52 },
      ],
      notes: [
        "<strong>Ammo &amp; Parts Are Commodities:</strong> Match lowest AH price on Heavy/Solid Shot, Thorium Shells, and Thorium Widgets — LIFO queue clears them fast.",
        "<strong>Goggles Brackets (105–125 &amp; 220–240):</strong> Catseye Ultra Goggles has a 44s vendor floor — drip-list 2–3/day or vendor.",
      ],
    },

    blacksmithing: {
      label: "Blacksmithing",
      subtitle: "Save 300g+ over straight-vendoring: profit from 1–275 on Stones, Rods & Shield Spikes, then vendor 275–300 Radiant gear.",
      steps: [
        { from: 1,   to: 25,  name: "Rough Sharpening Stone",  qty: 26, source: "Known",           sell: "AH",           pat: 0,     vend: 3,     fCost: 12,    fAh: 23,    fSpd: 370, keepAh: true },
        { from: 25,  to: 40,  name: "Rough Grinding Stone",    qty: 15, source: "Trainer (1s)",    sell: "AH (or keep)", pat: 100,   vend: 10,    fCost: 24,    fAh: 13,    fSpd: 796, keepAh: true },
        { from: 40,  to: 50,  name: "Coarse Sharpening Stone", qty: 10, source: "Trainer (2s)",    sell: "AH",           pat: 200,   vend: 10,    fCost: 165,   fAh: 291,   fSpd: 188, keepAh: true },
        { from: 50,  to: 75,  name: "Coarse Grinding Stone",   qty: 25, source: "Trainer (2s)",    sell: "AH",           pat: 200,   vend: 10,    fCost: 330,   fAh: 553,   fSpd: 617, keepAh: true },
        { from: 75,  to: 80,  name: "Silver Rod",              qty: 5,  source: "Trainer (1s)",    sell: "AH",           pat: 100,   vend: 125,   fCost: 1022,  fAh: 1660,  fSpd: 83, keepAh: true },
        { from: 80,  to: 85,  name: "Rough Bronze Leggings",   qty: 5,  source: "Trainer (3s)",    sell: "Vendor or AH", pat: 300,   vend: 400,   fCost: 1476,  fAh: 741,   fSpd: 105 },
        { from: 85,  to: 100, name: "Rough Bronze Shoulders",  qty: 15, source: "Trainer (4s)",    sell: "AH",           pat: 400,   vend: 532,   fCost: 1953,  fAh: 1978,  fSpd: 30.3 },
        { from: 100, to: 110, name: "Heavy Sharpening Stone",  qty: 16, source: "Trainer (10s)",   sell: "AH",           pat: 1000,  vend: 40,    fCost: 353,   fAh: 387,   fSpd: 471, keepAh: true },
        { from: 110, to: 125, name: "Rough Bronze Shoulders",  qty: 21, source: "Learned",         sell: "AH",           pat: 0,     vend: 532,   fCost: 1953,  fAh: 1978,  fSpd: 30.3 },
        { from: 125, to: 140, name: "Golden Rod",              qty: 15, source: "Trainer (10s)",   sell: "AH",           pat: 1000,  vend: 500,   fCost: 2217,  fAh: 5267,  fSpd: 94.4, keepAh: true },
        { from: 140, to: 165, name: "Iron Shield Spike",       qty: 27, source: "AH Plans (~99s)", sell: "AH",           pat: 9900,  vend: 250,   fCost: 3942,  fAh: 5930,  fSpd: 40.2, keepAh: true },
        { from: 165, to: 175, name: "Green Iron Bracers",      qty: 11, source: "Trainer (10s)",   sell: "AH or Vendor", pat: 1000,  vend: 1106,  fCost: 2722,  fAh: 1856,  fSpd: 92.7 },
        { from: 175, to: 185, name: "Solid Sharpening Stone",  qty: 30, source: "Trainer (25s)",   sell: "AH",           pat: 2500,  vend: 40,    fCost: 213,   fAh: 425,   fSpd: 2041, keepAh: true },
        { from: 185, to: 195, name: "Truesilver Rod",          qty: 11, source: "Trainer (25s)",   sell: "AH",           pat: 2500,  vend: 1000,  fCost: 3439,  fAh: 7505,  fSpd: 60.2, keepAh: true },
        { from: 195, to: 215, name: "Mithril Shield Spike",    qty: 20, source: "AH Plans*",       sell: "AH",           pat: 20000, vend: 250,   fCost: 13735, fAh: 24200, fSpd: 44.8, keepAh: true },
        { from: 215, to: 225, name: "Dazzling Mithril Rapier", qty: 10, source: "AH Plans (~1g)",  sell: "AH or Vendor", pat: 9995,  vend: 14600, fCost: 25970, fAh: 28800, fSpd: 28.4 },
        { from: 225, to: 235, name: "Dense Sharpening Stone",  qty: 17, source: "Trainer (1g)",    sell: "AH",           pat: 10000, vend: 75,    fCost: 584,   fAh: 918,   fSpd: 4652, keepAh: true },
        { from: 235, to: 250, name: "Dazzling Mithril Rapier", qty: 18, source: "Learned",         sell: "AH or Vendor", pat: 0,     vend: 14600, fCost: 25970, fAh: 28800, fSpd: 28.4 },
        { from: 250, to: 275, name: "Thorium Shield Spike",    qty: 25, source: "AH Plans*",       sell: "AH",           pat: 50000, vend: 500,   fCost: 55644, fAh: 71500, fSpd: 68.9, keepAh: true },
        { from: 275, to: 288, name: "Radiant Boots",           qty: 14, source: "AH Plans (~95s)", sell: "Just Vendor",  alwaysVend: true, pat: 9500, vend: 16400, fCost: 65700, fAh: 25400, fSpd: 2.2 },
        { from: 288, to: 300, name: "Radiant Leggings",        qty: 12, source: "AH Plans (~1g)",  sell: "Just Vendor",  alwaysVend: true, pat: 10000, vend: 25000, fCost: 78800, fAh: 45300, fSpd: 0.7 },
      ],
      goldMakers: [
        { name: "Elemental Sharpening Stone", skill: 300, fProf: 36000, fSpd: 124, fSt: 86 },
        { name: "Master Forge", skill: 300, fProf: 33600, fSpd: 73, fSt: 40 },
        { name: "Arcanite Rod", skill: 250, fProf: 122700, fSpd: 22.3, fSt: 56 },
        { name: "Ironwood Blade", skill: 300, extra: "High capital", fProf: 1589700, fSpd: 5.8, fSt: 63 },
      ],
      notes: [
        "<strong>If Mithril Shield Spike plans &gt;25g:</strong> Swap 195–215 to <strong>Mithril Coif</strong> (Trainer, 205–225).",
        "<strong>If Thorium Shield Spike plans &gt;25g:</strong> Swap 250–275 to <strong>Ebon Shiv</strong> (1g vendor pattern, 2g 48s vendor floor).",
        "<strong class='c-err'>Don't AH Radiant Boots / Leggings (275–300):</strong> Server only buys 0.7–2.2/day. Vendor immediately.",
      ],
    },

    alchemy: {
      label: "Alchemy",
      subtitle: "Cheapest profession in WoW Forever (~10g net AH / ~23g straight vendor) with massive daily consumable turnover.",
      steps: [
        { from: 1,   to: 11,  name: "Elixir of Minor Force",                 qty: 10, source: "Known",          sell: "AH — Instant Clear", pat: 0,     vend: 10,  fCost: 24,   fAh: 139,  fSpd: 886, keepAh: true },
        { from: 11,  to: 72,  name: "Elixir of Minor Defense",               qty: 66, source: "Known",          sell: "Vendor or AH",       pat: 0,     vend: 10,  fCost: 74,   fAh: 10,   fSpd: 721 },
        { from: 72,  to: 102, name: "Lesser Discolored Healing Potion",      qty: 35, source: "Trainer (1s)",   sell: "AH or Vendor",       pat: 100,   vend: 25,  fCost: 168,  fAh: 171,  fSpd: 11.7 },
        { from: 102, to: 110, name: "Elixir of Wisdom",                      qty: 8,  source: "Trainer (5s)",   sell: "AH",                 pat: 500,   vend: 25,  fCost: 256,  fAh: 115,  fSpd: 533, keepAh: true },
        { from: 110, to: 155, name: "Discolored Healing Potion",             qty: 52, source: "Trainer (5s)",   sell: "AH — Profitable",    pat: 500,   vend: 50,  fCost: 194,  fAh: 482,  fSpd: 98.5, keepAh: true },
        { from: 155, to: 198, name: "Greater Discolored Healing Potion",     qty: 54, source: "Trainer (15s)",  sell: "AH — Profitable",    pat: 1500,  vend: 125, fCost: 343,  fAh: 1090, fSpd: 172, keepAh: true },
        { from: 198, to: 240, name: "Draught of Detect Lesser Invisibility", qty: 55, source: "AH (~8s)",       sell: "Vendor or AH",       pat: 799,   vend: 125, fCost: 1172, fAh: 881,  fSpd: 28.2 },
        { from: 240, to: 265, name: "Elixir of Greater Agility",             qty: 26, source: "Trainer (1g 20s)", sell: "AH — Instant Clear", pat: 12000, vend: 250, fCost: 2591, fAh: 2779, fSpd: 808, keepAh: true },
        { from: 265, to: 300, name: "Elixir of Greater Defense",             qty: 42, source: "AH (~2g 80s)",   sell: "AH — Instant Clear", pat: 28000, vend: 250, fCost: 2200, fAh: 1751, fSpd: 769, keepAh: true },
      ],
      goldMakers: [
        { name: "Transmute: Arcanite", skill: 275, extra: "Cooldown", fProf: 122900, fSpd: 293, fSt: 63 },
        { name: "Flask of Natural Aggression", skill: 300, fProf: 63400, fSpd: 124, fSt: 48 },
        { name: "Flask of Distilled Wisdom", skill: 300, fProf: 35300, fSpd: 263, fSt: 44 },
        { name: "Flask of the Titans", skill: 300, fProf: 33300, fSpd: 314, fSt: 51 },
      ],
      notes: [
        "<strong>All Potions/Elixirs Are LIFO Commodities:</strong> Match lowest buyout — 500–800+ units clear daily on Elixir of Greater Agility & Defense.",
        "<strong>Start Transmuting at 275:</strong> Transmute: Arcanite is free passive profit every cooldown.",
      ],
    },

    tailoring: {
      label: "Tailoring",
      subtitle: "Bolts and bags make 1–230 cheap and fast; Mooncloth cooldowns and herb/reagent bags drive endgame gold.",
      steps: [
        { from: 1,   to: 35,  name: "Linen Bag",                qty: 34, source: "Known",           sell: "AH or Vendor",       pat: 0,     vend: 100,  fCost: 192,   fAh: 244,   fSpd: 55.2 },
        { from: 35,  to: 55,  name: "Brown Linen Vest",         qty: 20, source: "Trainer (50c)",   sell: "Vendor or AH",       pat: 50,    vend: 50,   fCost: 64,    fAh: 209,   fSpd: 10.9 },
        { from: 55,  to: 66,  name: "Reinforced Linen Cape",    qty: 12, source: "Trainer (2s)",    sell: "AH or Vendor",       pat: 200,   vend: 150,  fCost: 138,   fAh: 280,   fSpd: 32.0 },
        { from: 66,  to: 100, name: "Red Linen Bag",            qty: 52, source: "AH (~1s)",        sell: "AH — Fast Clear",    pat: 98,    vend: 200,  fCost: 366,   fAh: 533,   fSpd: 175, keepAh: true },
        { from: 100, to: 120, name: "Bolt of Silk Cloth",       qty: 26, source: "Trainer (5s)",    sell: "AH — Instant Clear", pat: 500,   vend: 150,  fCost: 856,   fAh: 1139,  fSpd: 1707, keepAh: true },
        { from: 120, to: 135, name: "Azure Silk Hood",          qty: 15, source: "Trainer (6s)",    sell: "AH — Fast Clear",    pat: 600,   vend: 1050, fCost: 1912,  fAh: 2151,  fSpd: 142 },
        { from: 135, to: 185, name: "Azure Silk Cloak",         qty: 62, source: "Vendor (15s)",    sell: "Vendor (high floor)",pat: 1500,  vend: 1650, fCost: 2868,  fAh: 2975,  fSpd: 5.0 },
        { from: 185, to: 205, name: "Black Mageweave Leggings", qty: 34, source: "Trainer (40s)",   sell: "Vendor or AH",       pat: 4000,  vend: 4800, fCost: 7096,  fAh: 6152,  fSpd: 7.6 },
        { from: 205, to: 215, name: "Bolt of Runecloth",        qty: 12, source: "Trainer (1g)",    sell: "AH — Instant Clear", pat: 10000, vend: 400,  fCost: 2625,  fAh: 3209,  fSpd: 2203, keepAh: true },
        { from: 215, to: 235, name: "Runecloth Reagent Bag",    qty: 22, source: "Trainer / Vendor",sell: "AH — Fast Clear",    pat: 10000, vend: 2000, fCost: 14500, fAh: 20500, fSpd: 208, keepAh: true },
        { from: 235, to: 260, name: "Brightcloth Robe",         qty: 35, source: "AH (~50s)",       sell: "Just Vendor",        alwaysVend: true, pat: 5000, vend: 12500, fCost: 21200, fAh: 18400, fSpd: 0.4 },
        { from: 260, to: 300, name: "Runecloth Reagent Bag",    qty: 55, source: "Learned",         sell: "AH — Fast Clear",    pat: 0,     vend: 2000, fCost: 14500, fAh: 20500, fSpd: 208, keepAh: true, note: "Or craft Cenarion Herb Bags / Mooncloth Bags if patterns owned." },
      ],
      goldMakers: [
        { name: "Mooncloth", skill: 230, extra: "Cooldown", fProf: 357000, fSpd: 155, fSt: 60 },
        { name: "Cenarion Herb Bag", skill: 230, fProf: 47500, fSpd: 38.3, fSt: 53 },
        { name: "Mooncloth Bag", skill: 255, fProf: 32600, fSpd: 29.9, fSt: 37 },
        { name: "Runecloth Reagent Bag", skill: 215, fProf: 5389, fSpd: 208, fSt: 41 },
      ],
      notes: [
        "<strong>Mooncloth at 230+:</strong> Huge passive profit per cooldown (155 sold/day, 60% sell-through).",
        "<strong>Avoid 55g Wizardweave Robe Pattern:</strong> High-volume bags (Runecloth Reagent Bag, Cenarion Herb Bag) avoid dead-market cloth armor.",
      ],
    },

    enchanting: {
      label: "Enchanting",
      subtitle: "Wands and Mana/Wizard Oils make 1–300 near break-even (or profitable!), while Enchanted Leather & Thorium print daily volume.",
      steps: [
        { from: 1,   to: 22,  name: "Enchant Bracer - Inferior Stamina", qty: 22, source: "Known",          sell: "Self-enchant",       pat: 0,     vend: 0,    fCost: 45,   fAh: 0,    fSpd: 0 },
        { from: 22,  to: 86,  name: "Lesser Magic Wand",                 qty: 66, source: "Trainer (50c)",  sell: "AH — Fast Clear",    pat: 50,    vend: 152,  fCost: 247,  fAh: 291,  fSpd: 112 },
        { from: 86,  to: 130, name: "Greater Magic Wand",                qty: 51, source: "Trainer (2s)",   sell: "AH or Vendor",       pat: 200,   vend: 280,  fCost: 456,  fAh: 382,  fSpd: 74.1 },
        { from: 130, to: 160, name: "Enchant Bracer - Lesser Stamina",   qty: 30, source: "Trainer (15s)",  sell: "Self-enchant",       pat: 1500,  vend: 0,    fCost: 420,  fAh: 0,    fSpd: 0 },
        { from: 160, to: 200, name: "Enchant Boots - Lesser Agility",    qty: 47, source: "Trainer (28s)",  sell: "Self-enchant",       pat: 2800,  vend: 0,    fCost: 650,  fAh: 0,    fSpd: 0 },
        { from: 200, to: 215, name: "Lesser Wizard Oil",                 qty: 15, source: "Vendor (40s)",   sell: "AH — Fast Clear",    pat: 4000,  vend: 250,  fCost: 1825, fAh: 1630, fSpd: 136, keepAh: true },
        { from: 215, to: 250, name: "Enchant Gloves - Agility",          qty: 45, source: "Trainer (44s)",  sell: "Self-enchant",       pat: 4400,  vend: 0,    fCost: 1100, fAh: 0,    fSpd: 0 },
        { from: 250, to: 275, name: "Lesser Mana Oil",                   qty: 28, source: "Vendor (1g)",    sell: "AH — Profitable",    pat: 10000, vend: 500,  fCost: 4333, fAh: 4833, fSpd: 209, keepAh: true },
        { from: 275, to: 300, name: "Wizard Oil",                        qty: 36, source: "Vendor (2g)",    sell: "AH — Profitable",    pat: 20000, vend: 750,  fCost: 13700,fAh: 15000,fSpd: 231, keepAh: true },
      ],
      goldMakers: [
        { name: "Enchanted Leather", skill: 250, fProf: 1676, fSpd: 1335, fSt: 44 },
        { name: "Enchanted Thorium", skill: 250, fProf: 2979, fSpd: 528, fSt: 44 },
        { name: "Wizard Oil", skill: 275, fProf: 492, fSpd: 231, fSt: 39 },
        { name: "Lesser Mana Oil", skill: 250, fProf: 258, fSpd: 209, fSt: 45 },
      ],
      notes: [
        "<strong>Oils Pay for 250–300:</strong> Lesser Mana Oil (209/day) and Wizard Oil (231/day) are both vendor formulas that sell profitably on the AH.",
        "<strong>250+ Bulk Gold:</strong> Enchanted Leather (1,335/day) and Enchanted Thorium (528/day) are effortless LIFO commodities.",
      ],
    },
  };

  const els = {
    tabs: document.getElementById("prof-tabs"),
    title: document.getElementById("prof-title"),
    sub: document.getElementById("prof-sub"),
    liveUpdated: document.getElementById("live-updated"),
    skillInput: document.getElementById("skill-input"),
    hideDone: document.getElementById("hide-done"),
    modeWrap: document.getElementById("mode-wrap"),
    modeAh: document.getElementById("mode-ah"),
    modeVend: document.getElementById("mode-vend"),
    kpiNet: document.getElementById("kpi-net"),
    kpiNetSub: document.getElementById("kpi-net-sub"),
    kpiVend: document.getElementById("kpi-vend"),
    kpiVendSub: document.getElementById("kpi-vend-sub"),
    kpiCrafts: document.getElementById("kpi-crafts"),
    kpiCraftsSub: document.getElementById("kpi-crafts-sub"),
    kpiProg: document.getElementById("kpi-prog"),
    steps: document.getElementById("steps"),
    goldList: document.getElementById("gold-list"),
    notesList: document.getElementById("notes-list"),
    resetBtn: document.getElementById("reset-checks"),
    heroWatermark: document.getElementById("hero-watermark"),
    bgWatermark: document.getElementById("bg-watermark"),
  };

  let liveData = null;
  let activeProf = localStorage.getItem("wowForever.activeProf") || "leatherworking";
  if (!PROFESSIONS[activeProf]) activeProf = "leatherworking";
  if (location.hash && PROFESSIONS[location.hash.slice(1)]) activeProf = location.hash.slice(1);

  let sellMode = "ah";
  let hideCompleted = false;

  // Theme handling (3 themes: slate [default], mocha, latte)
  function applyTheme(t) {
    const valid = ["slate", "mocha", "latte"].includes(t) ? t : "slate";
    document.documentElement.setAttribute("data-theme", valid);
    localStorage.setItem("wowForever.theme", valid);
    document.querySelectorAll(".theme-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.theme === valid);
    });
  }
  document.querySelectorAll(".theme-btn").forEach((b) => {
    b.addEventListener("click", () => applyTheme(b.dataset.theme));
  });
  applyTheme(localStorage.getItem("wowForever.theme") || "slate");

  function getSkill(prof) {
    const v = parseInt(localStorage.getItem(`wowForever.skill.${prof}`) || "1", 10);
    return Number.isNaN(v) ? 1 : Math.max(1, Math.min(300, v));
  }
  function setSkill(prof, val) {
    const clamped = Math.max(1, Math.min(300, parseInt(val, 10) || 1));
    localStorage.setItem(`wowForever.skill.${prof}`, String(clamped));
    els.skillInput.value = String(clamped);
  }
  function getManualDone(prof) {
    return new Set(JSON.parse(localStorage.getItem(`wowForever.done.${prof}`) || "[]"));
  }
  function saveManualDone(prof, set) {
    localStorage.setItem(`wowForever.done.${prof}`, JSON.stringify([...set]));
  }

  function fmtGold(copper, signed = false) {
    if (copper === null || copper === undefined || Number.isNaN(copper)) return "N/A";
    const neg = copper < 0;
    const sign = neg ? "−" : signed && copper > 0 ? "+" : "";
    const abs = Math.abs(Math.round(copper));
    const g = Math.floor(abs / 10000);
    const s = Math.floor((abs % 10000) / 100);
    const c = abs % 100;
    if (g >= 100) return `${sign}${g.toLocaleString()}g`;
    if (g > 0) return `${sign}${g}g ${String(s).padStart(2, "0")}s`;
    if (s > 0) return `${sign}${s}s ${String(c).padStart(2, "0")}c`;
    return `${sign}${c}c`;
  }

  function fmtRate(spd) {
    if (!spd) return "0/d";
    if (spd >= 10000) return `${(spd / 1000).toFixed(1)}k/d`;
    if (spd >= 1000) return `${Math.round(spd).toLocaleString()}/d`;
    return spd >= 100 ? `${Math.round(spd)}/d` : `${spd.toFixed(1)}/d`;
  }

  function fmtUpdated(iso) {
    if (!iso) return "Cached baseline";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "Cached baseline";
    const mins = Math.round((Date.now() - d.getTime()) / 60000);
    const rel = mins < 2 ? "just now" : mins < 60 ? `${mins}m ago` : mins < 1440 ? `${Math.round(mins / 60)}h ago` : `${Math.round(mins / 1440)}d ago`;
    return `Live prices: ${d.toLocaleDateString(undefined, { month: "short", day: "numeric" })} ${d.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })} (${rel})`;
  }

  function getRecipe(prof, name) {
    return (liveData && liveData.professions && liveData.professions[prof] && liveData.professions[prof].recipes && liveData.professions[prof].recipes[name]) || null;
  }

  function renderTabs() {
    els.tabs.textContent = "";
    for (const [key, cfg] of Object.entries(PROFESSIONS)) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `prof-tab${key === activeProf ? " active" : ""}`;
      const ico = document.createElement("img");
      ico.className = "tab-icon";
      ico.src = `../assets/icons/${key}.svg`;
      ico.alt = "";
      ico.setAttribute("aria-hidden", "true");
      btn.append(ico, document.createTextNode(cfg.label));
      btn.addEventListener("click", () => {
        activeProf = key;
        localStorage.setItem("wowForever.activeProf", key);
        history.replaceState(null, "", `#${key}`);
        sellMode = "ah";
        renderAll();
      });
      els.tabs.appendChild(btn);
    }
  }

  function renderAll() {
    renderTabs();
    const cfg = PROFESSIONS[activeProf];
    const currentSkill = getSkill(activeProf);
    const manualDone = getManualDone(activeProf);

    const iconSrc = `../assets/icons/${activeProf}.svg`;
    if (els.heroWatermark) els.heroWatermark.src = iconSrc;
    if (els.bgWatermark) els.bgWatermark.src = iconSrc;

    els.title.textContent = `${cfg.label} 1 → 300 Leveling & Gold Guide`;
    els.sub.textContent = cfg.subtitle;
    els.skillInput.value = String(currentSkill);
    els.modeWrap.hidden = false;
    els.modeAh.classList.toggle("active", sellMode === "ah");
    els.modeVend.classList.toggle("active", sellMode === "vend");

    // Vendor baseline KPI
    const vb = liveData && liveData.professions && liveData.professions[activeProf] && liveData.professions[activeProf].vendorBaseline;
    if (vb && vb.afterVendor != null) {
      els.kpiVend.textContent = fmtGold(-vb.afterVendor);
      const back = (vb.cost || 0) - vb.afterVendor;
      els.kpiVendSub.textContent = `Full 1–300: ${fmtGold(vb.cost)} upfront, ${fmtGold(back)} vendor back`;
    } else {
      els.kpiVend.textContent = "—";
      els.kpiVendSub.textContent = "Full 1–300 straight-vendor baseline";
    }

    // Compute remaining steps & totals (strictly fresh from current skill / unchecked steps — starts at 0)
    let remainingNet = 0;
    let remainingCrafts = 0;
    let totalCraftsAll = 0;
    let doneCount = 0;
    let needsArtisanTrain = false;
    const activeReusePool = new Map();

    els.steps.textContent = "";

    cfg.steps.forEach((s, idx) => {
      totalCraftsAll += s.qty;
      const autoDone = currentSkill >= s.to;
      const isDone = autoDone || manualDone.has(idx);
      if (isDone) doneCount++;

      // Proportional scaling if currentSkill is mid-bracket
      let fraction = 1;
      let isPartial = false;
      if (!isDone && currentSkill > s.from && currentSkill < s.to) {
        fraction = (s.to - currentSkill) / (s.to - s.from);
        isPartial = true;
      }
      const remQty = isDone ? 0 : Math.max(1, Math.ceil(s.qty * fraction));

      if (!isDone && currentSkill < 200 && s.to > 200) {
        needsArtisanTrain = true;
      }
      if (!isDone && s.reuseNext) {
        activeReusePool.set(s.name, (activeReusePool.get(s.name) || 0) + remQty);
      }

      const r = getRecipe(activeProf, s.name);
      const unitCost = r && r.cost != null ? r.cost : s.fCost;
      const ahVal = r && r.value != null ? r.value : s.fAh;
      const spd = r ? r.spd : s.fSpd;
      const countAvg = r ? r.countAvg : (s.countAvg || 1);
      const vendVal = s.vend || 0;
      const patCost = s.pat || 0;

      const qtyForCalc = isDone ? s.qty : remQty;
      let matTotal = unitCost * qtyForCalc;
      // Only credit reused intermediates if that earlier step is actually in the user's remaining run
      if (!isDone && s.creditFrom) {
        const avail = activeReusePool.get(s.creditFrom.name) || 0;
        const cr = getRecipe(activeProf, s.creditFrom.name);
        if (avail > 0 && cr && cr.value != null) {
          matTotal -= cr.value * Math.min(avail, s.creditFrom.qty, qtyForCalc);
        }
      }

      const useVendor = s.alwaysVend || (sellMode === "vend" && !s.keepAh);
      let stepNet = 0;
      if (s.reuseNext) {
        stepNet = -matTotal - patCost;
      } else if (useVendor) {
        stepNet = vendVal * qtyForCalc - matTotal - patCost;
      } else {
        stepNet = ahVal * 0.95 * qtyForCalc - matTotal - patCost;
      }

      if (!isDone) {
        remainingNet += stepNet;
        remainingCrafts += remQty;
      }

      if (hideCompleted && isDone) return;

      const mktPct = spd > 0 ? Math.round(((qtyForCalc * countAvg) / spd) * 1000) / 10 : 0;
      const fillClass = mktPct <= 25 ? "bg-ok" : mktPct <= 80 ? "bg-pri" : mktPct > 400 ? "bg-err" : "bg-warn";

      const el = document.createElement("div");
      el.className = "step" + (isDone ? " done" : "");
      el.addEventListener("click", () => {
        if (autoDone) return; // Controlled by skill input
        const nextSet = getManualDone(activeProf);
        if (nextSet.has(idx)) nextSet.delete(idx);
        else nextSet.add(idx);
        saveManualDone(activeProf, nextSet);
        renderAll();
      });

      const top = document.createElement("div");
      top.className = "step-top";
      const left = document.createElement("div");
      left.className = "step-left";

      const chk = document.createElement("div");
      chk.className = "check";
      chk.textContent = isDone ? "✓" : String(idx + 1);

      const info = document.createElement("div");
      const titleRow = document.createElement("div");
      titleRow.className = "title-row";

      const rangePill = document.createElement("span");
      rangePill.className = "range-pill";
      rangePill.textContent = `${isPartial ? currentSkill : s.from} → ${s.to}`;

      const nameEl = document.createElement("span");
      nameEl.className = "step-name";
      nameEl.textContent = s.name;

      const qtyEl = document.createElement("span");
      qtyEl.className = "qty";
      qtyEl.textContent = `×${qtyForCalc}`;

      titleRow.append(rangePill, nameEl, qtyEl);

      if (isPartial) {
        const pp = document.createElement("span");
        pp.className = "partial-pill";
        pp.textContent = "In progress";
        titleRow.append(pp);
      }

      // Compact Action Badge + Dynamic Vendor-vs-AH Tooltip
      const breakevenAh = vendVal > 0 ? Math.ceil(vendVal / 0.95) : 0;
      let actLabel = "AH";
      let actClass = "act-ah";
      let tipText = "";

      if (s.reuseNext) {
        actLabel = "Keep → Next";
        actClass = "act-keep";
        tipText = `Don't sell these — save all ${qtyForCalc} to craft the next bracket.`;
      } else if (ahVal === 0 && vendVal === 0) {
        actLabel = "Self-Enchant";
        actClass = "act-self";
        tipText = "Applied directly to your own gear for skill-ups (no tradeable item).";
      } else if (useVendor || mktPct > 300 || (vendVal > 0 && ahVal * 0.95 <= vendVal)) {
        actLabel = "Vendor";
        actClass = "act-vend";
        tipText = mktPct > 300
          ? `Too slow for AH (${qtyForCalc} crafts = ${mktPct}% of 1d volume, ${fmtRate(spd)}). Vendor immediately for ${fmtGold(vendVal)} each instead of paying deposit fees.`
          : `Vendor pays ${fmtGold(vendVal)} vs AH net ${fmtGold(ahVal * 0.95)}. Only AH if price rises above ${fmtGold(breakevenAh)}.`;
      } else if (mktPct > 80 || (vendVal > 0 && ahVal * 0.95 - vendVal < 1500)) {
        actLabel = "AH or Vendor";
        actClass = "act-either";
        tipText = `Close call: AH nets ${fmtGold(ahVal * 0.95)} vs Vendor ${fmtGold(vendVal)}. Vendor if AH drops below ${fmtGold(breakevenAh)} or if you don't want to drip-list (${mktPct}% of 1d vol).`;
      } else {
        actLabel = "AH";
        actClass = "act-ah";
        tipText = vendVal > 0
          ? `Sell on AH (${fmtGold(ahVal)} clears fast at ${fmtRate(spd)}). Switch to Vendor only if AH drops under ${fmtGold(breakevenAh)}.`
          : `Always AH — vendor pays 0c. High demand (${fmtRate(spd)}, ${mktPct}% of 1d vol). Match lowest buyout.`;
      }
      if (s.note) tipText += ` Note: ${s.note}`;

      const badge = document.createElement("span");
      badge.className = `action-badge ${actClass}`;
      badge.tabIndex = 0;
      badge.addEventListener("click", (e) => e.stopPropagation());
      badge.append(document.createTextNode(actLabel));
      const qMark = document.createElement("span");
      qMark.className = "tip-q";
      qMark.textContent = "?";
      const tipBox = document.createElement("span");
      tipBox.className = "tooltip-box";
      tipBox.textContent = tipText;
      badge.append(qMark, tipBox);
      titleRow.append(badge);

      const meta = document.createElement("div");
      meta.className = "step-meta";
      meta.textContent = s.source;
      info.append(titleRow, meta);

      left.append(chk, info);

      const right = document.createElement("div");
      right.className = "step-right";
      const netEl = document.createElement("div");
      if (s.reuseNext) {
        netEl.className = "net c-pri";
        netEl.textContent = "Feeds Next";
      } else {
        netEl.className = `net ${stepNet >= 0 ? "c-ok" : "c-err"}`;
        netEl.textContent = fmtGold(stepNet, true);
      }
      const pricesEl = document.createElement("div");
      pricesEl.className = "prices";
      pricesEl.textContent = s.reuseNext
        ? `Cost ${fmtGold(unitCost)}`
        : ahVal > 0
        ? `AH ${fmtGold(ahVal)} · Vend ${fmtGold(vendVal)}`
        : `Cost ${fmtGold(unitCost)}`;

      right.append(netEl, pricesEl);
      top.append(left, right);
      el.append(top);

      if (spd > 0) {
        const barWrap = document.createElement("div");
        barWrap.className = "bar-wrap";
        const track = document.createElement("div");
        track.className = "bar-track";
        const fill = document.createElement("div");
        fill.className = `bar-fill ${fillClass}`;
        fill.style.width = `${Math.min(100, mktPct)}%`;
        track.append(fill);
        const stat = document.createElement("span");
        stat.className = "bar-stat";
        stat.textContent = `${fmtRate(spd)} · ${mktPct}% of 1d`;
        barWrap.append(track, stat);
        el.append(barWrap);
      }

      els.steps.appendChild(el);
    });

    // Include 5g Artisan training fee only if crossing 200 in remaining steps
    if (needsArtisanTrain) remainingNet -= 50000;

    // Update top KPIs dynamically!
    els.kpiNet.textContent = fmtGold(remainingNet, true);
    els.kpiNet.className = `kpi-val ${remainingNet >= 0 ? "c-ok" : remainingNet > -150000 ? "c-warn" : "c-err"}`;
    els.kpiNetSub.textContent = `Remaining from skill ${currentSkill} → 300 (${sellMode === "vend" ? "Fast AH + Vendor Gear" : "Live AH −5% cut"})`;
    els.kpiCrafts.textContent = String(remainingCrafts);
    els.kpiCraftsSub.textContent = `${totalCraftsAll - remainingCrafts} completed of ${totalCraftsAll} total`;
    els.kpiProg.textContent = `${doneCount} / ${cfg.steps.length}`;

    // Gold Makers
    els.goldList.textContent = "";
    for (const gm of cfg.goldMakers) {
      const r = getRecipe(activeProf, gm.name);
      const profit = r && r.profit != null ? r.profit : gm.fProf;
      const spd = r ? r.spd : gm.fSpd;
      const st = r ? r.st : gm.fSt;
      const gph = gm.castSec && profit > 0 ? ` • ${fmtGold(profit * (3600 / gm.castSec))}/hr` : "";
      const extra = gm.extra ? ` • ${gm.extra}` : "";

      const row = document.createElement("div");
      row.className = "mini-row";
      const l = document.createElement("div");
      const t = document.createElement("div");
      t.className = "mini-title";
      t.textContent = `${gm.name} (${gm.skill})`;
      const sb = document.createElement("div");
      sb.className = "mini-sub";
      sb.textContent = `${fmtRate(spd)} • ${Math.round(st)}% ST${gph}${extra}`;
      l.append(t, sb);

      const rt = document.createElement("div");
      rt.className = `mono ${profit >= 0 ? "c-ok" : "c-err"}`;
      rt.textContent = `${fmtGold(profit, true)}/craft`;

      row.append(l, rt);
      els.goldList.appendChild(row);
    }

    // Notes (static trusted strings defined above)
    els.notesList.textContent = "";
    for (const n of cfg.notes) {
      const div = document.createElement("div");
      div.className = "note-item";
      div.innerHTML = n;
      els.notesList.appendChild(div);
    }
  }

  // Controls
  els.skillInput.addEventListener("input", (e) => {
    setSkill(activeProf, e.target.value);
    renderAll();
  });

  document.querySelectorAll(".preset-btn").forEach((b) => {
    b.addEventListener("click", () => {
      setSkill(activeProf, b.dataset.skill);
      renderAll();
    });
  });

  els.hideDone.addEventListener("change", (e) => {
    hideCompleted = e.target.checked;
    renderAll();
  });

  els.modeAh.addEventListener("click", () => { sellMode = "ah"; renderAll(); });
  els.modeVend.addEventListener("click", () => { sellMode = "vend"; renderAll(); });

  els.resetBtn.addEventListener("click", () => {
    setSkill(activeProf, 1);
    saveManualDone(activeProf, new Set());
    renderAll();
  });

  async function init() {
    try {
      const res = await fetch("../assets/wow-forever-prices.json", { cache: "no-cache" });
      if (res.ok) liveData = await res.json();
    } catch {
      // fall back to embedded defaults
    }
    els.liveUpdated.textContent = fmtUpdated(liveData && liveData.updatedAt);
    renderAll();
  }

  init();
})();
