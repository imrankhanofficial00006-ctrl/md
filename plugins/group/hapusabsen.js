// cr: Abdul MD
// group/hapusabsen — ek file: metadata + code feature (gabungan se engine3/plugins/group/hapusabsen.js)
const __hm = require("../../lib/adapter/e3.js")
const __meta = {
  "name": "hapusabsen",
  "command": [
    "hapusabsen",
    "deleteabsen",
    "tutupabsen",
    "closeabsen",
    "resetabsen"
  ],
  "category": "group",
  "desc": "delete karein/band karein Session absen (admin only)",
  "usage": ".hapusabsen",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "admin": true,
  "botAdmin": false,
  "cooldown": 10,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/hapusabsen", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/hapusabsen.js'
  const __hmExports = {};
  const pluginConfig = {
      name: 'hapusabsen',
      alias: ['deleteabsen', 'tutupabsen', 'closeabsen', 'resetabsen'],
      category: 'group',
      description: 'Delete karein/band karein Session absen (admin only)',
      usage: '.hapusabsen',
      example: '.hapusabsen',
      isOwner: false,
      isPremium: false,
      isGroup: true,
      isPrivate: false,
      cooldown: 10,
      energi: 0,
      isEnabled: true,
      isAdmin: true
  }
  
  if (!global.absensi) global.absensi = {}
  
  async function handler(m) {
      const chatId = m.chat
      
      if (!global.absensi[chatId]) {
          return m.reply(
              `❌ *ᴛɪᴅᴀᴋ ᴀᴅᴀ ᴀʙsᴇɴ*\n\n` +
              `> Nahi maujood hai Session absen Group mein ye!`
          )
      }
      
      const absen = global.absensi[chatId]
      const totalPeserta = absen.peserta.length
      
      delete global.absensi[chatId]
      
      await m.reply(
          `✅ *ABSEN CLOSED!*\n\n` +
          `Penyebab?\n` +
          `📝 ${absen.keterangan}\n` +
          `👥 Total hadir: ${totalPeserta}\n\n` +
          `Session absen ho chuka delete kiya gaya.`
      )
  }
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
