// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'conv_gb2tb',
  command: ["gb2tb"],
  category: 'tools',
  emoji: '📏',
  desc: "GB ko TB mein tabdeel karein",
  usage: "<number>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const v = parseFloat(args[0])
      if (isNaN(v)) return reply(`Number likhein.\nMisaal: *${prefix}gb2tb 10*`)
      const res = (v / 1024)
      return reply(`╭───「 📏 *GB2TB* 」\n│ ▸ ${v} GB = *${Number(res.toFixed(4))} TB*\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
