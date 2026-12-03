// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'txt_hexdec',
  command: ["hexdec"],
  category: 'tools',
  emoji: '🧰',
  desc: "Hexadecimal ko normal text mein badlein",
  usage: "<text>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const t = (text || '').trim()
      if (!t) return reply(`Text likhein.\nMisaal: *${prefix}hexdec Salam Abdul MD*`)
      const out = Buffer.from(t.replace(/\s+/g,''), 'hex').toString('utf8')
      return reply(`╭───「 🧰 *HEXDEC* 」\n${out}\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
