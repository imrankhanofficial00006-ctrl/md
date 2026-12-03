// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'txt_urlenc',
  command: ["urlenc"],
  category: 'tools',
  emoji: '🧰',
  desc: "Text ko URL-safe encode karein",
  usage: "<text>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const t = (text || '').trim()
      if (!t) return reply(`Text likhein.\nMisaal: *${prefix}urlenc Salam Abdul MD*`)
      const out = encodeURIComponent(t)
      return reply(`╭───「 🧰 *URLENC* 」\n${out}\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
