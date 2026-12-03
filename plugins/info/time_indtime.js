// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'time_indtime',
  command: ["indtime"],
  category: 'info',
  emoji: '🕒',
  desc: "India (Delhi) ka live waqt dekhein",
  usage: "",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const now = new Date()
      const tm = now.toLocaleString('en-US', { timeZone: 'Asia/Kolkata', dateStyle: 'full', timeStyle: 'medium' })
      return reply(`╭───「 🕒 *INDIA (DELHI)* 」\n│ ▸ ${tm}\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
