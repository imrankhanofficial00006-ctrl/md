// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'math_table',
  command: ["pahara", "mtable"],
  category: 'tools',
  emoji: '🔢',
  desc: "Kisi bhi number ka Pahara (Multiplication Table) banayein",
  usage: "<number>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const n = parseInt(args[0], 10)
      if (isNaN(n)) return reply(`Number likhein.\nMisaal: *${prefix}pahara 7*`)
      const lines = Array.from({length: 10}, (_, i) => `│ ${n} × ${i+1} = *${n*(i+1)}*`)
      return reply(`╭───「 🔢 *${n} KA PAHARA* 」\n${lines.join('\n')}\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
