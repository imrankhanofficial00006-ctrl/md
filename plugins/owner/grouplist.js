// cr: Abdul MD
module.exports = {
  name: 'grouplist',
  command: ['grouplist'],
  category: 'owner',
  desc: 'List group jagah bot maujood hai',
  owner: true,
  run: async ({ sock, reply }) => {
    const groups = Object.values(await sock.groupFetchAllParticipating()).sort((a, b) => a.subject.localeCompare(b.subject))
    if (!groups.length) return reply('Bot abhi nahi maujood hai Group mein kahan pun.')
    await reply([`*List Group* (${groups.length})`, '', ...groups.map((g, i) => `${i + 1}. ${g.subject}\n   ${g.participants.length} member • ${g.id}`)].join('\n'))
  }
}
