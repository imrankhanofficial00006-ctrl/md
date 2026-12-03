// cr: Abdul MD
// tools/tools-rbg2 — ek file: metadata + code feature (gabungan se engine2/plugins/tools/tools-rbg2.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "removebg2"
  ],
  "category": "tools",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature removebg2 (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/tools").split('\\').join('/')
module.exports = __hm.plugin("tools/tools-rbg2", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/tools-rbg2.js'
  const __hmExports = {};
  const { pixelcutRemove, removalAi } = require("../../lib/ext/lib/scrape/removebg.js");
  
  let handler = async (m, { conn, usedPrefix, command }) => {
    let q = m.quoted || m
    let mime = (q.msg || q).mimetype || ''
  
    if (!mime.startsWith('image/')) {
      throw `Reply / bhejein tasveer ke sath caption ${usedPrefix + command}`
    }
  
    await m.react('✨')
  
    let media = await q.download()
    if (!media) throw 'Failed! Fetch nahi ho saka Image'
  
    if (media.length > 5 * 1024 * 1024) {
      throw 'Size Image bohot bada hai (max 5MB)'
    }
  
    let result
  
    try {
      result = await pixelcutRemove(media)
    } catch {
      try {
        result = await removalAi(media)
      } catch {
        throw 'Failed remove background, thori der baad dobara try karein'
      }
    }
  
    let caption = `
  — remove background —
  
  ❀ status :
  Kamyabi se delete ho gaya
  `.trim()
  
    await conn.sendMessage(
      m.chat,
      {
        image: result,
        caption
      },
      { quoted: m }
    )
  
    await m.react('✅')
  }
  
  handler.help = ['removebg2']
  handler.tags = ['tools']
  handler.command = /^removebg2?$/i
  handler.limit = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
