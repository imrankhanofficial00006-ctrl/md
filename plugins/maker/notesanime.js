// cr: Abdul MD
// maker/notesanime — ek file: metadata + code feature (gabungan se engine1/plugins/maker/notesanime.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "notesanime",
  "command": [
    "notesanime",
    "na",
    "animenote"
  ],
  "category": "maker",
  "desc": "banayein quote gaya Note Text Hand mein Book notes ala anime",
  "usage": ".notesanime <teks>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/maker").split('\\').join('/')
module.exports = __hm.plugin("maker/notesanime", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/notesanime.js'
  const module = { exports: {} }; const exports = module.exports;
  const { createCanvas, loadImage, GlobalFonts } = require('@napi-rs/canvas')
  const fetch = require("../../lib/fetchcompat.js")
  
  const FONT_URL = 'https://raw.githubusercontent.com/googlefonts/caveat/main/fonts/ttf/Caveat-Regular.ttf'
  const BG_URL = 'https://raw.githubusercontent.com/fiturmediafire-beep/Hsn-ai-Tourl/main/uploads/1784474594305-ba412faf.jpg'
  const FONT_NAME = 'CaveatHW'
  
  const FONT_SIZE_MAX = 70
  const FONT_SIZE_MIN = 22
  const LINE_HEIGHT = 1.25
  
  const CENTER_X = 375
  const CENTER_Y = 430
  const MAX_WIDTH = 495
  const MAX_HEIGHT = 335
  
  const ROTATION = (-30 * Math.PI) / 180
  const SKEW_X = Math.tan((30 * Math.PI) / 180)
  
  const TEXT_COLOR = '#848484'
  
  const pluginConfig = {
      name: 'notesanime',
      alias: ['na', 'animenote'],
      category: 'maker',
      description: 'Banayein quote gaya note Text Hand mein Book notes ala anime',
      usage: '.notesanime <text>',
      example: '.notesanime The first step is always the hardest',
      cooldown: 5,
      energi: 1,
      isEnabled: true
  }
  
  let fontLoaded = false
  
  async function bufferFromUrl(url) {
      const res = await fetch(url)
      if (!res.ok) throw new Error(`Nakaam fetch: ${url}`)
      return Buffer.from(await res.arrayBuffer())
  }
  
  async function registerFonts() {
      if (fontLoaded) return
      const font = await bufferFromUrl(FONT_URL)
      GlobalFonts.register(font, FONT_NAME)
      fontLoaded = true
  }
  
  function breakLongWord(ctx, word, maxWidth) {
      // Broken Word per Character agar ek Word sirf ho chuka zyada chauda se maxWidth
      let parts = []
      let cur = ''
      for (const ch of word) {
          const test = cur + ch
          if (ctx.measureText(test).width > maxWidth && cur.length) {
              parts.push(cur)
              cur = ch
          } else {
              cur = test
          }
      }
      if (cur.length) parts.push(cur)
      return parts
  }
  
  function wrapLines(ctx, text, maxWidth) {
      const words = text.split(' ')
      let lines = []
      let cur = []
  
      for (const word of words) {
          if (ctx.measureText(word).width > maxWidth) {
              // Word ye akela sirf ho chuka kepanjangan, zaroori hai dipecah paksa
              if (cur.length) {
                  lines.push(cur.join(' '))
                  cur = []
              }
              const chunks = breakLongWord(ctx, word, maxWidth)
              chunks.forEach((chunk, i) => {
                  if (i === chunks.length - 1) {
                      cur = [chunk]
                  } else {
                      lines.push(chunk)
                  }
              })
              continue
          }
  
          const test = [...cur, word].join(' ')
          if (ctx.measureText(test).width > maxWidth && cur.length) {
              lines.push(cur.join(' '))
              cur = [word]
          } else {
              cur.push(word)
          }
      }
  
      if (cur.length) lines.push(cur.join(' '))
      return lines
  }
  
  function calcFont(ctx, text, maxWidth, maxHeight) {
      for (let size = FONT_SIZE_MAX; size >= FONT_SIZE_MIN; size--) {
          ctx.font = `${size}px ${FONT_NAME}`
          const lines = wrapLines(ctx, text, maxWidth)
          const h = lines.length * size * LINE_HEIGHT
          if (h <= maxHeight) return { size, lines }
      }
      ctx.font = `${FONT_SIZE_MIN}px ${FONT_NAME}`
      return { size: FONT_SIZE_MIN, lines: wrapLines(ctx, text, maxWidth) }
  }
  
  async function handler(m, { sock }) {
      const text = m.body.split(' ').slice(1).join(' ').trim()
  
      if (!text) {
          return m.reply(
              `⭐ *Abdul MD Note Quote*\n\n` +
              `Fufu~ Chahte hain nulis kya mein Book catatannya senpai?\n\n` +
              `*Istemal ka tareeqa:*\n` +
              `*.notesanime <text>*\n\n` +
              `_Misaal: .notesanime The first step is always the hardest_\n\n` +
              `> "Ai loves you~!" ⭐`
          )
      }
  
      m.react('⭐')
  
      try {
          await registerFonts()
  
          const bg = await loadImage(await bufferFromUrl(BG_URL))
          const canvas = createCanvas(bg.width, bg.height)
          const ctx = canvas.getContext('2d')
  
          ctx.drawImage(bg, 0, 0)
  
          const result = calcFont(ctx, text, MAX_WIDTH, MAX_HEIGHT)
  
          ctx.font = `${result.size}px ${FONT_NAME}`
          ctx.fillStyle = TEXT_COLOR
          ctx.textAlign = 'center'
          ctx.textBaseline = 'middle'
  
          ctx.save()
          ctx.translate(CENTER_X, CENTER_Y)
          ctx.rotate(ROTATION)
          ctx.transform(1, 0, SKEW_X, 1, 0, 0)
  
          const lineHeight = result.size * LINE_HEIGHT
          let y = -((result.lines.length - 1) * lineHeight) / 2
  
          for (const line of result.lines) {
              ctx.fillText(line, 0, y)
              y += lineHeight
          }
  
          ctx.restore()
  
          const buffer = await canvas.encode('jpeg')
  
          m.react('💛')
          await sock.sendMessage(m.chat, {
              image: buffer,
              caption:
                  `⭐ *Abdul MD Note Quote*\n\n` +
                  `Fufu~ Note aap ho chuka toh~\n` +
                  `Umeed hai Word-katanya nempel lagatar mein Heart ya~\n\n` +
                  `> _"Ai loves you~!"_ ⭐`
          }, { quoted: m })
  
      } catch (e) {
          console.log('[notesanime] error:', e.message)
          m.react('❌')
          m.reply(
              `❌ *Abdul MD Udas...*\n\n` +
              `Muu~ Nakaam banayein note , senpai...\n` +
              `> ${e.message}`
          )
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})
