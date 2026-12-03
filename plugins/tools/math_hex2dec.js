// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'math_hex2dec',
  command: ["hex2dec"],
  category: 'tools',
  emoji: '💻',
  desc: "Hexadecimal ko Decimal mein tabdeel karein",
  usage: "<hex>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const s = (args[0] || '').replace(/^0x/i, '').trim()
      if (!/^[0-9a-f]+$/i.test(s)) return reply(`Sahi Hex likhein.\nMisaal: *${prefix}hex2dec FF*`)
      return reply(`💻 Hex \`${s.toUpperCase()}\` = *${parseInt(s, 16)}*`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
