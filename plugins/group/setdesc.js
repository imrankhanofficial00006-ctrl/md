// cr: Abdul MD
const fmt = require('../../lib/fmt')

module.exports = {
  name: 'setdesc',
  command: ['setdesc', 'setdeskripsi'],
  category: 'group',
  desc: 'Badlein tafseel group',
  usage: '<deskripsi>',
  admin: true,
  botAdmin: true,
  run: async ({ sock, msg, from, sender, text, prefix, reply }) => {
    if (!text) return reply(`Daalein tafseel group naya.\nMisaal: ${prefix}setdesc Forbidden spam`)
    await sock.groupUpdateDescription(from, text)
    const card = await fmt.groupCard(sock, from, { icon: '📝', title: 'Tafseel group tabdeel kiya gaya', by: sender, rows: [['Deskripsi baru', text.length > 300 ? `${text.slice(0, 297)}...` : text, '📄'], ['Panjang', `${text.length} Character`, '🧮']] })
    await sock.sendMessage(from, { text: card.text, mentions: card.mentions }, { quoted: msg })
  }
}
