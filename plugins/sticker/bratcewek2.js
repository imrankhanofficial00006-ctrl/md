// cr: Abdul MD
// sticker/bratcewek2 — ek file: metadata + code feature (gabungan se engine1/plugins/sticker/bratcewek2.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "bratcewek2",
  "command": [
    "bratcewek2",
    "cewekbrat2",
    "bratperempuan2",
    "bratgirl2"
  ],
  "category": "sticker",
  "desc": "banayein sticker brat ladki Version 2",
  "usage": ".bratcewek2 <text>",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/sticker").split('\\').join('/')
module.exports = __hm.plugin("sticker/bratcewek2", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/bratcewek2.js'
  const module = { exports: {} }; const exports = module.exports;
  const axios = require('axios')
  const config = require("../../lib/ext/config.js")
  
  const pluginConfig = {
      name: 'bratcewek2',
      alias: ['cewekbrat2', 'bratperempuan2', 'bratgirl2'],
      category: 'sticker',
      description: 'Bana raha sticker brat ladki Version 2',
      usage: '.bratcewek2 <text>',
      example: '.bratcewek2 Hai tamam',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 1,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const text = m.args.join(' ')
  
      if (!text) {
          return m.reply(
              `🖼️ *ʙʀᴀᴛ cᴇᴡᴇᴋ sᴛɪᴄᴋᴇʀ v2*\n\n` +
              `> Text likhein\n\n` +
              `\`Misaal: ${m.prefix}bratcewek2 Hai sab\``
          )
      }
  
      m.react('🕕')
  
      try {
          const url = `https://api.theresav.biz.id/maker/bratcewe?text=${encodeURIComponent(text)}&apikey=${(global.apiKeys && global.apiKeys.theresav) || ''}`
  
          await sock.sendImageAsSticker(
              m.chat,
              url,
              m,
              {
                  packname: config.sticker.packname,
                  author: config.sticker.author
              }
          )
  
          m.react('✅')
      } catch (error) {
          console.error(error)
  
          m.react('❌')
          m.reply(
              `❌ *ᴇʀʀᴏʀ*\n\n` +
              `> ${error.message}`
          )
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})
