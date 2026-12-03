// cr: Abdul MD
// maker/hazzard — ek file: metadata + code feature (gabungan se engine1/plugins/maker/hazzard.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "hazzard",
  "command": [
    "hazzard",
    "hazard",
    "halfmirror",
    "symmetry"
  ],
  "category": "maker",
  "desc": "Setengah Image normal, setengah di-mirror (horizontal/vertikal)",
  "usage": ".hazzard <h/v> (reply Image)",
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
module.exports = __hm.plugin("maker/hazzard", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/hazzard.js'
  const module = { exports: {} }; const exports = module.exports;
  const sharp = require('sharp')
  
  const pluginConfig = {
      name: 'hazzard',
      alias: ['hazard', 'halfmirror', 'symmetry'],
      category: 'maker',
      description: 'Setengah tasveer normal, setengah di-mirror (horizontal/vertikal)',
      usage: '.hazzard <h/v> (reply tasveer)',
      example: '.hazzard h\n.hazzard v',
      cooldown: 5,
      energi: 1,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      const isImage = m.isImage || (m.quoted?.type === 'imageMessage')
      if (!isImage) return m.reply(
          `✨ *ʜᴀᴢᴢᴀʀᴅ*\n\n` +
          `> Reply ya bhejein tasveer pehle ya! 🎤\n\n` +
          `╭┈┈⬡「 📋 *ᴍᴏᴅᴇ* 」\n` +
          `┃ \`${m.prefix}hazzard h\` — Left normal, right mirror ↔️\n` +
          `┃ \`${m.prefix}hazzard v\` — Upar normal, neeche mirror ↕️\n` +
          `╰┈┈┈┈┈┈┈┈⬡`
      )
  
      const arg = (m.args?.[0] || 'h').toLowerCase()
      const isVertical = arg === 'v' || arg === 'vertical'
      const modeLabel = isVertical ? 'Vertikal ↕️' : 'Horizontal ↔️'
  
      m.react('🕕')
  
      try {
          const buffer = m.quoted ? await m.quoted.download() : await m.download()
  
          const meta = await sharp(buffer).metadata()
          const { width, height } = meta
  
          if (isVertical) {
              const halfH = Math.floor(height / 2)
  
              const topHalf = await sharp(buffer)
                  .extract({ left: 0, top: 0, width, height: halfH })
                  .toBuffer()
  
              const bottomMirror = await sharp(topHalf)
                  .flip()
                  .toBuffer()
  
              const totalHeight = halfH * 2
  
              const outBuffer = await sharp({
                  create: {
                      width,
                      height: totalHeight,
                      channels: 4,
                      background: { r: 0, g: 0, b: 0, alpha: 0 }
                  }
              })
                  .composite([
                      { input: topHalf,      top: 0,      left: 0 },
                      { input: bottomMirror, top: halfH,  left: 0 }
                  ])
                  .jpeg({ quality: 90 })
                  .toBuffer()
  
              m.react('✨')
              return sock.sendMessage(m.chat, {
                  image: outBuffer,
                  caption: `✨ *ʜᴀᴢᴢᴀʀᴅ*\n\n> Mode: ${modeLabel}\n> Upar normal · Neeche mirror 🎤`
              }, { quoted: m })
  
          } else {
              const halfW = Math.floor(width / 2)
  
              const leftHalf = await sharp(buffer)
                  .extract({ left: 0, top: 0, width: halfW, height })
                  .toBuffer()
  
              const rightMirror = await sharp(leftHalf)
                  .flop()
                  .toBuffer()
  
              const totalWidth = halfW * 2
  
              const outBuffer = await sharp({
                  create: {
                      width: totalWidth,
                      height,
                      channels: 4,
                      background: { r: 0, g: 0, b: 0, alpha: 0 }
                  }
              })
                  .composite([
                      { input: leftHalf,    top: 0, left: 0     },
                      { input: rightMirror, top: 0, left: halfW }
                  ])
                  .jpeg({ quality: 90 })
                  .toBuffer()
  
              m.react('✨')
              return sock.sendMessage(m.chat, {
                  image: outBuffer,
                  caption: `✨ *ʜᴀᴢᴢᴀʀᴅ*\n\n> Mode: ${modeLabel}\n> Left normal · Right mirror 🎤`
              }, { quoted: m })
          }
  
      } catch (e) {
          m.react('❌')
          m.reply(`❌ *ʜᴀᴢᴢᴀʀᴅ*\n\n> Process karne mein nakami hui tasveer.\n> \`${e.message}\``)
      }
  }
  
  module.exports = { config: pluginConfig, handler }
  return module.exports
})
