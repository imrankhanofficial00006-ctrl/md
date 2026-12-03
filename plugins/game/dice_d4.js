// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'dice_d4',
  command: ["d4", "roll4"],
  category: 'game',
  emoji: '🎲',
  desc: "1 se 4 nahi dice roll karein",
  usage: "",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const r = Math.floor(Math.random() * 4) + 1
      return reply(`🎲 *D4 Dice Roll:* Aap ka number aaya *${r}*!`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
