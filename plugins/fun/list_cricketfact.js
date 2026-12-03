// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'list_cricketfact',
  command: ["cricketfact"],
  category: 'fun',
  emoji: '🏏',
  desc: "Cricket ke dilchasp haqaiq",
  usage: "",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const arr = ["Pakistan ne 1992 ka Cricket World Cup Imran Khan ki qiyadat mein jeeta tha.", "Shoaib Akhtar ne cricket tareekh ki sab se tez ball 161.3 km/h ki speed se phenki thi.", "Shahid Afridi ne 37 balls par ODI century bana kar saalon nahi world record qaim rakha.", "Babar Azam teeno formats mein top rankings haasil karne wale azeem Pakistani batsman hain."]
      const pick = arr[Math.floor(Math.random() * arr.length)]
      return reply(`╭───「 🏏 *CRICKETFACT* 」\n│ ${pick}\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
