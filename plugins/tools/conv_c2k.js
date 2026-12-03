// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'conv_c2k',
  command: ["c2k"],
  category: 'tools',
  emoji: '📏',
  desc: "Celsius ko Kelvin mein tabdeel karein",
  usage: "<number>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const v = parseFloat(args[0])
      if (isNaN(v)) return reply(`Number likhein.\nMisaal: *${prefix}c2k 10*`)
      const res = (v + 273.15)
      return reply(`╭───「 📏 *C2K* 」\n│ ▸ ${v} °C = *${Number(res.toFixed(4))} K*\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
