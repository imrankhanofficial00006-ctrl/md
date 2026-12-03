// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'conv_kmh2mph',
  command: ["kmh2mph"],
  category: 'tools',
  emoji: '📏',
  desc: "KM/H ko MPH mein tabdeel karein",
  usage: "<number>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const v = parseFloat(args[0])
      if (isNaN(v)) return reply(`Number likhein.\nMisaal: *${prefix}kmh2mph 10*`)
      const res = (v * 0.621371)
      return reply(`╭───「 📏 *KMH2MPH* 」\n│ ▸ ${v} km/h = *${Number(res.toFixed(4))} mph*\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
