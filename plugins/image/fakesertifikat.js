// cr: Abdul MD
// canvas/fakesertifikat — ek file: metadata + code feature (gabungan se engine7/plugins/canvas/fakesertifikat.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "fakesertifikat",
  "command": [
    "fakesertifikat",
    "sertifikatfake",
    "fakecert"
  ],
  "category": "image",
  "desc": "Banayein fake certificate award (banayein Content/gaguan sirf)",
  "usage": ".fakesertifikat <nama> | <penghargaan>",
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
module.exports = __hm.plugin("canvas/fakesertifikat", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/fakesertifikat.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const { createCanvas, loadImage } = require("@napi-rs/canvas");
  const axios = __hmDef(require("axios"));
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  
  const pluginConfig = {
      name: 'fakesertifikat',
      alias: ['sertifikatfake', 'fakecert'],
      category: 'image',
      description: 'Banayein fake certificate award (banayein Content/gaguan sirf)',
      usage: '.fakesertifikat <naam> | <penghargaan>',
      example: '.fakesertifikat Abdul MD | Best Darling Award',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 8,
      energi: 1,
      isEnabled: true
  }
  
  const TEMPLATE_URL = 'https://i.imgur.com/sertifikat-template.png'
  
  async function downloadImage(url) {
      const response = await axios.get(url, { responseType: 'arraybuffer' })
      return Buffer.from(response.data)
  }
  
  const AWARDS = [
      'Best Darling of The Year', 'Most Lovable Person', 'Outstanding Achievement',
      'Best Wife/Husband Ever', 'Most Handsome/Beautiful', 'Kindest Heart Award',
      'Best Smile Award', 'Most Loyal Friend', 'Cutest Couple Award'
  ]
  
  async function generateFakeSertifikat(nama, penghargaan) {
      const templateBuffer = await downloadImage(TEMPLATE_URL)
      const template = await loadImage(templateBuffer)
      
      const canvas = createCanvas(template.width, template.height)
      const ctx = canvas.getContext('2d')
      
      ctx.drawImage(template, 0, 0)
      
      ctx.font = 'bold 22px "Times New Roman"'
      ctx.fillStyle = '#000000'
      ctx.textAlign = 'center'
      
      // Naam
      ctx.fillText(nama.toUpperCase(), canvas.width / 2, 280)
      
      // Award
      ctx.font = 'bold 18px "Times New Roman"'
      ctx.fillText(penghargaan.toUpperCase(), canvas.width / 2, 360)
      
      // Tareekh
      const now = new Date()
      ctx.font = '14px "Times New Roman"'
      ctx.fillText(now.toLocaleDateString('id-ID'), canvas.width / 2, 460)
      
      // Number certificate random
      const certNo = 'CERT-' + Math.random().toString(36).substring(2, 10).toUpperCase()
      ctx.fillText(`No: ${certNo}`, canvas.width / 2, 510)
      
      return canvas.toBuffer('image/png')
  }
  
  async function handler(m, { sock }) {
      const text = m.args.join(' ') || m.text?.trim() || ''
      
      if (!text) {
          return m.reply(
              `💕 *ғᴀᴋᴇ ꜱᴇʀᴛɪꜰɪᴋᴀᴛ* 💕\n\n` +
              `╭━━━━━━━━━━━━━━━━━━━━━⬣\n` +
              `┃ ✦ *Method Istemal karein*\n` +
              `┃\n` +
              `┃   ${m.prefix}fakesertifikat <naam> | <penghargaan>\n` +
              `┃\n` +
              `┃ ✦ *Example*\n` +
              `┃\n` +
              `┃   ${m.prefix}fakesertifikat Abdul MD | Best Darling Award\n` +
              `┃\n` +
              `┃ 💗 *Abdul MD:* Chahte hain award kya darling~?\n` +
              `╰━━━━━━━━━━━━━━━━━━━━━⬣`
          )
      }
      
      const parts = text.split('|').map(p => p.trim())
      const nama = parts[0] || 'Darling'
      let penghargaan = parts[1] || AWARDS[Math.floor(Math.random() * AWARDS.length)]
      
      m.react('💕')
      await m.reply(`⏳ *ᴘʀᴏᴄᴇꜱꜱɪɴɢ...*\n\n💗 *Abdul MD:* Dobara banayein certificate darling~`)
      
      try {
          const imageBuffer = await generateFakeSertifikat(nama, penghargaan)
          
          await sock.sendMessage(m.chat, {
              image: imageBuffer,
              caption: `💕 *ғᴀᴋᴇ ꜱᴇʀᴛɪꜰɪᴋᴀᴛ* 💕\n\n` +
                      `╭━━━━━━━━━━━━━━━━━━━━━⬣\n` +
                      `┃ ✅ *ʙᴇʀʜᴀꜱɪʟ*\n` +
                      `┃ 👤 *ɴᴀᴍᴀ*: ${nama}\n` +
                      `┃ 🏆 *ᴘᴇɴɢʜᴀʀɢᴀᴀɴ*: ${penghargaan}\n` +
                      `┃\n` +
                      `┃ 💗 *Abdul MD:* Mubarak ya darling! 🗿\n` +
                      `╰━━━━━━━━━━━━━━━━━━━━━⬣`
          }, { quoted: m })
          
          m.react('✅')
          
      } catch (err) {
          console.error('[FakeSertifikat] Error:', err)
          m.react('💔')
          return m.reply(`💔 *ᴇʀʀᴏʀ*\n\n> ${err.message}`)
      }
  }
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
