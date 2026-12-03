// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'txt_altcase',
  command: ["altcase"],
  category: 'tools',
  emoji: '🧰',
  desc: "Text ko aLtErNaTiNg case mein badlein",
  usage: "<text>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const t = (text || '').trim()
      if (!t) return reply(`Text likhein.\nMisaal: *${prefix}altcase Salam Abdul MD*`)
      const out = t.split('').map((c,i)=>i%2?c.toLowerCase():c.toUpperCase()).join('')
      return reply(`╭───「 🧰 *ALTCASE* 」\n${out}\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
