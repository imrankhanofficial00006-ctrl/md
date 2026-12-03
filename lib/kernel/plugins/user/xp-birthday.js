// cr: Abdul MD
import { adapt } from '../../lib/engine/plugins.js'
let handler = async (m) => {
  const db = global.kdb?.data?.users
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

handler.help = ['xp-birthday']
handler.tags = ['user']
handler.command = ['xp-birthday']
export default adapt(handler, { category: 'user' })
