// cr: Abdul MD
// owner/controlgrup — ek file: metadata + code feature (gabungan se engine1/plugins/owner/controlgrup.js)
const __hm = require("../../lib/adapter/e1.js")
const __meta = {
  "name": "controlgrup",
  "command": [
    "controlgrup",
    "ctrlgc",
    "controlgc"
  ],
  "category": "owner",
  "desc": "Kontrol Group Distance door",
  "usage": ".ctrlgc <id/index> <aksi>",
  "owner": true,
  "group": false,
  "private": false,
  "premium": false,
  "cooldown": 5,
  "energi": 0,
  "needs": {
    "apikeys": [],
    "scrapers": [],
    "assets": []
  }
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/owner").split('\\').join('/')
module.exports = __hm.plugin("owner/controlgrup", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/controlgrup.js'
  const module = { exports: {} }; const exports = module.exports;
  const { getDatabase } = require("../../lib/ext/src/lib/database.js") // Make sure karein path ye sahi
  const { getContentType } = require("../../lib/baileys-compat.js")
  
  const pluginConfig = {
      name: 'controlgrup',
      alias: ['ctrlgc', 'controlgc'],
      category: 'owner',
      description: 'Kontrol group Distance door',
      usage: '.ctrlgc <id/index> <aksi>',
      example: '.ctrlgc 1203xxxxx@g.us #close',
      isOwner: true,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      isEnabled: true
  }
  
  const delay = ms => new Promise(res => setTimeout(res, ms))
  const getQuotedText = (q) => q?.text || q?.body || q?.caption || ''
  
  // FIX: m.quoted nahi ke paas hai field `mimetype` mein root-.
  // Deteksi Type media zaroori hai ke zariye getContentType(m.quoted.paigham),
  // sama kayak pattern jo istemal hota hai mein tourl.js.
  const isImage = (q) => {
      if (!q?.message) return false
      const type = getContentType(q.message)
      return type === 'imageMessage'
  }
  
  async function handler(m, { sock }) {
      try {
          if (m.fromMe) return
  
          let text = m.args?.join(' ') || m.text || ''
  
          if (!text) {
              return m.reply(
  `🌸 *Abdul MD Control*
 
 ╭┈┈⬡「 📖 METHOD Istemal karein 」
 ┃ .ctrlgc <id/index> <aksi>
 ╰┈┈⬡
 
 ╭┈┈⬡「 ⚙️ ACTION 」
 ┃ #open | #close | #leave
  ┃ #ignore (Mute/Unmute bot)
  ┃ #setname | #setdesk (reply)
  ┃ #setpp (reply tasveer)
  ┃ #faketag number|tag|paigham
 ┃ freely text
 ╰┈┈⬡`
              )
          }
  
          let split = text.trim().split(' ')
          if (split.length < 2) return m.reply('❌ *Ehh~* Format ghalat hai~ 🥺')
  
          let input = split[0]
          let action = split.slice(1).join(' ')
          let target
  
          // ================= TARGET =================
          if (input.endsWith('@g.us')) {
              target = input
          } else if (!isNaN(input)) {
              if (!global.gcMap || !global.gcMap[input]) {
                  return m.reply('❌ *Ehh~* ID nahi mila! Run karein .listgc pehle~ 🥺')
              }
              target = global.gcMap[input]
          } else {
              return m.reply('❌ *Ehh~* Format ghalat hai~ 🥺')
          }
  
          const makeNotif = (msg) => {
              return `🌸 *Abdul MD Notification*\n\n╭┈┈⬡「 📢 INFO 」\n┃ Paigham se owner:\n┃\n┃ "${msg}" 💌\n╰┈┈⬡`
          }
  
          // ================= ACTION IGNORE (NEW) =================
          if (action === '#ignore') {
              const db = getDatabase()
              const group = db.getGroup(target) || {}
              const newState = !group.ignore
              
              db.setGroup(target, { ...group, ignore: newState })
              
              return m.reply(
                  `✅ *STATUS IGNORE Tabdeel kiya gaya*\n\n` +
                  `🎯 Target: ${target}\n` +
                  `📢 Status: ${newState ? 'ACTIVE (Bot Chup)' : 'NON-ACTIVE (Bot Respon)'}`
              )
          }
  
          // ================= FAKETAG =================
          if (action.startsWith('#faketag')) {
              let raw = action.replace('#faketag', '').trim()
              if (!raw.includes('|')) return m.reply('❌ *Ehh~* Format faketag ghalat~ 🥺')
  
              let [nomor, pesanTag, pesan] = raw.split('|')
              nomor = nomor.replace(/[^0-9]/g, '')
              let jid = nomor + '@s.whatsapp.net'
  
              let fakeQuoted = {
                  key: { fromMe: false, participant: jid, remoteJid: target },
                  message: { conversation: pesanTag }
              }
  
              await sock.sendMessage(target, {
                  text: pesan,
                  contextInfo: { mentionedJid: [jid], quotedMessage: fakeQuoted.message, participant: jid }
              }, { quoted: fakeQuoted })
  
              return m.reply(`✅ *Yatta~* FAKETAG SENT ke ${target} ✨`)
          }
  
          // ================= ACTION DOOSRA =================
          if (action === '#close') {
              await sock.groupSettingUpdate(target, 'announcement')
              await sock.sendMessage(target, { text: makeNotif('Group closed ki taraf se owner') })
              return m.reply(`✅ *Yatta~* Close: ${target} ✨`)
          }
  
          if (action === '#open') {
              await sock.groupSettingUpdate(target, 'not_announcement')
              await sock.sendMessage(target, { text: makeNotif('Group opened wapas') })
              return m.reply(`✅ *Yatta~* Open: ${target} ✨`)
          }
  
          if (action === '#leave') {
              await sock.sendMessage(target, { text: makeNotif('Bot exit 👋') })
              await delay(1000)
              await sock.groupLeave(target)
              return m.reply(`👋 Bahir niklein: ${target}`)
          }
  
          if (action.startsWith('#setname')) {
              if (!m.quoted) return m.reply('❌ *Ehh~* Reply text~ 🥺')
              await sock.groupUpdateSubject(target, getQuotedText(m.quoted))
              return m.reply('✅ *Yatta~* Naam tabdeel kiya gaya~ ✨')
          }
  
          if (action.startsWith('#setpp')) {
              if (!m.quoted || !isImage(m.quoted)) return m.reply('❌ *Ehh~* Reply tasveer~ 🥺')
              let media = await m.quoted.download()
              await sock.updateProfilePicture(target, media)
              return m.reply('✅ *Yatta~* PP tabdeel kiya gaya~ ✨')
          }
  
          // ================= DEFAULT (Bhejein Paigham) =================
          await sock.sendMessage(target, { text: makeNotif(action) })
          return m.reply(`✅ *Yatta~* Paigham Sent ke ${target} ✨`)
  
      } catch (err) {
          console.error('[CTRLGC ERROR]', err)
          m.reply(`❌ *Gomen ne~* ✦\n\n> ${err.message}\n\n_Ai ho chuka koshish karein jo Best lekin nakaam bhi... koshish karein dobara baad mein ya~ 🌸_`)
      }
  }
  
  module.exports = {
      config: pluginConfig,
      handler
  }
  return module.exports
})
