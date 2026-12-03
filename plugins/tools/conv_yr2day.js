// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'conv_yr2day',
  command: ["yr2day"],
  category: 'tools',
  emoji: '📏',
  desc: "Saalon ko Dinon mein tabdeel karein",
  usage: "<number>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const v = parseFloat(args[0])
      if (isNaN(v)) return reply(`Number likhein.\nMisaal: *${prefix}yr2day 10*`)
      const res = (v * 365.25)
      return reply(`╭───「 📏 *YR2DAY* 」\n│ ▸ ${v} saal = *${Number(res.toFixed(4))} din*\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
