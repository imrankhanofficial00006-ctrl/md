// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'math2_percent',
  command: ["percent"],
  category: 'tools',
  emoji: '🧮',
  desc: "X ka Y percent maloom karein",
  usage: "<num1> <num2>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const a = parseFloat(args[0]), b = parseFloat(args[1])
      if (isNaN(a) || isNaN(b)) return reply(`Do numbers likhein.\nMisaal: *${prefix}percent 100 20*`)
      const r = (a * b / 100)
      return reply(`╭───「 🧮 *PERCENT* 」\n│ ▸ A = ${a}, B = ${b}\n│ ▸ Nateeja: *${Number(r.toFixed(4))}*\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
