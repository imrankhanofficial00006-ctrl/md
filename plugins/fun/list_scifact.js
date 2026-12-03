// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'list_scifact',
  command: ["scifact"],
  category: 'fun',
  emoji: '🔬',
  desc: "Dilchasp Science facts Roman Urdu mein",
  usage: "",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const arr = ["Suraj ki roshni ko Zameen tak pahunchne mein taqreeban 8 minute 20 second lagte hain.", "Insani jism mein taqreeban 37 trillion cells hote hain.", "Shehad (Honey) ek aisi qudrati cheez hai jo hazaron saal nahi kharab nahi hoti.", "Octopus ke 3 dil aur 9 dimagh hote hain.", "Venus par ek din us ke ek saal se lamba hota hai."]
      const pick = arr[Math.floor(Math.random() * arr.length)]
      return reply(`╭───「 🔬 *SCIFACT* 」\n│ ${pick}\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
