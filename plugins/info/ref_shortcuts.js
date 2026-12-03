// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'ref_shortcuts',
  command: ["shortcuts"],
  category: 'info',
  emoji: '📌',
  desc: "shortcuts ki fori maloomat dekhein",
  usage: "",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      return reply(`╭───「 📌 *SHORTCUTS* 」\n│ Windows Shortcuts: Ctrl+C Copy • Ctrl+V Paste • Ctrl+Z Undo • Alt+Tab Switch App • Win+L Lock\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
