// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'conv_kg2lb',
  command: ["kg2lb"],
  category: 'tools',
  emoji: '📏',
  desc: "Kilogram ko Pounds mein tabdeel karein",
  usage: "<number>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const v = parseFloat(args[0])
      if (isNaN(v)) return reply(`Number likhein.\nMisaal: *${prefix}kg2lb 10*`)
      const res = (v * 2.20462)
      return reply(`╭───「 📏 *KG2LB* 」\n│ ▸ ${v} kg = *${Number(res.toFixed(4))} lbs*\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
