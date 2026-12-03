// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'conv_k2c',
  command: ["k2c"],
  category: 'tools',
  emoji: '📏',
  desc: "Kelvin ko Celsius mein tabdeel karein",
  usage: "<number>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const v = parseFloat(args[0])
      if (isNaN(v)) return reply(`Number likhein.\nMisaal: *${prefix}k2c 10*`)
      const res = (v - 273.15)
      return reply(`╭───「 📏 *K2C* 」\n│ ▸ ${v} K = *${Number(res.toFixed(4))} °C*\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
