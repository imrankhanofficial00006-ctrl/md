// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'time_brtime',
  command: ["brtime"],
  category: 'info',
  emoji: '🕒',
  desc: "Brazil (Sao Paulo) ka live waqt dekhein",
  usage: "",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const now = new Date()
      const tm = now.toLocaleString('en-US', { timeZone: 'America/Sao_Paulo', dateStyle: 'full', timeStyle: 'medium' })
      return reply(`╭───「 🕒 *BRAZIL (SAO PAULO)* 」\n│ ▸ ${tm}\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
