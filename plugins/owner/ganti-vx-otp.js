// cr: Abdul MD
// owner/badlein-vx-otp — ek file: metadata + code feature (gabungan se engine1/plugins/owner/badlein-vx-otp.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "ganti-vx-otp.jpg",
  "command": [
    "ganti-vx-otp.jpg",
    "gantivxotp",
    "setvxotp"
  ],
  "category": "owner",
  "desc": "change karein Image vx-otp.jpg",
  "usage": ".ganti-vx-otp.jpg (reply/send karein Image ya URL)",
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
module.exports = __hm.plugin("owner/ganti-vx-otp", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ganti-vx-otp.js'
  const module = { exports: {} }; const exports = module.exports;
  const hsAsset = require("../../lib/ext/src/lib/assets.js")
  const { uploadToCatbox } = require("../../lib/ext/src/lib/uploader.js")
  
  const pluginConfig = {
      name: 'ganti-vx-otp.jpg',
      alias: ['gantivxotp', 'setvxotp'],
      category: 'owner',
      description: 'Badlein tasveer vx-otp.jpg',
      usage: '.badlein-vx-otp.jpg (reply/bhejein tasveer ya URL)',
      example: '.ganti-vx-otp.jpg',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  // Aset ye abhi berupa URL mein config.assets (nahi hai file folder mein assets/)
  const KEYS = ['images/vx-otp']
  const LABEL = 'vx-otp.jpg'
  
  async function handler(m, { sock }) {
      const arg = (m.args && m.args[0] ? String(m.args[0]) : '').trim()
  
      // .badlein-vx-otp.jpg reset → back ke URL default mein config.js
      if (arg.toLowerCase() === 'reset') {
          KEYS.forEach(k => hsAsset.setUrl(k, ''))
          return m.reply(`✅ *ʙᴇʀʜᴀsɪʟ*\n\n> Override URL ke liye ${LABEL} delete kiya gaya, back istemal karein URL mein config.js`)
      }
  
      // .badlein-vx-otp.jpg https://... → set URL seedha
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
