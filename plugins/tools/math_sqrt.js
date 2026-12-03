// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'math_sqrt',
  command: ["sqrt"],
  category: 'tools',
  emoji: '🔢',
  desc: "Number ka Square Root maloom karein",
  usage: "<number>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const v = parseFloat(args[0])
      if (isNaN(v)) return reply(`Number likhein.\nMisaal: *${prefix}sqrt 25*`)
      const r = (Math.sqrt(v))
      return reply(`╭───「 🔢 *SQUARE ROOT* 」\n│ ▸ Input  : ${v}\n│ ▸ Nateeja: *${Number(r.toFixed(4))}*\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
