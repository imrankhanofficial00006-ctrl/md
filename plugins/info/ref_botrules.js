// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'ref_botrules',
  command: ["botrules"],
  category: 'info',
  emoji: '📌',
  desc: "botrules ki fori maloomat dekhein",
  usage: "",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      return reply(`╭───「 📌 *BOTRULES* 」\n│ Abdul MD Rules: Spam na karein • Bot ko call na karein • Commands sahi format mein istemal karein.\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
