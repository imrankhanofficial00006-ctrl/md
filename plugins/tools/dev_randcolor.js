// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'dev_randcolor',
  command: ["randcolor", "hexcolor"],
  category: 'tools',
  emoji: '🎨',
  desc: "Random Hex aur RGB color code generate karein",
  usage: "",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const hex = '#' + Math.floor(Math.random()*16777215).toString(16).padStart(6,'0').toUpperCase()
      const r = parseInt(hex.slice(1,3),16), g = parseInt(hex.slice(3,5),16), b = parseInt(hex.slice(5,7),16)
      return reply(`🎨 *Random Color*\n▸ Hex: \`${hex}\`\n▸ RGB: \`rgb(${r}, ${g}, ${b})\``)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
