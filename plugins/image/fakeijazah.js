// cr: Abdul MD
// canvas/fakeijazah — ek file: metadata + code feature (gabungan se engine7/plugins/canvas/fakeijazah.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "fakeijazah",
  "command": [
    "fakeijazah",
    "ijazahfake",
    "fakediploma"
  ],
  "category": "image",
  "desc": "Banayein fake diploma (banayein Content/gaguan sirf)",
  "usage": ".fakeijazah <nama> | <gelar> | <universitas>",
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
module.exports = __hm.plugin("canvas/fakeijazah", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/fakeijazah.js'
  const __hmExports = {};
  const { createCanvas, loadImage } = require("@napi-rs/canvas");
  
  const pluginConfig = {
      name: 'fakeijazah',
      alias: ['ijazahfake', 'fakediploma'],
      category: 'image',
      description: 'Banayein fake diploma (banayein Content/gaguan sirf)',
      usage: '.fakeijazah <naam> | <gelar> | <universitas>',
      example: '.fakeijazah Abdul MD | S.Kom | University Zero',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 8,
      energi: 1,
      isEnabled: true
  }
  
  const CANVAS_WIDTH = 1100
  const CANVAS_HEIGHT = 760
  
  function escapeXml(value) {
      return String(value)
          .replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&apos;')
  }
  
  async function generateFakeIjazah(nama, gelar, universitas) {
      const tahun = new Date().getFullYear()
      const ijazahNo = 'IZH-' + Math.random().toString(36).substring(2, 10).toUpperCase()
      const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="${CANVAS_WIDTH}" height="${CANVAS_HEIGHT}" viewBox="0 0 ${CANVAS_WIDTH} ${CANVAS_HEIGHT}">
        <rect width="1100" height="760" fill="#f8f4e8"/>
        <rect x="28" y="28" width="1044" height="704" rx="10" fill="none" stroke="#333" stroke-width="4"/>
        <rect x="42" y="42" width="1016" height="676" rx="8" fill="none" stroke="#777" stroke-width="2"/>
        <text x="550" y="105" text-anchor="middle" font-family="Times New Roman, serif" font-size="34" font-weight="700">DIPLOMA</text>
        <text x="550" y="145" text-anchor="middle" font-family="Times New Roman, serif" font-size="17">EXAMPLE / Ke liye HIBURAN</text>
        <line x1="220" y1="170" x2="880" y2="170" stroke="#333" stroke-width="2"/>
        <text x="550" y="235" text-anchor="middle" font-family="Times New Roman, serif" font-size="15">Given ko</text>
        <text x="550" y="290" text-anchor="middle" font-family="Times New Roman, serif" font-size="30" font-weight="700">${escapeXml(nama).toUpperCase()}</text>
        <text x="550" y="340" text-anchor="middle" font-family="Times New Roman, serif" font-size="20">${escapeXml(gelar).toUpperCase()}</text>
        <text x="550" y="390" text-anchor="middle" font-family="Times New Roman, serif" font-size="18">${escapeXml(universitas).toUpperCase()}</text>
        <line x1="220" y1="425" x2="880" y2="425" stroke="#888" stroke-width="1"/>
        <text x="550" y="485" text-anchor="middle" font-family="Times New Roman, serif" font-size="16">No. Diploma: ${ijazahNo}</text>
        <text x="550" y="525" text-anchor="middle" font-family="Times New Roman, serif" font-size="16">Saal Lulus: ${tahun}</text>
        <text x="550" y="630" text-anchor="middle" font-family="Times New Roman, serif" font-size="14" fill="#666">DOCUMENT EXAMPLE — Nahi VALID HAI KE TAUR PAR DOCUMENT OFFICIAL</text>
      </svg>`
  
      const template = await loadImage(Buffer.from(svg))
      const canvas = createCanvas(template.width, template.height)
      const ctx = canvas.getContext('2d')
      ctx.drawImage(template, 0, 0)
      return canvas.toBuffer('image/png')
  }
  
  async function handler(m, { sock }) {
      const text = m.args.join(' ') || m.text?.trim() || ''
      
      if (!text) {
          return m.reply(
              `💕 *ғᴀᴋᴇ ɪᴊᴀᴢᴀʜ* 💕\n\n` +
              `╭━━━━━━━━━━━━━━━━━━━━━⬣\n` +
              `┃ ✦ *Method Istemal karein*\n` +
              `┃\n` +
              `┃   ${m.prefix}fakeijazah <naam> | <gelar> | <universitas>\n` +
              `┃\n` +
              `┃ ✦ *Example*\n` +
              `┃\n` +
              `┃   ${m.prefix}fakeijazah Abdul MD | S.Kom | University Zero\n` +
              `┃\n` +
              `┃ 💗 *Abdul MD:* Chahte hain lulusan kahan darling~?\n` +
              `╰━━━━━━━━━━━━━━━━━━━━━⬣`
          )
      }
      
      const parts = text.split('|').map(p => p.trim())
      const nama = parts[0] || 'Darling'
      const gelar = parts[1] || 'S.Kom'
      const universitas = parts[2] || 'University Zero'
      
      m.react('💕')
      await m.reply(`⏳ *ᴘʀᴏᴄᴇꜱꜱɪɴɢ...*\n\n💗 *Abdul MD:* Dobara banayein fake diploma darling~`)
      
      try {
          const imageBuffer = await generateFakeIjazah(nama, gelar, universitas)
          
          await sock.sendMessage(m.chat, {
              image: imageBuffer,
              caption: `💕 *ғᴀᴋᴇ ɪᴊᴀᴢᴀʜ* 💕\n\n` +
                      `╭━━━━━━━━━━━━━━━━━━━━━⬣\n` +
                      `┃ ✅ *ʙᴇʀʜᴀꜱɪʟ*\n` +
                      `┃ 👨‍🎓 *ɴᴀᴍᴀ*: ${nama}\n` +
                      `┃ 🎓 *ɢᴇʟᴀʀ*: ${gelar}\n` +
                      `┃ 🏛️ *ᴜɴɪᴠᴇʀꜱɪᴛᴀꜱ*: ${universitas}\n` +
                      `┃\n` +
                      `┃ 💗 *Abdul MD:* Mubarak ya darling! 🗿\n` +
                      `╰━━━━━━━━━━━━━━━━━━━━━⬣`
          }, { quoted: m })
          
          m.react('✅')
          
      } catch (err) {
          console.error('[FakeIjazah] Error:', err)
          m.react('💔')
          return m.reply(`💔 *ᴇʀʀᴏʀ*\n\n> ${err.message}`)
      }
  }
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
