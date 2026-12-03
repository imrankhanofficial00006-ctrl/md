// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'isl_kalma5',
  command: ["kalma5"],
  category: 'islam',
  emoji: '🕌',
  desc: "Panchwan Kalma Astaghfar Arabi aur Roman Urdu tarjume ke sath",
  usage: "",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      return reply(`╭───「 🕌 *PANCHWAN KALMA ASTAGHFAR* 」\n│\n│ أَسْتَغْفِرُ اللّٰهَ رَبِّي مِنْ كُلِّ ذَنْبٍ أَذْنَبْتُهُ عَمَدًا أَوْ خَطَأً\n│\n│ *Tarjuma:* Main Allah se apne tamam gunahon ki maafi mangta hun jo main ne jaan boojh kar ya bhool kar kiye.\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
