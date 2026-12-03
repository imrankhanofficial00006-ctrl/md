// cr: Abdul MD
const warns = require('../../lib/warns')
const { getTargets, userOf } = require('../../lib/utils')

module.exports = {
  name: 'unwarn',
  command: ['unwarn', 'resetwarn'],
  category: 'group',
  desc: 'Kam karein 1 warn (resetwarn = delete karein sab)',
  usage: '@user',
  admin: true,
  run: async ({ msg, from, args, command, prefix, reply, sock }) => {
    const target = getTargets(msg, args)[0]
    if (!target) return reply(`Tag ya reply member.\nMisaal: ${prefix}${command} @user`)
    const tag = `@${userOf(target)}`

    if (command === 'resetwarn') {
      warns.clear(from, target)
      return sock.sendMessage(from, { text: `Sab warning ${tag} delete kiya gaya.`, mentions: [target] }, { quoted: msg })
    }
    if (!warns.list(from, target).length) return reply('Member ye nahi ke paas hai warning.')
    const left = warns.remove(from, target)
    await sock.sendMessage(from, { text: `Warning ${tag} kam kiya gaya. Remaining: ${left}.`, mentions: [target] }, { quoted: msg })
  }
}
