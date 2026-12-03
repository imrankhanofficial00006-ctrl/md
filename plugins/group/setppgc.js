// cr: Abdul MD
const { getMedia } = require('../../lib/utils')

module.exports = {
  name: 'setppgc',
  command: ['setppgc', 'setfotogc'],
  category: 'group',
  desc: 'Badlein Photo group (bhejein/reply tasveer)',
  admin: true,
  botAdmin: true,
  run: async ({ sock, msg, from, prefix, reply }) => {
    const media = await getMedia(sock, msg, ['imageMessage'])
    if (!media) return reply(`Bhejein ya reply karein tasveer ke sath caption ${prefix}setppgc`)
    try {
      await sock.updateProfilePicture(from, media.buffer)
      await reply('Photo group kamyab change kiya ja sakta hai.')
    } catch {
      await reply('Nakaam change kar raha hai Photo group.')
    }
  }
}
