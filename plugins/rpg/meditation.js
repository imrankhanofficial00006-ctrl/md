// cr: Abdul MD
// rpg/meditation — ek file: metadata + code feature (gabungan se engine3/plugins/rpg/meditation.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "meditation",
  "command": [
    "meditation",
    "rest",
    "istirahat"
  ],
  "category": "rpg",
  "desc": "Rest ke liye pulihkan HP aur Stamina",
  "usage": ".meditation",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 600,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/rpg").split('\\').join('/')
module.exports = __hm.plugin("rpg/meditation", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/meditation.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const pluginConfig = {
    name: "meditation",
    alias: ["rest", "istirahat", "tidur", "sleep"],
    category: "rpg",
    description: "Rest ke liye pulihkan HP aur Stamina",
    usage: ".meditation",
    example: ".meditation",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 600,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m) {
    const db = getDatabase();
    const user = db.getUser(m.sender);
  
    if (!user.rpg) user.rpg = {};
  
    const currentStamina = user.rpg.stamina ?? 100;
    const currentHealth = user.rpg.health || 100;
    const currentMana = user.rpg.mana || 50;
  
    const maxStamina = 100;
    const maxHealth = 100 + (user.level || 1) * 5;
    const maxMana = 50 + (user.level || 1) * 3;
  
    if (currentStamina >= maxStamina && currentHealth >= maxHealth && currentMana >= maxMana) {
      return m.reply(
        `💤 *sᴜᴅᴀʜ ꜰᴜʟʟ*\n\n` +
          `> ⚡ Stamina: ${currentStamina}/${maxStamina}\n` +
          `> ❤️ Health: ${currentHealth}/${maxHealth}\n` +
          `> 💙 Kahan: ${currentMana}/${maxMana}\n\n` +
          `💡 Aap ho chuka mein Condition prima!`,
      );
    }
  
    await m.react("💤");
    await m.reply(`💤 *ʙᴇʀɪsᴛɪʀᴀʜᴀᴛ...*\n\n> Memulihkan taqat...`);
    await new Promise((r) => setTimeout(r, 3000));
  
    const staminaRecovered = Math.min(maxStamina - currentStamina, 40 + Math.floor(Math.random() * 20));
    const healthRecovered = Math.min(maxHealth - currentHealth, 30 + Math.floor(Math.random() * 20));
    const manaRecovered = Math.min(maxMana - currentMana, 25 + Math.floor(Math.random() * 15));
  
    user.rpg.stamina = Math.min(maxStamina, currentStamina + staminaRecovered);
    user.rpg.health = Math.min(maxHealth, currentHealth + healthRecovered);
    user.rpg.mana = Math.min(maxMana, currentMana + manaRecovered);
  
    db.save();
  
    await m.react("✨");
    return m.reply(
      `✨ *ɪsᴛɪʀᴀʜᴀᴛ sᴇʟᴇsᴀɪ!*\n\n` +
        `*💖 *ᴘᴜʟɪʜ:*
  \n` +
        `> ⚡ Stamina: *+${staminaRecovered}* (${user.rpg.stamina}/${maxStamina})\n` +
        `> ❤️ Health: *+${healthRecovered}* (${user.rpg.health}/${maxHealth})\n` +
        `> 💙 Kahan: *+${manaRecovered}* (${user.rpg.mana}/${maxMana})\n` +
        `\n\n` +
        `> Aap mehsoos kar raha hai zyada fresh! 🌟`,
    );
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
