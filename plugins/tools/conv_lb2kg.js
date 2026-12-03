// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'conv_lb2kg',
  command: ["lb2kg"],
  category: 'tools',
  emoji: '📏',
  desc: "Pounds ko Kilogram mein tabdeel karein",
  usage: "<number>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const v = parseFloat(args[0])
      if (isNaN(v)) return reply(`Number likhein.\nMisaal: *${prefix}lb2kg 10*`)
      const res = (v * 0.453592)
      return reply(`╭───「 📏 *LB2KG* 」\n│ ▸ ${v} lbs = *${Number(res.toFixed(4))} kg*\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
