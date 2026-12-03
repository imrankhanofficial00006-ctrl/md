// cr: Abdul MD
// tools/amsend — ek file: metadata + code feature (gabungan se engine7/plugins/tools/amsend.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "amsend",
  "command": [
    "amsend",
    "sendam",
    "amremlink"
  ],
  "category": "tools",
  "desc": "Alias: bhejein link AM (use karein .amprem)",
  "usage": ".amsend <email>  (redirect ke alur .amprem)",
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
module.exports = __hm.plugin("tools/amsend", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/amsend.js'
  const __hmExports = {};
  /** Digabung ke .amprem — alias amsend Fixed Road via amprem */
  const pluginConfig = {
    name: "amsend",
    alias: ["sendam", "amremlink"],
    category: "tools",
    description: "Alias: bhejein link AM (istemal karein .amprem)",
    usage: ".amsend <email>  (redirect ke alur .amprem)",
    example: ".amsend email@gmail.com",
    isOwner: false,
    isPremium: false,
    isEnabled: true,
    cooldown: 5,
  };
  
  async function handler(m, { text, prefix }) {
    return m.reply(
      `ℹ️ *amsend + amverif ho chuka digabung*\n\n` +
        `Istemal karein: *${prefix || "."}amprem ${text || "<email>"}*\n\n` +
        `Alur: bhejein email → reply magic link → auto verif.\n` +
        `Role: free (1x/din) · member+ unlimited`
    );
  }
  const config = pluginConfig;
  
  const __hmDefault = { config: pluginConfig, handler };
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => config });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
