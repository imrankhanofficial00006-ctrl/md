// cr: Abdul MD
// fun/ngising — ek file: metadata + code feature (gabungan se engine8/plugins/fun/ngising.js)
const __hm = require("../../lib/adapter/e8.js")
const __meta = {
  "name": "ngising",
  "command": [
    "ngising",
    "ngeden",
    "boker",
    "pup"
  ],
  "category": "fun",
  "desc": "check karein status ngising receh aap din ye",
  "usage": ".ngising",
  "owner": false,
  "group": false,
  "private": false,
  "premium": false,
  "admin": false,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/fun").split('\\').join('/')
module.exports = __hm.plugin("fun/ngising", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/ngising.js'
  const __hmExports = {};
  const { decodeJid } = require("../../lib/ext/src/lib/haimiya-serialize.e8.js");
  
  const pluginConfig = {
      name: 'ngising',
      alias: ['ngeden', 'boker', 'pup'],
      category: 'fun',
      description: 'Check karein status ngising receh aap din ye',
      usage: '.ngising',
      example: '.ngising',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 10,
      energi: 0,
      isEnabled: true
  }
  
  function getRandom(arr) {
      return arr[Math.floor(Math.random() * arr.length)]
  }
  
  const lokasiList = [
      'WC umum dekat warung',
      'Toilet Office Floor 3',
      'WC School jo baunya legendaris',
      'Bathroom mertua',
      'Toilet Airplane',
      'Semak-semak edge Rice Field',
      'WC mall jo antrenya lamba',
      'Toilet sit kos-kosan',
      'Toilet jongkok rest area'
  ]
  
  const suaraList = [
      'BRRRTTT... plop plop 💦',
      'Hening... lekin OFF kar raha hai 🤫',
      'DUARRR! kayak halilintar ⚡',
      'Sirf kentut sirf, Failed total 😭',
      'Concert orkestra 1 Round full 🎶',
      'Quiet bohot, pahunch gaya jangkrik bunyi 🦗',
      'Bunyi kayak motor mogok 🏍️'
  ]
  
  const komentarList = [
      'Lega rasanya kayak abis ujian 😌',
      'Alive terasa zyada halka~ 🍃',
      'WC zaroorat hai direnovasi ke baad ye 🚽',
      'Tisu sekampung nahi hoga sirf 😂',
      'Mubarak, Mission complete ke sath damai 🎉',
      'Neighbor sebelah shamil hon feeling getarannya 🌍',
      'Petugas kebersihan langsung resign 🏃'
  ]
  
  async function handler(m, { sock }) {
      const senderJid = decodeJid(m.sender || '')
      const number = senderJid ? senderJid.replace(/@.+/g, '') : ''
  
      const durasiMenit = Math.floor(Math.random() * 20) + 1
      const durasiDetik = Math.floor(Math.random() * 60)
      const tingkatBau = Math.floor(Math.random() * 101)
      const lokasi = getRandom(lokasiList)
      const sfx = getRandom(suaraList)
      const komentar = getRandom(komentarList)
  
      const statusBau =
          tingkatBau >= 80 ? '☣️ Danger' :
          tingkatBau >= 50 ? '⚠️ Lumayan' :
          '🌸 Safe'
  
      const caption =
          `💩 *sᴛᴀᴛᴜs ɴɢɪsɪɴɢ*\n` +
          `◈━━━━━━━━━━━━━◈\n\n` +
          `👤 @${number}\n` +
          `📍 Location : ${lokasi}\n` +
          `⏱️ Duration : ${durasiMenit} minute ${durasiDetik} second\n` +
          `💨 Smell : ${tingkatBau}% (${statusBau})\n` +
          `🔊 Effect : ${sfx}\n\n` +
          `💬 _${komentar}_\n\n` +
          `◈━━━━━━━━━━━━━◈`
  
      m.react('💩')
      await sock.sendMessage(m.chat, {
          text: caption,
          mentions: senderJid ? [senderJid] : []
      }, { quoted: m })
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
