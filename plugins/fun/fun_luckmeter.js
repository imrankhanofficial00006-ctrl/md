// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'fun_luckmeter',
  command: ["luckmeter", "qismat"],
  category: 'fun',
  emoji: '🍀',
  desc: "Aaj ki qismat ka percentage check karein",
  usage: "[naam]",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const nm = (text || msg?.pushName || 'Aap').trim()
      const p = Math.floor(Math.random() * 101)
      const bar = '█'.repeat(Math.round(p/10)) + '░'.repeat(10 - Math.round(p/10))
      return reply(`🍀 *QISMAT METER — ${nm}*\n[${bar}] *${p}%*`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
