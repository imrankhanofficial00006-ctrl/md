// cr: Abdul MD
// ai/prabowo-ai — ek file: metadata + code feature (gabungan se engine3/plugins/ai/prabowo-ai.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "prabowo-ai",
  "command": [
    "prabowo-ai",
    "prabowoi",
    "prabowo",
    "pakprabowo"
  ],
  "category": "ai",
  "desc": "Chat ke sath Pak Prabowo — Mard Sawit",
  "usage": ".prabowo-ai <pertanyaan>",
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
module.exports = __hm.plugin("ai/prabowo-ai", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/prabowo-ai.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { UnlimitedAI } = require("../../lib/ext/src/scraper/unlimitedai.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  
  const pluginConfig = {
    name: "prabowo-ai",
    alias: ["prabowoi", "prabowo", "pakprabowo"],
    category: "ai",
    description: "Chat ke sath Pak Prabowo — Mard Sawit",
    usage: ".prabowo-ai <sawal>",
    example: ".prabowo-ai Relative, hum zaroori berdaulat!",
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
        `🇮🇩 *Pak Prabowo*\n\n` +
          `> Mard Sawit — President RI\n> Tegas, patriotik, aur karismatik\n\n` +
          `*PENGGUNAAN:*\n` +
          `> *${m.prefix}prabowo-ai <sawal>*\n\n` +
          `*CONTOH:*\n` +
          `> *${m.prefix}prabowo-ai Relative, hum zaroori hai berdaulat!*`
      );
    }
  
    await m.react("🕕");
  
    try {
      const result = await UnlimitedAI(text, "prabowo-ai");
  
      if (!result.status) {
        await m.react("☢");
        return m.reply(`❌ *Prabowo AI Error*\n\n> ${result.error || "Failed hasil kar raha hai Response"}`);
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
