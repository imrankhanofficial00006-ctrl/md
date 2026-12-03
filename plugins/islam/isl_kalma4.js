// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'isl_kalma4',
  command: ["kalma4"],
  category: 'islam',
  emoji: '🕌',
  desc: "Chautha Kalma Tauheed Arabi aur Roman Urdu tarjume ke sath",
  usage: "",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      return reply(`╭───「 🕌 *CHAUTHA KALMA TAUHEED* 」\n│\n│ لَا إِلٰهَ إِلَّا اللّٰهُ وَحْدَهُ لَا شَرِيكَ لَهُ لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ\n│\n│ *Tarjuma:* Allah ke siwa koi mabood nahi, wo akela hai, usi ki badshahi aur usi ki tareef hai.\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
