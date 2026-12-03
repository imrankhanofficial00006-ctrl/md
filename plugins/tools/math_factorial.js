// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'math_factorial',
  command: ["factorial", "factnum"],
  category: 'tools',
  emoji: '🔢',
  desc: "Number ka Factorial (n!) maloom karein",
  usage: "<0-170>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const n = parseInt(args[0], 10)
      if (isNaN(n) || n < 0 || n > 170) return reply(`0 se 170 ke darmiyan number likhein.\nMisaal: *${prefix}factorial 6*`)
      let r = 1; for (let i = 2; i <= n; i++) r *= i
      return reply(`🔢 *${n}!* = *${r}*`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
