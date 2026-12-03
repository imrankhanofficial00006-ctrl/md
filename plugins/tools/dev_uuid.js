// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'dev_uuid',
  command: ["genuuid"],
  category: 'tools',
  emoji: '🔑',
  desc: "Naya random UUID v4 generate karein",
  usage: "",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const id = require('crypto').randomUUID()
      return reply(`🔑 *UUID v4:*\n\`${id}\``)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
