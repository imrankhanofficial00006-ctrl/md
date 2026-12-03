// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'txt_b64enc',
  command: ["b64enc"],
  category: 'tools',
  emoji: '🧰',
  desc: "Text ko Base64 mein encode karein",
  usage: "<text>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const t = (text || '').trim()
      if (!t) return reply(`Text likhein.\nMisaal: *${prefix}b64enc Salam Abdul MD*`)
      const out = Buffer.from(t, 'utf8').toString('base64')
      return reply(`╭───「 🧰 *B64ENC* 」\n${out}\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
