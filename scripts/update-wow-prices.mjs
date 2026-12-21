#!/usr/bin/env node
/**
 * Zero-dependency live market data updater for WoW Forever Professions (1-300).
 * Pulls live crafting costs, AH prices, profit, sales velocity, and vendor
 * leveling baselines from WoWAuctions v2 API (rp-pvp-forever-us / alliance)
 * for all 6 main crafting professions and writes assets/wow-forever-prices.json.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const OUT_FILE = path.join(ROOT, "assets", "wow-forever-prices.json");
const REALM = "rp-pvp-forever-us";
const FACTION = "alliance";
const HEADERS = {
  "User-Agent": "web-fragments-price-updater/2.0",
  Accept: "application/json",
};

const TRACKED = {
  leatherworking: {
    skillId: 165,
    from: 1,
    to: 300,
    recipes: [
      "Light Armor Kit",
      "Handstitched Leather Cloak",
      "Embossed Leather Gloves",
      "Forceful Medium Armor Kit",
      "Tanning Rack",
      "Cured Heavy Hide",
      "Hillman's Leather Gloves",
      "Barbaric Harness",
      "Thick Armor Kit",
      "Nightscape Headband",
      "Mystic Thick Armor Kit",
      "Nightscape Pants",
      "Rugged Armor Kit",
      "Mystic Rugged Armor Kit",
      "Runic Leather Bracers",
      "Wicked Leather Belt",
      "Wild Leather Armor Kit",
      "Sewing Machine",
      "Blue Suede Hat",
      "Timbermaw Tunic",
      "Hide of the Wild",
    ],
  },
  engineering: {
    skillId: 202,
    from: 1,
    to: 300,
    recipes: [
      "Rough Dynamite",
      "Handful of Copper Bolts",
      "Copper Tube",
      "Copper Modulator",
      "Crafted Heavy Shot",
      "Flying Tiger Goggles",
      "Crafted Solid Shot",
      "Aquadynamic Fish Attractor",
      "Iron Strut",
      "Iron Grenade",
      "Unstable Trigger",
      "Catseye Ultra Goggles",
      "Hi-Explosive Bomb",
      "Dense Blasting Powder",
      "Thorium Widget",
      "Thorium Shells",
      "Swiftfeather Arrow",
      "Swiftstrike Shot",
      "Ultrasafe Rechargeable Battery",
      "Anarchist's Workbench",
    ],
  },
  blacksmithing: {
    skillId: 164,
    from: 1,
    to: 300,
    recipes: [
      "Rough Sharpening Stone",
      "Rough Grinding Stone",
      "Coarse Sharpening Stone",
      "Coarse Grinding Stone",
      "Silver Rod",
      "Rough Bronze Leggings",
      "Rough Bronze Shoulders",
      "Heavy Sharpening Stone",
      "Golden Rod",
      "Iron Shield Spike",
      "Green Iron Bracers",
      "Solid Sharpening Stone",
      "Truesilver Rod",
      "Mithril Shield Spike",
      "Dazzling Mithril Rapier",
      "Dense Sharpening Stone",
      "Thorium Shield Spike",
      "Radiant Boots",
      "Radiant Leggings",
      "Elemental Sharpening Stone",
      "Master Forge",
      "Arcanite Rod",
      "Ironwood Blade",
      "Lionheart Helm",
      "Ebon Shiv",
    ],
  },
  alchemy: {
    skillId: 171,
    from: 1,
    to: 300,
    recipes: [
      "Elixir of Minor Force",
      "Elixir of Minor Defense",
      "Lesser Discolored Healing Potion",
      "Elixir of Wisdom",
      "Discolored Healing Potion",
      "Greater Discolored Healing Potion",
      "Draught of Detect Lesser Invisibility",
      "Elixir of Greater Agility",
      "Elixir of Greater Defense",
      "Transmute: Arcanite",
      "Transmute: Undeath to Water",
      "Flask of Natural Aggression",
      "Flask of Distilled Wisdom",
      "Flask of the Titans",
      "Flask of Supreme Power",
    ],
  },
  tailoring: {
    skillId: 197,
    from: 1,
    to: 300,
    recipes: [
      "Linen Bag",
      "Brown Linen Vest",
      "Reinforced Linen Cape",
      "Red Linen Bag",
      "Bolt of Silk Cloth",
      "Azure Silk Hood",
      "Small Silk Pack",
      "Azure Silk Cloak",
      "Black Mageweave Leggings",
      "Bolt of Runecloth",
      "Runecloth Reagent Bag",
      "Brightcloth Robe",
      "Mooncloth",
      "Cenarion Herb Bag",
      "Mooncloth Bag",
      "Green Winter Clothes",
    ],
  },
  enchanting: {
    skillId: 333,
    from: 1,
    to: 300,
    recipes: [
      "Lesser Magic Wand",
      "Greater Magic Wand",
      "Lesser Wizard Oil",
      "Lesser Mana Oil",
      "Wizard Oil",
      "Enchanted Leather",
      "Enchanted Thorium",
    ],
  },
};

async function fetchJson(url) {
  const res = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(20000) });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

async function main() {
  const out = {
    updatedAt: new Date().toISOString(),
    realm: REALM,
    faction: FACTION,
    professions: {},
  };

  for (const [key, cfg] of Object.entries(TRACKED)) {
    const profUrl = `https://api.wowauctions.net/v2/crafting/${REALM}/${FACTION}/professions/${cfg.skillId}?basis=market&profitable=false&selling=false&limit=1000`;
    const levUrl = `https://api.wowauctions.net/v2/crafting/${REALM}/${FACTION}/leveling/${cfg.skillId}?from=${cfg.from}&to=${cfg.to}`;

    const [profData, levData] = await Promise.all([fetchJson(profUrl), fetchJson(levUrl)]);
    const byName = new Map((profData.recipes || []).map((r) => [r.name, r]));

    const recipes = {};
    for (const name of cfg.recipes) {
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
    console.log(`Fetched ${key}: ${Object.keys(recipes).length}/${cfg.recipes.length} recipes.`);
  }

  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  fs.writeFileSync(OUT_FILE, JSON.stringify(out, null, 2) + "\n", "utf8");
  console.log(`Wrote ${OUT_FILE}`);
}

main().catch((err) => {
  console.error("Price update failed (keeping existing snapshot if present):", err.message);
  if (fs.existsSync(OUT_FILE)) process.exit(0);
  process.exit(1);
});
