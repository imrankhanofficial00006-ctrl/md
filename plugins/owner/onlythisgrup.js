// cr: Abdul MD
// owner/onlythisgrup — ek file: metadata + code feature (gabungan se engine3/plugins/owner/onlythisgrup.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "onlythisgrup",
  "command": [
    "onlythisgrup",
    "onlythisgroup",
    "lockgrup",
    "lockgroup"
  ],
  "category": "owner",
  "desc": "Bot sirf Active Group mein ye sirf",
  "usage": ".onlythisgrup",
  "owner": true,
  "group": true,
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
module.exports = __hm.plugin("owner/onlythisgrup", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/onlythisgrup.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { getDatabase } = require("../../lib/ext/src/lib/haimiya-database.js");
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  
  const pluginConfig = {
      name: 'onlythisgrup',
      alias: ['onlythisgroup', 'lockgrup', 'lockgroup'],
      category: 'owner',
      description: 'Bot sirf on Group mein ye sirf',
      usage: '.onlythisgrup',
      example: '.onlythisgrup',
      isOwner: true,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      try {
          const db = getDatabase()
          const current = db.setting('onlyThisGroup') || null
  
          if (current && (current === m.chat || current.jid === m.chat)) {
              db.setting('onlyThisGroup', null)
              db.save()
              return m.reply(`🔓 *UNLOCKED*\n\nBot wapis on mein sab group taur par Public.`)
          }
  
          const botNumber = sock.user.id.split(':')[0] + '@s.whatsapp.net'
          const groupMetadata = await sock.groupMetadata(m.chat).catch(() => null)
          
          if (!groupMetadata) {
              return m.reply(`❌ Nakaam hasil kar raha hai metadata group.`)
          }
  
          const participants = groupMetadata.participants
          const isBotAdmin = participants.find(p => p.id === botNumber)?.admin !== null
  
          if (!isBotAdmin) {
              return m.reply(`❌ *ACCESS REJECTED*\n\nBot ka admin hona zaroori hai Group mein ye pehle agar sakta hai fetch kar raha hai link Invitation (link group).`)
          }
  
          const inviteCode = await sock.groupInviteCode(m.chat).catch(() => null)
          
          if (!inviteCode) {
              return m.reply(`❌ Nakaam fetch kar raha hai link Invitation group. Make sure karein bot hai admin jo sah.`)
          }
  
          const inviteLink = `https://chat.whatsapp.com/${inviteCode}`
          const groupName = groupMetadata.subject
  
          db.setting('onlyThisGroup', {
              jid: m.chat,
              name: groupName,
              link: inviteLink
          })
          db.save()
  
          await m.reply(
              `🔒 *LOCKED Kamyab*\n\n` +
              `Shuru karein abhi, bot sirf sakta hai istemal hota hai taur par eksklusif Group mein:\n` +
              `*${groupName}*\n\n` +
              `User Group mein doosra hoga diarahkan ke liye join ho gaya ke zariye link:\n` +
              `${inviteLink}\n\n` +
              `Type karein \`.onlythisgrup\` dobara ke liye open kar raha hai key.`
          )
      } catch (error) {
          console.error(error)
          m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
