// cr: Abdul MD
// ai/deepseek — ek file: metadata + code feature (gabungan se engine3/plugins/ai/deepseek.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "deepseek",
  "command": [
    "deepseek",
    "ds",
    "dsv4",
    "deepthink"
  ],
  "category": "ai",
  "desc": "Chat ke sath DeepSeek V4 (thinking/reasoning)",
  "usage": ".deepseek <pertanyaan>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 2,
  "needs": {
    "apikeys": [],
    "scrapers": [
      "deepseek"
    ],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/deepseek", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/deepseek.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { DeepSeekThinking } = require("../../lib/ext/src/scraper/deepseek.js");
  const { saluranCtx } = require("../../lib/ext/src/lib/haimiya-context.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  
  const pluginConfig = {
    name: "deepseek",
    alias: ["ds", "dsv4", "deepthink"],
    category: "ai",
    description: "Chat ke sath DeepSeek V4 (thinking/reasoning)",
    usage: ".deepseek <sawal>",
    example: ".deepseek Explain karein black hole",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 2,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const text = m.args.join(" ");
    if (!text) {
      return m.reply(
        `🧠 *DeepSeek V4*\n\n` +
          `AI jo sakta hai mikir pehle pehle jawab — cocok banayein sawal jo zaroorat hai penalaran.\n\n` +
          `*PENGGUNAAN:*\n` +
          `> *${m.prefix}deepseek <sawal>*\n\n` +
          `*CONTOH:*\n` +
          `> *${m.prefix}deepseek Explain karein black hole*\n` +
          `> *${m.prefix}deepseek Banayein code sorting algorithm*\n\n` +
          `_Bot hoga mikir pehle, naya jawab — toh agak purana sedikit_`,
      );
    }
  
    await m.react("🕕");
  
    try {
      const result = await DeepSeekThinking(text);
  
      if (!result.success) {
        await m.react("☢");
        return m.reply(`❌ *DeepSeek Nakaam*\n\n> Nakaam hasil kar raha hai Response`);
      }
  
      await m.react("✅");
  
      let reply = ``;
  
      if (result.reasoning) {
        const reasoningPreview =
          result.reasoning.length > 800
            ? result.reasoning.slice(0, 800) + "..."
            : result.reasoning;
        reply += `💭 *Process Soch raha hai:*\n${reasoningPreview.replace(/\n/g, "\n> ")}\n\n`;
      }
  
      if (result.answer) {
        reply += `${result.answer}`;
      }
  
      if (reply.length > 4096) {
        reply = reply.slice(0, 4096) + "\n\n... (cut)";
      }
  
      await m.reply(reply);
    } catch (e) { globalThis.__haimiyaCatch?.(e);
      console.error(e);
      await m.react("☢");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
