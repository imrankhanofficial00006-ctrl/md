// cr: Abdul MD
// owner/hapusgrup — ek file: metadata + code feature (gabungan se engine8/plugins/owner/hapusgrup.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "hapusgrup",
  "command": [
    "hapusgrup",
    "deletegrup",
    "delgrup"
  ],
  "category": "owner",
  "desc": "Exit se Group / delete karein Group",
  "usage": ".hapusgrup (andar Group) ya .hapusgrup <jid>",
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
module.exports = __hm.plugin("owner/hapusgrup", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/hapusgrup.js'
  const __hmExports = {};
  const pluginConfig = {
      name: ['hapusgrup', 'deletegrup', 'delgrup'],
      alias: [],
      category: 'owner',
      description: 'Bahir niklein se group / delete karein group',
      usage: '.hapusgrup (di mein group) ya .hapusgrup <jid>',
      example: '.hapusgrup',
      isOwner: true,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      let targetJid = null
  
      if (m.args[0]) {
          targetJid = m.args[0].replace(/[^0-9@.]/g, '')
          if (!targetJid.endsWith('@g.us')) targetJid += '@g.us'
      } else if (m.isGroup) {
          targetJid = m.chat
      }
  
      if (!targetJid || !targetJid.endsWith('@g.us')) {
          return m.reply(
              '🗑️ *ʜᴀᴘᴜs ɢʀᴜᴘ*\n\n' +
              '> `.hapusgrup` (andar Group) — Exit se is Group\n' +
              '> `.hapusgrup <id_grup>` — Exit se Group khaas\n\n' +
              '⚠️ Bot hoga exit se Group, nahi delete kar raha hai Group taur par permanen'
          )
      }
  
      try {
          const metadata = await sock.groupMetadata(targetJid).catch(() => null)
          const groupName = metadata?.subject || targetJid
  
          await sock.groupLeave(targetJid)
          await m.react('✅')
          return m.reply(
              `🗑️ *ʙᴏᴛ ᴋᴇʟᴜᴀʀ ᴅᴀʀɪ ɢʀᴜᴘ*\n\n` +
              `> Group: ${groupName}\n` +
              `> ID: ${targetJid}`
          )
      } catch (err) {
          return m.reply(`❌ Nakaam bahir niklein se group: ${err.message}`)
      }
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
