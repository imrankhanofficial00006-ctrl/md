// cr: Abdul MD
const fmt = require('../../lib/fmt')

module.exports = {
  name: 'close',
  command: ['close', 'tutup'],
  category: 'group',
  desc: 'Band karein group (sirf admin ijazat chat)',
  admin: true,
  botAdmin: true,
  run: async ({ sock, msg, from, sender }) => {
    await sock.groupSettingUpdate(from, 'announcement')
    const card = await fmt.groupCard(sock, from, { icon: '🔒', title: 'Group closed', by: sender, rows: [['Status', 'Sirf admin jo sakta send kar raha hai Message', '📡']], note: 'Open karein dobara ke sath .open' })
    await sock.sendMessage(from, { text: card.text, mentions: card.mentions }, { quoted: msg })
  }
}
