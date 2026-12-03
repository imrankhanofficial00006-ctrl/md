// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'txt_uniqwords',
  command: ["uniqwords"],
  category: 'tools',
  emoji: '🧰',
  desc: "Text se duplicate alfaaz hata dein",
  usage: "<text>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const t = (text || '').trim()
      if (!t) return reply(`Text likhein.\nMisaal: *${prefix}uniqwords Salam Abdul MD*`)
      const out = [...new Set(t.split(/\s+/))].join(' ')
      return reply(`╭───「 🧰 *UNIQWORDS* 」\n${out}\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
