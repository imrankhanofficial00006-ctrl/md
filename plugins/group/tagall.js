// cr: Abdul MD
const { userOf } = require('../../lib/utils')

module.exports = {
  name: 'tagall',
  command: ['tagall'],
  category: 'group',
  desc: 'Tag sab member',
  usage: '[pesan]',
  admin: true,
  run: async ({ sock, msg, from, text, groupMetadata }) => {
    const ids = groupMetadata.participants.map((p) => p.id)
    const list = ids.map((id) => `• @${userOf(id)}`).join('\n')
    await sock.sendMessage(
      from,
      { text: `${text || 'Tag tamam member'}\n\n${list}`, mentions: ids },
      { quoted: msg }
    )
  }
}
