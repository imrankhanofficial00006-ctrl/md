// cr: Abdul MD
// ai/ai-hyper — ek file: metadata + code feature (gabungan se engine2/plugins/ai/ai-hyper.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "aihyper"
  ],
  "category": "tools",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature aihyper (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/ai-hyper", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ai-hyper.js'
  const __hmExports = {};
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
    await m.react('✨')
  
    if (!text) {
      return conn.reply(
        m.chat,
        `Misaal : ${usedPrefix + command} Salam`,
        m
      )
    }
  
    try {
      let url = `${global.APIs.faa}/faa/ai-hyper?text=${encodeURIComponent(text)}`
      let res = await fetch(url)
      let json = await res.json()
  
      if (!json.status) throw 'Failed! Fetch nahi ho saka Answer.'
  
      conn.reply(m.chat, json.result.trim(), m)
    } catch {
      conn.reply(m.chat, 'Error aa gaya jab fetch kar raha hai data.', m)
    }
  }
  
  handler.help = ['aihyper <text>']
  handler.tags = ['ai']
  handler.command = /^aihyper$/i
  handler.premium = true
  handler.limit = false
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
