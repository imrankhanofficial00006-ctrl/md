// cr: Abdul MD
const { getTargets, isBot, userOf } = require('../../lib/utils')

module.exports = {
  name: 'block',
  command: ['block', 'unblock'],
  category: 'owner',
  desc: 'Block karein/kholein block karein number mein WhatsApp',
  usage: '@user / number',
  owner: true,
  run: async ({ sock, msg, args, command, config, prefix, reply }) => {
    const target = getTargets(msg, args).find((j) => !isBot(sock, j) && !require('../../lib/owners').isOwner(j))
    if (!target) return reply(`Tag, reply, ya likhein nomornya.\nMisaal: ${prefix}${command} 628123456789`)
    try {
      await sock.updateBlockStatus(target, command)
      await reply(`${userOf(target)} ${command === 'block' ? 'blocked' : 'opened blokirnya'}.`)
    } catch {
      await reply('Nakaam change status block karein.')
    }
  }
}
