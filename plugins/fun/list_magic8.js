// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'list_magic8',
  command: ["magic8"],
  category: 'fun',
  emoji: '🎱',
  desc: "Magic 8-Ball se apna sawal poochein",
  usage: "",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const arr = ["Bilkul haan! ✅", "Lagta to yahi hai 👍", "Haan, zaroor hoga! 🌟", "Abhi pakka nahi keh sakta 🤔", "Baad mein dobara poochein ⏳", "Mera khayal hai nahi ❌", "Bohat mushkil hai 😅", "100% yaqeenan! 🔥"]
      const pick = arr[Math.floor(Math.random() * arr.length)]
      return reply(`╭───「 🎱 *MAGIC8* 」\n│ ${pick}\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
