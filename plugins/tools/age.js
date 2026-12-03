// cr: Abdul MD
'use strict'
module.exports = {
  name: 'age',
  command: ['age', 'umar'],
  category: 'tools',
  emoji: '🎂',
  desc: 'Tareekh-e-paidaish se sahi umar aur agli salgirah maloom karein',
  usage: '<YYYY-MM-DD>',
  run: async ({ args, prefix, reply }) => {
    const raw = (args[0] || '').trim()
    const dob = new Date(raw)
    if (!raw || isNaN(dob.getTime())) {
      return reply(`Format ghalat hai.\nMisaal: *${prefix}umar 2004-08-14*`)
    }
    const now = new Date()
    let y = now.getFullYear() - dob.getFullYear()
    let m = now.getMonth() - dob.getMonth()
    let d = now.getDate() - dob.getDate()
    if (d < 0) { m--; d += new Date(now.getFullYear(), now.getMonth(), 0).getDate() }
    if (m < 0) { y--; m += 12 }
    const nextBday = new Date(now.getFullYear(), dob.getMonth(), dob.getDate())
    if (nextBday < now) nextBday.setFullYear(now.getFullYear() + 1)
    const daysLeft = Math.ceil((nextBday - now) / 86400000)
    return reply([
      '╭───「 🎂 *UMAR KA HISAB* 」',
      `│ ▸ *Umar*          : ${y} saal, ${m} mahine, ${d} din`,
      `│ ▸ *Agli Salgirah* : ${daysLeft} din baqi 🎉`,
      '╰──────────────────────────'
    ].join('\n'))
  }
}
