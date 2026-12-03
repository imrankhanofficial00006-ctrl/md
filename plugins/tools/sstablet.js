// cr: Abdul MD
// tools/sstablet — ek file: metadata + code feature (gabungan se engine7/plugins/tools/sstablet.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "sstablet",
  "command": [
    "sstablet",
    "sstab",
    "sweb"
  ],
  "category": "tools",
  "desc": "Fetch kar raha hai screenshot website Display tablet",
  "usage": ".sstablet <url>",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/sstablet", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/sstablet.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  
  const pluginConfig = {
      name: 'sstablet',
      alias: ['sstablet', 'sstab', 'sweb'],
      category: 'tools',
      description: 'Fetch kar raha hai screenshot website Display tablet',
      usage: '.sstablet <url>',
      example: '.sstablet https://google.com',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 1,
      isEnabled: true
  }
  
  const NEXADEV_APIKEY = 'bebas_isi_apikey_kamu'
  
  async function handler(m, { sock }) {
      let text = m.text?.trim()
      const prefix = m.prefix || '.'
      const command = m.command || 'sstablet'
  
      if (!text) {
          return m.reply(
              `⚠️ *FORMAT Ghalat*\n\n` +
              `> URL daalein website jo chahte hain di-screenshot!\n` +
              `> Misaal: \`${prefix}${command} https://google.com\``
          )
      }
  
      if (!text.startsWith('http://') && !text.startsWith('https://')) {
          text = 'https://' + text
      }
  
      if (m.react) await m.react('🕐')
  
      try {
          const apiUrl = `https://api.nexadev.my.id/api/ss`
          
          // Panggil API NexaDev ke liye lein data/link screenshot
          const { data } = await axios.get(apiUrl, {
              params: {
                  url: text,
                  device: 'tablet',
                  apikey: NEXADEV_APIKEY
              },
              timeout: 20000
          })
  
          // Lein link/URL tasveer se respon JSON API
          let imgUrl = data.result || data.url || data.image || data.data || data
  
          if (typeof imgUrl === 'object') {
              imgUrl = imgUrl.url || imgUrl.result || imgUrl.image
          }
  
          if (!imgUrl || typeof imgUrl !== 'string' || !imgUrl.startsWith('http')) {
              throw new Error(data?.message || 'Failed hasil kar raha hai link Image se API.')
          }
  
          // Download karein tasveer se URL wo ban gaya Buffer jo valid
          const imageResponse = await axios.get(imgUrl, {
              responseType: 'arraybuffer',
              timeout: 15000
          })
  
          const imageBuffer = Buffer.from(imageResponse.data)
  
          await sock.sendMessage(m.chat, {
              image: imageBuffer,
              caption: `🌐 *SCREENSHOT TABLET*\n\n🔗 *URL:* ${text}`
          }, { quoted: m })
  
          if (m.react) await m.react('✅')
  
      } catch (err) {
          console.error('[SS Tablet Error]', err)
          if (m.react) await m.react('❌')
          m.reply(`❌ Nakaam fetch kar raha hai screenshot website.\n\n*Paigham Error:* ${err.message}`)
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
