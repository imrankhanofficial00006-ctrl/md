// cr: Abdul MD
// talash/carigrup — ek file: metadata + code feature (gabungan se engine3/plugins/talash/carigrup.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "carigrup",
  "command": [
    "searchgrup",
    "findgrup",
    "grupwa"
  ],
  "category": "search",
  "desc": "search karein Group WhatsApp ki bunyad par keyword",
  "usage": ".carigrup <keyword>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/search").split('\\').join('/')
module.exports = __hm.plugin("search/carigrup", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/carigrup.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const axios = __hmDef(require("axios"));
  
  const pluginConfig = {
    name: "carigrup",
    alias: ["searchgrup", "findgrup", "grupwa"],
    category: "search",
    description: "Talash karein group WhatsApp ki bunyad par keyword",
    usage: ".carigrup <keyword>",
    example: ".carigrup gb isian",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 10,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { sock }) {
    const text = m.args.join(" ");
  
    if (!text) {
      return m.reply(
        `🔍 *ᴄᴀʀɪ ɢʀᴜᴘ ᴡᴀ*\n\n> Daalein keyword talash\n\n\`Misaal: ${m.prefix}carigrup gb isian\``,
      );
    }
  
    m.react("🕕");
  
    try {
      const url = `https://api.cuki.biz.id/api/search/whatsapp-group?apikey=${config.APIkey.cuki}&query=${encodeURIComponent(text)}`;
      const { data } = await axios.get(url, { timeout: 30000 });
  
      if (!data.status || !data.data?.groups?.length) {
        m.react("❌");
        return m.reply(`❌ Nahi mila group ke liye keyword *${text}*`);
      }
  
      const groups = data.data.groups;
      let result =
        `🔍 *ᴄᴀʀɪ ɢʀᴜᴘ ᴡᴀ*\n\n` +
        `📌 Keyword: *${data.data.query}*\n` +
        `📊 Total: *${data.data.total}* group mila\n`;
  
      groups.forEach((g, i) => {
        result +=
          `\n━━━━━━━━━━━━━━━\n` +
          `*${i + 1}. ${g.title}*\n` +
          `📅 ${g.date}\n` +
          `🏷️ ${g.category}\n` +
          `📝 ${g.description ? g.description.slice(0, 150) + (g.description.length > 150 ? "..." : "") : "-"}\n` +
          `🔗 ${g.group_link}`;
      });
  
      m.react("✅");
      await m.reply(result);
    } catch (error) {
      console.log(error);
      m.react("☢");
      m.reply(te(m.prefix, m.command, m.pushName));
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
