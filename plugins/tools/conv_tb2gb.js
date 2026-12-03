// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'conv_tb2gb',
  command: ["tb2gb"],
  category: 'tools',
  emoji: '📏',
  desc: "TB ko GB mein tabdeel karein",
  usage: "<number>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const v = parseFloat(args[0])
      if (isNaN(v)) return reply(`Number likhein.\nMisaal: *${prefix}tb2gb 10*`)
      const res = (v * 1024)
      return reply(`╭───「 📏 *TB2GB* 」\n│ ▸ ${v} TB = *${Number(res.toFixed(4))} GB*\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
