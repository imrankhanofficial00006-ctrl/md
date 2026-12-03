// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'list_darecmd',
  command: ["darecmd"],
  category: 'game',
  emoji: '🔥',
  desc: "Truth or Dare ke liye Dare challenge",
  usage: "",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const arr = ["Group mein kisi bhi member ki tareef mein 2 lines shayari likhein!", "Apna status 10 minute ke liye 'Abdul MD Zindabad' lagayein!", "Voice note mein koi bhi gana 5 second ga kar bhejein!", "Agle 3 messages sirf emojis mein bhejein!", "Group admin ko 'Boss' keh kar salam karein!"]
      const pick = arr[Math.floor(Math.random() * arr.length)]
      return reply(`╭───「 🔥 *DARECMD* 」\n│ ${pick}\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
