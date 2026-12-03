// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'txt_sha1hash',
  command: ["sha1hash"],
  category: 'tools',
  emoji: '🧰',
  desc: "Text ka SHA1 hash banayein",
  usage: "<text>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const t = (text || '').trim()
      if (!t) return reply(`Text likhein.\nMisaal: *${prefix}sha1hash Salam Abdul MD*`)
      const out = require('crypto').createHash('sha1').update(t).digest('hex')
      return reply(`╭───「 🧰 *SHA1HASH* 」\n${out}\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
