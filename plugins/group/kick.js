// cr: Abdul MD
const { getTargets, isBot } = require('../../lib/utils')
const fmt = require('../../lib/fmt')

module.exports = {
  name: 'kick',
  command: ['kick'],
  category: 'group',
  desc: 'Remove karein member',
  usage: '@user / reply',
  admin: true,
  botAdmin: true,
  run: async ({ sock, msg, from, sender, args, prefix, reply }) => {
    const targets = getTargets(msg, args).filter((j) => !isBot(sock, j))
    if (!targets.length) return reply(`Tag ya reply member jo chahte hain nikala gaya.\nMisaal: ${prefix}kick @user`)

    const res = await sock.groupParticipantsUpdate(from, targets, 'remove')
    const ok = res.filter((r) => String(r.status) === '200').length
    const card = await fmt.groupCard(sock, from, { icon: '🦵', title: 'Member nikala gaya', by: sender, targets, ok, total: targets.length, note: ok < targets.length ? 'Kuch hissa Failed: target shayad admin/Creator Group, ya ho chuka exit.' : '' })
    await sock.sendMessage(from, { text: card.text, mentions: card.mentions }, { quoted: msg })
  }
}
