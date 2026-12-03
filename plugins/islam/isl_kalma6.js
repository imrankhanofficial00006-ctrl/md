// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'isl_kalma6',
  command: ["kalma6"],
  category: 'islam',
  emoji: '🕌',
  desc: "Chhata Kalma Radd-e-Kufr Arabi aur Roman Urdu tarjume ke sath",
  usage: "",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      return reply(`╭───「 🕌 *CHHATA KALMA RADD-E-KUFR* 」\n│\n│ اللّٰهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ أَنْ أُشْرِكَ بِكَ شَيْئًا وَأَنَا أَعْلَمُ بِهِ\n│\n│ *Tarjuma:* Aye Allah! Main teri Bow mangta hun is baat se ke main tere sath kisi ko shareek karun.\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
