// cr: Abdul MD
// ai/ai-nanobana — ek file: metadata + code feature (gabungan se engine2/plugins/ai/ai-nanobana.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "editimage"
  ],
  "category": "tools",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature editimage (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/ai-nanobana", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ai-nanobana.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const fs = __hmDef(require("fs"));
  const axios = __hmDef(require("axios"));
  const FormData = __hmDef(require("form-data"));
  
  async function uguu(filePath) {
    const form = new FormData()
    form.append('files[]', fs.createReadStream(filePath))
    const { data } = await axios.post('https://uguu.se/upload', form, {
      headers: { ...form.getHeaders() }
    })
    return data.files[0].url
  }
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
    await m.react('✨')
  
    let q = m.quoted ? m.quoted : m
  
    if (q.mtype !== 'imageMessage') {
      return conn.reply(
        m.chat,
        `*Misaal :* reply tasveer + ${usedPrefix + command} Tabdeel karein toh muskurana`,
        m
      )
    }
  
    if (!text) {
      return conn.reply(
        m.chat,
        `*Misaal :* reply tasveer + ${usedPrefix + command} Tabdeel karein toh muskurana`,
        m
      )
    }
  
    let media = await q.download()
    let tmp = './tmp_' + Date.now() + '.jpg'
    fs.writeFileSync(tmp, media)
  
    let urlGambar = await uguu(tmp)
    fs.unlinkSync(tmp)
  
    let url = `${global.APIs.faa}/faa/nano-banana?url=${encodeURIComponent(urlGambar)}&prompt=${encodeURIComponent(text)}`
    let res = await fetch(url)
  
    if (!res.ok) return
  
    let buffer = Buffer.from(await res.arrayBuffer())
    await conn.sendFile(m.chat, buffer, 'edit.png', '', m)
  }
  
  handler.help = ['editimage', 'nanobanana']
  handler.tags = ['ai']
  handler.command = /^(editimage|nanobanana)$/i
  handler.limit = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
