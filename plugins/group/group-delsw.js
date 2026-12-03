// cr: Abdul MD
// group/group-delsw — ek file: metadata + code feature (gabungan se engine2/plugins/group/group-delsw.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "delswgc"
  ],
  "category": "group",
  "owner": false,
  "group": false,
  "admin": true,
  "botAdmin": false,
  "desc": "Feature delswgc (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/group-delsw", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/group-delsw.js'
  const __hmExports = {};
  let handler = async (m, { conn }) => {
      if (!m.quoted) return m.reply('📌 Reply status Group jo chahte hain deleted!\n\nExample: .delswgc (reply status)')
  
      try {
          await conn.sendMessage(m.chat, {
              delete: {
                  remoteJid: m.chat,
                  fromMe: false,
                  id: m.quoted.id,
                  participant: m.quoted.sender,
              }
          })
          
          return m.reply('✅ Status kamyab delete kiya gaya!')
      } catch (e) {
          console.error('Error:', e)
          return m.reply('❌ Failed! Delete nahi ho saka status.\n\nMake sure karein bot hai Group Admin aur reply message par status sahi wala.')
      }
  }
  
  handler.command = ['delswgc']
  handler.admin = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
