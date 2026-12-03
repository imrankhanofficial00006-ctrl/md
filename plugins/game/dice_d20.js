// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'dice_d20',
  command: ["d20", "roll20"],
  category: 'game',
  emoji: '🎲',
  desc: "1 se 20 nahi dice roll karein",
  usage: "",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const r = Math.floor(Math.random() * 20) + 1
      return reply(`🎲 *D20 Dice Roll:* Aap ka number aaya *${r}*!`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
