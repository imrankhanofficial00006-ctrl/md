// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'time_trtime',
  command: ["trtime"],
  category: 'info',
  emoji: '🕒',
  desc: "Turkey (Istanbul) ka live waqt dekhein",
  usage: "",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const now = new Date()
      const tm = now.toLocaleString('en-US', { timeZone: 'Europe/Istanbul', dateStyle: 'full', timeStyle: 'medium' })
      return reply(`╭───「 🕒 *TURKEY (ISTANBUL)* 」\n│ ▸ ${tm}\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
