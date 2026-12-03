// cr: Abdul MD
module.exports = {
  name: 'setbio',
  command: ['setbio', 'setstatus'],
  category: 'owner',
  desc: 'Badlein bio/info WhatsApp bot',
  usage: '<teks>',
  owner: true,
  run: async ({ sock, text, prefix, reply }) => {
    if (!text) return reply(`Misaal: ${prefix}setbio Abdul MD • online 24 ghanta`)
    if (text.length > 139) return reply('Bio Max 139 Character.')
    try {
      await sock.updateProfileStatus(text)
      await reply('Bio bot change kiya ja sakta hai.')
    } catch {
      await reply('Nakaam change kar raha hai bio.')
    }
  }
}
