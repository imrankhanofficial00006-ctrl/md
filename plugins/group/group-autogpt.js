// cr: Abdul MD
// group/group-autogpt — ek file: metadata + code feature (gabungan se engine2/plugins/group/group-autogpt.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "autoanya"
  ],
  "category": "group",
  "owner": false,
  "group": true,
  "admin": true,
  "botAdmin": false,
  "desc": "Feature autoanya (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/group-autogpt", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/group-autogpt.js'
  const __hmExports = {};
  let handler = async (m, { conn, args, isAdmin, isOwner }) => {
    if (!m.isGroup) return m.reply('Sirf group ke liye hai.')
  
    // Admin group Ya Bot Owner ijazat Access
    if (!isAdmin && !isOwner) {
      return m.reply('Feature ye sirf admin group ya Bot Owner.')
    }
  
    if (!global.db.data.chats[m.chat]) {
      global.db.data.chats[m.chat] = {}
    }
    let chat = global.db.data.chats[m.chat]
  
    if (!args[0]) {
      return m.reply(
  `*AUTO Abdul MD*
  
  Misaal:
  .autoanya on
  .autoanya off`
      )
    }
  
    let type = args[0].toLowerCase()
  
    if (type === 'on') {
      chat.autogpt = true
      return m.reply(
  `Waku waku~ 🤗
 
 Auto Abdul MD kamyab enabled.`
      )
    }
  
    if (type === 'off') {
      chat.autogpt = false
      return m.reply(
  `Hweh... 🥹
 
 Auto Abdul MD turned OFF pehle yaa.`
      )
    }
  
    return m.reply('Chunein on / off')
  }
  
  handler.help = ['autoanya']
  handler.tags = ['group']
  handler.command = /^(autoanya)$/i
  
  handler.group = true
  // Mat istemal karein handler.admin = true
  // Taake Bot Owner Fixed sakta hai Access agarche nahi hai admin group
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
