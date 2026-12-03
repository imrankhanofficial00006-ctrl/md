// cr: Abdul MD
// owner/badlein-haimiya-mp3 — ek file: metadata + code feature (gabungan se engine3/plugins/owner/badlein-haimiya-mp3.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "ganti-abdul.mp3",
  "command": [
    "ganti-abdul.mp3",
    "gantiabdulaudio",
    "setabdulaudio"
  ],
  "category": "owner",
  "desc": "change karein audio Abdul MD.mp3",
  "usage": ".ganti-abdul.mp3 (reply/send karein audio)",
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
module.exports = __hm.plugin("owner/ganti-haimiya-mp3", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ganti-haimiya-mp3.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const { updateAssetUrl } = require("../../lib/ext/src/lib/haimiya-uploader.js");
  const pluginConfig = {
      name: 'ganti-abdul.mp3',
      alias: ['gantiabdulaudio', 'setabdulaudio'],
      category: 'owner',
      description: 'Badlein audio Abdul MD.mp3',
      usage: '.badlein-abdul.mp3 (reply/bhejein audio)',
      example: '.ganti-abdul.mp3',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const isAudio = m.type === 'audioMessage' || (m.quoted && m.quoted.type === 'audioMessage')
      
      if (!isAudio) {
          return m.reply(`🎵 *ɢᴀɴᴛɪ Abdul MD.ᴍᴘ3*\n\n> Bhejein/reply audio ke liye change kar raha hai\n> File: assets/audio/haimiya.mp3`)
      }
      
      try {
          let buffer
          if (m.quoted && m.quoted.isMedia) {
              buffer = await m.quoted.download()
          } else if (m.isMedia) {
              buffer = await m.download()
          }
          
          if (!buffer) {
              return m.reply(`❌ Nakaam downloading audio`)
          }
          
          await m.reply(`⏳ Ho raha mengupload tasveer...`)
          try {
              const newUrl = await updateAssetUrl('haimiya-mp3', buffer, 'Abdul MD.mp3')
              m.reply(`✅ *ʙᴇʀʜᴀsɪʟ*\n\n> File Abdul MD.mp3 ho chuka change kiya ja sakta hai ke URL naya:\n> ${newUrl}\n> Config ho chuka diupdate taur par realtime!`)
          } catch (e) {
              m.reply(`❌ Nakaam mengupload file: ${e.message}`)
          }
      } catch (error) {
          await m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
