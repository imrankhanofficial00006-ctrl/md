// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'conv_gram2tola',
  command: ["gram2tola"],
  category: 'tools',
  emoji: '📏',
  desc: "Gram ko Tola mein tabdeel karein",
  usage: "<number>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const v = parseFloat(args[0])
      if (isNaN(v)) return reply(`Number likhein.\nMisaal: *${prefix}gram2tola 10*`)
      const res = (v / 11.6638)
      return reply(`╭───「 📏 *GRAM2TOLA* 」\n│ ▸ ${v} gram = *${Number(res.toFixed(4))} Tola*\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
