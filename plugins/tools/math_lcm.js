// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'math_lcm',
  command: ["lcm"],
  category: 'tools',
  emoji: '🔢',
  desc: "Do numbers ka LCM maloom karein",
  usage: "<num1> <num2>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const x = Math.abs(parseInt(args[0], 10)), y = Math.abs(parseInt(args[1], 10))
      if (!x || !y) return reply(`Do numbers likhein.\nMisaal: *${prefix}lcm 12 18*`)
      let a = x, b = y; while (b) { const t = b; b = a % b; a = t }
      return reply(`🔢 *LCM* = *${(x * y) / a}*`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
