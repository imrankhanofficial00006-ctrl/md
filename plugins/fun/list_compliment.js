// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'list_compliment',
  command: ["compliment"],
  category: 'fun',
  emoji: '🌟',
  desc: "Kisi ko khubsurat tareef bhejein",
  usage: "",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const arr = ["Aap ki muskurahat kisi ka bhi din bana sakti hai! ✨", "Aap bohat zehin aur mehnati insan hain, aise hi aage barhte rahein! 🚀", "Aap ke sath baat kar ke hamesha achha lagta hai! 😊", "Aap ki soch bohat positive aur umda hai! 🌟"]
      const pick = arr[Math.floor(Math.random() * arr.length)]
      return reply(`╭───「 🌟 *COMPLIMENT* 」\n│ ${pick}\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
