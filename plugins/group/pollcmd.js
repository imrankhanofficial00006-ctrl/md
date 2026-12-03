// cr: Abdul MD
'use strict'
module.exports = {
  name: 'pollcmd',
  command: ['poll', 'raaye'],
  category: 'group',
  emoji: '📊',
  desc: 'WhatsApp par native Poll (voting) banayein',
  usage: '<sawal> | <option1> | <option2>',
  run: async ({ sock, from, text, prefix, reply }) => {
    const parts = (text || '').split('|').map(s => s.trim()).filter(Boolean)
    if (parts.length < 3) {
      return reply(`Format ghalat hai.\nMisaal: *${prefix}poll Kal match kahan ho? | Ground | Turf | Online*`)
    }
    const name = parts[0]
    const values = parts.slice(1, 13)
    await sock.sendMessage(from, { poll: { name, values, selectableCount: 1 } })
  }
}
