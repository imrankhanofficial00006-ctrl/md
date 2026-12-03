// cr: Abdul MD
const { pick } = require('../../lib/game')

const LIST = [
  'Siapa orang terakhir yang kamu stalk di media sosial?',
  'Kya hal sab se memalukan jo kabhi aap natural school mein?',
  'Kebohongan Biggest kya jo kabhi aap kaha ke Parents?',
  'Kya Habit anehmu jo kam hi known log?',
  'Song kya jo sharm aap akui aap pasand?',
  'Kab aakhri baar aap rona, aur kyun?',
  'Hal kya jo sab se aap takutkan?',
  'Kya fill karein galeri HP-mu jo sab se random?',
  'Kaun Dost is Group mein jo sab se aksar banayein aap naraz?',
  'Apa mimpi teraneh yang pernah kamu alami?'
]

module.exports = {
  list: LIST,
  name: 'truth',
  command: ['truth', 'jujur'],
  category: 'fun',
  desc: 'Sawal truth',
  run: async ({ reply }) => reply(`*TRUTH*\n\n${pick(LIST)}`)
}
