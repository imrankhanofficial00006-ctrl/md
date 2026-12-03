// cr: Abdul MD
// ai/haimiya-ai — ek file: metadata + code feature (gabungan se engine3/plugins/ai/haimiya-ai.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "abdul-ai",
  "command": [
    "abdul-ai",
    "abdulai",
    "abdulmd"
  ],
  "category": "ai",
  "desc": "Chat ke sath Abdul MD — Assistant bot intelligent",
  "usage": ".abdul-ai <pertanyaan>",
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
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/haimiya-ai", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/haimiya-ai.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { UnlimitedAI } = require("../../lib/ext/src/scraper/unlimitedai.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  
  const pluginConfig = {
    name: "abdul-ai",
    alias: ["abdulai", "Abdul MD"],
    category: "ai",
    description: "Chat ke sath Abdul MD — Assistant bot intelligent",
    usage: ".abdul-ai <sawal>",
    example: ".abdul-ai Kya wo Node.js?",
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
        `🤖 *Abdul MD*\n\n` +
          `> Assistant intelligent Ready helping\n\n` +
          `*PENGGUNAAN:*\n` +
          `> *${m.prefix}Abdul MD <sawal>*\n\n` +
          `*CONTOH:*\n` +
          `> *${m.prefix}Abdul MD Kya wo Node.js?*`
      );
    }
  
    await m.react("🕕");
  
    try {
      const result = await UnlimitedAI(text, "haimiya-ai");
  
      if (!result.status) {
        await m.react("☢");
        return m.reply(`❌ *Abdul MD Error*\n\n> ${result.error || "Failed hasil kar raha hai Response"}`);
      }
  
      await m.react("✅");
      const reply = result.answer;
      await m.reply(reply.length > 4096 ? reply.slice(0, 4096) + "..." : reply);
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
