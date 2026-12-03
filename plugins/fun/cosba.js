// cr: Abdul MD
// random/cosba — ek file: metadata + code feature (gabungan se engine7/plugins/random/cosba.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "cosba",
  "command": [
    "cosba",
    "cosplayba"
  ],
  "category": "fun",
  "desc": "Random Image cosplay Blue Archive",
  "usage": ".cosba",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/random").split('\\').join('/')
module.exports = __hm.plugin("random/cosba", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/cosba.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.e7.js"));
  
  const pluginConfig = {
    name: "cosba",
    alias: ["cosplayba", "cosba"],
    category: "fun",
    description: "Random tasveer cosplay Blue Archive",
    usage: ".cosba",
    example: ".cosba",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    await m.react("🕕");
    try {
      const res = await axios.get("https://api.ryuu-dev.offc.my.id/random/cosplay-ba", {
        responseType: "arraybuffer",
        timeout: 30000,
      });
      if (!res?.data?.length) throw new Error("API nahi returning tasveer");
      await sock.sendMessage(m.chat, {
        image: Buffer.from(res.data),
        caption: "✅ *Random Blue Archive Cosplay*",
      }, { quoted: m });
      await m.react("✅");
    } catch (e) {
      console.error("[CosBA]", e?.message || e);
      await m.react("❌");
      return m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
