// cr: Abdul MD
// group/game — ek file: metadata + code feature (gabungan se engine3/plugins/group/game.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "game",
  "command": [
    "game",
    "togglegame"
  ],
  "category": "group",
  "desc": "Enabling ya disabling Feature game Group mein",
  "usage": ".game <on/off>",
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
module.exports = __hm.plugin("group/game", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/game.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  
  const pluginConfig = {
    name: "game",
    alias: ["togglegame"],
    category: "group",
    description: "Enabling ya disabling feature game Group mein",
    usage: ".game <on/off>",
    example: ".game on",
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
        `🎮 *Feature GAME Group*\n\n` +
          `Istemal karein command ye ke liye setting Access member ke feature game.\n\n` +
          `• *${m.prefix}game on* - Member sakta hai Game khelein\n` +
          `• *${m.prefix}game off* - Member nahi sakta hai Game khelein\n\n` +
          `*Note:* Admin Fixed sakta hai mengakses game agarche turned OFF.`,
      );
    }
  
    const db = getDatabase();
    const group = db.getGroup(m.chat) || db.setGroup(m.chat);
  
    const isEnable = args === "on";
  
    if (group.game === isEnable) {
      return m.reply(`🎮 Feature game ho chuka *${isEnable ? "ACTIVE" : "INACTIVE"}* Group mein ye.`);
    }
  
    group.game = isEnable;
    db.setGroup(m.chat, group);
  
    await m.react("✅");
    return m.reply(
      `✅ Kamyab *${isEnable ? "ENABLING" : "DISABLING"}* feature game Group mein ye!\n\n` +
      (isEnable
        ? `Member abhi sakta hai use kar raha hai sab command Menu mein game.`
        : `Member nahi hoga sakta hai use kar raha hai command game dobara.`),
    );
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
