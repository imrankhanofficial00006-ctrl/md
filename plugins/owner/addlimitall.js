// cr: Abdul MD
// owner/addlimitall — ek file: metadata + code feature (gabungan se engine3/plugins/owner/addlimitall.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "addenergiall",
  "command": [
    "addlimitall",
    "addenergiall",
    "addenergianall",
    "bonusenergiall"
  ],
  "category": "owner",
  "desc": "Add kar raha hai limit/Energy ke tamam member Group",
  "usage": ".addenergiall <jumlah>",
  "owner": true,
  "group": true,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/addlimitall", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/addlimitall.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const config = __hmDef(require("../../lib/ext/config.e3.js"));
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const pluginConfig = {
      name: 'addenergiall',
      alias: ['addenergianall', 'bonusenergiall'],
      category: 'owner',
      description: 'Add kar raha hai limit/taqat ke sab member group',
      usage: '.addenergiall <jumlah>',
      example: '.addenergiall 50',
      isOwner: true,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 10,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      try {
          const amount = parseInt(m.args[0])
          
          if (isNaN(amount) || amount <= 0) {
              return m.reply(`⚠️ *ᴄᴀʀᴀ ᴘᴀᴋᴀɪ*\n\n> Daalein Amount limit jo chahte hain shamil kiya gaya.\n\n\`Misaal: ${m.prefix}addlimitall 50\``)
          }
          
          const groupMeta = m.groupMetadata
          const participants = groupMeta.participants || []
          
          if (participants.length === 0) {
              return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> Nahi maujood hai member Group mein ye`)
          }
          
          await m.react('🕕')
          const db = getDatabase()
          let successCount = 0
          
          for (const participant of participants) {
              const number = participant.jid?.replace(/[^0-9]/g, '') || ''
              if (!number) continue
              const jid = number + '@s.whatsapp.net'
              db.updateEnergi(jid, amount)
              successCount++
          }
  
          const gb = m?.groupMetadata
          
          await db.save()
          await m.react('⚡')
          await m.reply(
             `✅ Kamyab add kar raha hai limit ke sab member ( Total *${successCount}* Member ) Group mein *${gb?.subject}*`,
              )
          
      } catch (error) {
          await m.react('☢')
          await m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
