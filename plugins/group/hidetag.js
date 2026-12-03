// cr: Abdul MD
module.exports = {
  name: 'hidetag',
  command: ['hidetag', 'h'],
  category: 'group',
  desc: 'Tag sab member baghair show kar raha hai list',
  usage: '<pesan>',
  admin: true,
  run: async ({ sock, from, text, prefix, groupMetadata, reply }) => {
    if (!text) return reply(`Misaal: ${prefix}hidetag Salam sab`)
    const ids = groupMetadata.participants.map((p) => p.id)
    await sock.sendMessage(from, { text, mentions: ids })
  }
}
