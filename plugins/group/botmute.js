// cr: Abdul MD
const { getGroup, setGroup } = require('../../lib/groups')

module.exports = {
  name: 'botmute',
  command: ['botmute', 'mutebot'],
  category: 'group',
  desc: 'Bot sirf merespons admin Group mein ye',
  usage: 'on|off',
  admin: true,
  run: async ({ from, args, prefix, reply }) => {
    const sub = (args[0] || '').toLowerCase()
    if (sub !== 'on' && sub !== 'off') {
      return reply(`Status: ${getGroup(from).muted ? 'bot mein-mute (sirf admin)' : 'bot Active ke liye tamam'}\n${prefix}botmute on | off`)
    }
    setGroup(from, { muted: sub === 'on' })
    await reply(sub === 'on' ? 'Bot mein-mute. Sirf admin jo sakta use karta hai Command is Group mein.' : 'Bot Active dobara ke liye tamam member.')
  }
}
