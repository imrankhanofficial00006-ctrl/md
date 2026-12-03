// cr: Abdul MD
const { pick } = require('../../lib/game')

const LIST = [
  'Gurita punya tiga jantung dan darahnya berwarna biru.',
  'Mein Venus, ek Day (bohot spinning) zyada purana daripada ek tahunnya (bohot mengelilingi Sun).',
  'Shark pehle se maujood hai mein Earth zyada purana daripada pepohonan.',
  'Light Sun zaroorat hai taqreeban 8 minute 20 second ke liye pahunch gaya ke Earth.',
  'Giraffe aur insaan koi baat nahi ke paas hai saat Bone Neck.',
  'Indonesia hai Country kepulauan Biggest duniya mein ke sath belasan thousand Island.',
  'Kotoran wombat shaped Cube.',
  'Banana mengandung thora zat radioaktif natural kyunki kalium-40, lekin Safe eaten.',
  'Brain insaan sirf taqreeban 2% se bhaari Body, lekin use karta hai taqreeban 20% Energy Body.',
  'Komodo mein Nature liar sirf found Indonesia mein.',
  'Butterfly sakta feeling Taste ke zariye kakinya.',
  'Honey taqreeban nahi kabhi basi agar save hota hai ke sath accha.',
  'Earth nahi round sempurna, thora pepat mein Pole aur menggembung mein khatulistiwa.',
  'Bee Honey sakta mengenali insaan ka chehra ke zariye pattern jo wo log pelajari.',
  'Petir bisa memanaskan udara di sekitarnya hingga sekitar lima kali lebih panas dari permukaan Matahari.'
]

module.exports = {
  name: 'fakta',
  command: ['fakta', 'faktaunik'],
  category: 'fun',
  desc: 'Fun Facts random',
  run: async ({ reply }) => reply(`🧠 *FUN FACTS*\n\n${pick(LIST)}`)
}
