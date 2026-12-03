// cr: Abdul MD
// group/notifmakan — ek file: metadata + code feature (gabungan se engine7/plugins/group/notifmakan.js)
const __hm = require("../../lib/adapter/e7.js")
const __meta = {
  "name": "notifmakan",
  "command": [
    "notifmakan",
    "jadwalmakan",
    "makanreminder"
  ],
  "category": "group",
  "desc": "Set karein Reminder Time eat automatic",
  "usage": ".notifmakan on <jam1,jam2,...> [menu] / off / edit <jam1,jam2,...> [menu]",
  "owner": false,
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
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/notifmakan", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/notifmakan.js'
  const __hmExports = {};
  const { setNotifMakan, toggleNotif, getNotif, deleteNotif, parseJadwal } = require("../../lib/ext/src/lib/haimiya-notif-scheduler.js");
  
  const pluginConfig = {
      name: 'notifmakan',
      alias: ['jadwalmakan', 'makanreminder'],
      category: 'group',
      description: 'Set karein Reminder waqt eat automatic',
      usage: '.notifmakan on <jam1,jam2,...> [menu] / off / edit <jam1,jam2,...> [menu]',
      example: '.notifmakan on 07.00,12.00,19.00 Rice Field',
      isOwner: false,
      isPremium: false,
      isGroup: false,
      isPrivate: false,
      cooldown: 5,
      energi: 0,
      isEnabled: true
  }
  
  function handler(m) {
      const args = m.args || []
      const sub = args[0]?.toLowerCase()
      const chatJid = m.chat
      const sender = m.sender
  
      const existing = getNotif('eat', sender, chatJid)
  
      if (!sub || !['on', 'off', 'edit'].includes(sub)) {
          const status = existing
              ? (existing.enabled ? '✅ Active' : '❌ Inactive')
              : '⚪ Abhi set nahi hua'
  
          let info = `🍽️ *REMINDER EAT*\n\n`
          info += `📌 *Status:* ${status}\n`
  
          if (existing) {
              info += `⏰ *Schedule:* ${existing.jadwal.map(j => `*${j}* WIB`).join(', ')}\n`
              if (existing.menu) info += `🍴 *Menu:* _${existing.menu}_\n`
          }
  
          info += `\n*📋 Method Istemal karein:*\n`
          info += `> \`${m.prefix}notifmakan on 07.00,12.00,19.00\`\n`
          info += `> \`${m.prefix}notifmakan on 07.00,12.00 Fried Rice\`\n`
          info += `> \`${m.prefix}notifmakan edit 08.00,13.00\`\n`
          info += `> \`${m.prefix}notifmakan off\`\n`
          info += `\n> 💡 _Jam sakta hai istemal karein dot ya dot dua (07.00 / 07:00)_\n`
          info += `> 💡 _Bisa multiple ghanta, pisahkan istemal karein koma_`
  
          return m.reply(info)
      }
  
      if (sub === 'off') {
          if (!existing) {
              return m.reply(`❌ *Abhi nahi maujood hai Reminder eat* jo on chat mein ye`)
          }
          toggleNotif('eat', sender, chatJid, false)
          return m.reply(`✅ *Reminder eat disabled* 🔕\n\n> Type karein \`${m.prefix}notifmakan on\` ke liye enabling wapis`)
      }
  
      if (sub === 'on') {
          if (existing?.enabled && args.length === 1) {
              return m.reply(`⚠️ *Reminder eat ho chuka on!*\n\n⏰ Schedule: ${existing.jadwal.map(j => `*${j}*`).join(', ')} WIB\n\n> Istemal karein \`${m.prefix}notifmakan edit\` ke liye change Schedule`)
          }
  
          if (existing && args.length === 1) {
              toggleNotif('eat', sender, chatJid, true)
              return m.reply(`✅ *Reminder eat enabled wapis!* 🔔\n\n⏰ Schedule: ${existing.jadwal.map(j => `*${j}*`).join(', ')} WIB`)
          }
  
          const timeInput = args[1]
          if (!timeInput) {
              return m.reply(`❌ *Daalein Schedule eat!*\n\n> Misaal: \`${m.prefix}notifmakan on 07.00,12.00,19.00\``)
          }
  
          const jadwal = parseJadwal(timeInput)
          if (jadwal.length === 0) {
              return m.reply(`❌ *Format ghanta ghalat!*\n\n> Istemal karein format *HH.MM* ya *HH:MM*\n> Misaal: \`07.00,12.30,19.00\``)
          }
  
          const menu = args.slice(2).join(' ').trim()
          setNotifMakan(sender, chatJid, jadwal, menu)
  
          let reply = `✅ *Reminder eat on!* 🔔\n\n`
          reply += `⏰ *Schedule:*\n`
          for (const j of jadwal) {
              const label = getMealLabel(j)
              reply += `> 🕐 *${j}* WIB _(${label})_\n`
          }
          if (menu) reply += `\n🍴 *Menu:* _${menu}_`
          reply += `\n\n> 💡 _Notifikasi hoga bheja gaya chat mein ye har hari_`
  
          return m.reply(reply)
      }
  
      if (sub === 'edit') {
          if (!existing) {
              return m.reply(`❌ *Abhi nahi maujood hai Reminder eat!*\n\n> On karein pehle: \`${m.prefix}notifmakan on 07.00,12.00,19.00\``)
          }
  
          const timeInput = args[1]
          if (!timeInput) {
              return m.reply(`❌ *Daalein Schedule naya!*\n\n> Misaal: \`${m.prefix}notifmakan edit 08.00,13.00,20.00\``)
          }
  
          const jadwal = parseJadwal(timeInput)
          if (jadwal.length === 0) {
              return m.reply(`❌ *Format ghanta ghalat!*\n\n> Istemal karein format *HH.MM* ya *HH:MM*\n> Misaal: \`08.00,13.00,20.00\``)
          }
  
          const menu = args.slice(2).join(' ').trim() || existing.menu || ''
          setNotifMakan(sender, chatJid, jadwal, menu)
  
          let reply = `✅ *Schedule eat updated!* ✏️\n\n`
          reply += `⏰ *Schedule naya:*\n`
          for (const j of jadwal) {
              const label = getMealLabel(j)
              reply += `> 🕐 *${j}* WIB _(${label})_\n`
          }
          if (menu) reply += `\n🍴 *Menu:* _${menu}_`
  
          return m.reply(reply)
      }
  }
  
  function getMealLabel(jam) {
      const hour = parseInt(jam.split(':')[0], 10)
      if (hour >= 4 && hour < 10) return 'morning'
      if (hour >= 10 && hour < 15) return 'afternoon'
      if (hour >= 15 && hour < 18) return 'evening'
      return 'night'
  }
  
  
  
  Object.defineProperty(__hmExports, "config", { enumerable: true, get: () => pluginConfig });
  Object.defineProperty(__hmExports, "handler", { enumerable: true, get: () => handler });
  return __hmExports
})
