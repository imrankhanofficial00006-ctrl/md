// cr: Abdul MD
// info/main-enable — ek file: metadata + code feature (gabungan se engine2/plugins/info/main-enable.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "false",
    "off",
    "on",
    "true"
  ],
  "category": "info",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature true (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/info").split('\\').join('/')
module.exports = __hm.plugin("info/main-enable", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/main-enable.js'
  const __hmExports = {};
  let handler = async (m, { conn, usedPrefix, command, args, isOwner, isAdmin, isROwner }) => {
    const isEnable = /^(true|enable|(turn)?on|1)$/i.test(command)
  
    // ===== SAFE INIT =====
    if (!global.opts) global.opts = {}
  
    let chat = global.db.data.chats[m.chat]
    if (!chat) chat = global.db.data.chats[m.chat] = {}
  
    let user = global.db.data.users[m.sender]
    let settings = global.db.data.settings[conn.user.jid]
  
    let type = (args[0] || '').toLowerCase()
    let isAll = false
    let isUser = false
  
    switch (type) {
      case 'welcome':
        if (m.isGroup && !(isAdmin || isOwner)) return global.dfail('admin', m, conn)
        chat.welcome = isEnable
        break
  
      case 'detect':
        if (m.isGroup && !(isAdmin || isOwner)) return global.dfail('admin', m, conn)
        chat.detect = isEnable
        break
  
      case 'antidelete':
      case 'delete':
        if (m.isGroup && !(isAdmin || isOwner)) return global.dfail('admin', m, conn)
        chat.delete = isEnable
        try { const ad = require('../../lib/antidelete.js'); if (isOwner) ad.setGlobalMode(conn, isEnable ? 'chat' : 'off'); else if (m.isGroup) ad.setGroupMode(m.chat, isEnable ? 'chat' : 'off') } catch {}
        break
  
      case 'autolevelup':
        isUser = true
        user.autolevelup = isEnable
        break
  
      case 'autoread':
        isAll = true
        if (!isOwner) return global.dfail('owner', m, conn)
        settings.autoread = isEnable
        break
  
      case 'public':
        isAll = true
        if (!isOwner) return global.dfail('owner', m, conn)
        settings.public = isEnable
        break
  
      case 'anticall':
        isAll = true
        if (!isOwner) return global.dfail('owner', m, conn)
        settings.anticall = isEnable
        break
  
      // ===== GLOBAL BOT MODE =====
      case 'pconly':
      case 'privateonly':
        isAll = true
        if (!isROwner && !isOwner) return global.dfail('owner', m, conn)
        global.opts.pconly = isEnable
        break
  
      case 'gconly':
      case 'grouponly':
        isAll = true
        if (!isROwner && !isOwner) return global.dfail('owner', m, conn)
        global.opts.gconly = isEnable
        break
  
      default:
        if (!/[01]/.test(command))
          return m.reply(
            `
 *List Option jo sakta hai configured:*
 
 *Ke liye User:*
 - autolevelup
 
 *Ke liye Admin Group:*
 - welcome
 - detect
 - antidelete
 
 *Ke liye Bot Owner:*
 - autoread
 - public
 - anticall
 - pconly
 - gconly
 
 *Istemal ki misaal:*
 - ${usedPrefix}enable welcome
  - ${usedPrefix}disable welcome
  `.trim()
          )
        throw false
    }
  
    m.reply(`*${type}* kamyab di *${isEnable ? 'enable karein' : 'disable karein'}* ${isAll ? 'ke liye bot' : isUser ? '' : 'ke liye chat ye'}`)
  }
  
  handler.help = ['enable', 'disable']
  handler.tags = ['main']
  handler.command = /^((en|dis)able|(true|false)|(turn)?(on|off)|[01])$/i
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
