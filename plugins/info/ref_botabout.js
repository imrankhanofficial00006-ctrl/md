// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'ref_botabout',
  command: ["botabout"],
  category: 'info',
  emoji: '📌',
  desc: "botabout ki fori maloomat dekhein",
  usage: "",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      return reply(`╭───「 📌 *BOTABOUT* 」\n│ Abdul MD — Mukammal Roman Urdu WhatsApp Bot, 5,000+ commands, Clean UI & Interactive HTML Games.\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
