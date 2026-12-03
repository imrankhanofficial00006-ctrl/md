// cr: Abdul MD
// anime/waifu_anime — ek file: metadata + code feature (gabungan se engine7/plugins/anime/waifu_anime.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "waifu_anime",
  "command": [
    "anime-waifu",
    "waifu-anime",
    "randomwaifu",
    "waifurandom",
    "waifupic"
  ],
  "category": "anime",
  "desc": "Random Image waifu se berbagai Source",
  "usage": ".waifu",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/anime").split('\\').join('/')
module.exports = __hm.plugin("anime/waifu_anime", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/waifu_anime.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const pluginConfig = {
      name: 'anime-waifu, Waifu-anime',
      alias: ['randomwaifu', 'waifurandom', 'waifupic'],
      category: 'anime',
      description: 'Random tasveer waifu se berbagai Source',
      usage: '.waifu',
      example: '.waifu',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 1,
      isEnabled: true
  }
  
  // Multiple sources ke liye random waifu (taake nahi monoton)
  const WAIFU_SOURCES = [
      'https://api.waifu.pics/sfw/waifu',
      'https://api.waifu.pics/sfw/neko',
      'https://api.waifu.pics/sfw/shinobu',
      'https://api.waifu.pics/sfw/megumin',
      'https://nekos.life/api/v2/img/waifu',
      'https://nekos.life/api/v2/img/neko'
  ]
  
  async function getRandomWaifu() {
      try {
          // Koshish karein se Source pehla
          const randomSource = WAIFU_SOURCES[Math.floor(Math.random() * WAIFU_SOURCES.length)]
          
          if (randomSource.includes('waifu.pics')) {
              const response = await axios.get(randomSource)
              return { url: response.data.url, source: 'waifu.pics' }
          } else if (randomSource.includes('nekos.life')) {
              const response = await axios.get(randomSource)
              return { url: response.data.url, source: 'nekos.life' }
          }
          
          // Fallback ke api izafi
          const fallback = await axios.get('https://api.waifu.im/search?included_tags=waifu&height=>=800')
          if (fallback.data?.images?.[0]?.url) {
              return { url: fallback.data.images[0].url, source: 'waifu.im' }
          }
          
          return null
      } catch (err) {
          console.error('[Waifu] Error:', err.message)
          
          // Fallback aakhri: tasveer waifu se GitHub
          const backupImages = [
              'https://i.pinimg.com/originals/e3/30/66/e33066f3cdbddd7ba3e37d2d576e8b66.jpg',
              'https://i.pinimg.com/originals/9b/2d/65/9b2d652e8f9742d6e6767a5eb3424df6.png',
              'https://i.pinimg.com/originals/ee/c1/d8/eec1d883e44ef0a61d11fc6fe3c6d827.jpg',
              'https://i.pinimg.com/originals/7d/cd/4e/7dcd4eedebe7da3d4e9567ede11439e8.jpg',
              'https://i.pinimg.com/originals/42/ca/20/42ca20ce567b97ac89eec4e7ed79f1e1.png'
          ]
          return { url: backupImages[Math.floor(Math.random() * backupImages.length)], source: 'fallback' }
      }
  }
  
  async function handler(m, { sock }) {
      m.react('💕')
      await m.reply(`⏳ *ᴘʀᴏᴄᴇꜱꜱɪɴɢ...*\n\n💗 *Abdul MD:* Dobara search karein tasveer waifu darling~ thora intezar karein yaa 🦋`)
      
      try {
          const result = await getRandomWaifu()
          
          if (!result || !result.url) {
              throw new Error('Nakaam fetch kar raha hai tasveer waifu')
          }
          
          await sock.sendMessage(m.chat, {
              image: { url: result.url },
              caption: `💕 *ᴡᴀɪꜰᴜ ʀᴀɴᴅᴏᴍ* 💕\n\n` +
                      `╭━━━━━━━━━━━━━━━━━━━━━⬣\n` +
                      `┃ 🖼️ *ꜱᴏᴜʀᴄᴇ*: ${result.source}\n` +
                      `┃ 💗 *ᴡᴀɪꜰᴜ*: Ke liye Darling tercinta~\n` +
                      `┃\n` +
                      `┃ 💗 *Abdul MD:* Ye waifu darling~ mat dekhein jo doosra ya! 😘\n` +
                      `╰━━━━━━━━━━━━━━━━━━━━━⬣`
          }, { quoted: m })
          
          m.react('✅')
          
      } catch (err) {
          console.error('[Waifu] Error:', err)
          m.react('💔')
          return m.reply(
              `💔 *ᴇʀʀᴏʀ*\n\n` +
              `> ${err.message}\n\n` +
              `> Koshish karein dobara ya darling~ 🥺`
          )
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
