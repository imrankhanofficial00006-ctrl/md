// cr: Abdul MD
// canvas/fakeimgios — ek file: metadata + code feature (gabungan se engine1/plugins/canvas/fakeimgios.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "fakeimgios",
  "command": [
    "fakeimgios",
    "imgios"
  ],
  "category": "image",
  "desc": "banayein Image ss ios",
  "usage": ".fakeimgios",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/canvas").split('\\').join('/')
module.exports = __hm.plugin("canvas/fakeimgios", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/fakeimgios.js'
  const module = { exports: {} }; const exports = module.exports;
  const axios = require('axios')
  const config = require("../../lib/ext/config.js")
  const { uploadToTmpFiles } = require("../../lib/ext/src/lib/sea.js")
  
  const pluginConfig = {
      name: 'fakeimgios',
      alias: ['imgios'],
      category: 'image',
      description: 'Bana raha tasveer ss ios',
      usage: '.fakeimgios',
      example: '.fakeimgios',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 1,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
       const isImage = m.isImage || (m.quoted && m.quoted.isImage)
          
          if (!isImage) {
              m.react('❌')
              return m.reply(
                  `📷 *FAKE IMG IOS*\n\n` +
                  `Tolong Reply tasveer nya`
              )
          }
          
          let imageBuffer
          if (m.isImage && m.download) {
              imageBuffer = await m.download()
          } else if (m.quoted && m.quoted.isImage && m.quoted.download) {
              imageBuffer = await m.quoted.download()
          }
          
          if (!imageBuffer) {
              m.react('❌')
              return m.reply(`❌ *Gomen ne~* ✦\n\n> Nahi sakta hai download tasveer~ 🥺`)
          }
      
      m.react('🕕')
      
      try {
          const gmbr = await uploadToTmpFiles(imageBuffer, {
              filename: 'image.jpg',
              contentType: 'image/jpeg'
          })
          await sock.sendMedia(m.chat, `https://kazztzyy.my.id/api/maker/img2ios?image=${encodeURIComponent(gmbr.directUrl)}`, null, m, {
              type: 'image',
          })
          
          m.react('✅')
          
      } catch (error) {
          m.react('❌')
          m.reply(`❌ *Gomen ne~* ✦\n\n> ${error.message}\n\n_Ai ho chuka koshish karein jo Best lekin nakaam bhi... koshish karein dobara baad mein ya~ 🌸_`)
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})
