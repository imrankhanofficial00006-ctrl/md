// cr: Abdul MD
// maker/maker-News — ek file: metadata + code feature (gabungan se engine2/plugins/maker/maker-News.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "berita",
    "beritamaker"
  ],
  "category": "maker",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature News (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/maker").split('\\').join('/')
module.exports = __hm.plugin("maker/maker-berita", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/maker-berita.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  
  async function uploadUguu(buffer) {
    const form = new FormData()
    form.append('files[]', new Blob([buffer]), 'image.jpg')
  
    const res = await fetch('https://uguu.se/upload.php', {
      method: 'POST',
      body: form
    })
  
    const json = await res.json()
    if (!json.success) throw new Error('Upload nakaam')
  
    return json.files[0].url
  }
  
  const handler = async (m, { conn, text, usedPrefix, command }) => {
    let judul = ''
    let urlGambar = ''
  
    try {
      if (
        m.quoted?.mimetype?.startsWith('image/') ||
        m.mimetype?.startsWith('image/')
      ) {
        judul = text.trim()
  
        if (!judul) {
          return conn.reply(
            m.chat,
            `Gunakan:\n${usedPrefix}${command} <unwan>\n\nReply ya bhejein tasveer ke sath caption command.`,
            m
          )
        }
  
        m.react('📤')
  
        const q = m.quoted || m
        const media = await q.download()
  
        if (!media) throw new Error('Download karne mein nakami hui tasveer')
  
        urlGambar = await uploadUguu(media)
      } else {
        if (!text) {
          return conn.reply(
            m.chat,
            `Gunakan:\n${usedPrefix}${command} <unwan>|<url tasveer>\n\nYa reply tasveer ke sath:\n${usedPrefix}${command} <unwan>`,
            m
          )
        }
  
        const parts = text.split('|')
  
        if (parts.length < 2) {
          return conn.reply(
            m.chat,
            `Format:\n${usedPrefix}${command} <unwan>|<url tasveer>`,
            m
          )
        }
  
        judul = parts[0].trim()
        urlGambar = parts[1].trim()
      }
  
      m.react('🔄')
  
      const apiUrl =
        `https://api-nanzz.my.id/docs/api/maker/berita.php?text=${encodeURIComponent(judul)}&url=${encodeURIComponent(urlGambar)}`
  
      const response = await axios.get(apiUrl, {
        responseType: 'arraybuffer',
        timeout: 30000
      })
  
      await conn.sendMessage(
        m.chat,
        {
          image: Buffer.from(response.data),
          caption: `— News maker —
 
 ❀ unwan: ${judul}`
        },
        { quoted: m }
      )
  
      m.react('✅')
    } catch (e) {
      console.error(e)
      m.react('❌')
      conn.reply(m.chat, `Error: ${e.message || e}`, m)
    }
  }
  
  handler.help = ['berita']
  handler.tags = ['maker']
  handler.command = /^(berita|beritamaker)$/i
  handler.limit = true
  handler.register = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
