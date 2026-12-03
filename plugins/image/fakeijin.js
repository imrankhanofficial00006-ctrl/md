// cr: Abdul MD
// canvas/fakeijin — ek file: metadata + code feature (gabungan se engine7/plugins/canvas/fakeijin.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "fakeijin",
  "command": [
    "fakeijin",
    "ijinfake",
    "suratijin",
    "fakeizin"
  ],
  "category": "image",
  "desc": "Banayein fake Letter ijin (banayein Content/gaguan sirf)",
  "usage": ".fakeijin <nama> | <alasan>",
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
module.exports = __hm.plugin("canvas/fakeijin", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/fakeijin.js'
  const __hmExports = {};
  const { createCanvas, loadImage } = require("@napi-rs/canvas");
  
  const pluginConfig = {
      name: 'fakeijin',
      alias: ['ijinfake', 'suratijin', 'fakeizin'],
      category: 'image',
      description: 'Banayein fake Letter ijin (banayein Content/gaguan sirf)',
      usage: '.fakeijin <naam> | <alasan>',
      example: '.fakeijin Abdul MD | Sick',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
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
  
  async function generateFakeIjin(nama, alasan) {
      const now = new Date()
      const tanggal = now.toLocaleDateString('id-ID')
      const svg = `
      <svg xmlns="http://www.w3.org/2000/svg" width="${CANVAS_WIDTH}" height="${CANVAS_HEIGHT}" viewBox="0 0 ${CANVAS_WIDTH} ${CANVAS_HEIGHT}">
        <rect width="1100" height="760" fill="#ffffff"/>
        <rect x="35" y="35" width="1030" height="690" rx="8" fill="none" stroke="#222" stroke-width="4"/>
        <text x="550" y="120" text-anchor="middle" font-family="Times New Roman, serif" font-size="32" font-weight="700">LETTER IJIN</text>
        <text x="550" y="160" text-anchor="middle" font-family="Times New Roman, serif" font-size="17">EXAMPLE / Ke liye HIBURAN</text>
        <line x1="180" y1="190" x2="920" y2="190" stroke="#222" stroke-width="2"/>
        <text x="550" y="255" text-anchor="middle" font-family="Times New Roman, serif" font-size="18">Ke sath ye menerangkan ke</text>
        <text x="550" y="315" text-anchor="middle" font-family="Times New Roman, serif" font-size="30" font-weight="700">${escapeXml(nama).toUpperCase()}</text>
        <text x="550" y="380" text-anchor="middle" font-family="Times New Roman, serif" font-size="19">given Permission ke sath Reason:</text>
        <text x="550" y="430" text-anchor="middle" font-family="Times New Roman, serif" font-size="24" font-weight="700">${escapeXml(alasan).toUpperCase()}</text>
        <text x="550" y="500" text-anchor="middle" font-family="Times New Roman, serif" font-size="16">Tareekh: ${escapeXml(tanggal)}</text>
        <text x="790" y="580" text-anchor="middle" font-family="Times New Roman, serif" font-size="15">Head School</text>
        <text x="790" y="625" text-anchor="middle" font-family="Times New Roman, serif" font-size="16">Dr. × - Abdul MD &lt;/&gt;, M.Pd</text>
        <text x="550" y="690" text-anchor="middle" font-family="Times New Roman, serif" font-size="14" fill="#666">DOCUMENT EXAMPLE — Nahi VALID HAI KE TAUR PAR DOCUMENT OFFICIAL</text>
      </svg>`
  
      const template = await loadImage(Buffer.from(svg))
      const canvas = createCanvas(template.width, template.height)
      const ctx = canvas.getContext('2d')
      ctx.drawImage(template, 0, 0)
      return canvas.toBuffer('image/png')
  }
  
  async function handler(m, { sock }) {
      const text = m.args.join(' ') || m.text?.trim() || ''
      if (!text) return m.reply(`*Istemal ka tareeqa:*\n${m.prefix}fakeijin <naam> | <alasan>\nMisaal: .fakeijin Abdul MD | Sick`)
      
      const parts = text.split('|').map(p => p.trim())
      const nama = parts[0] || 'Darling'
      const alasan = parts[1] || 'Sick'
      
      m.react('💕')
      await m.reply(`⏳ *Process ho raha hai...*`)
      
      try {
          const imageBuffer = await generateFakeIjin(nama, alasan)
          await sock.sendMessage(m.chat, { image: imageBuffer, caption: `💕 *FAKE LETTER IJIN* 💕\n\n✅ Naam: ${nama}\n📌 Reason: ${alasan}\n\n💗 *Abdul MD:* Permission ho chuka toh darling~` }, { quoted: m })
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
