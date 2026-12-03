// cr: Abdul MD
// image/uhdpaper — satu file: metadata + kode feature (gabungan se engine7/plugins/image/uhdpaper.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "uhdpaper",
  "command": [
    "uhdpaper"
  ],
  "category": "image",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/image").split('\\').join('/')
module.exports = __hm.plugin("image/uhdpaper", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/uhdpaper.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmNs = (m) => (m && m.__esModule ? m : (m !== null && (typeof m === 'object' || typeof m === 'function') ? Object.assign(Object.create(null), m, { default: m }) : { default: m }));
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  const axios = __hmDef(require("axios"));
  const cheerio = __hmNs(require("cheerio"));
  
  async function UhdpaperSearch(query) {
    try {
      const response = await axios.get(`https://www.uhdpaper.com/search?q=${encodeURIComponent(query)}&by-date=true&i=0`, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)'
        }
      })
      const html = response.data
      const $ = cheerio.load(html)
      const results = []
  
      $('article.post-outer-container').each((_, element) => {
        const title = $(element).find('.snippet-title h2').text().trim()
        const imageUrl = $(element).find('.snippet-title img').attr('src')
        const resolution = $(element).find('.wp_box b').text().trim()
        const link = $(element).find('a').attr('href')
  
        if (title && imageUrl && resolution && link) {
          results.push({ title, imageUrl, resolution, link })
        }
      })
  
      return results
    } catch (error) {
      console.error('Error scraping UHDPaper:', error.message)
      return []
    }
  }
  
  const pluginConfig = {
    name: "uhdpaper",
    alias: [],
    category: "image",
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
  
  async function handler(m, { sock, text, prefix, command }) {
      const conn = sock;
      const usedPrefix = prefix || m.prefix || ".";
    if (!text) throw `Misaal:\n${usedPrefix + command} naruto`
  
    let results = await UhdpaperSearch(text)
    if (results.length === 0) throw 'Wallpaper nahi mila!'
  
    let list = results.map((v, i) => `*${i + 1}. ${v.title}*\n📏 *Resolusi:* ${v.resolution}\n🔗 ${v.link}`).join`\n\n`
  
    await conn.sendMessage(m.chat, { text: `*Nateeja Talash UHDPaper: ${text}*\n\n${list}` }, { quoted: m })
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
