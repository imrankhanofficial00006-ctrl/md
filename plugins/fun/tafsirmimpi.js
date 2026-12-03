// cr: Abdul MD
// fun/tafsirmimpi — ek file: metadata + code feature (gabungan se engine2/plugins/fun/tafsirmimpi.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "mimpi2"
  ],
  "category": "fun",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature mimpi2 (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/tafsirmimpi", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/tafsirmimpi.js'
  const __hmExports = {};
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
    await m.react('✨')
  
    if (!text) {
      return conn.reply(
        m.chat,
        `Misaal : ${usedPrefix + command} Khush`,
        m
      )
    }
  
    try {
      let api = `${global.APIs.faa}/faa/tafsir-mimpi?mimpi=${encodeURIComponent(text)}`
      let res = await fetch(api)
      let json = await res.json()
  
      if (!json.status) throw 'API error'
  
      let hasil = `Tafsir Dream: *${json.mimpi}*\n\n${json.result}`
  
      conn.reply(m.chat, hasil, m)
    } catch (e) {
      console.error(e)
      conn.reply(m.chat, '⚠️ Failed! Fetch nahi ho saka tafsir Dream.', m)
    }
  }
  
  handler.help = ['mimpi2 <kata>']
  handler.tags = ['fun']
  handler.command = /^mimpi2$/i
  handler.limit = true
  
  handler.register = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
