// cr: Abdul MD
// anime/anime-bluearchive — ek file: metadata + code feature (gabungan se engine2/plugins/anime/anime-bluearchive.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "baimg"
  ],
  "category": "fun",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature baimg (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/anime").split('\\').join('/')
module.exports = __hm.plugin("anime/anime-bluearchive", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/anime-bluearchive.js'
  const __hmExports = {};
  
  let handler = async (m, { conn }) => {
    await conn.reply(m.chat, global.wait, m)
  
    try {
      let res = await fetch('https://raw.githubusercontent.com/rynxzyy/blue-archive-r-img/refs/heads/main/links.json')
      if (!res.ok) throw await res.text()
  
      let data = await res.json()
      if (!Array.isArray(data) || data.length === 0) throw 'Image nahi mili'
  
      let img = data[Math.floor(Math.random() * data.length)]
  
      await conn.sendFile(m.chat, img, 'blue-archive.jpg', '✨ _Random Blue Archive_', m)
    } catch (e) {
      console.error(e)
      m.reply('❌ Koi error aa gaya hai: ' + e)
    }
  }
  
  handler.help = ['bluearchive']
  handler.tags = ['anime']
  handler.command = /^bluearchive|baimg|blue-archive$/i
  handler.limit = false
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
