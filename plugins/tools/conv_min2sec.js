// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'conv_min2sec',
  command: ["min2sec"],
  category: 'tools',
  emoji: '📏',
  desc: "Minutes ko Seconds mein tabdeel karein",
  usage: "<number>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const v = parseFloat(args[0])
      if (isNaN(v)) return reply(`Number likhein.\nMisaal: *${prefix}min2sec 10*`)
      const res = (v * 60)
      return reply(`╭───「 📏 *MIN2SEC* 」\n│ ▸ ${v} minutes = *${Number(res.toFixed(4))} seconds*\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
