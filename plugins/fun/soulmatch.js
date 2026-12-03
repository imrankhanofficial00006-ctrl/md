// cr: Abdul MD
// fun/soulmatch — ek file: metadata + code feature (gabungan se engine3/plugins/fun/soulmatch.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "soulmatch",
  "command": [
    "soulmatch"
  ],
  "category": "fun",
  "desc": "check karein kecocokan jiwa ke sath koi shakhs",
  "usage": ".soulmatch nama1|nama2",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 15,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/soulmatch", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/soulmatch.js'
  const __hmExports = {};
  /**
   * Soul Match / Belahan Jiwa - Fun compatibility checker
   * Ported by Abdul MD
   */
  
  const pluginConfig = {
      name: 'soulmatch',
      alias: [],
      category: 'fun',
      description: 'Check karein kecocokan jiwa ke sath koi shakhs',
      usage: '.soulmatch nama1|nama2',
      example: '.soulmatch Raiden|May',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 15,
      energi: 1,
      isEnabled: true
  }
  
  const ELEMENTS = ['Api 🔥', 'Air 💧', 'Soil 🌍', 'Wind 🌪️', 'Lightning ⚡', 'Es ❄️', 'Light ✨', 'Bayangan 🌑']
  const ZODIAC = ['♈ Aries', '♉ Taurus', '♊ Gemini', '♋ Cancer', '♌ Leo', '♍ Virgo', 
                 '♎ Libra', '♏ Scorpio', '♐ Sagittarius', '♑ Capricorn', '♒ Aquarius', '♓ Pisces']
  const SOUL_TYPES = [
      "Pemimpin Yang Berani", "Penyeimbang Bijaksana", "Kreator Ekspresif", "Pembangun Solid", 
      "Petualang Freely", "Pelindung Loyal", "Pemikir Mistis", "Penakluk Strong", "Humanitarian Murni"
  ]
  
  function generateSoulData(name, seed) {
      const nameVal = Array.from(name.toLowerCase()).reduce((a, c) => a + c.charCodeAt(0), 0)
      return {
          element: ELEMENTS[(nameVal + seed) % ELEMENTS.length],
          zodiac: ZODIAC[(nameVal + seed * 2) % ZODIAC.length],
          soulType: SOUL_TYPES[(nameVal + seed * 3) % SOUL_TYPES.length]
      }
  }
  
  function getMatchDescription(score) {
      if (score >= 90) return "💫 Destiny Sejati"
      if (score >= 80) return "✨ Harmoni Sempurna"
      if (score >= 70) return "🌟 Connection Strong"
      if (score >= 60) return "⭐ Potensi Accha"
      if (score >= 50) return "🌙 Zaroorat Struggle"
      return "🌑 Challenge Bhaari"
  }
  
  function getReading(score) {
      if (score >= 80) {
          return "Jiwa aap sab rakhta hai Connection jo bohot istimewa aur langka. Destiny ho chuka merencanakan pertemuan ye."
      } else if (score >= 60) {
          return "Maujood hai chemistry jo strong darmiyan aap sab. Difference aap sab justru menciptakan harmoni."
      } else if (score >= 40) {
          return "Zaroorat hai Time ke liye aapas mein samajh raha hai. Har challenge hoga memperkuat ikatan aap sab."
      }
      return "Difference signifikan mein Energy jiwa. Zaroorat hai bohot adaptasi aur pengertian."
  }
  
  async function handler(m, { sock }) {
      const args = m.args || []
      const text = args.join(' ')
      
      if (!text || !text.includes('|')) {
          return m.reply(
              `💫 *sᴏᴜʟ ᴍᴀᴛᴄʜ*\n\n` +
              `> Check karein kecocokan jiwa 2 shakhs!\n\n` +
              `*Format:*\n` +
              `> \`.soulmatch nama1|nama2\`\n\n` +
              `*Contoh:*\n` +
              `> \`.soulmatch Raiden|May\``
          )
      }
      
      const [nama1, nama2] = text.split('|').map(n => n.trim())
      
      if (!nama1 || !nama2) {
          return m.reply(`❌ Daalein 2 naam ke sath format: \`${m.prefix}soulmatch nama1|nama2\``)
      }
      
      await m.react('🕕')
      
      const seed1 = Date.now() % 100
      const seed2 = (Date.now() + 50) % 100
      const soul1 = generateSoulData(nama1, seed1)
      const soul2 = generateSoulData(nama2, seed2)
      const combined = nama1.toLowerCase() + nama2.toLowerCase()
      const baseScore = Array.from(combined).reduce((a, c) => a + c.charCodeAt(0), 0)
      const compatibility = (baseScore % 51) + 50 
      let txt = `╭═══❯ *💫 SOUL MATCH* ❮═══\n`
      txt += `│\n`
      txt += `│ 👤 *${nama1}*\n`
      txt += `│ ├ 🔮 Soul: ${soul1.soulType}\n`
      txt += `│ ├ 🌟 Element: ${soul1.element}\n`
      txt += `│ └ 🎯 Zodiac: ${soul1.zodiac}\n`
      txt += `│\n`
      txt += `│ 👤 *${nama2}*\n`
      txt += `│ ├ 🔮 Soul: ${soul2.soulType}\n`
      txt += `│ ├ 🌟 Element: ${soul2.element}\n`
      txt += `│ └ 🎯 Zodiac: ${soul2.zodiac}\n`
      txt += `│\n`
      txt += `│ 💕 *COMPATIBILITY*\n`
      txt += `│ ├ 📊 Score: *${compatibility}%*\n`
      txt += `│ └ 🎭 Status: ${getMatchDescription(compatibility)}\n`
      txt += `│\n`
      txt += `│ 🔮 *Reading:*\n`
      txt += `│ ${getReading(compatibility)}\n`
      txt += `│\n`
      txt += `╰════════════════════`
      await m.reply(txt)
      m.react('✅')
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
