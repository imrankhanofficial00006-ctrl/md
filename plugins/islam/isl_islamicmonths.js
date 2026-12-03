// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'isl_islamicmonths',
  command: ["islamicmonths"],
  category: 'islam',
  emoji: '🕌',
  desc: "12 Islami Mahine Arabi aur Roman Urdu tarjume ke sath",
  usage: "",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      return reply(`╭───「 🕌 *12 ISLAMI MAHINE* 」\n│\n│ 1. Muharram 2. Safar 3. Rabi-ul-Awwal 4. Rabi-us-Sani 5. Jamadi-ul-Awwal 6. Jamadi-us-Sani 7. Rajab 8. Shaban 9. Ramadan 10. Shawwal 11. Zil-Qadah 12. Zil-Hajj\n│\n│ *Tarjuma:* Hijri calendar ke 12 mubarak mahine.\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
