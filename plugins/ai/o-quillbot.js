// cr: Abdul MD
// ai/quillbot — ek file: metadata + code feature (gabungan se engine3/plugins/ai/quillbot.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "quilbot",
  "command": [
    "quilbot",
    "quillbot",
    "parafrase"
  ],
  "category": "ai",
  "desc": "AI Quillbot ke liye likh raha hai repeat ya menyempurnakan Sentence",
  "usage": ".quilbot <teks>",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/quillbot", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/quillbot.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  
  const pluginConfig = {
    name: "quilbot",
    alias: ["quillbot", "parafrase"],
    category: "ai",
    description: "AI Quillbot ke liye likh raha hai repeat ya menyempurnakan Sentence",
    usage: ".quilbot <text>",
    example: ".quilbot Main ho raha eat Rice ghar mein",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const text = m.args.join(" ") || m.text?.trim();
  
    if (!text) {
      return m.reply("❌ Meherbani kar ke Text likhein jo chahte hain disempurnakan.\n\nExample: `.quilbot Main ho raha eat Rice ghar mein`");
    }
  
    await m.react("🕕");
  
    try {
      const apiUrl = `https://api.nexray.eu.cc/ai/quillbot?text=${encodeURIComponent(text)}`;
      const res = await axios.get(apiUrl, {
        timeout: 15000,
        headers: {
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
        }
      });
  
      const data = res.data;
      if (!data.status || !data.result) {
        await m.react("❌");
        return m.reply("⚠️ Quillbot nakaam processing text.");
      }
  
      await m.reply(data.result);
      await m.react("✅");
  
    } catch (error) { globalThis.__haimiyaCatch?.(error);
      console.error("[Quillbot]", error.message);
      await m.react("☢");
      m.reply("😔 Koi error aa gaya hai waqt processing text ke Quillbot.");
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
