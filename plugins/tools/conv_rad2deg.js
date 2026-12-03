// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'conv_rad2deg',
  command: ["rad2deg"],
  category: 'tools',
  emoji: '📏',
  desc: "Radians ko Degrees mein tabdeel karein",
  usage: "<number>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const v = parseFloat(args[0])
      if (isNaN(v)) return reply(`Number likhein.\nMisaal: *${prefix}rad2deg 10*`)
      const res = (v * 180 / Math.PI)
      return reply(`╭───「 📏 *RAD2DEG* 」\n│ ▸ ${v} rad = *${Number(res.toFixed(4))} deg*\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
