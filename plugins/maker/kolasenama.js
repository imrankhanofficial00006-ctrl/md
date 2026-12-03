// cr: Abdul MD
// maker/kolasenama — ek file: metadata + code feature (gabungan se engine1/plugins/maker/kolasenama.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "kolasenama",
  "command": [
    "kolasenama",
    "knama",
    "vcollagename",
    "vcn"
  ],
  "category": "maker",
  "desc": "banayein kolase vertikal 1:2 ke sath Text beech mein",
  "usage": ".kolasenama <teks/[none]> (reply Image)",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 10,
  "energi": 2,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/maker").split('\\').join('/')
module.exports = __hm.plugin("maker/kolasenama", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/kolasenama.js'
  const module = { exports: {} }; const exports = module.exports;
  const sharp = require('sharp');
  
  const pluginConfig = {
      name: 'kolasenama',
      alias: ['knama', 'vcollagename', 'vcn'],
      category: 'maker',
      description: 'Banayein kolase vertikal 1:2 ke sath text beech mein',
      usage: '.kolasenama <text/[none]> (reply tasveer)',
      example: '.kolasenama Abdul MD',
      cooldown: 10,
      energi: 2,
      isEnabled: true
  }
  
  async function handler(m, { sock }) {
      // 1. Check karein Media
      const isImage = m.isImage || (m.quoted && m.quoted.type === 'imageMessage')
      if (!isImage) return m.reply(`✨ *Abdul MD Collage*\n\n> Reply ya bhejein tasveer pehle ya! 🎤`)
  
      // 2. Check karein Args (Mandatory Fill karein)
      const input = m.args.join(' ')
      if (!input) {
          return m.reply(
              `✨ *Abdul MD Collage*\n\n` +
              `╭───〔 📝 *ɪɴsᴛʀᴜᴋsɪ* 〕───⬡\n` +
              `┃ Istemal karein format: *${m.prefix}${m.command}* [text]\n` +
              `┃\n` +
              `┃ 💡 *Tips:* \n` +
              `┃ • Type karein *[none]* agar chahte hain baghair text\n` +
              `┃ • Max 20 Character agar neat\n` +
              `┃\n` +
              `┃ Misaal: *${m.prefix}${m.command} Abdul MD*\n` +
              `╰────────────────────────⬡`
          );
      }
      
      // 3. Logika [none] vs Text Normal
      const text = (input === '[none]') ? '' : input
      
      if (text.length > 20) return m.reply('❌ *Ehh~* Text kepanjangan! Max 20 Character ya~ 🥺')
  
      m.react('🕕')
  
      try {
          let buffer = m.quoted ? await m.quoted.download() : await m.download()
          if (!buffer) throw new Error('Nakaam download tasveer')
  
          const metadata = await sharp(buffer).metadata()
          const width = metadata.width
          const height = metadata.height
          const canvasHeight = height * 2
          
          let layers = [
              { input: buffer, top: 0, left: 0 },
              { input: buffer, top: height, left: 0 }
          ]
  
          // Add karein overlay text sirf agar nahi hai [none]
          if (text !== '') {
              const fontSize = Math.round(width * 0.1)
              const svgText = `
              <svg width="${width}" height="${canvasHeight}">
                  <style>
                      .title { fill: #fff; font-size: ${fontSize}px; font-family: sans-serif; font-weight: bold; text-anchor: middle; }
                      .shadow { fill: rgba(0,0,0,0.6); font-size: ${fontSize}px; font-family: sans-serif; font-weight: bold; text-anchor: middle; filter: blur(3px); }
                  </style>
                  <text x="${width / 2}" y="${canvasHeight / 2 + (fontSize / 3)}" class="shadow">${text}</text>
                  <text x="${width / 2}" y="${canvasHeight / 2 + (fontSize / 3)}" class="title">${text}</text>
              </svg>`
              layers.push({ input: Buffer.from(svgText), top: 0, left: 0 })
          }
  
          const outBuffer = await sharp({
              create: {
                  width: width,
                  height: canvasHeight,
                  channels: 4,
                  background: { r: 0, g: 0, b: 0, alpha: 0 }
              }
          })
          .composite(layers)
          .jpeg()
          .toBuffer()
  
          m.react('✨')
          
          return sock.sendMessage(m.chat, {
              image: outBuffer,
              caption: `✨ *Abdul MD Collage*\n\n> Kolase vertikal kamyab banaya gaya! 🎤`
          }, { quoted: m })
  
      } catch (error) {
          console.log(error.message)
          m.react('❌')
          m.reply(`❌ *Abdul MD Error*\n\n> ${error.message}`)
      }
  }
  
  module.exports = { config: pluginConfig, handler }
  return module.exports
})
