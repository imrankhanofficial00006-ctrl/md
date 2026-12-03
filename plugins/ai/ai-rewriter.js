// cr: Abdul MD
// ai/ai-rewriter — ek file: metadata + code feature (gabungan se engine8/plugins/ai/ai-rewriter.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "ai-rewriter",
  "command": [
    "ai-rewriter",
    "airewriter",
    "rewriteai"
  ],
  "category": "ai",
  "desc": "Likhein repeat Text ke sath tone khaas",
  "usage": ".ai-rewriter <text> | <tone>",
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
module.exports = __hm.plugin("ai/ai-rewriter", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ai-rewriter.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const config = __hmDef(require("../../lib/ext/config.e8.js"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e8.js"));
  const haimiyaApi = __hmDef(require("../../lib/ext/src/lib/haimiya-apimanager.e8.js"));
  
  const pluginConfig = {
    name: "ai-rewriter",
    alias: ["airewriter", "rewriteai"],
    category: "ai",
    description: "Likhein repeat text ke sath tone khaas",
    usage: ".ai-rewriter <text> | <tone>",
    example: ".ai-rewriter Salam sab kuch | professional",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true,
  };
  
  function parseRewriteInput(input) {
    const value = String(input || "").trim();
    if (!value) return { text: "", tone: "professional" };
  
    const parts = value
      .split("|")
      .map((item) => item.trim())
      .filter(Boolean);
    if (parts.length === 0) return { text: "", tone: "professional" };
    if (parts.length === 1) return { text: parts[0], tone: "professional" };
  
    return {
      text: parts[0],
      tone: parts.slice(1).join(" | ") || "professional",
    };
  }
  
  async function handler(m) {
    const parsed = parseRewriteInput(m.text);
  
    if (!parsed.text) {
      return m.reply(
        `✍️ *AI REWRITER*\n\n` +
          `> Likhein repeat text ke sath tone khaas\n\n` +
          `\`Misaal: ${m.prefix}ai-rewriter Salam sab kuch | professional\``,
      );
    }
  
    if (!config.APIkey?.covenant) {
      return m.reply("❌ API key covenant nahi dikonfigurasi!");
    }
  
    m.react("🕕");
  
    try {
      const data = await haimiyaApi.covenant.rewrite(
        {
          text: parsed.text,
          tone: parsed.tone,
        },
        {
          timeout: 30000,
        },
      );
  
      if (!data?.status || !data?.data?.result) {
        throw new Error(data?.message || "Failed rewrite Text");
      }
  
      m.react("✅");
      await m.reply(
        `✍️ *AI REWRITER*\n\n` +
          `> Tone: ${parsed.tone}\n` +
          `> Cost: ${data?.usage?.cost ?? "-"}\n` +
          `> Remaining Credit: ${data?.usage?.remaining ?? "-"}\n\n` +
          `${data.data.result}`,
      );
    } catch (error) {
      m.react("☢");
      const message = error?.response?.data?.message || error?.message;
      if (message) {
        return m.reply(`❌ ${message}`);
      }
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
