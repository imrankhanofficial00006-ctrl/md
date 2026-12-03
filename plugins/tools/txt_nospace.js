// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'txt_nospace',
  command: ["nospace"],
  category: 'tools',
  emoji: '🧰',
  desc: "Text se sab spaces hata dein",
  usage: "<text>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const t = (text || '').trim()
      if (!t) return reply(`Text likhein.\nMisaal: *${prefix}nospace Salam Abdul MD*`)
      const out = t.replace(/\s+/g, '')
      return reply(`╭───「 🧰 *NOSPACE* 」\n${out}\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
