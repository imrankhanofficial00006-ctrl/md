// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'txt_claptext',
  command: ["claptext"],
  category: 'tools',
  emoji: '🧰',
  desc: "Har lafz ke darmiyan \ud83d\udc4f lagayein",
  usage: "<text>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const t = (text || '').trim()
      if (!t) return reply(`Text likhein.\nMisaal: *${prefix}claptext Salam Abdul MD*`)
      const out = t.split(/\s+/).join(' 👏 ')
      return reply(`╭───「 🧰 *CLAPTEXT* 」\n${out}\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
