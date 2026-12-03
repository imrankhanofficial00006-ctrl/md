// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'txt_sha512hash',
  command: ["sha512hash"],
  category: 'tools',
  emoji: '🧰',
  desc: "Text ka SHA512 hash banayein",
  usage: "<text>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const t = (text || '').trim()
      if (!t) return reply(`Text likhein.\nMisaal: *${prefix}sha512hash Salam Abdul MD*`)
      const out = require('crypto').createHash('sha512').update(t).digest('hex')
      return reply(`╭───「 🧰 *SHA512HASH* 」\n${out}\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
