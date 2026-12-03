// cr: Abdul MD
const { getTargets } = require('../../lib/utils')

module.exports = {
  name: 'getpp',
  command: ['getpp', 'pp', 'fotoprofil'],
  category: 'tools',
  desc: 'Lein Photo Profile (tag/reply, khali = aap)',
  usage: '[@user]',
  run: async ({ sock, msg, from, sender, args, reply }) => {
    const target = getTargets(msg, args)[0] || sender
    try {
      const url = await sock.profilePictureUrl(target, 'image')
      await sock.sendMessage(from, { image: { url }, caption: 'Profile Photo' }, { quoted: msg })
    } catch {
      await reply('Profile Photo nahi maujood hai ya disembunyikan.')
    }
  }
}
