// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'ref_http502',
  command: ["http502"],
  category: 'info',
  emoji: '📌',
  desc: "http502 ki fori maloomat dekhein",
  usage: "",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      return reply(`╭───「 📌 *HTTP502* 」\n│ HTTP 502 Bad Gateway — Upstream server se ghalat jawab mila.\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
