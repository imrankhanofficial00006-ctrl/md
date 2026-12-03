// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'list_truthcmd',
  command: ["truthcmd"],
  category: 'game',
  emoji: '🎯',
  desc: "Truth or Dare ke liye Truth sawal",
  usage: "",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const arr = ["Aap ki sab se bari kamzori kya hai?", "Aakhri baar aap ne kab jhoot Ball tha?", "Group mein aap ka sab se pasandeeda member kaun hai?", "Agar aap ko 1 crore mil jayein to sab se pehle kya khareedein ge?", "Aap ka sab se embarrassing waqia kaunsa hai?"]
      const pick = arr[Math.floor(Math.random() * arr.length)]
      return reply(`╭───「 🎯 *TRUTHCMD* 」\n│ ${pick}\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
