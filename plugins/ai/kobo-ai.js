// cr: Abdul MD
// ai/kobo-ai — ek file: metadata + code feature (gabungan se engine3/plugins/ai/kobo-ai.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "kobo-ai",
  "command": [
    "kobo-ai",
    "koboai",
    "kobo"
  ],
  "category": "ai",
  "desc": "Chat ke sath Kobo Kanaeru — VTuber Hololive ID",
  "usage": ".kobo-ai <pertanyaan>",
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
      "unlimitedai"
    ],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/kobo-ai", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/kobo-ai.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { UnlimitedAI } = require("../../lib/ext/src/scraper/unlimitedai.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  
  const pluginConfig = {
    name: "kobo-ai",
    alias: ["koboai", "kobo"],
    category: "ai",
    description: "Chat ke sath Kobo Kanaeru — VTuber Hololive ID",
    usage: ".kobo-ai <sawal>",
    example: ".kobo-ai Kobo dobara kya?",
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
        `🌬️ *Kobo Kanaeru*\n\n` +
          `> VTuber Hololive Indonesia Gen 3\n> Wind Shaman jo cheerfull aur pasand prank!\n\n` +
          `*PENGGUNAAN:*\n` +
          `> *${m.prefix}kobo-ai <sawal>*\n\n` +
          `*CONTOH:*\n` +
          `> *${m.prefix}kobo-ai Kobo dobara kya?*`
      );
    }
  
    await m.react("🕕");
  
    try {
      const result = await UnlimitedAI(text, "kobo-ai");
  
      if (!result.status) {
        await m.react("☢");
        return m.reply(`❌ *Kobo AI Error*\n\n> ${result.error || "Failed hasil kar raha hai Response"}`);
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
