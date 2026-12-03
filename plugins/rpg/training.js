// cr: Abdul MD
// rpg/training — ek file: metadata + code feature (gabungan se engine3/plugins/rpg/training.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "training",
  "command": [
    "training",
    "train",
    "latihan",
    "workout"
  ],
  "category": "rpg",
  "desc": "Practice ke liye upgrading stats",
  "usage": ".training <attack/defense/health>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 180,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/rpg").split('\\').join('/')
module.exports = __hm.plugin("rpg/training", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/training.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const { addExpWithLevelCheck } = require("../../lib/ext/src/lib/haimiya-level.js");
  const pluginConfig = {
    name: "training",
    alias: ["train", "latihan", "workout"],
    category: "rpg",
    description: "Practice ke liye upgrading stats",
    usage: ".training <attack/defense/health>",
    example: ".training attack",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 180,
    energi: 1,
    isEnabled: true,
  };
  
  const TRAINING_TYPES = {
    attack: { name: "⚔️ Attack Training", stat: "attack", bonus: [1, 3], exp: 80, staminaCost: 20 },
    defense: { name: "🛡️ Defense Training", stat: "defense", bonus: [1, 2], exp: 70, staminaCost: 15 },
    health: { name: "❤️ Health Training", stat: "health", bonus: [5, 15], exp: 90, staminaCost: 25 },
    speed: { name: "💨 Speed Training", stat: "speed", bonus: [1, 2], exp: 75, staminaCost: 18 },
    luck: { name: "🍀 Luck Training", stat: "luck", bonus: [1, 2], exp: 85, staminaCost: 22 },
  };
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const user = db.getUser(m.sender);
  
    if (!user.rpg) user.rpg = {};
  
    const args = m.args || [];
    const trainType = args[0]?.toLowerCase();
  
    if (!trainType) {
      let txt = `🏋️ *ᴛʀᴀɪɴɪɴɢ sʏsᴛᴇᴍ*\n\n`;
      txt += `> Practice ke liye upgrading stats!\n\n`;
      txt += `*📊 *sᴛᴀᴛs ᴋᴀᴍᴜ:*
  \n`;
      txt += `> ⚔️ Attack: *${user.rpg.attack || 10}*\n`;
      txt += `> 🛡️ Defense: *${user.rpg.defense || 5}*\n`;
      txt += `> ❤️ Health: *${user.rpg.health || 100}*\n`;
      txt += `> 💨 Speed: *${user.rpg.speed || 10}*\n`;
      txt += `> 🍀 Luck: *${user.rpg.luck || 5}*\n`;
      txt += `> ⚡ Stamina: *${user.rpg.stamina ?? 100}*\n`;
      txt += `\n\n`;
      txt += `*🏋️ *ᴛʀᴀɪɴɪɴɢ:*
  \n`;
      for (const [key, train] of Object.entries(TRAINING_TYPES)) {
        txt += `> ${train.name}\n`;
        txt += `> ⚡ Stamina: ${train.staminaCost}\n`;
        txt += `> → \`${m.prefix}training ${key}\`\n> \n`;
      }
      txt += ``;
      return m.reply(txt);
    }
  
    const training = TRAINING_TYPES[trainType];
    if (!training) {
      return m.reply(`❌ Training nahi mila!\n\n> Type karein \`${m.prefix}training\` ke liye dekh raha hai list.`);
    }
  
    user.rpg.stamina = user.rpg.stamina ?? 100;
  
    if (user.rpg.stamina < training.staminaCost) {
      return m.reply(`⚡ *sᴛᴀᴍɪɴᴀ ᴋᴜʀᴀɴɢ*\n\n` + `> Zaroorat hai: ${training.staminaCost}\n` + `> Ke paas hai: ${user.rpg.stamina}\n\n` + `💡 Istemal karein \`${m.prefix}rest\` ya eat Food`);
    }
  
    user.rpg.stamina -= training.staminaCost;
  
    await m.react("🏋️");
    await m.reply(`🏋️ *ʟᴀᴛɪʜᴀɴ ${training.name.toUpperCase()}...*`);
    await new Promise((r) => setTimeout(r, 2500));
  
    const statBonus = Math.floor(Math.random() * (training.bonus[1] - training.bonus[0] + 1)) + training.bonus[0];
    const currentStat = user.rpg[training.stat] || (training.stat === "health" ? 100 : training.stat === "attack" ? 10 : 5);
    user.rpg[training.stat] = currentStat + statBonus;
  
    await addExpWithLevelCheck(sock, m, db, user, training.exp);
    db.save();
  
    await m.react("💪");
    return m.reply(
      `💪 *ᴛʀᴀɪɴɪɴɢ sᴇʟᴇsᴀɪ!*\n\n` +
        `*📊 *ʀᴇsᴜʟᴛ:*
  \n` +
        `> 🏋️ Training: *${training.name}*\n` +
        `> 📈 ${training.stat}: *${currentStat} → ${currentStat + statBonus}* (+${statBonus})\n` +
        `> ⚡ Stamina: *-${training.staminaCost}*\n` +
        `> ✨ EXP: *+${training.exp}*\n` +
        ``,
    );
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
