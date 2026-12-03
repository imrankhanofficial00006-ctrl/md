// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'ref_termuxnode',
  command: ["termuxnode"],
  category: 'info',
  emoji: '📌',
  desc: "termuxnode ki fori maloomat dekhein",
  usage: "",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      return reply(`╭───「 📌 *TERMUXNODE* 」\n│ Termux mein Node.js install: \`pkg install nodejs-lts -y\`\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
