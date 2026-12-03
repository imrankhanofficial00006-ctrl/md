// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'isl_kalma1',
  command: ["kalma1"],
  category: 'islam',
  emoji: '🕌',
  desc: "Pehla Kalma Tayyab Arabi aur Roman Urdu tarjume ke sath",
  usage: "",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      return reply(`╭───「 🕌 *PEHLA KALMA TAYYAB* 」\n│\n│ لَا إِلٰهَ إِلَّا اللّٰهُ مُحَمَّدٌ رَسُولُ اللّٰهِ\n│\n│ *Tarjuma:* Allah ke siwa koi mabood nahi, Muhammad (SAW) Allah ke Rasool hain.\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
