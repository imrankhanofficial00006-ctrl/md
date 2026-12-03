// cr: Abdul MD
// owner/badlein-haimiya-mp4 — ek file: metadata + code feature (gabungan se engine3/plugins/owner/badlein-haimiya-mp4.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "ganti-abdul.mp4",
  "command": [
    "ganti-abdul.mp4",
    "gantiabdulvideo",
    "setabdulvideo"
  ],
  "category": "owner",
  "desc": "change karein video Abdul MD.mp4",
  "usage": ".ganti-abdul.mp4 (reply/send karein video)",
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
module.exports = __hm.plugin("owner/ganti-haimiya-mp4", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ganti-haimiya-mp4.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const { updateAssetUrl } = require("../../lib/ext/src/lib/haimiya-uploader.js");
  const pluginConfig = {
      name: 'ganti-abdul.mp4',
      alias: ['gantiabdulvideo', 'setabdulvideo'],
      category: 'owner',
      description: 'Badlein video Abdul MD.mp4',
      usage: '.badlein-abdul.mp4 (reply/bhejein video)',
      example: '.ganti-abdul.mp4',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const isVideo = m.type === 'videoMessage' || (m.quoted && m.quoted.type === 'videoMessage')
      
      if (!isVideo) {
          return m.reply(`🎬 *ɢᴀɴᴛɪ Abdul MD.ᴍᴘ4*\n\n> Bhejein/reply video ke liye change kar raha hai\n> File: assets/video/haimiya.mp4`)
      }
      
      try {
          let buffer
          if (m.quoted && m.quoted.isMedia) {
              buffer = await m.quoted.download()
          } else if (m.isMedia) {
              buffer = await m.download()
          }
          
          if (!buffer) {
              return m.reply(`❌ Nakaam downloading video`)
          }
          
          await m.reply(`⏳ Ho raha mengupload tasveer...`)
          try {
              const newUrl = await updateAssetUrl('haimiya-mp4', buffer, 'Abdul MD.mp4')
              m.reply(`✅ *ʙᴇʀʜᴀsɪʟ*\n\n> File Abdul MD.mp4 ho chuka change kiya ja sakta hai ke URL naya:\n> ${newUrl}\n> Config ho chuka diupdate taur par realtime!`)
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
