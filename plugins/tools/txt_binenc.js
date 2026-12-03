// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'txt_binenc',
  command: ["binenc"],
  category: 'tools',
  emoji: '🧰',
  desc: "Text ko Binary (0101) mein badlein",
  usage: "<text>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const t = (text || '').trim()
      if (!t) return reply(`Text likhein.\nMisaal: *${prefix}binenc Salam Abdul MD*`)
      const out = t.split('').map(c=>c.charCodeAt(0).toString(2).padStart(8,'0')).join(' ')
      return reply(`╭───「 🧰 *BINENC* 」\n${out}\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
