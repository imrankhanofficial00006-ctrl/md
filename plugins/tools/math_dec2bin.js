// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'math_dec2bin',
  command: ["dec2bin"],
  category: 'tools',
  emoji: '💻',
  desc: "Decimal ko Binary mein tabdeel karein",
  usage: "<number>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const n = parseInt(args[0], 10)
      if (isNaN(n)) return reply(`Number likhein.\nMisaal: *${prefix}dec2bin 42*`)
      return reply(`💻 *${n}* in Binary: \`${n.toString(2)}\``)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
