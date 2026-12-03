// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'txt_sha256hash',
  command: ["sha256hash"],
  category: 'tools',
  emoji: '🧰',
  desc: "Text ka SHA256 hash banayein",
  usage: "<text>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const t = (text || '').trim()
      if (!t) return reply(`Text likhein.\nMisaal: *${prefix}sha256hash Salam Abdul MD*`)
      const out = require('crypto').createHash('sha256').update(t).digest('hex')
      return reply(`╭───「 🧰 *SHA256HASH* 」\n${out}\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
