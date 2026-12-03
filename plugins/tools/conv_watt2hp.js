// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'conv_watt2hp',
  command: ["watt2hp"],
  category: 'tools',
  emoji: '📏',
  desc: "Watts ko Horsepower mein tabdeel karein",
  usage: "<number>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const v = parseFloat(args[0])
      if (isNaN(v)) return reply(`Number likhein.\nMisaal: *${prefix}watt2hp 10*`)
      const res = (v / 745.7)
      return reply(`╭───「 📏 *WATT2HP* 」\n│ ▸ ${v} W = *${Number(res.toFixed(4))} HP*\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
