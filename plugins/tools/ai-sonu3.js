// cr: Abdul MD
// ai/ai-sonu3 — ek file: metadata + code feature (gabungan se engine2/plugins/ai/ai-sonu3.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "sonu3"
  ],
  "category": "tools",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature sonu3 (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/ai-sonu3", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ai-sonu3.js'
  const __hmExports = {};
  
  let handler = async (m, { conn, text, usedPrefix, command }) => {
  if (!text) throw `Daalein prompt!\nMisaal: ${usedPrefix + command} A woman running`
  m.reply('Ho raha processing, meherbani kar ke intezar karein...')
  try {
  let res = await fetch(`https://omegatech-api.dixonomega.tech/api/ai/sonu3?action=full&prompt=${encodeURIComponent(text)}`)
  let json = await res.json()
  if (!json.success) throw 'Data fetch karne mein error aa gaya se API'
  let { title, tags, duration, thumbnail, url, lyrics, source, attribution } = json
  let caption = `*SONU 3 AI MUSIC*\n\n`
  caption += `*Title:* ${title}\n`
  caption += `*Tags:* ${tags}\n`
  caption += `*Duration:* ${duration} seconds\n`
  caption += `*Source:* ${source}\n`
  caption += `*Attribution:* ${attribution}\n\n`
  caption += `*Lyrics:*\n${lyrics}`
  await conn.sendMessage(m.chat, { image: { url: thumbnail }, caption: caption }, { quoted: m })
  await conn.sendMessage(m.chat, { audio: { url: url }, mimetype: 'audio/mpeg', fileName: `${title}.mp3` }, { quoted: m })
  } catch (e) {
  throw 'Error aa gaya hai System'
  }
  }
  
  handler.help = ['sonu3']
  handler.tags = ['ai']
  handler.command = /^(sonu3)$/i
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
