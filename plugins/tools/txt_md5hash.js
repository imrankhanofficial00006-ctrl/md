// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'txt_md5hash',
  command: ["md5hash"],
  category: 'tools',
  emoji: '🧰',
  desc: "Text ka MD5 hash banayein",
  usage: "<text>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const t = (text || '').trim()
      if (!t) return reply(`Text likhein.\nMisaal: *${prefix}md5hash Salam Abdul MD*`)
      const out = require('crypto').createHash('md5').update(t).digest('hex')
      return reply(`╭───「 🧰 *MD5HASH* 」\n${out}\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
