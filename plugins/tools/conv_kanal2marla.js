// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'conv_kanal2marla',
  command: ["kanal2marla"],
  category: 'tools',
  emoji: '📏',
  desc: "Kanal ko Marla mein tabdeel karein",
  usage: "<number>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const v = parseFloat(args[0])
      if (isNaN(v)) return reply(`Number likhein.\nMisaal: *${prefix}kanal2marla 10*`)
      const res = (v * 20)
      return reply(`╭───「 📏 *KANAL2MARLA* 」\n│ ▸ ${v} Kanal = *${Number(res.toFixed(4))} Marla*\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
