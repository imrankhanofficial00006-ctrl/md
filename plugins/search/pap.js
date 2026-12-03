// cr: Abdul MD
// talash/pap — ek file: metadata + code feature (gabungan se engine3/plugins/talash/pap.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "pap",
  "command": [
    "pap",
    "papcewe",
    "papcowo",
    "papfemboy"
  ],
  "category": "search",
  "desc": "Request karein pap cewe, cowo, ya femboy se Pinterest",
  "usage": ".pap <cewe/cowo/femboy>",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/search").split('\\').join('/')
module.exports = __hm.plugin("search/pap", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/pap.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const { f } = require("../../lib/ext/src/lib/haimiya-http.js");
  
  const pluginConfig = {
    name: "pap",
    alias: ["papcewe", "papcowo", "papfemboy"],
    category: "search",
    description: "Request karein pap cewe, cowo, ya femboy se Pinterest",
    usage: ".pap <cewe/cowo/femboy>",
    example: ".pap cewe",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const arg = m.args[0]?.toLowerCase();
    const validTypes = ["cewe", "cowo", "femboy"];
  
    if (!arg || !validTypes.includes(arg)) {
      return m.reply("❌ Select karein galat ek Type pap jo available hai: `cewe`, `cowo`, ya `femboy`.\n\nExample: `.pap cewe`");
    }
  
    await m.react("🕕");
  
    try {
      const query = arg;
      
      const data = await f(
        `https://api.cuki.biz.id/api/search/pinterest?apikey=${(global.apiKeys && global.apiKeys.cuki) || ''}&query=${encodeURIComponent(query)}&type=image`
      );
  
      const results = data?.data?.results?.filter(item => item.image_url);
      if (!results || results.length === 0) {
        await m.react("❌");
        return m.reply(`❌ Waduh, pap ${query} dobara khali ye. Baad mein dobara koshish karein.`);
      }
  
      const randomItem = results[Math.floor(Math.random() * results.length)];
      const imageUrl = randomItem.image_url;
  
      if (!imageUrl) {
        await m.react("❌");
        return m.reply("⚠️ Tasveer nahi Available.");
      }
  
      await sock.sendButtons(m.chat, {
        image: { url: imageUrl },
        text: `📸 *PAP ${arg.toUpperCase()}*`,
        footer: "Chunein menu pap baqi neeche ye 👇",
        buttons: [
          { displayText: "🔁 Next", id: `${m.prefix}pap ${arg}` },
          { displayText: "👧 Cewe", id: `${m.prefix}pap cewe` },
          { displayText: "👦 Cowo", id: `${m.prefix}pap cowo` },
          { displayText: "⚧ Femboy", id: `${m.prefix}pap femboy` },
        ],
      }, { quoted: m });
  
      await m.react("✅");
  
    } catch (error) {
      console.error("[PAP Talash]", error.message);
      await m.react("☢");
      m.reply("😔 Nakaam loading PAP. Server Pinterest shayad ho raha bermasalah.");
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
