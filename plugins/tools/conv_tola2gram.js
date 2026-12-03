// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'conv_tola2gram',
  command: ["tola2gram"],
  category: 'tools',
  emoji: '📏',
  desc: "Tola ko Gram mein tabdeel karein",
  usage: "<number>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const v = parseFloat(args[0])
      if (isNaN(v)) return reply(`Number likhein.\nMisaal: *${prefix}tola2gram 10*`)
      const res = (v * 11.6638)
      return reply(`╭───「 📏 *TOLA2GRAM* 」\n│ ▸ ${v} Tola = *${Number(res.toFixed(4))} gram*\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
