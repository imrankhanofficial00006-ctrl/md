// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'math_dec2hex',
  command: ["dec2hex"],
  category: 'tools',
  emoji: '💻',
  desc: "Decimal ko Hexadecimal mein tabdeel karein",
  usage: "<number>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const n = parseInt(args[0], 10)
      if (isNaN(n)) return reply(`Number likhein.\nMisaal: *${prefix}dec2hex 255*`)
      return reply(`💻 *${n}* in Hex: \`0x${n.toString(16).toUpperCase()}\``)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
