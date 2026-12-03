// cr: Abdul MD
module.exports = {
  name: 'infogc',
  command: ['infogrup'],
  category: 'group',
  desc: 'Info group',
  group: true,
  run: async ({ sock, from, reply }) => {
    const m = await sock.groupMetadata(from)
    const admins = m.participants.filter((p) => p.admin).length
    const created = m.creation
      ? new Date(m.creation * 1000).toLocaleDateString('id-ID', {
          timeZone: 'Asia/Jakarta',
          day: 'numeric',
          month: 'long',
          year: 'numeric'
        })
      : '-'

    await reply(
      [
        '*INFO GRUP*',
        '',
        `▬ *Naam:* ${m.subject}`,
        `▬ *Banaya gaya:* ${created}`,
        `▬ *Member:* ${m.participants.length}`,
        `▬ *Admin:* ${admins}`,
        `▬ *Bhejein paigham:* ${m.announce ? 'Sirf admin' : 'Tamam member'}`,
        `▬ *Tafseel:* ${m.desc || '-'}`
      ].join('\n')
    )
  }
}
