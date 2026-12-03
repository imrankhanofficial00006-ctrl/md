// cr: Abdul MD
const { getTargets, isBot } = require('../../lib/utils')
const fmt = require('../../lib/fmt')

module.exports = {
  name: 'promote',
  command: ['promote'],
  category: 'group',
  desc: 'Jadikan admin',
  usage: '@user / reply',
  admin: true,
  botAdmin: true,
  run: async ({ sock, msg, from, sender, args, prefix, reply }) => {
    const targets = getTargets(msg, args).filter((j) => !isBot(sock, j))
    if (!targets.length) return reply(`Tag ya reply member jo chahte hain banaya gaya admin.\nMisaal: ${prefix}promote @user`)

    const res = await sock.groupParticipantsUpdate(from, targets, 'promote')
    const ok = res.filter((r) => String(r.status) === '200').length
    const card = await fmt.groupCard(sock, from, { icon: '⬆️', title: 'Admin naya', by: sender, targets, ok, total: targets.length, note: ok < targets.length ? 'Kuch hissa Failed: target shayad ho chuka admin ya maujood nahi hai Group mein.' : '' })
    await sock.sendMessage(from, { text: card.text, mentions: card.mentions }, { quoted: msg })
  }
}
