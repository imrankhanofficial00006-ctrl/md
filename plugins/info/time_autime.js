// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'time_autime',
  command: ["autime"],
  category: 'info',
  emoji: '🕒',
  desc: "Australia (Sydney) ka live waqt dekhein",
  usage: "",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const now = new Date()
      const tm = now.toLocaleString('en-US', { timeZone: 'Australia/Sydney', dateStyle: 'full', timeStyle: 'medium' })
      return reply(`╭───「 🕒 *AUSTRALIA (SYDNEY)* 」\n│ ▸ ${tm}\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
