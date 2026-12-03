// cr: Abdul MD
// owner/onlygc — ek file: metadata + code feature (gabungan se engine3/plugins/owner/onlygc.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "onlygc",
  "command": [
    "onlygc",
    "onlygroup",
    "grouponly"
  ],
  "category": "owner",
  "desc": "Toggle mode bot sirf Group mein",
  "usage": ".onlygc on/off",
  "owner": true,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/onlygc", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/onlygc.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  
  const pluginConfig = {
    name: "onlygc",
    alias: ["onlygroup", "grouponly"],
    category: "owner",
    description: "Toggle mode bot sirf Group mein",
    usage: ".onlygc on/off",
    example: ".onlygc on",
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const db = getDatabase();
    const option = m.text?.toLowerCase()?.trim();
  
    if (!option) {
      const current = db.setting("onlyGc") || false;
      return m.reply(
        `🏘️ *Only Group*\n\n` +
          `> Status: *${current ? "Active ✅" : "Inactive ❌"}*\n\n` +
          `*PENGGUNAAN:*\n` +
          `> *${m.prefix}onlygc on* — Bot sirf sakta hai diakses Group mein\n` +
          `> *${m.prefix}onlygc off* — Bot sakta hai diakses kahan sirf\n\n` +
          `_Jika on, mode Only Private hoga automatic nonaktif_`
      );
    }
  
    if (option === "on") {
      db.setting("onlyGc", true);
      db.setting("onlyPc", false);
      await m.react("✅");
      return m.reply(
        `🏘️ *Only Group On*\n\n` +
          `> Bot sirf sakta hai diakses Group mein\n` +
          `> Mode Only Private disabled`
      );
    }
  
    if (option === "off") {
      db.setting("onlyGc", false);
      await m.react("❌");
      return m.reply(
        `🏘️ *Only Group Off*\n\n` +
          `> Bot sakta hai diakses kahan sirf`
      );
    }
  
    return m.reply(
      `❌ *Option Nahi Valid*\n\n> Istemal karein *${m.prefix}onlygc on* ya *${m.prefix}onlygc off*`
    );
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
