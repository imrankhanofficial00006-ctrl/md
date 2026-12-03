// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'conv_km2mi',
  command: ["km2mi"],
  category: 'tools',
  emoji: '📏',
  desc: "Kilometer ko Miles mein tabdeel karein",
  usage: "<number>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const v = parseFloat(args[0])
      if (isNaN(v)) return reply(`Number likhein.\nMisaal: *${prefix}km2mi 10*`)
      const res = (v * 0.621371)
      return reply(`╭───「 📏 *KM2MI* 」\n│ ▸ ${v} km = *${Number(res.toFixed(4))} miles*\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
