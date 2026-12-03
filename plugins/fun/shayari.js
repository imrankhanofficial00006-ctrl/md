// cr: Abdul MD
'use strict'
const LIST = [
  'Khudi ko kar buland itna ke har taqdeer se pehle,\nKhuda bande se khud pooche bata teri raza kya hai.',
  'Sitaron se aage jahan aur bhi hain,\nAbhi ishq ke imtihan aur bhi hain.',
  'Waqt sab ko milta hai zindagi badalne ke liye,\nPar zindagi dobara nahi milti waqt badalne ke liye.',
  'Manzilein unhi ko milti hain jin ke khwabon mein jaan hoti hai,\nPankhon se kuch nahi hota, hauslon se udaan hoti hai.',
  'Log kehte hain waqt sab zakhm bhar deta hai,\nAsal mein insan dard ke sath jeena seekh leta hai.',
  'Khamooshi bohat kuch keh jati hai,\nBas sunne wala dil hona chahiye.'
]
module.exports = {
  name: 'shayari',
  command: ['shayari', 'poetry', 'sher'],
  category: 'fun',
  emoji: '✍️',
  desc: 'Khubsurat Roman Urdu shayari parhein',
  usage: '',
  run: async ({ reply }) => {
    const pick = LIST[Math.floor(Math.random() * LIST.length)]
    return reply(`╭───「 ✍️ *ABDUL MD SHAYARI* 」\n│\n${pick.split('\n').map(l => '│ ' + l).join('\n')}\n│\n╰──────────────────────────`)
  }
}
