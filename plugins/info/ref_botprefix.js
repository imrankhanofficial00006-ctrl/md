// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'ref_botprefix',
  command: ["botprefix"],
  category: 'info',
  emoji: '📌',
  desc: "botprefix ki fori maloomat dekhein",
  usage: "",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      return reply(`╭───「 📌 *BOTPREFIX* 」\n│ Bot Prefix: Dot (.) istemal karein, misaal: .menu, .dashboard, .htmlgames\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
