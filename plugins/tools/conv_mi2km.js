// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'conv_mi2km',
  command: ["mi2km"],
  category: 'tools',
  emoji: '📏',
  desc: "Miles ko Kilometer mein tabdeel karein",
  usage: "<number>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const v = parseFloat(args[0])
      if (isNaN(v)) return reply(`Number likhein.\nMisaal: *${prefix}mi2km 10*`)
      const res = (v * 1.60934)
      return reply(`╭───「 📏 *MI2KM* 」\n│ ▸ ${v} miles = *${Number(res.toFixed(4))} km*\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
