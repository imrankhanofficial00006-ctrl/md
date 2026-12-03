// cr: Abdul MD
// talash/google — ek file: metadata + code feature (gabungan se engine3/plugins/talash/google.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "google",
  "command": [
    "google",
    "gsearch",
    "googlenews"
  ],
  "category": "search",
  "desc": "search karein News mein Google News",
  "usage": ".google <query>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/search").split('\\').join('/')
module.exports = __hm.plugin("search/google", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/google.js'
  const __hmExports = {};
  const { GoogleSearch } = require("../../lib/ext/src/scraper/google.js");
  
  const pluginConfig = {
    name: "google",
    alias: ["gsearch", "googlenews"],
    category: "search",
    description: "Talash karein News mein Google News",
    usage: ".google <query>",
    example: ".google Earthquake aaj",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 5,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m) {
    const query = m.text?.trim();
  
    if (!query) {
      m.react("❌");
      return m.reply(
        `🔍 *Google News*\n\n` +
          `Talash karein News Latest se Google News.\n\n` +
          `*PENGGUNAAN:*\n` +
          `> *${m.prefix}google <topik>*\n\n` +
          `*CONTOH:*\n` +
          `> *${m.prefix}google Earthquake din ye*\n` +
          `> *${m.prefix}google teknologi Latest*`,
      );
    }
  
    m.react("🕕");
  
    try {
      const result = await GoogleSearch(query);
  
      if (!result.status) {
        m.react("☢");
        return m.reply(`❌ *Google Nakaam*\n\n> ${result.error}`);
      }
  
      const items = result.results.slice(0, 10);
  
      if (items.length === 0) {
        m.react("☢");
        return m.reply(`❌ Nahi nemu nateeja banayein: *${query}*`);
      }
  
      let txt = `🔍 *Google News*\n\n`;
      txt += `> Talash: *${query}*\n\n`;
  
      items.forEach((item) => {
        txt += `*${item.index_node}.* ${item.resource_title}\n`;
        txt += `   ├ 📰 ${item.origin_node}\n`;
        txt += `   ├ 🕐 ${item.temporal_stamp}\n`;
        txt += `   └ 🔗 ${item.resolved_endpoint}\n\n`;
      });
  
      m.reply(txt.trim());
      m.react("✅");
    } catch (e) {
      console.error(e);
      m.react("☢");
      m.reply("❌ Nakaam talash kar raha di Google, koshish karein dobara baad mein");
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
