// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'conv_acre2kanal',
  command: ["acre2kanal"],
  category: 'tools',
  emoji: '📏',
  desc: "Acre ko Kanal mein tabdeel karein",
  usage: "<number>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const v = parseFloat(args[0])
      if (isNaN(v)) return reply(`Number likhein.\nMisaal: *${prefix}acre2kanal 10*`)
      const res = (v * 8)
      return reply(`╭───「 📏 *ACRE2KANAL* 」\n│ ▸ ${v} Acre = *${Number(res.toFixed(4))} Kanal*\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
