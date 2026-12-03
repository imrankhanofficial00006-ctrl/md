// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'conv_hp2watt',
  command: ["hp2watt"],
  category: 'tools',
  emoji: '📏',
  desc: "Horsepower ko Watts mein tabdeel karein",
  usage: "<number>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const v = parseFloat(args[0])
      if (isNaN(v)) return reply(`Number likhein.\nMisaal: *${prefix}hp2watt 10*`)
      const res = (v * 745.7)
      return reply(`╭───「 📏 *HP2WATT* 」\n│ ▸ ${v} HP = *${Number(res.toFixed(4))} W*\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
