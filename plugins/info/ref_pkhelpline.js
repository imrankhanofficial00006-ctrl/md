// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'ref_pkhelpline',
  command: ["pkhelpline"],
  category: 'info',
  emoji: '📌',
  desc: "pkhelpline ki fori maloomat dekhein",
  usage: "",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      return reply(`╭───「 📌 *PKHELPLINE* 」\n│ Pakistan Emergency Numbers: Police 15 • Rescue 1122 • Motorway 130 • Edhi 115\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
