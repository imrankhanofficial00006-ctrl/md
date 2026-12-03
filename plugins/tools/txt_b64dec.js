// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'txt_b64dec',
  command: ["b64dec"],
  category: 'tools',
  emoji: '🧰',
  desc: "Base64 ko wapis normal text mein decode karein",
  usage: "<text>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const t = (text || '').trim()
      if (!t) return reply(`Text likhein.\nMisaal: *${prefix}b64dec Salam Abdul MD*`)
      const out = Buffer.from(t, 'base64').toString('utf8')
      return reply(`╭───「 🧰 *B64DEC* 」\n${out}\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
