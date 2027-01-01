(() => {
  "use strict";

  const REALM_LABELS = {
    "rp-pvp-forever-us": "US RP-PvP",
    "pvp-forever-us": "US PvP",
    "pve-forever-us": "US PvE",
    "rp-forever-us": "US RP-PvE",
    "rp-pvp-forever-eu": "EU RP-PvP",
    "pvp-forever-eu": "EU PvP",
    "pve-forever-eu": "EU PvE",
    "rp-forever-eu": "EU RP-PvE",
  };

  // Standard WoW Forever Trainer Milestones (Alliance & Horde locations + costs in copper)
  const PROFESSIONS = {
    leatherworking: {
      label: "Leatherworking",
      type: "crafting",
      subtitle: "High-volume Mystic Armor Kits fund the 180–300 push while vendor-floored Nightscape gear caps downside risk.",
      trainers: [
        { at: 1,   rank: "Apprentice (1–75)",   cost: 10,    a: "Starter-zone Junior Trainer or Simon Tanner (Stormwind, 71,62)", h: "Starter-zone Junior Trainer or Karolek (Orgrimmar, 62,44)" },
        { at: 50,  rank: "Journeyman (50–150)", cost: 500,   a: "Simon Tanner (Stormwind, 71,62) / Fimble Finespindle (Ironforge, 40,33)", h: "Karolek (Orgrimmar, 62,44) / Arthur Moore (Undercity, 70,58)" },
        { at: 125, rank: "Expert (125–225)",    cost: 5000,  a: "Telonis (Darnassus, 64,21) — Lvl 20+", h: "Una (Thunder Bluff, 41,42) — Lvl 20+" },
        { at: 200, rank: "Artisan (200–300)",   cost: 50000, a: "Drakk Stonehand (Hinterlands, Aerie Peak 13,43) — Lvl 35+", h: "Hahrana Ironhide (Feralas, Camp Mojache 74,43) — Lvl 35+" },
      ],
      steps: [
        { from: 1,   to: 35,  name: "Light Armor Kit",           qty: 35, source: "Known",           sell: "AH or Vendor",       pat: 0,     vend: 15,   fCost: 74,    fAh: 22,    fSpd: 153 },
        { from: 35,  to: 80,  name: "Embossed Leather Gloves",   qty: 46, source: "Trainer (1.5s)",  sell: "AH or Vendor",       pat: 150,   vend: 120,  fCost: 242,   fAh: 223,   fSpd: 233 },
        { from: 80,  to: 125, name: "Light Leather Pants",       qty: 47, source: "Trainer (4s)",    sell: "AH or Vendor",       pat: 400,   vend: 620,  fCost: 1085,  fAh: 963,   fSpd: 29.6, alt: "If you have Commerce Authority / Supply & Logistics rep: Forceful Medium Armor Kit (profitable)." },
        { from: 125, to: 150, name: "Cured Heavy Hide",          qty: 28, source: "Trainer (10s)",   sell: "AH — Instant Clear", pat: 1000,  vend: 250,  fCost: 2068,  fAh: 2516,  fSpd: 612, keepAh: true },
        { from: 150, to: 170, name: "Hillman's Leather Gloves",  qty: 24, source: "Trainer (5s)",    sell: "AH or Vendor",       pat: 500,   vend: 1040, fCost: 2696,  fAh: 1825,  fSpd: 44.2 },
        { from: 170, to: 175, name: "Barbaric Harness",          qty: 5,  source: "Trainer (20s)",   sell: "Keep 1 for Desolace, AH 4", pat: 2000, vend: 2738, fCost: 7419, fAh: 7772, fSpd: 12.0 },
        { from: 175, to: 180, name: "Thick Armor Kit",           qty: 5,  source: "Trainer (20s)",   sell: "AH (or keep for 185)", pat: 2000, vend: 1000, fCost: 3090, fAh: 2789, fSpd: 383 },
        { from: 180, to: 185, name: "Nightscape Headband",       qty: 5,  source: "Trainer (25s)",   sell: "AH (or Vendor)",     pat: 2500,  vend: 2922, fCost: 3685,  fAh: 4500,  fSpd: 157, note: "Only ~8s max vendor loss." },
        { from: 185, to: 205, name: "Mystic Thick Armor Kit",    qty: 20, source: "1-Step Quest: Leather Technique (Desolace 34,87 — 1× Barbaric Harness)", req: "1 Quest", sell: "AH — Instant Clear", pat: 0, vend: 0, fCost: 4937, fAh: 12771, fSpd: 726, keepAh: true, alt: "Zero-quest alt: Nightscape Headband (185–200) + Nightscape Tunic (200–205) — both Trainer." },
        { from: 205, to: 235, name: "Nightscape Pants",          qty: 34, source: "Trainer (40s)",   sell: "Vendor or AH",       pat: 4000,  vend: 8708, fCost: 9518,  fAh: 10000, fSpd: 90, note: "91% vendor recovery — zero rep needed." },
        { from: 235, to: 250, name: "Wicked Leather Gauntlets",  qty: 16, source: "Vendor / Common AH Pattern", sell: "AH — Fast Clear", pat: 5000, vend: 6872, fCost: 17523, fAh: 13042, fSpd: 91.7, keepAh: true, alt: "If you already farmed Azeroth Commerce Authority / Supply & Logistics rep: Mystic Rugged Armor Kit (235–255, +60s to +2g/ea)!" },
        { from: 250, to: 275, name: "Runic Leather Bracers",     qty: 26, source: "AH Pattern (~61s)", sell: "Drip-list 3–4/day", pat: 6100,  vend: 7656, fCost: 18477, fAh: 20140, fSpd: 14.3 },
        { from: 275, to: 300, name: "Wicked Leather Belt",       qty: 26, source: "AH Pattern (~2g 70s)", sell: "Drip-list 2–3/day", pat: 27000, vend: 9901, fCost: 32146, fAh: 29772, fSpd: 10.1, alt: "Bonus swap at 280: Blue Suede Hat (+96s/ea) if a Sewing Machine is placed in town." },
      ],
      goldMakers: [
        { name: "Mystic Thick Armor Kit", skill: 185, castSec: 12.5, extra: "1-step Desolace quest", fProf: 7195, fSpd: 726, fSt: 77 },
        { name: "Mystic Rugged Armor Kit", skill: 235, castSec: 12.5, extra: "Commerce Auth / Supply rep", fProf: 20966, fSpd: 272, fSt: 59 },
        { name: "Wild Leather Armor Kit", skill: 300, castSec: 3.0, extra: "BoP pattern", fProf: 183052, fSpd: 266, fSt: 95 },
        { name: "Sewing Machine", skill: 300, castSec: 10.0, fProf: 7906, fSpd: 104, fSt: 59 },
      ],
      notes: [
        "<strong>Zero-Rep Default Route:</strong> The main 1–300 route above requires <strong>zero reputation grinds</strong>. Mystic Rugged Armor Kit (235) requires <em>Azeroth Commerce Authority</em> (A) / <em>Durotar Supply &amp; Logistics</em> (H) rep + Merchant's Favor, so it's listed as an optional upgrade only.",
        "<strong>LIFO Commodity Queue:</strong> Match lowest buyout on Armor Kits — 1c undercutting is unnecessary.",
        "<strong class='c-err'>Skip Winter Boots (285):</strong> Cosmetic holiday craft — lacks standard skill-up progression to 300.",
      ],
    },

    engineering: {
      label: "Engineering",
      type: "crafting",
      subtitle: "Virtually free 1–300: stackable ammo, dynamite, and engineering parts clear in <20% of a single day's AH volume.",
      trainers: [
        { at: 1,   rank: "Apprentice (1–75)",   cost: 10,    a: "Starter-zone Junior Trainer or Lilliam Sparkspindle (Stormwind, 62,32)", h: "Starter-zone Junior Trainer or Roxxik (Orgrimmar, 76,25)" },
        { at: 50,  rank: "Journeyman (50–150)", cost: 500,   a: "Springspindle Fizzlegear (Ironforge, 68,44) / Lilliam Sparkspindle (Stormwind, 62,32)", h: "Roxxik (Orgrimmar, 76,25) / Franklin Lloyd (Undercity, 75,74)" },
        { at: 125, rank: "Expert (125–225)",    cost: 5000,  a: "Springspindle Fizzlegear (Ironforge, 68,44) — Lvl 20+", h: "Roxxik (Orgrimmar, 76,25) — Lvl 20+" },
        { at: 200, rank: "Artisan (200–300)",   cost: 50000, a: "Buzzek Bracketswing (Tanaris, Gadgetzan 52,27) — Lvl 35+", h: "Buzzek Bracketswing (Tanaris, Gadgetzan 52,27) — Lvl 35+" },
      ],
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
        "<strong>Specialization (200 / Lvl 30):</strong> Gnomish (Tinkmaster Overspark in IF / Oglethorpe Obnoticus in Booty Bay) or Goblin (Nixx Sprocketspring in Gadgetzan).",
        "<strong>Ammo &amp; Parts Are Commodities:</strong> Match lowest AH price on Heavy/Solid Shot, Thorium Shells, and Thorium Widgets.",
      ],
    },

    blacksmithing: {
      label: "Blacksmithing",
      type: "crafting",
      subtitle: "Save 300g+ over straight-vendoring: profit from 1–275 on Stones, Rods & Shield Spikes, then vendor 275–300 Radiant gear.",
      trainers: [
        { at: 1,   rank: "Apprentice (1–75)",   cost: 10,    a: "Starter-zone Junior Trainer or Therum Deepforge (Stormwind, 63,37)", h: "Starter-zone Junior Trainer or Saru Steelfury (Orgrimmar, 82,23)" },
        { at: 50,  rank: "Journeyman (50–150)", cost: 500,   a: "Bengus Deepforge (Ironforge, 52,40) / Therum Deepforge (SW)", h: "Saru Steelfury (Orgrimmar, 82,23) / James Van Brunt (Undercity, 61,29)" },
        { at: 125, rank: "Expert (125–225)",    cost: 5000,  a: "Bengus Deepforge (Ironforge, 52,40) — Lvl 20+", h: "Saru Steelfury (Orgrimmar, 82,23) — Lvl 20+" },
        { at: 200, rank: "Artisan (200–300)",   cost: 50000, a: "Brikk Keencraft (Stranglethorn Vale, Booty Bay 29,75) — Lvl 35+", h: "Brikk Keencraft (Stranglethorn Vale, Booty Bay 29,75) — Lvl 35+" },
      ],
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
        { from: 195, to: 215, name: "Mithril Shield Spike",    qty: 20, source: "AH World-Drop Plans", req: "AH Drop", sell: "AH", pat: 20000, vend: 250,   fCost: 13735, fAh: 24200, fSpd: 44.8, keepAh: true, alt: "No-drop alt: Mithril Coif (205–225, Trainer)." },
        { from: 215, to: 225, name: "Dazzling Mithril Rapier", qty: 10, source: "AH Plans (~1g)",  sell: "AH or Vendor", pat: 9995,  vend: 14600, fCost: 25970, fAh: 28800, fSpd: 28.4 },
        { from: 225, to: 235, name: "Dense Sharpening Stone",  qty: 17, source: "Trainer (1g)",    sell: "AH",           pat: 10000, vend: 75,    fCost: 584,   fAh: 918,   fSpd: 4652, keepAh: true },
        { from: 235, to: 250, name: "Dazzling Mithril Rapier", qty: 18, source: "Learned",         sell: "AH or Vendor", pat: 0,     vend: 14600, fCost: 25970, fAh: 28800, fSpd: 28.4 },
        { from: 250, to: 275, name: "Thorium Shield Spike",    qty: 25, source: "AH World-Drop Plans", req: "AH Drop", sell: "AH", pat: 50000, vend: 500,   fCost: 55644, fAh: 71500, fSpd: 68.9, keepAh: true, alt: "No-drop alt: Ebon Shiv (1g vendor pattern, 2g 48s vendor floor)." },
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
      type: "crafting",
      subtitle: "Cheapest profession in WoW Forever (~10g net AH / ~23g straight vendor) with massive daily consumable turnover.",
      trainers: [
        { at: 1,   rank: "Apprentice (1–75)",   cost: 10,    a: "Starter-zone Junior Trainer or Lilyssia Nightbreeze (Stormwind, 55,85)", h: "Starter-zone Junior Trainer or Yelmak (Orgrimmar, 56,33)" },
        { at: 50,  rank: "Journeyman (50–150)", cost: 500,   a: "Lilyssia Nightbreeze (Stormwind, 55,85) / Tally Berryfizz (Ironforge, 66,55)", h: "Yelmak (Orgrimmar, 56,33) / Doctor Herbert Halsey (Undercity, 47,73)" },
        { at: 125, rank: "Expert (125–225)",    cost: 5000,  a: "Ainethil (Darnassus, 55,24) — Lvl 20+", h: "Doctor Herbert Halsey (Undercity, 47,73) — Lvl 20+" },
        { at: 200, rank: "Artisan (200–300)",   cost: 50000, a: "Kylanna Windwhisper (Feralas, Feathermoon Stronghold 32,43) — Lvl 35+", h: "Rogvar (Swamp of Sorrows, Stonard 48,55) — Lvl 35+" },
      ],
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
        "<strong>Start Transmuting at 275:</strong> Buy Recipe: Transmute Arcanite from Alchemist Pestlezugg in Gadgetzan (5g).",
      ],
    },

    tailoring: {
      label: "Tailoring",
      type: "crafting",
      subtitle: "Bolts and bags make 1–230 cheap and fast; Mooncloth cooldowns and herb/reagent bags drive endgame gold.",
      trainers: [
        { at: 1,   rank: "Apprentice (1–75)",   cost: 10,    a: "Starter-zone Junior Trainer or Georgio Bolero (Stormwind, 43,73)", h: "Starter-zone Junior Trainer or Magar (Orgrimmar, 63,50)" },
        { at: 50,  rank: "Journeyman (50–150)", cost: 500,   a: "Georgio Bolero (Stormwind, 43,73) / Jormund Stonebrow (Ironforge, 43,29)", h: "Magar (Orgrimmar, 63,50) / Josef Gregorian (Undercity, 70,30)" },
        { at: 125, rank: "Expert (125–225)",    cost: 5000,  a: "Georgio Bolero (Stormwind, 43,73) — Lvl 20+", h: "Josef Gregorian (Undercity, 70,30) — Lvl 20+" },
        { at: 200, rank: "Artisan (200–300)",   cost: 50000, a: "Timothy Worthington (Dustwallow Marsh, Theramore 66,51) — Lvl 35+", h: "Daryl Stack (Hillsbrad Foothills, Tarren Mill 63,20) — Lvl 35+" },
      ],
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
        { from: 215, to: 235, name: "Runecloth Reagent Bag",    qty: 22, source: "Vendor / AH Pattern", sell: "AH — Fast Clear", pat: 10000, vend: 2000, fCost: 14500, fAh: 20500, fSpd: 208, keepAh: true, alt: "Trainer alt (zero pattern): Runecloth Belt (255) or Mageweave Bags (225)." },
        { from: 235, to: 260, name: "Brightcloth Robe",         qty: 35, source: "AH (~50s)",       sell: "Just Vendor",        alwaysVend: true, pat: 5000, vend: 12500, fCost: 21200, fAh: 18400, fSpd: 0.4 },
        { from: 260, to: 300, name: "Runecloth Reagent Bag",    qty: 55, source: "Learned",         sell: "AH — Fast Clear",    pat: 0,     vend: 2000, fCost: 14500, fAh: 20500, fSpd: 208, keepAh: true, alt: "Zero-rep Trainer alt: Runecloth Belt (255–280) + Runecloth Gloves (280–300)." },
      ],
      goldMakers: [
        { name: "Mooncloth", skill: 230, extra: "Cooldown", fProf: 357000, fSpd: 155, fSt: 60 },
        { name: "Cenarion Herb Bag", skill: 230, fProf: 47500, fSpd: 38.3, fSt: 53 },
        { name: "Mooncloth Bag", skill: 255, fProf: 32600, fSpd: 29.9, fSt: 37 },
        { name: "Runecloth Reagent Bag", skill: 215, fProf: 5389, fSpd: 208, fSt: 41 },
      ],
      notes: [
        "<strong>Mooncloth at 230+:</strong> Huge passive profit per cooldown (buy Pattern: Mooncloth from Qia in Everlook, Winterspring).",
        "<strong>Avoid 55g Wizardweave Robe Pattern:</strong> High-volume bags avoid dead-market cloth armor.",
      ],
    },

    enchanting: {
      label: "Enchanting",
      type: "crafting",
      subtitle: "Wands and Mana/Wizard Oils make 1–300 near break-even (or profitable!), while Enchanted Leather & Thorium print daily volume.",
      trainers: [
        { at: 1,   rank: "Apprentice (1–75)",   cost: 10,    a: "Starter-zone Junior Trainer or Lucan Cordell (Stormwind, 43,64)", h: "Starter-zone Junior Trainer or Godan (Orgrimmar, 53,38)" },
        { at: 50,  rank: "Journeyman (50–150)", cost: 500,   a: "Lucan Cordell (Stormwind, 43,64) / Gimble Thistlefuzz (Ironforge, 60,45)", h: "Godan (Orgrimmar, 53,38) / Lavinia Crowe (Undercity, 62,61)" },
        { at: 125, rank: "Expert (125–225)",    cost: 5000,  a: "Kitta Firewind (Elwynn Forest, Tower of Azora 64,70) — Lvl 20+", h: "Hgarth (Stonetalon Mtns, Sun Rock Retreat 49,57) — Lvl 20+" },
        { at: 200, rank: "Artisan (200–300)",   cost: 50000, quest: true, a: "Annora (Inside Uldaman dungeon, Badlands — clear scorpids room) — Lvl 35+", h: "Annora (Inside Uldaman dungeon, Badlands — clear scorpids room) — Lvl 35+" },
      ],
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
        "<strong>Artisan Trainer Inside Uldaman:</strong> Annora (200–300) is inside the Uldaman dungeon — clear the scorpid room right before her.",
        "<strong>Disenchanting &amp; Oils:</strong> Mail green gear from alts to break into Dust/Essence; Mana/Wizard Oils sell fast to raiders every week.",
        "<strong>Rods Needed:</strong> Keep your Runed Copper → Runed Arcanite Rod in your bags (or bank) to craft higher-tier enchants.",
      ],
    },

    cooking: {
      label: "Cooking",
      group: "secondary",
      type: "crafting",
      subtitle: "WoW Forever Cooking grants +5% XP from kills on Well Fed food — and 1–300 is net profitable on the AH (~+4g).",
      trainers: [
        { at: 1,   rank: "Apprentice (1–75)",       cost: 10,    a: "Starter-zone Junior Trainer or Stephen Ryback (Stormwind, 75,53)", h: "Starter-zone Junior Trainer or Zamja (Orgrimmar, 57,53)" },
        { at: 50,  rank: "Journeyman (50–150)",     cost: 500,   a: "Stephen Ryback (Stormwind, 75,53) / Daryl Riknussun (Ironforge, 60,36)", h: "Zamja (Orgrimmar, 57,53) / Eunice Burch (Undercity, 62,44)" },
        { at: 125, rank: "Expert Cookbook (125–225)", cost: 10000, quest: true, a: "Buy 'Expert Cookbook' from Shandrina (Ashenvale, Silverwind Refuge 49,67) — 1g", h: "Buy 'Expert Cookbook' from Wulan (Desolace, Shadowprey Village 26,69) — 1g" },
        { at: 225, rank: "Artisan Quest (225–300)", cost: 0,     quest: true, a: "Quest: 'Clamlette Surprise' — Dirge Quikcleave (Tanaris, Gadgetzan 52,28) — Lvl 35+, 225 skill", h: "Quest: 'Clamlette Surprise' — Dirge Quikcleave (Tanaris, Gadgetzan 52,28) — Lvl 35+, 225 skill" },
      ],
      steps: [
        { from: 1,   to: 50,  name: "Roasted Boar Meat",      qty: 49, source: "Known",              sell: "AH or Vendor",       pat: 0,    vend: 6,   fCost: 73,   fAh: 32,   fSpd: 514, keepAh: true },
        { from: 50,  to: 90,  name: "Longjaw Mud Snapper",    qty: 40, source: "Vendor Recipe (4s)", sell: "AH — Instant Clear", pat: 400,  vend: 10,  fCost: 11,   fAh: 33,   fSpd: 1908, keepAh: true },
        { from: 90,  to: 130, name: "Clam Chowder",           qty: 40, source: "Vendor Recipe (8s)", sell: "AH — Profitable",    pat: 800,  vend: 25,  fCost: 82,   fAh: 148,  fSpd: 53.2, keepAh: true },
        { from: 130, to: 180, name: "Curiously Tasty Omelet", qty: 54, source: "Vendor / AH (~5s)",  sell: "AH or Vendor",       pat: 469,  vend: 50,  fCost: 198,  fAh: 186,  fSpd: 169, keepAh: true },
        { from: 180, to: 225, name: "Barbecued Buzzard Wing", qty: 45, source: "Badlands Quest (no rep)", req: "1 Quest", sell: "AH — Profitable", pat: 500, vend: 100, fCost: 436, fAh: 1470, fSpd: 359, keepAh: true, alt: "No-quest alt: Roast Raptor (175, vendor in STV/Arathi)." },
        { from: 225, to: 300, name: "Undermine Clam Chowder", qty: 120, source: "Vendor: Grizzek (Riverglades 76,53) / Jabbey (Tanaris 67,22)", sell: "AH — Instant Clear", pat: 3000, vend: 200, fCost: 389, fAh: 878, fSpd: 663, keepAh: true, alt: "Alt: Monster Omelet / Spotted Yellowtail (Gadgetzan vendor, zero rep)." },
      ],
      goldMakers: [
        { name: "Iron Oven", skill: 300, extra: "Camp object", fProf: 995, fSpd: 972, fSt: 77 },
        { name: "Sunny Tea", skill: 200, fProf: 3174, fSpd: 171, fSt: 37 },
        { name: "Flank au Poivre", skill: 275, fProf: 267, fSpd: 1747, fSt: 56 },
        { name: "Thistle Tea", skill: 60, fProf: 99, fSpd: 3224, fSt: 82 },
      ],
      notes: [
        "<strong>WoW Forever Bonus:</strong> Well Fed buffs also grant <strong>+5% XP from kills</strong>, keeping mid-level & endgame food in high demand.",
        "<strong>Clamlette Surprise (225):</strong> Bring 12 Giant Eggs, 10 Zesty Clam Meat, and 20 Alterac Swiss to Dirge Quikcleave in Gadgetzan.",
      ],
    },

    skinning: {
      label: "Skinning",
      group: "gathering",
      type: "gathering",
      subtitle: "Zero-cost gathering profession that pairs cleanly with Leatherworking and WoW Forever's Tanning Rack camp object.",
      trainers: [
        { at: 1,   rank: "Apprentice (1–75)",   cost: 10,    a: "Starter-zone Junior Trainer or Maris Granger (Stormwind, 72,62)", h: "Starter-zone Junior Trainer or Thuwd (Orgrimmar, 63,45)" },
        { at: 50,  rank: "Journeyman (50–150)", cost: 500,   a: "Maris Granger (Stormwind, 72,62) / Balthus Stoneflayer (Ironforge, 40,32)", h: "Thuwd (Orgrimmar, 63,45) / Killian Hagey (Undercity, 70,58)" },
        { at: 125, rank: "Expert (125–225)",    cost: 5000,  a: "Maris Granger (Stormwind) / Eladriel (Darnassus, 64,21)", h: "Thuwd (Orgrimmar) / Mooranta (Thunder Bluff, 44,43)" },
        { at: 200, rank: "Artisan (200–300)",   cost: 50000, a: "Maris Granger (Stormwind) / Balthus Stoneflayer (Ironforge) — Lvl 35+", h: "Thuwd (Orgrimmar) / Mooranta (Thunder Bluff) — Lvl 35+" },
      ],
      steps: [
        { from: 1,   to: 75,  name: "Light Leather & Scraps",   zonesA: "Elwynn Forest, Dun Morogh, Teldrassil", zonesH: "Durotar, Mulgore, Tirisfal Glades", item: "Light Leather", bonus: "Medium Leather", tip: "Buy a Skinning Knife (82c) from any Trade Goods vendor. Skin every beast you kill." },
        { from: 75,  to: 150, name: "Medium & Heavy Leather",   zonesA: "Westfall, Loch Modan, Redridge, Wetlands", zonesH: "The Barrens, Silverpine, Hillsbrad, Stonetalon", item: "Medium Leather", bonus: "Heavy Leather", tip: "Max mob level you can skin = (Skill / 5) + 10." },
        { from: 150, to: 225, name: "Heavy & Thick Leather",    zonesA: "Stranglethorn Vale, Badlands, Feralas, Hinterlands", zonesH: "Stranglethorn Vale, Thousand Needles, Badlands, Feralas", item: "Heavy Leather", bonus: "Thick Leather", tip: "STV tigers/panthers & Feralas yetis are packed with fast skinning respawns." },
        { from: 225, to: 300, name: "Rugged, Devilsaur & Fel Leather", zonesA: "Un'Goro Crater, Winterspring, Azshara, EPL", zonesH: "Un'Goro Crater, Winterspring, Azshara, EPL", item: "Rugged Leather", bonus: "Devilsaur Leather", tip: "At 300, Un'Goro Devilsaurs and Fel beasts drop high-value endgame hides." },
      ],
      goldCommodities: [
        { name: "Devilsaur Leather", note: "Un'Goro Crater elites (300)" },
        { name: "Fel Hide", note: "WoW Forever endgame leatherworking" },
        { name: "Fel Leather", note: "Wild Leather Armor Kit & 300 crafts" },
        { name: "Rugged Leather", note: "Un'Goro / Winterspring (225+)" },
        { name: "Thick Leather", note: "Feralas / Hinterlands (175+)" },
      ],
      notes: [
        "<strong>Required Tool:</strong> Skinning Knife (82c). Pip's Skinner / Finkle's Skinner (+10) & Glove Enchant (+5) let you skin level 63 raid bosses.",
        "<strong>Total Training Cost (1–300):</strong> ~5g 55s across Apprentice → Artisan.",
      ],
    },

    poisons: {
      label: "Poisons",
      group: "secondary",
      type: "gathering",
      subtitle: "Rogue class skill (1–300). Unlocked at level 20 via class quest — crafted poisons are Bind on Pickup (vendor reagents only).",
      trainers: [
        { at: 1,   rank: "Unlock Quest (Lvl 20)", cost: 0, quest: true, a: "Quest: 'Klaven's Tower' — Master Mathias Shaw (Stormwind, SI:7 75,59) — requires Lockpicking ~70", h: "Quest: 'The Shattered Salute / Mission: Possible But Not Probable' — Shenthul (Orgrimmar, 43,53)" },
        { at: 100, rank: "Poison Vendors (1–300)", cost: 0, a: "Sly Garrett (Stormwind, 75,57) / Tynnus Venomsprout (Ironforge, 52,14)", h: "Rekkul (Orgrimmar, 42,50) / Ezekiel Graves (Undercity, 75,75)" },
      ],
      steps: [
        { from: 1,   to: 80,  name: "Instant Poison I & Crippling Poison I", zonesA: "Vendor mats: Dust of Decay + Crystal Vial (~2s/craft)", zonesH: "Vendor mats: Dust of Decay + Crystal Vial (~2s/craft)", item: "Dust of Decay", bonus: "Crippling Poison", tip: "Skill cap is 5 × Character Level (need Lvl 60 for 300). Buy all mats from Poison Vendors." },
        { from: 80,  to: 160, name: "Instant Poison II & Mind-numbing I",  zonesA: "Vendor mats: Dust of Decay / Essence of Pain + Leaded Vial", zonesH: "Vendor mats: Dust of Decay / Essence of Pain + Leaded Vial", item: "Instant Poison II", bonus: "Mind-numbing Poison", tip: "Craft Instant Poison II (100) and Deadly Poison I (150) as you level." },
        { from: 160, to: 230, name: "Instant Poison III & Deadly II/III",  zonesA: "Vendor mats: Dust of Deterioration + Crystal Vial", zonesH: "Vendor mats: Dust of Deterioration + Crystal Vial", item: "Instant Poison III", bonus: "Deadly Poison III", tip: "Wound Poison (165) and Instant Poison IV (220) carry smoothly through mid-40s." },
        { from: 230, to: 300, name: "Instant Poison V/VI & Deadly IV/V",   zonesA: "Vendor mats: Dust of Deterioration / Deathweed + Crystal Vial", zonesH: "Vendor mats: Dust of Deterioration / Deathweed + Crystal Vial", item: "Instant Poison VI", bonus: "Deadly Poison V", tip: "Crafted poisons are BoP in WoW Forever — craft batches you'll actually use in dungeons/raids." },
      ],
      goldCommodities: [
        { name: "Fadeleaf", note: "Blinding Powder (1× Fadeleaf → 3× Blinding Powder)" },
      ],
      notes: [
        "<strong>Rogue-Only Skill:</strong> Max skill = <code>5 × Character Level</code> (e.g. 200 at Lvl 40, 300 at Lvl 60).",
        "<strong>Bind on Pickup:</strong> Crafted poisons cannot be sold on the AH in WoW Forever; buy reagents straight from your city Poison Vendor.",
        "<strong>Legacy Passive Warning (Reagent Economy):</strong> The <em>Reagent Economy</em> passive (Resourcefulness tree) makes poison vendor reagents free, but has a known bug that can block Poisons skill-ups while leveling — disable it until 300 if you stop getting points.",
      ],
    },

    lockpicking: {
      label: "Lockpicking",
      group: "secondary",
      type: "gathering",
      subtitle: "Rogue class skill (1–300). Requires Thieves' Tools (from Poison Vendors) — note that BRD doors cap early (~265–270) in WoW Forever.",
      trainers: [
        { at: 1,   rank: "Unlock Quest (Lvl 16)", cost: 150, quest: true, a: "Quest: 'Aliden's Peril / Redridge' — SI:7 (Stormwind) → Lucius (Lakeshire). Buy Thieves' Tools (1s 50c)", h: "Quest: 'Plundering the Ship' — Shenthul (Orgrimmar) → Ratchet pirate ship. Buy Thieves' Tools (1s 50c)" },
      ],
      steps: [
        { from: 1,   to: 100, name: "Practice Lockboxes & Pirate Ship", zonesA: "Alther's Mill (Redridge Mtns, 52,45) — instant respawn boxes", zonesH: "Buccaneer's Ship (Southern Ratchet, The Barrens, 65,45)", item: "Thieves' Tools", bonus: "Practice Lockbox", tip: "Skill cap is 5 × Character Level. Alther's Mill / Ratchet ship takes you smoothly to 100." },
        { from: 100, to: 150, name: "Battered Footlockers",             zonesA: "Durnholde Keep (Hillsbrad) or Wetlands (Murloc camps / Menethil)", zonesH: "Durnholde Keep (Hillsbrad) or Windshear Crag (Stonetalon)", item: "Battered Footlocker", bonus: "Worn Junkbox", tip: "Pickpocketing Scarlet Monastery humanoids for Worn Junkboxes also carries to ~170." },
        { from: 150, to: 225, name: "Dented & Mossy Footlockers",       zonesA: "Angor Fortress (Badlands) or Sar'theris Strand underwater (Desolace)", zonesH: "Angor Fortress (Badlands) or Sar'theris Strand underwater (Desolace)", item: "Dented Footlocker", bonus: "Mossy Footlocker", tip: "Angor Fortress lower hall has dense fast-respawning footlockers." },
        { from: 225, to: 300, name: "Slag Pit & Lost Rigger Cove",      zonesA: "The Slag Pit (Searing Gorge) & Lost Rigger Cove (Tanaris) / Tyr's Hand", zonesH: "The Slag Pit (Searing Gorge) & Lost Rigger Cove (Tanaris) / Tyr's Hand", item: "Scarlet Footlocker", bonus: "Eternium Lockbox", tip: "In WoW Forever, BRD doors cap around 265–270 — finish 270–300 on Tanaris / Tyr's Hand footlockers or player lockboxes." },
      ],
      goldCommodities: [
        { name: "Thorium Ore", note: "Tip: Advertise 300 Lockpicking in Trade for lockbox tips!" },
      ],
      notes: [
        "<strong>WoW Forever BRD Cap:</strong> Blackrock Depths doors stop giving skill-ups around ~265–270; use Searing Gorge Slag Pit, Lost Rigger Cove (Tanaris), or Tyr's Hand footlockers to hit 300.",
        "<strong>Max Skill Formula:</strong> <code>5 × Character Level</code> (requires Lvl 60 to reach 300).",
      ],
    },

    "first-aid": {
      label: "First Aid",
      type: "crafting",
      subtitle: "WoW Forever First Aid includes all 6 Healing Potions (Minor → Major), bandages, anti-venoms, poultices, and camp kits — super cheap to 300.",
      trainers: [
        { at: 1,   rank: "Apprentice (1–75)",     cost: 10,    a: "Starter-zone Junior Trainer or Shaina Fuller (Stormwind, 42,32)", h: "Starter-zone Junior Trainer or Arnok (Orgrimmar, 34,84)" },
        { at: 50,  rank: "Journeyman (50–150)",   cost: 500,   a: "Shaina Fuller (Stormwind, 42,32) / Nissa Firestone (Ironforge, 54,58) — Lvl 10+", h: "Arnok (Orgrimmar, 34,84) / Mary Edras (Undercity, 73,55) — Lvl 10+" },
        { at: 125, rank: "Expert Book (125–225)", cost: 10000, quest: true, a: "Buy 'Expert First Aid - Under Wraps' from Deneb Walker (Arathi Highlands, Stromgarde Keep 27,58) — 1g", h: "Buy 'Expert First Aid - Under Wraps' from Balai Lok'Wein (Dustwallow Marsh, Brackenwall 36,30) — 1g" },
        { at: 225, rank: "Artisan Quest (225–300)", cost: 0,   quest: true, a: "Quest: 'Triage' — Doctor Gustaf VanHowzen (Dustwallow Marsh, Theramore 67,49) — Lvl 35+, 225 skill", h: "Quest: 'Triage' — Doctor Gregory Victor (Arathi Highlands, Hammerfall 73,36) — Lvl 35+, 225 skill" },
      ],
      steps: [
        { from: 1,   to: 35,  name: "Linen Bandage",          qty: 34, source: "Known",           sell: "AH or Vendor",       pat: 0,    vend: 10,  fCost: 28,   fAh: 17,   fSpd: 792, keepAh: true },
        { from: 35,  to: 75,  name: "Minor Healing Potion",   qty: 46, source: "Trainer (1s)",    sell: "AH or Vendor",       pat: 105,  vend: 5,   fCost: 39,   fAh: 12,   fSpd: 342, keepAh: true },
        { from: 75,  to: 90,  name: "Anti-Venom",             qty: 16, source: "Trainer (2.6s)",  sell: "AH — Profitable",    pat: 263,  vend: 12,  fCost: 144,  fAh: 192,  fSpd: 211, keepAh: true },
        { from: 90,  to: 110, name: "Simple Poultice",        qty: 23, source: "Trainer (2.6s)",  sell: "AH — Profitable",    pat: 263,  vend: 15,  fCost: 80,   fAh: 141,  fSpd: 355, keepAh: true },
        { from: 110, to: 150, name: "Healing Potion",         qty: 44, source: "Trainer (8.4s)",  sell: "AH — Instant Clear", pat: 842,  vend: 25,  fCost: 133,  fAh: 119,  fSpd: 720, keepAh: true },
        { from: 150, to: 180, name: "Greater Healing Potion", qty: 32, source: "Trainer (15s)",   sell: "AH — Profitable",    pat: 1500, vend: 125, fCost: 399,  fAh: 525,  fSpd: 639, keepAh: true },
        { from: 180, to: 210, name: "Heavy Silk Bandage",     qty: 41, source: "Vendor Manual (22s, same NPC as Expert book)", sell: "AH or Vendor", pat: 2200, vend: 200, fCost: 428, fAh: 400, fSpd: 166, keepAh: true },
        { from: 210, to: 260, name: "Mageweave Bandage",      qty: 65, source: "Vendor Manual (50s, same NPC as Expert book)", sell: "AH or Vendor", pat: 5000, vend: 250, fCost: 532, fAh: 515, fSpd: 268, keepAh: true, note: "Or craft Superior Poultice (210+, +6s/ea, 231/day)." },
        { from: 260, to: 275, name: "Runecloth Bandage",      qty: 18, source: "Artisan Trainer (after Triage)", sell: "AH — Profitable", pat: 0, vend: 350, fCost: 541, fAh: 665, fSpd: 290, keepAh: true },
        { from: 275, to: 290, name: "Major Healing Potion",   qty: 16, source: "Vendor / AH Recipe", sell: "AH — Instant Clear", pat: 5000, vend: 500, fCost: 2314, fAh: 3020, fSpd: 3115, keepAh: true, alt: "Zero-recipe alt: keep crafting Runecloth Bandages to 290 (Artisan Trainer)." },
        { from: 290, to: 300, name: "Heavy Runecloth Bandage",qty: 12, source: "Artisan Trainer (290)", sell: "AH — Profitable", pat: 0, vend: 700, fCost: 1082, fAh: 1300, fSpd: 511, keepAh: true },
      ],
      goldMakers: [
        { name: "Major Healing Potion", skill: 275, fProf: 555, fSpd: 3115, fSt: 61 },
        { name: "Powerful Anti-Venom", skill: 300, extra: "Argent Dawn Honored", fProf: 3210, fSpd: 380, fSt: 52 },
        { name: "First Aid Kit", skill: 20, extra: "Camp object", fProf: 177, fSpd: 795, fSt: 74 },
        { name: "Heavy Runecloth Bandage", skill: 290, fProf: 153, fSpd: 511, fSt: 58 },
      ],
      notes: [
        "<strong>Artisan Trainer Inside Uldaman:</strong> Annora (200–300) is inside the Uldaman dungeon — clear the scorpid room right before her.",
        "<strong>Disenchanting &amp; Oils:</strong> Mail green gear from alts to break into Dust/Essence; Mana/Wizard Oils sell fast to raiders every week.",
        "<strong>Rods Needed:</strong> Keep your Runed Copper → Runed Arcanite Rod in your bags (or bank) to craft higher-tier enchants.",
      ],
    },

    // ================= GATHERING PROFESSIONS (WoW Forever) =================
    mining: {
      label: "Mining",
      type: "gathering",
      subtitle: "WoW Forever Mining 1–300 route with live ore/bar prices, scarce minerals (Pyrite, Bauxite, Pitchblende), and camp objects.",
      trainers: [
        { at: 1,   rank: "Apprentice (1–75)",   cost: 10,    a: "Starter-zone Junior Trainer or Gelman Stonehand (Stormwind, 51,17)", h: "Starter-zone Junior Trainer or Makaru (Orgrimmar, 73,26)" },
        { at: 50,  rank: "Journeyman (50–150)", cost: 500,   a: "Geofram Bouldertoe (Ironforge, 50,26) / Gelman Stonehand (SW)", h: "Makaru (Orgrimmar, 73,26) / Brom Killian (Undercity, 56,37)" },
        { at: 125, rank: "Expert (125–225)",    cost: 5000,  a: "Geofram Bouldertoe (Ironforge, 50,26) / Gelman Stonehand (SW)", h: "Makaru (Orgrimmar, 73,26) / Brek Stonehoof (Thunder Bluff, 34,57)" },
        { at: 200, rank: "Artisan (200–300)",   cost: 50000, a: "Geofram Bouldertoe (Ironforge, 50,26) / Gelman Stonehand (SW) — Lvl 35+", h: "Makaru (Orgrimmar, 73,26) / Brek Stonehoof (Thunder Bluff, 34,57) — Lvl 35+" },
      ],
      steps: [
        { from: 1,   to: 65,  name: "Copper Vein",             zonesA: "Elwynn Forest, Dun Morogh, Darkshore, Westfall", zonesH: "Durotar, Mulgore, Tirisfal Glades, Barrens", item: "Copper Ore", bonus: "Pyrite", tip: "Smelt Copper Ore up to 65 for fast free points. Buy a Mining Pick (81c)." },
        { from: 65,  to: 125, name: "Tin & Silver Veins",      zonesA: "Redridge Mtns, Wetlands, Duskwood, Ashenvale",   zonesH: "Hillsbrad Foothills, Stonetalon Mtns, Barrens, Silverpine", item: "Tin Ore", bonus: "Silver Ore", tip: "Smelt Tin + Copper into Bronze Bars (65–90) and Silver (75–125)." },
        { from: 125, to: 175, name: "Iron & Gold Veins",       zonesA: "Arathi Highlands, Desolace, Thousand Needles, STV", zonesH: "Arathi Highlands, Thousand Needles, Desolace, STV", item: "Iron Ore", bonus: "Gold Ore", tip: "Smelt Iron (125–160) & Gold (155–175). Unlock Rock Garden camp object at 140." },
        { from: 175, to: 245, name: "Mithril & Truesilver",    zonesA: "Badlands, Searing Gorge, Tanaris, Hinterlands",  zonesH: "Badlands, Searing Gorge, Tanaris, Hinterlands", item: "Mithril Ore", bonus: "Truesilver Ore", tip: "Badlands loop is fastest for 175–230; yields Bauxite as a WoW Forever bonus mineral." },
        { from: 245, to: 275, name: "Small Thorium Vein",      zonesA: "Un'Goro Crater, Western Plaguelands, Felwood",   zonesH: "Un'Goro Crater, Western Plaguelands, Felwood", item: "Thorium Ore", bonus: "Pitchblende", tip: "Un'Goro rim loop is packed with Small Thorium. Smelt Thorium at 250." },
        { from: 275, to: 300, name: "Rich Thorium & Endgame",  zonesA: "Eastern Plaguelands, Winterspring, Silithus, Mount Hyjal", zonesH: "Eastern Plaguelands, Winterspring, Silithus, Mount Hyjal", item: "Thorium Ore", bonus: "Heavy Thorium Ore", tip: "WoW Forever adds Heavy Thorium Ore in Mount Hyjal (300) + Azerothium Bar (275)." },
      ],
      goldCommodities: [
        { name: "Heavy Thorium Ore", note: "Mount Hyjal (300) — WoW Forever endgame" },
        { name: "Thorium Ore", note: "Un'Goro / EPL / Winterspring (245+)" },
        { name: "Mithril Ore", note: "Badlands / Searing Gorge / Tanaris (175+)" },
        { name: "Pyrite", note: "WoW Forever scarce mineral (Copper–Iron veins)" },
        { name: "Pitchblende", note: "WoW Forever scarce mineral (Thorium veins)" },
      ],
      notes: [
        "<strong>WoW Forever Scarce Minerals:</strong> Veins can drop bonus <em>Pyrite</em> (low-tier), <em>Bauxite</em> (Gold/Mithril), and <em>Pitchblende</em> (Thorium+) — check AH before vendoring.",
        "<strong>Camp Objects:</strong> Lodestone (20, AP buff), Rock Garden (140, spawns a personal node), and Molten Foundry (300, required to smelt Heavy Thorium Bar).",
        "<strong>Total Training Cost (1–300):</strong> ~5g 55s (+81c Mining Pick).",
      ],
    },

    herbalism: {
      label: "Herbalism",
      type: "gathering",
      subtitle: "WoW Forever Herbalism 1–300 zone route with live herb AH values, starter-zone Wild Harvest quest, and lvl 60 custom herbs.",
      trainers: [
        { at: 1,   rank: "Apprentice (1–75)",   cost: 10,    quest: true, a: "Starter-zone Junior Trainer (Northshire/Coldridge/Shadowglen) or Tannysa (SW, 45,78)", h: "Starter-zone Junior Trainer (Valley of Trials/Red Cloud/Deathknell) or Jandi (Org, 55,39)" },
        { at: 50,  rank: "Journeyman (50–150)", cost: 500,   a: "Tannysa (Stormwind, 45,78) / Reyna Stonebranch (Ironforge, 55,58)", h: "Jandi (Orgrimmar, 55,39) / Martha Alliestar (Undercity, 54,49)" },
        { at: 125, rank: "Expert (125–225)",    cost: 5000,  a: "Tannysa (Stormwind, 45,78) / Firodren Mooncaller (Darnassus, 47,68)", h: "Jandi (Orgrimmar, 55,39) / Komin Winterhoof (Thunder Bluff, 49,40)" },
        { at: 200, rank: "Artisan (200–300)",   cost: 50000, a: "Tannysa (Stormwind) / Reyna Stonebranch (IF) / Firodren (Darnassus) — Lvl 35+", h: "Jandi (Orgrimmar) / Martha Alliestar (UC) / Komin Winterhoof (TB) — Lvl 35+" },
      ],
      steps: [
        { from: 1,   to: 70,  name: "Peacebloom, Silverleaf & Earthroot", zonesA: "Elwynn Forest, Dun Morogh, Teldrassil", zonesH: "Durotar, Mulgore, Tirisfal Glades", item: "Silverleaf", bonus: "Peacebloom", tip: "Starter-zone trainer quest in WoW Forever rewards Wild Harvest." },
        { from: 70,  to: 115, name: "Mageroyal, Briarthorn & Stranglekelp", zonesA: "Loch Modan, Darkshore, Westfall", zonesH: "The Barrens, Silverpine Forest", item: "Briarthorn", bonus: "Stranglekelp", tip: "Swim coasts in Darkshore/Silverpine for Stranglekelp (85+)." },
        { from: 115, to: 170, name: "Wild Steelbloom, Kingsblood & Liferoot", zonesA: "Wetlands, Hillsbrad Foothills, Duskwood", zonesH: "Hillsbrad Foothills, Stonetalon Mtns, Arathi", item: "Wild Steelbloom", bonus: "Kingsblood", tip: "Hillsbrad riverbanks & hills cover 115–170 smoothly." },
        { from: 170, to: 205, name: "Fadeleaf, Goldthorn & Khadgar's Whisker", zonesA: "Stranglethorn Vale, Swamp of Sorrows", zonesH: "Stranglethorn Vale, Swamp of Sorrows", item: "Fadeleaf", bonus: "Goldthorn", tip: "Train Artisan (200) before leaving STV so you don't cap at 225." },
        { from: 205, to: 230, name: "Firebloom & Purple Lotus",            zonesA: "Tanaris, Badlands, Searing Gorge", zonesH: "Tanaris, Badlands, Searing Gorge", item: "Firebloom", bonus: "Purple Lotus", tip: "Tanaris desert dunes are dense with Firebloom (205)." },
        { from: 230, to: 270, name: "Sungrass, Ghost Mushroom & Gromsblood", zonesA: "The Hinterlands, Feralas, Swamp of Sorrows", zonesH: "The Hinterlands, Feralas, Swamp of Sorrows", item: "Sungrass", bonus: "Gromsblood", tip: "Hinterlands loop is the cleanest 230–270 circuit." },
        { from: 270, to: 300, name: "Dreamfoil, Plaguebloom & Lotus",      zonesA: "Felwood, Un'Goro Crater, EPL, Winterspring", zonesH: "Felwood, Un'Goro Crater, EPL, Winterspring", item: "Dreamfoil", bonus: "Plaguebloom", tip: "At 300 watch for Black Lotus & WoW Forever's Death Lotus / Demonsage / Marefoil." },
      ],
      goldCommodities: [
        { name: "Black Lotus", note: "Endgame flasks (300)" },
        { name: "Death Lotus", note: "WoW Forever level 60 herb (300)" },
        { name: "Plaguebloom", note: "EPL / WPL / Felwood (285+)" },
        { name: "Dreamfoil", note: "Felwood / Un'Goro / Azshara (270+)" },
        { name: "Sungrass", note: "Hinterlands / Feralas (230+)" },
      ],
      notes: [
        "<strong>WoW Forever Custom Herbs &amp; Gear:</strong> Level 60 zones add <em>Demonsage</em>, <em>Marefoil</em>, and <em>Death Lotus</em>; Herbalist's Gloves &amp; the <em>Seed Hybridizer</em> camp object boost endgame yields.",
        "<strong>Total Training Cost (1–300):</strong> ~5g 55s across Apprentice → Artisan.",
      ],
    },

    fishing: {
      label: "Fishing",
      type: "gathering",
      subtitle: "WoW Forever Fishing 1–300: buffed open-water catches, campfire buff objects (Fish Bowl/Rack/Hut), Expert Book & Nat Pagle quest.",
      trainers: [
        { at: 1,   rank: "Apprentice (1–75)",   cost: 10,    a: "Arnold Leland (Stormwind, 45,58) / Grimnur Stonebrand (Ironforge, 48,6)", h: "Lumak (Orgrimmar, 69,29) / Armand Cromwell (Undercity, 81,31)" },
        { at: 50,  rank: "Journeyman (50–150)", cost: 500,   a: "Arnold Leland (Stormwind, 45,58) / Astaia (Darnassus, 47,56)", h: "Lumak (Orgrimmar, 69,29) / Kah Mistrunner (Thunder Bluff, 56,46)" },
        { at: 125, rank: "Expert Book (125–225)", cost: 10000, quest: true, a: "Buy 'Expert Fishing - The Bass and You' from Old Man Heming (Booty Bay, 27,77) — 1g (or AH)", h: "Buy 'Expert Fishing - The Bass and You' from Old Man Heming (Booty Bay, 27,77) — 1g (or AH)" },
        { at: 225, rank: "Artisan Quest (225–300)", cost: 0, quest: true, a: "Quest: 'Nat Pagle, Angler Extreme' — Nat Pagle (Dustwallow Marsh, 58,60) — Lvl 35+, 225 skill", h: "Quest: 'Nat Pagle, Angler Extreme' — Nat Pagle (Dustwallow Marsh, 58,60) — Lvl 35+, 225 skill" },
      ],
      steps: [
        { from: 1,   to: 75,  name: "Starter Waters & City Canals",   zonesA: "Stormwind Canals, Elwynn, Dun Morogh, Teldrassil", zonesH: "Orgrimmar Valley of Honor, Durotar, Mulgore, Tirisfal", item: "Deviate Fish", bonus: "Oily Blackmouth", tip: "Skill-ups depend on successful catches, not zone level — city canals give zero missed casts." },
        { from: 75,  to: 150, name: "Oily Blackmouth & Deviate Fish", zonesA: "Westfall Coast, Darkshore, Loch Modan", zonesH: "The Barrens (Wailing Caverns pools), Silverpine Coast", item: "Oily Blackmouth", bonus: "Deviate Fish", tip: "Grab Shiny Baubles (+25) or Nightcrawlers (+50) from any Fishing Supplier." },
        { from: 150, to: 225, name: "Firefin Snapper & Mithril/Wreckage", zonesA: "Stranglethorn Vale Coast, Wetlands, Desolace", zonesH: "Stranglethorn Vale Coast, Hillsbrad, Desolace", item: "Firefin Snapper", bonus: "Raw Rainbow Fin Albacore", tip: "Buy Expert Fishing book (1g) in Booty Bay at 125. Fish Floating Wreckage for 14-slot bags!" },
        { from: 225, to: 250, name: "Nat Pagle Quest (4 Rare Fish)",  zonesA: "Feralas (Verdantis), STV Coast, Desolace (Sar'theris), Swamp of Sorrows", zonesH: "Feralas (Verdantis), STV Coast, Desolace (Sar'theris), Swamp of Sorrows", item: "Raw Glossy Mightfish", bonus: "Raw Summer Bass", tip: "Complete Nat Pagle, Angler Extreme at Dustwallow Marsh (58,60) to unlock 300 cap." },
        { from: 250, to: 300, name: "Stonescale Eel, Nightfin & Winter Squid", zonesA: "Tanaris Coast, Azshara, Feralas, Felwood", zonesH: "Tanaris Coast, Azshara, Feralas, Felwood", item: "Stonescale Eel", bonus: "Raw Winter Squid", tip: "Use Aquadynamic Fish Attractors (+100) in Azshara/Tanaris so you never lose high-value fish." },
      ],
      goldCommodities: [
        { name: "Stonescale Eel", note: "Tanaris / Azshara / STV (Flasks & Oil)" },
        { name: "Raw Winter Squid", note: "Seasonal / Tanaris / Azshara (+10 Agi food)" },
        { name: "Oily Blackmouth", note: "Free Action Potions (coastal pools)" },
        { name: "Firefin Snapper", note: "Elixir of Firepower (STV / Tanaris)" },
        { name: "Deviate Fish", note: "Savory Deviate Delight (Barrens oases)" },
      ],
      notes: [
        "<strong>WoW Forever Buffs:</strong> Open-water fishing is buffed, bloated fish drop bonus valuables, and Fishing camp objects (<em>Fish Bowl, Fishing Rack, Fishing Hut</em>) grant up to +8% stats.",
        "<strong>Total Mandatory Cost (1–300):</strong> ~1g 05s (5s Journeyman + 1g Booty Bay Expert Book; Artisan quest is free!).",
      ],
    },
  };

  const els = {
    tabs: document.getElementById("prof-tabs"),
    eyebrow: document.getElementById("prof-eyebrow"),
    title: document.getElementById("prof-title"),
    sub: document.getElementById("prof-sub"),
    liveUpdated: document.getElementById("live-updated"),
    realmSelect: document.getElementById("realm-select"),
    facAlliance: document.getElementById("fac-alliance"),
    facHorde: document.getElementById("fac-horde"),
    skillInput: document.getElementById("skill-input"),
    hideDone: document.getElementById("hide-done"),
    modeWrap: document.getElementById("mode-wrap"),
    modeAh: document.getElementById("mode-ah"),
    modeVend: document.getElementById("mode-vend"),
    kpiNetLabel: document.getElementById("kpi-net-label"),
    kpiNet: document.getElementById("kpi-net"),
    kpiNetSub: document.getElementById("kpi-net-sub"),
    kpiVendLabel: document.getElementById("kpi-vend-label"),
    kpiVend: document.getElementById("kpi-vend"),
    kpiVendSub: document.getElementById("kpi-vend-sub"),
    kpiCraftsLabel: document.getElementById("kpi-crafts-label"),
    kpiCrafts: document.getElementById("kpi-crafts"),
    kpiCraftsSub: document.getElementById("kpi-crafts-sub"),
    kpiProg: document.getElementById("kpi-prog"),
    routeLegend: document.getElementById("route-legend"),
    steps: document.getElementById("steps"),
    goldHeading: document.getElementById("gold-heading"),
    goldList: document.getElementById("gold-list"),
    notesList: document.getElementById("notes-list"),
    resetBtn: document.getElementById("reset-checks"),
    copyRouteBtn: document.getElementById("copy-route"),
    heroWatermark: document.getElementById("hero-watermark"),
    bgWatermark: document.getElementById("bg-watermark"),
    themeSelect: document.getElementById("theme-select"),
    expandAllLvl: document.getElementById("expand-all-lvl"),
    expandAllMm: document.getElementById("expand-all-mm"),
    viewLevelingBtn: document.getElementById("view-leveling"),
    viewMoneyBtn: document.getElementById("view-money"),
    viewCratesBtn: document.getElementById("view-crates"),
    sectionLeveling: document.getElementById("section-leveling"),
    sectionMoney: document.getElementById("section-money"),
    sectionCrates: document.getElementById("section-crates"),
    mmWatermark: document.getElementById("mm-watermark"),
    mmTitle: document.getElementById("mm-title"),
    mmEyebrow: document.getElementById("mm-eyebrow"),
    mmAllProfs: document.getElementById("mm-all-profs"),
    mmBudget: document.getElementById("mm-budget"),
    mmSkill: document.getElementById("mm-skill"),
    mmSort: document.getElementById("mm-sort"),
    mmSafe: document.getElementById("mm-safe"),
    mmList: document.getElementById("mm-list"),
    mmKpiTop: document.getElementById("mm-kpi-top"),
    mmKpiTopSub: document.getElementById("mm-kpi-top-sub"),
    mmKpiBest: document.getElementById("mm-kpi-best"),
    mmKpiBestSub: document.getElementById("mm-kpi-best-sub"),
    mmKpiCount: document.getElementById("mm-kpi-count"),
    // Waylaid Crates & Writs elements
    crEyebrow: document.getElementById("cr-eyebrow"),
    crHubLoc: document.getElementById("cr-hub-loc"),
    subCratesBtn: document.getElementById("sub-crates-btn"),
    subWritsBtn: document.getElementById("sub-writs-btn"),
    crToolbarCrates: document.getElementById("cr-toolbar-crates"),
    crToolbarWrits: document.getElementById("cr-toolbar-writs"),
    panelCratesList: document.getElementById("panel-crates-list"),
    panelWritsList: document.getElementById("panel-writs-list"),
    crGoal: document.getElementById("cr-goal"),
    crTier: document.getElementById("cr-tier"),
    crQuality: document.getElementById("cr-quality"),
    cratesList: document.getElementById("crates-list"),
    crKpiBest: document.getElementById("cr-kpi-best"),
    crKpiBestSub: document.getElementById("cr-kpi-best-sub"),
    crKpiGoal: document.getElementById("cr-kpi-goal"),
    crKpiGoalSub: document.getElementById("cr-kpi-goal-sub"),
    crKpiStanding: document.getElementById("cr-kpi-standing"),
    crKpiStandingSub: document.getElementById("cr-kpi-standing-sub"),
    crKpiWrits: document.getElementById("cr-kpi-writs"),
    crKpiWritsSub: document.getElementById("cr-kpi-writs-sub"),
    wrRepInput: document.getElementById("wr-rep-input"),
    wrTierFilter: document.getElementById("wr-tier-filter"),
    wrHideDone: document.getElementById("wr-hide-done"),
    wrCopyMacro: document.getElementById("wr-copy-macro"),
    wrImportInput: document.getElementById("wr-import-input"),
    wrImportBtn: document.getElementById("wr-import-btn"),
    wrClearBtn: document.getElementById("wr-clear-btn"),
    wrImportStatus: document.getElementById("wr-import-status"),
    wrRepPlan: document.getElementById("wr-rep-plan"),
    writsList: document.getElementById("writs-list"),
  };

  let activeView = location.hash === "#money" ? "money" : location.hash === "#crates" ? "crates" : (localStorage.getItem("wowForever.view") || "leveling");
  let activeCrateSub = localStorage.getItem("wowForever.crateSub") || "crates";
  let expandAllLvl = false;
  let expandAllMm = false;
  let mmBatch = 1;

  const priceCache = new Map();
  let liveData = null;
  let activeRealm = localStorage.getItem("wowForever.realm") || "rp-pvp-forever-us";
  if (!REALM_LABELS[activeRealm]) activeRealm = "rp-pvp-forever-us";
  let activeFaction = localStorage.getItem("wowForever.faction") || "alliance";
  if (activeFaction !== "alliance" && activeFaction !== "horde") activeFaction = "alliance";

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
    if (els.themeSelect) els.themeSelect.value = valid;
  }
  if (els.themeSelect) {
    els.themeSelect.addEventListener("change", (e) => applyTheme(e.target.value));
  }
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

  // Scalable WoW Gold / Silver / Copper SVG coin renderer
  function renderCoins(targetEl, copper, signed = false, suffix = "") {
    targetEl.textContent = "";
    if (copper === null || copper === undefined || Number.isNaN(copper)) {
      targetEl.textContent = "N/A";
      return;
    }
    const wrap = document.createElement("span");
    wrap.className = "coin-wrap";
    const neg = copper < 0;
    const sign = neg ? "−" : signed && copper > 0 ? "+" : "";
    if (sign) wrap.append(document.createTextNode(sign));

    const abs = Math.abs(Math.round(copper));
    const g = Math.floor(abs / 10000);
    const s = Math.floor((abs % 10000) / 100);
    const c = abs % 100;

    const addPart = (val, coinFile) => {
      const part = document.createElement("span");
      part.className = "coin-part";
      part.append(document.createTextNode(String(val)));
      const img = document.createElement("img");
      img.className = "coin-ico";
      img.src = `../assets/wow-ui/${coinFile}`;
      img.alt = "";
      img.setAttribute("aria-hidden", "true");
      part.append(img);
      wrap.append(part);
    };

    if (g >= 100) {
      addPart(g.toLocaleString(), "coin-gold.svg");
    } else if (g > 0) {
      addPart(g, "coin-gold.svg");
      if (s > 0) addPart(String(s).padStart(2, "0"), "coin-silver.svg");
    } else if (s > 0) {
      addPart(s, "coin-silver.svg");
      if (c > 0) addPart(String(c).padStart(2, "0"), "coin-copper.svg");
    } else {
      addPart(c, "coin-copper.svg");
    }
    if (suffix) wrap.append(document.createTextNode(suffix));
    targetEl.append(wrap);
  }

  // Close any open mobile tap-tooltip when clicking elsewhere
  document.addEventListener("click", () => {
    document.querySelectorAll(".action-badge.open, .de-badge.open").forEach((b) => b.classList.remove("open"));
  });

  // Render clean 3-line Cost / Value (or Vendor Value) / Profit stack with WoW coins
  function buildPriceStack(costCopper, valueCopper, valueLabel, profitCopper, reuseText = null) {
    const stack = document.createElement("div");
    stack.className = "price-stack";

    const addRow = (label, copper, signed = false, cls = "") => {
      const row = document.createElement("div");
      row.className = `price-row${cls ? " " + cls : ""}`;
      const lbl = document.createElement("span");
      lbl.className = "price-lbl";
      lbl.textContent = label;
      const val = document.createElement("span");
      if (typeof copper === "string") {
        val.textContent = copper;
      } else {
        renderCoins(val, copper, signed);
      }
      row.append(lbl, val);
      stack.appendChild(row);
    };

    addRow("Cost:", costCopper, false);
    if (reuseText) {
      addRow("Value:", reuseText, false, "c-pri");
    } else {
      addRow(valueLabel, valueCopper, false);
      addRow("Profit:", profitCopper, true, `is-profit ${profitCopper >= 0 ? "c-ok" : "c-err"}`);
    }
    return stack;
  }

  // Disenchant (DE) lookup for Uncommon (green) crafted gear -> Classic/Forever Dust (75%) + Essence (20%)
  const DE_TABLE = {
    "Embossed Leather Gloves":  { dust: "Strange Dust",  dQty: 1.5, ess: "Lesser Magic Essence",   eQty: 1.5 },
    "Light Leather Pants":      { dust: "Strange Dust",  dQty: 3.5, ess: "Greater Magic Essence",  eQty: 1.5 },
    "Hillman's Leather Gloves": { dust: "Soul Dust",     dQty: 1.5, ess: "Lesser Mystic Essence",  eQty: 1.5 },
    "Barbaric Harness":         { dust: "Soul Dust",     dQty: 3.5, ess: "Greater Mystic Essence", eQty: 1.5 },
    "Nightscape Headband":      { dust: "Vision Dust",   dQty: 1.5, ess: "Lesser Nether Essence",  eQty: 1.5 },
    "Nightscape Pants":         { dust: "Vision Dust",   dQty: 3.5, ess: "Greater Nether Essence", eQty: 1.5 },
    "Wicked Leather Gauntlets": { dust: "Dream Dust",    dQty: 1.5, ess: "Lesser Eternal Essence", eQty: 1.5 },
    "Runic Leather Bracers":    { dust: "Dream Dust",    dQty: 3.5, ess: "Lesser Eternal Essence", eQty: 1.5 },
    "Wicked Leather Belt":      { dust: "Illusion Dust", dQty: 1.5, ess: "Greater Eternal Essence",eQty: 1.5 },
    "Flying Tiger Goggles":     { dust: "Strange Dust",  dQty: 3.5, ess: "Greater Magic Essence",  eQty: 1.5 },
    "Catseye Ultra Goggles":    { dust: "Vision Dust",   dQty: 3.5, ess: "Greater Nether Essence", eQty: 1.5 },
    "Rough Bronze Shoulders":   { dust: "Strange Dust",  dQty: 3.5, ess: "Greater Magic Essence",  eQty: 1.5 },
    "Green Iron Bracers":       { dust: "Soul Dust",     dQty: 1.5, ess: "Lesser Mystic Essence",  eQty: 1.5 },
    "Dazzling Mithril Rapier":  { dust: "Vision Dust",   dQty: 3.5, ess: "Greater Nether Essence", eQty: 1.5, isWeapon: true },
    "Radiant Boots":            { dust: "Dream Dust",    dQty: 3.5, ess: "Greater Eternal Essence",eQty: 1.5 },
    "Radiant Leggings":         { dust: "Illusion Dust", dQty: 1.5, ess: "Greater Eternal Essence",eQty: 1.5 },
    "Azure Silk Hood":          { dust: "Soul Dust",     dQty: 1.5, ess: "Lesser Mystic Essence",  eQty: 1.5 },
    "Azure Silk Cloak":         { dust: "Soul Dust",     dQty: 3.5, ess: "Greater Mystic Essence", eQty: 1.5 },
    "Black Mageweave Leggings": { dust: "Vision Dust",   dQty: 3.5, ess: "Greater Nether Essence", eQty: 1.5 },
    "Brightcloth Robe":         { dust: "Dream Dust",    dQty: 3.5, ess: "Lesser Eternal Essence", eQty: 1.5 },
  };

  function getDisenchantEstimate(name) {
    const entry = DE_TABLE[name];
    if (!entry) return null;
    const dPrice = getCommodity(entry.dust);
    const ePrice = getCommodity(entry.ess);
    if (dPrice == null && ePrice == null) return null;
    // Armor = 75% dust / 20% essence; Weapons = 20% dust / 75% essence
    const dChance = entry.isWeapon ? 0.2 : 0.75;
    const eChance = entry.isWeapon ? 0.75 : 0.2;
    const expected = Math.round((dPrice || 0) * entry.dQty * dChance + (ePrice || 0) * entry.eQty * eChance);
    if (expected <= 0) return null;
    return { expected, dust: entry.dust, ess: entry.ess, dPct: Math.round(dChance * 100), ePct: Math.round(eChance * 100) };
  }

  // Curated WoW Forever Recipe Sources & Requirements (faction-aware whereA / whereH)
  const COMMERCE_A = "Azeroth Commerce Authority (Redridge Mtns, 9.7, 71.8)";
  const COMMERCE_H = "Durotar Supply & Logistics (The Barrens, 42.0, 34.0)";

  const RECIPE_SOURCES = {
    // --- LEATHERWORKING ---
    "Light Armor Kit":          { tag: "Trainer", cls: "src-trainer", where: "Known on learning Leatherworking" },
    "Embossed Leather Gloves":  { tag: "Trainer", cls: "src-trainer", where: "Leatherworking Trainer (1.5s)" },
    "Light Leather Pants":      { tag: "Trainer", cls: "src-trainer", where: "Leatherworking Trainer (4s)" },
    "Cured Heavy Hide":         { tag: "Trainer", cls: "src-trainer", where: "Leatherworking Trainer (10s)" },
    "Hillman's Leather Gloves": { tag: "Trainer", cls: "src-trainer", where: "Leatherworking Trainer (5s)" },
    "Barbaric Harness":         { tag: "Trainer", cls: "src-trainer", where: "Leatherworking Trainer (20s)" },
    "Thick Armor Kit":          { tag: "Trainer", cls: "src-trainer", where: "Leatherworking Trainer (20s)" },
    "Nightscape Headband":      { tag: "Trainer", cls: "src-trainer", where: "Leatherworking Trainer (25s)" },
    "Nightscape Pants":         { tag: "Trainer", cls: "src-trainer", where: "Leatherworking Trainer (40s)" },
    "Cured Rugged Hide":        { tag: "Trainer", cls: "src-trainer", where: "Artisan LW Trainer (250)", req: "Salt Shaker (3-day CD)" },
    "Mystic Medium Armor Kit":  { tag: "Commerce / Supply", cls: "src-commerce", whereA: COMMERCE_A, whereH: COMMERCE_H, req: "Merchant's Favor + Rep" },
    "Forceful Medium Armor Kit":{ tag: "Commerce / Supply", cls: "src-commerce", whereA: COMMERCE_A, whereH: COMMERCE_H, req: "Merchant's Favor + Rep" },
    "Mystic Thick Armor Kit":   { tag: "Quest / Rep", cls: "src-quest", where: "1-step Quest: Leather Technique (Desolace, 34,87)", req: "1× Barbaric Harness (no rep)" },
    "Mystic Rugged Armor Kit":  { tag: "Commerce / Supply", cls: "src-commerce", whereA: COMMERCE_A, whereH: COMMERCE_H, req: "Honored + Merchant's Favor" },
    "Wild Leather Armor Kit":   { tag: "Quest / Rep", cls: "src-quest", where: "WoW Forever Endgame LW Pattern (Mount Hyjal / Camp)", req: "Skill 300" },
    "Sewing Machine":           { tag: "Dungeon / Raid", cls: "src-dungeon", where: "Blueprint drops from Vectus (Scholomance) or AH", req: "Placed near Campfire" },
    "Wicked Leather Gauntlets": { tag: "AH / Drop", cls: "src-drop", where: "World drop (Green/Jadefire mobs) or AH" },
    "Runic Leather Bracers":    { tag: "AH / Drop", cls: "src-drop", where: "World drop ( lvl 50+ mobs) or AH" },
    "Wicked Leather Belt":      { tag: "AH / Drop", cls: "src-drop", where: "World drop (Winterspring / EPL) or AH" },
    "Devilsaur Gauntlets":      { tag: "AH / Drop", cls: "src-drop", where: "Drops from Un'Goro Oozes (or AH)" },
    "Devilsaur Leggings":       { tag: "AH / Drop", cls: "src-drop", where: "Drops from Un'Goro Cloning Oozes (or AH)" },
    "Hide of the Wild":         { tag: "Dungeon / Raid", cls: "src-dungeon", where: "Knot Thimblejack's Cache (Dire Maul North) or AH", req: "Tribal LW (300)" },
    "Timbermaw Tunic":          { tag: "Quest / Rep", cls: "src-quest", where: "Meilosh (Felwood, Timbermaw Hold)", req: "Timbermaw Hold Rep" },
    "Warbear Helm":             { tag: "Quest / Rep", cls: "src-quest", where: "Meilosh (Felwood, Timbermaw Hold)", req: "Timbermaw Hold (Friendly)" },
    "Black Dragonscale Helm":   { tag: "Dungeon / Raid", cls: "src-dungeon", where: "Drops in UBRS / Blackrock Spire or AH", req: "Dragonscale LW" },
    "Ironfeather Leggings":     { tag: "AH / Drop", cls: "src-drop", where: "Drops from Vilebranch mobs (Hinterlands) or AH" },
    "Pristine Scorpid Leggings":{ tag: "Commerce / Supply", cls: "src-commerce", whereA: COMMERCE_A, whereH: COMMERCE_H, req: "Merchant's Favor / WoW Forever LW" },
    "Dawn Armor":               { tag: "Quest / Rep", cls: "src-quest", where: "Argent Dawn Quartermaster (EPL / WPL)", req: "Argent Dawn Rep" },
    "Mongoose Boots":           { tag: "AH / Drop", cls: "src-drop", where: "WoW Forever Pattern (AH / Endgame Drop)", req: "Skill 300" },

    // --- ENGINEERING ---
    "Rough Dynamite":           { tag: "Trainer", cls: "src-trainer", where: "Known on learning Engineering" },
    "Handful of Copper Bolts":  { tag: "Trainer", cls: "src-trainer", where: "Engineering Trainer (1s)" },
    "Copper Tube":              { tag: "Trainer", cls: "src-trainer", where: "Engineering Trainer (1.5s)" },
    "Copper Modulator":         { tag: "Trainer", cls: "src-trainer", where: "Engineering Trainer (2s)" },
    "Crafted Heavy Shot":       { tag: "Trainer", cls: "src-trainer", where: "Engineering Trainer (2.5s)" },
    "Flying Tiger Goggles":     { tag: "Trainer", cls: "src-trainer", where: "Engineering Trainer (4s)" },
    "Crafted Solid Shot":       { tag: "Trainer", cls: "src-trainer", where: "Engineering Trainer (5s)" },
    "Aquadynamic Fish Attractor":{ tag: "Trainer", cls: "src-trainer", where: "Engineering Trainer (5s)" },
    "Iron Strut":               { tag: "Trainer", cls: "src-trainer", where: "Engineering Trainer (6s)" },
    "Iron Grenade":             { tag: "Trainer", cls: "src-trainer", where: "Engineering Trainer (9s)" },
    "Solid Dynamite":           { tag: "Trainer", cls: "src-trainer", where: "Engineering Trainer (175)" },
    "Unstable Trigger":         { tag: "Trainer", cls: "src-trainer", where: "Engineering Trainer (12s)" },
    "Hi-Explosive Bomb":        { tag: "Trainer", cls: "src-trainer", where: "Engineering Trainer (25s)" },
    "Dense Blasting Powder":    { tag: "Trainer", cls: "src-trainer", where: "Engineering Trainer (30s)" },
    "Mithril Gyro-Shot":        { tag: "Trainer", cls: "src-trainer", where: "Artisan Engineering Trainer (240)" },
    "Truesilver Transformer":   { tag: "Trainer", cls: "src-trainer", where: "Artisan Engineering Trainer (260)" },
    "Goblin Sapper Charge":     { tag: "Trainer", cls: "src-trainer", where: "Goblin Engineering Trainer (Gadgetzan)", req: "Goblin Engineering" },
    "Catseye Ultra Goggles":    { tag: "AH / Drop", cls: "src-drop", where: "World drop (lvl 40–50 mobs) or AH" },
    "Sniper Scope":             { tag: "AH / Drop", cls: "src-drop", where: "World drop (lvl 45–55 mobs) or AH" },
    "Thorium Widget":           { tag: "Vendor", cls: "src-vendor", where: "Xizzer Fizzbolt (Winterspring, Everlook 60,38) — limited stock or AH" },
    "Delicate Arcanite Converter":{ tag: "Vendor", cls: "src-vendor", where: "Xizzer Fizzbolt (Winterspring, Everlook 60,38) — limited stock or AH" },
    "Thorium Shells":           { tag: "AH / Drop", cls: "src-drop", where: "World drop (lvl 55+ mobs / Dungeons) or AH" },
    "Swiftfeather Arrow":       { tag: "Quest / Rep", cls: "src-quest", where: "Quest: Choice Ammunition — Aisarra Nightmeadow (Mount Hyjal, Summit of Eternity)", req: "Guardians of Hyjal (Friendly) · Pick 1 of 2" },
    "Swiftstrike Shot":         { tag: "Quest / Rep", cls: "src-quest", where: "Quest: Choice Ammunition — Aisarra Nightmeadow (Mount Hyjal, Summit of Eternity)", req: "Guardians of Hyjal (Friendly) · Pick 1 of 2" },
    "Ultrasafe Rechargeable Battery": { tag: "Commerce / Supply", cls: "src-commerce", whereA: "Fritz Fizzle — " + COMMERCE_A, whereH: "Fizzlefuse — " + COMMERCE_H, req: "Honored + 360 Merchant's Favor" },
    "EZ-Thro Field Transporter: Gadgetzan": { tag: "Commerce / Supply", cls: "src-commerce", whereA: "Fritz Fizzle — " + COMMERCE_A, whereH: "Fizzlefuse — " + COMMERCE_H, req: "Merchant's Favor + Rep" },
    "SAF-T Emergency Ripper: Everlook":     { tag: "Commerce / Supply", cls: "src-commerce", whereA: "Fritz Fizzle — " + COMMERCE_A, whereH: "Fizzlefuse — " + COMMERCE_H, req: "Merchant's Favor + Rep" },
    "SAF-T Ultra Precision Scope":          { tag: "Commerce / Supply", cls: "src-commerce", whereA: "Fritz Fizzle — " + COMMERCE_A, whereH: "Fizzlefuse — " + COMMERCE_H, req: "Merchant's Favor + Rep" },
    "Anarchist's Workbench":    { tag: "Dungeon / Raid", cls: "src-dungeon", where: "Blueprint drops in high-level Dungeons / AH", req: "Placed near Campfire" },

    // --- BLACKSMITHING ---
    "Rough Sharpening Stone":   { tag: "Trainer", cls: "src-trainer", where: "Known on learning Blacksmithing" },
    "Rough Grinding Stone":     { tag: "Trainer", cls: "src-trainer", where: "Blacksmithing Trainer (1s)" },
    "Coarse Sharpening Stone":  { tag: "Trainer", cls: "src-trainer", where: "Blacksmithing Trainer (2s)" },
    "Coarse Grinding Stone":    { tag: "Trainer", cls: "src-trainer", where: "Blacksmithing Trainer (2s)" },
    "Silver Rod":               { tag: "Trainer", cls: "src-trainer", where: "Blacksmithing Trainer (1s)" },
    "Rough Bronze Leggings":    { tag: "Trainer", cls: "src-trainer", where: "Blacksmithing Trainer (3s)" },
    "Rough Bronze Shoulders":   { tag: "Trainer", cls: "src-trainer", where: "Blacksmithing Trainer (4s)" },
    "Heavy Sharpening Stone":   { tag: "Trainer", cls: "src-trainer", where: "Blacksmithing Trainer (10s)" },
    "Golden Rod":               { tag: "Trainer", cls: "src-trainer", where: "Blacksmithing Trainer (10s)" },
    "Green Iron Bracers":       { tag: "Trainer", cls: "src-trainer", where: "Blacksmithing Trainer (10s)" },
    "Solid Sharpening Stone":   { tag: "Trainer", cls: "src-trainer", where: "Blacksmithing Trainer (25s)" },
    "Truesilver Rod":           { tag: "Trainer", cls: "src-trainer", where: "Blacksmithing Trainer (25s)" },
    "Dense Sharpening Stone":   { tag: "Trainer", cls: "src-trainer", where: "Artisan Blacksmithing Trainer (1g)" },
    "Dense Grinding Stone":     { tag: "Trainer", cls: "src-trainer", where: "Artisan Blacksmithing Trainer (250)" },
    "Dense Weightstone":        { tag: "Trainer", cls: "src-trainer", where: "Artisan Blacksmithing Trainer (250)" },
    "Arcanite Rod":             { tag: "Trainer", cls: "src-trainer", where: "Artisan Blacksmithing Trainer (275)" },
    "Arcanite Skeleton Key":    { tag: "Trainer", cls: "src-trainer", where: "Artisan Blacksmithing Trainer (275)" },
    "Inlaid Mithril Cylinder":  { tag: "Trainer", cls: "src-trainer", where: "Gnomish Engineering / Blacksmithing Quest (Booty Bay)" },
    "Ornate Mithril Helm":      { tag: "Quest / Rep", cls: "src-quest", where: "Mithril Order Questline (Galvan the Ancient, STV 50,20)" },
    "Iron Shield Spike":        { tag: "AH / Drop", cls: "src-drop", where: "World drop (lvl 25–35 mobs) or AH" },
    "Steel Weapon Chain":       { tag: "AH / Drop", cls: "src-drop", where: "World drop (lvl 35–45 mobs) or AH" },
    "Moonsteel Broadsword":     { tag: "Vendor", cls: "src-vendor", where: "Zarena Cromwind (Booty Bay, 28,75) — limited stock or AH" },
    "Mithril Shield Spike":     { tag: "AH / Drop", cls: "src-drop", where: "World drop (lvl 40–50 mobs) or AH" },
    "Dazzling Mithril Rapier":  { tag: "AH / Drop", cls: "src-drop", where: "World drop (lvl 45–55 mobs) or AH" },
    "Phantom Blade":            { tag: "AH / Drop", cls: "src-drop", where: "World drop / Stratholme or AH", req: "Weaponsmith" },
    "Thorium Shield Spike":     { tag: "AH / Drop", cls: "src-drop", where: "World drop (lvl 55+ / Dungeons) or AH" },
    "Radiant Boots":            { tag: "AH / Drop", cls: "src-drop", where: "World drop (lvl 55+ mobs) or AH" },
    "Radiant Leggings":         { tag: "AH / Drop", cls: "src-drop", where: "World drop (lvl 55+ mobs) or AH" },
    "Elemental Sharpening Stone":{ tag: "Dungeon / Raid", cls: "src-dungeon", where: "Molten Core boss drop (or AH)" },
    "Lionheart Helm":           { tag: "Dungeon / Raid", cls: "src-dungeon", where: "World / Raid boss drop (or AH)", req: "Armorsmith (300)" },
    "Master Forge":             { tag: "Dungeon / Raid", cls: "src-dungeon", where: "Blueprint drops in Endgame Dungeons (or AH)", req: "Placed near Campfire" },
    "Ironwood Blade":           { tag: "Dungeon / Raid", cls: "src-dungeon", where: "Plans: Ironwood Blade (Endgame drop / AH)", req: "Placed Master Forge (300)" },

    // --- ALCHEMY ---
    "Elixir of Minor Force":    { tag: "Trainer", cls: "src-trainer", where: "Known on learning Alchemy" },
    "Elixir of Minor Defense":  { tag: "Trainer", cls: "src-trainer", where: "Known on learning Alchemy" },
    "Lesser Discolored Healing Potion": { tag: "Trainer", cls: "src-trainer", where: "Alchemy Trainer (1s)" },
    "Elixir of Wisdom":         { tag: "Trainer", cls: "src-trainer", where: "Alchemy Trainer (5s)" },
    "Discolored Healing Potion":{ tag: "Trainer", cls: "src-trainer", where: "Alchemy Trainer (5s)" },
    "Greater Discolored Healing Potion":{ tag: "Trainer", cls: "src-trainer", where: "Alchemy Trainer (15s)" },
    "Elixir of Greater Agility":{ tag: "Trainer", cls: "src-trainer", where: "Artisan Alchemy Trainer (1g 20s)" },
    "Greater Arcane Elixir":    { tag: "Trainer", cls: "src-trainer", where: "Artisan Alchemy Trainer (285)" },
    "Draught of Detect Lesser Invisibility": { tag: "AH / Drop", cls: "src-drop", where: "World drop or AH (~8s)" },
    "Elixir of Greater Defense":{ tag: "Trainer", cls: "src-trainer", where: "Artisan Alchemy Trainer (or AH Recipe)" },
    "Elixir of the Phalanx":    { tag: "Commerce / Supply", cls: "src-commerce", whereA: COMMERCE_A, whereH: COMMERCE_H, req: "Merchant's Favor + Rep" },
    "Elixir of Greater Fortitude":{ tag: "Commerce / Supply", cls: "src-commerce", whereA: COMMERCE_A, whereH: COMMERCE_H, req: "Merchant's Favor + Rep" },
    "Transmute: Arcanite":      { tag: "Vendor", cls: "src-vendor", where: "Alchemist Pestlezugg (Tanaris, Gadgetzan 50,27) — 5g", req: "48h Cooldown" },
    "Transmute: Undeath to Water":{ tag: "AH / Drop", cls: "src-drop", where: "World drop (lvl 55+ undead / Scholo / Strat) or AH", req: "24h Cooldown" },
    "Transmute: Earth to Water":{ tag: "Vendor", cls: "src-vendor", where: "Timbermaw Hold / Azshara Vendor or AH", req: "24h Cooldown" },
    "Transmute: Earth to Life": { tag: "AH / Drop", cls: "src-drop", where: "World drop (lvl 55+ mobs) or AH", req: "24h Cooldown" },
    "Transmute: Legionite":     { tag: "AH / Drop", cls: "src-drop", where: "Drops from Felguard Sentinels (Mount Hyjal) or AH", req: "47h Cooldown (275)" },
    "Flask of the Titans":      { tag: "Dungeon / Raid", cls: "src-dungeon", where: "Drops from General Drakkisath (UBRS) or AH", req: "Alchemy Lab" },
    "Flask of Supreme Power":   { tag: "Dungeon / Raid", cls: "src-dungeon", where: "Drops from Ras Frostwhisper (Scholomance) or AH", req: "Alchemy Lab" },
    "Flask of Distilled Wisdom":{ tag: "Dungeon / Raid", cls: "src-dungeon", where: "Drops from Balnazzar (Stratholme Live) or AH", req: "Alchemy Lab" },
    "Flask of Chromatic Resistance":{ tag: "Dungeon / Raid", cls: "src-dungeon", where: "Drops from Gyth (UBRS) or AH", req: "Alchemy Lab" },
    "Flask of Natural Aggression":{ tag: "Quest / Rep", cls: "src-quest", where: "Quest: A Useful Concoction — Aisarra Nightmeadow (Mount Hyjal)", req: "Guardians of Hyjal · Pick 1" },
    "Flask of Natural Precision": { tag: "Quest / Rep", cls: "src-quest", where: "Quest: A Useful Concoction — Aisarra Nightmeadow (Mount Hyjal)", req: "Guardians of Hyjal · Pick 1" },
    "Flask of Natural Accuracy":  { tag: "Quest / Rep", cls: "src-quest", where: "Quest: A Useful Concoction — Aisarra Nightmeadow (Mount Hyjal)", req: "Guardians of Hyjal · Pick 1" },
    "Flask of Natural Swiftness": { tag: "Quest / Rep", cls: "src-quest", where: "Quest: A Useful Concoction — Aisarra Nightmeadow (Mount Hyjal)", req: "Guardians of Hyjal · Pick 1" },

    // --- TAILORING ---
    "Linen Bag":                { tag: "Trainer", cls: "src-trainer", where: "Known on learning Tailoring" },
    "Brown Linen Vest":         { tag: "Trainer", cls: "src-trainer", where: "Tailoring Trainer (50c)" },
    "Reinforced Linen Cape":    { tag: "Trainer", cls: "src-trainer", where: "Tailoring Trainer (2s)" },
    "Red Linen Bag":            { tag: "AH / Drop", cls: "src-drop", where: "Low-level world drop or AH (~1s)" },
    "Bolt of Silk Cloth":       { tag: "Trainer", cls: "src-trainer", where: "Tailoring Trainer (5s)" },
    "Azure Silk Hood":          { tag: "Trainer", cls: "src-trainer", where: "Tailoring Trainer (6s)" },
    "Azure Silk Cloak":         { tag: "Vendor", cls: "src-vendor", whereA: "Borya / Outfitter Eric (IF) or AH (15s)", whereH: "Borya (Orgrimmar, 63,51) — 15s" },
    "Black Mageweave Leggings": { tag: "Trainer", cls: "src-trainer", where: "Tailoring Trainer (40s)" },
    "Bolt of Runecloth":        { tag: "Trainer", cls: "src-trainer", where: "Artisan Tailoring Trainer (1g)" },
    "Brightcloth Robe":         { tag: "AH / Drop", cls: "src-drop", where: "World drop (lvl 50+ mobs) or AH (~50s)" },
    "Mooncloth":                { tag: "Vendor", cls: "src-vendor", where: "Qia (Winterspring, Everlook 61,37) — 2g", req: "Moonwell + 4-day CD" },
    "Mooncloth Bag":            { tag: "AH / Drop", cls: "src-drop", where: "World drop (lvl 55+ mobs / Dungeons) or AH" },
    "Cenarion Herb Bag":        { tag: "Quest / Rep", cls: "src-quest", where: "Kania (Silithus, Cenarion Hold 52,39)", req: "Cenarion Circle (Friendly)" },
    "Mageweave Reagent Bag":    { tag: "Vendor", cls: "src-vendor", where: "Tailoring Supplies Vendor / AH" },
    "Runecloth Reagent Bag":    { tag: "Vendor", cls: "src-vendor", where: "Qia (Everlook, Winterspring) / Tailoring Vendor or AH" },
    "Mooncloth Reagent Bag":    { tag: "Quest / Rep", cls: "src-quest", where: "Dala Fairmaw (Barkskin Burrow)", req: "Honored + 10 Deadwood Tribal Beads" },
    "Bottomless Reagent Bag":   { tag: "Dungeon / Raid", cls: "src-dungeon", where: "Drops from Venom Belchers (~4%, Undead Stratholme) or AH", req: "Skill 300" },
    "Felcloth Bag":             { tag: "AH / Drop", cls: "src-drop", where: "Drops from Jannos / Satyrs (Felwood / DM) or AH" },
    "Felblood Soul Bag":        { tag: "Dungeon / Raid", cls: "src-dungeon", where: "Endgame WoW Forever Tailoring Pattern (AH / Drop)", req: "Skill 300" },
    "Robe of Winter Night":     { tag: "AH / Drop", cls: "src-drop", where: "Drops from Cobalt Mageweavers (Winterspring) or AH" },
    "Green Winter Clothes":     { tag: "Event", cls: "src-event", where: "Smokywood Pastures Vendor (Feast of Winter Veil) or AH" },
    "Red Winter Clothes":       { tag: "Event", cls: "src-event", where: "Smokywood Pastures Vendor (Feast of Winter Veil) or AH" },
    "Spinning Wheel":           { tag: "AH / Drop", cls: "src-drop", where: "Blueprint drops from Unstable Sentinel (Dalaran, ~7.4%) or AH", req: "Placed at Camp (140)" },
    "Loom":                     { tag: "Dungeon / Raid", cls: "src-dungeon", where: "Blueprint drops from Baroness Anastari (Stratholme) or AH", req: "Placed at Camp (300)" },

    // --- ENCHANTING ---
    "Enchant Bracer - Inferior Stamina": { tag: "Trainer", cls: "src-trainer", where: "Known on learning Enchanting" },
    "Lesser Magic Wand":        { tag: "Trainer", cls: "src-trainer", where: "Enchanting Trainer (50c)" },
    "Greater Magic Wand":       { tag: "Trainer", cls: "src-trainer", where: "Enchanting Trainer (2s)" },
    "Novice's Practice Wand":   { tag: "Trainer", cls: "src-trainer", where: "Enchanting Trainer" },
    "Enchant Bracer - Lesser Stamina": { tag: "Trainer", cls: "src-trainer", where: "Enchanting Trainer (15s)" },
    "Enchant Boots - Lesser Agility":  { tag: "Trainer", cls: "src-trainer", where: "Enchanting Trainer (28s)" },
    "Enchant Gloves - Agility": { tag: "Trainer", cls: "src-trainer", where: "Artisan Enchanting Trainer (Annora, Uldaman)" },
    "Enchanted Leather":        { tag: "Trainer", cls: "src-trainer", where: "Artisan Enchanting Trainer (Annora, Uldaman — 250)" },
    "Enchanted Thorium":        { tag: "Trainer", cls: "src-trainer", where: "Artisan Enchanting Trainer (Annora, Uldaman — 250)" },
    "Minor Wizard Oil":         { tag: "Vendor", cls: "src-vendor", whereA: "Kania (Silithus) / Jessara Cordell (SW)", whereH: "Kania (Silithus) / Lyna (Silvermoon/UC)" },
    "Lesser Wizard Oil":        { tag: "Vendor", cls: "src-vendor", where: "Kania (Silithus, Cenarion Hold 52,39) — 40s" },
    "Lesser Mana Oil":          { tag: "Vendor", cls: "src-vendor", where: "Kania (Silithus, Cenarion Hold 52,39) — 1g" },
    "Wizard Oil":               { tag: "Vendor", cls: "src-vendor", where: "Kania (Silithus, Cenarion Hold 52,39) — 2g" },
    "Arcane Salvager":          { tag: "Dungeon / Raid", cls: "src-dungeon", where: "Blueprint: Arcane Salvager (Dungeon Drop / AH)", req: "Placed at Camp (140)" },
    "Enchanted Lute":           { tag: "Commerce / Supply", cls: "src-commerce", whereA: COMMERCE_A, whereH: COMMERCE_H, req: "Merchant's Favor + Rep" },

    // --- FIRST AID ---
    "Linen Bandage":            { tag: "Trainer", cls: "src-trainer", where: "Known on learning First Aid" },
    "First Aid Kit":            { tag: "Trainer", cls: "src-trainer", where: "First Aid Trainer (20)", req: "Camp Object" },
    "Minor Healing Potion":     { tag: "Trainer", cls: "src-trainer", where: "First Aid Trainer (1s)" },
    "Anti-Venom":               { tag: "Trainer", cls: "src-trainer", where: "First Aid Trainer (2.6s)" },
    "Strong Anti-Venom":        { tag: "Vendor", cls: "src-vendor", whereA: "Deneb Walker (Arathi Highlands, 27,58)", whereH: "Balai Lok'Wein (Dustwallow Marsh, 36,30)" },
    "Simple Poultice":          { tag: "Trainer", cls: "src-trainer", where: "First Aid Trainer (2.6s)" },
    "Superior Poultice":        { tag: "Trainer", cls: "src-trainer", where: "Expert First Aid Trainer (210)" },
    "Powerful Poultice":        { tag: "Quest / Rep", cls: "src-quest", where: "Quest: Transmuted Tincture (Manual: Powerful Poultice)", req: "Skill 280–300" },
    "Healing Potion":           { tag: "Trainer", cls: "src-trainer", where: "First Aid Trainer (8.4s)" },
    "Greater Healing Potion":   { tag: "Trainer", cls: "src-trainer", where: "First Aid Trainer (15s)" },
    "Heavy Silk Bandage":       { tag: "Vendor", cls: "src-vendor", whereA: "Deneb Walker (Arathi Highlands, 27,58) — 22s", whereH: "Balai Lok'Wein (Dustwallow Marsh, 36,30) — 22s" },
    "Mageweave Bandage":        { tag: "Vendor", cls: "src-vendor", whereA: "Deneb Walker (Arathi Highlands, 27,58) — 50s", whereH: "Balai Lok'Wein (Dustwallow Marsh, 36,30) — 50s" },
    "Runecloth Bandage":        { tag: "Trainer", cls: "src-trainer", whereA: "Doctor Gustaf VanHowzen (Theramore, 67,49)", whereH: "Doctor Gregory Victor (Hammerfall, 73,36)", req: "Complete Triage Quest" },
    "Heavy Runecloth Bandage":  { tag: "Trainer", cls: "src-trainer", whereA: "Doctor Gustaf VanHowzen (Theramore, 67,49)", whereH: "Doctor Gregory Victor (Hammerfall, 73,36)", req: "Skill 290" },
    "Major Healing Potion":     { tag: "Vendor", cls: "src-vendor", where: "Evie Whirlbrew (Winterspring, Everlook 60,38) — limited stock or AH" },
    "Powerful Anti-Venom":      { tag: "Quest / Rep", cls: "src-quest", where: "Quartermaster Miranda Breechlock (EPL, Light's Hope)", req: "Argent Dawn (Honored)" },
    "Toxin Study":              { tag: "Dungeon / Raid", cls: "src-dungeon", where: "Blueprint drops from Commander Springvale (SFK, ~7.6%) or AH", req: "Placed near Campfire (140)" },

    // --- COOKING ---
    "Basic Campfire":           { tag: "Trainer", cls: "src-trainer", where: "Known on learning Cooking" },
    "Journeyman Campfire":      { tag: "Trainer", cls: "src-trainer", where: "Cooking Trainer" },
    "Roasted Boar Meat":        { tag: "Trainer", cls: "src-trainer", where: "Known on learning Cooking" },
    "Longjaw Mud Snapper":      { tag: "Vendor", cls: "src-vendor", where: "Fishing Supplies Vendors (Stormwind / Orgrimmar / Loch Modan) — 4s" },
    "Clam Chowder":             { tag: "Vendor", cls: "src-vendor", whereA: "Kriggon Talsone (Westfall, 36,90) — 8s", whereH: "Tansy Puddlefizz / Trade Vendors — 8s" },
    "Curiously Tasty Omelet":   { tag: "Vendor", cls: "src-vendor", whereA: "Kendor Kabonka (Stormwind, 77,53) — 5s", whereH: "Keena (Arathi Highlands, Hammerfall 74,32) — 5s" },
    "Barbecued Buzzard Wing":   { tag: "Quest / Rep", cls: "src-quest", where: "Quest: Barbecued Buzzard Wings (Badlands, 42,52) or AH", req: "1 Quest (no rep)" },
    "Undermine Clam Chowder":   { tag: "Vendor", cls: "src-vendor", where: "Jabbey (Tanaris, Steamwheedle 67,22) — 30s" },
    "Spotted Yellowtail":       { tag: "Vendor", cls: "src-vendor", where: "Gikkix (Tanaris, Steamwheedle 66,22) — 1g 60s" },
    "Poached Sunscale Salmon":  { tag: "Vendor", cls: "src-vendor", where: "Gikkix (Tanaris, Steamwheedle 66,22) — 2g" },
    "Jungle Stew":              { tag: "Vendor", cls: "src-vendor", where: "Corporal Bluth (STV, Rebel Camp) / Trade Vendor" },
    "Briny Seafood Stew":       { tag: "Vendor", cls: "src-vendor", where: "Trade Goods / Cooking Vendors (STV / Dustwallow)" },
    "Goldthorn Tea":            { tag: "Quest / Rep", cls: "src-quest", where: "Henry Stern (Razorfen Downs dungeon — free teach)" },
    "Thistle Tea":              { tag: "Vendor", cls: "src-vendor", whereA: "Smudge Thunderwood (Alterac Mtns, Ravenholdt) — Rogue", whereH: "Smudge Thunderwood (Ravenholdt) / Shenthul (Org) — Rogue" },
    "Runn Tum Tuber Surprise":  { tag: "Dungeon / Raid", cls: "src-dungeon", where: "Drops from Pusillin (Dire Maul East) or AH" },
    "Gingerbread Cookie":       { tag: "Event", cls: "src-event", where: "Smokywood Pastures Vendor (Feast of Winter Veil) or AH" },
    "Iron Oven":                { tag: "Dungeon / Raid", cls: "src-dungeon", where: "Blueprint drops from Quartermaster Zigris (LBRS) or AH", req: "Placed near Campfire (300)" },
    "Flank au Poivre":          { tag: "AH / Drop", cls: "src-drop", where: "Recipe: Flank au Poivre (Endgame Drop / AH)", req: "Placed Iron Oven (275)" },
    "Sunny Tea":                { tag: "AH / Drop", cls: "src-drop", where: "Drops from Marsh Oracles (Swamp of Sorrows) or AH" },
  };

  function resolveTrainerText(profKey, skillReq, rawWhere) {
    // Only enrich generic "<Prof> Trainer" entries; leave "Known on learning..." and already-named NPCs alone
    if (!rawWhere || !/Trainer\b/i.test(rawWhere) || /\([A-Z][a-z]+,/.test(rawWhere) || /Goblin|Annora|Gadgetzan|Uldaman/i.test(rawWhere)) {
      return rawWhere;
    }
    const cfg = PROFESSIONS[profKey];
    if (!cfg || !cfg.trainers || !cfg.trainers.length) return rawWhere;

    // Pick the trainer tier that teaches this skill level:
    // <75 -> Apprentice/Journeyman (at 1 or 50), 75..149 -> Journeyman (50), 150..224 -> Expert (125), 225+ -> Artisan (200/225)
    const sk = Number(skillReq) || 1;
    let targetAt = 1;
    if (sk >= 225) targetAt = 200;
    else if (sk >= 150) targetAt = 125;
    else if (sk >= 75) targetAt = 50;

    // Find highest trainer whose `at` <= targetAt (skip book-only entries if a city trainer exists)
    let picked = cfg.trainers[0];
    for (const t of cfg.trainers) {
      if (t.at <= targetAt && !t.quest) picked = t;
    }
    const locRaw = activeFaction === "alliance" ? picked.a : picked.h;
    const locClean = (locRaw || "")
      .replace(/^Starter-zone Junior Trainer or /i, "")
      .replace(/\s*—\s*Lvl \d+\+.*$/i, "")
      .trim();

    // Preserve any training cost in parens like "(4s)" or "(1g 20s)"
    const costMatch = rawWhere.match(/\(([\d.]+[gsc](?:\s+[\d.]+[sc])?)\)/i);
    const costSuffix = costMatch ? ` — ${costMatch[1]}` : "";
    return locClean ? `${locClean}${costSuffix}` : rawWhere;
  }

  function buildSourceLine(name, fallbackText = "", spellId = 0, profKey = "", skillReq = 1) {
    const info = RECIPE_SOURCES[name];
    const row = document.createElement("div");
    row.className = "source-row";

    if (info) {
      const badge = document.createElement("span");
      badge.className = `src-badge ${info.cls}`;
      badge.textContent = info.tag;
      row.append(badge);

      let whereText = activeFaction === "alliance"
        ? (info.whereA || info.where || "")
        : (info.whereH || info.where || "");
      if (info.tag === "Trainer" && profKey) {
        whereText = resolveTrainerText(profKey, skillReq, whereText);
      }
      if (whereText) {
        const w = document.createElement("span");
        w.className = "src-where";
        w.textContent = whereText;
        row.append(w);
      }

      if (info.req) {
        const rq = document.createElement("span");
        rq.className = "src-req";
        rq.textContent = `Req: ${info.req}`;
        row.append(rq);
      }
      return row;
    }

    if (fallbackText) {
      const w = document.createElement("span");
      w.className = "src-where";
      w.textContent = fallbackText;
      row.append(w);
      return row;
    }

    // Fallback for newly auto-discovered recipes not yet in curated table
    const badge = document.createElement("span");
    badge.className = "src-badge src-lookup";
    badge.textContent = "Source";
    const link = document.createElement("a");
    link.className = "src-link";
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.addEventListener("click", (e) => e.stopPropagation());
    if (spellId && spellId < 1000000) {
      link.href = `https://www.wowhead.com/classic/spell=${spellId}`;
      link.textContent = "Check recipe source on Wowhead ↗";
    } else {
      link.href = `https://www.google.com/search?q=${encodeURIComponent(`"WoW Forever" "${name}" recipe OR pattern OR schematic`)}`;
      link.textContent = "Look up WoW Forever recipe source ↗";
    }
    row.append(badge, link);
    return row;
  }

  function buildMatsBreakdown(mats, mult = 1, showTotal = false) {
    if (!mats || (Array.isArray(mats) && mats.length === 0)) return null;
    const wrap = document.createElement("div");
    wrap.className = "mats-row";
    if (typeof mats === "string") {
      wrap.textContent = `Mats (×1): ${mats}`;
      return wrap;
    }
    const lbl = document.createElement("span");
    lbl.className = "mats-lbl";
    lbl.textContent = showTotal && mult > 1 ? `Mats (×1 · ×${mult} step):` : `Mats (×${mult}):`;
    wrap.append(lbl);

    for (const [cnt, name, unitPrice] of mats) {
      const chip = document.createElement("span");
      chip.className = "mat-chip";

      const displayCnt = showTotal ? cnt : cnt * mult;
      const qEl = document.createElement("span");
      qEl.className = "mat-qty";
      qEl.textContent = `${displayCnt}×`;
      chip.append(qEl, document.createTextNode(` ${name}`));

      if (unitPrice > 0) {
        const pEl = document.createElement("span");
        pEl.className = "mat-price";
        pEl.textContent = fmtGold(unitPrice);
        chip.append(pEl);
      }

      if (showTotal && mult > 1) {
        const tEl = document.createElement("span");
        tEl.className = "mat-tot";
        tEl.textContent = `(${cnt * mult})`;
        chip.append(tEl);
      }

      wrap.append(chip);
    }
    return wrap;
  }

  function buildDeBadge(de, unitCost, vendVal) {
    const badge = document.createElement("span");
    badge.className = "de-badge";
    badge.tabIndex = 0;
    badge.addEventListener("click", (e) => {
      e.stopPropagation();
      const wasOpen = badge.classList.contains("open");
      document.querySelectorAll(".action-badge.open, .de-badge.open").forEach((b) => b.classList.remove("open"));
      if (!wasOpen) badge.classList.add("open");
    });
    const ico = document.createElement("img");
    ico.className = "de-ico";
    ico.src = "../assets/wow-ui/disenchant.svg";
    ico.alt = "";
    ico.setAttribute("aria-hidden", "true");
    const isProfitable = de.expected * 0.95 > unitCost;
    badge.append(ico, document.createTextNode(isProfitable ? "DE Profit!" : "DE > Vend"));
    const tip = document.createElement("span");
    tip.className = "tooltip-box";
    const deNet = Math.round(de.expected * 0.95);
    tip.textContent = `Disenchanting (any Enchanter breaks green gear into enchanting mats): avg value ~${fmtGold(deNet)} (${de.dPct}% ${de.dust}, ${de.ePct}% ${de.ess}) vs Vendor ${fmtGold(vendVal)}. ${isProfitable ? "Profitable to craft & DE!" : "Mail to an Enchanter alt instead of vendoring."}`;
    badge.append(tip);
    return badge;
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

  function getCommodity(name) {
    return (liveData && liveData.commodities && liveData.commodities[name] != null) ? liveData.commodities[name] : null;
  }

  async function loadRealmData(realm, faction) {
    const key = `${realm}-${faction}`;
    if (priceCache.has(key)) {
      liveData = priceCache.get(key);
      els.liveUpdated.textContent = fmtUpdated(liveData && liveData.updatedAt);
      renderAll();
      return;
    }
    els.liveUpdated.textContent = `Loading ${REALM_LABELS[realm]} (${faction})…`;
    try {
      const res = await fetch(`../assets/prices/${key}.json`, { cache: "no-cache" });
      if (res.ok) {
        const data = await res.json();
        priceCache.set(key, data);
        liveData = data;
      } else {
        liveData = null;
      }
    } catch {
      liveData = null;
    }
    els.liveUpdated.textContent = fmtUpdated(liveData && liveData.updatedAt);
    renderAll();
  }

  const TAB_GROUPS = [
    { id: "crafting",  label: "Artisan",   keys: ["leatherworking", "engineering", "blacksmithing", "alchemy", "tailoring", "enchanting"] },
    { id: "gathering", label: "Gathering", keys: ["mining", "herbalism", "skinning"] },
    { id: "secondary", label: "Secondary", keys: ["cooking", "first-aid", "fishing", "poisons", "lockpicking"] },
  ];

  function renderTabs() {
    els.tabs.textContent = "";
    for (const grp of TAB_GROUPS) {
      const wrap = document.createElement("div");
      wrap.className = "tab-group";
      const lbl = document.createElement("span");
      lbl.className = "tab-group-label";
      lbl.textContent = grp.label;
      const row = document.createElement("div");
      row.className = "tab-row";

      for (const key of grp.keys) {
        const cfg = PROFESSIONS[key];
        if (!cfg) continue;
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
          if (els.mmAllProfs) els.mmAllProfs.checked = false;
          if (activeView === "leveling") history.replaceState(null, "", `#${key}`);
          renderAll();
        });
        row.appendChild(btn);
      }
      wrap.append(lbl, row);
      els.tabs.appendChild(wrap);
    }
  }

  function buildTrainerCard(t, isDone) {
    const card = document.createElement("div");
    card.className = "trainer-card" + (isDone ? " done" : "");

    const left = document.createElement("div");
    left.className = "trainer-left";

    const tag = document.createElement("span");
    tag.className = "trainer-tag" + (t.quest ? " quest-tag" : "");
    if (t.quest) {
      const bang = document.createElement("img");
      bang.className = "quest-ico";
      bang.src = "../assets/wow-ui/quest-bang.svg";
      bang.alt = "";
      bang.setAttribute("aria-hidden", "true");
      tag.append(bang);
    }
    tag.append(document.createTextNode(t.quest ? "Quest / Book" : "Trainer"));

    const title = document.createElement("span");
    title.className = "trainer-title";
    title.textContent = t.rank;

    const loc = document.createElement("span");
    loc.className = "trainer-loc";
    loc.textContent = activeFaction === "alliance" ? t.a : t.h;

    left.append(tag, title, loc);

    const cost = document.createElement("span");
    cost.className = "trainer-cost";
    if (t.cost > 0) renderCoins(cost, t.cost, false);
    else cost.textContent = "Free";

    card.append(left, cost);
    return card;
  }

  function renderAll() {
    renderTabs();
    const cfg = PROFESSIONS[activeProf];
    const isGathering = cfg.type === "gathering";
    const currentSkill = getSkill(activeProf);
    const manualDone = getManualDone(activeProf);
    const facLabel = activeFaction === "alliance" ? "Alliance" : "Horde";

    // Sync realm/faction controls
    els.realmSelect.value = activeRealm;
    els.facAlliance.classList.toggle("active", activeFaction === "alliance");
    els.facHorde.classList.toggle("active", activeFaction === "horde");

    const iconSrc = `../assets/icons/${activeProf}.svg`;
    if (els.heroWatermark) els.heroWatermark.src = iconSrc;
    if (els.bgWatermark) els.bgWatermark.src = iconSrc;

    els.eyebrow.textContent = `WoW Forever • ${REALM_LABELS[activeRealm]} ${facLabel} • Auto-Updates Every 3 Hours`;
    els.title.textContent = `${cfg.label} 1 → 300 Leveling & Gold Guide`;
    els.sub.textContent = cfg.subtitle;
    els.skillInput.value = String(currentSkill);

    els.modeWrap.hidden = isGathering;
    els.modeAh.classList.toggle("active", sellMode === "ah");
    els.modeVend.classList.toggle("active", sellMode === "vend");
    els.routeLegend.hidden = isGathering;

    // Trainer milestones tracking (strictly fresh from currentSkill)
    const trainers = cfg.trainers || [];
    const shownTrainers = new Set();
    let remainingTrainCost = 0;
    for (const t of trainers) {
      // Trainer is needed if currentSkill < next cap (Apprentice needed at 1, Journeyman < 75, Expert < 150, Artisan < 225)
      const capAfter = t.at === 1 ? 1 : t.at === 50 ? 75 : t.at === 125 ? 150 : 225;
      if (currentSkill < capAfter && currentSkill < 300) {
        remainingTrainCost += t.cost || 0;
      }
    }

    els.steps.textContent = "";

    if (isGathering) {
      // GATHERING MODE (Mining, Herbalism, Fishing)
      let doneCount = 0;
      let remBrackets = 0;

      cfg.steps.forEach((s, idx) => {
        // Insert trainer milestones that fall before or at this bracket's start
        for (const t of trainers) {
          if (!shownTrainers.has(t.at) && t.at <= s.from) {
            shownTrainers.add(t.at);
            const capAfter = t.at === 1 ? 1 : t.at === 50 ? 75 : t.at === 125 ? 150 : 225;
            const tDone = currentSkill >= capAfter;
            if (!hideCompleted || !tDone) els.steps.appendChild(buildTrainerCard(t, tDone));
          }
        }

        const autoDone = currentSkill >= s.to;
        const isDone = autoDone || manualDone.has(idx);
        if (isDone) doneCount++;
        else remBrackets++;

        if (hideCompleted && isDone) return;

        const isPartial = !isDone && currentSkill > s.from && currentSkill < s.to;
        const itemPrice = getCommodity(s.item);
        const bonusPrice = s.bonus ? getCommodity(s.bonus) : null;
        const zones = activeFaction === "alliance" ? s.zonesA : s.zonesH;

        const el = document.createElement("div");
        el.className = "step" + (isDone ? " done" : "");
        el.addEventListener("click", () => {
          if (autoDone) return;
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

        titleRow.append(rangePill, nameEl);
        if (isPartial) {
          const pp = document.createElement("span");
          pp.className = "partial-pill";
          pp.textContent = "In progress";
          titleRow.append(pp);
        }

        const badge = document.createElement("span");
        badge.className = "action-badge act-ah";
        badge.tabIndex = 0;
        badge.addEventListener("click", (e) => {
          e.stopPropagation();
          const wasOpen = badge.classList.contains("open");
          document.querySelectorAll(".action-badge.open").forEach((b) => b.classList.remove("open"));
          if (!wasOpen) badge.classList.add("open");
        });
        badge.append(document.createTextNode("Tip"));
        const q = document.createElement("span");
        q.className = "tip-q";
        q.textContent = "?";
        const tipBox = document.createElement("span");
        tipBox.className = "tooltip-box";
        tipBox.textContent = s.tip;
        badge.append(q, tipBox);
        titleRow.append(badge);

        const meta = document.createElement("div");
        meta.className = "step-meta";
        meta.textContent = `Zones: ${zones}`;

        info.append(titleRow, meta);
        left.append(chk, info);

        const right = document.createElement("div");
        right.className = "step-right";
        const priceMain = document.createElement("div");
        priceMain.className = "net c-ok";
        priceMain.textContent = itemPrice != null ? `${s.item}: ${fmtGold(itemPrice)}` : s.item;
        const priceSub = document.createElement("div");
        priceSub.className = "prices";
        priceSub.textContent = bonusPrice != null ? `${s.bonus}: ${fmtGold(bonusPrice)}/ea` : (s.bonus ? `Bonus: ${s.bonus}` : "");
        right.append(priceMain, priceSub);

        top.append(left, right);
        el.append(top);
        els.steps.appendChild(el);
      });

      // KPIs for Gathering
      els.kpiNetLabel.textContent = "Remaining Trainer / Book Cost";
      renderCoins(els.kpiNet, remainingTrainCost > 0 ? -remainingTrainCost : 0, false);
      els.kpiNet.className = `kpi-val ${remainingTrainCost === 0 ? "c-ok" : "c-warn"}`;
      els.kpiNetSub.textContent = `From skill ${currentSkill} → 300 (${facLabel})`;

      els.kpiVendLabel.textContent = "Full 1–300 Training Cost";
      const fullTrain = trainers.reduce((a, t) => a + (t.cost || 0), 0);
      renderCoins(els.kpiVend, -fullTrain, false);
      els.kpiVendSub.textContent = "Apprentice → Artisan trainers/books";

      els.kpiCraftsLabel.textContent = "Brackets Remaining";
      els.kpiCrafts.textContent = String(remBrackets);
      els.kpiCraftsSub.textContent = `Gathering profits scale with ${REALM_LABELS[activeRealm]} AH`;
      els.kpiProg.textContent = `${doneCount} / ${cfg.steps.length}`;

      // Live Commodity Prices in bottom-left card
      els.goldHeading.textContent = `Live ${cfg.label} Market Prices (${REALM_LABELS[activeRealm]} ${facLabel})`;
      els.goldList.textContent = "";
      for (const c of cfg.goldCommodities) {
        const p = getCommodity(c.name);
        const row = document.createElement("div");
        row.className = "mini-row";
        const l = document.createElement("div");
        const t = document.createElement("div");
        t.className = "mini-title";
        t.textContent = c.name;
        const sb = document.createElement("div");
        sb.className = "mini-sub";
        sb.textContent = c.note;
        l.append(t, sb);
        const rt = document.createElement("div");
        rt.className = "mono c-ok";
        rt.textContent = p != null ? `${fmtGold(p)}/ea` : "Check AH";
        row.append(l, rt);
        els.goldList.appendChild(row);
      }
    } else {
      // CRAFTING MODE (6 Crafting Professions)
      els.kpiNetLabel.textContent = "Remaining Net Result";
      els.kpiVendLabel.textContent = "Straight-Vendor Baseline (1–300)";
      els.kpiCraftsLabel.textContent = "Remaining Crafts";
      els.goldHeading.textContent = `Top Gold-Makers (${REALM_LABELS[activeRealm]} ${facLabel})`;

      const vb = liveData && liveData.professions && liveData.professions[activeProf] && liveData.professions[activeProf].vendorBaseline;
      if (vb && vb.afterVendor != null) {
        renderCoins(els.kpiVend, -vb.afterVendor, false);
        const back = (vb.cost || 0) - vb.afterVendor;
        els.kpiVendSub.textContent = `Full 1–300: ${fmtGold(vb.cost)} upfront, ${fmtGold(back)} vendor back`;
      } else {
        els.kpiVend.textContent = "—";
        els.kpiVendSub.textContent = "Full 1–300 straight-vendor baseline";
      }

      let remainingNet = 0;
      let remainingCrafts = 0;
      let totalCraftsAll = 0;
      let doneCount = 0;
      const activeReusePool = new Map();

      cfg.steps.forEach((s, idx) => {
        // Insert inline Trainer Milestone banner right before the bracket where you hit it
        for (const t of trainers) {
          if (!shownTrainers.has(t.at) && t.at <= s.from) {
            shownTrainers.add(t.at);
            const capAfter = t.at === 1 ? 1 : t.at === 50 ? 75 : t.at === 125 ? 150 : 225;
            const tDone = currentSkill >= capAfter;
            if (!hideCompleted || !tDone) els.steps.appendChild(buildTrainerCard(t, tDone));
          }
        }

        totalCraftsAll += s.qty;
        const autoDone = currentSkill >= s.to;
        const isDone = autoDone || manualDone.has(idx);
        if (isDone) doneCount++;

        let fraction = 1;
        let isPartial = false;
        if (!isDone && currentSkill > s.from && currentSkill < s.to) {
          fraction = (s.to - currentSkill) / (s.to - s.from);
          isPartial = true;
        }
        const remQty = isDone ? 0 : Math.max(1, Math.ceil(s.qty * fraction));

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
        if (!isDone && s.creditFrom) {
          const avail = activeReusePool.get(s.creditFrom.name) || 0;
          const cr = getRecipe(activeProf, s.creditFrom.name);
          if (avail > 0 && cr && cr.value != null) {
            matTotal -= cr.value * Math.min(avail, s.creditFrom.qty, qtyForCalc);
          }
        }

        const useVendor = s.alwaysVend || (sellMode === "vend" && !s.keepAh);
        let stepNet = 0;
        if (s.reuseNext) stepNet = -matTotal - patCost;
        else if (useVendor) stepNet = vendVal * qtyForCalc - matTotal - patCost;
        else stepNet = ahVal * 0.95 * qtyForCalc - matTotal - patCost;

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
          if (autoDone) return;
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
        if (s.req) {
          const rp = document.createElement("span");
          rp.className = "req-pill";
          rp.textContent = s.req;
          titleRow.append(rp);
        }

        const breakevenAh = vendVal > 0 ? Math.ceil(vendVal / 0.95) : 0;
        let actLabel = "AH", actClass = "act-ah", tipText = "";
        if (s.reuseNext) {
          actLabel = "Keep → Next"; actClass = "act-keep";
          tipText = `Don't sell these — save all ${qtyForCalc} to craft the next bracket.`;
        } else if (ahVal === 0 && vendVal === 0) {
          actLabel = "Self-Enchant"; actClass = "act-self";
          tipText = "Applied directly to your own gear for skill-ups.";
        } else if (useVendor || mktPct > 300 || (vendVal > 0 && ahVal * 0.95 <= vendVal)) {
          actLabel = "Vendor"; actClass = "act-vend";
          tipText = mktPct > 300
            ? `Too slow for AH (${qtyForCalc} crafts = ${mktPct}% of 1d vol, ${fmtRate(spd)}). Vendor immediately for ${fmtGold(vendVal)} each.`
            : `Vendor pays ${fmtGold(vendVal)} vs AH net ${fmtGold(ahVal * 0.95)}. Only AH if price rises above ${fmtGold(breakevenAh)}.`;
        } else if (mktPct > 80 || (vendVal > 0 && ahVal * 0.95 - vendVal < 1500)) {
          actLabel = "AH or Vendor"; actClass = "act-either";
          tipText = `Close call: AH nets ${fmtGold(ahVal * 0.95)} vs Vendor ${fmtGold(vendVal)}. Vendor if AH drops below ${fmtGold(breakevenAh)} (${mktPct}% of 1d vol).`;
        } else {
          actLabel = "AH"; actClass = "act-ah";
          tipText = vendVal > 0
            ? `Sell on AH (${fmtGold(ahVal)} clears fast at ${fmtRate(spd)}). Switch to Vendor only if AH drops under ${fmtGold(breakevenAh)}.`
            : `Always AH — vendor pays 0c. High demand (${fmtRate(spd)}, ${mktPct}% of 1d vol). Match lowest buyout.`;
        }
        if (s.note) tipText += ` Note: ${s.note}`;

        const badge = document.createElement("span");
        badge.className = `action-badge ${actClass}`;
        badge.tabIndex = 0;
        badge.addEventListener("click", (e) => {
          e.stopPropagation();
          const wasOpen = badge.classList.contains("open");
          document.querySelectorAll(".action-badge.open, .de-badge.open").forEach((b) => b.classList.remove("open"));
          if (!wasOpen) badge.classList.add("open");
        });
        badge.append(document.createTextNode(actLabel));
        const qMark = document.createElement("span");
        qMark.className = "tip-q";
        qMark.textContent = "?";
        const tipBox = document.createElement("span");
        tipBox.className = "tooltip-box";
        tipBox.textContent = tipText;
        badge.append(qMark, tipBox);
        titleRow.append(badge);

        // Add Disenchant (DE) crystal badge if DE value beats Vendor (or beats Craft Cost!)
        const deInfo = getDisenchantEstimate(s.name);
        if (deInfo && (deInfo.expected * 0.95 > vendVal + 1500 || deInfo.expected * 0.95 > unitCost)) {
          titleRow.append(buildDeBadge(deInfo, unitCost, vendVal));
        }

        // Compact source category pill on the main row; full NPC/mats/bars tucked in expandable Details
        const srcInfo = RECIPE_SOURCES[s.name];
        if (srcInfo) {
          const sPill = document.createElement("span");
          sPill.className = `src-badge ${srcInfo.cls}`;
          sPill.textContent = srcInfo.tag;
          titleRow.append(sPill);
        }

        const detBtn = document.createElement("button");
        detBtn.type = "button";
        detBtn.className = "details-btn";
        detBtn.textContent = expandAllLvl ? "Hide ▴" : "Details ▾";
        detBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          const nowOpen = el.classList.toggle("is-expanded");
          detBtn.textContent = nowOpen ? "Hide ▴" : "Details ▾";
        });
        titleRow.append(detBtn);

        info.append(titleRow);
        left.append(chk, info);

        const right = document.createElement("div");
        right.className = "step-right";
        const totalCost = matTotal + patCost;
        const isVendSale = useVendor || (actLabel === "Vendor");
        const totalValue = s.reuseNext
          ? 0
          : isVendSale
          ? vendVal * qtyForCalc
          : Math.round(ahVal * 0.95 * qtyForCalc);
        const valLabel = isVendSale ? "Vendor Value:" : ahVal > 0 ? "AH Value:" : "Value:";

        if (s.reuseNext) {
          right.append(buildPriceStack(totalCost, 0, "Value:", 0, "Feeds Next"));
        } else if (ahVal === 0 && vendVal === 0) {
          right.append(buildPriceStack(totalCost, 0, "Value:", -totalCost));
        } else {
          right.append(buildPriceStack(totalCost, totalValue, valLabel, stepNet));
        }
        top.append(left, right);
        el.append(top);

        // Expandable Details Drawer (Progressive Disclosure)
        if (expandAllLvl) el.classList.add("is-expanded");
        const details = document.createElement("div");
        details.className = "card-details";
        details.addEventListener("click", (e) => e.stopPropagation());

        details.append(buildSourceLine(s.name, s.source, 0, activeProf, s.from));
        if (s.alt) {
          const altEl = document.createElement("div");
          altEl.className = "step-alt";
          altEl.textContent = s.alt;
          details.append(altEl);
        }
        const matsEl = r && r.mats ? buildMatsBreakdown(r.mats, qtyForCalc, true) : null;
        if (matsEl) details.append(matsEl);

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
          details.append(barWrap);
        }
        el.append(details);

        els.steps.appendChild(el);
      });

      // Only add remaining trainer fees if there are remaining uncompleted crafts
      if (remainingCrafts > 0) remainingNet -= remainingTrainCost;

      renderCoins(els.kpiNet, remainingNet, true);
      els.kpiNet.className = `kpi-val ${remainingNet >= 0 ? "c-ok" : remainingNet > -150000 ? "c-warn" : "c-err"}`;
      els.kpiNetSub.textContent = `Fresh from skill ${currentSkill} → 300 (incl. ${fmtGold(remainingCrafts > 0 ? remainingTrainCost : 0)} trainer fees)`;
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
        renderCoins(rt, profit, true, "/craft");

        row.append(l, rt);
        els.goldList.appendChild(row);
      }
    }

    // Notes
    els.notesList.textContent = "";
    for (const n of cfg.notes) {
      const div = document.createElement("div");
      div.className = "note-item";
      div.innerHTML = n;
      els.notesList.appendChild(div);
    }
  }

  // Controls
  els.realmSelect.addEventListener("change", (e) => {
    activeRealm = e.target.value;
    localStorage.setItem("wowForever.realm", activeRealm);
    loadRealmData(activeRealm, activeFaction);
  });

  [els.facAlliance, els.facHorde].forEach((b) => {
    b.addEventListener("click", () => {
      activeFaction = b.dataset.faction;
      localStorage.setItem("wowForever.faction", activeFaction);
      loadRealmData(activeRealm, activeFaction);
    });
  });

  els.skillInput.addEventListener("input", (e) => {
    setSkill(activeProf, e.target.value);
    renderAll();
  });

  document.querySelectorAll(".preset-btn[data-skill]").forEach((b) => {
    b.addEventListener("click", () => {
      setSkill(activeProf, b.dataset.skill);
      renderAll();
    });
  });

  els.hideDone.addEventListener("change", (e) => {
    hideCompleted = e.target.checked;
    renderAll();
  });

  if (els.expandAllLvl) {
    els.expandAllLvl.addEventListener("change", (e) => {
      expandAllLvl = e.target.checked;
      renderAll();
    });
  }
  if (els.expandAllMm) {
    els.expandAllMm.addEventListener("change", (e) => {
      expandAllMm = e.target.checked;
      renderMoneyMakers();
    });
  }

  els.modeAh.addEventListener("click", () => { sellMode = "ah"; renderAll(); });
  els.modeVend.addEventListener("click", () => { sellMode = "vend"; renderAll(); });

  els.resetBtn.addEventListener("click", () => {
    setSkill(activeProf, 1);
    saveManualDone(activeProf, new Set());
    renderAll();
  });

  // Copy Remaining Route to clipboard
  if (els.copyRouteBtn) {
    els.copyRouteBtn.addEventListener("click", () => {
      const cfg = PROFESSIONS[activeProf];
      const currentSkill = getSkill(activeProf);
      const manualDone = getManualDone(activeProf);
      const lines = [`${cfg.label} (${currentSkill} -> 300) — ${REALM_LABELS[activeRealm]} ${activeFaction}`];
      cfg.steps.forEach((s, idx) => {
        if (currentSkill >= s.to || manualDone.has(idx)) return;
        const frac = currentSkill > s.from && currentSkill < s.to ? (s.to - currentSkill) / (s.to - s.from) : 1;
        const qNum = s.qty ? Math.max(1, Math.ceil(s.qty * frac)) : 0;
        const q = qNum ? ` x${qNum}` : "";
        const r = getRecipe(activeProf, s.name);
        const matStr = r && Array.isArray(r.mats) && r.mats.length && qNum
          ? ` (${r.mats.map(([c, n]) => `${c * qNum}x ${n}`).join(", ")})`
          : "";
        lines.push(`- ${Math.max(s.from, currentSkill)}-${s.to}: ${s.name}${q}${matStr}`);
      });
      navigator.clipboard?.writeText(lines.join("\n")).then(() => {
        const orig = els.copyRouteBtn.textContent;
        els.copyRouteBtn.textContent = "Copied!";
        setTimeout(() => { els.copyRouteBtn.textContent = orig; }, 1400);
      }).catch(() => {});
    });
  }

  // View Switcher (Leveling vs I Just Wanna Make Money vs Waylaid Crates & Writs)
  function applyView(v) {
    activeView = v === "money" ? "money" : v === "crates" ? "crates" : "leveling";
    localStorage.setItem("wowForever.view", activeView);
    els.sectionLeveling.hidden = activeView !== "leveling";
    els.sectionMoney.hidden = activeView !== "money";
    if (els.sectionCrates) els.sectionCrates.hidden = activeView !== "crates";
    if (els.tabs) els.tabs.hidden = activeView === "crates";

    els.viewLevelingBtn.classList.toggle("active", activeView === "leveling");
    els.viewMoneyBtn.classList.toggle("active", activeView === "money");
    if (els.viewCratesBtn) els.viewCratesBtn.classList.toggle("active", activeView === "crates");

    els.viewLevelingBtn.setAttribute("aria-selected", String(activeView === "leveling"));
    els.viewMoneyBtn.setAttribute("aria-selected", String(activeView === "money"));
    if (els.viewCratesBtn) els.viewCratesBtn.setAttribute("aria-selected", String(activeView === "crates"));

    if (activeView === "money") renderMoneyMakers();
    if (activeView === "crates") renderCratesAndWrits();
  }

  const NO_GOLD_REASONS = {
    poisons: "Poisons can't be sold for gold — crafted poisons are Bind on Pickup in WoW Forever and cannot be traded or listed on the Auction House.",
    lockpicking: "Lockpicking doesn't craft items for the Auction House — the only way to make gold with it is advertising 300 Lockpicking in Trade chat for player lockbox tips.",
  };

  function renderMoneyMakers() {
    if (!els.mmList) return;
    const facLabel = activeFaction === "alliance" ? "Alliance" : "Horde";
    const showAll = els.mmAllProfs && els.mmAllProfs.checked;
    const profCfg = PROFESSIONS[activeProf];

    els.mmEyebrow.textContent = `WoW Forever • ${REALM_LABELS[activeRealm]} ${facLabel} • Live Gold Scanner`;
    if (els.mmTitle) {
      els.mmTitle.textContent = showAll
        ? "I Just Wanna Make Money — All Professions"
        : `I Just Wanna Make Money — ${profCfg?.label || activeProf}`;
    }
    if (els.mmWatermark) {
      els.mmWatermark.src = showAll ? "../assets/wow-ui/coin-gold.svg" : `../assets/icons/${activeProf}.svg`;
    }

    // Handle non-gold professions (Poisons, Lockpicking) plainly
    if (!showAll && NO_GOLD_REASONS[activeProf]) {
      els.mmKpiCount.textContent = "0";
      els.mmKpiTop.textContent = "Not a gold-maker";
      els.mmKpiTopSub.textContent = profCfg.label;
      els.mmKpiBest.textContent = "—";
      els.mmKpiBestSub.textContent = "";
      els.mmList.textContent = "";
      const box = document.createElement("div");
      box.className = "note-item";
      box.textContent = NO_GOLD_REASONS[activeProf];
      els.mmList.appendChild(box);
      return;
    }

    // Handle Gathering professions (Mining, Herbalism, Skinning, Fishing) with live commodity prices
    if (!showAll && profCfg && profCfg.type === "gathering" && profCfg.goldCommodities) {
      const items = profCfg.goldCommodities.map((c) => ({
        name: c.name,
        note: c.note,
        price: getCommodity(c.name),
      })).sort((a, b) => (b.price || 0) - (a.price || 0));

      els.mmKpiCount.textContent = String(items.length);
      els.mmKpiTop.textContent = items[0]?.name || "—";
      els.mmKpiTopSub.textContent = `Top ${profCfg.label} farm right now`;
      if (items[0]?.price != null) {
        renderCoins(els.mmKpiBest, items[0].price * mmBatch, false, mmBatch > 1 ? ` (×${mmBatch})` : "/ea");
      } else {
        els.mmKpiBest.textContent = "Check AH";
      }
      els.mmKpiBestSub.textContent = items[0]?.name || "";

      els.mmList.textContent = "";
      for (const it of items) {
        const card = document.createElement("div");
        card.className = "mm-card";
        const top = document.createElement("div");
        top.className = "mm-top";
        const left = document.createElement("div");
        left.className = "mm-left";
        const ico = document.createElement("img");
        ico.className = "mm-prof-ico";
        ico.src = `../assets/icons/${activeProf}.svg`;
        ico.alt = "";
        ico.setAttribute("aria-hidden", "true");
        const info = document.createElement("div");
        const row = document.createElement("div");
        row.className = "title-row";
        const nameEl = document.createElement("span");
        nameEl.className = "step-name";
        nameEl.textContent = it.name;
        row.append(nameEl);
        const sub = document.createElement("div");
        sub.className = "mm-mats";
        sub.textContent = it.note;
        info.append(row, sub);
        left.append(ico, info);

        const right = document.createElement("div");
        right.className = "mm-right";
        const net = document.createElement("div");
        net.className = "net c-ok";
        if (it.price != null) renderCoins(net, it.price * mmBatch, false, mmBatch > 1 ? ` (×${mmBatch})` : "/ea");
        else net.textContent = "Check AH";
        const pSub = document.createElement("div");
        pSub.className = "prices";
        pSub.textContent = "Zero mat cost (gathered)";
        right.append(net, pSub);
        top.append(left, right);
        card.append(top);
        els.mmList.appendChild(card);
      }
      return;
    }

    const all = (liveData && Array.isArray(liveData.moneyMakers)) ? liveData.moneyMakers : [];
    const fProf = showAll ? "all" : activeProf;
    const fBudget = els.mmBudget.value;
    const fSkill = els.mmSkill.value;
    const fSort = els.mmSort.value;
    const safeOnly = els.mmSafe.checked;

    const list = all.filter((m) => {
      if (fProf !== "all" && m.prof !== fProf) return false;
      if (safeOnly && (m.spd < 20 || m.st < 35)) return false;
      if (fBudget === "low" && m.cost >= 50000) return false;
      if (fBudget === "mid" && m.cost >= 250000) return false;
      if (fBudget === "high" && m.cost < 250000) return false;
      if (fSkill === "mine") {
        if (m.skill > getSkill(m.prof)) return false;
      } else {
        if (m.skill > parseInt(fSkill, 10)) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      if (fSort === "profit") return b.profit - a.profit;
      if (fSort === "roi") return b.roi - a.roi;
      if (fSort === "spd") return b.spd - a.spd;
      if (fSort === "consistent") return (b.pDays / Math.max(1, b.dDays)) - (a.pDays / Math.max(1, a.dDays)) || (b.profit * b.spd - a.profit * a.spd);
      return b.profit * b.spd - a.profit * a.spd;
    });

    els.mmKpiCount.textContent = String(list.length);
    if (list.length > 0) {
      const top = list[0];
      const bestProf = [...list].sort((a, b) => b.profit - a.profit)[0];
      els.mmKpiTop.textContent = top.name;
      els.mmKpiTopSub.textContent = `${PROFESSIONS[top.prof]?.label || top.prof} • ${fmtRate(top.spd)} (${top.st}% ST)`;
      renderCoins(els.mmKpiBest, bestProf.profit * mmBatch, true, mmBatch > 1 ? ` (×${mmBatch})` : "");
      els.mmKpiBestSub.textContent = bestProf.name;
    } else {
      els.mmKpiTop.textContent = "No matches";
      els.mmKpiTopSub.textContent = "Try widening your budget or volume filter";
      els.mmKpiBest.textContent = "—";
      els.mmKpiBestSub.textContent = "";
    }

    els.mmList.textContent = "";
    if (list.length === 0) {
      const empty = document.createElement("div");
      empty.className = "note-item";
      empty.textContent = "No crafts match your current filters — try unchecking 'Safe Volume Only' or selecting 'Any Craft Cost'.";
      els.mmList.appendChild(empty);
      return;
    }

    for (const m of list.slice(0, 40)) {
      const card = document.createElement("div");
      card.className = "mm-card";

      const top = document.createElement("div");
      top.className = "mm-top";

      const left = document.createElement("div");
      left.className = "mm-left";

      const ico = document.createElement("img");
      ico.className = "mm-prof-ico";
      ico.src = `../assets/icons/${m.prof}.svg`;
      ico.alt = "";
      ico.setAttribute("aria-hidden", "true");

      const info = document.createElement("div");
      const row = document.createElement("div");
      row.className = "title-row";

      const profPill = document.createElement("span");
      profPill.className = "range-pill";
      profPill.textContent = `${PROFESSIONS[m.prof]?.label || m.prof} ${m.skill}`;

      const nameEl = document.createElement("span");
      nameEl.className = "step-name";
      nameEl.textContent = m.name;

      const roiPill = document.createElement("span");
      roiPill.className = "roi-pill";
      roiPill.textContent = `+${m.roi}% ROI`;

      row.append(profPill, nameEl, roiPill);

      if (m.dDays > 0) {
        const cPill = document.createElement("span");
        cPill.className = "consist-pill";
        cPill.textContent = `${m.pDays}/${m.dDays}d`;
        row.append(cPill);
      }

      const mmSrcInfo = RECIPE_SOURCES[m.name];
      if (mmSrcInfo) {
        const sPill = document.createElement("span");
        sPill.className = `src-badge ${mmSrcInfo.cls}`;
        sPill.textContent = mmSrcInfo.tag;
        row.append(sPill);
      }

      const detBtn = document.createElement("button");
      detBtn.type = "button";
      detBtn.className = "details-btn";
      detBtn.textContent = expandAllMm ? "Hide ▴" : "Details ▾";
      detBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const nowOpen = card.classList.toggle("is-expanded");
        detBtn.textContent = nowOpen ? "Hide ▴" : "Details ▾";
      });
      row.append(detBtn);

      info.append(row);
      left.append(ico, info);

      const right = document.createElement("div");
      right.className = "mm-right";
      const bCost = m.cost * mmBatch;
      const bVal = Math.round(m.value * 0.95 * mmBatch);
      const bProf = m.profit * mmBatch;
      right.append(buildPriceStack(bCost, bVal, "AH Value:", bProf));

      top.append(left, right);
      card.append(top);

      // Expandable Details Drawer (Progressive Disclosure)
      if (expandAllMm) card.classList.add("is-expanded");
      const details = document.createElement("div");
      details.className = "card-details";
      details.append(buildSourceLine(m.name, "", m.sid || 0, m.prof, m.skill));
      const mmMatsEl = buildMatsBreakdown(m.mats, mmBatch, false);
      if (mmMatsEl) details.append(mmMatsEl);

      const stats = document.createElement("div");
      stats.className = "mm-stats";
      const stDot = document.createElement("span");
      const dot = document.createElement("span");
      dot.className = `dot ${m.st >= 50 ? "bg-ok" : m.st >= 35 ? "bg-pri" : "bg-warn"}`;
      stDot.append(dot, document.createTextNode(`${fmtRate(m.spd)} · ${m.st}% sell-through`));

      const share = document.createElement("span");
      const daily20 = Math.round(m.profit * m.spd * 0.2);
      share.textContent = `20% mkt share ≈ ${fmtGold(daily20)}/day`;

      stats.append(stDot, share);
      details.append(stats);
      card.append(details);
      els.mmList.appendChild(card);
    }
  }

  // ==================== WAYLAID CRATES & AZEROTH TRADING WRITS ====================
  // Each crate only requires ONE of its accepted fill bundles to seal.
  // Green (Crafted) crates pay 2x Merchant's Favor compared to White (Raw) crates of the same tier.
  const WAYLAID_CRATES = [
    // Apprentice (Lvl 10+)
    { name: "Waylaid Crate: Apprentice Textiles", tier: "Apprentice", quality: "white", favor: 15, bundles: [["Linen Cloth", 40], ["Light Leather", 20]] },
    { name: "Waylaid Crate: Apprentice Ore",      tier: "Apprentice", quality: "white", favor: 15, bundles: [["Copper Ore", 20], ["Rough Stone", 20]] },
    { name: "Waylaid Crate: Apprentice Herbs",    tier: "Apprentice", quality: "white", favor: 15, bundles: [["Peacebloom", 20], ["Silverleaf", 20], ["Earthroot", 10], ["Mageroyal", 10], ["Briarthorn", 10]] },
    { name: "Waylaid Crate: Apprentice Ingots",   tier: "Apprentice", quality: "green", favor: 30, bundles: [["Copper Bar", 20]] },
    { name: "Waylaid Crate: Apprentice Crafted",  tier: "Apprentice", quality: "green", favor: 30, bundles: [["Bolt of Linen Cloth", 15], ["Light Armor Kit", 10], ["Handful of Copper Bolts", 15]] },

    // Journeyman (Lvl 10–25)
    { name: "Waylaid Crate: Journeyman Textiles", tier: "Journeyman", quality: "white", favor: 25, bundles: [["Wool Cloth", 40], ["Medium Leather", 20], ["Silk Cloth", 20]] },
    { name: "Waylaid Crate: Journeyman Ore",      tier: "Journeyman", quality: "white", favor: 25, bundles: [["Tin Ore", 20], ["Iron Ore", 20], ["Coarse Stone", 20], ["Heavy Stone", 20]] },
    { name: "Waylaid Crate: Journeyman Herbs",    tier: "Journeyman", quality: "white", favor: 25, bundles: [["Bruiseweed", 15], ["Wild Steelbloom", 15], ["Kingsblood", 15], ["Liferoot", 15], ["Stranglekelp", 15]] },
    { name: "Waylaid Crate: Journeyman Ingots",   tier: "Journeyman", quality: "green", favor: 50, bundles: [["Tin Bar", 20], ["Bronze Bar", 20], ["Iron Bar", 20]] },
    { name: "Waylaid Crate: Journeyman Crafted",  tier: "Journeyman", quality: "green", favor: 50, bundles: [["Bolt of Woolen Cloth", 15], ["Bolt of Silk Cloth", 10], ["Medium Armor Kit", 10], ["Iron Strut", 10]] },

    // Expert (Lvl 20–40)
    { name: "Waylaid Crate: Expert Textiles",     tier: "Expert",     quality: "white", favor: 40, bundles: [["Mageweave Cloth", 40], ["Heavy Leather", 20], ["Thick Leather", 20]] },
    { name: "Waylaid Crate: Expert Ore",          tier: "Expert",     quality: "white", favor: 40, bundles: [["Mithril Ore", 20], ["Solid Stone", 20]] },
    { name: "Waylaid Crate: Expert Herbs",        tier: "Expert",     quality: "white", favor: 40, bundles: [["Fadeleaf", 15], ["Goldthorn", 15], ["Khadgar's Whisker", 15], ["Firebloom", 15], ["Purple Lotus", 15], ["Sungrass", 15]] },
    { name: "Waylaid Crate: Expert Ingots",       tier: "Expert",     quality: "green", favor: 80, bundles: [["Mithril Bar", 20], ["Gold Bar", 10], ["Truesilver Bar", 10]] },
    { name: "Waylaid Crate: Expert Crafted",      tier: "Expert",     quality: "green", favor: 80, bundles: [["Bolt of Mageweave", 15], ["Heavy Armor Kit", 10], ["Thick Armor Kit", 10]] },

    // Artisan (Lvl 35–60)
    { name: "Waylaid Crate: Artisan Textiles",    tier: "Artisan",    quality: "white", favor: 60, bundles: [["Runecloth", 40], ["Rugged Leather", 20]] },
    { name: "Waylaid Crate: Artisan Ore",         tier: "Artisan",    quality: "white", favor: 60, bundles: [["Thorium Ore", 20], ["Dense Stone", 20]] },
    { name: "Waylaid Crate: Artisan Herbs",       tier: "Artisan",    quality: "white", favor: 60, bundles: [["Dreamfoil", 15], ["Golden Sansam", 15], ["Mountain Silversage", 15], ["Plaguebloom", 15], ["Icecap", 15], ["Gromsblood", 15]] },
    { name: "Waylaid Crate: Artisan Ingots",      tier: "Artisan",    quality: "green", favor: 120, bundles: [["Thorium Bar", 20]] },
    { name: "Waylaid Crate: Artisan Crafted",     tier: "Artisan",    quality: "green", favor: 120, bundles: [["Bolt of Runecloth", 15], ["Rugged Armor Kit", 10], ["Thorium Widget", 8]] },
  ];

  // Representative Craftsman's Writs across Journeyman (+175), Expert (+225), Artisan (+300)
  const WRITS_CATALOG = [
    { id: "jm-1",  tier: "Journeyman", rep: 175, name: "Craftsman's Writ: Coarse Sharpening Stone", item: "Coarse Sharpening Stone", qty: 10, prof: "blacksmithing" },
    { id: "jm-2",  tier: "Journeyman", rep: 175, name: "Craftsman's Writ: Rough Dynamite",          item: "Rough Dynamite",          qty: 10, prof: "engineering" },
    { id: "jm-3",  tier: "Journeyman", rep: 175, name: "Craftsman's Writ: Handful of Copper Bolts", item: "Handful of Copper Bolts", qty: 10, prof: "engineering" },
    { id: "jm-4",  tier: "Journeyman", rep: 175, name: "Craftsman's Writ: Light Armor Kit",         item: "Light Armor Kit",         qty: 10, prof: "leatherworking" },
    { id: "jm-5",  tier: "Journeyman", rep: 175, name: "Craftsman's Writ: Linen Bag",               item: "Linen Bag",               qty: 4,  prof: "tailoring" },
    { id: "jm-6",  tier: "Journeyman", rep: 175, name: "Craftsman's Writ: Elixir of Wisdom",        item: "Elixir of Wisdom",        qty: 5,  prof: "alchemy" },
    { id: "jm-7",  tier: "Journeyman", rep: 175, name: "Craftsman's Writ: Bolt of Silk Cloth",      item: "Bolt of Silk Cloth",      qty: 6,  prof: "tailoring" },
    { id: "jm-8",  tier: "Journeyman", rep: 175, name: "Craftsman's Writ: Cured Heavy Hide",        item: "Cured Heavy Hide",        qty: 5,  prof: "leatherworking" },
    { id: "ex-1",  tier: "Expert",     rep: 225, name: "Craftsman's Writ: Iron Grenade",            item: "Iron Grenade",            qty: 10, prof: "engineering" },
    { id: "ex-2",  tier: "Expert",     rep: 225, name: "Craftsman's Writ: Solid Sharpening Stone",  item: "Solid Sharpening Stone",  qty: 10, prof: "blacksmithing" },
    { id: "ex-3",  tier: "Expert",     rep: 225, name: "Craftsman's Writ: Thick Armor Kit",         item: "Thick Armor Kit",         qty: 6,  prof: "leatherworking" },
    { id: "ex-4",  tier: "Expert",     rep: 225, name: "Craftsman's Writ: Nightscape Headband",     item: "Nightscape Headband",     qty: 2,  prof: "leatherworking" },
    { id: "ex-5",  tier: "Expert",     rep: 225, name: "Craftsman's Writ: Black Mageweave Leggings",item: "Black Mageweave Leggings",qty: 2,  prof: "tailoring" },
    { id: "ex-6",  tier: "Expert",     rep: 225, name: "Craftsman's Writ: Iron Shield Spike",       item: "Iron Shield Spike",       qty: 3,  prof: "blacksmithing" },
    { id: "ex-7",  tier: "Expert",     rep: 225, name: "Craftsman's Writ: Lesser Wizard Oil",       item: "Lesser Wizard Oil",       qty: 4,  prof: "enchanting" },
    { id: "ex-8",  tier: "Expert",     rep: 225, name: "Craftsman's Writ: Greater Healing Potion",  item: "Greater Healing Potion",  qty: 5,  prof: "first-aid" },
    { id: "ar-1",  tier: "Artisan",    rep: 300, name: "Craftsman's Writ: Dense Sharpening Stone",  item: "Dense Sharpening Stone",  qty: 10, prof: "blacksmithing" },
    { id: "ar-2",  tier: "Artisan",    rep: 300, name: "Craftsman's Writ: Thorium Widget",          item: "Thorium Widget",          qty: 6,  prof: "engineering" },
    { id: "ar-3",  tier: "Artisan",    rep: 300, name: "Craftsman's Writ: Rugged Armor Kit",        item: "Rugged Armor Kit",        qty: 6,  prof: "leatherworking" },
    { id: "ar-4",  tier: "Artisan",    rep: 300, name: "Craftsman's Writ: Bolt of Runecloth",       item: "Bolt of Runecloth",       qty: 8,  prof: "tailoring" },
    { id: "ar-5",  tier: "Artisan",    rep: 300, name: "Craftsman's Writ: Elixir of Greater Agility",item: "Elixir of Greater Agility",qty: 5, prof: "alchemy" },
    { id: "ar-6",  tier: "Artisan",    rep: 300, name: "Craftsman's Writ: Major Healing Potion",    item: "Major Healing Potion",    qty: 5,  prof: "first-aid" },
    { id: "ar-7",  tier: "Artisan",    rep: 300, name: "Craftsman's Writ: Wizard Oil",              item: "Wizard Oil",              qty: 3,  prof: "enchanting" },
    { id: "ar-8",  tier: "Artisan",    rep: 300, name: "Craftsman's Writ: Thorium Shield Spike",    item: "Thorium Shield Spike",    qty: 2,  prof: "blacksmithing" },
  ];

  // Safe one-line in-game WoW Classic / WoW Forever Lua command that reads supply faction rep + active/completed writs into a copyable box
  const INGAME_WRIT_MACRO = `/run local rep,fac=0,"";for i=1,GetNumFactions() do local n,_,_,_,_,v=GetFactionInfo(i);if n and (n:find("Commerce Authority") or n:find("Supply and Logistics")) then rep=v;fac=n end end;local a={};for i=1,GetNumQuestLogEntries() do local t,_,_,_,_,_,_,id=GetQuestLogTitle(i);if t and t:find("Writ") then a[#a+1]=t end end;local f=CreateFrame("Frame",nil,UIParent,"BasicFrameTemplateWithInset");f:SetSize(420,115);f:SetPoint("CENTER");f.TitleText:SetText("Copy into Web Tool (Ctrl+C)");local e=CreateFrame("EditBox",nil,f);e:SetMultiLine(true);e:SetFontObject(ChatFontNormal);e:SetSize(390,65);e:SetPoint("CENTER",0,-8);e:SetText("WFWRITS:v1:rep="..rep..":active="..table.concat(a,","));e:HighlightText();e:SetFocus();e:SetScript("OnEscapePressed",function() f:Hide() end)`;

  function getWritsState() {
    try {
      return JSON.parse(localStorage.getItem("wowForever.writsState") || '{"rep":0,"done":[],"importedCount":0}');
    } catch {
      return { rep: 0, done: [], importedCount: 0 };
    }
  }
  function saveWritsState(st) {
    localStorage.setItem("wowForever.writsState", JSON.stringify(st));
  }

  function getStandingInfo(rep) {
    const r = Math.max(0, Math.min(42000, Number(rep) || 0));
    if (r >= 42000) return { rank: "Exalted", nextRank: "Maxed", cur: 42000, next: 42000, rem: 0 };
    if (r >= 21000) return { rank: "Revered", nextRank: "Exalted", cur: r - 21000, next: 21000, rem: 42000 - r };
    if (r >= 9000)  return { rank: "Honored", nextRank: "Revered", cur: r - 9000,  next: 12000, rem: 21000 - r };
    if (r >= 3000)  return { rank: "Friendly",nextRank: "Honored", cur: r - 3000,  next: 6000,  rem: 9000 - r };
    return { rank: "Neutral", nextRank: "Friendly", cur: r, next: 3000, rem: 3000 - r };
  }

  function getAnyItemPrice(itemName, profHint = "") {
    const c = getCommodity(itemName);
    if (c != null) return c;
    if (profHint) {
      const r = getRecipe(profHint, itemName);
      if (r && r.value != null) return r.value;
      if (r && r.cost != null) return r.cost;
    }
    if (liveData && liveData.professions) {
      for (const pk of Object.keys(liveData.professions)) {
        const r = liveData.professions[pk].recipes && liveData.professions[pk].recipes[itemName];
        if (r && r.value != null) return r.value;
        if (r && r.cost != null) return r.cost;
      }
    }
    return null;
  }

  function setCrateSub(sub) {
    activeCrateSub = sub === "writs" ? "writs" : "crates";
    localStorage.setItem("wowForever.crateSub", activeCrateSub);
    if (els.subCratesBtn) els.subCratesBtn.classList.toggle("active", activeCrateSub === "crates");
    if (els.subWritsBtn) els.subWritsBtn.classList.toggle("active", activeCrateSub === "writs");
    if (els.crToolbarCrates) els.crToolbarCrates.hidden = activeCrateSub !== "crates";
    if (els.crToolbarWrits) els.crToolbarWrits.hidden = activeCrateSub !== "writs";
    if (els.panelCratesList) els.panelCratesList.hidden = activeCrateSub !== "crates";
    if (els.panelWritsList) els.panelWritsList.hidden = activeCrateSub !== "writs";
    renderCratesAndWrits();
  }

  function renderCratesAndWrits() {
    if (!els.cratesList || !els.writsList) return;
    const facLabel = activeFaction === "alliance" ? "Alliance" : "Horde";
    const facName = activeFaction === "alliance" ? "Azeroth Commerce Authority" : "Durotar Supply & Logistics";
    if (els.crEyebrow) els.crEyebrow.textContent = `WoW Forever • ${REALM_LABELS[activeRealm]} ${facLabel} • ${facName}`;
    if (els.crHubLoc) {
      els.crHubLoc.textContent = activeFaction === "alliance"
        ? "Marcy Baker — Azeroth Commerce Authority (Redridge Mtns, 9.7, 71.8)"
        : "Dokimi — Durotar Supply & Logistics (The Barrens, 42.0, 34.0)";
    }

    const goalFavor = Math.max(10, parseInt(els.crGoal?.value || "360", 10) || 360);
    const fTier = els.crTier?.value || "all";
    const fQual = els.crQuality?.value || "all";

    // Evaluate all Waylaid Crates with live prices
    const evaluated = WAYLAID_CRATES.map((c) => {
      const opts = c.bundles.map(([item, qty]) => {
        const unit = getAnyItemPrice(item);
        return { item, qty, unit, total: unit != null ? unit * qty : null };
      }).sort((a, b) => (a.total ?? 1e12) - (b.total ?? 1e12));
      const best = opts.find((o) => o.total != null) || opts[0];
      const costPerFavor = best && best.total != null ? Math.round(best.total / c.favor) : null;
      return { ...c, opts, best, costPerFavor };
    });

    const filteredCrates = evaluated.filter((c) => {
      if (fTier !== "all" && c.tier !== fTier) return false;
      if (fQual !== "all" && c.quality !== fQual) return false;
      return true;
    }).sort((a, b) => (a.costPerFavor ?? 1e12) - (b.costPerFavor ?? 1e12));

    // Update Crate KPIs
    const topCrate = filteredCrates.find((c) => c.costPerFavor != null) || evaluated.find((c) => c.costPerFavor != null);
    if (topCrate) {
      els.crKpiBest.textContent = `${fmtGold(topCrate.costPerFavor)} / Favor`;
      els.crKpiBestSub.textContent = `${topCrate.name.replace("Waylaid Crate: ", "")} (${topCrate.best.qty}× ${topCrate.best.item})`;
      const cratesNeeded = Math.ceil(goalFavor / topCrate.favor);
      renderCoins(els.crKpiGoal, cratesNeeded * topCrate.best.total, false);
      els.crKpiGoalSub.textContent = `${cratesNeeded} crates × ${topCrate.favor} Favor = ${cratesNeeded * topCrate.favor} Favor`;
    } else {
      els.crKpiBest.textContent = "—";
      els.crKpiGoal.textContent = "—";
    }

    // Update Rep & Writs KPIs
    const wst = getWritsState();
    const doneSet = new Set(wst.done || []);
    const stInfo = getStandingInfo(wst.rep);
    if (els.wrRepInput && document.activeElement !== els.wrRepInput) els.wrRepInput.value = String(wst.rep || 0);
    els.crKpiStanding.textContent = stInfo.rank;
    els.crKpiStandingSub.textContent = stInfo.rem > 0
      ? `${stInfo.cur.toLocaleString()} / ${stInfo.next.toLocaleString()} (${stInfo.rem.toLocaleString()} to ${stInfo.nextRank})`
      : "Exalted (42,000 / 42,000)";
    const totalDoneCount = Math.max(doneSet.size, wst.importedCount || 0);
    els.crKpiWrits.textContent = `${totalDoneCount} / 150`;
    els.crKpiWritsSub.textContent = `${Math.max(0, 150 - totalDoneCount)} unique writs remaining`;

    if (els.wrRepPlan) {
      if (stInfo.rem <= 0) {
        els.wrRepPlan.innerHTML = "<strong>Standing Complete:</strong> You're Exalted — ready to buy the Pack Kodo (6,000 Merchant's Favor) and all recipes!";
      } else {
        const jm = Math.ceil(stInfo.rem / 175);
        const ex = Math.ceil(stInfo.rem / 225);
        const ar = Math.ceil(stInfo.rem / 300);
        els.wrRepPlan.innerHTML = `<strong>To ${stInfo.nextRank} (${stInfo.rem.toLocaleString()} Rep):</strong> ~<strong>${jm} Journeyman</strong> writs, or <strong>${ex} Expert</strong> writs, or <strong>${ar} Artisan</strong> writs.`;
      }
    }

    // Render Waylaid Crates list
    els.cratesList.textContent = "";
    for (const c of filteredCrates) {
      const card = document.createElement("div");
      card.className = "mm-card";

      const top = document.createElement("div");
      top.className = "mm-top";

      const left = document.createElement("div");
      left.className = "mm-left";
      const info = document.createElement("div");
      const row = document.createElement("div");
      row.className = "title-row";

      const tierPill = document.createElement("span");
      tierPill.className = "range-pill";
      tierPill.textContent = c.tier;

      const nameEl = document.createElement("span");
      nameEl.className = "step-name";
      nameEl.textContent = c.name.replace("Waylaid Crate: ", "");

      const qBadge = document.createElement("span");
      qBadge.className = `src-badge ${c.quality === "green" ? "src-trainer" : "src-vendor"}`;
      qBadge.textContent = c.quality === "green" ? `Green · ${c.favor} Favor (2×)` : `White · ${c.favor} Favor`;

      const detBtn = document.createElement("button");
      detBtn.type = "button";
      detBtn.className = "details-btn";
      detBtn.textContent = `Options (${c.opts.length}) ▾`;
      detBtn.addEventListener("click", () => {
        const nowOpen = card.classList.toggle("is-expanded");
        detBtn.textContent = nowOpen ? "Hide ▴" : `Options (${c.opts.length}) ▾`;
      });

      row.append(tierPill, nameEl, qBadge, detBtn);
      const bestLine = document.createElement("div");
      bestLine.className = "step-meta";
      bestLine.textContent = c.best && c.best.total != null
        ? `Cheapest fill: ${c.best.qty}× ${c.best.item} (${fmtGold(c.best.unit)}/ea)`
        : `Fill with 1 bundle (e.g. ${c.opts[0].qty}× ${c.opts[0].item})`;
      info.append(row, bestLine);
      left.append(info);

      const right = document.createElement("div");
      right.className = "mm-right";
      const stack = document.createElement("div");
      stack.className = "price-stack";

      const r1 = document.createElement("div");
      r1.className = "price-row";
      const l1 = document.createElement("span");
      l1.className = "price-lbl";
      l1.textContent = "Fill Cost:";
      const v1 = document.createElement("span");
      if (c.best && c.best.total != null) renderCoins(v1, c.best.total, false);
      else v1.textContent = "Check AH";
      r1.append(l1, v1);

      const r2 = document.createElement("div");
      r2.className = "price-row is-profit c-ok";
      const l2 = document.createElement("span");
      l2.className = "price-lbl";
      l2.textContent = "Cost / Favor:";
      const v2 = document.createElement("span");
      if (c.costPerFavor != null) renderCoins(v2, c.costPerFavor, false);
      else v2.textContent = "—";
      r2.append(l2, v2);

      stack.append(r1, r2);
      right.append(stack);
      top.append(left, right);
      card.append(top);

      // Expandable all-bundle options comparison
      const details = document.createElement("div");
      details.className = "card-details";
      const mRow = document.createElement("div");
      mRow.className = "mats-row";
      const lbl = document.createElement("span");
      lbl.className = "mats-lbl";
      lbl.textContent = "Accepted bundles (pick 1):";
      mRow.append(lbl);
      c.opts.forEach((o, i) => {
        const chip = document.createElement("span");
        chip.className = "mat-chip" + (i === 0 && o.total != null ? " is-best" : "");
        const q = document.createElement("span");
        q.className = "mat-qty";
        q.textContent = `${o.qty}×`;
        chip.append(q, document.createTextNode(` ${o.item}`));
        if (o.total != null) {
          const p = document.createElement("span");
          p.className = "mat-price";
          p.textContent = fmtGold(o.total);
          chip.append(p);
        }
        mRow.append(chip);
      });
      details.append(mRow);
      card.append(details);
      els.cratesList.appendChild(card);
    }

    // Render Writs Checklist
    const wTier = els.wrTierFilter?.value || "all";
    const wHide = els.wrHideDone?.checked || false;
    const wRows = WRITS_CATALOG.map((w) => {
      const unit = getAnyItemPrice(w.item, w.prof);
      const total = unit != null ? unit * w.qty : null;
      const per100 = total != null ? Math.round((total / w.rep) * 100) : null;
      return { ...w, unit, total, per100, isDone: doneSet.has(w.id) };
    }).filter((w) => {
      if (wTier !== "all" && w.tier !== wTier) return false;
      if (wHide && w.isDone) return false;
      return true;
    }).sort((a, b) => (a.per100 ?? 1e12) - (b.per100 ?? 1e12));

    els.writsList.textContent = "";
    for (const w of wRows) {
      const el = document.createElement("div");
      el.className = "step" + (w.isDone ? " done" : "");
      el.addEventListener("click", () => {
        const cur = getWritsState();
        const s = new Set(cur.done || []);
        if (s.has(w.id)) s.delete(w.id);
        else s.add(w.id);
        cur.done = [...s];
        saveWritsState(cur);
        renderCratesAndWrits();
      });

      const top = document.createElement("div");
      top.className = "step-top";
      const left = document.createElement("div");
      left.className = "step-left";
      const chk = document.createElement("div");
      chk.className = "check";
      chk.textContent = w.isDone ? "✓" : "";

      const info = document.createElement("div");
      const row = document.createElement("div");
      row.className = "title-row";
      const tPill = document.createElement("span");
      tPill.className = "range-pill";
      tPill.textContent = `${w.tier} · +${w.rep} Rep`;
      const nameEl = document.createElement("span");
      nameEl.className = "step-name";
      nameEl.textContent = w.name.replace("Craftsman's Writ: ", "");
      const qtyEl = document.createElement("span");
      qtyEl.className = "qty";
      qtyEl.textContent = `(${w.qty}× ${w.item})`;
      row.append(tPill, nameEl, qtyEl);
      info.append(row);
      left.append(chk, info);

      const right = document.createElement("div");
      right.className = "step-right";
      const stack = document.createElement("div");
      stack.className = "price-stack";
      const r1 = document.createElement("div");
      r1.className = "price-row";
      const l1 = document.createElement("span");
      l1.className = "price-lbl";
      l1.textContent = "AH Cost:";
      const v1 = document.createElement("span");
      if (w.total != null) renderCoins(v1, w.total, false);
      else v1.textContent = "Check AH";
      r1.append(l1, v1);

      const r2 = document.createElement("div");
      r2.className = "price-row is-profit c-pri";
      const l2 = document.createElement("span");
      l2.className = "price-lbl";
      l2.textContent = "Per 100 Rep:";
      const v2 = document.createElement("span");
      if (w.per100 != null) renderCoins(v2, w.per100, false);
      else v2.textContent = "—";
      r2.append(l2, v2);
      stack.append(r1, r2);
      right.append(stack);

      top.append(left, right);
      el.append(top);
      els.writsList.appendChild(el);
    }
  }

  // Crates & Writs event listeners
  if (els.viewCratesBtn) {
    els.viewCratesBtn.addEventListener("click", () => {
      history.replaceState(null, "", "#crates");
      applyView("crates");
    });
  }
  if (els.subCratesBtn) els.subCratesBtn.addEventListener("click", () => setCrateSub("crates"));
  if (els.subWritsBtn) els.subWritsBtn.addEventListener("click", () => setCrateSub("writs"));
  [els.crGoal, els.crTier, els.crQuality, els.wrTierFilter, els.wrHideDone].forEach((el) => {
    if (el) el.addEventListener("change", renderCratesAndWrits);
    if (el && el.tagName === "INPUT" && el.type === "number") el.addEventListener("input", renderCratesAndWrits);
  });
  document.querySelectorAll(".cr-goal-preset").forEach((b) => {
    b.addEventListener("click", () => {
      if (els.crGoal) els.crGoal.value = b.dataset.goal;
      renderCratesAndWrits();
    });
  });
  if (els.wrRepInput) {
    els.wrRepInput.addEventListener("input", (e) => {
      const cur = getWritsState();
      cur.rep = Math.max(0, Math.min(42000, parseInt(e.target.value, 10) || 0));
      saveWritsState(cur);
      renderCratesAndWrits();
    });
  }
  document.querySelectorAll(".wr-rep-preset").forEach((b) => {
    b.addEventListener("click", () => {
      const cur = getWritsState();
      cur.rep = parseInt(b.dataset.rep, 10) || 0;
      saveWritsState(cur);
      if (els.wrRepInput) els.wrRepInput.value = String(cur.rep);
      renderCratesAndWrits();
    });
  });
  if (els.wrCopyMacro) {
    els.wrCopyMacro.addEventListener("click", () => {
      navigator.clipboard?.writeText(INGAME_WRIT_MACRO).then(() => {
        const orig = els.wrCopyMacro.textContent;
        els.wrCopyMacro.textContent = "Copied /run Command!";
        setTimeout(() => { els.wrCopyMacro.textContent = orig; }, 1600);
      }).catch(() => {});
    });
  }
  if (els.wrImportBtn) {
    els.wrImportBtn.addEventListener("click", () => {
      const raw = (els.wrImportInput?.value || "").trim();
      if (!raw) {
        if (els.wrImportStatus) els.wrImportStatus.textContent = "Paste your WFWRITS:... string or writ list first.";
        return;
      }
      const cur = getWritsState();
      const doneSet = new Set(cur.done || []);
      let matched = 0;

      // Parse WFWRITS:v1:rep=...:done=...:count=...
      const repM = raw.match(/rep=(\d+)/i);
      if (repM) cur.rep = Math.max(0, Math.min(42000, parseInt(repM[1], 10)));
      const cntM = raw.match(/count=(\d+)/i);
      if (cntM) cur.importedCount = Math.max(cur.importedCount || 0, parseInt(cntM[1], 10));

      // Match any catalog writ names/items mentioned in pasted text (works with WFWRITS, /writs addon output, or manual lists)
      const lower = raw.toLowerCase();
      for (const w of WRITS_CATALOG) {
        if (lower.includes(w.item.toLowerCase()) || lower.includes(w.id.toLowerCase())) {
          if (!doneSet.has(w.id)) matched++;
          doneSet.add(w.id);
        }
      }
      cur.done = [...doneSet];
      saveWritsState(cur);
      if (els.wrRepInput) els.wrRepInput.value = String(cur.rep);
      if (els.wrImportStatus) {
        els.wrImportStatus.textContent = `Imported! Standing set to ${getStandingInfo(cur.rep).rank} (${cur.rep.toLocaleString()} Rep)${matched ? ` · ${matched} writ(s) checked off.` : "."}`;
      }
      renderCratesAndWrits();
    });
  }
  if (els.wrClearBtn) {
    els.wrClearBtn.addEventListener("click", () => {
      saveWritsState({ rep: 0, done: [], importedCount: 0 });
      if (els.wrImportInput) els.wrImportInput.value = "";
      if (els.wrImportStatus) els.wrImportStatus.textContent = "Cleared saved Writs progress.";
      renderCratesAndWrits();
    });
  }

  els.viewLevelingBtn.addEventListener("click", () => {
    history.replaceState(null, "", `#${activeProf}`);
    applyView("leveling");
  });
  els.viewMoneyBtn.addEventListener("click", () => {
    history.replaceState(null, "", "#money");
    applyView("money");
  });

  [els.mmAllProfs, els.mmBudget, els.mmSkill, els.mmSort, els.mmSafe].forEach((el) => {
    if (el) el.addEventListener("change", renderMoneyMakers);
  });
  document.querySelectorAll(".mm-batch").forEach((b) => {
    b.addEventListener("click", () => {
      mmBatch = parseInt(b.dataset.batch, 10) || 1;
      document.querySelectorAll(".mm-batch").forEach((x) => x.classList.toggle("active", x === b));
      renderMoneyMakers();
    });
  });

  const origRenderAll = renderAll;
  renderAll = function () {
    origRenderAll();
    if (activeView === "money") renderMoneyMakers();
    if (activeView === "crates") renderCratesAndWrits();
  };

  setCrateSub(activeCrateSub);
  applyView(activeView);
  loadRealmData(activeRealm, activeFaction);
})();
