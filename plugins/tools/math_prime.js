// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'math_prime',
  command: ["isprime", "primecheck"],
  category: 'tools',
  emoji: '🔢',
  desc: "Check karein ke number Prime hai ya nahi",
  usage: "<number>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const n = parseInt(args[0], 10)
      if (isNaN(n) || n < 2) return reply(`2 ya bara number likhein.\nMisaal: *${prefix}isprime 29*`)
      let ok = true
      for (let i = 2; i * i <= n; i++) if (n % i === 0) { ok = false; break }
      return reply(`🔢 *${n}* ${ok ? 'ek *Prime Number* hai ✅' : 'Prime Number *nahi* hai ❌'}`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
