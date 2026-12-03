// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'conv_mb2kb',
  command: ["mb2kb"],
  category: 'tools',
  emoji: '📏',
  desc: "MB ko KB mein tabdeel karein",
  usage: "<number>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const v = parseFloat(args[0])
      if (isNaN(v)) return reply(`Number likhein.\nMisaal: *${prefix}mb2kb 10*`)
      const res = (v * 1024)
      return reply(`╭───「 📏 *MB2KB* 」\n│ ▸ ${v} MB = *${Number(res.toFixed(4))} KB*\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
