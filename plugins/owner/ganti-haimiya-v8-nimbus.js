// cr: Abdul MD
// owner/badlein-haimiya-v8 — ek file: metadata + code feature (gabungan se engine3/plugins/owner/badlein-haimiya-v8.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "ganti-abdul-v8.jpg",
  "command": [
    "ganti-abdul-v8.jpg",
    "gantiabdulv8",
    "setabdulv8"
  ],
  "category": "owner",
  "desc": "change karein Image Abdul MD-v8.jpg (thumbnail welcome)",
  "usage": ".ganti-abdul-v8.jpg (reply/send karein Image)",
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
module.exports = __hm.plugin("owner/ganti-haimiya-v8", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ganti-haimiya-v8.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const { updateAssetUrl } = require("../../lib/ext/src/lib/haimiya-uploader.js");
  const pluginConfig = {
      name: 'ganti-abdul-v8.jpg',
      alias: ['gantiabdulv8', 'setabdulv8'],
      category: 'owner',
      description: 'Badlein tasveer Abdul MD-v8.jpg (thumbnail welcome)',
      usage: '.badlein-abdul-v8.jpg (reply/bhejein tasveer)',
      example: '.ganti-abdul-welcome.jpg',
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
          return m.reply(`🖼️ *ɢᴀɴᴛɪ Abdul MD-ᴠ8.ᴊᴘɢ*\n\n> Bhejein/reply tasveer ke liye change kar raha hai\n> File: assets/images/haimiya-v9.jpg`)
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
              const newUrl = await updateAssetUrl('haimiya-v8', buffer, 'haimiya-v8.jpg')
              m.reply(`✅ *ʙᴇʀʜᴀsɪʟ*\n\n> Tasveer haimiya-v8.jpg ho chuka change kiya ja sakta hai ke URL naya:\n> ${newUrl}\n> Config ho chuka diupdate taur par realtime!`)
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
