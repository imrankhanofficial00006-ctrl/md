// cr: Abdul MD
// ai/ai-editimg — ek file: metadata + code feature (gabungan se engine2/plugins/ai/ai-editimg.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "editimg"
  ],
  "category": "tools",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature editimg (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/ai-editimg", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ai-editimg.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const FormData = __hmDef(require("form-data"));
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
    try {
      // Lein quoted ya paigham khud
      let q = m.quoted ? m.quoted : m
      let mime = (q.msg || q).mimetype || q.mediaType || ''
  
      // Prompt edit
      let prompt = (text || '').trim()
      if (!prompt) prompt = 'Edit Character ye toh muskurana'
  
      let imageUrl = null
  
      // Agar user reply Photo
      if (/image/.test(mime)) {
        let media = await q.download()
        if (!media) throw 'Failed! Download nahi ho saka media!'
  
        let form = new FormData()
        form.append('files[]', media, { filename: 'upload.' + mime.split('/')[1] })
  
        let upload = await axios.post('https://uguu.se/upload.php', form, {
          headers: form.getHeaders()
        })
  
        imageUrl = upload?.data?.files?.[0]?.url
        if (!imageUrl) throw 'Failed upload ke Uguu!'
      } else {
        // Check karein agar user bhejein URL tasveer di text
        let urlMatch = (text || '').match(/https?:\/\/\S+/)
        if (urlMatch) {
          imageUrl = urlMatch[0]
          // Delete karein URL se prompt, sisain Quotes edit
          prompt = text.replace(imageUrl, '').trim() || prompt
        }
      }
  
      if (!imageUrl) {
        throw `Bhejein / reply Photo jo chahte hain diedit ke sath caption:\n` +
              `${usedPrefix + command} <prompt>\n\n` +
              `Misaal:\n${usedPrefix + command} Edit Character ye toh muskurana`
      }
  
      await m.reply('Thora intezar karein, ho raha mengedit Photo...')
  
      // Panggil API Faa edit Photo
      let apiUrl = `https://api-faa.my.id/faa/editfoto?url=${encodeURIComponent(imageUrl)}&prompt=${encodeURIComponent(prompt)}`
      let res = await axios.get(apiUrl, {
        responseType: 'arraybuffer' // asumsi Reply berupa tasveer
      })
  
      if (!res.data) throw 'Failed mengedit Photo!'
  
      await conn.sendFile(
        m.chat,
        res.data,
        'edit.jpg',
        `Khatam mengedit Photo ✨`,
        m
      )
    } catch (e) {
      console.error(e)
      m.reply(typeof e === 'string' ? e : 'Occurred error, thori der baad dobara try karein.')
    }
  }
  
  handler.help = ['editimg <prompt> (reply foto)']
  handler.tags = ['ai', 'tools']
  handler.command = /^editimg$/i
  handler.limit = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
