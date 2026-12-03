// cr: Abdul MD
// rpg/leveluprpg — ek file: metadata + code feature (gabungan se engine3/plugins/rpg/leveluprpg.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "leveluprpg",
  "command": [
    "leveluprpg",
    "lvluprpg",
    "rpglevelup"
  ],
  "category": "rpg",
  "desc": "Toggle Notification level up RPG",
  "usage": ".leveluprpg <on/off>",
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
module.exports = __hm.plugin("rpg/leveluprpg", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/leveluprpg.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const pluginConfig = {
    name: "leveluprpg",
    alias: ["lvluprpg", "rpglevelup"],
    category: "rpg",
    description: "Toggle Notification level up RPG",
    usage: ".leveluprpg <on/off>",
    example: ".leveluprpg on",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true,
  };
  
  function handler(m, { sock }) {
    const db = getDatabase();
    const user = db.getUser(m.sender);
    const args = m.args || [];
    const sub = args[0]?.toLowerCase();
  
    if (!user.settings) user.settings = {};
  
    if (sub === "on") {
      user.settings.rpgLevelupNotif = true;
      db.save();
      return m.reply(`✅ *ʀᴘɢ ʟᴇᴠᴇʟ ᴜᴘ ɴᴏᴛɪꜰ*\n\n` + `> Status: *ON* ✅\n` + `> Aap hoga received Notification RPG waqt up level!`);
    }
  
    if (sub === "off") {
      user.settings.rpgLevelupNotif = false;
      db.save();
      return m.reply(`❌ *ʀᴘɢ ʟᴇᴠᴇʟ ᴜᴘ ɴᴏᴛɪꜰ*\n\n` + `> Status: *OFF* ❌\n` + `> Notification RPG level up disabled.`);
    }
  
    const status = user.settings.rpgLevelupNotif !== false ? "ON ✅" : "OFF ❌";
    return m.reply(
      `🔔 *ʀᴘɢ ʟᴇᴠᴇʟ ᴜᴘ ɴᴏᴛɪꜰ*\n\n` +
        `> Status waqt ye: *${status}*\n\n` +
        `*📋 *ᴜsᴀɢᴇ:*
  \n` +
        `> > \`.leveluprpg on\` - On karein\n` +
        `> > \`.leveluprpg off\` - Off karein\n` +
        ``,
    );
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
