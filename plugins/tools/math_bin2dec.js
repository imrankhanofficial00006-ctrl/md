// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'math_bin2dec',
  command: ["bin2dec"],
  category: 'tools',
  emoji: '💻',
  desc: "Binary ko Decimal mein tabdeel karein",
  usage: "<binary>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const s = (args[0] || '').trim()
      if (!/^[01]+$/.test(s)) return reply(`Sahi Binary likhein.\nMisaal: *${prefix}bin2dec 101010*`)
      return reply(`💻 Binary \`${s}\` = *${parseInt(s, 2)}*`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
