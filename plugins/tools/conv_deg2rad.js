// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'conv_deg2rad',
  command: ["deg2rad"],
  category: 'tools',
  emoji: '📏',
  desc: "Degrees ko Radians mein tabdeel karein",
  usage: "<number>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const v = parseFloat(args[0])
      if (isNaN(v)) return reply(`Number likhein.\nMisaal: *${prefix}deg2rad 10*`)
      const res = (v * Math.PI / 180)
      return reply(`╭───「 📏 *DEG2RAD* 」\n│ ▸ ${v} deg = *${Number(res.toFixed(4))} rad*\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
