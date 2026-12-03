// cr: Abdul MD
// rpg/treasure — ek file: metadata + code feature (gabungan se engine3/plugins/rpg/treasure.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "treasure",
  "command": [
    "treasure",
    "chest",
    "openbox"
  ],
  "category": "rpg",
  "desc": "kholein treasure chest ke liye Reward random",
  "usage": ".treasure",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 30,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/rpg").split('\\').join('/')
module.exports = __hm.plugin("rpg/treasure", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/treasure.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const { addExpWithLevelCheck } = require("../../lib/ext/src/lib/haimiya-level.js");
  
  const pluginConfig = {
    name: "treasure",
    alias: ["chest", "peti", "openbox"],
    category: "rpg",
    description: "Kholein treasure chest ke liye Reward random",
    usage: ".treasure",
    example: ".treasure",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 30,
    energi: 1,
    isEnabled: true,
  };
  
  const CHEST_TYPES = {
    woodenchest: { name: "📦 Wooden Chest", minGold: 50, maxGold: 200, expRange: [30, 80], rarity: "common" },
    ironchest: { name: "🗃️ Iron Chest", minGold: 150, maxGold: 500, expRange: [80, 150], rarity: "uncommon" },
    goldchest: { name: "🎁 Gold Chest", minGold: 400, maxGold: 1200, expRange: [150, 300], rarity: "rare" },
    diamondchest: { name: "💎 Diamond Chest", minGold: 1000, maxGold: 3000, expRange: [300, 600], rarity: "epic" },
    mysterybox: { name: "🎲 Mystery Box", minGold: 500, maxGold: 5000, expRange: [200, 800], rarity: "legendary" },
  };
  
  const LOOT_TABLE = {
    common: [
      { item: "wood", qty: [3, 8], chance: 40 },
      { item: "iron", qty: [1, 4], chance: 30 },
      { item: "herb", qty: [2, 5], chance: 25 },
      { item: "potion", qty: [1, 2], chance: 20 },
    ],
    uncommon: [
      { item: "iron", qty: [3, 7], chance: 40 },
      { item: "gold", qty: [1, 3], chance: 25 },
      { item: "leather", qty: [2, 5], chance: 30 },
      { item: "potion", qty: [2, 4], chance: 35 },
    ],
    rare: [
      { item: "gold", qty: [2, 5], chance: 45 },
      { item: "diamond", qty: [1, 2], chance: 20 },
      { item: "manapotion", qty: [1, 3], chance: 30 },
      { item: "strengthpotion", qty: [1, 1], chance: 15 },
    ],
    epic: [
      { item: "diamond", qty: [2, 4], chance: 40 },
      { item: "gold", qty: [5, 10], chance: 50 },
      { item: "elixir", qty: [1, 1], chance: 15 },
      { item: "dragonscale", qty: [1, 2], chance: 10 },
    ],
    legendary: [
      { item: "diamond", qty: [3, 8], chance: 50 },
      { item: "titancore", qty: [1, 2], chance: 20 },
      { item: "divinecore", qty: [1, 1], chance: 10 },
      { item: "elixir", qty: [1, 3], chance: 25 },
      { item: "goldsword", qty: [1, 1], chance: 5 },
    ],
  };
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const user = db.getUser(m.sender);
  
    if (!user.inventory) user.inventory = {};
    if (!user.rpg) user.rpg = {};
  
    const args = m.args || [];
    const chestType = args[0]?.toLowerCase();
  
    const availableChests = Object.entries(CHEST_TYPES).filter(([key]) => (user.inventory[key] || 0) > 0);
  
    if (!chestType) {
      let txt = `🎁 *STORAGE TREASURE* 🎁\n\n`;
  
      if (availableChests.length === 0) {
        txt += `Yah bhai, aap abhi nahi ke paas hai Chest Treasure satupun ye... 😭\n\n`;
        txt += `💡 *Tips mila Chest:*\n`;
        txt += `> ⚔️ Eksplorasi \`.adventure\` / Dungeon\n`;
        txt += `> 👹 Kill Boss\n`;
        txt += `> 🗓️ Complete karein \`.daily\` / \`.weekly\`\n`;
        txt += `> 🛒 Khareedein di \`.shop\``;
      } else {
        txt += `Wah Chest aap maujood hai bohot ye! Chahte hain kholein jo kahan bhai?\n\n`;
        for (const [key, chest] of availableChests) {
          txt += `📦 ${chest.name}: *${user.inventory[key]} pcs*\n`;
          txt += `   └ Kholein: \`${m.prefix}treasure ${key}\`\n\n`;
        }
      }
      return m.reply(txt);
    }
  
    const chest = CHEST_TYPES[chestType];
    if (!chest) {
      return m.reply(`Chest *${chestType}* nahi maujood hai database mein bhai!`);
    }
  
    if ((user.inventory[chestType] || 0) < 1) {
      return m.reply(`Chest *${chest.name}* aap dobara khali kak! 😅`);
    }
  
    user.inventory[chestType]--;
    if (user.inventory[chestType] <= 0) delete user.inventory[chestType];
  
    await m.react("🎁");
    await m.reply(`🔓 Mengutak-atik key... \nOpen kar raha hai *${chest.name.toUpperCase()}* taur par perlahan... ✨`);
    await new Promise((r) => setTimeout(r, 2500));
  
    const goldReward = Math.floor(Math.random() * (chest.maxGold - chest.minGold)) + chest.minGold;
    const expReward = Math.floor(Math.random() * (chest.expRange[1] - chest.expRange[0])) + chest.expRange[0];
  
    user.koin = (user.koin || 0) + goldReward;
  
    const droppedItems = [];
    const lootPool = LOOT_TABLE[chest.rarity] || LOOT_TABLE.common;
  
    for (const loot of lootPool) {
      if (Math.random() * 100 < loot.chance) {
        const qty = Math.floor(Math.random() * (loot.qty[1] - loot.qty[0] + 1)) + loot.qty[0];
        user.inventory[loot.item] = (user.inventory[loot.item] || 0) + qty;
        droppedItems.push(`${loot.item} (x${qty})`);
      }
    }
  
    await addExpWithLevelCheck(sock, m, db, user, expReward);
    db.save();
  
    await m.react("✅");
  
    let txt = `💥 *CRAAASH!! CHEST OPEN!!* 💥\n\n`;
    txt += `Wah hebat bhai! Aap mila Treasure se *${chest.name}*:\n\n`;
    txt += `💰 Gold: *+Rp ${goldReward.toLocaleString()}*\n`;
    txt += `✨ EXP: *+${expReward}*\n`;
    if (droppedItems.length > 0) {
      txt += `🎒 *Loot Izafi:*\n`;
      for (const item of droppedItems) {
        txt += `  • ${item}\n`;
      }
    } else {
      txt += `🎒 *Loot Izafi:* _Aduh pyaara bohot nahi mila item izafi..._\n`;
    }
  
    if (chest.rarity === "legendary" || chest.rarity === "epic") {
      txt += `\n> _"HOKI BOHOT BHAI!"_ 🌟🔥`;
    }
  
    return m.reply(txt);
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
