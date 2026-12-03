// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'conv_wk2day',
  command: ["wk2day"],
  category: 'tools',
  emoji: '📏',
  desc: "Hafton ko Dinon mein tabdeel karein",
  usage: "<number>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const v = parseFloat(args[0])
      if (isNaN(v)) return reply(`Number likhein.\nMisaal: *${prefix}wk2day 10*`)
      const res = (v * 7)
      return reply(`╭───「 📏 *WK2DAY* 」\n│ ▸ ${v} hafte = *${Number(res.toFixed(4))} din*\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
