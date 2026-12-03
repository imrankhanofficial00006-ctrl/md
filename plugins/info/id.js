// cr: Abdul MD
const fmt = require('../../lib/fmt')
const { userOf } = require('../../lib/utils')

module.exports = {
  name: 'id',
  command: ['id', 'cekid'],
  category: 'info',
  desc: 'Dekhein ID chat, number, aur info group',
  run: async ({ sock, msg, from, sender, isGroup, reply }) => {
    const rows = [
      ['Nama', msg.pushName || '-', '👤'],
      ['Nomor', `+${userOf(sender)}`, '📱'],
      ['JID kamu', sender, '🆔'],
      ['JID chat', from, '💬'],
      ['Tipe chat', isGroup ? 'Group' : 'Private', '🏷️']
    ]
    if (isGroup) {
      try {
        const md = await sock.groupMetadata(from)
        rows.push(['Nama grup', md.subject, '👥'], ['Anggota', `${md.participants.length} log`, '🧮'], ['Admin', `${md.participants.filter((p) => p.admin).length} log`, '🛡️'])
      } catch {}
    }
    await reply(fmt.card({ icon: '🆔', title: 'Info ID', rows }))
  }
}
