// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'ref_botcredits',
  command: ["botcredits"],
  category: 'info',
  emoji: '📌',
  desc: "botcredits ki fori maloomat dekhein",
  usage: "",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      return reply(`╭───「 📌 *BOTCREDITS* 」\n│ Abdul MD — Designed & Powered by Abdul MD Team (Roman Urdu Edition).\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
