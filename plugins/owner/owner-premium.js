// cr: Abdul MD
// owner/owner-premium — ek file: metadata + code feature (gabungan se engine2/plugins/owner/owner-premium.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "addp",
    "delp",
    "hapusp",
    "hapusprem",
    "tambahp"
  ],
  "category": "owner",
  "owner": true,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature addp (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/owner-premium", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/owner-premium.js'
  const __hmExports = {};
  let handler = async (m, { conn, args, usedPrefix, command }) => {
    let who
  
    if (m.mentionedJid?.length) {
      who = m.mentionedJid[0]
    } else if (m.quoted) {
      who = m.quoted.sender
    } else if (args[1]) {
      let nomor = args[1].replace(/[^0-9]/g, '')
      if (nomor.length < 10) throw 'Number valid nahi hai'
      who = nomor + '@s.whatsapp.net'
    } else {
      throw `Kaun jo chahte hain tabdeel kiya gaya status premium-?\n\nMisaal:\n${usedPrefix + command} 30 @tag\n${usedPrefix + command} 30 628xxxx`
    }
  
    if (typeof who !== 'string') throw 'Target valid nahi hai'
  
    if (!global.db.data.users[who]) {
      global.db.data.users[who] = {
        name: await conn.getName(who) || 'Unknown',
        limit: 10,
        exp: 0,
        level: 0,
        register: false,
        premium: false,
        premiumTime: 0
      }
    }
  
    let user = global.db.data.users[who]
  
    switch (command) {
      case 'addprem':
      case 'tambahprem':
      case '+prem': {
        if (!args[0]) throw `Chahte hain kitna din??`
  
        if (args[0].toLowerCase() === 'permanen') {
          user.premium = true
          user.premiumTime = Infinity
  
          let teks =
  `✅ *Kamyab*
  
  👤 User : @${who.split('@')[0]}
  ⭐ Status : Premium Permanen
  📅 Tareekh : ${new Date().toLocaleDateString()}`
  
          // Sirf bhej raha paigham jagah par command executed (Example: Group mein)
          await conn.sendMessage(m.chat, { text: teks, mentions: [who] }, { quoted: m })
        } else {
          if (isNaN(args[0])) throw `⚠️ Sirf number!\n\nMisaal:\n${usedPrefix + command} 30 628xxxx`
  
          let hari = parseInt(args[0])
          let ms = 86400000 * hari
          let now = Date.now()
  
          if (user.premiumTime && user.premiumTime > now) {
            user.premiumTime += ms
          } else {
            user.premiumTime = now + ms
          }
  
          user.premium = true
  
          let tanggalBerakhir = new Date(user.premiumTime).toLocaleDateString()
  
          let teks =
  `✅ *Kamyab*
  
  👤 User : @${who.split('@')[0]}
 🕒 Duration : ${hari} Din
  📅 Shuru karein : ${new Date(now).toLocaleDateString()}
 📅 Ended : ${tanggalBerakhir}`
  
          // Sirf bhej raha paigham jagah par command executed
          await conn.sendMessage(m.chat, { text: teks, mentions: [who] }, { quoted: m })
        }
        break
      }
  
      case 'delprem':
      case 'hapusprem':
      case '-prem': {
        user.premium = false
        user.premiumTime = 0
  
        let teks =
  `⚠️ *Kamyab*
  
  👤 User : @${who.split('@')[0]}
  Status premium delete kiya gaya par ${new Date().toLocaleDateString()}.`
  
        // Sirf bhej raha paigham jagah par command executed
        await conn.sendMessage(m.chat, { text: teks, mentions: [who] }, { quoted: m })
        break
      }
  
      default:
        throw `Command ghalat hai. Istemal karein addprem ya delprem.`
    }
  }
  
  handler.help = ['addprem <hari> <@tag/nomor>', 'delprem <@tag/nomor>']
  handler.tags = ['owner']
  handler.command = /^(add|tambah|\+|del|hapus|-)p(rem)?$/i
  handler.owner = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
