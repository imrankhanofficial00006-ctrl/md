// cr: Abdul MD
// economy/nguli — ek file: metadata + code feature (gabungan se engine7/plugins/economy/nguli.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "abdul-nguli",
  "command": [
    "abdul-nguli"
  ],
  "category": "rpg",
  "desc": "Klaim upah nguli +10 limit se Abdul MD",
  "usage": ".nguli",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/economy").split('\\').join('/')
module.exports = __hm.plugin("economy/nguli", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/nguli.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-bridge.js");
  
  const pluginConfig = {
    name: "abdul-nguli",
    alias: ["nguli"],
    category: "rpg",
    description: "Klaim upah nguli +10 limit se Abdul MD",
    usage: ".nguli",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m) {
    const db = getDatabase();
    const user = db.getUser(m.sender) || db.setUser(m.sender, {});
    const now = Date.now();
    const last = Number(user.riooLastNguli || 0);
    const cooldown = 30 * 60 * 1000;
    if (now - last < cooldown) {
      const remain = Math.ceil((cooldown - (now - last)) / 60000);
      return m.reply(`⛏️ Aap ho chuka fetch kar raha hai upah nguli. Koshish karein dobara taqreeban ${remain} minute dobara.`);
    }
    user.limit = Number(user.limit || 0) + 10;
    user.riooLastNguli = now;
    return m.reply("⛏️ *Upah nguli received!*\n\n+10 limit");
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
