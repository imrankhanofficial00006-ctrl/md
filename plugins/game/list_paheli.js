// cr: Abdul MD
// 100% Working Offline Command — Abdul MD Roman Urdu Edition
'use strict'

module.exports = {
  name: 'list_paheli',
  command: ["paheli"],
  category: 'game',
  emoji: '🧩',
  desc: "Mazedar Roman Urdu Paheliyan",
  usage: "",
  run: async ({ args, text, prefix, reply, sender, msg }) => {
    try {
      const arr = ["Wo kya cheez hai jo jitni zyada sukhti hai utni zyada geeli hoti hai? (Jawab: Tauliya / Towel)", "Wo kaunsi cheez hai jo aap ka naam lete hi toot jati hai? (Jawab: Khamooshi)", "Wo kya hai jo upar jati hai magar kabhi neeche nahi aati? (Jawab: Umar)", "Aisi kaunsi cheez hai jis ke paas chabi hai magar tala nahi? (Jawab: Piano / Keyboard)", "Wo kya hai jo har waqt aata hai magar kabhi pahunchta nahi? (Jawab: Kal / Tomorrow)"]
      const pick = arr[Math.floor(Math.random() * arr.length)]
      return reply(`╭───「 🧩 *PAHELI* 」\n│ ${pick}\n╰────────────────────`)
    } catch (err) {
      return reply('❌ Error: ' + (err.message || 'Kuch ghalat ho gaya, dobara koshish karein.'))
    }
  }
}
