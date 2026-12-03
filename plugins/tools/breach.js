// cr: Abdul MD
// tools/breach — ek file: metadata + code feature (gabungan se engine7/plugins/tools/breach.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "breach",
  "command": [
    "breach"
  ],
  "category": "tools",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/breach", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/breach.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmNs = (m) => (m && m.__esModule ? m : (m !== null && (typeof m === 'object' || typeof m === 'function') ? Object.assign(Object.create(null), m, { default: m }) : { default: m }));
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  const axios = __hmDef(require("axios"));
  const cheerio = __hmNs(require("cheerio"));
  
  async function checkDataBreach(email) {
    try {
      const url = 'https://periksadata.com/'
      const formData = new URLSearchParams()
      formData.append('email', email)
  
      const response = await axios.post(url, formData, {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
      })
  
      const $ = cheerio.load(response.data)
      const info = $('.text-center.col-md-6.col-lg-5 > div > h2').text()
  
      if (info === 'WAH SELAMAT!') {
        return []
      }
  
      const breaches = []
      $('div.col-md-6').each((i, element) => {
        try {
          const img = $(element).find('div > div > img').attr('src')
          const title = $(element).find('div.feature__body > h5').text().trim()
          const boldElements = $(element).find('div.feature__body > p > b')
  
          if (boldElements.length >= 3) {
            const date = $(boldElements[0]).text().trim()
            const breachedData = $(boldElements[1]).text().trim()
            const totalBreach = $(boldElements[2]).text().trim()
  
            breaches.push({
              img,
              title,
              date,
              breached_data: breachedData,
              total_breach: totalBreach
            })
          }
        } catch (error) {
          console.error('Error parsing breach data:', error)
        }
      })
  
      return breaches
    } catch (error) {
      console.error('Error checking data breach:', error.message)
      throw error
    }
  }
  
  const pluginConfig = {
    name: "breach",
    alias: [],
    category: "tools",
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
  
  async function handler(m, { sock, args, command }) {
      const conn = sock;
    if (!args[0] || !args[0].includes('@')) {
      return m.reply(`Daalein email jo valid!\nMisaal: .${command} email@domain.com`)
    }
  
    try {
      m.reply('🔍 Ho raha checking data breach...')
  
      const result = await checkDataBreach(args[0])
  
      if (result.length === 0) {
        return m.reply(`✅ Email *${args[0]}* nahi mila mein database kebocoran.`)
      }
  
      let txt = `⚠️ Email *${args[0]}* mila mein ${result.length} kebocoran:\n\n`
      for (let i = 0; i < result.length; i++) {
        const item = result[i]
        txt += `*${i + 1}. ${item.title}*\n📅 Tareekh : ${item.date}\n🗂️ Data    : ${item.breached_data}\n📊 Amount : ${item.total_breach}\n\n`
      }
  
      await conn.reply(m.chat, txt, m)
  
    } catch (e) {
      console.error(e)
      m.reply('❌ Occurred error waqt checking data breach.')
    }
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
