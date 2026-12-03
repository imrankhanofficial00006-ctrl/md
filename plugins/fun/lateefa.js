// cr: Abdul MD
'use strict'
const JOKES = [
  'Ustad: Batao duniya ka sab se sust janwar kaunsa hai?\nShagird: Sir, main khud hi bol dun ya kal bataun? 😂',
  'Dost 1: Yaar mera phone hang ho raha hai.\nDost 2: To usay rassi se utaar de bhai! 🤣',
  'Doctor: Aap ko aaram ki zaroorat hai, neend ki goli de raha hun.\nMareez: Kab khani hai?\nDoctor: Aap ne nahi, aap ki biwi ne! 😂',
  'Ammi: Beta uth ja 8 baj gaye hain!\nBeta: Ammi 5 minute aur sone dein, abhi khwab mein WiFi connect hua hai! 📶',
  'Interviewee: Sir mujhe coding aati hai.\nInterviewer: Kya bana sakte ho?\nInterviewee: Sir error bohat achay bana leta hun! 💻'
]
module.exports = {
  name: 'lateefa',
  command: ['joke', 'lateefa', 'hansna'],
  category: 'fun',
  emoji: '😂',
  desc: 'Mazedar Roman Urdu lateefa parhein',
  usage: '',
  run: async ({ reply }) => {
    const j = JOKES[Math.floor(Math.random() * JOKES.length)]
    return reply(`╭───「 😂 *LATEEFA* 」\n\n${j}\n\n╰──────────────────────────`)
  }
}
