// cr: Abdul MD
// rpg/Stamina — ek file: metadata + code feature (gabungan se engine3/plugins/rpg/Stamina.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "Stamina",
  "command": [
    "stamina",
    "energy",
    "cekstamina"
  ],
  "category": "rpg",
  "desc": "check karein aur pulihkan Stamina",
  "usage": ".stamina / .stamina fill karein",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/rpg").split('\\').join('/')
module.exports = __hm.plugin("rpg/stamina", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/stamina.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const { sendRpgPreview } = require("../../lib/ext/src/lib/haimiya-context.js");
  const pluginConfig = {
    name: "stamina",
    alias: ["energy", "cekstamina"],
    category: "rpg",
    description: "Check karein aur pulihkan Stamina",
    usage: ".stamina / .stamina fill karein",
    example: ".stamina",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true,
  };
  
  function createStaminaBar(current, max) {
    const filled = Math.round((current / max) * 10);
    const empty = 10 - filled;
    return "█".repeat(filled) + "░".repeat(empty);
  }
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const user = db.getUser(m.sender);
    const args = m.args || [];
  
    if (!user.rpg) user.rpg = {};
    user.rpg.stamina = user.rpg.stamina ?? 100;
    user.rpg.maxStamina = user.rpg.maxStamina || 100;
  
    const subCmd = args[0]?.toLowerCase();
  
    if (subCmd === "isi" || subCmd === "restore" || subCmd === "heal") {
      const potionCost = 5000;
  
      if (user.rpg.stamina >= user.rpg.maxStamina) {
        return m.reply(`⚡ *sᴛᴀᴍɪɴᴀ ᴘᴇɴᴜʜ*\n\n> Stamina aap ho chuka bhara hua!`);
      }
  
      if ((user.koin || 0) < potionCost) {
        return m.reply(`❌ *sᴀʟᴅᴏ ᴛɪᴅᴀᴋ ᴄᴜᴋᴜᴘ*\n\n` + `> Fee: Rp ${potionCost.toLocaleString("id-ID")}\n` + `> Balance: Rp ${(user.koin || 0).toLocaleString("id-ID")}`);
      }
  
      user.koin -= potionCost;
      const restored = user.rpg.maxStamina - user.rpg.stamina;
      user.rpg.stamina = user.rpg.maxStamina;
  
      db.save();
  
      await m.react("⚡");
      return sendRpgPreview(
        sock,
        m.chat,
        `⚡ *sᴛᴀᴍɪɴᴀ ᴅɪɪsɪ*\n\n` +
          `*💊 *ʀᴇsᴛᴏʀᴇ:*
  \n` +
          `> ⚡ Stamina: *+${restored}*\n` +
          `> 💵 Fee: *-Rp ${potionCost.toLocaleString("id-ID")}*\n` +
          `> 📊 Abhi: *${user.rpg.stamina}/${user.rpg.maxStamina}*\n` +
          ``,
        "⚡ STAMINA",
        "Restore",
        { quoted: m },
      );
    }
  
    const staminaBar = createStaminaBar(user.rpg.stamina, user.rpg.maxStamina);
  
    let txt = `⚡ *sᴛᴀᴍɪɴᴀ sᴛᴀᴛᴜs*\n\n`;
    txt += `*📊 *ɪɴꜰᴏ:*
  \n`;
    txt += `> ⚡ Stamina: *${user.rpg.stamina}/${user.rpg.maxStamina}*\n`;
    txt += `> 📊 [${staminaBar}]\n`;
    txt += `\n\n`;
    txt += `> Fill karein Stamina: \`${m.prefix}Stamina fill karein\` (Rp 5.000)\n`;
    txt += `> Stamina pulih automatic har ghanta`;
  
    await sendRpgPreview(sock, m.chat, txt, "⚡ STAMINA", "Status", {
      quoted: m,
    });
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
