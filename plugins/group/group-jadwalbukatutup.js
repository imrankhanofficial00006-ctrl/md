// cr: Abdul MD
// group/group-jadwalbukatutup — ek file: metadata + code feature (gabungan se engine2/plugins/group/group-jadwalbukatutup.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "bukajam",
    "hapusbukajam",
    "hapusjadwal",
    "hapustutupjam",
    "tutupjam"
  ],
  "category": "group",
  "owner": false,
  "group": true,
  "admin": true,
  "botAdmin": true,
  "desc": "Feature bukajam (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/group").split('\\').join('/')
module.exports = __hm.plugin("group/group-jadwalbukatutup", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/group-jadwalbukatutup.js'
  const __hmExports = {};
  const schedules = global.groupSchedules || (global.groupSchedules = {})
  
  setInterval(async () => {
    try {
      if (!global.conn || !global.db?.data?.chats) return
  
      const now = new Date(
        new Date().toLocaleString('en-US', {
          timeZone: 'Asia/Jakarta'
        })
      )
  
      const current = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`
  
      for (const jid in global.db.data.chats) {
        const chat = global.db.data.chats[jid]
        if (!chat) continue
  
        try {
          if (chat.openTime === current) {
            const key = `${jid}_open_${current}`
  
            if (!schedules[key]) {
              schedules[key] = true
  
              await global.conn.groupSettingUpdate(
                jid,
                'not_announcement'
              )
  
              await global.conn.sendMessage(jid, {
                text: '✅ Group ho chuka opened.\nAbhi tamam Participant sakta send kar raha hai Message.'
              })
  
              setTimeout(() => delete schedules[key], 60000)
            }
          }
  
          if (chat.closeTime === current) {
            const key = `${jid}_close_${current}`
  
            if (!schedules[key]) {
              schedules[key] = true
  
              await global.conn.groupSettingUpdate(
                jid,
                'announcement'
              )
  
              await global.conn.sendMessage(jid, {
                text: '✅ Group ho chuka closed.\nAbhi sirf admin jo sakta send kar raha hai Message.'
              })
  
              setTimeout(() => delete schedules[key], 60000)
            }
          }
        } catch (e) {
          console.error(e)
        }
      }
    } catch (e) {
      console.error(e)
    }
  }, 60000)
  
  let handler = async (m, { text, command }) => {
    if (!global.db.data.chats[m.chat])
      global.db.data.chats[m.chat] = {}
  
    let chat = global.db.data.chats[m.chat]
  
    if (command === 'jadwal') {
      return m.reply(`
 📅 *SCHEDULE Automatic Group*
 
 🔓 Kholein Group : ${chat.openTime || 'Abhi set nahi hua'}
  🔒 Band karein Group : ${chat.closeTime || 'Abhi set nahi hua'}
  `.trim())
    }
  
    if (command === 'hapusbukajam') {
      if (!chat.openTime)
        return m.reply('❌ Schedule kholein group abhi nahi configured.')
  
      delete chat.openTime
      return m.reply('✅ Schedule kholein group kamyab delete kiya gaya.')
    }
  
    if (command === 'hapustutupjam') {
      if (!chat.closeTime)
        return m.reply('❌ Schedule band karein group abhi nahi configured.')
  
      delete chat.closeTime
      return m.reply('✅ Schedule band karein group kamyab delete kiya gaya.')
    }
  
    if (command === 'hapusjadwal') {
      delete chat.openTime
      delete chat.closeTime
  
      return m.reply('✅ Sab Schedule kholein & band karein group kamyab delete kiya gaya.')
    }
  
    let [jm, mnt] = text.split(':')
  
    if (!jm || !mnt) {
      return m.reply(`Misaal:\n.${command} 18:00`)
    }
  
    jm = parseInt(jm)
    mnt = parseInt(mnt)
  
    if (isNaN(jm) || jm < 0 || jm > 23)
      return m.reply('❗ Ghanta zaroori hai darmiyan 0 - 23')
  
    if (isNaN(mnt) || mnt < 0 || mnt > 59)
      return m.reply('❗ Minute zaroori hai darmiyan 0 - 59')
  
    const waktu = `${String(jm).padStart(2, '0')}:${String(mnt).padStart(2, '0')}`
  
    if (command === 'bukajam') {
      chat.openTime = waktu
      return m.reply(`✅ Schedule kholein group kamyab configured ke ${waktu} WIB`)
    }
  
    if (command === 'tutupjam') {
      chat.closeTime = waktu
      return m.reply(`✅ Schedule band karein group kamyab configured ke ${waktu} WIB`)
    }
  }
  
  handler.help = [
    'bukajam',
    'tutupjam',
    'Schedule',
    'hapusbukajam',
    'hapustutupjam',
    'hapusjadwal'
  ]
  
  handler.tags = ['group']
  
  handler.command =
    /^(bukajam|tutupjam|jadwal|hapusbukajam|hapustutupjam|hapusjadwal)$/i
  
  handler.group = true
  handler.admin = true
  handler.botAdmin = true
  
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
