// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'ref_http401',
  command: ["http401"],
  category: 'info',
  emoji: '📌',
  desc: "http401 ki fori maloomat dekhein",
  usage: "",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      return reply(`╭───「 📌 *HTTP401* 」\n│ HTTP 401 Unauthorized — Login ya API key zaroori hai.\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
