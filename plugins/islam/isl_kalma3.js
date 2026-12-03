// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'isl_kalma3',
  command: ["kalma3"],
  category: 'islam',
  emoji: '🕌',
  desc: "Teesra Kalma Tamjeed Arabi aur Roman Urdu tarjume ke sath",
  usage: "",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      return reply(`╭───「 🕌 *TEESRA KALMA TAMJEED* 」\n│\n│ سُبْحَانَ اللّٰهِ وَالْحَمْدُ لِلّٰهِ وَلَا إِلٰهَ إِلَّا اللّٰهُ وَاللّٰهُ أَكْبَرُ\n│\n│ *Tarjuma:* Allah paak hai, sab tareef Allah ke liye hai, Allah ke siwa koi mabood nahi aur Allah sab se bara hai.\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
