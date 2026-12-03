// cr: Abdul MD
// group/automedia — ek file: metadata + code feature (gabungan se engine3/plugins/group/automedia.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "automedia",
  "command": [
    "automedia",
    "automedi"
  ],
  "category": "group",
  "desc": "Toggle auto media - automatic jadikan sticker toh Image/video",
  "usage": ".automedia on/off",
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
module.exports = __hm.plugin("group/automedia", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/automedia.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const pluginConfig = {
      name: 'automedia',
      alias: ['automedi', 'am'],
      category: 'group',
      description: 'Toggle auto media - automatic jadikan sticker toh tasveer/video',
      usage: '.automedia on/off',
      example: '.automedia on',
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
      const current = groupData.automedia ?? false
      const arg = args[0]?.toLowerCase()
      
      if (!arg) {
          const status = current ? '✅ Active' : '❌ Inactive'
          return m.reply(
              `🎬 *ᴀᴜᴛᴏᴍᴇᴅɪᴀ*\n\n` +
              `> Status: ${status}\n\n` +
              `> Istemal karein:\n` +
              `> \`${m.prefix}automedia on\` - on karein\n` +
              `> \`${m.prefix}automedia off\` - off karein\n\n` +
              `> _Otomatis jadikan sticker toh gambar_\n` +
              `> Video nahi toh bang`
          )
      }
      
      if (arg === 'on' || arg === '1' || arg === 'aktif') {
          if (current) {
              return m.reply(`🎬 *ᴀᴜᴛᴏᴍᴇᴅɪᴀ*\n\n> Pehle se on hai!`)
          }
          db.setGroup(m.chat, { automedia: true })
          await db.save()
          return m.reply(`🎬 *ᴀᴜᴛᴏᴍᴇᴅɪᴀ*\n\n> ✅ Kamyabi se on ho gaya!\n> Sticker hoga automatic toh tasveer/video`)
      }
      
      if (arg === 'off' || arg === '0' || arg === 'nonaktif') {
          if (!current) {
              return m.reply(`🎬 *ᴀᴜᴛᴏᴍᴇᴅɪᴀ*\n\n> Pehle se off hai!`)
          }
          db.setGroup(m.chat, { automedia: false })
          await db.save()
          return m.reply(`🎬 *ᴀᴜᴛᴏᴍᴇᴅɪᴀ*\n\n> ❌ Kamyabi se off ho gaya!`)
      }
      
      return m.reply(`❌ Istemal karein: \`${m.prefix}automedia on/off\``)
  }
  
  async function autoMediaHandler(m, sock) {
      try {
          if (!m) return false
          if (!m.isGroup) return false
          if (m.isCommand) return false
          if (m.fromMe === true) return false
          
          const db = getDatabase()
          const groupData = db.getGroup(m.chat) || {}
          
          if (!groupData.automedia) return false
          
          const msg = m.message
          if (!msg) return false
          
          const hasSticker = msg.stickerMessage
          if (!hasSticker) return false
          
          if (hasSticker.isAnimated) return false
          
          const buffer = await m.download()
          if (!buffer || buffer.length === 0) return false
          
          await sock.sendMedia(m.chat, buffer, null, m, { 
              type: 'image',
          })
          
          return true
      } catch (err) {
          return false
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "autoMediaHandler", { enumerable: true, get: () => autoMediaHandler });
  return __hmExports
})
