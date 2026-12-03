// cr: Abdul MD
// group/autosticker — ek file: metadata + code feature (gabungan se engine3/plugins/group/autosticker.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "autosticker",
  "command": [
    "autosticker",
    "autostiker"
  ],
  "category": "group",
  "desc": "Toggle auto sticker - automatic jadikan Image/video toh sticker",
  "usage": ".autosticker on/off",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": true,
  "botAdmin": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/autosticker", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/autosticker.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const pluginConfig = {
      name: 'autosticker',
      alias: ['autostiker', 'as'],
      category: 'group',
      description: 'Toggle auto sticker - automatic jadikan tasveer/video toh sticker',
      usage: '.autosticker on/off',
      example: '.autosticker on',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      isAdmin: true,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const db = getDatabase()
      const args = m.args || []
      const groupData = db.getGroup(m.chat) || {}
      const current = groupData.autosticker ?? false
      const arg = args[0]?.toLowerCase()
      
      if (!arg) {
          const status = current ? '✅ Active' : '❌ Inactive'
          return m.reply(
              `🖼️ *ᴀᴜᴛᴏsᴛɪᴄᴋᴇʀ*\n\n` +
              `> Status: ${status}\n\n` +
              `> Istemal karein:\n` +
              `> \`${m.prefix}autosticker on\` - on karein\n` +
              `> \`${m.prefix}autosticker off\` - off karein\n\n` +
              `> _Otomatis jadikan tasveer/video toh sticker_`
          )
      }
      
      
      if (arg === 'on' || arg === '1' || arg === 'aktif') {
          if (current) {
              return m.reply(`🖼️ *ᴀᴜᴛᴏsᴛɪᴄᴋᴇʀ*\n\n> Pehle se on hai!`)
          }
          db.setGroup(m.chat, { autosticker: true })
          await db.save()
          return m.reply(`🖼️ *ᴀᴜᴛᴏsᴛɪᴄᴋᴇʀ*\n\n> ✅ Kamyabi se on ho gaya!\n> Tasveer/video hoga automatic toh sticker`)
      }
      
      if (arg === 'off' || arg === '0' || arg === 'nonaktif') {
          if (!current) {
              return m.reply(`🖼️ *ᴀᴜᴛᴏsᴛɪᴄᴋᴇʀ*\n\n> Pehle se off hai!`)
          }
          db.setGroup(m.chat, { autosticker: false })
          await db.save()
          return m.reply(`🖼️ *ᴀᴜᴛᴏsᴛɪᴄᴋᴇʀ*\n\n> ❌ Kamyabi se off ho gaya!`)
      }
      
      return m.reply(`❌ Istemal karein: \`${m.prefix}autosticker on/off\``)
  }
  
  async function autoStickerHandler(m, sock) {
      try {
          if (!m) return false
          if (!m.isGroup) return false
          if (m.isCommand) return false
          if (m.fromMe === true) return false
          
          const db = getDatabase()
          const groupData = db.getGroup(m.chat) || {}
          
          if (!groupData.autosticker) return false
          
          const msg = m.message
          if (!msg) return false
          
          const type = Object.keys(msg)[0]
          const content = msg[type]
  
          const isImage = type === 'imageMessage' || 
                          (type === 'viewOnceMessage' && content?.message?.imageMessage) ||
                          (type === 'viewOnceMessageV2' && content?.message?.imageMessage)
          
          const isVideo = type === 'videoMessage' ||
                          (type === 'viewOnceMessage' && content?.message?.videoMessage) ||
                          (type === 'viewOnceMessageV2' && content?.message?.videoMessage)
          
          if (!isImage && !isVideo) return false
          
          const buffer = await m.download()
          if (!buffer || buffer.length === 0) return false
          
          if (buffer.length > 10 * 1024 * 1024) return false
          
          if (isImage) {
              await sock.sendImageAsSticker(m.chat, buffer, m, {
                  packname: config.sticker?.packname || 'Abdul MD',
                  author: config.sticker?.author || 'Bot'
              })
          } else if (isVideo) {
              const videoMsg = msg.videoMessage || content?.message?.videoMessage
              const duration = videoMsg?.seconds || 0
              if (duration > 10) return false
              
              await sock.sendVideoAsSticker(m.chat, buffer, m, {
                  packname: config.sticker?.packname || 'Abdul MD',
                  author: config.sticker?.author || 'Bot'
              })
          }
          
          return true
      } catch (err) {
          return false
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "autoStickerHandler", { enumerable: true, get: () => autoStickerHandler });
  return __hmExports
})
