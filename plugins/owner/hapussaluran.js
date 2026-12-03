// cr: Abdul MD
// owner/hapussaluran — ek file: metadata + code feature (gabungan se engine1/plugins/owner/hapussaluran.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "hapussaluran",
  "command": [
    "hapussaluran",
    "deletesaluran",
    "deletenewsletter"
  ],
  "category": "owner",
  "desc": "delete karein Channel/newsletter",
  "usage": ".hapussaluran <id_saluran>",
  "owner": true,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/hapussaluran", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/hapussaluran.js'
  const module = { exports: {} }; const exports = module.exports;
  const pluginConfig = {
      name: 'hapussaluran',
      alias: ['deletesaluran', 'deletenewsletter'],
      category: 'owner',
      description: 'Delete karein Channel/newsletter',
      usage: '.hapussaluran <id_saluran>',
      example: '.hapussaluran 120363xxx@newsletter',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const text = m.text?.trim() || ''
      let targetJid = text
  
      if (!targetJid) {
          return m.reply(
              `🗑️ *Abdul MD ᴀɪ ʜᴀᴘᴜs sᴀʟᴜʀᴀɴ*\n\n` +
              `"Channel kahan jo chahte hain delete kiya gaya, Pyaara~?" 🌟\n\n` +
              `> \`${m.prefix}hapussaluran <id_saluran>\`\n\n` +
              `📝 Misaal:\n` +
              `> \`${m.prefix}hapussaluran 120363xxx@newsletter\`\n\n` +
              `⚠️ Channel hoga delete kiya gaya taur par permanen!`
          )
      }
  
      if (!targetJid.endsWith('@newsletter')) {
          targetJid += '@newsletter'
      }
  
      m.react('⭐')
  
      try {
          await sock.newsletterDelete(targetJid)
          await m.react('✅')
          return m.reply(
              `🗑️ *sᴀʟᴜʀᴀɴ ᴅɪʜᴀᴘᴜs*\n\n` +
              `"Oke, salurannya ho chuka main delete karein ya~" 💖\n\n` +
              `> ID: ${targetJid}`
          )
      } catch (err) {
          m.react('💔')
          return m.reply(
              `💔 *ᴇʀʀᴏʀ ᴘᴀɴɢɢᴜɴɢ*\n\n` +
              `"Kyaa~ nakaam ye~" 🎤\n\n` +
              `> Issue: ${err.message}`
          )
      }
  }
  
  module.exports = { config: pluginConfig, handler }
  return module.exports
})
