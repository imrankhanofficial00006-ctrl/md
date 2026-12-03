// cr: Abdul MD
// owner/resetstats — ek file: metadata + code feature (gabungan se engine8/plugins/owner/resetstats.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "resetstats",
  "command": [
    "resetstats",
    "resetstat",
    "clearstats"
  ],
  "category": "owner",
  "desc": "Reset Stats Usage command bot",
  "usage": ".resetstats",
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
module.exports = __hm.plugin("owner/resetstats", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/resetstats.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e8.js");
  
  const pluginConfig = {
    name: "resetstats",
    alias: ["resetstat", "clearstats"],
    category: "owner",
    description: "Reset aadad-o-shumar Usage command bot",
    usage: ".resetstats",
    example: ".resetstats",
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m, { sock, db, botConfig }) {
    try {
      
      const cmdStats = db.data.cmdStats || {};
      const totalCmd = Object.keys(cmdStats).length;
      const totalUsage = Object.values(cmdStats).reduce((a, b) => a + b, 0);
  
      db.data.cmdStats = {};
      await db.write();
  
      const text = [
        `✅ *Aadad-o-shumar kamyab direset!*`,
        ``,
        `📊 *Data jo delete kiya gaya:*`,
        `• Command Recorded : *${totalCmd} command*`,
        `• Total Usage : *${totalUsage.toLocaleString()}x*`,
        ``,
        `Stats hoga shuru karein calculated repeat se abhi.`,
      ].join("\n");
  
      await m.reply(text);
    } catch (err) {
      console.error("[resetstats] Error:", err.message);
      await m.reply(`❌ Nakaam mereset aadad-o-shumar: ${err.message}`);
    }
  }
  
  const __hmDefault = {
    config: pluginConfig,
    handler,
  };
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
