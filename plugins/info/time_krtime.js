// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'time_krtime',
  command: ["krtime"],
  category: 'info',
  emoji: '🕒',
  desc: "South Korea (Seoul) ka live waqt dekhein",
  usage: "",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const now = new Date()
      const tm = now.toLocaleString('en-US', { timeZone: 'Asia/Seoul', dateStyle: 'full', timeStyle: 'medium' })
      return reply(`╭───「 🕒 *SOUTH KOREA (SEOUL)* 」\n│ ▸ ${tm}\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
