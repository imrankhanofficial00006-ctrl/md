// cr: Abdul MD
'use strict'
const P = require('../../lib/pack3500.js')

module.exports = {
  name: "dailyadvice",
  command: ["dailyadvice"],
  category: "fun",
  emoji: "💡",
  desc: "Practical Daily Advice",
  usage: "",
  run: async (ctx) => {
    return ctx.reply(P.runListCard("💡 *PRACTICAL DAILY ADVICE*", ["Gusse mein koi faisla aur khushi mein koi wada mat karo.", "Apna waqt un logon par lagao jo aap ki qadar karte hain."]))
  }
}
