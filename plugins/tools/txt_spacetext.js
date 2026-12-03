// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'txt_spacetext',
  command: ["spacetext"],
  category: 'tools',
  emoji: '🧰',
  desc: "Har harf ke darmiyan space lagayein",
  usage: "<text>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const t = (text || '').trim()
      if (!t) return reply(`Text likhein.\nMisaal: *${prefix}spacetext Salam Abdul MD*`)
      const out = t.split('').join(' ')
      return reply(`╭───「 🧰 *SPACETEXT* 」\n${out}\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
