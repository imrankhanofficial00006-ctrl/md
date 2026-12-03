// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'isl_kalma2',
  command: ["kalma2"],
  category: 'islam',
  emoji: '🕌',
  desc: "Doosra Kalma Shahadat Arabi aur Roman Urdu tarjume ke sath",
  usage: "",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      return reply(`╭───「 🕌 *DOOSRA KALMA SHAHADAT* 」\n│\n│ أَشْهَدُ أَنْ لَا إِلٰهَ إِلَّا اللّٰهُ وَحْدَهُ لَا شَرِيكَ لَهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ\n│\n│ *Tarjuma:* Main gawahi deta hun ke Allah ke siwa koi mabood nahi, wo akela hai uska koi shareek nahi, aur Muhammad (SAW) uske banday aur Rasool hain.\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
