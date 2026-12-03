// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'tool_leapyear',
  command: ["leapyear", "saalcheck"],
  category: 'tools',
  emoji: '📅',
  desc: "Check karein ke saal Leap Year hai ya nahi",
  usage: "<year>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const y = parseInt(args[0], 10) || new Date().getFullYear()
      const ok = (y % 4 === 0 && y % 100 !== 0) || (y % 400 === 0)
      return reply(`📅 Saal *${y}* ${ok ? 'ek *Leap Year* hai (366 din) ✅' : 'Leap Year *nahi* hai (365 din) ❌'}`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
