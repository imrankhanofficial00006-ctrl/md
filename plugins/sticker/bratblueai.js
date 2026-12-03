// cr: Abdul MD
// sticker/bratblueai — ek file: metadata + code feature (gabungan se engine1/plugins/sticker/bratblueai.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "bratblueai",
  "command": [
    "bratblueai",
    "bratblue",
    "bratai",
    "bratchara"
  ],
  "category": "sticker",
  "desc": "Hehe~ Ai buatin sticker Character Blue Archive ke sath speech bubble brat style~ ⭐",
  "usage": ".bratblueai <teks kamu>",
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
module.exports = __hm.plugin("sticker/bratblueai", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/bratblueai.js'
  const module = { exports: {} }; const exports = module.exports;
  const { createCanvas, loadImage } = require('@napi-rs/canvas')
  const axios = require('axios')
  const config = require("../../lib/ext/config.js")
  
  const pluginConfig = {
      name: 'bratblueai',
      alias: ['bratblue', 'bratai', 'bratchara'],
      category: 'sticker',
      description: 'Hehe~ Ai buatin sticker Character Blue Archive ke sath speech bubble brat style~ ⭐',
      usage: '.bratblueai <text aap>',
      example: '.bratblueai It\'s that I know absolutely nothing!',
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
          return m.reply(`*✨ ʙʀᴀᴛʙʟᴜᴇᴀɪ sᴛɪᴄᴋᴇʀ ✨*\n\nHehe~ aap bhool gaya nulis teksnya lho! ⭐\nAi nahi sakta hai banayein sticker baghair Quotes se aap~\n\n\`Misaal: ${m.prefix}bratblueai It's that I know absolutely nothing!\``)
      }
  
      m.react('⭐')
  
      try {
          const bgUrls = [
              'https://files.catbox.moe/09v6h3.jpg',
              'https://litter.catbox.moe/5bebt1.jpg',
              'https://tmpfiles.org/dl/wCwves7DlARr/file.jpg',
              'https://gofile.io/d/HKXMFz',
              'https://qu.ax/fSOOa',
              'https://put.icu/s/y5n15w4o.png',
              'https://c.termai.cc/i194/nzr0.png'
          ]
  
          let bgImage = null
          for (const url of bgUrls) {
              try {
                  const response = await axios.get(url, { responseType: 'arraybuffer', timeout: 8000 })
                  bgImage = await loadImage(Buffer.from(response.data))
                  break
              } catch (e) {
                  console.warn(`Bratblueai: Nakaam load se ${url}, trying link agla / Next...`)
              }
          }
  
          if (!bgImage) throw new Error('Sab link tasveer nakaam loaded')
  
          const canvas = createCanvas(bgImage.width, bgImage.height)
          const ctx = canvas.getContext('2d')
  
          ctx.drawImage(bgImage, 0, 0)
  
          const W = bgImage.width
          const H = bgImage.height
  
          // Speech bubble area — ki bunyad par image 1 (1024x1024)
          // Bubble kira2: x=55, y=18, w=925, h=227
          const bubbleX = Math.floor(W * 0.052)   // ~55px di 1024
          const bubbleY = Math.floor(H * 0.063)   // ~18px di 1024
          const bubbleW = Math.floor(W * 0.903)   // ~925px di 1024
          const bubbleH = Math.floor(H * 0.222)   // ~227px di 1024
  
          const padding = 20
  
          // Calculate karein Size font & wrap text agar load karein mein mein bubble
          let fontSize = Math.floor(bubbleH * 0.40)
          let lines = []
  
          while (fontSize >= 8) {
              ctx.font = `bold ${fontSize}px sans-serif`
              lines = getWrappedLines(ctx, text, bubbleW - padding * 2)
              const lineHeight = fontSize * 1.25
              const totalH = lines.length * lineHeight
              if (totalH <= bubbleH - padding * 2) break
              fontSize -= 1
          }
  
          const lineHeight = fontSize * 1.25
          const totalTextH = lines.length * lineHeight
  
          // Position text: center horizontal & vertikal mein bubble
          const startY = bubbleY + (bubbleH - totalTextH) / 2 + fontSize * 0.85
          const centerX = bubbleX + bubbleW / 2
  
          ctx.font = `bold ${fontSize}px sans-serif`
          ctx.fillStyle = '#1a1a1a'
          ctx.textAlign = 'center'
          ctx.textBaseline = 'alphabetic'
  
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
          console.error('Bratblueai error:', err)
          m.react('❌')
          m.reply(`Aduh~ Ai nakaam banayein stickernya ye... koshish karein dobara baad mein ya! ⭐\n> ${err.message}`)
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})
