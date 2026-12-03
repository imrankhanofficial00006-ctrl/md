// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'txt_revtext',
  command: ["revtext"],
  category: 'tools',
  emoji: '🧰',
  desc: "Text ko ulta (Reverse) karein",
  usage: "<text>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const t = (text || '').trim()
      if (!t) return reply(`Text likhein.\nMisaal: *${prefix}revtext Salam Abdul MD*`)
      const out = t.split('').reverse().join('')
      return reply(`╭───「 🧰 *REVTEXT* 」\n${out}\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
