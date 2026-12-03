// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'ref_pm2restart',
  command: ["pm2restart"],
  category: 'info',
  emoji: '📌',
  desc: "pm2restart ki fori maloomat dekhein",
  usage: "",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      return reply(`╭───「 📌 *PM2RESTART* 」\n│ PM2 se bot restart karein: \`pm2 restart abdul-md\`\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
