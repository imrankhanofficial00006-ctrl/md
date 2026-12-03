// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'conv_sqft2marla',
  command: ["sqft2marla"],
  category: 'tools',
  emoji: '📏',
  desc: "Square Feet ko Marla mein tabdeel karein",
  usage: "<number>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const v = parseFloat(args[0])
      if (isNaN(v)) return reply(`Number likhein.\nMisaal: *${prefix}sqft2marla 10*`)
      const res = (v / 272.25)
      return reply(`╭───「 📏 *SQFT2MARLA* 」\n│ ▸ ${v} sq.ft = *${Number(res.toFixed(4))} Marla*\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
