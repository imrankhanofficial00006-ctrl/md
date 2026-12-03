// cr: Abdul MD
// ai/simi — ek file: metadata + code feature (gabungan se engine3/plugins/ai/simi.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "simi",
  "command": [
    "simi",
    "simisimi"
  ],
  "category": "ai",
  "desc": "Chat karein chill bareng SimiSimi",
  "usage": ".simi <pesan>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 3,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/simi", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/simi.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  
  const pluginConfig = {
    name: "simi",
    alias: ["simisimi"],
    category: "ai",
    description: "Chat karein chill bareng SimiSimi",
    usage: ".simi <paigham>",
    example: ".simi Salam Simi!",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const text = m.args.join(" ") || m.text?.trim();
  
    if (!text) {
      return m.reply("❌ Chahte hain chat karein kya sama Simi?\n\nExample: `.simi Salam Simi!`");
    }
  
    await m.react("🕕");
  
    try {
      const apiUrl = `https://api.nexray.eu.cc/ai/simisimi?text=${encodeURIComponent(text)}`;
      const res = await axios.get(apiUrl, {
        timeout: 15000,
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
        }
      });
  
      const data = res.data;
      if (!data.status || !data.result) {
        await m.react("❌");
        return m.reply("⚠️ Simi dobara ngambek, nahi chahte hain reply karein.");
      }
  
      await m.reply(data.result);
      await m.react("✅");
  
    } catch (error) { globalThis.__haimiyaCatch?.(error);
      console.error("[SimiSimi]", error.message);
      await m.react("☢");
      m.reply("😔 Simi nakaam reply kar raha hai pesanmu.");
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
