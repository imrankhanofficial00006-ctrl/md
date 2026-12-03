// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'fun_pickone',
  command: ["pickone", "chuno"],
  category: 'fun',
  emoji: '🎯',
  desc: "Diye gaye options mein se koi ek random chunein",
  usage: "<opt1> | <opt2> | ...",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const opts = (text || '').split('|').map(s=>s.trim()).filter(Boolean)
      if (opts.length < 2) return reply(`Kam az kam 2 options dein.\nMisaal: *${prefix}chuno Biryani | Karahi | Pizza*`)
      const win = opts[Math.floor(Math.random() * opts.length)]
      return reply(`🎯 *Abdul MD ka Intikhab:*\n👉 *${win}*`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
