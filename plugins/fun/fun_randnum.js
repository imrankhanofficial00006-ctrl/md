// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'fun_randnum',
  command: ["randnum", "randomnum"],
  category: 'fun',
  emoji: '🎰',
  desc: "Do numbers ke darmiyan random number nikalein",
  usage: "<min> <max>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const a = parseInt(args[0], 10) || 1, b = parseInt(args[1], 10) || 100
      const lo = Math.min(a, b), hi = Math.max(a, b)
      const r = Math.floor(Math.random() * (hi - lo + 1)) + lo
      return reply(`🎰 Random Number (${lo} - ${hi}): *${r}*`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
