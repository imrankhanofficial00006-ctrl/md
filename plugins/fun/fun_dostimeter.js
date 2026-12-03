// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'fun_dostimeter',
  command: ["dostimeter", "friendship"],
  category: 'fun',
  emoji: '🤝',
  desc: "Do doston ki dosti ka score check karein",
  usage: "<naam1> & <naam2>",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const parts = (text || '').split(/&|\|/).map(s=>s.trim()).filter(Boolean)
      if (parts.length < 2) return reply(`Do naam likhein.\nMisaal: *${prefix}dostimeter Ali & Ahmed*`)
      const p = Math.floor(Math.random() * 101)
      return reply(`🤝 *DOSTI METER*\n${parts[0]} ❤️ ${parts[1]}\nScore: *${p}%* ${p>80?'Pakke Yaar! 🔥':p>50?'Achi Dosti 😊':'Thori Mehnat Karo 😅'}`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
