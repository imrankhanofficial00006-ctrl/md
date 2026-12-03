// cr: Abdul MD
// owner/capenergi — ek file: metadata + code feature (gabungan se engine3/plugins/owner/capenergi.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "capenergi",
  "command": [
    "capenergi",
    "setenergi"
  ],
  "category": "owner",
  "desc": "Change piece Energy bohot Feature sekaligus",
  "usage": ".capenergi <nama_fitur1> <nama_fitur2> ... <jumlah>",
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
module.exports = __hm.plugin("owner/capenergi", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/capenergi.js'
  const __hmExports = {};
  const { getPlugin } = require("../../lib/ext/src/lib/haimiya-plugins.js");
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  
  const config = {
    name: "capenergi",
    alias: ["setenergi"],
    category: "owner",
    description: "Change piece taqat bohot feature sekaligus",
    usage: ".capenergi <nama_fitur1> <nama_fitur2> ... <jumlah>",
    example: ".capenergi hd fakedev 5",
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 0,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    if (m.args.length < 2) {
      return m.reply(
        `⚙️ *SYSTEM CAP Taqat*\n\n` +
        `System ke liye change taur par dinamis Amount taqat jo cut ke liye bohot feature sekaligus.\n\n` +
        `*PENGGUNAAN:*\n` +
        `- *${m.prefix}capenergi <nama_fitur1> <nama_fitur2> ... <jumlah>*\n\n` +
        `*USAGE EXAMPLE:*\n` +
        `- *${m.prefix}capenergi hd jpm 5* (Feature HD & JPM cutting 5 taqat)\n` +
        `- *${m.prefix}capenergi hd 0* (Feature HD ban gaya Free taqat)\n\n` +
        `*PENJELASAN:*\n` +
        `1. Daalein ek ya bohot naam feature jo chahte hain tabdeel kiya gaya.\n` +
        `2. Mein akhiran (Word aakhri) zaroori hai berupa Number (Amount piece taqat).`
      );
    }
  
    const rawCost = m.args[m.args.length - 1];
    const cost = parseInt(rawCost);
    
    if (isNaN(cost) || cost < 0) {
      return m.reply(`❌ *Nakaam*\n\nAmount taqat (mein argumen sab se end) zaroori hai berupa number 0 ya zyada.`);
    }
  
    const commands = m.args.slice(0, -1);
  
    await m.react("🕕");
    
    const db = getDatabase();
    const overrides = db.setting("capenergi") || {};
    
    let successList = [];
    let failedList = [];
    
    for (const cmd of commands) {
      const targetCommand = cmd.toLowerCase();
      const plugin = getPlugin(targetCommand);
      if (!plugin) {
        failedList.push(targetCommand);
      } else {
        overrides[plugin.config.name] = cost;
        successList.push(plugin.config.name);
      }
    }
    
    db.setting("capenergi", overrides);
    await db.save();
  
    await m.react("✅");
    
    let msg = `✅ *PIECE Taqat Kamyab Tabdeel kiya gaya*\n\n`;
    if (successList.length > 0) {
      msg += `*Kamyabi se tabdeel ho gaya toh ${cost} Taqat:*\n${successList.map(f => `- ${f}`).join("\n")}\n\n`;
    }
    if (failedList.length > 0) {
      msg += `*Nakaam (Nahi mila):*\n${failedList.map(f => `- ${f}`).join("\n")}\n\n`;
    }
    
    msg += `_Pengaturan Saved ke mein database aur seedha valid hai._`;
    return m.reply(msg.trim());
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => config });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
