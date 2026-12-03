// cr: Abdul MD
// owner/capfree — ek file: metadata + code feature (gabungan se engine3/plugins/owner/capfree.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "capfree",
  "command": [
    "capfree",
    "capgratis",
    "setfree"
  ],
  "category": "owner",
  "desc": "Mengecap bohot Feature sekaligus ban gaya Free",
  "usage": ".capfree <nama_fitur1> <nama_fitur2> ...",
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
module.exports = __hm.plugin("owner/capfree", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/capfree.js'
  const __hmExports = {};
  const { getPlugin } = require("../../lib/ext/src/lib/haimiya-plugins.js");
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  
  const config = {
    name: "capfree",
    alias: ["capgratis", "setfree"],
    category: "owner",
    description: "Mengecap bohot feature sekaligus ban gaya Free",
    usage: ".capfree <nama_fitur1> <nama_fitur2> ...",
    example: ".capfree hd jpm warn",
    isOwner: true,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 0,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    if (m.args.length === 0) {
      return m.reply(
        `🆓 *SYSTEM CAP FREE*\n\n` +
        `System ke liye returning status Access bohot feature sekaligus ban gaya Free taur par Public.\n\n` +
        `*PENGGUNAAN:*\n` +
        `- *${m.prefix}capfree <nama_fitur1> <nama_fitur2> ...* — Sakta hai bohot sekaligus\n\n` +
        `*USAGE EXAMPLE:*\n` +
        `- *${m.prefix}capfree hd jpm warn*\n\n` +
        `*PENJELASAN:*\n` +
        `Daalein ek ya zyada naam feature jo chahte hain digratiskan. Pisahkan ke sath spasi.`
      );
    }
  
    await m.react("🕕");
    
    const db = getDatabase();
    const overrides = db.setting("capprem") || {};
    
    let successList = [];
    let failedList = [];
    
    for (const cmd of m.args) {
      const targetCommand = cmd.toLowerCase();
      const plugin = getPlugin(targetCommand);
      if (!plugin) {
        failedList.push(targetCommand);
      } else {
        overrides[plugin.config.name] = false;
        successList.push(plugin.config.name);
      }
    }
    
    db.setting("capprem", overrides);
    await db.save();
  
    await m.react("✅");
    
    let msg = `✅ *STATUS Kamyab Tabdeel kiya gaya*\n\n`;
    if (successList.length > 0) {
      msg += `*Kamyab (FREE 🆓):*\n${successList.map(f => `- ${f}`).join("\n")}\n\n`;
    }
    if (failedList.length > 0) {
      msg += `*Nakaam (Nahi mila):*\n${failedList.map(f => `- ${f}`).join("\n")}\n\n`;
    }
    
    msg += `_Fitur upar (jo kamyab) abhi ho chuka freely diakses sab member._`;
    
    return m.reply(msg.trim());
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => config });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
