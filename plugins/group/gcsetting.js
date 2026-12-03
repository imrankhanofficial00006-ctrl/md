// cr: Abdul MD
// Settings group praktis: paigham temporary, key info group, kaun jo ijazat add kar raha member
const { panel } = require('../../lib/uitext')

const EPHEMERAL = { off: 0, '24j': 86400, '1d': 86400, '1h': 86400, '7h': 604800, '7d': 604800, '90h': 7776000, '90d': 7776000 }

module.exports = {
  name: 'gcsetting',
  command: ['pesansementara', 'kunciinfo', 'addmode'],
  category: 'group',
  emoji: '⚙️',
  desc: 'Paigham temporary, key info group, aur Permission add kar raha member',
  usage: '24j|7h|90h|off  •  kunciinfo on|off  •  addmode admin|sab',
  group: true,
  admin: true,
  botAdmin: true,
  run: async ({ sock, from, command, args, prefix, reply }) => {
    const v = (args[0] || '').toLowerCase()

    if (command === 'pesansementara') {
      if (!(v in EPHEMERAL)) return reply(panel('MESSAGE TEMPORARY', [{ head: '📖 *OPTIONS*', lines: [`${prefix}pesansementara 24j → missing 24 ghanta`, `${prefix}pesansementara 7h → missing 7 din`, `${prefix}pesansementara 90h → missing 90 din`, `${prefix}pesansementara off  → band karein`] }]))
      await sock.groupToggleEphemeral(from, EPHEMERAL[v])
      return reply(v === 'off' ? 'Message temporary turned OFF.' : `Paigham temporary on: paigham naya missing baad ${v === '24j' || v === '1d' || v === '1h' ? '24 jam' : v.startsWith('7') ? '7 Day' : '90 Day'}.`)
    }

    if (command === 'kunciinfo') {
      if (!['on', 'off'].includes(v)) return reply(`${prefix}kunciinfo on → sirf admin jo ijazat tabdeel karein naam, Photo, & tafseel group\n${prefix}kunciinfo off → sab member ijazat`)
      await sock.groupSettingUpdate(from, v === 'on' ? 'locked' : 'unlocked')
      return reply(v === 'on' ? '🔒 Group Info locked hai: sirf admin jo sakta change Name, Photo, aur Description.' : '🔓 Group Info opened: tamam member ijazat mengubahnya.')
    }

    // addmode
    const mode = { admin: 'admin_add', semua: 'all_member_add', all: 'all_member_add', member: 'all_member_add' }[v]
    if (!mode) return reply(`${prefix}addmode admin  → sirf admin jo sakta hai add kar raha member\n${prefix}addmode sab → sab member sakta hai add kar raha`)
    await sock.groupMemberAddMode(from, mode)
    await reply(mode === 'admin_add' ? 'Abhi sirf admin jo sakta add kar raha hai member.' : 'Abhi tamam member sakta add kar raha hai member.')
  }
}
