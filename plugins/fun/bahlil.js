// cr: Abdul MD
// fun/bahlil — ek file: metadata + code feature (gabungan se engine2/plugins/fun/bahlil.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "bahlil"
  ],
  "category": "fun",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature bahlil (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/bahlil", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/bahlil.js'
  const __hmExports = {};
  /**
   * Maker Brat Bahlil
   * Type   : Plugins ESM
   * Fixed  : Abdul MD
   */
  
  const { createCanvas, loadImage } = require("@napi-rs/canvas");
  
  let handler = async (m, { text, conn, usedPrefix, command }) => {
    if (!text) {
      return conn.sendMessage(
        m.chat,
        { text: `✨ Misaal:\n${usedPrefix + command} Salam member` },
        { quoted: global.fkontak || m }
      )
    }
  
    await m.react('✨')
  
    try {
      const imageUrl = 'https://i.ibb.co/JwT2QFvY/elaina-md.jpg'
  
      const res = await fetch(imageUrl)
      if (!res.ok) throw new Error(`Nakaam fetch tasveer: ${res.status}`)
  
      const buffer = Buffer.from(await res.arrayBuffer())
      const img = await loadImage(buffer)
  
      const canvas = createCanvas(img.width, img.height)
      const ctx = canvas.getContext('2d')
  
      ctx.drawImage(img, 0, 0, img.width, img.height)
  
      const boardX = img.width * 0.18
      const boardY = img.height * 0.55
      const boardW = img.width * 0.64
      const boardH = img.height * 0.30
  
      const padding = boardW * 0.08
      const textAreaW = boardW - padding * 2
  
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillStyle = '#000'
  
      function wrapLines(ctx, text, maxWidth) {
        const words = String(text).trim().split(/\s+/)
        const lines = []
        let line = ''
  
        for (const word of words) {
          const test = line ? `${line} ${word}` : word
  
          if (ctx.measureText(test).width > maxWidth && line) {
            lines.push(line)
            line = word
          } else {
            line = test
          }
        }
  
        if (line) lines.push(line)
        return lines
      }
  
      let fontSize = 80
      let lines = []
  
      while (fontSize > 30) {
        ctx.font = `500 ${fontSize}px Arial`
        lines = wrapLines(ctx, text, textAreaW)
  
        const lineHeight = fontSize * 1.05
        if (lines.length <= 3 && lines.length * lineHeight <= boardH) break
  
        fontSize--
      }
  
      ctx.font = `500 ${fontSize}px Arial`
  
      ctx.shadowColor = 'rgba(0,0,0,.12)'
      ctx.shadowBlur = 2
      ctx.shadowOffsetX = 1
      ctx.shadowOffsetY = 1
  
      const lineHeight = fontSize * 1.05
      const showLines = lines.slice(0, 3)
  
      const startY =
        boardY +
        boardH / 2 -
        (showLines.length * lineHeight) / 2 +
        lineHeight * 0.38
  
      showLines.forEach((line, i) => {
        ctx.fillText(
          line,
          boardX + boardW / 2,
          startY + i * lineHeight
        )
      })
  
      const pngBuffer = canvas.toBuffer('image/png')
  
      await conn.sendSticker(
        m.chat,
        pngBuffer,
        global.fkontak || m,
        {
          packname: global.stickpack || global.namebot,
          packpublish: global.stickauth || global.author
        }
      )
  
      await m.react('✅')
    } catch (e) {
      console.error(e)
      await m.react('❌')
  
      conn.sendMessage(
        m.chat,
        { text: '❌ Nakaam bana raha Sticker Brat Bahlil.' },
        { quoted: global.fkontak || m }
      )
    }
  }
  
  handler.help = ['bahlil', 'bratbahlil']
  handler.tags = ['maker']
  handler.command = /^(bahlil|bratbahlil)$/i
  handler.limit = true
  handler.register = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
