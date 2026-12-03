// cr: Abdul MD
// info/harilibur — ek file: metadata + code feature (gabungan se engine3/plugins/info/harilibur.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "harilibur",
  "command": [
    "harilibur",
    "libur",
    "harinasional"
  ],
  "category": "info",
  "desc": "Show kar raha hai Info din Holiday aur din nasional mendatang",
  "usage": ".harilibur",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/info").split('\\').join('/')
module.exports = __hm.plugin("info/harilibur", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/harilibur.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  
  const pluginConfig = {
    name: "harilibur",
    alias: ["libur", "harinasional"],
    category: "info",
    description: "Show kar raha hai maloomat din Holiday aur din nasional mendatang",
    usage: ".harilibur",
    example: ".harilibur",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    await m.react("🕕");
  
    try {
      const res = await axios.get("https://api.nexray.eu.cc/information/hari-libur", {
        timeout: 30000,
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
        }
      });
  
      const data = res.data;
      if (!data.status || !data.result) {
        await m.react("❌");
        return m.reply("⚠️ Nakaam fetch kar raha hai maloomat din Holiday waqt ye.");
      }
  
      const r = data.result;
      let caption = `📅 *Din HOLIDAY & NASIONAL MENDATANG* 📅\n\n`;
  
      if (r.mendatang.hari_libur && r.mendatang.hari_libur.length > 0) {
        caption += `*Din Holiday Mendatang*\n`;
        r.mendatang.hari_libur.slice(0, 5).forEach(item => {
          caption += `- ${item.date}: ${item.event} (${item.daysUntil} din dobara)\n`;
        });
        caption += `\n`;
      }
  
      if (r.mendatang.event_nasional && r.mendatang.event_nasional.length > 0) {
        caption += `*Din Nasional Mendatang*\n`;
        r.mendatang.event_nasional.slice(0, 5).forEach(item => {
          caption += `- ${item.date}: ${item.event} (${item.daysUntil} din dobara)\n`;
        });
      }
  
      await m.reply(caption.trim());
      await m.react("✅");
  
    } catch (error) {
      console.error("[Din Holiday]", error.message);
      await m.react("☢");
      m.reply("😔 Koi error aa gaya hai waqt fetch kar raha hai data din Holiday.");
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
