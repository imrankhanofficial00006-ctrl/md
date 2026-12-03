// cr: Abdul MD
// relationship/xp-birthday — ek file: metadata + code feature (gabungan se engine2/plugins/relationship/xp-birthday.js)
const __hm = require("../../lib/adapter/e2.js")
const __meta = {
  "command": [
    "bday"
  ],
  "category": "fun",
  "owner": false,
  "group": false,
  "admin": false,
  "botAdmin": false,
  "desc": "Feature bday (Abdul MD Pack)"
}
const __vdir = require('path').join(__dirname, "../../lib/ext/plugins/relationship").split('\\').join('/')
module.exports = __hm.plugin("relationship/xp-birthday", __meta, async function () {
  const __dirname = __vdir, __filename = __vdir + '/xp-birthday.js'
  const __hmExports = {};
  let handler = async (m) => {
    const db = global.db?.data?.users
    if (!db) return m.reply('❌ DB nahi mila')
  
    const target = m.mentionedJid?.[0] || m.quoted?.sender || m.sender
    const user = db[target]
  
    if (!user?.birthday) {
      return m.reply(
        target === m.sender
          ? '❌ Aapne abhi nahi set birthday'
          : '❌ User abhi nahi set birthday'
      )
    }
  
    const parts = user.birthday.split('-').map(Number)
  
    const d = parts[0]
    const mo = parts[1]
    const y = parts[2]
  
    const months = [
      'Januari','February','March','April','May','June',
      'July','August','September','October','November','Desember'
    ]
  
    const now = new Date()
    const year = now.getFullYear()
  
    let next = new Date(year, mo - 1, d)
    if (next < now) next = new Date(year + 1, mo - 1, d)
  
    const diff = Math.ceil((next - now) / 86400000)
  
    const isToday =
      now.getDate() === d &&
      now.getMonth() === mo - 1
  
    // AGE REAL
    let ageText = '-'
    if (y) {
      let age = now.getFullYear() - y
      const hasNotBirthday =
        now.getMonth() + 1 < mo ||
        (now.getMonth() + 1 === mo && now.getDate() < d)
  
      if (hasNotBirthday) age--
      ageText = `${age} Year`
    }
  
    let birthText = y
      ? `${d} ${months[mo - 1]} ${y}`
      : `${d} ${months[mo - 1]}`
  
    let text = `🎂 *BIRTHDAY INFO*\n\n`
    text += `👤 @${target.split('@')[0]}\n`
    text += `📅 ${birthText}\n`
    text += `🎂 Age : ${ageText}\n`
  
    text += isToday
      ? `🎉 Din Ye ULTAH!\n`
      : `⏳ ${diff} din dobara\n`
  
    if (isToday) text += `\n🎊 HAPPY BIRTHDAY 🎊`
  
    m.reply(text, { mentions: [target] })
  }
  
  handler.help = ['birthday']
  handler.tags = ['info', 'xp']
  handler.command = /^birthday|bday|ultah$/i
  const __hmDefault = handler
  Object.defineProperty(__hmExports, "default", { enumerable: true, get: () => __hmDefault });
  return __hmExports
})
