// cr: Abdul MD
// tools/oval — ek file: metadata + code feature (gabungan se engine1/plugins/tools/oval.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "oval",
  "command": [
    "lonjong",
    "stretch",
    "melar"
  ],
  "category": "tools",
  "desc": "✨ Ai hoga change gambarmu toh ooncha elegan~",
  "usage": ".lonjong (reply Image)",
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
module.exports = __hm.plugin("tools/lonjong", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/lonjong.js'
  const module = { exports: {} }; const exports = module.exports;
  // ✦━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━✦
  // 🌟 Ai Abdul MD - Oval Image Magic
  // ✦━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━✦
  
  const fs = require('fs')
  const path = require('path')
  const Jimp = require('jimp')
  
  const pluginConfig = {
      name: 'lonjong',
      alias: ['stretch', 'melar'],
      category: 'tools',
      description: '✨ Ai hoga change gambarmu toh ooncha elegan~',
      usage: '.lonjong (reply tasveer)',
      example: '.lonjong',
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
  
      // ❌ Nahi maujood hai tasveer
      if (!isImage) {
          return m.reply(
  `🎤 *Ai Abdul MD Stage Notice~*
 
 Hmm~ aap chahte hain Ai sulap kya ye? 💫 
 Koshish karein reply *tasveer* pehle ya~
 
 ✨ Istemal karein:
 > \`.lonjong\`
 
 Baad mein Ai banayein gambarnya toh zyada... *ooncha aur interesting Attention~* ♡`
          )
      }
  
      await m.react('✨')
  
      let buffer
      try {
          if (m.quoted && m.quoted.isMedia) {
              buffer = await m.quoted.download()
          } else if (m.isMedia) {
              buffer = await m.download()
          } else {
              throw new Error('Ai nahi sakta hai dekh raha hai gambarnya...')
          }
      } catch (e) {
          await m.react('❌')
          return m.reply(
  `💔 *Ai thora udas...*
 
 Main nakaam lein gambarnya 😢 
 > ${e.message}`
          )
      }
  
      try {
          const image = await Jimp.read(buffer)
  
          const oldWidth = image.bitmap.width
          const oldHeight = image.bitmap.height
  
          const newHeight = Math.floor(oldHeight * 2)
  
          // ✨ Stretch vertikal
          image.resize(oldWidth, newHeight)
  
          const outBuffer = await image.getBufferAsync(Jimp.MIME_PNG)
  
          const caption =
  `╭━━━〔 🌟 AI TRANSFORMATION 〕━━━╮
 ┃ 🎤 Idol: Ai Abdul MD
 ┃ 📸 Status: *Kamyab~*
 ┃
 ┃ 📏 Ooncha Asli : ${oldHeight}px
 ┃ 📏 Ooncha Naya : ${newHeight}px
 ┃
 ┃ "Dekhein na...? Yahan tak ke tasveer pun
 ┃ sakta hai bersinar mein panggung~"
 ╰━━━━━━━━━━━━━━━━━━━━━━━╯
 
 💖 Mat stop bhejein karya ya~`
  
          await m.react('💖')
  
          await sock.sendMessage(m.chat, {
              image: outBuffer,
              caption
          }, { quoted: m })
  
      } catch (e) {
          console.error(e)
          await m.react('❌')
          return m.reply(
  `💔 *Oops... Ai kar raha hai error*
 
 Lagta hai transformasinya nakaam 😣 
 Koshish karein dobara ya?
 
 > "Idol bhi sakta hai nakaam... lekin Fixed muskurana~"`
          )
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})
