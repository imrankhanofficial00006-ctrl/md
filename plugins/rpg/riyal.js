// cr: Abdul MD
// economy/riyal — ek file: metadata + code feature (gabungan se engine7/plugins/economy/riyal.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "riyal",
  "command": [
    "riyal",
    "sar",
    "kursriyal",
    "arab",
    "konversiriyal",
    "saudi"
  ],
  "category": "rpg",
  "desc": "Convert Eye Money Rupiah ke Riyal Arab Saudi / sebaliknya",
  "usage": ".riyal <nominal> <idr/sar>",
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/economy").split('\\').join('/')
module.exports = __hm.plugin("economy/riyal", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/riyal.js'
  const __hmDef = (m) => (m && m.__esModule ? m.default : m);
  const __hmExports = {};
  const axios = __hmDef(require("axios"));
  const config = __hmDef(require("../../lib/ext/config.e7.js"));
  const pluginConfig = {
      name: 'riyal',
      alias: ['sar', 'kursriyal', 'arab', 'konversiriyal', 'saudi'],
      category: 'rpg',
      description: 'Convert Eye paise Rupiah ke Riyal Arab Saudi / sebaliknya',
      usage: '.riyal <nominal> <idr/sar>',
      example: '.riyal 100000 idr\n.riyal 500 sar',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 1,
      isEnabled: true
  }
  
  const API_URL = 'https://api.exchangerate-api.com/v4/latest/IDR'
  
  async function getExchangeRate() {
      try {
          const response = await axios.get(API_URL, { timeout: 10000 })
          return response.data.rates.SAR
      } catch (err) {
          console.error('[Riyal] Error get rate:', err.message)
          return null
      }
  }
  
  function formatRupiah(angka) {
      return new Intl.NumberFormat('id-ID', {
          style: 'currency',
          currency: 'IDR',
          minimumFractionDigits: 0,
          maximumFractionDigits: 0
      }).format(angka)
  }
  
  function formatRiyal(angka) {
      return new Intl.NumberFormat('ar-SA', {
          style: 'currency',
          currency: 'SAR',
          minimumFractionDigits: 2,
          maximumFractionDigits: 2
      }).format(angka)
  }
  
  async function handler(m, { sock }) {
      const args = m.args || []
      let nominal = parseFloat(args[0])
      const jenis = args[1]?.toLowerCase()
      
      if (!nominal || isNaN(nominal) || nominal <= 0) {
          return m.reply(
              `﷼ *ᴋᴏɴᴠᴇʀꜱɪ ᴍᴀᴛᴀ ᴜᴀɴɢ ᴀʀᴀʙ* ﷼\n\n` +
              `╭━━━━━━━━━━━━━━━━━━━━━⬣\n` +
              `┃ ✦ *Method Istemal karein*\n` +
              `┃\n` +
              `┃   ${m.prefix}riyal <nominal> <idr/sar>\n` +
              `┃\n` +
              `┃ ✦ *Example*\n` +
              `┃\n` +
              `┃   ${m.prefix}riyal 100000 idr\n` +
              `┃   ${m.prefix}riyal 500 sar\n` +
              `┃\n` +
              `┃ ✦ *Details*\n` +
              `┃   idr / rp → Rupiah ke Riyal\n` +
              `┃   sar / riyal → Riyal ke Rupiah\n` +
              `┃\n` +
              `┃ 💗 *Abdul MD:* Chahte hain Convert paise Arab darling~?\n` +
              `╰━━━━━━━━━━━━━━━━━━━━━⬣`
          )
      }
      
      const isRupiah = jenis === 'rp' || jenis === 'idr'
      const isRiyal = jenis === 'sar' || jenis === 'riyal'
      
      if (!isRupiah && !isRiyal) {
          return m.reply(
              `❌ *ᴇʀʀᴏʀ*\n\n` +
              `> Type Eye paise ghalat hai darling~\n` +
              `> Istemal karein *idr* ya *sar*\n\n` +
              `> Misaal: ${m.prefix}riyal 100000 idr`
          )
      }
      
      m.react('﷼')
      await m.reply(`⏳ *ᴍᴇɴɢʜɪᴛᴜɴɢ ᴋᴜʀꜱ...*\n\n💗 *Abdul MD:* Thora intezar karein darling~ 🧮`)
      
      try {
          const kurs = await getExchangeRate()
          
          if (!kurs) {
              m.react('💔')
              return m.reply(
                  `💔 *ᴇʀʀᴏʀ*\n\n` +
                  `> Nakaam fetch kar raha hai kurs Riyal waqt ye.\n` +
                  `> Baad mein dobara koshish karein darling~ 🥺`
              )
          }
          
          let hasil
          let hasilFormatted
          let asal
          let tujuan
          
          if (isRupiah) {
              // Rupiah ke Riyal
              hasil = nominal / kurs
              hasilFormatted = formatRiyal(hasil)
              asal = formatRupiah(nominal)
              tujuan = hasilFormatted
          } else {
              // Riyal ke Rupiah
              hasil = nominal * kurs
              hasilFormatted = formatRupiah(hasil)
              asal = formatRiyal(nominal)
              tujuan = hasilFormatted
          }
          
          const tanggal = new Date().toLocaleDateString('id-ID', {
              day: '2-digit',
              month: 'long',
              year: 'numeric'
          })
          
          await m.reply(
              `﷼ *ᴋᴏɴᴠᴇʀꜱɪ ᴍᴀᴛᴀ ᴜᴀɴɢ ᴀʀᴀʙ* ﷼\n\n` +
              `╭━━━━━━━━━━━━━━━━━━━━━⬣\n` +
              `┃ 💰 *ɴᴏᴍɪɴᴀʟ*:\n` +
              `┃    ${asal}\n` +
              `┃\n` +
              `┃ 💱 *ʜᴀꜱɪʟ ᴋᴏɴᴠᴇʀꜱɪ*:\n` +
              `┃    ${tujuan}\n` +
              `┃\n` +
              `┃ 📊 *ᴋᴜʀꜱ ꜱᴀᴀᴛ ɪɴɪ*:\n` +
              `┃    1 SAR = Rp ${kurs.toLocaleString('id-ID')}\n` +
              `┃\n` +
              `┃ 📅 *ᴛᴀɴɢɢᴀʟ*: ${tanggal}\n` +
              `┃\n` +
              `┃ 🕋 *Fact Arab Saudi:*\n` +
              `┃ Riyal hai Eye paise Official Arab Saudi\n` +
              `┃ Paise Paper Riyal bergambar Masjid Nabawi\n` +
              `┃\n` +
              `┃ 💗 *Abdul MD:* Ye hasilnya darling~ 🕌\n` +
              `╰━━━━━━━━━━━━━━━━━━━━━⬣`
          )
          
          m.react('✅')
          
      } catch (err) {
          console.error('[Riyal] Error:', err)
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
