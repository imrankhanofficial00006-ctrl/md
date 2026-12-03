// cr: Abdul MD
// canvas/fakekarcis — ek file: metadata + code feature (gabungan se engine7/plugins/canvas/fakekarcis.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "fakekarcis",
  "command": [
    "fakekarcis",
    "karcisfake",
    "tiketbioskop",
    "faketiketfilm"
  ],
  "category": "image",
  "desc": "Banayein fake karcis bioskop (banayein Content/gaguan sirf)",
  "usage": ".fakekarcis <nama> | <film> | <jam>",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/canvas").split('\\').join('/')
module.exports = __hm.plugin("canvas/fakekarcis", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/fakekarcis.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { createCanvas, loadImage } = require("@napi-rs/canvas");
  const axios = __hmDef(require("axios"));
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  
  const pluginConfig = {
      name: 'fakekarcis',
      alias: ['karcisfake', 'tiketbioskop', 'faketiketfilm'],
      category: 'image',
      description: 'Banayein fake karcis bioskop (banayein Content/gaguan sirf)',
      usage: '.fakekarcis <naam> | <film> | <ghanta>',
      example: '.fakekarcis Abdul MD | DITF The Movie | 21:00',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 1,
      isEnabled: true
  }
  
  const TEMPLATE_URL = 'https://i.imgur.com/karcis-template.png'
  
  async function downloadImage(url) {
      const response = await axios.get(url, { responseType: 'arraybuffer' })
      return Buffer.from(response.data)
  }
  
  async function generateFakeKarcis(nama, film, jam) {
      const templateBuffer = await downloadImage(TEMPLATE_URL)
      const template = await loadImage(templateBuffer)
      
      const canvas = createCanvas(template.width, template.height)
      const ctx = canvas.getContext('2d')
      
      ctx.drawImage(template, 0, 0)
      
      ctx.font = 'bold 14px "Arial"'
      ctx.fillStyle = '#000000'
      ctx.textAlign = 'center'
      
      ctx.fillText(nama.toUpperCase(), canvas.width / 2, 150)
      ctx.fillText(film.toUpperCase(), canvas.width / 2, 200)
      ctx.fillText(jam, canvas.width / 2, 250)
      
      const now = new Date()
      ctx.font = '12px "Arial"'
      ctx.fillText(now.toLocaleDateString('id-ID'), canvas.width / 2, 300)
      
      const seat = String.fromCharCode(65 + Math.floor(Math.random() * 10)) + Math.floor(Math.random() * 20 + 1)
      ctx.fillText(`Seat: ${seat}`, canvas.width / 2, 350)
      
      return canvas.toBuffer('image/png')
  }
  
  async function handler(m, { sock }) {
      const text = m.args.join(' ') || m.text?.trim() || ''
      if (!text) return m.reply(`*Istemal ka tareeqa:*\n${m.prefix}fakekarcis <naam> | <film> | <ghanta>\nMisaal: .fakekarcis Abdul MD | DITF | 21:00`)
      
      const parts = text.split('|').map(p => p.trim())
      const nama = parts[0] || 'Darling'
      const film = parts[1] || 'DARLING in the FRANXX'
      const jam = parts[2] || '21:00'
      
      m.react('💕')
      await m.reply(`⏳ *Process ho raha hai...*`)
      
      try {
          const imageBuffer = await generateFakeKarcis(nama, film, jam)
          await sock.sendMessage(m.chat, { image: imageBuffer, caption: `💕 *FAKE KARCIS BIOSKOP* 💕\n\n✅ Naam: ${nama}\n🎬 Film: ${film}\n⏰ Ghanta: ${jam}\n\n💗 *Abdul MD:* Mubarak watching darling~` }, { quoted: m })
          m.react('✅')
      } catch (err) {
          m.react('💔')
          m.reply(`Error: ${err.message}`)
      }
  }
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
