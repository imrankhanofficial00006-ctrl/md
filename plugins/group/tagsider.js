// cr: Abdul MD
// group/tagsider — ek file: metadata + code feature (gabungan se engine1/plugins/group/tagsider.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "tagsider",
  "command": [
    "tagsider",
    "tagnonaktif",
    "panggilsider"
  ],
  "category": "group",
  "desc": "Memanggil member nahi Active ke sath gaya idol ekspresif ✨",
  "usage": ".tagsider <pesan>",
  "owner": false,
  "group": true,
  "private": false,
  "premium": false,
  "cooldown": 30,
  "energi": 2,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/tagsider", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/tagsider.js'
  const module = { exports: {} }; const exports = module.exports;
  const fs = require('fs')
  const path = require('path')
  
  const pluginConfig = {
      name: 'tagsider',
      alias: ['tagnonaktif', 'panggilsider'],
      category: 'group',
      description: 'Memanggil member nahi on ke sath gaya idol ekspresif ✨',
      usage: '.tagsider <paigham>',
      example: '.tagsider Chalein Active ya~',
      cooldown: 30,
      energi: 2,
      isGroup: true,
      isAdmin: true,
      isBotAdmin: true
  }
  
  async function handler(m, { sock }) {
      try {
          const jidGrup = m.chat
          const PERIODE_MENIT = 7 * 24 * 60
          const DB_PATH = path.join(__dirname, '../../database/other/sider.json')
  
          const textInput = m.text ? m.text.trim() : ''
          const pesanUser = textInput || 'Nee~ kyun sirf chup sirf? 🥺 Chalein chat karein bareng main ~ ✨'
  
          if (!fs.existsSync(DB_PATH)) {
              return m.reply(
  `🌸 *Abdul MD Notice* 🌸
  
  🥺 Yah... databasenya abhi nahi maujood hai...
  👉 Istemal karein *.resetsider* pehle ya~
 
 ✨ Main intezar karein ya!`
              )
          }
  
          const db = JSON.parse(fs.readFileSync(DB_PATH))
          const dataGrup = db[jidGrup] || {}
  
          if (!dataGrup.startDate) {
              return m.reply(
  `💫 *Abhi nahi started ye~*
 
 😳 Main abhi nahi sakta hai pantau aap sab...
 👉 Run karein *.resetsider* pehle ya!
 
 ✨ Taake main sakta hai dekhein kaun jo on~`
              )
          }
  
          const startDate = new Date(dataGrup.startDate)
          const sekarang = new Date()
          const selisihMs = sekarang - startDate
          const totalDetik = Math.floor(selisihMs / 1000)
  
          const sisaTotalDetik = Math.max(0, (PERIODE_MENIT * 60) - totalDetik)
          const periodeSelesai = sisaTotalDetik <= 0
  
          if (!periodeSelesai) {
              const sisaJam = Math.floor(sisaTotalDetik / 3600)
              const sisaMenit = Math.floor((sisaTotalDetik % 3600) / 60)
  
              const sisaWaktu = `${sisaJam.toString().padStart(2, '0')}j ${sisaMenit.toString().padStart(2, '0')}m`
  
              return m.reply(
  `⏳ *Sabar ya~* 😣
 
 Main abhi bhi mengamati aap sab sab... 👀✨ 
 Abhi nahi waktunya manggil jo chup 😴
 
 🕒 Remaining waqt: *${sisaWaktu}*
 
 💭 Intezar karein main ya... baad mein main panggil ek-ek 😏`
              )
          }
  
          await m.react('👀')
  
          const metaGrup = await sock.groupMetadata(jidGrup)
          const senderId = m.sender
  
          const semuaAnggota = metaGrup.participants.map(p => {
              let userId = p.jid || p.id || ''
              return userId.replace('@lid', '@s.whatsapp.net').split('@')[0]
          })
  
          const anggotaAktif = (dataGrup.activeUsers || []).map(id => id.split('@')[0])
          const siderList = semuaAnggota.filter(uid => !anggotaAktif.includes(uid))
  
          if (siderList.length === 0) {
              await m.react('🥳')
              return m.reply(
  `🌟 *WOWWW!* 😆✨
 
 Sab member on ?! 
 💖 Main fakhar bohot sama aap sab~
 
 🥰 Aap sab sahi-sahi bersinar!`
              )
          }
  
          const siderMentions = siderList.map(n => n + '@s.whatsapp.net')
  
          const listText = siderList
              .map((nomor, i) => `│ ${i + 1}. @${nomor}`)
              .join('\n')
  
          const message =
  `╭━━━『 🌸 *Ai Calling You~* 🌸 』━━━
  │
  │ 🥺 *Paigham:*
  │ ${pesanUser}
  │
  │ 😎 *Jo manggil:*
  │ @${senderId.split('@')[0]}
  │
  ├━━━『 😶 *Jo sirf ngintip* 😶 』━━━
  ${listText}
 │
 ╰━━━━━━━━━━━━━━━━━━━━━━━
 
 😏 "Main pata hai aap sab online..."
 🥀 "Lekin kyun sirf read kiya gaya sirf? hm?"
 🥺 "Chalein ... chat karein thora sirf~"
 ✨ "Taake main makin pasand sama aap sab 💖"`
  
          await sock.sendMessage(m.chat, {
              text: message,
              mentions: [...siderMentions, senderId]
          }, { quoted: m })
  
          await m.react('💖')
  
      } catch (err) {
          console.error('[TAGSIDER ERROR]', err)
          await m.react('😵')
  
          return m.reply(
  `❌ *Eh?! Error?!* 😖
  
  💔 Maujood hai jo ghalat...
  👉 ${err.message}
  
  🥺 Maafin main ya... main bakal koshish karein dobara baad mein...`
          )
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})
