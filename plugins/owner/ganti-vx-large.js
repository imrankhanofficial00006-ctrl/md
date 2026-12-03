// cr: Abdul MD
// owner/badlein-vx-large — ek file: metadata + code feature (gabungan se engine1/plugins/owner/badlein-vx-large.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "vx-large",
  "command": [
    "vx-large",
    "setvxlarge",
    "gantivxlarge"
  ],
  "category": "owner",
  "desc": "Preset: change karein Image vx.jpg, aur vx-v7 tak vx-v11.jpg sekaligus",
  "usage": ".vx-large (reply/send karein Image ya URL)",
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
module.exports = __hm.plugin("owner/ganti-vx-large", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ganti-vx-large.js'
  const module = { exports: {} }; const exports = module.exports;
  const hsAsset = require("../../lib/ext/src/lib/assets.js")
  const { uploadToCatbox } = require("../../lib/ext/src/lib/uploader.js")
  
  const pluginConfig = {
      name: 'vx-large',
      alias: ['setvxlarge', 'gantivxlarge'],
      category: 'owner',
      description: 'Preset: Badlein tasveer vx.jpg, aur vx-v7 tak vx-v11.jpg sekaligus',
      usage: '.vx-large (reply/bhejein tasveer ya URL)',
      example: '.vx-large',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  // Aset ye abhi berupa URL mein config.assets (nahi hai file folder mein assets/)
  const KEYS = ['images/vx', 'images/vx-v7', 'images/vx-v8', 'images/vx-v9', 'images/vx-v11']
  const LABEL = 'vx-large (vx, v7, v8, v9, v11)'
  
  async function handler(m, { sock }) {
      const arg = (m.args && m.args[0] ? String(m.args[0]) : '').trim()
  
      // .vx-large reset → back ke URL default mein config.js
      if (arg.toLowerCase() === 'reset') {
          KEYS.forEach(k => hsAsset.setUrl(k, ''))
          return m.reply(`✅ *ʙᴇʀʜᴀsɪʟ*\n\n> Override URL ke liye ${LABEL} delete kiya gaya, back istemal karein URL mein config.js`)
      }
  
      // .vx-large https://... → set URL seedha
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
