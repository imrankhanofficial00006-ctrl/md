// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'txt_vowelcount',
  command: ["vowelcount"],
  category: 'tools',
  emoji: '🧰',
  desc: "Text mein vowels (a,e,i,o,u) ki ginti karein",
  usage: "<text>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const t = (text || '').trim()
      if (!t) return reply(`Text likhein.\nMisaal: *${prefix}vowelcount Salam Abdul MD*`)
      const out = 'Total Vowels: ' + (t.match(/[aeiou]/gi)||[]).length
      return reply(`╭───「 🧰 *VOWELCOUNT* 」\n${out}\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
