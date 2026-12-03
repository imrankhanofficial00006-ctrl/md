// cr: Abdul MD
// ai/ai-jeeves — ek file: metadata + code feature (gabungan se engine2/plugins/ai/ai-jeeves.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "jeeves"
  ],
  "category": "tools",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature jeeves (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/ai-jeeves", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ai-jeeves.js'
  const __hmExports = {};
  
  let handler = async (m, { conn, text }) => {
    await m.react('✨')
  
    if (!text) {
      return conn.reply(m.chat, '*Example :* .jeeves Salam', m)
    }
  
    let url = `${global.APIs.faa}/faa/jeeves-ai?prompt=${encodeURIComponent(text)}`
    let res = await fetch(url)
    let json = await res.json()
  
    if (!json.status) return
  
    conn.reply(m.chat, json.result.trim(), m)
  }
  
  handler.help = ['jeeves']
  handler.tags = ['ai']
  handler.command = /^jeeves$/i
  handler.limit = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
