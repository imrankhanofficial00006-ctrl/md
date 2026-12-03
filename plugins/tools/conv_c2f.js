// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'conv_c2f',
  command: ["c2f"],
  category: 'tools',
  emoji: '📏',
  desc: "Celsius ko Fahrenheit mein tabdeel karein",
  usage: "<number>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const v = parseFloat(args[0])
      if (isNaN(v)) return reply(`Number likhein.\nMisaal: *${prefix}c2f 10*`)
      const res = (v * 9 / 5 + 32)
      return reply(`╭───「 📏 *C2F* 」\n│ ▸ ${v} °C = *${Number(res.toFixed(4))} °F*\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
