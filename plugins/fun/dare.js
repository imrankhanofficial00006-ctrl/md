// cr: Abdul MD
const { pick } = require('../../lib/game')

const LIST = [
  'Kirim voice note nyanyi satu bait lagu favoritmu.',
  'Photo change karein Profile toh meme dauran 1 jam.',
  'Send karein selfie ke sath ekspresi sab se bura.',
  'Send karein Sticker sab se random jo Aapke paas hai Group mein ye.',
  'Batayein lelucon jo menurutmu sab se funny.',
  'Send karein voice note use karein Voice Character Cartoon.',
  'Push up 10 baar phir send karein buktinya.',
  'Tirukan gaya baat karein galat ek Group Member ke zariye voice note.',
  'Likhein status WhatsApp "main fans bhaari bot Abdul MD" dauran 1 jam.',
  'Kirim foto benda terdekat dari tempatmu duduk sekarang.'
]

module.exports = {
  list: LIST,
  name: 'dare',
  command: ['dare', 'tantangan'],
  category: 'fun',
  desc: 'Challenge dare',
  run: async ({ reply }) => reply(`*DARE*\n\n${pick(LIST)}`)
}
