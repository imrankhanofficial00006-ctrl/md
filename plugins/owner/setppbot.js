// cr: Abdul MD
const { getMedia } = require('../../lib/utils')

module.exports = {
  name: 'setppbot',
  command: ['setppbot', 'setpp'],
  category: 'owner',
  desc: 'Badlein Photo Profile bot (bhejein/reply tasveer)',
  owner: true,
  run: async ({ sock, msg, prefix, reply }) => {
    const media = await getMedia(sock, msg, ['imageMessage'])
    if (!media) return reply(`Bhejein ya reply karein tasveer ke sath caption ${prefix}setppbot`)
    try {
      await sock.updateProfilePicture(sock.user.id, media.buffer)
      await reply('Profile Photo bot change kiya ja sakta hai.')
    } catch {
      await reply('Nakaam change kar raha hai Profile Photo.')
    }
  }
}
