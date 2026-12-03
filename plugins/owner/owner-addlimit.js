// cr: Abdul MD
// owner/owner-addlimit — ek file: metadata + code feature (gabungan se engine2/plugins/owner/owner-addlimit.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "tambahl",
    "tambahlimit"
  ],
  "category": "owner",
  "owner": true,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature tambahl (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/owner-addlimit", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/owner-addlimit.js'
  const __hmExports = {};
  let handler = async (m, { conn, usedPrefix, command, text }) => {
      let parts = text.trim().split(' ')
      let jumlah = parseInt(parts[0])
      let targetText = parts.slice(1).join(' ')
      
      if (!jumlah || isNaN(jumlah) || jumlah < 1) {
          return conn.sendMessage(m.chat, { 
              text: `Format ghalat hai!\n\nMisaal:\n${usedPrefix + command} 10\n${usedPrefix + command} 5 @user\n${usedPrefix + command} 20 62xxxxx` 
          }, { quoted: m })
      }
  
      let who
      
      if (m.quoted) {
          who = m.quoted.sender
      } 
      else if (m.mentionedJid && m.mentionedJid.length) {
          who = m.mentionedJid[0]
      }
      else if (targetText && targetText.replace(/[^0-9]/g, '').length >= 10) {
          who = targetText.replace(/[^0-9]/g, '') + '@s.whatsapp.net'
      } 
      else {
          who = m.sender
      }
  
      if (!global.db.data.users[who]) {
          global.db.data.users[who] = {}
      }
  
      let user = global.db.data.users[who]
      let nama = await conn.getName(who) || "Unknown"
  
      if (!user.name) user.name = nama
      if (!user.limit || isNaN(user.limit)) user.limit = 10
      if (!user.exp) user.exp = 0
      if (!user.level) user.level = 0
      if (!user.register) user.register = false
      if (user.premium === undefined) user.premium = false
      if (!user.premiumTime) user.premiumTime = 0
      if (user.isUnlimitedLimit === undefined) user.isUnlimitedLimit = false
  
      let isPremiumActive = user.premium && user.premiumTime > Date.now() && user.isUnlimitedLimit
  
      if (isPremiumActive) {
          return conn.sendMessage(m.chat, { 
              text: `🚫 User @${who.split('@')[0]} ho raha premium ke sath unlimited limit.\nNahi zaroorat hai add karein limit manual.`,
              mentions: [who]
          }, { quoted: m })
      }
  
      let limitSebelum = user.limit
      user.limit += jumlah
  
      let message = 
  `✨ *LIMIT Kamyab ADDED*
 
 👥 User : @${who.split('@')[0]}
  🧾 Naam : ${nama}
  
  ➕ Shamil kiya gaya : *${jumlah}*
  🔹 Pehle : *${limitSebelum}*
  🔹 Abhi : *${user.limit}*
  
  ℹ️ Agar chahte hain unlimited, istemal karein:
  ${usedPrefix}addprem <din>`
      
      await conn.sendMessage(m.chat, { 
          text: message, 
          mentions: [who] 
      }, { quoted: m })
  
      if (global.db && typeof global.db.saveDatabase === 'function') {
          try {
              await global.db.saveDatabase()
              console.log('🗂️ Database updated (addlimit)')
          } catch (err) {
              console.error('⛔ Nakaam saving DB:', err)
          }
      }
  }
  
  handler.help = ['addlimit <jumlah> (@tag/nomor/reply)']
  handler.tags = ['owner']
  handler.command = /^(addlimit|tambahl|tambahlimit)$/i
  handler.owner = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
