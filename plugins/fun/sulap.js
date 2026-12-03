// cr: Abdul MD
// fun/sulap — ek file: metadata + code feature (gabungan se engine3/plugins/fun/sulap.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "sulap",
  "command": [
    "sulap",
    "magic",
    "magictrick"
  ],
  "category": "fun",
  "desc": "Show sulap - kick member taur par dramatis",
  "usage": ".sulap",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": true,
  "botAdmin": true,
  "cooldown": 60,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/sulap", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/sulap.js'
  const __hmExports = {};
  const pluginConfig = {
      name: 'sulap',
      alias: ['magic', 'magictrick'],
      category: 'fun',
      description: 'Show sulap - kick member taur par dramatis',
      usage: '.sulap',
      example: '.sulap',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 60,
      energi: 0,
      isEnabled: true,
      isAdmin: true,
      isBotAdmin: true
  }
  
  if (!global.sulapSessions) global.sulapSessions = new Map()
  
  const successLines = [
      '💨 *POOF!* Dan... dia menghilang!',
      '🌟 Sulap Success! Allah Hafiz dobara~',
      '✨ Absen pehle ya, awaited agla / Next!',
      '🎪 Pertunjukan selesai! 👏'
  ]
  
  function sleep(ms) {
      return new Promise(resolve => setTimeout(resolve, ms))
  }
  
  async function handler(m, { sock }) {
      await m.react('🎩')
  
      const sent = await m.reply(`🎩✨ *ᴘᴇʀᴛᴜɴᴊᴜᴋᴀɴ sᴜʟᴀᴘ*\n\n` +
              `Kaun jo chahte hain dihilangkan?\n\n` +
              `> Paigham ko reply karein ye + mention orangnya`)
  
      global.sulapSessions.set(sent.key.id, {
          admin: m.sender,
          chat: m.chat,
          timestamp: Date.now()
      })
  
      setTimeout(() => {
          global.sulapSessions.delete(sent.key.id)
      }, 120000)
  }
  
  async function replyHandler(m, sock) {
      if (!m.quoted) return false
  
      const quotedId = m.quoted?.id || m.quoted?.key?.id
      if (!quotedId) return false
  
      const session = global.sulapSessions.get(quotedId)
      if (!session) return false
      if (session.chat !== m.chat) return false
      if (session.admin !== m.sender) return false
  
      let targetJid = null
      if (m.mentionedJid?.[0]) {
          targetJid = m.mentionedJid[0]
      } else if (m.quoted?.sender && m.quoted.sender !== sock.user?.id) {
          return false
      }
  
      if (!targetJid) {
          await sock.sendMessage(m.chat, { text: '❌ Mention orangnya !' }, { quoted: m })
          return true
      }
  
      global.sulapSessions.delete(quotedId)
  
      const targetNumber = targetJid.split('@')[0]
      const botNumber = sock.user?.id?.split(':')[0]
      const senderNumber = m.sender.split('@')[0]
  
      if (targetNumber === botNumber) {
          await sock.sendMessage(m.chat, { text: '🎭 Bot nahi sakta hai menghilangkan khud khud!' })
          return true
      }
  
      if (targetJid === m.sender) {
          await sock.sendMessage(m.chat, { text: '🎭 Nahi sakta hai menghilangkan diri khud!' })
          return true
      }
  
      try {
          const groupMeta = m.groupMetadata
          const target = groupMeta.participants.find(p =>
              p.jid === targetJid || p.jid?.includes(targetNumber)
          )
  
          if (!target) {
              await sock.sendMessage(m.chat, { text: '👻 Shakhs wo nahi maujood hai Group mein!' })
              return true
          }
  
          if (['admin', 'superadmin'].includes(target.admin)) {
              await sock.sendMessage(m.chat, { text: '🛡️ Admin kebal Towards Magic!' })
              return true
          }
  
          await sock.sendMessage(m.chat, {
              text: `🪄 *Bersiaplah @${targetNumber}...* ✨`,
              mentions: [targetJid]
          })
  
          await sleep(2000)
  
          await sock.groupParticipantsUpdate(m.chat, [targetJid], 'remove')
  
          const line = successLines[Math.floor(Math.random() * successLines.length)]
          await sock.sendMessage(m.chat, {
              text: `${line}\n\n` +
                  `🎯 @${targetNumber} ho chuka disappeared!\n` +
                  `🎩 Pesulap: @${senderNumber}\n\n` +
                  `> _Pertunjukan khatam~_ ✨`,
              mentions: [targetJid, m.sender]
          })
  
      } catch (error) {
          await sock.sendMessage(m.chat, { text: `😅 Sulapnya nakaam...\n\n> ${error.message}` })
      }
  
      return true
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  Object.defineProperty(__hmExports, "replyHandler", { enumerable: true, get: () => replyHandler });
  return __hmExports
})
