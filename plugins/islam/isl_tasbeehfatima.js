// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'isl_tasbeehfatima',
  command: ["tasbeehfatima"],
  category: 'islam',
  emoji: '🕌',
  desc: "Tasbeeh-e-Fatima Arabi aur Roman Urdu tarjume ke sath",
  usage: "",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      return reply(`╭───「 🕌 *TASBEEH-E-FATIMA* 」\n│\n│ 33× SubhanAllah • 33× Alhamdulillah • 34× Allahu Akbar\n│\n│ *Tarjuma:* Har farz namaz ke baad aur sone se pehle parhna masnoon hai.\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
