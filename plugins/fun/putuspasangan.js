// cr: Abdul MD
// relationship/putuspasangan — ek file: metadata + code feature (gabungan se engine2/plugins/relationship/putuspasangan.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "delpasangan",
    "putuspasangan"
  ],
  "category": "fun",
  "owner": true,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature putuspasangan (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/relationship").split('\\').join('/')
module.exports = __hm.plugin("relationship/putuspasangan", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/putuspasangan.js'
  const __hmExports = {};
  const createUser = (jid) => {
    const users = global.db.data.users
  
    if (!users[jid]) users[jid] = {}
  
    if (!users[jid].relationship) {
      users[jid].relationship = {
        pasangan: '',
        pending: '',
        dari: '',
        sejak: 0
      }
    }
  
    return users[jid]
  }
  
  const tag = jid => '@' + jid.split('@')[0]
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
    let target = null
  
    // Mention
    if (m.mentionedJid.length) {
      target = m.mentionedJid[0]
    }
  
    // Reply
    else if (m.quoted) {
      target = m.quoted.sender
    }
  
    // Number
    else if (text) {
      let nomor = text.replace(/[^0-9]/g, '')
      if (nomor) target = nomor + '@s.whatsapp.net'
    }
  
    if (!target) {
      return m.reply(
  `Istemal ki misaal:
  
  ${usedPrefix + command} @user
  
  ${usedPrefix + command} 6281234567890
  
  Ya reply target:
  
  ${usedPrefix + command}`
      )
    }
  
    let user = createUser(target)
  
    if (!user.relationship.pasangan)
      return m.reply('❌ User wo nahi rakhta hai Partner.')
  
    let pasangan = user.relationship.pasangan
    let partner = createUser(pasangan)
  
    // Reset target
    user.relationship = {
      pasangan: '',
      pending: '',
      dari: '',
      sejak: 0
    }
  
    // Reset Partner agar abhi bhi sinkron
    if (partner.relationship.pasangan === target) {
      partner.relationship = {
        pasangan: '',
        pending: '',
        dari: '',
        sejak: 0
      }
    }
  
    conn.reply(
      m.chat,
  `💔 *PARTNER Kamyab DIPUTUSKAN*
 
 ${tag(target)} 💔 ${tag(pasangan)}
 
 Connection wo ho chuka diputuskan ki taraf se Owner.`,
      m,
      {
        mentions: [target, pasangan]
      }
    )
  }
  
  handler.help = ['putuspasangan']
  handler.tags = ['owner']
  handler.command = /^(putuspasangan|delpasangan)$/i
  handler.owner = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
