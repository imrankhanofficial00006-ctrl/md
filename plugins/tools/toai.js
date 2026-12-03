// cr: Abdul MD
// ai/toai — ek file: metadata + code feature (gabungan se engine2/plugins/ai/toai.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "aisticker",
    "sai",
    "stickerai",
    "toai",
    "toaisticker"
  ],
  "category": "tools",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature toai (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/ai").split('\\').join('/')
module.exports = __hm.plugin("ai/toai", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/toai.js'
  const __hmExports = {};
  let handler = async (m, { conn }) => {
    if (!m.quoted) return m.reply('Reply sticker normal jo chahte hain dijadiin AI sticker ')
  
    let q = m.quoted
    let mime = q.mimetype || q.msg?.mimetype || ''
  
    if (!/webp/i.test(mime)) {
      return m.reply('Reply sticker webp yaa')
    }
  
    try {
      await m.react?.('🕒')
  
      let buffer = await q.download()
      if (!buffer) throw new Error('Nakaam download sticker')
  
      await conn.sendMessage(
        m.chat,
        {
          sticker: buffer,
          mimetype: 'image/webp',
          isAiSticker: true
        },
        { quoted: m }
      )
  
      await m.react?.('✅')
    } catch (e) {
      await m.react?.('❌')
      m.reply(`Nakaam banayein AI sticker:\n${e.message}`)
    }
  }
  
  handler.help = ['toaisticker']
  handler.tags = ['sticker']
  handler.command = /^(toai(sticker)?|aisticker|stickerai|sai)$/i
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
