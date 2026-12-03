// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'isl_istighfar',
  command: ["istighfar"],
  category: 'islam',
  emoji: '🕌',
  desc: "Istighfar Arabi aur Roman Urdu tarjume ke sath",
  usage: "",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      return reply(`╭───「 🕌 *ISTIGHFAR* 」\n│\n│ أَسْتَغْفِرُ اللّٰهَ الْعَظِيمَ وَأَتُوبُ إِلَيْهِ\n│\n│ *Tarjuma:* Main Azmat wale Allah se maafi mangta hun aur usi ki taraf tauba karta hun.\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
