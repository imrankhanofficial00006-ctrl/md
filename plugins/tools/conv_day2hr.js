// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'conv_day2hr',
  command: ["day2hr"],
  category: 'tools',
  emoji: '📏',
  desc: "Dinon ko Ghanton mein tabdeel karein",
  usage: "<number>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const v = parseFloat(args[0])
      if (isNaN(v)) return reply(`Number likhein.\nMisaal: *${prefix}day2hr 10*`)
      const res = (v * 24)
      return reply(`╭───「 📏 *DAY2HR* 」\n│ ▸ ${v} din = *${Number(res.toFixed(4))} ghante*\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
