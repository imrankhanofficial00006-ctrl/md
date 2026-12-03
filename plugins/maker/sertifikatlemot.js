// cr: Abdul MD
// maker/sertifikatlemot — ek file: metadata + code feature (gabungan se engine7/plugins/maker/sertifikatlemot.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "sertifikatlemot",
  "command": [
    "sertifikatlemot"
  ],
  "category": "maker",
  "desc": "Abdul MD Feature",
  "usage": "",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 3,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/maker").split('\\').join('/')
module.exports = __hm.plugin("maker/sertifikatlemot", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/sertifikatlemot.js'
  const __hmExports = {};
  const FEATURE_CREDIT = "Feature By: Abdul MD\nFeature SC Bot Abdul MD 👑";
  
  
  const { createCanvas } = require("@napi-rs/canvas");
  
  const pluginConfig = {
    name: "sertifikatlemot",
    alias: [],
    category: "maker",
    description: "Abdul MD Feature",
    usage: "",
    example: "",
    isOwner: false,
    isPremium: false,
    isGroup: false,
    isPrivate: false,
    cooldown: 3,
    energi: 0,
    isEnabled: true,
  };
  
  async function handler(m, { text, sock }) {
      const conn = sock;
    const nama = text || m.pushName || 'Log Lemot'
  
    const alasan = pick([
      'karena membalas chat 2 hari sekali',
      'kyunki loading mulu halanke Signal 5G',
      'kyunki open karein WA kayak nunggu sinetron tayang repeat',
      'kyunki pasand bales "iya" 3 Week phir',
      'karena kecepatan responnya ngalahin kura-kura pensiun'
    ])
  
    try {
      const canvas = createCanvas(800, 600)
      const ctx = canvas.getContext('2d')
  
      // Background
      ctx.fillStyle = '#f3f3f3'
      ctx.fillRect(0, 0, 800, 600)
  
      // Header
      ctx.fillStyle = '#000'
      ctx.font = 'bold 34px Arial'
      ctx.textAlign = 'center'
      ctx.fillText('🐢 CERTIFICATE KELEMBAMAN INTERNASIONAL 🐢', 400, 80)
  
      // Naam
      ctx.font = '28px Arial'
      ctx.fillText(`Dianugerahkan ko: ${nama}`, 400, 170)
  
      // Reason
      ctx.font = '22px Arial'
      ctx.fillText(`Ke taur par pengakuan Official`, 400, 230)
      ctx.fillText(`${alasan}`, 400, 270)
  
      // Footer
      ctx.font = '18px Arial'
      ctx.fillText('Removed ki taraf se: Komite Anti Slow Respon World', 400, 450)
      ctx.fillText(`Tareekh: ${new Date().toLocaleDateString('id-ID')}`, 400, 490)
  
      ctx.fillText('_______________________', 400, 540)
      ctx.fillText('TTD: Leader Lemot Nasional', 400, 570)
  
      const buffer = canvas.toBuffer()
      await conn.sendFile(m.chat, buffer, 'sertif-lemot.jpg', `📜 Certificate Official ke liye *${nama}*`, m)
    } catch (e) {
      console.error(e)
      m.reply('❌ Nakaam bana raha certificate lemot.')
    }
  }
  
  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)]
  }
  
  
  
  Object.defineProperty(__hmExports, "FEATURE_CREDIT", { enumerable: true, get: () => FEATURE_CREDIT });
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
