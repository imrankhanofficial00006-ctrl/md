// cr: Abdul MD
// rpg/enchant — ek file: metadata + code feature (gabungan se engine3/plugins/rpg/enchant.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "enchant",
  "command": [
    "enchant",
    "upgrade",
    "tingkatkan"
  ],
  "category": "rpg",
  "desc": "Upgrade equipment ke sath enchantment",
  "usage": ".enchant <item>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 120,
  "energi": 2,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/rpg").split('\\').join('/')
module.exports = __hm.plugin("rpg/enchant", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/enchant.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const { addExpWithLevelCheck } = require("../../lib/ext/src/lib/haimiya-level.js");
  const pluginConfig = {
    name: "enchant",
    alias: ["upgrade", "enhance", "tingkatkan"],
    category: "rpg",
    description: "Upgrade equipment ke sath enchantment",
    usage: ".enchant <item>",
    example: ".enchant sword",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 120,
    energi: 2,
    isEnabled: true,
  };
  
  const ENCHANTABLE = {
    sword: { name: "⚔️ Pedang", stat: "attack", bonus: 5, cost: 500, successRate: 70 },
    shield: { name: "🛡️ Perisai", stat: "defense", bonus: 4, cost: 500, successRate: 70 },
    armor: { name: "🦺 Armor", stat: "health", bonus: 20, cost: 800, successRate: 60 },
    helmet: { name: "⛑️ Helm", stat: "defense", bonus: 3, cost: 400, successRate: 75 },
    bow: { name: "🏹 Busur", stat: "attack", bonus: 4, cost: 450, successRate: 72 },
    goldsword: { name: "🗡️ Pedang Emas", stat: "attack", bonus: 10, cost: 2000, successRate: 50 },
    diamondarmor: { name: "💎 Armor Berlian", stat: "health", bonus: 50, cost: 5000, successRate: 40 },
  };
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const user = db.getUser(m.sender);
  
    if (!user.inventory) user.inventory = {};
    if (!user.rpg) user.rpg = {};
    if (!user.rpg.enchants) user.rpg.enchants = {};
  
    const args = m.args || [];
    const itemName = args[0]?.toLowerCase();
  
    if (!itemName) {
      let txt = `✨ *ᴇɴᴄʜᴀɴᴛ - ᴜᴘɢʀᴀᴅᴇ ᴇǫᴜɪᴘ*\n\n`;
      txt += `> Upgrade karein equipment ke liye bonus stats!\n\n`;
      txt += `*📦 *ɪᴛᴇᴍ:*
  \n`;
  
      for (const [key, item] of Object.entries(ENCHANTABLE)) {
        const currentLevel = user.rpg.enchants[key] || 0;
        txt += `> ${item.name}\n`;
        txt += `> 📊 Level: ${currentLevel}/10\n`;
        txt += `> 💪 Bonus: +${item.bonus} ${item.stat}\n`;
        txt += `> 💰 Cost: ${item.cost.toLocaleString()}\n`;
        txt += `> 🎯 Rate: ${item.successRate}%\n`;
        txt += `> → \`${key}\`\n> \n`;
      }
      txt += ``;
  
      return m.reply(txt);
    }
  
    const item = ENCHANTABLE[itemName];
    if (!item) {
      return m.reply(`❌ Item nahi sakta hai di-enchant!\n\n> Type karein \`${m.prefix}enchant\` ke liye dekh raha hai list.`);
    }
  
    if ((user.inventory[itemName] || 0) < 1) {
      return m.reply(`❌ Aap nahi ke paas hai ${item.name}!`);
    }
  
    const currentLevel = user.rpg.enchants[itemName] || 0;
    if (currentLevel >= 10) {
      return m.reply(`❌ ${item.name} ho chuka level MAX (10)!`);
    }
  
    const cost = item.cost * (currentLevel + 1);
    if ((user.koin || 0) < cost) {
      return m.reply(`❌ *ʙᴀʟᴀɴᴄᴇ ᴋᴜʀᴀɴɢ*\n\n` + `> Zaroorat hai: ${cost.toLocaleString()}\n` + `> Balance: ${(user.koin || 0).toLocaleString()}`);
    }
  
    user.koin -= cost;
  
    await m.react("✨");
    await m.reply(`✨ *ᴍᴇɴɢ-ᴇɴᴄʜᴀɴᴛ ${item.name.toUpperCase()}...*\n\n> Level ${currentLevel} → ${currentLevel + 1}`);
    await new Promise((r) => setTimeout(r, 2000));
  
    const adjustedRate = Math.max(20, item.successRate - currentLevel * 5);
    const isSuccess = Math.random() * 100 < adjustedRate;
  
    if (isSuccess) {
      user.rpg.enchants[itemName] = currentLevel + 1;
      user.rpg[item.stat] = (user.rpg[item.stat] || 0) + item.bonus;
  
      await addExpWithLevelCheck(sock, m, db, user, 150);
      db.save();
  
      await m.react("🎉");
      return m.reply(
        `🎉 *ᴇɴᴄʜᴀɴᴛ ʙᴇʀʜᴀsɪʟ!*\n\n` +
          `*✨ *ʀᴇsᴜʟᴛ:*
  \n` +
          `> 📦 Item: *${item.name}*\n` +
          `> 📊 Level: *${currentLevel} → ${currentLevel + 1}*\n` +
          `> 💪 Bonus: *+${item.bonus} ${item.stat}*\n` +
          `> 💰 Cost: *-${cost.toLocaleString()}*\n` +
          `> ✨ EXP: *+150*\n` +
          ``,
      );
    } else {
      db.save();
  
      await m.react("💔");
      return m.reply(
        `💔 *ᴇɴᴄʜᴀɴᴛ ɢᴀɢᴀʟ!*\n\n` +
          `*😢 *ʀᴇsᴜʟᴛ:*
  \n` +
          `> 📦 Item: *${item.name}*\n` +
          `> 📊 Level: *${currentLevel}* (nahi up)\n` +
          `> 💰 Cost: *-${cost.toLocaleString()}* (hangus)\n` +
          `\n\n` +
          `💡 *Tips:* Koshish karein dobara! Rate: ${adjustedRate}%`,
      );
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
