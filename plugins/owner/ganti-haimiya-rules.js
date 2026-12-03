// cr: Abdul MD
// owner/badlein-haimiya-qawaneen — ek file: metadata + code feature (gabungan se engine3/plugins/owner/badlein-haimiya-qawaneen.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "ganti-abdul-rules.jpg",
  "command": [
    "ganti-abdul-rules.jpg",
    "gantirules",
    "setabdulrules"
  ],
  "category": "owner",
  "desc": "change karein Image Abdul MD-rules.jpg (thumbnail rules)",
  "usage": ".ganti-abdul-rules.jpg (reply/send karein Image)",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/change karein-haimiya-rules", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ganti-haimiya-rules.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const { updateAssetUrl } = require("../../lib/ext/src/lib/haimiya-uploader.js");
  const pluginConfig = {
      name: 'ganti-abdul-rules.jpg',
      alias: ['gantirules', 'setabdulrules'],
      category: 'owner',
      description: 'Badlein tasveer Abdul MD-qawaneen.jpg (thumbnail qawaneen)',
      usage: '.badlein-abdul-qawaneen.jpg (reply/bhejein tasveer)',
      example: '.ganti-abdul-rules.jpg',
      isOwner: true,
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
          return m.reply(`🖼️ *ɢᴀɴᴛɪ Abdul MD-ʀᴜʟᴇs.ᴊᴘɢ*\n\n> Bhejein/reply tasveer ke liye change kar raha hai\n> File: assets/images/haimiya-qawaneen.jpg`)
      }
      
      try {
          let buffer
          if (m.quoted && m.quoted.isMedia) {
              buffer = await m.quoted.download()
          } else if (m.isMedia) {
              buffer = await m.download()
          }
          
          if (!buffer) {
              return m.reply(`❌ Nakaam downloading tasveer`)
          }
          
          await m.reply(`⏳ Ho raha mengupload tasveer...`)
          try {
              const newUrl = await updateAssetUrl('haimiya-rules', buffer, 'haimiya-rules.jpg')
              m.reply(`✅ *ʙᴇʀʜᴀsɪʟ*\n\n> Tasveer haimiya-qawaneen.jpg ho chuka change kiya ja sakta hai ke URL naya:\n> ${newUrl}\n> Config ho chuka diupdate taur par realtime!`)
          } catch (e) {
              m.reply(`❌ Nakaam mengupload tasveer: ${e.message}`)
          }
      } catch (error) {
          await m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
