// cr: Abdul MD
// maker/tosdmtinggi — ek file: metadata + code feature (gabungan se engine1/plugins/maker/tosdmtinggi.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "tosdmtinggi",
  "command": [
    "tosdmtinggi",
    "tosdm",
    "dmtinggi"
  ],
  "category": "maker",
  "desc": "🎀 Banayein Image Fake DM Ooncha taake temen aap panik~ Hehe! 🤭",
  "usage": ".tosdm (reply/send karein Image)",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 10,
  "energi": 5,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/maker").split('\\').join('/')
module.exports = __hm.plugin("maker/tosdmtinggi", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/tosdmtinggi.js'
  const module = { exports: {} }; const exports = module.exports;
  const config = require("../../lib/ext/config.js")
  const { default: axios } = require('axios')
  const FormData = require('form-data')
  
  const pluginConfig = {
      name: 'tosdmtinggi',
      alias: ['tosdm', 'dmtinggi'],
      category: 'maker',
      description: '🎀 Banayein tasveer Fake DM Ooncha taake temen aap panik~ Hehe! 🤭',
      usage: '.tosdm (reply/bhejein tasveer)',
      example: '.tosdm',
      cooldown: 10,
      energi: 5,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const isImage = m.isImage || (m.quoted && m.quoted.type === 'imageMessage')
  
      if (!isImage) {
          return m.reply(`✨ *Abdul MD Fake DM*\n\n> Reply ya bhejein tasveer ya, senpai~ biar main edit! 🎤`)
      }
  
      m.react('🕕')
  
      try {
          let buffer
          if (m.quoted && m.quoted.isMedia) {
              buffer = await m.quoted.download()
          } else if (m.isMedia) {
              buffer = await m.download()
          }
  
          if (!buffer) throw new Error('Nakaam download tasveer~')
  
          // 🔥 Step 1: Upload ke Catbox
          const form = new FormData()
          form.append('fileToUpload', buffer, 'image.jpg')
          form.append('reqtype', 'fileupload')
  
          const catbox = await axios.post('https://catbox.moe/user/api.php', form, {
              headers: form.getHeaders(),
              timeout: 20000 // Dein waqt intezar karein zyada purana
          }).catch(e => { throw new Error('Catbox dobara error/down ye, Senpai! 😅') })
  
          const imageUrl = catbox.data.trim()
          
          // Check karein kya nateeja upload waqai link
          if (!imageUrl.startsWith('http')) {
              throw new Error('Nakaam dapetin link tasveer se uploader.')
          }
  
          console.log('Link Tasveer:', imageUrl) // Check karein terminal mein/console log aap
  
          // 🔥 Step 2: Shoot ke API Fake DM ke sath Response Type Arraybuffer (Zyada Safe)
          const apiUrl = `https://api-faa.my.id/faa/tosdmtinggi?url=${encodeURIComponent(imageUrl)}`
          
          const response = await axios.get(apiUrl, { 
              responseType: 'arraybuffer',
              headers: {
                  'User-Agent': 'Mozilla/5.0'
              }
          }).catch(e => {
              throw new Error(`API FAA Error 500 (Shayad dobara maintenance, Senpai~ 😅)`)
          })
  
          if (!response.data) throw new Error('Nateeja API khali!')
  
          await sock.sendMessage(m.chat, {
              image: Buffer.from(response.data),
              caption: `✨ *Abdul MD Fake DM*\n\n> Tadaaa~! Ye dia hasilnya, Senpai! Hehe~ 🤭💖`
          }, { quoted: m })
  
          m.react('✨')
  
      } catch (error) {
          console.error('Error Details:', error.message)
          m.react('❌')
          m.reply(`❌ *Abdul MD Error*\n\n> ${error.message}`)
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})
