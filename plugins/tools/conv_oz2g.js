// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'conv_oz2g',
  command: ["oz2g"],
  category: 'tools',
  emoji: '📏',
  desc: "Ounces ko Gram mein tabdeel karein",
  usage: "<number>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const v = parseFloat(args[0])
      if (isNaN(v)) return reply(`Number likhein.\nMisaal: *${prefix}oz2g 10*`)
      const res = (v * 28.3495)
      return reply(`╭───「 📏 *OZ2G* 」\n│ ▸ ${v} oz = *${Number(res.toFixed(4))} g*\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
