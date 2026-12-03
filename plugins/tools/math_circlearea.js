// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'math_circlearea',
  command: ["circlearea"],
  category: 'tools',
  emoji: '🔢',
  desc: "Radius se Circle ka Area maloom karein",
  usage: "<number>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const v = parseFloat(args[0])
      if (isNaN(v)) return reply(`Number likhein.\nMisaal: *${prefix}circlearea 25*`)
      const r = (Math.PI * v * v)
      return reply(`╭───「 🔢 *CIRCLE AREA* 」\n│ ▸ Input  : ${v}\n│ ▸ Nateeja: *${Number(r.toFixed(4))}*\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
