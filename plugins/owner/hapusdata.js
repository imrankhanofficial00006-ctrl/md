// cr: Abdul MD
// owner/hapusdata — ek file: metadata + code feature (gabungan se engine3/plugins/owner/hapusdata.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "hapusdata",
  "command": [
    "hapusdata",
    "resetdata",
    "cleardata",
    "wipedata"
  ],
  "category": "owner",
  "desc": "Reset tamam data database ke default",
  "usage": ".hapusdata",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 30,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/hapusdata", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/hapusdata.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const pluginConfig = {
      name: 'hapusdata',
      alias: ['resetdata', 'cleardata', 'wipedata'],
      category: 'owner',
      description: 'Reset sab data database ke default',
      usage: '.hapusdata',
      example: '.hapusdata',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 30,
      energi: 0,
      isEnabled: true
  }
  
  const pendingReset = new Map()
  
  async function handler(m, { sock }) {
      const args = m.text
  
      if (args === 'ya' || args === 'yes' || args === 'confirm') {
          const pending = pendingReset.get(m.sender)
          if (!pending || Date.now() - pending > 60000) {
              pendingReset.delete(m.sender)
              return m.reply(`❌ Nahi maujood hai Request reset jo on.\n\n> Type karein \`${m.prefix}hapusdata\` pehle`)
          }
  
          pendingReset.delete(m.sender)
          await m.react('🕕')
  
          const db = getDatabase()
          const result = db.resetToDefaults()
  
          await m.react('✅')
  
          await sock.sendMessage(m.chat, {
              text:
                  `🗑️ *ᴅᴀᴛᴀ ᴅɪʀᴇsᴇᴛ*\n\n` +
                  `> 📁 File direset: *${result.resetCount}/${result.total}*\n` +
                  `> 💾 Backup: \`${result.backupFolder}/\`\n\n` +
                  `Sab data ho chuka returned ke default.\n\n` +
                  `> ⚠️ Restart bot ke liye confirm kar raha hai data tersinkronisasi`
          }, { quoted: m })
          return
      }
  
      const db = getDatabase()
      const dbPath = db.dbPath
      const fileMap = [
          { key: 'users', label: '👥 Users' },
          { key: 'groups', label: '👥 Groups' },
          { key: 'settings', label: '⚙️ Settings' },
          { key: 'stats', label: '📊 Stats' },
          { key: 'sewa', label: '🏪 Rent' },
          { key: 'premium', label: '⭐ Premium' },
          { key: 'owner', label: '👑 Owner' },
          { key: 'partner', label: '🤝 Partner' },
      ]
  
      const existing = []
      let totalSize = 0
  
      for (const { key, label } of fileMap) {
          const data = db.db.data[key]
          if (!data) continue
          const entries = Array.isArray(data) ? data.length : Object.keys(data).length
          const size = Buffer.byteLength(JSON.stringify(data))
          totalSize += size
          existing.push({ label, key, entries, size: `${(size / 1024).toFixed(1)} KB` })
      }
  
      if (existing.length === 0) {
          return m.reply(`❌ Koi data nahi mila database jo mila`)
      }
  
      pendingReset.set(m.sender, Date.now())
  
      let txt = `⚠️ *ᴘᴇʀɪɴɢᴀᴛᴀɴ — ʜᴀᴘᴜs ᴅᴀᴛᴀ*\n\n`
      txt += `Action ye hoga delete kar raha *Sab* data neeche diye gaye:\n\n`
  
      for (const { label, entries, size } of existing) {
          txt += `> ${label}: *${entries}* data (${size})\n`
      }
  
      txt += `\n> 📦 Total: *${(totalSize / 1024).toFixed(1)} KB*\n`
      txt += `> 💾 Backup automatic banaya gaya pehle reset\n\n`
      txt += `Type karein \`${m.prefix}hapusdata ya\` mein 60 second ke liye continue kar raha hai.`
  
      await sock.sendMessage(m.chat, {
          text: txt,
          interactiveButtons: [
              {
                  name: 'quick_reply',
                  buttonParamsJson: JSON.stringify({
                      display_text: '✅ Ya, Sab delete karein',
                      id: `${m.prefix}hapusdata ya`
                  })
              },
              {
                  name: 'quick_reply',
                  buttonParamsJson: JSON.stringify({
                      display_text: '❌ Cancel karein',
                      id: `${m.prefix}menu`
                  })
              }
          ]
      }, { quoted: m })
  
      setTimeout(() => { pendingReset.delete(m.sender) }, 60000)
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
