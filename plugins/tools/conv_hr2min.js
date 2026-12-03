// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'conv_hr2min',
  command: ["hr2min"],
  category: 'tools',
  emoji: '📏',
  desc: "Ghanton ko Minutes mein tabdeel karein",
  usage: "<number>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const v = parseFloat(args[0])
      if (isNaN(v)) return reply(`Number likhein.\nMisaal: *${prefix}hr2min 10*`)
      const res = (v * 60)
      return reply(`╭───「 📏 *HR2MIN* 」\n│ ▸ ${v} ghante = *${Number(res.toFixed(4))} minutes*\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
