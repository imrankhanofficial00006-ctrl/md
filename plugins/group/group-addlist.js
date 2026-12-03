// cr: Abdul MD
// group/group-addlist — ek file: metadata + code feature (gabungan se engine2/plugins/group/group-addlist.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "addlist",
    "dellist",
    "list"
  ],
  "category": "group",
  "owner": false,
  "group": true,
  "admin": true,
  "botAdmin": false,
  "desc": "Feature addlist (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/group-addlist", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/group-addlist.js'
  const __hmExports = {};
  // use ye sirf
  let handler = async (m, { text, command, usedPrefix }) => {
    if (!m.isGroup) throw 'Ye Feature sirf Group mein chal sakta hai!'
  
    let chat = global.db.data.chats[m.chat] || (global.db.data.chats[m.chat] = {})
    chat.listmsg = chat.listmsg || {}
  
    if (command === 'addlist') {
      if (!m.quoted) throw 'Reply Message jo chahte hain save hota hai'
      if (!text) throw `Misaal:\n${usedPrefix}addlist tes`
  
      let key = text.trim().toLowerCase()
  
      chat.listmsg[key] = m.quoted.fakeObj || m.quoted
  
      return m.reply(`✅ Kamyab add kar raha hai list *${key}*`)
    }
  
    if (command === 'list') {
      let keys = Object.keys(chat.listmsg)
  
      if (!keys.length) throw 'List abhi bhi empty hai'
  
      let teks = '📋 *LIST MESSAGE*\n\n'
      teks += keys.map((v, i) => `${i + 1}. ${v}`).join('\n')
  
      return m.reply(teks)
    }
  
    if (command === 'dellist') {
      if (!text) throw `Misaal:\n${usedPrefix}dellist tes`
  
      let key = text.trim().toLowerCase()
  
      if (!chat.listmsg[key]) throw 'List nahi mila'
  
      delete chat.listmsg[key]
  
      return m.reply(`🗑️ Kamyab delete kar raha list *${key}*`)
    }
  }
  
  handler.before = async function (m) {
    if (!m.isGroup) return
    if (!m.text) return
  
    let chat = global.db.data.chats[m.chat]
    if (!chat?.listmsg) return
  
    let key = m.text.trim().toLowerCase()
  
    if (
      key.startsWith('.') ||
      key.startsWith('#') ||
      key.startsWith('!') ||
      key.startsWith('/')
    ) return
  
    let data = chat.listmsg[key]
    if (!data) return
  
    try {
      await this.copyNForward(m.chat, data, true)
      return true
    } catch (e) {
      console.error(e)
    }
  }
  
  handler.help = ['addlist', 'list', 'dellist']
  handler.tags = ['group']
  handler.command = /^(addlist|list|dellist)$/i
  handler.group = true
  handler.admin = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
