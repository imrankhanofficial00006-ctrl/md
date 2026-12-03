// cr: Abdul MD
// rpg/heal — ek file: metadata + code feature (gabungan se engine3/plugins/rpg/heal.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "heal",
  "command": [
    "sembuh",
    "recover"
  ],
  "category": "rpg",
  "desc": "Pulihkan health ke sath rest (Free lekin purana)",
  "usage": ".heal",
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
module.exports = __hm.plugin("rpg/heal", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/heal.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  
  const pluginConfig = {
    name: "heal",
    alias: ["sembuh", "recover"],
    category: "rpg",
    description: "Pulihkan health ke sath rest (Free lekin purana)",
    usage: ".heal",
    example: ".heal",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 600,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const user = db.getUser(m.sender);
  
    if (!user.rpg) user.rpg = {};
    user.rpg.health = user.rpg.health || 100;
    user.rpg.maxHealth = user.rpg.maxHealth || 100;
    user.rpg.stamina = user.rpg.stamina || 100;
    user.rpg.maxStamina = user.rpg.maxStamina || 100;
  
    if (user.rpg.health >= user.rpg.maxHealth && user.rpg.stamina >= user.rpg.maxStamina) {
      return m.reply(`Eits, Body aap abhi bhi seger bugar bhai! 🏋️✨\nNahi usah rest pehle, mending aage barhein petualang sirf! 🚀`);
    }
  
    await m.react("🛌");
    await m.reply("Sleep pehle ah... Zzz... 🛌💤");
    await new Promise((r) => setTimeout(r, 3000));
  
    const healthRecover = 30;
    const staminaRecover = 50;
  
    const oldHealth = user.rpg.health;
    const oldStamina = user.rpg.stamina;
  
    user.rpg.health = Math.min(user.rpg.health + healthRecover, user.rpg.maxHealth);
    user.rpg.stamina = Math.min(user.rpg.stamina + staminaRecover, user.rpg.maxStamina);
  
    let txt = `Hooammm... seger bohot abis sleep! 🥱🌞\n\n`;
    txt += `Status aap ho chuka pulih ye:\n`;
    txt += `❤️ Health: ${oldHealth} 📈 *${user.rpg.health}*\n`;
    txt += `⚡ Stamina: ${oldStamina} 📈 *${user.rpg.stamina}*\n\n`;
    txt += `Agar susti nunggu rest, aap sakta hai khareedein potion mein \`.shop\` aur type karein \`.use potion\` banayein heal instant ya! 🥤💖`;
  
    db.save();
    await m.reply(txt);
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
