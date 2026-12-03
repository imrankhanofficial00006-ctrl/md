// cr: Abdul MD
// ai/wormgpt — ek file: metadata + code feature (gabungan se engine3/plugins/ai/wormgpt.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "wormgpt",
  "command": [
    "wormgpt",
    "worm"
  ],
  "category": "ai",
  "desc": "Chat ke sath WormGPT (uncensored AI)",
  "usage": ".wormgpt <pertanyaan>",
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
module.exports = __hm.plugin("ai/wormgpt", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/wormgpt.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const axios = __hmDef(require("axios"));
  
  const pluginConfig = {
    name: "wormgpt",
    alias: ["worm"],
    category: "ai",
    description: "Chat ke sath WormGPT (uncensored AI)",
    usage: ".wormgpt <sawal>",
    example: ".wormgpt perkenalkan khud",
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
        `🐛 *ᴡᴏʀᴍ ɢᴘᴛ*\n\n> Daalein sawal\n\n\`Misaal: ${m.prefix}wormgpt perkenalkan khud\``,
      );
    }
  
    m.react("🕕");
  
    try {
      const url = `https://api.cuki.biz.id/api/ai/wormgpt?apikey=${config.APIkey.cuki}&question=${encodeURIComponent(text)}`;
      const { data } = await axios.get(url, { timeout: 30000 });
  
      if (!data.status || !data.data?.response) {
        throw new Error("Nakaam hasil kar raha hai response");
      }
  
      m.react("✅");
      await m.reply(`${data.data.response}`);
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
