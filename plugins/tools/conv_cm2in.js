// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'conv_cm2in',
  command: ["cm2in"],
  category: 'tools',
  emoji: '📏',
  desc: "Centimeter ko Inches mein tabdeel karein",
  usage: "<number>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const v = parseFloat(args[0])
      if (isNaN(v)) return reply(`Number likhein.\nMisaal: *${prefix}cm2in 10*`)
      const res = (v * 0.393701)
      return reply(`╭───「 📏 *CM2IN* 」\n│ ▸ ${v} cm = *${Number(res.toFixed(4))} inches*\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
