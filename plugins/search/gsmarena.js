// cr: Abdul MD
// talash/gsmarena — ek file: metadata + code feature (gabungan se engine3/plugins/talash/gsmarena.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "gsmarena",
  "command": [
    "gsmarena",
    "gsm",
    "phonespec"
  ],
  "category": "search",
  "desc": "search karein spesifikasi HP di GSMArena",
  "usage": ".gsmarena <nama hp>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/search").split('\\').join('/')
module.exports = __hm.plugin("search/gsmarena", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/gsmarena.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const gsmarena = __hmDef(require("gsmarena-api"));
  
  const pluginConfig = {
    name: "gsmarena",
    alias: ["gsm", "phonespec", "spesifikasi"],
    category: "search",
    description: "Talash karein spesifikasi HP di GSMArena",
    usage: ".gsmarena <naam hp>",
    example: ".gsmarena infinix hot 50",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m) {
    const text = m.args.join(" ");
    if (!text) {
      return m.reply(
        `📱 *ɢsᴍᴀʀᴇɴᴀ*\n\n` +
          `> Talash karein spesifikasi HP Complete\n\n` +
          `\`Misaal: ${m.prefix}gsmarena samsung galaxy s25\``,
      );
    }
  
    m.react("🕕");
  
    try {
      const results = await gsmarena.search.search(text);
  
      if (!results || results.length === 0) {
        m.react("❌");
        return m.reply(`📱 HP nahi mila ke liye *${text}*`);
      }
  
      if (results.length === 1) {
        const device = await gsmarena.catalog.getDevice(results[0].id);
        m.react("✅");
        return m.reply(formatDetail(device));
      }
  
      m.react("✅");
      return m.reply(formatList(results, text, m.prefix));
    } catch (error) {
      console.log(error);
      m.react("☢");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  function formatList(results, query, prefix) {
    let txt = `📱 *ʜᴀsɪʟ ᴘᴇɴᴄᴀʀɪᴀɴ*\n`;
    txt += `> *${query}*\n\n`;
  
    results.slice(0, 10).forEach((d, i) => {
      txt += `${i + 1}. 📱 *${d.name}*\n`;
      if (d.description) {
        const desc =
          d.description.length > 80
            ? d.description.slice(0, 80) + "..."
            : d.description;
        txt += `> ${desc}\n`;
      }
    });
  
    txt += `\n> Type karein \`${prefix}gsmarena <naam lengkap>\` ke liye detail`;
    return txt;
  }
  
  function formatDetail(device) {
    let txt = `📱 *${device.name}*\n\n`;
  
    if (device.quickSpec && device.quickSpec.length > 0) {
      txt += `📋 *ʀɪɴɢᴋᴀsᴀɴ:*\n`;
      for (const s of device.quickSpec) {
        txt += `> 🔹 *${s.name}:* ${s.value}\n`;
      }
      txt += "\n";
    }
  
    if (device.detailSpec && device.detailSpec.length > 0) {
      for (const cat of device.detailSpec.slice(0, 8)) {
        txt += `📌 *${cat.category}:*\n`;
        for (const s of cat.specifications.slice(0, 5)) {
          txt += `> • *${s.name}:* ${s.value}\n`;
        }
        txt += "\n";
      }
    }
    return txt;
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
