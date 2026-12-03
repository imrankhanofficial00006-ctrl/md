// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'conv_mph2kmh',
  command: ["mph2kmh"],
  category: 'tools',
  emoji: '📏',
  desc: "MPH ko KM/H mein tabdeel karein",
  usage: "<number>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const v = parseFloat(args[0])
      if (isNaN(v)) return reply(`Number likhein.\nMisaal: *${prefix}mph2kmh 10*`)
      const res = (v * 1.60934)
      return reply(`╭───「 📏 *MPH2KMH* 」\n│ ▸ ${v} mph = *${Number(res.toFixed(4))} km/h*\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
