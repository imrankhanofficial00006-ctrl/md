// cr: Abdul MD
// ai/gpt5 — ek file: metadata + code feature (gabungan se engine3/plugins/ai/gpt5.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "gpt5",
  "command": [
    "gpt5",
    "gpt5nano",
    "gpt41"
  ],
  "category": "ai",
  "desc": "Chat ke sath GPT-4.1 Nano via OverChat",
  "usage": ".gpt5 <pertanyaan>",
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
      "gpt5"
    ],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/gpt5", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/gpt5.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { GPT5 } = require("../../lib/ext/src/scraper/gpt5.js");
  const { saluranCtx } = require("../../lib/ext/src/lib/haimiya-context.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  
  const pluginConfig = {
    name: "gpt5",
    alias: ["gpt5nano", "gpt41"],
    category: "ai",
    description: "Chat ke sath GPT-4.1 Nano via OverChat",
    usage: ".gpt5 <sawal>",
    example: ".gpt5 Kya wo quantum computing?",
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
        `🤖 *GPT-4.1 Nano*\n\n` +
          `Ask kya sirf ke AI, baad mein answered istemal karein model GPT-4.1 Nano.\n\n` +
          `*PENGGUNAAN:*\n` +
          `> *${m.prefix}gpt5 <sawal>*\n\n` +
          `*CONTOH:*\n` +
          `> *${m.prefix}gpt5 Kya wo quantum computing?*\n` +
          `> *${m.prefix}gpt5 Banayein Poetry ke bare mein Indonesia*\n\n` +
          `_Jawaban sakta hai agak purana, sabar ya_`,
      );
    }
  
    await m.react("🕕");
  
    try {
      const result = await GPT5(text);
  
      if (!result.status) {
        await m.react("☢");
        return m.reply(
          `❌ *GPT-5 Nakaam*\n\n> ${result.error || "Failed hasil kar raha hai Response"}`,
        );
      }
  
      await m.react("✅");
  
      const reply = `${result.answer}`;
  
      await m.reply(reply.length > 4096 ? reply.slice(0, 4096) + "..." : reply, {
        contextInfo: saluranCtx(),
      });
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
