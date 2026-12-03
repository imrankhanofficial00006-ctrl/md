// cr: Abdul MD
// talash/telegramch — ek file: metadata + code feature (gabungan se engine7/plugins/talash/telegramch.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "tgram",
  "command": [
    "tgram"
  ],
  "category": "search",
  "desc": "Abdul MD Feature",
  "usage": "",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/search").split('\\').join('/')
module.exports = __hm.plugin("search/telegramch", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/telegramch.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmNs = (m) => (m && m.__esModule ? m : (m !== null && (typeof m === 'object' || typeof m === 'function') ? Object.assign(Object.create(null), m, { default: m }) : { default: m }));
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  // Telegram Chanel Talash 
  // Type Plugins ESM 
  
  // Source Scrape : https://whatsapp.com/channel/0029Vb7JOvhEwEjnQgO8Ui3d
  const axios = __hmDef(require("axios"));
  const cheerio = __hmNs(require("cheerio"));
  
  async function getRealTelegramLink(joinUrl) {
    try {
      const { data } = await axios.get(joinUrl, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/113.0.0.0 Safari/537.36"
        }
      })
      const $ = cheerio.load(data)
      const realLink = $('a[href^="tg://resolve"]').attr("href")
      if (realLink) {
        const username = realLink.split("tg://resolve?domain=")[1]
        return `https://t.me/${username}`
      }
    } catch (e) {
      console.error(`Nakaam lein link asli: ${e.message}`)
    }
    return joinUrl
  }
  
  async function searchTelegramChannels(query) {
    try {
      const url = `https://en.tgramsearch.com/search?query=${encodeURIComponent(query)}`
      const { data } = await axios.get(url, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, jaise Gecko) Chrome/113.0.0.0 Safari/537.36"
        }
      })
      const $ = cheerio.load(data)
      const results = []
  
      for (const el of $(".tg-channel-wrapper").toArray()) {
        const name = $(el).find(".tg-channel-link a").text().trim()
        let link = $(el).find(".tg-channel-link a").attr("href")
        const image = $(el).find(".tg-channel-img img").attr("src")
        const members = $(el).find(".tg-user-count").text().trim()
        const description = $(el).find(".tg-channel-description").text().trim()
        const category = $(el).find(".tg-channel-categories a").text().trim()
  
        if (link?.startsWith("/join/")) {
          link = await getRealTelegramLink(`https://en.tgramsearch.com${link}`)
        } else if (link?.startsWith("tg://resolve?domain=")) {
          const username = link.split("tg://resolve?domain=")[1]
          link = `https://t.me/${username}`
        }
  
        results.push({ name, link, image, members, description, category })
      }
  
      return results
    } catch (err) {
      console.error(`Error scraping: ${err.message}`)
      return []
    }
  }
  
  const pluginConfig = {
    name: "tgram",
    alias: [],
    category: "search",
    description: "Abdul MD Feature",
    usage: "",
    example: "",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 1,
    isEnabled: true,
  };
  
  async function handler(m, { text, prefix, command }) {
      const usedPrefix = prefix || m.prefix || ".";
    if (!text) throw `Misaal:\n${usedPrefix + command} anime`
  
    m.reply(`🔍 Talash kiya ja raha hai channel Telegram ke liye Word key: *${text}*...`)
  
    const results = await searchTelegramChannels(text)
    if (!results.length) throw `Koi nateeja nahi mila ke liye Word key: *${text}*`
  
    let output = `📢 Nateeja talash ke liye *${text}*:\n`
    results.slice(0, 10).forEach((item, i) => {
      output += `\n${i + 1}. *${item.name}*\n`
      output += `   👥 ${item.members}\n`
      output += `   🏷️ ${item.category || '-'}\n`
      output += `   📝 ${item.description || '-'}\n`
      output += `   🔗 ${item.link}\n`
    })
  
    m.reply(output)
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
