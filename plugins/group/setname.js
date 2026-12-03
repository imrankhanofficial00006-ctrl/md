// cr: Abdul MD
const fmt = require('../../lib/fmt')

module.exports = {
  name: 'setname',
  command: ['setname', 'setnamegc'],
  category: 'group',
  desc: 'Badlein naam group',
  usage: '<naam naya>',
  admin: true,
  botAdmin: true,
  run: async ({ sock, msg, from, sender, text, prefix, reply }) => {
    if (!text) return reply(`Naam likhein group naya.\nMisaal: ${prefix}setname Group Awesome`)
    if (text.length > 100) return reply('Naam group Max 100 Character.')
    let before = '-'
    try { before = (await sock.groupMetadata(from)).subject } catch {}
    await sock.groupUpdateSubject(from, text)
    const card = await fmt.groupCard(sock, from, { icon: '✏️', title: 'Naam group tabdeel kiya gaya', by: sender, rows: [['Nama lama', before, '📝'], ['Nama baru', text, '🆕']] })
    await sock.sendMessage(from, { text: card.text, mentions: card.mentions }, { quoted: msg })
  }
}
