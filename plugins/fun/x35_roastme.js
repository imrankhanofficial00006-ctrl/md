// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "roastme",
  command: ["roastme"],
  category: "fun",
  emoji: "🔥",
  desc: "Funny Light-Hearted Roast",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("🔥 *FUNNY LIGHT-HEARTED ROAST*", ["Tera Wi-Fi signal bhi tujhse zyada stable hai! 😂", "Tu wo alarm hai jise sab snooze kar dete hain! 😅", "Teri typing speed dekh kar kachwa bhi race jeet jaye! 🐢"]))
  }
}
