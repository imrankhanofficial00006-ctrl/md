// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'math_gcd',
  command: ["gcd", "hcf"],
  category: 'tools',
  emoji: '🔢',
  desc: "Do numbers ka GCD / HCF maloom karein",
  usage: "<num1> <num2>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      let a = Math.abs(parseInt(args[0], 10)), b = Math.abs(parseInt(args[1], 10))
      if (isNaN(a) || isNaN(b)) return reply(`Do numbers likhein.\nMisaal: *${prefix}gcd 48 18*`)
      while (b) { const t = b; b = a % b; a = t }
      return reply(`🔢 *GCD / HCF* = *${a}*`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
