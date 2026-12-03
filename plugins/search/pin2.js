// cr: Abdul MD
// talash/pin2 — ek file: metadata + code feature (gabungan se engine3/plugins/talash/pin2.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "pin2",
  "command": ["pinterest2"],
  "category": "search",
  "desc": "search karein ek Image random mein Pinterest ke sath Button next",
  "usage": ".pin2 <query>",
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
module.exports = __hm.plugin("search/pin2", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/pin2.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const { f } = require("../../lib/ext/src/lib/haimiya-http.js");
  
  const pluginConfig = {
    name: "pin2",
    alias: ["pinterest2"],
    category: "search",
    description: "Talash karein ek tasveer random mein Pinterest ke sath Button next",
    usage: ".pin2 <query>",
    example: ".pin2 anime",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const query = m.text?.trim();
  
    if (!query) {
      return m.reply(`❌ Daalein Word key talash.\n\nMisaal: \`${m.prefix}pin2 Cat\``);
    }
  
    await m.react("🕕");
  
    try {
      const data = await f(
        `https://api.cuki.biz.id/api/search/pinterest?apikey=${(global.apiKeys && global.apiKeys.cuki) || ''}&query=${encodeURIComponent(query)}&type=image`
      );
  
      const results = data?.data?.results?.filter(item => item.image_url);
      if (!results || results.length === 0) {
        await m.react("❌");
        return m.reply(`❌ Waduh, talash ke liye *${query}* nahi mila. Koshish karein Word key doosra.`);
      }
  
      const randomItem = results[Math.floor(Math.random() * results.length)];
      const imageUrl = randomItem.image_url;
  
      if (!imageUrl) {
        await m.react("❌");
        return m.reply("⚠️ Tasveer nahi Available.");
      }
  
      await sock.sendButtons(m.chat, {
        image: { url: imageUrl },
        text: `📸 *PINTEREST Talash*\n\n> Talash: *${query}*`,
        footer: "Click karein Button neeche ke liye tasveer doosra 👇",
        buttons: [
          { displayText: "🔁 Next", id: `${m.prefix}pin2 ${query}` },
        ],
      }, { quoted: m });
  
      await m.react("✅");
  
    } catch (error) {
      console.error("[PIN2 Talash]", error.message);
      await m.react("☢");
      m.reply("😔 Nakaam loading talash Pinterest. Server shayad ho raha bermasalah.");
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
