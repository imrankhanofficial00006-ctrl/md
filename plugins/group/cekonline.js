// cr: Abdul MD
// group/cekonline — ek file: metadata + code feature (gabungan se engine3/plugins/group/cekonline.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "cekonline",
  "command": [
    "cekonline",
    "checkonline",
    "online",
    "siapayangonline",
    "whosonline"
  ],
  "category": "group",
  "desc": "check karein member jo online Group mein",
  "usage": ".cekonline",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 60,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/cekonline", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/cekonline.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const te = __hmDef(require("../../lib/ext/src/lib/haimiya-error.js"));
  const pluginConfig = {
      name: 'cekonline',
      alias: ['checkonline', 'online', 'siapayangonline', 'whosonline'],
      category: 'group',
      description: 'Check karein member jo online Group mein',
      usage: '.cekonline',
      example: '.cekonline',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 60,
      energi: 1,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      m.react('🔍')
      
      try {
          const groupMetadata = m.groupMetadata
          const participants = m.groupMembers
          
          if (participants.length === 0) {
              m.react('❌')
              return m.reply(`❌ *ɢᴀɢᴀʟ*\n\n> Nahi sakta hai hasil kar raha hai data member group`)
          }
          
          await m.reply(`🔍 *ᴍᴇɴᴄᴀʀɪ ᴍᴇᴍʙᴇʀ ᴏɴʟɪɴᴇ...*\n\n> Waiting response se ${participants.length} member\n> Estimasi: 5-10 second`)
          
          const presences = {}
          
          const presenceHandler = (update) => {
              if (update.id === m.chat && update.presences) {
                  for (const [jid, presence] of Object.entries(update.presences)) {
                      if (presence.lastKnownPresence === 'available' || 
                          presence.lastKnownPresence === 'composing' || 
                          presence.lastKnownPresence === 'recording') {
                          presences[jid] = presence.lastKnownPresence
                      }
                  }
              }
          }
          
          sock.ev.on('presence.update', presenceHandler)
          
          const batchSize = 10
          for (let i = 0; i < participants.length; i += batchSize) {
              const batch = participants.slice(i, i + batchSize)
              await Promise.all(batch.map(p => 
                  sock.presenceSubscribe(p.id).catch(() => {})
              ))
              await new Promise(resolve => setTimeout(resolve, 500))
          }
          
          await new Promise(resolve => setTimeout(resolve, 5000))
          
          sock.ev.off('presence.update', presenceHandler)
          
          const onlineMembers = Object.keys(presences)
          const mentions = onlineMembers
          
          let text = `📊 *ᴄᴇᴋ ᴏɴʟɪɴᴇ*\n\n`
          text += `╭┈┈⬡「 📋 *ɪɴꜰᴏ ɢʀᴜᴘ* 」\n`
          text += `┃ 👥 ɴᴀᴍᴀ: *${groupMetadata.subject}*\n`
          text += `┃ 👤 ᴛᴏᴛᴀʟ: \`${participants.length}\` member\n`
          text += `┃ 🟢 ᴏɴʟɪɴᴇ: \`${onlineMembers.length}\` member\n`
          text += `╰┈┈⬡\n\n`
          
          if (onlineMembers.length === 0) {
              text += `> _Tidak maujood hai member jo Detected online_\n`
              text += `> _Pastikan member ho chuka open kar raha hai WA_`
          } else {
              text += `╭┈┈⬡「 🟢 *ᴍᴇᴍʙᴇʀ ᴏɴʟɪɴᴇ* 」\n`
              
              let count = 0
              for (const jid of onlineMembers) {
                  if (count >= 50) {
                      text += `┃ ... aur ${onlineMembers.length - 50} member baqi\n`
                      break
                  }
                  const number = jid.split('@')[0]
                  const participant = participants.find(p => p.id === jid)
                  const isAdmin = participant?.admin === 'admin' || participant?.admin === 'superadmin'
                  const adminBadge = isAdmin ? ' 👑' : ''
                  
                  let statusIcon = '🟢'
                  if (presences[jid] === 'composing') statusIcon = '⌨️'
                  if (presences[jid] === 'recording') statusIcon = '🎤'
                  
                  text += `┃ ${statusIcon} @${number}${adminBadge}\n`
                  count++
              }
              
              text += `╰┈┈⬡\n\n`
              text += `> 🟢 Online | ⌨️ Typing kar rahe hain | 🎤 Rekam Audio`
          }
          
          m.react('✅')
          await m.reply(text, { mentions: mentions })
          
      } catch (error) {
          m.react('☢')
          m.reply(te(m.prefix, m.command, m.pushName))
      }
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
