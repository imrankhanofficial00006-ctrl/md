// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'conv_gal2l',
  command: ["gal2l"],
  category: 'tools',
  emoji: '📏',
  desc: "Gallons ko Liter mein tabdeel karein",
  usage: "<number>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const v = parseFloat(args[0])
      if (isNaN(v)) return reply(`Number likhein.\nMisaal: *${prefix}gal2l 10*`)
      const res = (v * 3.78541)
      return reply(`╭───「 📏 *GAL2L* 」\n│ ▸ ${v} gal = *${Number(res.toFixed(4))} L*\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
