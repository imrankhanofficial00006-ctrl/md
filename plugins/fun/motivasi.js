// cr: Abdul MD
const { pick } = require('../../lib/game')

const LIST = [
  'Progres kecil setiap hari lebih baik daripada rencana besar yang tidak pernah dimulai.',
  'Aap nahi zaroori hebat start karne ke liye, lekin zaroori start kar raha hai ke liye ban gaya hebat.',
  'Thak gaya wo wajar. Stop sebentar ijazat, Surrender mat.',
  'Error hai proof ke aap ho raha trying.',
  'Mat bandingkan bab ek hidupmu ke sath bab das Alive log doosra.',
  'Disiplin hai Bridge darmiyan Destination aur Result.',
  'Aaj jo aap karein hai Reward ke liye khud mein Period samne.',
  'Maujood nahi hai Road pintas jo pahunch gaya jagah par jo layak dituju.',
  'Start karein kahan se aap maujood hai, use karein kya jo Aapke paas hai, karein kya jo Aap kar sakte hain.',
  'Failed bohot, study bohot. Failed das baar, ahli das baar.',
  'Konsisten defeat bakat waqt bakat nahi konsisten.',
  'Sukoon, nahi tamam hal zaroori complete aaj.',
  'Sabar nahi berarti waiting, lekin Fixed berusaha sath sath waiting.',
  'Hal bada hamesha started se step jo terasa sepele.',
  'Percaya prosesmu, hasilnya akan menyusul.'
]

module.exports = {
  name: 'motivasi',
  command: ['motivasi', 'quotes', 'semangat'],
  category: 'fun',
  desc: 'Quotes motivasi random',
  run: async ({ reply }) => reply(`💬 _${pick(LIST)}_`)
}
