// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'conv_g2oz',
  command: ["g2oz"],
  category: 'tools',
  emoji: '📏',
  desc: "Gram ko Ounces mein tabdeel karein",
  usage: "<number>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const v = parseFloat(args[0])
      if (isNaN(v)) return reply(`Number likhein.\nMisaal: *${prefix}g2oz 10*`)
      const res = (v * 0.035274)
      return reply(`╭───「 📏 *G2OZ* 」\n│ ▸ ${v} g = *${Number(res.toFixed(4))} oz*\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
