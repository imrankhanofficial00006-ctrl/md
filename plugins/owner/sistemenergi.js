// cr: Abdul MD
// owner/sistemenergi — ek file: metadata + code feature (gabungan se engine3/plugins/owner/sistemenergi.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "sistemenergi",
  "command": [
    "sistemenergi",
    "sistemlimit",
    "energimode",
    "limitmode"
  ],
  "category": "owner",
  "desc": "Checking, ON kar raha hai, ya OFF kar raha hai System Energy taur par global",
  "usage": ".sistemenergi [on / off]",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 0,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/sistemenergi", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/sistemenergi.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  
  const config = {
    name: "sistemenergi",
    alias: ["sistemlimit", "energimode", "limitmode"],
    category: "owner",
    description: "Checking, ON kar raha hai, ya OFF kar raha hai System taqat taur par global",
    usage: ".sistemenergi [on / off]",
    example: ".sistemenergi on",
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 0,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const mode = m.args[0]?.toLowerCase();
    const db = getDatabase();
    
    const currentStatus = db.setting("Energy") !== undefined ? db.setting("Energy") : true;
    
    if (!mode || (mode !== "on" && mode !== "off")) {
      return m.reply(
        `🎛️ *KONTROL SYSTEM Taqat*\n\n` +
        `Feature kendali bunyadi ke liye ON kar raha hai ya OFF kar raha hai tamam System piece taqat bot taur par global.\n\n` +
        `*STATUS Waqt Ye:*\n` +
        `- Mode: *${currentStatus ? "ACTIVE 🔋" : "INACTIVE (UNLIMITED) ♾️"}*\n\n` +
        `*PENGGUNAAN:*\n` +
        `- *${m.prefix}sistemenergi on* — ON kar raha hai piece taqat\n` +
        `- *${m.prefix}sistemenergi off* — OFF kar raha hai piece taqat (Unlimited mode)\n\n` +
        `*USAGE EXAMPLE:*\n` +
        `- *${m.prefix}sistemenergi on*`
      );
    }
  
    await m.react("🕕");
    
    const isEnabled = mode === "on";
    
    db.setting("Energy", isEnabled);
    await db.save();
  
    await m.react("✅");
    return m.reply(
      `✅ *STATUS SYSTEM Taqat Kamyab Tabdeel kiya gaya*\n\n` +
      `System Taqat abhi ho chuka kamyab mein-*${isEnabled ? "ON KAREIN" : "OFF KAREIN"}*.\n\n` +
      `*Status Terkini:*\n` +
      `- Mode: *${isEnabled ? "ACTIVE 🔋" : "INACTIVE (UNLIMITED) ♾️"}*\n\n` +
      `_Semua Change ho chuka Saved aur hoga foran applied par System bot._`
    );
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => config });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
