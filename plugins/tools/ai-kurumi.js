// cr: Abdul MD
// ai/ai-kurumi — ek file: metadata + code feature (gabungan se engine2/plugins/ai/ai-kurumi.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "kurumi"
  ],
  "category": "tools",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature kurumi (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/ai-kurumi", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ai-kurumi.js'
  const __hmExports = {};
  
  let handler = async (m, { conn, text }) => {
    if (!text) return m.reply("Meherbani kar ke Text likhein.\nExample: .kurumi aap kaun?")
  
    try {
      const prompt = encodeURIComponent(
        "Aap hai Abdul MD Tokisaki se anime Date A Live. " +
        "Aap baat kar raha hai ke sath gaya cute, thora naughty, friendly, halka garam, " +
        "kabhi kabhi menggoda, aur mat mentioning khud ke taur par AI."
      )
  
      const query = encodeURIComponent(text)
      const url = `https://api.deline.web.id/ai/openai?text=${query}&prompt=${prompt}`
  
      const res = await fetch(url)
      const data = await res.json()
  
      if (!data.status || !data.result) {
        return m.reply("AI Abdul MD nahi merespon.")
      }
  
      await conn.sendMessage(m.chat, {
        text: data.result,
        contextInfo: {
          externalAdReply: {
            title: "Abdul MD Tokisaki AI",
            thumbnailUrl: (/^https?:\/\//.test(String(global.thumbnail || '')) && global.thumbnail) || 'https://img3.pixhost.to/images/6927/798844258_media_1793795404996.jpg',
            mediaType: 1,
            renderLargerThumbnail: true
          }
        }
      }, { quoted: m })
  
    } catch (err) {
      console.error(err)
      m.reply("Occurred error waqt contacting AI Abdul MD.")
    }
  }
  
  handler.help = ['kurumi <teks>']
  handler.tags = ['ai']
  handler.command = /^kurumi$/i
  handler.limit = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
