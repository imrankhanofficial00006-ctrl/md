// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'time_detime',
  command: ["detime"],
  category: 'info',
  emoji: '🕒',
  desc: "Germany (Berlin) ka live waqt dekhein",
  usage: "",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const now = new Date()
      const tm = now.toLocaleString('en-US', { timeZone: 'Europe/Berlin', dateStyle: 'full', timeStyle: 'medium' })
      return reply(`╭───「 🕒 *GERMANY (BERLIN)* 」\n│ ▸ ${tm}\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
