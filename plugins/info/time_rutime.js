// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'time_rutime',
  command: ["rutime"],
  category: 'info',
  emoji: '🕒',
  desc: "Russia (Moscow) ka live waqt dekhein",
  usage: "",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const now = new Date()
      const tm = now.toLocaleString('en-US', { timeZone: 'Europe/Moscow', dateStyle: 'full', timeStyle: 'medium' })
      return reply(`╭───「 🕒 *RUSSIA (MOSCOW)* 」\n│ ▸ ${tm}\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
