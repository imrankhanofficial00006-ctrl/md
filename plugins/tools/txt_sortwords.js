// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'txt_sortwords',
  command: ["sortwords"],
  category: 'tools',
  emoji: '🧰',
  desc: "Text ke alfaaz ko A-Z tarteeb dein",
  usage: "<text>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const t = (text || '').trim()
      if (!t) return reply(`Text likhein.\nMisaal: *${prefix}sortwords Salam Abdul MD*`)
      const out = t.split(/\s+/).sort().join(' ')
      return reply(`╭───「 🧰 *SORTWORDS* 」\n${out}\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
