// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'txt_hexenc',
  command: ["hexenc"],
  category: 'tools',
  emoji: '🧰',
  desc: "Text ko Hexadecimal mein badlein",
  usage: "<text>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const t = (text || '').trim()
      if (!t) return reply(`Text likhein.\nMisaal: *${prefix}hexenc Salam Abdul MD*`)
      const out = Buffer.from(t, 'utf8').toString('hex')
      return reply(`╭───「 🧰 *HEXENC* 」\n${out}\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
