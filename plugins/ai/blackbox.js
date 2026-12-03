// cr: Abdul MD
// ai/blackbox — ek file: metadata + code feature (gabungan se engine7/plugins/ai/blackbox.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "abdul-blackbox",
  "command": [
    "abdul-blackbox",
    "blackbox",
    "bbox"
  ],
  "category": "ai",
  "desc": "Blackbox AI se Abdul MD, installed ke taur par plugin native Abdul MD",
  "usage": ".blackbox <pertanyaan>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/blackbox", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/blackbox.js'
  const __hmExports = {};
  
  const pluginConfig = {
    name: "abdul-blackbox",
    alias: ["blackbox", "bbox"],
    category: "ai",
    description: "Blackbox AI se Abdul MD, installed ke taur par plugin native Abdul MD",
    usage: ".blackbox <sawal>",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m) {
    const text = m.args.join(" ").trim();
    if (!text) return m.reply(`Misaal: ${m.prefix}blackbox Salam, explain karein JavaScript`);
    m.react?.("⏳");
    try {
      // API riooApi default nahi kabhi dikonfigurasi (config.riooApi khali) -> istemal karein AI Free baghair key
      const { UnlimitedAI } = require("../../lib/ext/src/scraper/unlimitedai.js");
      const res = await UnlimitedAI(text, "haimiya-ai");
      const result = res && (res.answer || res.result);
      if (!res || res.status === false || !result) throw new Error((res && res.error) || "AI nahi returning Result.");
      m.react?.("✅");
      return m.reply(String(result).length > 4096 ? String(result).slice(0, 4090) + "..." : String(result));
    } catch (error) {
      m.react?.("❌");
      return m.reply(`❌ Blackbox nakaam: ${error.message}`);
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
