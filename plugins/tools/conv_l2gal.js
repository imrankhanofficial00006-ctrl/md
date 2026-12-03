// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'conv_l2gal',
  command: ["l2gal"],
  category: 'tools',
  emoji: '📏',
  desc: "Liter ko Gallons mein tabdeel karein",
  usage: "<number>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const v = parseFloat(args[0])
      if (isNaN(v)) return reply(`Number likhein.\nMisaal: *${prefix}l2gal 10*`)
      const res = (v * 0.264172)
      return reply(`╭───「 📏 *L2GAL* 」\n│ ▸ ${v} L = *${Number(res.toFixed(4))} gal*\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
