// cr: Abdul MD
// owner/autoreactsw — ek file: metadata + code feature (gabungan se engine3/plugins/owner/autoreactsw.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "autoreactsw",
  "command": [
    "autoreactsw",
    "autoreaksi",
    "reactsw",
    "autoreactstory"
  ],
  "category": "owner",
  "desc": "Auto react tamam status/story WA",
  "usage": ".autoreactsw on/off [emoji]",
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
module.exports = __hm.plugin("owner/autoreactsw", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/autoreactsw.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  
  const pluginConfig = {
      name: 'autoreactsw',
      alias: ['autoreaksi', 'reactsw', 'autoreactstory'],
      category: 'owner',
      description: 'Auto react sab status/story WA',
      usage: '.autoreactsw on/off [emoji]',
      example: '.autoreactsw on 🔥',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m) {
      const db = getDatabase()
      const args = m.args || []
      const action = (args[0] || '').toLowerCase()
      const emoji = args[1] || '🔥'
  
      const current = db.setting('autoReactSW') || { enabled: false, emoji: '🔥' }
  
      if (!action) {
          return m.reply(
              `👁️ *ᴀᴜᴛᴏ ʀᴇᴀᴄᴛ sᴛᴏʀʏ*\n\n` +
              `> Status: *${current.enabled ? '✅ ON' : '❌ OFF'}*\n` +
              `> Emoji: *${current.emoji}*\n\n` +
              `*ᴄᴀʀᴀ ᴘᴀᴋᴀɪ:*\n` +
              `> \`${m.prefix}autoreactsw on\` — On karein (emoji default 🔥)\n` +
              `> \`${m.prefix}autoreactsw on 😍\` — On karein ke sath emoji\n` +
              `> \`${m.prefix}autoreactsw off\` — Band karein`
          )
      }
  
      if (action === 'on') {
          db.setting('autoReactSW', { enabled: true, emoji })
          db.save()
          await m.react('✅')
          return m.reply(
              `✅ *ᴀᴜᴛᴏ ʀᴇᴀᴄᴛ sᴛᴏʀʏ ᴀᴋᴛɪꜰ*\n\n` +
              `> Emoji: *${emoji}*\n` +
              `> Bot hoga automatic react sab story WA`
          )
      }
  
      if (action === 'off') {
          db.setting('autoReactSW', { enabled: false, emoji: current.emoji })
          db.save()
          await m.react('✅')
          return m.reply(`❌ *ᴀᴜᴛᴏ ʀᴇᴀᴄᴛ sᴛᴏʀʏ ᴅɪᴍᴀᴛɪᴋᴀɴ*`)
      }
  
      return m.reply(`❌ Istemal karein \`on\` ya \`off\``)
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
