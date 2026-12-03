// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'conv_marla2kanal',
  command: ["marla2kanal"],
  category: 'tools',
  emoji: '📏',
  desc: "Marla ko Kanal mein tabdeel karein",
  usage: "<number>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const v = parseFloat(args[0])
      if (isNaN(v)) return reply(`Number likhein.\nMisaal: *${prefix}marla2kanal 10*`)
      const res = (v / 20)
      return reply(`╭───「 📏 *MARLA2KANAL* 」\n│ ▸ ${v} Marla = *${Number(res.toFixed(4))} Kanal*\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
