// cr: Abdul MD
// canvas/fakepaspor — ek file: metadata + code feature (gabungan se engine7/plugins/canvas/fakepaspor.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "fakepaspor",
  "command": [
    "fakepaspor",
    "pasporfake",
    "fakepassport"
  ],
  "category": "image",
  "desc": "Banayein fake paspor (banayein Content/gaguan sirf)",
  "usage": ".fakepaspor <nama> | <umur> | <negara>",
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
module.exports = __hm.plugin("canvas/fakepaspor", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/fakepaspor.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { createCanvas, loadImage, GlobalFonts } = require("@napi-rs/canvas");
  const fs = __hmDef(require("fs"));
  const path = __hmDef(require("path"));
  const axios = __hmDef(require("axios"));
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  
  const pluginConfig = {
      name: 'fakepaspor',
      alias: ['pasporfake', 'fakepassport'],
      category: 'image',
      description: 'Banayein fake paspor (banayein Content/gaguan sirf)',
      usage: '.fakepaspor <naam> | <umur> | <negara>',
      example: '.fakepaspor Abdul MD | 20 | Japan',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 8,
      energi: 1,
      isEnabled: true
  }
  
  const TEMPLATE_URL = 'https://i.imgur.com/JZqRkYp.png'
  
  async function downloadImage(url) {
      const response = await axios.get(url, { responseType: 'arraybuffer' })
      return Buffer.from(response.data)
  }
  
  function formatTanggal() {
      const now = new Date()
      return `${now.getDate().toString().padStart(2, '0')}/${(now.getMonth() + 1).toString().padStart(2, '0')}/${now.getFullYear()}`
  }
  
  function formatExpired() {
      const now = new Date()
      now.setFullYear(now.getFullYear() + 5)
      return `${now.getDate().toString().padStart(2, '0')}/${(now.getMonth() + 1).toString().padStart(2, '0')}/${now.getFullYear()}`
  }
  
  async function generateFakePaspor(nama, umur, negara) {
      const templateBuffer = await downloadImage(TEMPLATE_URL)
      const template = await loadImage(templateBuffer)
      
      const canvas = createCanvas(template.width, template.height)
      const ctx = canvas.getContext('2d')
      
      ctx.drawImage(template, 0, 0)
      
      // Setting font
      ctx.font = 'bold 20px "Arial"'
      ctx.fillStyle = '#000000'
      ctx.textAlign = 'left'
      
      // Naam
      ctx.fillText(nama.toUpperCase(), 180, 210)
      
      // Country
      ctx.fillText(negara.toUpperCase(), 180, 250)
      
      // Age
      ctx.fillText(umur.toString(), 180, 290)
      
      // Tareekh terbit & expired
      ctx.font = '16px "Arial"'
      ctx.fillText(formatTanggal(), 180, 340)
      ctx.fillText(formatExpired(), 180, 380)
      
      // Number paspor random
      const passportNo = 'X' + Math.random().toString(36).substring(2, 10).toUpperCase()
      ctx.font = 'bold 18px "Arial"'
      ctx.fillText(passportNo, 500, 450)
      
      return canvas.toBuffer('image/png')
  }
  
  async function handler(m, { sock }) {
      const text = m.args.join(' ') || m.text?.trim() || ''
      
      if (!text) {
          return m.reply(
              `💕 *ғᴀᴋᴇ ᴘᴀꜱᴘᴏʀ* 💕\n\n` +
              `╭━━━━━━━━━━━━━━━━━━━━━⬣\n` +
              `┃ ✦ *Method Istemal karein*\n` +
              `┃\n` +
              `┃   ${m.prefix}fakepaspor <naam> | <umur> | <negara>\n` +
              `┃\n` +
              `┃ ✦ *Example*\n` +
              `┃\n` +
              `┃   ${m.prefix}fakepaspor Abdul MD | 20 | Japan\n` +
              `┃   ${m.prefix}fakepaspor Darling | 18 | Indonesia\n` +
              `┃\n` +
              `┃ ⚠️ *Warning!*\n` +
              `┃ Feature ye sirf banayein Content/gaguan\n` +
              `┃   Mat istemal hota hai banayein hal ilegal!\n` +
              `┃\n` +
              `┃ 💗 *Abdul MD:* Chahte hain banayein paspor Fake kaun darling~?\n` +
              `╰━━━━━━━━━━━━━━━━━━━━━⬣`
          )
      }
      
      const parts = text.split('|').map(p => p.trim())
      const nama = parts[0] || 'Darling'
      const umur = parts[1] || '20'
      const negara = parts[2] || 'Indonesia'
      
      if (nama.length > 30) {
          return m.reply(`💔 *ᴇʀʀᴏʀ*\n\n> Naam bohot lamba hai darling~ Max 30 Character 🥺`)
      }
      
      m.react('💕')
      await m.reply(`⏳ *ᴘʀᴏᴄᴇꜱꜱɪɴɢ...*\n\n💗 *Abdul MD:* Dobara banayein fake paspor darling~ thora intezar karein yaa 🎨`)
      
      try {
          const imageBuffer = await generateFakePaspor(nama, umur, negara)
          
          await sock.sendMessage(m.chat, {
              image: imageBuffer,
              caption: `💕 *ғᴀᴋᴇ ᴘᴀꜱᴘᴏʀ* 💕\n\n` +
                      `╭━━━━━━━━━━━━━━━━━━━━━⬣\n` +
                      `┃ ✅ *ʙᴇʀʜᴀꜱɪʟ*\n` +
                      `┃\n` +
                      `┃ 👤 *ɴᴀᴍᴀ*: ${nama}\n` +
                      `┃ 🎂 *ᴜᴍᴜʀ*: ${umur} saal\n` +
                      `┃ 🏳️ *ɴᴇɢᴀʀᴀ*: ${negara}\n` +
                      `┃\n` +
                      `┃ ⚠️ *Sirf banayein Content!*\n` +
                      `┃ 💗 *Abdul MD:* Ye paspornya darling~ mat dipake waqai ya! 🗿\n` +
                      `╰━━━━━━━━━━━━━━━━━━━━━⬣`
          }, { quoted: m })
          
          m.react('✅')
          
      } catch (err) {
          console.error('[FakePaspor] Error:', err)
          m.react('💔')
          return m.reply(
              `💔 *ᴇʀʀᴏʀ*\n\n` +
              `> ${err.message}\n\n` +
              `> Koshish karein dobara ya darling~ 🥺`
          )
      }
  }
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
