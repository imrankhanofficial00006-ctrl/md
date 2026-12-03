// cr: Abdul MD
// canvas/fakenikah — ek file: metadata + code feature (gabungan se engine7/plugins/canvas/fakenikah.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "fakenikah",
  "command": [
    "fakenikah",
    "nikahfake",
    "fakemarriage"
  ],
  "category": "image",
  "desc": "Banayein fake certificate Marriage (banayein Content/gaguan sirf)",
  "usage": ".fakenikah <nama1> | <nama2>",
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
module.exports = __hm.plugin("canvas/fakenikah", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/fakenikah.js'
  const __hmExports = {};
  const { createCanvas, loadImage } = require("@napi-rs/canvas");
  
  const pluginConfig = {
      name: 'fakenikah',
      alias: ['nikahfake', 'fakemarriage'],
      category: 'image',
      description: 'Banayein fake certificate Marriage (banayein Content/gaguan sirf)',
      usage: '.fakenikah <nama1> | <nama2>',
      example: '.fakenikah Abdul MD | Darling',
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
  
  async function generateFakeNikah(nama1, nama2) {
      const now = new Date()
      const tanggal = now.toLocaleDateString('id-ID')
      const tempat = ['Masjid Al-Aqsa', 'Building Serbaguna', 'Hotel Star 5', 'Balai Desa'][Math.floor(Math.random() * 4)]
      const aktaNo = '474/KUA/' + Math.floor(Math.random() * 1000) + '/' + now.getFullYear()
      const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="${CANVAS_WIDTH}" height="${CANVAS_HEIGHT}" viewBox="0 0 ${CANVAS_WIDTH} ${CANVAS_HEIGHT}">
        <rect width="1100" height="760" fill="#fbf7ec"/>
        <rect x="30" y="30" width="1040" height="700" rx="10" fill="none" stroke="#333" stroke-width="4"/>
        <rect x="45" y="45" width="1010" height="670" rx="8" fill="none" stroke="#888" stroke-width="2"/>
        <text x="550" y="110" text-anchor="middle" font-family="Times New Roman, serif" font-size="34" font-weight="700">CERTIFICATE MARRIAGE</text>
        <text x="550" y="150" text-anchor="middle" font-family="Times New Roman, serif" font-size="17">EXAMPLE / Ke liye HIBURAN</text>
        <line x1="220" y1="180" x2="880" y2="180" stroke="#333" stroke-width="2"/>
        <text x="550" y="245" text-anchor="middle" font-family="Times New Roman, serif" font-size="16">Menerangkan Partner</text>
        <text x="550" y="305" text-anchor="middle" font-family="Times New Roman, serif" font-size="28" font-weight="700">${escapeXml(nama1).toUpperCase()}</text>
        <text x="550" y="355" text-anchor="middle" font-family="Times New Roman, serif" font-size="20">aur</text>
        <text x="550" y="405" text-anchor="middle" font-family="Times New Roman, serif" font-size="28" font-weight="700">${escapeXml(nama2).toUpperCase()}</text>
        <text x="550" y="460" text-anchor="middle" font-family="Times New Roman, serif" font-size="16">Tareekh: ${escapeXml(tanggal)}</text>
        <text x="550" y="495" text-anchor="middle" font-family="Times New Roman, serif" font-size="16">Jagah: ${escapeXml(tempat)}</text>
        <text x="550" y="535" text-anchor="middle" font-family="Times New Roman, serif" font-size="13">No. Akta: ${escapeXml(aktaNo)}</text>
        <text x="550" y="650" text-anchor="middle" font-family="Times New Roman, serif" font-size="14" fill="#666">DOCUMENT EXAMPLE — Nahi VALID HAI KE TAUR PAR DOCUMENT OFFICIAL</text>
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
              `💕 *ғᴀᴋᴇ ꜱᴇʀᴛɪꜰɪᴋᴀᴛ ɴɪᴋᴀʜ* 💕\n\n` +
              `╭━━━━━━━━━━━━━━━━━━━━━⬣\n` +
              `┃ ✦ *Method Istemal karein*\n` +
              `┃\n` +
              `┃   ${m.prefix}fakenikah <nama1> | <nama2>\n` +
              `┃\n` +
              `┃ ✦ *Example*\n` +
              `┃\n` +
              `┃   ${m.prefix}fakenikah Abdul MD | Darling\n` +
              `┃\n` +
              `┃ 💗 *Abdul MD:* Chahte hain Marriage sama kaun darling~?\n` +
              `╰━━━━━━━━━━━━━━━━━━━━━⬣`
          )
      }
      
      const parts = text.split('|').map(p => p.trim())
      const nama1 = parts[0] || 'Abdul MD'
      const nama2 = parts[1] || 'Darling'
      
      m.react('💕')
      await m.reply(`⏳ *ᴘʀᴏᴄᴇꜱꜱɪɴɢ...*\n\n💗 *Abdul MD:* Dobara banayein certificate Marriage darling~`)
      
      try {
          const imageBuffer = await generateFakeNikah(nama1, nama2)
          
          await sock.sendMessage(m.chat, {
              image: imageBuffer,
              caption: `💕 *ғᴀᴋᴇ ꜱᴇʀᴛɪꜰɪᴋᴀᴛ ɴɪᴋᴀʜ* 💕\n\n` +
                      `╭━━━━━━━━━━━━━━━━━━━━━⬣\n` +
                      `┃ ✅ *ʙᴇʀʜᴀꜱɪʟ*\n` +
                      `┃ 💑 *ᴘᴀꜱᴀɴɢᴀɴ*: ${nama1} & ${nama2}\n` +
                      `┃\n` +
                      `┃ 💗 *Abdul MD:* Mubarak ya darling! Umeed hai langgeng~ 🗿\n` +
                      `╰━━━━━━━━━━━━━━━━━━━━━⬣`
          }, { quoted: m })
          
          m.react('✅')
          
      } catch (err) {
          console.error('[FakeNikah] Error:', err)
          m.react('💔')
          return m.reply(`💔 *ᴇʀʀᴏʀ*\n\n> ${err.message}`)
      }
  }
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
