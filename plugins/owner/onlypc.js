// cr: Abdul MD
// owner/onlypc — ek file: metadata + code feature (gabungan se engine3/plugins/owner/onlypc.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "onlypc",
  "command": [
    "onlypc",
    "onlyprivate",
    "privateonly"
  ],
  "category": "owner",
  "desc": "Toggle mode bot sirf di private chat",
  "usage": ".onlypc on/off",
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
module.exports = __hm.plugin("owner/onlypc", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/onlypc.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  
  const pluginConfig = {
    name: "onlypc",
    alias: ["onlyprivate", "privateonly"],
    category: "owner",
    description: "Toggle mode bot sirf di private chat",
    usage: ".onlypc on/off",
    example: ".onlypc on",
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
      const current = db.setting("onlyPc") || false;
      return m.reply(
        `💬 *Only Private*\n\n` +
          `> Status: *${current ? "Active ✅" : "Inactive ❌"}*\n\n` +
          `*PENGGUNAAN:*\n` +
          `> *${m.prefix}onlypc on* — Bot sirf sakta hai diakses di private chat\n` +
          `> *${m.prefix}onlypc off* — Bot sakta hai diakses kahan sirf\n\n` +
          `_Jika on, mode Only Group hoga automatic nonaktif_`
      );
    }
  
    if (option === "on") {
      db.setting("onlyPc", true);
      db.setting("onlyGc", false);
      await m.react("✅");
      return m.reply(
        `💬 *Only Private On*\n\n` +
          `> Bot sirf sakta hai diakses di private chat\n` +
          `> Mode Only Group disabled`
      );
    }
  
    if (option === "off") {
      db.setting("onlyPc", false);
      await m.react("❌");
      return m.reply(
        `💬 *Only Private Off*\n\n` +
          `> Bot sakta hai diakses kahan sirf`
      );
    }
  
    return m.reply(
      `❌ *Option Nahi Valid*\n\n> Istemal karein *${m.prefix}onlypc on* ya *${m.prefix}onlypc off*`
    );
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
