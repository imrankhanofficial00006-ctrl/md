// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'txt_urldec',
  command: ["urldec"],
  category: 'tools',
  emoji: '🧰',
  desc: "URL-encoded text ko decode karein",
  usage: "<text>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const t = (text || '').trim()
      if (!t) return reply(`Text likhein.\nMisaal: *${prefix}urldec Salam Abdul MD*`)
      const out = decodeURIComponent(t)
      return reply(`╭───「 🧰 *URLDEC* 」\n${out}\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
