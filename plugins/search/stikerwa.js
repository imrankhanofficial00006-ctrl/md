// cr: Abdul MD
// talash/stikerwa — ek file: metadata + code feature (gabungan se engine7/plugins/talash/stikerwa.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "stikerwa",
  "command": [
    "stikerwa",
    "stickerwa",
    "wasearch",
    "wassticker",
    "stkrwa"
  ],
  "category": "search",
  "desc": "search karein sticker WhatsApp",
  "usage": ".stikerwa <query>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 10,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/search").split('\\').join('/')
module.exports = __hm.plugin("search/stikerwa", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/stikerwa.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const pluginConfig = {
      name: 'stikerwa',
      alias: ['stickerwa', 'wasearch', 'wassticker', 'stkrwa'],
      category: 'search',
      description: 'Talash karein sticker WhatsApp',
      usage: '.stikerwa <query>',
      example: '.stikerwa anime',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 1,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const query = m.text?.trim()
      
      if (!query) {
          return m.reply(
              `🖼️ *sᴛɪᴋᴇʀ ᴡᴀ sᴇᴀʀᴄʜ*\n\n` +
              `> Daalein Word key talash\n\n` +
              `> Misaal: \`${m.prefix}stikerwa anime\``
          )
      }
      
      m.react('🔍')
      
      try {
          const apiKey = config.APIkey?.lolhuman
          
          if (!apiKey) {
              throw new Error('API Key nahi mila di config')
          }
          
          const res = await axios.get(`https://api.lolhuman.xyz/api/stickerwa?apikey=${apiKey}&query=${encodeURIComponent(query)}`, {
              timeout: 30000
          })
          
          if (res.data?.status !== 200 || !res.data?.result?.length) {
              throw new Error('Sticker nahi mila')
          }
          
          const packs = res.data.result.slice(0, 3)
          
          let txt = `🖼️ *sᴛɪᴋᴇʀ ᴡᴀ sᴇᴀʀᴄʜ*\n\n`
          txt += `> Query: *${query}*\n`
          txt += `> Mila: *${res.data.result.length}* pack\n`
          txt += `━━━━━━━━━━━━━━━\n\n`
          
          for (const pack of packs) {
              txt += `╭─「 📦 *${pack.title}* 」\n`
              txt += `┃ 👤 Author: *${pack.author || '-'}*\n`
              txt += `┃ 🔗 ${pack.url}\n`
              txt += `╰━━━━━━━━━━━━━━\n\n`
          }
          
          await m.reply(txt.trim())
          
          const selectedPack = packs[0]
          if (selectedPack.stickers && selectedPack.stickers.length > 0) {
              await m.reply(`⏳ Bhej raha ${Math.min(5, selectedPack.stickers.length)} sticker se pack pehla...`)
              
              const stickersToSend = selectedPack.stickers.slice(0, 2)
              
              for (const stickerUrl of stickersToSend) {
                  try {
                      const stickerRes = await axios.get(stickerUrl, {
                          responseType: 'arraybuffer',
                          timeout: 30000
                      })
                      
                      await sock.sendImageAsSticker(m.chat, Buffer.from(stickerRes.data), m, {
                          packname: selectedPack.title || 'Abdul MD',
                          author: selectedPack.author || 'Bot'
                      })
                      
                      await new Promise(r => setTimeout(r, 500))
                  } catch {
                      continue
                  }
              }
          }
          
          m.react('✅')
          
      } catch (error) {
          m.react('❌')
          m.reply(`❌ *ᴇʀʀᴏʀ*\n\n> ${error.message}`)
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
