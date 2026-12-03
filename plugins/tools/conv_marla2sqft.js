// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'conv_marla2sqft',
  command: ["marla2sqft"],
  category: 'tools',
  emoji: '📏',
  desc: "Marla ko Square Feet mein tabdeel karein",
  usage: "<number>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const v = parseFloat(args[0])
      if (isNaN(v)) return reply(`Number likhein.\nMisaal: *${prefix}marla2sqft 10*`)
      const res = (v * 272.25)
      return reply(`╭───「 📏 *MARLA2SQFT* 」\n│ ▸ ${v} Marla = *${Number(res.toFixed(4))} sq.ft*\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
