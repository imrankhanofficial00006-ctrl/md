// cr: Abdul MD
// ai/ai-jadikomik — ek file: metadata + code feature (gabungan se engine2/plugins/ai/ai-jadikomik.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "jadikomik"
  ],
  "category": "tools",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature jadikomik (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/ai-jadikomik", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ai-jadikomik.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const FormData = __hmDef(require("form-data"));
  
  let handler = async (m, { conn }) => {
  
    let q = m.quoted ? m.quoted : m
    let mime = (q.msg || q).mimetype || ''
  
    if (!/image/.test(mime)) return conn.reply(
      m.chat,
      'Reply ya send karein Image caption ke sath\nExample: .jadikomik',
      global.fstatus
    )
  
    await m.reply('Tasveer pehle woy')
  
    try {
      let media = await q.download()
  
      let form = new FormData()
      form.append('image', media, 'image.jpg')
      form.append(
        'param',
        'Image banayein ye ban gaya panel manga, ke liye kuch panel aur change karein karakternya ban gaya anime baghair bubble text'
      )
  
      let res = await fetch('https://api.nexray.web.id/ai/nanobanana', {
        method: 'POST',
        body: form,
        headers: form.getHeaders()
      })
  
      if (!res.ok) throw new Error(await res.text())
  
      let buffer = Buffer.from(await res.arrayBuffer())
  
      await conn.sendFile(
        m.chat,
        buffer,
        'manga.jpg',
        'udh toh ye ngab',
        global.fkontak
      )
  
    } catch (e) {
      console.log('jadikomik eror...:', e)
      conn.reply(
        m.chat,
        'API error.',
        global.fstatus
      )
    }
  }
  
  handler.help = ['jadikomik']
  handler.tags = ['ai']
  handler.command = /^jadikomik$/i
  handler.limit = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
