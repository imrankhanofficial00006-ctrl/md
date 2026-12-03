// cr: Abdul MD
// owner/badlein-vx-jeetne wala — ek file: metadata + code feature (gabungan se engine1/plugins/owner/badlein-vx-jeetne wala.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "ganti-vx-winner.jpg",
  "command": [
    "ganti-vx-winner.jpg",
    "gantivxwinner",
    "setvxwinner"
  ],
  "category": "owner",
  "desc": "change karein Image vx-winner.jpg (thumbnail game winner)",
  "usage": ".ganti-vx-winner.jpg (reply/send karein Image ya URL)",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/ganti-vx-winner", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ganti-vx-winner.js'
  const module = { exports: {} }; const exports = module.exports;
  const hsAsset = require("../../lib/ext/src/lib/assets.js")
  const { uploadToCatbox } = require("../../lib/ext/src/lib/uploader.js")
  
  const pluginConfig = {
      name: 'ganti-vx-winner.jpg',
      alias: ['gantivxwinner', 'setvxwinner'],
      category: 'owner',
      description: 'Badlein tasveer vx-jeetne wala.jpg (thumbnail game jeetne wala)',
      usage: '.badlein-vx-jeetne wala.jpg (reply/bhejein tasveer ya URL)',
      example: '.ganti-vx-winner.jpg',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  // Aset ye abhi berupa URL mein config.assets (nahi hai file folder mein assets/)
  const KEYS = ['images/vx-winner']
  const LABEL = 'vx-winner.jpg'
  
  async function handler(m, { sock }) {
      const arg = (m.args && m.args[0] ? String(m.args[0]) : '').trim()
  
      // .badlein-vx-jeetne wala.jpg reset → back ke URL default mein config.js
      if (arg.toLowerCase() === 'reset') {
          KEYS.forEach(k => hsAsset.setUrl(k, ''))
          return m.reply(`✅ *ʙᴇʀʜᴀsɪʟ*\n\n> Override URL ke liye ${LABEL} delete kiya gaya, back istemal karein URL mein config.js`)
      }
  
      // .badlein-vx-jeetne wala.jpg https://... → set URL seedha
      if (/^https?:\/\//i.test(arg)) {
          KEYS.forEach(k => hsAsset.setUrl(k, arg))
          return m.reply(`✅ *ʙᴇʀʜᴀsɪʟ*\n\n> ${LABEL} abhi istemal karein URL:\n> ${arg}`)
      }
  
      const isMedia = m.isImage || (m.quoted && m.quoted.type === 'imageMessage')
      if (!isMedia) {
          return m.reply(
              `🖼️ *ɢᴀɴᴛɪ ${LABEL.toUpperCase()}*\n\n` +
              `> Bhejein/reply tasveer, ya bhejein link URL seedha\n` +
              `> Key config: ${KEYS.join(', ')}\n` +
              `> Type karein \`reset\` ke liye back ke URL mein config.js`
          )
      }
  
      try {
          await m.react('🕕')
          let buffer
          if (m.quoted && m.quoted.isMedia) {
              buffer = await m.quoted.download()
          } else if (m.isMedia) {
              buffer = await m.download()
          }
  
          if (!buffer) {
              await m.react('❌')
              return m.reply(`❌ *Ara ara~*\n\n> Ai nakaam download gambarnya ye... koshish karein dobara ya~ 🥺`)
          }
  
          // upload ke hosting (Catbox = permanen), phir save karein URL-
          const hostedUrl = await uploadToCatbox(buffer, LABEL)
          KEYS.forEach(k => hsAsset.setUrl(k, hostedUrl))
  
          await m.react('✅')
          m.reply(`✅ *ʙᴇʀʜᴀsɪʟ*\n\n> ${LABEL} ho chuka change kiya ja sakta hai\n> URL: ${hostedUrl}\n> Saved database mein/main/assetUrls.json`)
      } catch (error) {
          await m.react('❌')
          m.reply(`❌ *Gomen ne~* ✦\n\n> ${error.message}\n\n_Ai ho chuka koshish karein jo Best lekin nakaam bhi... koshish karein dobara baad mein ya~ 🌸_`)
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  
  return module.exports
})
