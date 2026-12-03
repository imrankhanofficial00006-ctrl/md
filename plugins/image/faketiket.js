// cr: Abdul MD
// canvas/faketiket — ek file: metadata + code feature (gabungan se engine7/plugins/canvas/faketiket.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "faketiket",
  "command": [
    "faketiket",
    "tiketfake",
    "faketicket",
    "fakepesawat"
  ],
  "category": "image",
  "desc": "Banayein fake tiket Airplane (banayein Content/gaguan sirf)",
  "usage": ".faketiket <dari> | <tujuan> | <nama>",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 8,
  "energi": 1,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/canvas").split('\\').join('/')
module.exports = __hm.plugin("canvas/faketiket", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/faketiket.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { createCanvas, loadImage } = require("@napi-rs/canvas");
  const axios = __hmDef(require("axios"));
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  
  const pluginConfig = {
      name: 'faketiket',
      alias: ['tiketfake', 'faketicket', 'fakepesawat'],
      category: 'image',
      description: 'Banayein fake tiket Airplane (banayein Content/gaguan sirf)',
      usage: '.faketiket <se> | <tujuan> | <naam>',
      example: '.faketiket Jakarta | Tokyo | Abdul MD',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 8,
      energi: 1,
      isEnabled: true
  }
  
  const TEMPLATE_URL = 'https://i.imgur.com/tiket-template.png'
  
  async function generateFakeTiket(dari, tujuan, nama) {
      const templateBuffer = await axios.get(TEMPLATE_URL, { responseType: 'arraybuffer' })
      const template = await loadImage(Buffer.from(templateBuffer.data))
      
      const canvas = createCanvas(template.width, template.height)
      const ctx = canvas.getContext('2d')
      
      ctx.drawImage(template, 0, 0)
      
      ctx.font = 'bold 18px "Arial"'
      ctx.fillStyle = '#000000'
      ctx.textAlign = 'center'
      
      // Se
      ctx.fillText(dari.toUpperCase(), canvas.width / 4, 150)
      
      // Destination
      ctx.fillText(tujuan.toUpperCase(), canvas.width * 3 / 4, 150)
      
      // Naam Passenger
      ctx.font = 'bold 14px "Arial"'
      ctx.fillText(nama.toUpperCase(), canvas.width / 2, 220)
      
      // Number penerbangan random
      const flightNo = 'ZT' + Math.floor(Math.random() * 900 + 100)
      ctx.fillText(flightNo, canvas.width / 2, 260)
      
      // Gate random
      const gate = String.fromCharCode(65 + Math.floor(Math.random() * 26)) + Math.floor(Math.random() * 30 + 1)
      ctx.fillText(gate, canvas.width / 2, 300)
      
      // Seat random
      const seat = String.fromCharCode(65 + Math.floor(Math.random() * 10)) + Math.floor(Math.random() * 30 + 1)
      ctx.fillText(seat, canvas.width / 2, 340)
      
      // Tareekh keberangkatan
      const now = new Date()
      now.setDate(now.getDate() + Math.floor(Math.random() * 30))
      ctx.fillText(now.toLocaleDateString('id-ID'), canvas.width / 2, 380)
      
      // Waqt keberangkatan
      const waktu = `${Math.floor(Math.random() * 23)}:${Math.floor(Math.random() * 60)}`
      ctx.fillText(waktu, canvas.width / 2, 420)
      
      return canvas.toBuffer('image/png')
  }
  
  async function handler(m, { sock }) {
      const text = m.args.join(' ') || m.text?.trim() || ''
      
      if (!text) {
          return m.reply(
              `💕 *ғᴀᴋᴇ ᴛɪᴋᴇᴛ ᴘᴇꜱᴀᴡᴀᴛ* 💕\n\n` +
              `╭━━━━━━━━━━━━━━━━━━━━━⬣\n` +
              `┃ ✦ *Method Istemal karein*\n` +
              `┃\n` +
              `┃   ${m.prefix}faketiket <se> | <tujuan> | <naam>\n` +
              `┃\n` +
              `┃ ✦ *Example*\n` +
              `┃\n` +
              `┃   ${m.prefix}faketiket Jakarta | Tokyo | Abdul MD\n` +
              `┃\n` +
              `┃ 💗 *Abdul MD:* Chahte hain kahan darling~?\n` +
              `╰━━━━━━━━━━━━━━━━━━━━━⬣`
          )
      }
      
      const parts = text.split('|').map(p => p.trim())
      const dari = parts[0] || 'Jakarta'
      const tujuan = parts[1] || 'Tokyo'
      const nama = parts[2] || 'Darling'
      
      m.react('💕')
      await m.reply(`⏳ *ᴘʀᴏᴄᴇꜱꜱɪɴɢ...*\n\n💗 *Abdul MD:* Dobara banayein tiket Airplane darling~`)
      
      try {
          const imageBuffer = await generateFakeTiket(dari, tujuan, nama)
          
          await sock.sendMessage(m.chat, {
              image: imageBuffer,
              caption: `💕 *ғᴀᴋᴇ ᴛɪᴋᴇᴛ* 💕\n\n` +
                      `╭━━━━━━━━━━━━━━━━━━━━━⬣\n` +
                      `┃ ✅ *ʙᴇʀʜᴀꜱɪʟ*\n` +
                      `┃ ✈️ *ʀᴜᴛᴇ*: ${dari} → ${tujuan}\n` +
                      `┃ 👤 *ɴᴀᴍᴀ*: ${nama}\n` +
                      `┃\n` +
                      `┃ 💗 *Abdul MD:* Ye tiketnya darling~ Mubarak ghoomna phirna! 🗿\n` +
                      `╰━━━━━━━━━━━━━━━━━━━━━⬣`
          }, { quoted: m })
          
          m.react('✅')
          
      } catch (err) {
          console.error('[FakeTiket] Error:', err)
          m.react('💔')
          return m.reply(`💔 *ᴇʀʀᴏʀ*\n\n> ${err.message}`)
      }
  }
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
