// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'isl_durood',
  command: ["durood"],
  category: 'islam',
  emoji: '🕌',
  desc: "Durood Sharif Arabi aur Roman Urdu tarjume ke sath",
  usage: "",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      return reply(`╭───「 🕌 *DUROOD SHARIF* 」\n│\n│ اَللّٰھُمَّ صَلِّ عَلٰی مُحَمَّدٍ وَّعَلٰی اٰلِ مُحَمَّدٍ\n│\n│ *Tarjuma:* Aye Allah! Rehmat bhej Muhammad (SAW) par aur unki Aal par.\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
