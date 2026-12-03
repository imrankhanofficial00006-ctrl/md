// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'conv_m2ft',
  command: ["m2ft"],
  category: 'tools',
  emoji: '📏',
  desc: "Meter ko Feet mein tabdeel karein",
  usage: "<number>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const v = parseFloat(args[0])
      if (isNaN(v)) return reply(`Number likhein.\nMisaal: *${prefix}m2ft 10*`)
      const res = (v * 3.28084)
      return reply(`╭───「 📏 *M2FT* 」\n│ ▸ ${v} m = *${Number(res.toFixed(4))} ft*\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
