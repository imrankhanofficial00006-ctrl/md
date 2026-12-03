// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'conv_ft2m',
  command: ["ft2m"],
  category: 'tools',
  emoji: '📏',
  desc: "Feet ko Meter mein tabdeel karein",
  usage: "<number>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const v = parseFloat(args[0])
      if (isNaN(v)) return reply(`Number likhein.\nMisaal: *${prefix}ft2m 10*`)
      const res = (v * 0.3048)
      return reply(`╭───「 📏 *FT2M* 」\n│ ▸ ${v} ft = *${Number(res.toFixed(4))} m*\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
