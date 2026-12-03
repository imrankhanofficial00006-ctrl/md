// cr: Abdul MD
// sticker/bratemon — ek file: metadata + code feature (gabungan se engine1/plugins/sticker/bratemon.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "bratemon",
  "command": [
    "bratemon",
    "bratemontext"
  ],
  "category": "sticker",
  "desc": "banayein sticker Doraemon ke sath Text mein Board",
  "usage": ".bratemon <text>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 10,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/sticker").split('\\').join('/')
module.exports = __hm.plugin("sticker/bratemon", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/bratemon.js'
  const module = { exports: {} }; const exports = module.exports;
  const { createCanvas, loadImage } = require('@napi-rs/canvas')
  const axios = require('axios')
  const config = require("../../lib/ext/config.js")
  
  const pluginConfig = {
      name: 'bratemon',
      alias: ['bratemontext'],
      category: 'sticker',
      description: 'Bana raha sticker Doraemon ke sath text mein Board',
      usage: '.bratemon <text>',
      example: '.bratemon Hai tamam',
      cooldown: 10,
      energi: 1,
      isEnabled: true
  }
  
  function getWrappedLines(ctx, text, maxWidth) {
      const words = text.split(' ')
      const lines = []
      let currentLine = ''
  
      for (const word of words) {
          if (ctx.measureText(word).width > maxWidth) {
              if (currentLine) { lines.push(currentLine); currentLine = '' }
              let charLine = ''
              for (const char of word) {
                  if (ctx.measureText(charLine + char).width > maxWidth) {
                      lines.push(charLine)
                      charLine = char
                  } else {
                      charLine += char
                  }
              }
              if (charLine) currentLine = charLine
          } else {
              const test = currentLine ? `${currentLine} ${word}` : word
              if (ctx.measureText(test).width > maxWidth && currentLine) {
                  lines.push(currentLine)
                  currentLine = word
              } else {
                  currentLine = test
              }
          }
      }
      if (currentLine) lines.push(currentLine)
      return lines
  }
  
  async function handler(m, { sock }) {
      const text = m.args.join(' ')
      if (!text) {
          return m.reply(`🤖 *ʙʀᴀᴛᴇᴍᴏɴ sᴛɪᴄᴋᴇʀ*\n\n> Text likhein\n\n\`Misaal: ${m.prefix}bratemon Hai sab\``)
      }
  
      m.react('🕕')
  
      try {
          const bgUrl = 'https://files.catbox.moe/22usaw.jpg'
          const response = await axios.get(bgUrl, { responseType: 'arraybuffer' })
          const bgImage = await loadImage(Buffer.from(response.data))
  
          const canvas = createCanvas(bgImage.width, bgImage.height)
          const ctx = canvas.getContext('2d')
  
          ctx.drawImage(bgImage, 0, 0)
  
          // Koordinat Board White (720x403)
          const boardX = 55
          const boardY = 35
          const boardW = 610
          const boardH = 148
  
          const padding = 15
          const textAreaW = boardW - padding * 2  // 580
          const textAreaH = boardH - padding * 2  // 118
  
          // Talash karein font size Biggest jo load karein
          let fontSize = 64
          let lines = []
  
          while (fontSize >= 10) {
              ctx.font = `bold ${fontSize}px Arial`
              lines = getWrappedLines(ctx, text, textAreaW)
              const lineHeight = fontSize * 1.2
              const totalH = lines.length * lineHeight
              if (totalH <= textAreaH) break
              fontSize -= 2
          }
  
          const lineHeight = fontSize * 1.2
          const totalH = lines.length * lineHeight
  
          // Center vertikal
          const startY = boardY + padding + (textAreaH - totalH) / 2 + fontSize
  
          ctx.font = `bold ${fontSize}px Arial`
          ctx.fillStyle = '#000000'
          ctx.textAlign = 'center'
          ctx.textBaseline = 'alphabetic'
  
          const centerX = boardX + padding + textAreaW / 2
  
          lines.forEach((line, i) => {
              ctx.fillText(line, centerX, startY + i * lineHeight)
          })
  
          const buffer = canvas.toBuffer('image/jpeg')
  
          await sock.sendImageAsSticker(m.chat, buffer, m, {
              packname: config.sticker.packname,
              author: config.sticker.author
          })
  
          m.react('✅')
      } catch (err) {
          console.error('Bratemon error:', err)
          m.react('❌')
          m.reply('❌ Failed! Create nahi ho saka sticker bratemon, thori der baad dobara try karein.\n> ' + err.message)
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})
