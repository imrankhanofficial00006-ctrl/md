// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'ref_termuxstorage',
  command: ["termuxstorage"],
  category: 'info',
  emoji: '📌',
  desc: "termuxstorage ki fori maloomat dekhein",
  usage: "",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      return reply(`╭───「 📌 *TERMUXSTORAGE* 」\n│ Termux ko phone storage access: \`termux-setup-storage\`\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
