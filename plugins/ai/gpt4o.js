// cr: Abdul MD
// ai/gpt4o — ek file: metadata + code feature (gabungan se engine3/plugins/ai/gpt4o.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "gpt4o",
  "command": ["gpt4"],
  "category": "ai",
  "desc": "Chat ke sath GPT-4o",
  "usage": ".gpt4o <pertanyaan>",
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
module.exports = __hm.plugin("ai/gpt4o", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/gpt4o.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const haimiyaApi = __hmDef(require("../../lib/ext/src/lib/haimiya-apimanager.js"));
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const pluginConfig = {
    name: "gpt4o",
    alias: ["gpt4"],
    category: "ai",
    description: "Chat ke sath GPT-4o",
    usage: ".gpt4o <sawal>",
    example: ".gpt4o Hai kya haal hai?",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const text = m.args.join(" ");
    if (!text) {
      return m.reply(
        `🧠 *ɢᴘᴛ-4ᴏ*\n\n> Daalein sawal\n\n\`Misaal: ${m.prefix}gpt4o Hai kya haal hai?\``,
      );
    }
  
    m.react("🕕");
  
    try {
      const data = `https://api.nexray.eu.cc/ai/gpt-3.5-turbo?text=${encodeURIComponent(text)}`
      const res = await fetch(data)
      const json = await res.json()
      if (!json.status || !json.result) throw new Error("Nakaam hasil kar raha hai response")
      m.react("✅");
      await m.reply(`${json.result}`);
    } catch (error) { globalThis.__haimiyaCatch?.(error);
      console.log(error);
      m.react("☢");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
