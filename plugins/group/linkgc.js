// cr: Abdul MD
const fmt = require('../../lib/fmt')

module.exports = {
  name: 'linkgc',
  command: ['linkgc', 'linkgrup'],
  category: 'group',
  desc: 'Lein link Invitation group',
  admin: true,
  botAdmin: true,
  run: async ({ sock, msg, from, sender }) => {
    const code = await sock.groupInviteCode(from)
    const card = await fmt.groupCard(sock, from, { icon: '🔗', title: 'Link Invitation group', by: sender, rows: [['Kode', code, '🔑'], ['Link', `https://chat.whatsapp.com/${code}`, '🔗']], note: 'Mat share karein sembarangan. Reset ke sath .revoke' })
    await sock.sendMessage(from, { text: card.text, mentions: card.mentions }, { quoted: msg })
  }
}
