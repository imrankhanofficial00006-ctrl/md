// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'ref_pm2logs',
  command: ["pm2logs"],
  category: 'info',
  emoji: '📌',
  desc: "pm2logs ki fori maloomat dekhein",
  usage: "",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      return reply(`╭───「 📌 *PM2LOGS* 」\n│ PM2 live logs dekhein: \`pm2 logs abdul-md\`\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
