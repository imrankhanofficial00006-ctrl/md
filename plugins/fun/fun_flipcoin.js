// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'fun_flipcoin',
  command: ["tosscoin", "sikka"],
  category: 'fun',
  emoji: '🪙',
  desc: "Sikka uchhalein (Heads ya Tails)",
  usage: "",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const r = Math.random() < 0.5 ? 'Heads (Chaand) 🌙' : 'Tails (Tara) ⭐'
      return reply(`🪙 *Sikka Uchhala Gaya:*\nNateeja: *${r}*`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
