// cr: Abdul MD
// tools/gepeng — ek file: metadata + code feature (gabungan se engine1/plugins/tools/gepeng.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "gepeng",
  "command": [
    "gepeng",
    "geoghast",
    "peng"
  ],
  "category": "tools",
  "desc": "Bot automatic menggepengkan Image (compress height)",
  "usage": ".gepeng",
  "owner": false,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/gepeng", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/gepeng.js'
  const module = { exports: {} }; const exports = module.exports;
  const fs = require('fs')
  const path = require('path')
  const Jimp = require('jimp') // make sure karein ho chuka install jimp: npm i jimp
  
  const pluginConfig = {
      name: 'gepeng',
      alias: ['geoghast', 'peng'],
      category: 'tools',
      description: 'Bot automatic menggepengkan tasveer (compress height)',
      usage: '.gepeng',
      example: '.gepeng (reply Image)',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const isImage = m.isImage || (m.quoted && m.quoted.type === 'imageMessage')
      if (!isImage) {
          return m.reply(
  `📌 *Gepeng Image*
  
  > Reply tasveer ke sath command:
  > \`.gepeng\` - Bot hoga change tasveer ban gaya gepeng (height dikompres)
 
 ✨ Powered by Abdul MD Idol ✨`
          )
      }
  
      m.react('🕕') // reaction process ho raha hai
  
      let buffer
      try {
          if (m.quoted && m.quoted.isMedia) {
              buffer = await m.quoted.download()
          } else if (m.isMedia) {
              buffer = await m.download()
          } else {
              throw new Error('Nakaam download tasveer')
          }
      } catch (e) {
          m.react('❌')
          return m.reply(`❌ *Abdul MD Error*\n\n> ${e.message}`)
      }
  
      try {
          const image = await Jimp.read(buffer)
          const newHeight = Math.floor(image.bitmap.height * 0.5) // 50% height
          image.resize(image.bitmap.width, newHeight) // width Fixed, height dikompres
  
          const outBuffer = await image.getBufferAsync(Jimp.MIME_PNG)
  
          const caption =
  `╭━─❖「 🖼️ GEPENG IMAGE 」❖─━╮
  ┃ 📝 Se: ${m.quoted?.filename || 'Image'}
 ┃ 📏 Size asli: ${image.bitmap.width}x${image.bitmap.height}
 ┃ 📏 Size gepeng: ${image.bitmap.width}x${newHeight}
 ╰─❖ Mubarak enjoying nateeja gepeng! ❖─╯
 ✨ Powered by Abdul MD Idol ✨`
  
          m.react('✨')
  
          await sock.sendMessage(m.chat, {
              image: outBuffer,
              caption
          }, { quoted: m })
  
      } catch (e) {
          console.error(e)
          m.react('❌')
          return m.reply(`❌ *Abdul MD Error*\n\n> Process karne mein nakami hui tasveer`)
      }
  }
  
  module.exports = { config: pluginConfig, handler }
  return module.exports
})
