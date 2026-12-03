// cr: Abdul MD
// group/rpg — ek file: metadata + code feature (gabungan se engine3/plugins/group/rpg.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "rpg",
  "command": [
    "rpg",
    "togglerpg"
  ],
  "category": "group",
  "desc": "Enabling ya disabling Feature RPG Group mein",
  "usage": ".rpg <on/off>",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": true,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/rpg", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/rpg.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  
  const pluginConfig = {
    name: "rpg",
    alias: ["togglerpg"],
    category: "group",
    description: "Enabling ya disabling feature RPG Group mein",
    usage: ".rpg <on/off>",
    example: ".rpg on",
    isOwner: false,
    isPremium: false,
    isGroup: true,
    isPrivate: false,
    isAdmin: true,
    cooldown: 5,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const args = m.text?.trim()?.toLowerCase();
  
    if (args !== "on" && args !== "off") {
      return m.reply(
        `⚔️ *Feature RPG Group*\n\n` +
          `Istemal karein command ye ke liye setting Access member ke feature RPG.\n\n` +
          `• *${m.prefix}rpg on* - Member sakta hai main RPG\n` +
          `• *${m.prefix}rpg off* - Member nahi sakta hai main RPG\n\n` +
          `*Note:* Admin Fixed sakta hai mengakses RPG agarche turned OFF.`,
      );
    }
  
    const db = getDatabase();
    const group = db.getGroup(m.chat) || db.setGroup(m.chat);
  
    const isEnable = args === "on";
  
    if (group.rpg === isEnable) {
      return m.reply(`⚔️ Feature RPG ho chuka *${isEnable ? "ACTIVE" : "INACTIVE"}* Group mein ye.`);
    }
  
    group.rpg = isEnable;
    db.setGroup(m.chat, group);
  
    await m.react("✅");
    return m.reply(
      `✅ Kamyab *${isEnable ? "ENABLING" : "DISABLING"}* feature RPG Group mein ye!\n\n` +
      (isEnable
        ? `Member abhi sakta hai use kar raha hai sab command Menu mein RPG.`
        : `Member nahi hoga sakta hai use kar raha hai command RPG dobara.`),
    );
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
