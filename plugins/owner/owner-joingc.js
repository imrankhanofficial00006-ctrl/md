// cr: Abdul MD
// owner/owner-joingc — ek file: metadata + code feature (gabungan se engine2/plugins/owner/owner-joingc.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "joingc"
  ],
  "category": "owner",
  "owner": true,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature joingc (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/owner-joingc", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/owner-joingc.js'
  const __hmExports = {};
  let handler = async (m, { conn, text, usedPrefix, command }) => {
    if (!text) {
      return m.reply(
        `Misaal:\n${usedPrefix + command} https://chat.whatsapp.com/AbCdEfGhIjKlMnOpQrStUv`
      )
    }
  
    const match = text.trim().match(
      /(?:https?:\/\/)?chat\.whatsapp\.com\/([0-9A-Za-z]{20,30})/i
    )
  
    if (!match) {
      return m.reply('❌ Link group WhatsApp ghalat hai.')
    }
  
    const code = match[1]
  
    try {
      await m.react?.('⏳')
  
      // Preview info group (opsional)
      let info = null
      try {
        info = await conn.groupGetInviteInfo(code)
      } catch {}
  
      // Join group
      const jid = await conn.groupAcceptInvite(code)
  
      await m.react?.('✅')
  
      let txt = `✅ Kamyab join ho gaya Group mein.`
  
      if (info) {
        txt += `
  
  📌 Naam : ${info.subject || '-'}
  👥 Member : ${info.size || info.participants?.length || '-'}
  🆔 JID : ${jid}`
      }
  
      m.reply(txt)
    } catch (e) {
      console.error(e)
  
      let msg = '❌ Failed join ho gaya Group mein.'
  
      if (/already/i.test(String(e))) {
        msg = 'ℹ️ Bot ho chuka maujood hai Group mein wo.'
      } else if (/expired/i.test(String(e))) {
        msg = '❌ Group Link ho chuka Expired.'
      } else if (/not-authorized|401/i.test(String(e))) {
        msg = '❌ Group Link valid nahi hai.'
      }
  
      m.reply(msg)
    }
  }
  
  handler.help = ['joingc <link grup>']
  handler.tags = ['owner']
  handler.command = ['joingc', 'joingc']
  handler.owner = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
