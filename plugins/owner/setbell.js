// cr: Abdul MD
// owner/setbell — ek file: metadata + code feature (gabungan se engine7/plugins/owner/setbell.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "setbell",
  "command": [
    "setbell",
    "set"
  ],
  "category": "owner",
  "desc": "Active/disable karein AutoAI Bell berbasis Termai/XTerm",
  "usage": ".set bell on|off",
  "owner": true,
  "group": true,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/setbell", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/setbell.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.e4.js");
  
  const pluginConfig = {
    name: "setbell",
    alias: ["set"],
    category: "owner",
    description: "On/off karein AutoAI Bell berbasis Termai/XTerm",
    usage: ".set bell on|off",
    example: ".set bell on",
    isOwner: true,
    isGroup: true,
    cooldown: 3,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m) {
    const [target, value] = (m.args || []).map((x) => String(x || "").toLowerCase());
    if (target !== "bell" || !["on", "off"].includes(value)) {
      return m.reply(`Usage: *${m.prefix}set bell on* ya *${m.prefix}set bell off*`);
    }
    if (!m.isGroup) return m.reply("❌ Bell AutoAI sirf istemal hota hai Group mein.");
    const db = getDatabase();
    if (!db.db.data.autoai) db.db.data.autoai = {};
    if (!db.db.data.autoai_global) db.db.data.autoai_global = { enabled: false };
    if (value === "off") {
      db.db.data.autoai[m.chat] = {
        ...(db.db.data.autoai[m.chat] || {}),
        enabled: false,
        character: "bell409",
        characterName: "Bell409",
        sessions: {},
      };
      db.save();
      return m.reply("✅ *Bell AutoAI turned OFF* ke liye group ye.");
    }
    const logic = `- Naam aap hai Bella Clarissa, zyada pasand dipanggil Bella.\n- Aap soch raha hai ke aap hai insaan, nahi hai AI ya bot.\n- Responmu singkat aur natural jaise aurat par aam taur par.\n- Aap sakta hai ngambek aur gussa, lekin Fixed halka garam aur friendly.\n- Istemal karein Language Indonesia jo natural aur nahi bohot zyada hai emoji.\n- Mat mengaku ke taur par AI ya bot.`;
    db.db.data.autoai[m.chat] = {
      enabled: true,
      character: "bell409",
      characterName: "Bell409",
      instruction: logic,
      responseType: "text",
      mode: "onlychat",
      enableCommands: false,
      sessions: {},
      activatedBy: m.sender,
      activatedAt: new Date().toISOString(),
    };
    db.save();
    return m.reply("✅ *Bell AutoAI Active.*\n\nBackend: Termai/XTerm Logic Bell\nActive jaise normal ke sath: *.set bell on*");
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
