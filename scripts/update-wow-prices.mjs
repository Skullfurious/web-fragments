#!/usr/bin/env node
/**
 * Zero-dependency multi-realm live market data updater for WoW Forever (1-300).
 * Fetches live crafting costs, AH values, profit, sales velocity, vendor leveling
 * baselines, and gathering commodity prices (herbs, ores, fish) across all 8 US & EU
 * WoW Forever realms (Alliance & Horde) from WoWAuctions v2 API.
 *
 * Output:
 *   assets/prices/<realm>-<faction>.json  (16 compact snapshots)
 *   assets/prices/index.json              (realm catalog + timestamp)
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "assets", "prices");
const HEADERS = {
  "User-Agent": "web-fragments-price-updater/3.0",
  Accept: "application/json",
};

const REALMS = [
  { slug: "rp-pvp-forever-us", label: "US RP-PvP", region: "US" },
  { slug: "pvp-forever-us",    label: "US PvP",    region: "US" },
  { slug: "pve-forever-us",    label: "US PvE",    region: "US" },
  { slug: "rp-forever-us",     label: "US RP-PvE", region: "US" },
  { slug: "rp-pvp-forever-eu", label: "EU RP-PvP", region: "EU" },
  { slug: "pvp-forever-eu",    label: "EU PvP",    region: "EU" },
  { slug: "pve-forever-eu",    label: "EU PvE",    region: "EU" },
  { slug: "rp-forever-eu",     label: "EU RP-PvE", region: "EU" },
];
const FACTIONS = ["alliance", "horde"];

const TRACKED = {
  leatherworking: {
    skillId: 165, from: 1, to: 300,
    recipes: [
      "Light Armor Kit", "Handstitched Leather Cloak", "Embossed Leather Gloves",
      "Light Leather Pants", "Forceful Medium Armor Kit", "Tanning Rack", "Cured Heavy Hide",
      "Hillman's Leather Gloves", "Barbaric Harness", "Thick Armor Kit",
      "Nightscape Headband", "Nightscape Tunic", "Mystic Thick Armor Kit", "Nightscape Pants",
      "Rugged Armor Kit", "Wicked Leather Gauntlets", "Mystic Rugged Armor Kit",
      "Runic Leather Bracers", "Wicked Leather Belt", "Wild Leather Armor Kit",
      "Sewing Machine", "Blue Suede Hat", "Timbermaw Tunic", "Hide of the Wild",
    ],
  },
  engineering: {
    skillId: 202, from: 1, to: 300,
    recipes: [
      "Rough Dynamite", "Handful of Copper Bolts", "Copper Tube", "Copper Modulator",
      "Crafted Heavy Shot", "Flying Tiger Goggles", "Crafted Solid Shot",
      "Aquadynamic Fish Attractor", "Iron Strut", "Iron Grenade", "Unstable Trigger",
      "Catseye Ultra Goggles", "Hi-Explosive Bomb", "Dense Blasting Powder",
      "Thorium Widget", "Thorium Shells", "Swiftfeather Arrow", "Swiftstrike Shot",
      "Ultrasafe Rechargeable Battery", "Anarchist's Workbench",
    ],
  },
  blacksmithing: {
    skillId: 164, from: 1, to: 300,
    recipes: [
      "Rough Sharpening Stone", "Rough Grinding Stone", "Coarse Sharpening Stone",
      "Coarse Grinding Stone", "Silver Rod", "Rough Bronze Leggings",
      "Rough Bronze Shoulders", "Heavy Sharpening Stone", "Golden Rod",
      "Iron Shield Spike", "Green Iron Bracers", "Solid Sharpening Stone",
      "Truesilver Rod", "Mithril Shield Spike", "Dazzling Mithril Rapier",
      "Dense Sharpening Stone", "Thorium Shield Spike", "Radiant Boots",
      "Radiant Leggings", "Elemental Sharpening Stone", "Master Forge",
      "Arcanite Rod", "Ironwood Blade", "Lionheart Helm", "Ebon Shiv",
    ],
  },
  alchemy: {
    skillId: 171, from: 1, to: 300,
    recipes: [
      "Elixir of Minor Force", "Elixir of Minor Defense", "Lesser Discolored Healing Potion",
      "Elixir of Wisdom", "Discolored Healing Potion", "Greater Discolored Healing Potion",
      "Draught of Detect Lesser Invisibility", "Elixir of Greater Agility",
      "Elixir of Greater Defense", "Transmute: Arcanite", "Transmute: Undeath to Water",
      "Flask of Natural Aggression", "Flask of Distilled Wisdom",
      "Flask of the Titans", "Flask of Supreme Power",
    ],
  },
  tailoring: {
    skillId: 197, from: 1, to: 300,
    recipes: [
      "Linen Bag", "Brown Linen Vest", "Reinforced Linen Cape", "Red Linen Bag",
      "Bolt of Silk Cloth", "Azure Silk Hood", "Small Silk Pack", "Azure Silk Cloak",
      "Black Mageweave Leggings", "Bolt of Runecloth", "Runecloth Reagent Bag",
      "Brightcloth Robe", "Mooncloth", "Cenarion Herb Bag", "Mooncloth Bag",
      "Green Winter Clothes",
    ],
  },
  enchanting: {
    skillId: 333, from: 1, to: 300,
    recipes: [
      "Lesser Magic Wand", "Greater Magic Wand", "Lesser Wizard Oil",
      "Lesser Mana Oil", "Wizard Oil", "Enchanted Leather", "Enchanted Thorium",
    ],
  },
  mining: {
    skillId: 186, from: 1, to: 300,
    recipes: [
      "Smelt Copper", "Smelt Tin", "Smelt Bronze", "Smelt Silver",
      "Smelt Iron", "Smelt Gold", "Smelt Steel", "Smelt Mithril",
      "Smelt Truesilver", "Smelt Thorium", "Smelt Dark Iron",
    ],
  },
  "first-aid": {
    skillId: 129, from: 1, to: 300,
    recipes: [
      "Linen Bandage", "First Aid Kit", "Minor Healing Potion", "Lesser Healing Potion",
      "Anti-Venom", "Simple Poultice", "Healing Potion", "Silk Bandage",
      "Greater Healing Potion", "Heavy Silk Bandage", "Mageweave Bandage",
      "Superior Poultice", "Runecloth Bandage", "Major Healing Potion",
      "Heavy Runecloth Bandage", "Powerful Anti-Venom", "Powerful Poultice",
    ],
  },
  cooking: {
    skillId: 185, from: 1, to: 300,
    recipes: [
      "Basic Campfire", "Roasted Boar Meat", "Longjaw Mud Snapper", "Clam Chowder",
      "Curiously Tasty Omelet", "Barbecued Buzzard Wing", "Undermine Clam Chowder",
      "Iron Oven", "Sunny Tea", "Flank au Poivre", "Thistle Tea",
    ],
  },
};

const TRACKED_COMMODITIES = new Set([
  // Herbs
  "Peacebloom", "Silverleaf", "Earthroot", "Mageroyal", "Briarthorn", "Stranglekelp",
  "Bruiseweed", "Wild Steelbloom", "Grave Moss", "Kingsblood", "Liferoot", "Fadeleaf",
  "Goldthorn", "Khadgar's Whisker", "Wintersbite", "Firebloom", "Purple Lotus",
  "Arthas' Tears", "Sungrass", "Blindweed", "Ghost Mushroom", "Gromsblood",
  "Golden Sansam", "Dreamfoil", "Mountain Silversage", "Plaguebloom", "Icecap",
  "Black Lotus", "Death Lotus",
  // Ores, Stones & Bars
  "Copper Ore", "Tin Ore", "Silver Ore", "Iron Ore", "Gold Ore", "Mithril Ore",
  "Truesilver Ore", "Thorium Ore", "Dark Iron Ore", "Heavy Thorium Ore",
  "Copper Bar", "Tin Bar", "Bronze Bar", "Silver Bar", "Iron Bar", "Gold Bar",
  "Mithril Bar", "Truesilver Bar", "Thorium Bar",
  "Heavy Thorium Bar", "Arcanite Bar", "Pyrite", "Bauxite", "Pitchblende",
  "Rough Stone", "Coarse Stone", "Heavy Stone", "Solid Stone", "Dense Stone",
  // Cloths & Bolts (Waylaid Crates)
  "Linen Cloth", "Wool Cloth", "Silk Cloth", "Mageweave Cloth", "Runecloth",
  "Bolt of Linen Cloth", "Bolt of Woolen Cloth", "Bolt of Silk Cloth",
  "Bolt of Mageweave", "Bolt of Runecloth",
  // Leather (Skinning)
  "Light Leather", "Medium Leather", "Heavy Leather", "Thick Leather",
  "Rugged Leather", "Devilsaur Leather", "Fel Leather", "Fel Hide",
  // Crafted Crate Items
  "Light Armor Kit", "Medium Armor Kit", "Heavy Armor Kit", "Thick Armor Kit", "Rugged Armor Kit",
  "Handful of Copper Bolts", "Iron Strut", "Thorium Widget",
  // Fish
  "Oily Blackmouth", "Firefin Snapper", "Stonescale Eel", "Deviate Fish",
  "Raw Glossy Mightfish", "Large Raw Mightfish", "Raw Winter Squid",
  "Raw Rainbow Fin Albacore", "Raw Nightfin Snapper", "Raw Summer Bass",
  "Blackmouth Oil", "Fire Oil", "Stonescale Oil",
  // Enchanting / Disenchant Mats (Dusts & Essences)
  "Strange Dust", "Soul Dust", "Vision Dust", "Dream Dust", "Illusion Dust",
  "Lesser Magic Essence", "Greater Magic Essence", "Lesser Astral Essence",
  "Greater Astral Essence", "Lesser Mystic Essence", "Greater Mystic Essence",
  "Lesser Nether Essence", "Greater Nether Essence", "Lesser Eternal Essence",
  "Greater Eternal Essence",
]);

async function fetchJson(url) {
  const res = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(25000) });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

async function fetchRealmFaction(realmSlug, faction) {
  const out = {
    updatedAt: new Date().toISOString(),
    realm: realmSlug,
    faction,
    professions: {},
    commodities: {},
  };

  // Fetch 7 tracked professions + Cooking (185) for fish reagent prices
  const profKeys = Object.keys(TRACKED);
  const profPromises = profKeys.map((k) => {
    const sid = TRACKED[k].skillId;
    return fetchJson(`https://api.wowauctions.net/v2/crafting/${realmSlug}/${faction}/professions/${sid}?basis=market&profitable=false&selling=false&limit=1000`);
  });
  const cookPromise = fetchJson(`https://api.wowauctions.net/v2/crafting/${realmSlug}/${faction}/professions/185?basis=market&profitable=false&selling=false&limit=1000`)
    .catch(() => ({ recipes: [] }));

  // Leveling vendor baselines for the 6 crafting professions
  const levKeys = profKeys.filter((k) => k !== "mining");
  const levPromises = levKeys.map((k) => {
    const cfg = TRACKED[k];
    return fetchJson(`https://api.wowauctions.net/v2/crafting/${realmSlug}/${faction}/leveling/${cfg.skillId}?from=${cfg.from}&to=${cfg.to}`)
      .catch(() => ({}));
  });

  const [profResults, cookData, levResults] = await Promise.all([
    Promise.all(profPromises),
    cookPromise,
    Promise.all(levPromises),
  ]);

  const levMap = new Map(levKeys.map((k, i) => [k, levResults[i]]));

  // Extract tracked commodity prices from reagents of all fetched professions + cooking
  const extractCommodities = (recipeList) => {
    for (const r of recipeList || []) {
      for (const rg of r.reagents || []) {
        if (TRACKED_COMMODITIES.has(rg.name) && rg.unit_price != null && !out.commodities[rg.name]) {
          out.commodities[rg.name] = rg.unit_price;
        }
      }
      if (r.output && TRACKED_COMMODITIES.has(r.output.name) && r.output.price != null) {
        out.commodities[r.output.name] = r.output.price;
      }
    }
  };

  extractCommodities(cookData.recipes);

  profKeys.forEach((key, idx) => {
    const profData = profResults[idx];
    const levData = levMap.get(key) || {};
    extractCommodities(profData.recipes);

    const byName = new Map((profData.recipes || []).map((r) => [r.name, r]));
    const recipes = {};
    for (const name of TRACKED[key].recipes) {
      const r = byName.get(name);
      if (!r) continue;
      const o = r.output || {};
      const s = o.sales || {};
      const cMin = o.count_min ?? 1;
      const cMax = o.count_max ?? cMin;
      recipes[name] = {
        cost: r.cost ?? null,
        value: r.value ?? null,
        profit: r.profit ?? null,
        spd: s.sold_per_day ?? 0,
        st: s.sell_through_pct ?? 0,
        countAvg: (cMin + cMax) / 2,
        mats: (r.reagents || []).map((rg) => [rg.count, rg.name, rg.unit_price ?? 0]),
      };
    }

    out.professions[key] = {
      vendorBaseline: {
        cost: levData.cost ?? null,
        afterVendor: levData.after_vendor ?? null,
        afterAh: levData.after_ah ?? null,
        crafts: levData.crafts ?? null,
      },
      recipes,
    };

    // Auto-discover top live money-makers for this profession (real volume + profitable)
    if (key !== "mining") {
      const mm = [];
      for (const r of profData.recipes || []) {
        const pf = r.profit;
        const cost = r.cost;
        if (pf == null || pf <= 0 || cost == null || cost <= 0) continue;
        const o = r.output || {};
        const s = o.sales || {};
        const spd = s.sold_per_day || 0;
        const st = s.sell_through_pct || 0;
        if (spd < 5 || st < 20) continue;
        const tr = r.trend || {};
        const mats = (r.reagents || []).map((rg) => [rg.count, rg.name, rg.unit_price ?? 0]);
        mm.push({
          prof: key,
          sid: r.spell_id || 0,
          name: r.name,
          skill: r.skill_orange || 1,
          cost,
          value: r.value || 0,
          profit: pf,
          roi: Math.round((pf / cost) * 100),
          spd: Math.round(spd * 10) / 10,
          st: Math.round(st),
          pDays: tr.profitable_days || 0,
          dDays: tr.days_with_data || 0,
          mats,
        });
      }
      mm.sort((a, b) => b.profit * b.spd - a.profit * a.spd);
      out.moneyMakers = (out.moneyMakers || []).concat(mm.slice(0, 15));
    }
  });

  if (out.moneyMakers) {
    out.moneyMakers.sort((a, b) => b.profit * b.spd - a.profit * a.spd);
  }

  const filePath = path.join(OUT_DIR, `${realmSlug}-${faction}.json`);
  fs.writeFileSync(filePath, JSON.stringify(out) + "\n", "utf8");
  return { realm: realmSlug, faction, commodities: Object.keys(out.commodities).length };
}

async function main() {
  fs.mkdirSync(OUT_DIR, { recursive: true });
  const tasks = [];
  for (const r of REALMS) {
    for (const f of FACTIONS) {
      tasks.push({ realm: r.slug, faction: f });
    }
  }

  let okCount = 0;
  const CONCURRENCY = 4;
  for (let i = 0; i < tasks.length; i += CONCURRENCY) {
    const batch = tasks.slice(i, i + CONCURRENCY);
    const settled = await Promise.allSettled(
      batch.map((t) => fetchRealmFaction(t.realm, t.faction))
    );
    for (let j = 0; j < settled.length; j++) {
      const s = settled[j];
      const t = batch[j];
      if (s.status === "fulfilled") {
        okCount++;
        console.log(`  OK ${t.realm} (${t.faction}) — ${s.value.commodities} commodities`);
      } else {
        console.warn(`  WARN ${t.realm} (${t.faction}): ${s.reason?.message || s.reason}`);
      }
    }
  }

  const indexData = {
    updatedAt: new Date().toISOString(),
    defaultRealm: "rp-pvp-forever-us",
    defaultFaction: "alliance",
    realms: REALMS,
    factions: FACTIONS,
  };
  fs.writeFileSync(path.join(OUT_DIR, "index.json"), JSON.stringify(indexData, null, 2) + "\n", "utf8");
  console.log(`Updated ${okCount}/${tasks.length} realm-faction snapshots.`);
  if (okCount === 0) process.exit(1);
}

main().catch((err) => {
  console.error("Fatal price update error:", err.message);
  process.exit(1);
});
