// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'math_fibo',
  command: ["fibo"],
  category: 'tools',
  emoji: '🔢',
  desc: "Fibonacci series generate karein",
  usage: "<count 1-40>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const n = Math.min(40, Math.max(1, parseInt(args[0], 10) || 10))
      const a = [0, 1]; while (a.length < n) a.push(a[a.length-1] + a[a.length-2])
      return reply(`🔢 *Fibonacci (${n}):*\n${a.slice(0, n).join(', ')}`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
