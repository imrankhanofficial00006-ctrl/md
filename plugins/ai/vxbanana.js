// cr: Abdul MD
// ai/vxbanana — ek file: metadata + code feature (gabungan se engine1/plugins/ai/vxbanana.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "vxbanana",
  "command": [
    "vxbanana"
  ],
  "category": "ai",
  "desc": "Edit Image ke sath AI use kar raha hai prompt (nano-banana)",
  "usage": ".vxbanana <prompt>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 30,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/vxbanana", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/vxbanana.js'
  const module = { exports: {} }; const exports = module.exports;
  const { live3d } = require("../../lib/ext/src/scraper/seaart.js")
  
  const pluginConfig = {
      name: 'vxbanana',
      alias: [],
      category: 'ai',
      description: 'Edit tasveer ke sath AI use kar raha hai prompt (nano-banana)',
      usage: '.vxbanana <prompt>',
      example: '.vxbanana make it anime style',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 30,
      energi: 1,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const prompt = m.args.join(' ').trim()
  
      if (!prompt) {
          return m.reply(
              `🍌 *Abdul MD ʙᴀɴᴀɴᴀ sᴜᴘᴇʀ*\n\n` +
              `Haii~ Ai sakta hai help karein edit gambarmu istemal karein AI lho! Dein pata hai Ai chahte hain diapain gambarnya~ 🌸\n\n` +
              `\`Misaal: ${m.prefix}vxbanana make it anime style\`\n\n` +
              `> Reply ya bhejein tasveer ke sath caption ya~ Ai intezar karein! ✨`
          )
      }
  
      const isImage = m.isImage || (m.quoted && m.quoted.isImage)
      if (!isImage) {
          return m.reply(`🍌 *ɴᴀɴᴏ ʙᴀɴᴀɴᴀ*\n\nEhh~ Ai abhi nahi dekhein gambarnya ye!\n> Reply ya bhejein tasveer ke sath caption ya~ 🌸`)
      }
  
      m.react('🕕')
  
      try {
          let mediaBuffer
          if (m.isImage && m.download) {
              mediaBuffer = await m.download()
          } else if (m.quoted && m.quoted.isImage && m.quoted.download) {
              mediaBuffer = await m.quoted.download()
          }
  
          if (!mediaBuffer || !Buffer.isBuffer(mediaBuffer)) {
              m.react('❌')
              return m.reply(`❌ *Ara ara~*\n\n> Ai nakaam ngunduh gambarnya ye... koshish karein bhejein repeat ya~ 🥺`)
          }
  
          const { image: resultBuffer } = await live3d(mediaBuffer, prompt)
  
          await sock.sendMessage(
              m.chat,
              { image: resultBuffer, caption: `✨ *DONE!* ✨\n\n🍌 Gambarnya ho chuka mein-edit sama Banana AI~ Awesome na? ⭐` },
              { quoted: m }
          )
  
          m.react('✅')
  
      } catch (error) {
          m.react('❌')
          console.error('[vxbanana] ERROR:', error)
          m.reply(
              `🍀 *Waduuhh~ Maujood hai jo nahi beres ye!*\n\n` +
              `> ${error?.message || String(error)}\n\n` +
              `💕 Baad mein dobara koshish karein ya~ lekin mat spam pehle, Ai thak gaya ye! ✨`
          )
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})
