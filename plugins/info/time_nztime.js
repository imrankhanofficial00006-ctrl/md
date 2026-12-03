// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'time_nztime',
  command: ["nztime"],
  category: 'info',
  emoji: '🕒',
  desc: "New Zealand (Auckland) ka live waqt dekhein",
  usage: "",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const now = new Date()
      const tm = now.toLocaleString('en-US', { timeZone: 'Pacific/Auckland', dateStyle: 'full', timeStyle: 'medium' })
      return reply(`╭───「 🕒 *NEW ZEALAND (AUCKLAND)* 」\n│ ▸ ${tm}\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
