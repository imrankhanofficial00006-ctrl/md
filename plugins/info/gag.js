// cr: Abdul MD
// info/gag — ek file: metadata + code feature (gabungan se engine3/plugins/info/gag.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "gag",
  "command": [
    "gag",
    "growagarden",
    "gaginfo"
  ],
  "category": "info",
  "desc": "Show kar raha hai Info Stock Grow a Garden",
  "usage": ".gag",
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
module.exports = __hm.plugin("info/gag", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/gag.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  
  const pluginConfig = {
    name: "gag",
    alias: ["growagarden", "gaginfo"],
    category: "info",
    description: "Show kar raha hai maloomat Stock Grow a Garden",
    usage: ".gag",
    example: ".gag",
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
      const res = await axios.get("https://api.nexray.eu.cc/information/growagarden", {
        timeout: 30000,
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
        }
      });
  
      const data = res.data;
      if (!data.status || !data.result) {
        await m.react("❌");
        return m.reply("⚠️ Nakaam fetch kar raha hai maloomat Grow a Garden waqt ye.");
      }
  
      const r = data.result;
  
      const formatStock = (arr, title) => {
        if (!arr || arr.length === 0) return "";
        let txt = `*${title}*\n`;
        arr.forEach(item => {
          txt += `- ${item.name}: ${item.value}\n`;
        });
        return txt + "\n";
      };
  
      let caption = `🌱 *GROW A GARDEN INFO* 🌱\n\n`;
  
      caption += formatStock(r.gearStock, "⚙️ Gear Stock");
      caption += formatStock(r.eggStock, "🥚 Egg Stock");
      caption += formatStock(r.eventStock, "🎟️ Event Stock");
      caption += formatStock(r.cosmeticsStock, "👕 Cosmetics Stock");
      caption += formatStock(r.seedsStock, "🌾 Seeds Stock");
      caption += formatStock(r.merchantsStock, "🏪 Merchants Stock");
  
      if (r.lastSeen && r.lastSeen.length > 0) {
        caption += `*👀 Last Seen*\n`;
        r.lastSeen.slice(0, 5).forEach(item => {
          caption += `- ${item.name}: ${item.seen}\n`;
        });
      }
  
      await m.reply(caption.trim());
      await m.react("✅");
  
    } catch (error) {
      console.error("[GAG Info]", error.message);
      await m.react("☢");
      m.reply("😔 Koi error aa gaya hai waqt fetch kar raha hai data GAG.");
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
