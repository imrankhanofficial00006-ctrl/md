// cr: Abdul MD
// owner/similarity — ek file: metadata + code feature (gabungan se engine3/plugins/owner/similarity.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "similarity",
  "command": [
    "similarity",
    "setsimilarity",
    "sim"
  ],
  "category": "owner",
  "desc": "Enabling/disabling Feature similarity (suggestion typo)",
  "usage": ".similarity <on/off>",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 0,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/similarity", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/similarity.js'
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const pluginConfig = {
      name: 'similarity',
      alias: ['setsimilarity', 'sim'],
      category: 'owner',
      description: 'Enabling/disabling feature similarity (suggestion typo)',
      usage: '.similarity <on/off>',
      example: '.similarity on',
      isOwner: true,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 0,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const db = getDatabase()
      const args = m.args
      
      if (!args[0]) {
          return m.reply(`⚠️ *ᴄᴀʀᴀ ᴘᴀᴋᴀɪ*\n\n> \`.similarity on\` - On karein\n> \`.similarity off\` - Band karein`)
      }
      
      const mode = args[0].toLowerCase()
      
      if (mode === 'on') {
          db.setting('similarity', true)
          await m.react('✅')
          await m.reply(`✅ *sᴜᴋsᴇs*\n\n> Feature similarity command *ENABLED*`)
      } else if (mode === 'off') {
          db.setting('similarity', false)
          await m.react('✅')
          await m.reply(`✅ *sᴜᴋsᴇs*\n\n> Feature similarity command *TURNED OFF*`)
      } else {
          return m.reply(`⚠️ *ᴄᴀʀᴀ ᴘᴀᴋᴀɪ*\n\n> \`.similarity on\` - On karein\n> \`.similarity off\` - Band karein`)
      }
      
      await db.save()
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
