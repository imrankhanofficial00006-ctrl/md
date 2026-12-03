// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'dice_d10',
  command: ["d10", "roll10"],
  category: 'game',
  emoji: '🎲',
  desc: "1 se 10 nahi dice roll karein",
  usage: "",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const r = Math.floor(Math.random() * 10) + 1
      return reply(`🎲 *D10 Dice Roll:* Aap ka number aaya *${r}*!`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
