// cr: Abdul MD
'use strict'
const QUOTES = [
  'Kamyabi ka raaz musalsal mehnat aur sabar mein chhupa hai.',
  'Chhotay qadam rozana uthana, baray iradon se behtar hai jo kabhi shuru na hon.',
  'Jo shakhs apna waqt qadr karta hai, waqt us ki qadr karta hai.',
  'Mushkilat aap ko todne nahi, balkay mazboot banane aati hain.',
  'Ilm wo daulat hai jo baantne se kam nahi hoti, balkay barhti hai.'
]
module.exports = {
  name: 'aqwal',
  command: ['aqwal', 'motivation', 'quote'],
  category: 'fun',
  emoji: '💡',
  desc: 'Dil ko chhoo lene wale Aqwal-e-Zareen',
  usage: '',
  run: async ({ reply }) => {
    const q = QUOTES[Math.floor(Math.random() * QUOTES.length)]
    return reply(`╭───「 💡 *AQWAL-E-ZAREEN* 」\n│\n│ _"${q}"_\n│\n╰──────────────────────────`)
  }
}
