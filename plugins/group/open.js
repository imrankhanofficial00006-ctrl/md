// cr: Abdul MD
const fmt = require('../../lib/fmt')

module.exports = {
  name: 'open',
  command: ['open', 'buka'],
  category: 'group',
  desc: 'Kholein group (sab member ijazat chat)',
  admin: true,
  botAdmin: true,
  run: async ({ sock, msg, from, sender }) => {
    await sock.groupSettingUpdate(from, 'not_announcement')
    const card = await fmt.groupCard(sock, from, { icon: '🔓', title: 'Group opened', by: sender, rows: [['Status', 'Tamam member sakta send kar raha hai Message', '📡']], note: 'Close karein dobara ke sath .close' })
    await sock.sendMessage(from, { text: card.text, mentions: card.mentions }, { quoted: msg })
  }
}
