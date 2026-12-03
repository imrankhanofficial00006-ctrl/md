// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'conv_f2c',
  command: ["f2c"],
  category: 'tools',
  emoji: '📏',
  desc: "Fahrenheit ko Celsius mein tabdeel karein",
  usage: "<number>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const v = parseFloat(args[0])
      if (isNaN(v)) return reply(`Number likhein.\nMisaal: *${prefix}f2c 10*`)
      const res = ((v - 32) * 5 / 9)
      return reply(`╭───「 📏 *F2C* 」\n│ ▸ ${v} °F = *${Number(res.toFixed(4))} °C*\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
