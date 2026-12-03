// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'conv_mb2gb',
  command: ["mb2gb"],
  category: 'tools',
  emoji: '📏',
  desc: "MB ko GB mein tabdeel karein",
  usage: "<number>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const v = parseFloat(args[0])
      if (isNaN(v)) return reply(`Number likhein.\nMisaal: *${prefix}mb2gb 10*`)
      const res = (v / 1024)
      return reply(`╭───「 📏 *MB2GB* 」\n│ ▸ ${v} MB = *${Number(res.toFixed(4))} GB*\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
