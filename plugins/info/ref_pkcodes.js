// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'ref_pkcodes',
  command: ["pkcodes"],
  category: 'info',
  emoji: '📌',
  desc: "pkcodes ki fori maloomat dekhein",
  usage: "",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      return reply(`╭───「 📌 *PKCODES* 」\n│ Pakistan Dialing Codes: Lahore 042 • Karachi 021 • Islamabad 051 • Faisalabad 041 • Multan 061\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
