// cr: Abdul MD
// tools/amverif — ek file: metadata + code feature (gabungan se engine7/plugins/tools/amverif.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "amverif",
  "command": [
    "amverif",
    "ampverif",
    "verifyam",
    "amverify"
  ],
  "category": "tools",
  "desc": "Alias: verifikasi AM (use karein .amprem)",
  "usage": ".amverif → use karein .amprem",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/amverif", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/amverif.js'
  const __hmExports = {};
  /** Digabung ke .amprem */
  const pluginConfig = {
    name: "amverif",
    alias: ["ampverif", "verifyam", "amverify"],
    category: "tools",
    description: "Alias: verifikasi AM (istemal karein .amprem)",
    usage: ".amverif → istemal karein .amprem",
    isOwner: false,
    isPremium: false,
    isEnabled: true,
    cooldown: 5,
  };
  
  async function handler(m, { prefix }) {
    return m.reply(
      `ℹ️ Verifikasi digabung ke *${prefix || "."}amprem*\n` +
        `Reply magic link par Session amprem, ya follow karein instruksi bot.`
    );
  }
  const config = pluginConfig;
  
  const __hmDefault = { config: pluginConfig, handler };
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => config });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
