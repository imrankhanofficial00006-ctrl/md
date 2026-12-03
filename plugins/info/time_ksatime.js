// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'time_ksatime',
  command: ["ksatime"],
  category: 'info',
  emoji: '🕒',
  desc: "Saudi Arabia (Riyadh/Makkah) ka live waqt dekhein",
  usage: "",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const now = new Date()
      const tm = now.toLocaleString('en-US', { timeZone: 'Asia/Riyadh', dateStyle: 'full', timeStyle: 'medium' })
      return reply(`╭───「 🕒 *SAUDI ARABIA (RIYADH/MAKKAH)* 」\n│ ▸ ${tm}\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
