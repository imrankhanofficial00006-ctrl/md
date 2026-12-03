// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'conv_kb2mb',
  command: ["kb2mb"],
  category: 'tools',
  emoji: '📏',
  desc: "KB ko MB mein tabdeel karein",
  usage: "<number>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const v = parseFloat(args[0])
      if (isNaN(v)) return reply(`Number likhein.\nMisaal: *${prefix}kb2mb 10*`)
      const res = (v / 1024)
      return reply(`╭───「 📏 *KB2MB* 」\n│ ▸ ${v} KB = *${Number(res.toFixed(4))} MB*\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
