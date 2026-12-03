// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'conv_in2cm',
  command: ["in2cm"],
  category: 'tools',
  emoji: '📏',
  desc: "Inches ko Centimeter mein tabdeel karein",
  usage: "<number>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const v = parseFloat(args[0])
      if (isNaN(v)) return reply(`Number likhein.\nMisaal: *${prefix}in2cm 10*`)
      const res = (v * 2.54)
      return reply(`╭───「 📏 *IN2CM* 」\n│ ▸ ${v} inches = *${Number(res.toFixed(4))} cm*\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
